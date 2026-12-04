
import argparse
import base64
import json
import time
from datetime import datetime, timezone
from pathlib import Path

import joblib
import pandas as pd
from google.api_core.exceptions import GoogleAPICallError
from pydantic import ValidationError

from streaming.schemas import TransactionEvent
from streaming.subscriber import TransactionSubscriber
from streaming.storage import TransactionResultStore


ROOT = Path(__file__).resolve().parents[1]
MODEL_PATH = ROOT / "ml" / "artifacts" / "fraud_model.joblib"
DEAD_LETTER_PATH = ROOT / "data" / "streaming_dead_letters.jsonl"
THRESHOLD = 0.50


class StreamingInferenceWorker:
    def __init__(self):
        if not MODEL_PATH.exists():
            raise FileNotFoundError(f"Model not found: {MODEL_PATH}")

        self.model = joblib.load(MODEL_PATH)
        self.subscriber = TransactionSubscriber()
        self.store = TransactionResultStore()

        if not hasattr(self.model, "feature_names_in_"):
            raise RuntimeError("Model does not expose feature names.")

        self.features = list(self.model.feature_names_in_)

        if len(self.features) != 23:
            raise RuntimeError(
                f"Expected 23 model features, found {len(self.features)}."
            )

        DEAD_LETTER_PATH.parent.mkdir(parents=True, exist_ok=True)

    def process_message(self, received_message):
        event = TransactionEvent.model_validate_json(
            received_message.message.data
        )

        missing_features = [
            feature
            for feature in self.features
            if feature not in event.features
        ]

        if missing_features:
            raise ValueError(
                f"Missing model features: {missing_features}"
            )

        feature_data = {
            feature: event.features[feature]
            for feature in self.features
        }

        features_df = pd.DataFrame(
            [feature_data],
            columns=self.features,
        )

        probability = float(
            self.model.predict_proba(features_df)[0, 1]
        )

        return {
            "event_id": str(event.event_id),
            "source_transaction_id": event.source_transaction_id,
            "simulation_mode": event.simulation_mode,
            "amount": event.features.get("TransactionAmt"),
            "product": event.features.get("ProductCD"),
            "fraud_probability": round(probability, 6),
            "risk_score": round(probability * 100, 2),
            "prediction": (
                "fraud"
                if probability >= THRESHOLD
                else "legitimate"
            ),
            "threshold": THRESHOLD,
        }

    def save_dead_letter(self, received_message, error):
        record = {
            "received_at": datetime.now(timezone.utc).isoformat(),
            "error_type": type(error).__name__,
            "error": str(error),
            "payload_base64": base64.b64encode(
                received_message.message.data
            ).decode("ascii"),
        }

        with DEAD_LETTER_PATH.open("a", encoding="utf-8") as file:
            file.write(json.dumps(record) + "\n")
            file.flush()

    def handle_message(self, received_message):
        try:
            result = self.process_message(received_message)

        except (ValidationError, ValueError, UnicodeDecodeError) as exc:
            print(f"Invalid message: {exc}")

            self.save_dead_letter(received_message, exc)

            self.subscriber.acknowledge_messages(
                [received_message]
            )

            print("Invalid message saved to dead-letter file and acknowledged.")
            return False

        result_inserted = self.store.save_result(result)

        self.subscriber.acknowledge_messages(
            [received_message]
        )

        if result_inserted:
            print("Transaction stored successfully.")
        else:
            print("Duplicate event detected. Existing record retained.")

        print(json.dumps(result, indent=2))
        return True

    def run(self, count=0, poll_interval=2):
        processed = 0
        acknowledged = 0
        polling_errors = 0

        print("FraudLens Streaming Inference Worker started.")
        print(f"Model features loaded: {len(self.features)}")
        print(f"Decision threshold: {THRESHOLD}")
        print("SQLite storage initialized.")
        print(f"Dead-letter file: {DEAD_LETTER_PATH}")
        print("Waiting for Pub/Sub messages...")

        try:
            while count == 0 or processed < count:
                try:
                    messages = self.subscriber.pull_messages(
                        max_messages=10
                    )
                    polling_errors = 0

                except GoogleAPICallError as exc:
                    polling_errors += 1
                    delay = min(
                        poll_interval * (2 ** min(polling_errors - 1, 5)),
                        30,
                    )
                    print(f"Pub/Sub polling failed: {exc}")
                    print(f"Retrying in {delay} seconds.")
                    time.sleep(delay)
                    continue

                if not messages:
                    time.sleep(poll_interval)
                    continue

                for received_message in messages:
                    try:
                        success = self.handle_message(received_message)

                        if success:
                            processed += 1

                        acknowledged += 1

                    except Exception as exc:
                        print(
                            f"Message processing failed; "
                            f"message left unacknowledged for retry: {exc}"
                        )

                    if count > 0 and processed >= count:
                        break

        except KeyboardInterrupt:
            print("\nShutdown requested.")

        finally:
            self.subscriber.close()
            self.store.close()
            print(f"Successfully processed: {processed}")
            print(f"Messages acknowledged: {acknowledged}")
            print("Worker resources closed.")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--count", type=int, default=0)
    parser.add_argument("--poll-interval", type=float, default=2)

    args = parser.parse_args()

    if args.count < 0:
        parser.error("--count cannot be negative")

    if args.poll_interval <= 0:
        parser.error("--poll-interval must be greater than zero")

    worker = StreamingInferenceWorker()
    worker.run(
        count=args.count,
        poll_interval=args.poll_interval,
    )


if __name__ == "__main__":
    main()

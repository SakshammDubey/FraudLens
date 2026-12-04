import sqlite3
from datetime import datetime, timezone
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DATABASE_PATH = ROOT / "data" / "fraudlens_stream.db"


class TransactionResultStore:
    def __init__(self, database_path=DATABASE_PATH):
        database_path = Path(database_path)
        database_path.parent.mkdir(parents=True, exist_ok=True)

        self.connection = sqlite3.connect(database_path)

        self.connection.execute(
            """
            CREATE TABLE IF NOT EXISTS transaction_results (
                event_id TEXT PRIMARY KEY,
                source_transaction_id INTEGER NOT NULL,
                simulation_mode TEXT NOT NULL,
                amount REAL,
                product TEXT,
                fraud_probability REAL NOT NULL,
                risk_score REAL NOT NULL,
                prediction TEXT NOT NULL,
                threshold REAL NOT NULL,
                processed_at TEXT NOT NULL
            )
            """
        )

        self.connection.commit()

    def save_result(self, result):
        processed_at = datetime.now(timezone.utc).isoformat()

        cursor = self.connection.execute(
            """
            INSERT OR IGNORE INTO transaction_results (
                event_id,
                source_transaction_id,
                simulation_mode,
                amount,
                product,
                fraud_probability,
                risk_score,
                prediction,
                threshold,
                processed_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                result["event_id"],
                result["source_transaction_id"],
                result["simulation_mode"],
                result["amount"],
                result["product"],
                result["fraud_probability"],
                result["risk_score"],
                result["prediction"],
                result["threshold"],
                processed_at,
            ),
        )

        self.connection.commit()

        return cursor.rowcount == 1

    def close(self):
        self.connection.close()
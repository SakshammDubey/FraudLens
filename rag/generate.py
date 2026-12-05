"""Write a grounded investigation answer from retrieved passages."""

from __future__ import annotations

import httpx

from rag.config import GEMINI_API_BASE, GEMINI_API_KEY, GEMINI_MODEL


def _format_passages(evidence: list[dict]) -> str:
    if not evidence:
        return "No reference passages were retrieved."

    blocks = []
    for index, item in enumerate(evidence, start=1):
        source = item.get("source", "Unknown")
        chunk = item.get("chunk", -1)
        text = (item.get("text") or "").strip()
        blocks.append(f"[{index}] Source: {source} (chunk {chunk})\n{text}")
    return "\n\n".join(blocks)


def _error_detail(response: httpx.Response) -> str:
    try:
        payload = response.json()
        message = payload.get("error", {}).get("message")
        if isinstance(message, str) and message.strip():
            return message.strip()[:300]
    except Exception:
        pass
    return f"HTTP {response.status_code}"


def generate_answer(
    question: str,
    transaction: dict,
    evidence: list[dict],
) -> str:
    """Ask Gemini to answer from the retrieved context."""
    if not GEMINI_MODEL:
        raise RuntimeError("GEMINI_MODEL is empty.")

    if not GEMINI_API_KEY:
        raise RuntimeError(
            "GEMINI_API_KEY is not set. Add it to the project .env file "
            "to generate investigation answers."
        )

    system = (
        "You are the FraudLens Intelligence Assistant helping a fraud analyst. "
        "Answer the question using only the transaction facts and the retrieved "
        "reference passages. If the passages do not contain enough information, "
        "say what is missing instead of guessing. Do not invent regulations, "
        "policies, or facts. A model risk score is an estimate, not proof of "
        "fraud. Write a concise answer in plain prose and cite passage numbers "
        "like [1] when you rely on a passage."
    )

    user = (
        f"Transaction ID: {transaction['transaction_id']}\n"
        f"Amount: {transaction['amount']}\n"
        f"Product: {transaction['product']}\n"
        f"Model risk score: {transaction['risk_score']}%\n"
        f"Model prediction: {transaction['prediction']} "
        f"(threshold {transaction['threshold']})\n\n"
        f"Retrieved passages:\n{_format_passages(evidence)}\n\n"
        f"Question: {question}"
    )

    try:
        response = httpx.post(
            f"{GEMINI_API_BASE}/models/{GEMINI_MODEL}:generateContent",
            headers={
                "Content-Type": "application/json",
                "x-goog-api-key": GEMINI_API_KEY,
            },
            json={
                "systemInstruction": {
                    "parts": [{"text": system}],
                },
                "contents": [
                    {
                        "role": "user",
                        "parts": [{"text": user}],
                    }
                ],
                "generationConfig": {"temperature": 0.2},
            },
            timeout=60.0,
        )
        response.raise_for_status()
    except httpx.HTTPStatusError as exc:
        raise RuntimeError(
            "The Gemini request failed: "
            f"{_error_detail(exc.response)}"
        ) from exc
    except httpx.HTTPError as exc:
        raise RuntimeError("Could not reach Gemini.") from exc

    try:
        parts = response.json()["candidates"][0]["content"]["parts"]
        answer = "".join(
            part.get("text", "")
            for part in parts
            if isinstance(part, dict)
        )
    except (KeyError, IndexError, TypeError, ValueError) as exc:
        raise RuntimeError(
            "Gemini returned an unexpected response."
        ) from exc

    if not isinstance(answer, str) or not answer.strip():
        raise RuntimeError("The language model returned an empty answer.")

    return answer.strip()

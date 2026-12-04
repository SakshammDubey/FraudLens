import sqlite3
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DATABASE_PATH = ROOT / "data" / "fraudlens_stream.db"


def get_transaction_results(limit: int = 20, offset: int = 0):
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row

    try:
        total = connection.execute(
            "SELECT COUNT(*) FROM transaction_results"
        ).fetchone()[0]

        rows = connection.execute(
            """
            SELECT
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
            FROM transaction_results
            ORDER BY processed_at DESC
            LIMIT ? OFFSET ?
            """,
            (limit, offset),
        ).fetchall()

        return {
            "total": total,
            "count": len(rows),
            "limit": limit,
            "offset": offset,
            "transactions": [dict(row) for row in rows],
        }

    finally:
        connection.close()
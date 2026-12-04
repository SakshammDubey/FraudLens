from fastapi import APIRouter, Depends, HTTPException, Query

from api.auth import get_current_user
from streaming.queries import get_transaction_results


router = APIRouter()


@router.get(
    "/streaming/transactions",
    dependencies=[Depends(get_current_user)],
)
def list_streaming_transactions(
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
):
    try:
        return get_transaction_results(
            limit=limit,
            offset=offset,
        )

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve streaming transactions",
        ) from exc
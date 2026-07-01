"""
utils/response.py — Standardized JSON response helpers.

Every API response uses one of these wrappers so the frontend
always gets a predictable shape:
  { success, message, data, ... }
"""
from fastapi.responses import JSONResponse
from typing import Any, Optional


def success_response(
    data: Any = None,
    message: str = "Success",
    status_code: int = 200,
    extra: Optional[dict] = None,
) -> JSONResponse:
    body = {"success": True, "message": message, "data": data}
    if extra:
        body.update(extra)
    return JSONResponse(status_code=status_code, content=body)


def created_response(data: Any = None, message: str = "Created successfully") -> JSONResponse:
    return success_response(data=data, message=message, status_code=201)


def error_response(
    message: str = "An error occurred",
    status_code: int = 400,
    errors: Optional[Any] = None,
) -> JSONResponse:
    body = {"success": False, "message": message, "data": None}
    if errors is not None:
        body["errors"] = errors
    return JSONResponse(status_code=status_code, content=body)


def paginated_response(
    items: list,
    total: int,
    page: int,
    limit: int,
    message: str = "Success",
) -> JSONResponse:
    import math
    return JSONResponse(
        status_code=200,
        content={
            "success": True,
            "message": message,
            "data": items,
            "pagination": {
                "total": total,
                "page": page,
                "limit": limit,
                "pages": math.ceil(total / limit) if limit else 1,
            },
        },
    )

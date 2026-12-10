from flask import request
from pydantic import BaseModel

from ..errors import ApiError


def json_body[M: BaseModel](model: type[M]) -> M:
    if not request.is_json:
        raise ApiError(415, "unsupported_media_type", "Content-Type must be application/json")
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        raise ApiError(400, "bad_request", "Request body must be a JSON object")
    return model.model_validate(data)

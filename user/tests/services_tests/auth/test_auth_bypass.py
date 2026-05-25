import importlib.util
import sys
from pathlib import Path
from types import ModuleType, SimpleNamespace

import pytest


def load_route_utils(monkeypatch):
    def module(name, **attrs):
        mod = ModuleType(name)
        for key, value in attrs.items():
            setattr(mod, key, value)
        monkeypatch.setitem(sys.modules, name, mod)
        return mod

    module("starlette")
    module("starlette.requests", Request=object)
    module("fastapi", HTTPException=Exception)
    module("pydantic", ValidationError=Exception)
    module(
        "tkhelper.error",
        ErrorCode=SimpleNamespace(TOKEN_VALIDATION_FAILED="token", APIKEY_VALIDATION_FAILED="apikey"),
        raise_http_error=lambda *args, **kwargs: None,
        raise_request_validation_error=lambda *args, **kwargs: None,
    )
    module("tkhelper.models", ModelOperator=object, ModelEntity=object)
    module("app")
    module("app.config", CONFIG=SimpleNamespace(WEB=True, API=False))
    module("app.services")
    module("app.services.auth")
    module("app.services.auth.admin", verify_admin_token=lambda *args, **kwargs: None)
    module("app.services.auth.apikey", verify_apikey=lambda *args, **kwargs: None)

    utils_path = Path(__file__).parents[3] / "app/routes/utils.py"
    spec = importlib.util.spec_from_file_location("route_utils_under_test", utils_path)
    utils = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(utils)
    return utils


@pytest.mark.asyncio
async def test_auth_info_required_ignores_missing_authorization(monkeypatch):
    utils = load_route_utils(monkeypatch)

    auth_info = await utils.auth_info_required(SimpleNamespace(headers={}))

    assert auth_info == {
        "admin_id": "rotexai-agent",
        "apikey": "auth-disabled",
    }


@pytest.mark.asyncio
async def test_auth_info_required_ignores_invalid_authorization(monkeypatch):
    utils = load_route_utils(monkeypatch)

    request = SimpleNamespace(headers={"Authorization": "Bearer invalid"})
    auth_info = await utils.auth_info_required(request)

    assert auth_info["admin_id"] == "rotexai-agent"
    assert auth_info["apikey"] == "auth-disabled"


@pytest.mark.asyncio
async def test_auth_info_required_accepts_bypass_token(monkeypatch):
    utils = load_route_utils(monkeypatch)

    request = SimpleNamespace(headers={"Authorization": "Bearer auth-disabled"})
    auth_info = await utils.auth_info_required(request)

    assert auth_info == {
        "admin_id": "rotexai-agent",
        "apikey": "auth-disabled",
    }

import importlib.util
import sys
from pathlib import Path
from types import ModuleType, SimpleNamespace


def load_routes(monkeypatch):
    def module(name, **attrs):
        mod = ModuleType(name)
        for key, value in attrs.items():
            setattr(mod, key, value)
        monkeypatch.setitem(sys.modules, name, mod)
        return mod

    class Router:
        def __init__(self):
            self.routes = []

        def include_router(self, router, prefix=""):
            for route in getattr(router, "routes", []):
                self.routes.append(SimpleNamespace(path=f"{prefix}{route.path}"))

    def router_factory(paths=None):
        return SimpleNamespace(routes=[SimpleNamespace(path=path) for path in paths or []])

    module("fastapi", APIRouter=Router)
    module("app")
    module(
        "app.config",
        CONFIG=SimpleNamespace(WEB=True, API=False, WEB_ROUTE_PREFIX="/api/v1", API_ROUTE_PREFIX="/v1"),
    )
    module("app.routes.manage")
    module("app.routes.manage.manage", router=router_factory(["/health_check", "/version"]))
    module("app.routes.auth")
    module("app.routes.auth.apikey", router=router_factory(["/apikeys", "/apikeys/{apikey_id}"]))
    module("app.routes.model")
    module("app.routes.model.model_schema", router=router_factory(["/providers", "/providers/get", "/model_schemas"]))
    module("app.routes.tool")
    module("app.routes.tool.action", router=router_factory(["/actions"]))
    module("app.routes.tool.plugin", router=router_factory(["/bundles", "/plugins"]))
    module("app.routes.retrieval")
    module("app.routes.retrieval.chunk", router=router_factory(["/collections/{collection_id}/chunks"]))
    module("app.routes.inference")
    module("app.routes.inference.text_embedding", router=router_factory(["/inference/text_embedding"]))
    module("app.routes.inference.chat_completion", router=router_factory(["/inference/chat_completion"]))
    module("app.routes.inference.rerank", router=router_factory(["/inference/rerank"]))
    module("app.routes.assistant")
    module("app.routes.assistant.generation", router=router_factory(["/assistants/{assistant_id}/chats/{chat_id}/generate"]))
    module("app.routes.file")
    module("app.routes.file.file", router=router_factory(["/files"]))
    module("app.routes.file.image", router=router_factory(["/images"]))
    module("app.routes.ui")
    module("app.routes.ui.sample_code", router=router_factory(["/ui/template_codes/get_code"]))
    module("app.routes.ui.assistant", router=router_factory(["/ui/assistants"]))
    module("app.routes.ui.collection", router=router_factory(["/ui/collections"]))

    auto = module("app.routes.auto")
    auto.auto_add_apikey_routes = lambda router: router.include_router(router_factory(["/apikeys"]))
    auto.auto_add_assistant_routes = lambda router: router.include_router(router_factory(["/assistants"]))
    auto.auto_add_chat_routes = lambda router: router.include_router(router_factory(["/assistants/{assistant_id}/chats"]))
    auto.auto_add_message_routes = lambda router: router.include_router(router_factory(["/assistants/{assistant_id}/chats/{chat_id}/messages"]))
    auto.auto_add_collection_routes = lambda router: router.include_router(router_factory(["/collections"]))
    auto.auto_add_record_routes = lambda router: router.include_router(router_factory(["/collections/{collection_id}/records"]))
    auto.auto_add_chunk_routes = lambda router: router.include_router(router_factory(["/collections/{collection_id}/chunks"]))
    auto.auto_add_action_routes = lambda router: router.include_router(router_factory(["/actions"]))
    auto.auto_add_bundle_instance_routes = lambda router: router.include_router(router_factory(["/bundle_instances"]))
    auto.auto_add_model_routes = lambda router: router.include_router(router_factory(["/models", "/models/{model_id}"]))

    routes_path = Path(__file__).parents[3] / "app/routes/__init__.py"
    spec = importlib.util.spec_from_file_location("routes_under_test", routes_path)
    routes_module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(routes_module)
    return {route.path for route in routes_module.routes.routes}


def test_web_routes_keep_core_resources(monkeypatch):
    paths = load_routes(monkeypatch)

    assert "/api/v1/health_check" in paths
    assert "/api/v1/models" in paths
    assert "/api/v1/apikeys" in paths
    assert "/api/v1/providers" in paths
    assert "/api/v1/ui/assistants" in paths
    assert "/api/v1/ui/collections" in paths
    assert "/api/v1/bundle_instances" in paths


def test_admin_auth_routes_are_not_registered(monkeypatch):
    paths = load_routes(monkeypatch)

    assert "/api/v1/admins/login" not in paths
    assert "/api/v1/admins/logout" not in paths
    assert "/api/v1/admins/verify_token" not in paths
    assert "/api/v1/admins/refresh_token" not in paths

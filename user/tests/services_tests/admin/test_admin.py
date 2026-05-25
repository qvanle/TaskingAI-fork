import pytest

from backend.tests.api_services.admin.admin import login, verify_token, refresh_token, logout
from backend.tests.common.config import CONFIG


@pytest.mark.web_test
class TestAdmin:


    @pytest.mark.asyncio
    @pytest.mark.run(order=91)
    async def test_login_route_removed(self):

        login_data = {"username": CONFIG.DEFAULT_ADMIN_USERNAME, "password": CONFIG.DEFAULT_ADMIN_PASSWORD}
        res = await login(login_data)
        assert res.status_code == 404, res.json()

    @pytest.mark.run(order=92)
    @pytest.mark.asyncio
    async def test_verify_token_route_removed(self):

        res = await verify_token(CONFIG.AUTH_DISABLED_TOKEN)
        assert res.status_code == 404, res.json()

    @pytest.mark.run(order=93)
    @pytest.mark.asyncio
    async def test_refresh_token_route_removed(self):

        res = await refresh_token(CONFIG.AUTH_DISABLED_TOKEN)
        assert res.status_code == 404, res.json()

    @pytest.mark.run(order=999)
    @pytest.mark.asyncio
    async def test_logout_route_removed(self):

        res = await logout(CONFIG.AUTH_DISABLED_TOKEN)
        assert res.status_code == 404, res.json()

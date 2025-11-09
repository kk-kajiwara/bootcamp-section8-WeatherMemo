# tests/test_weather_auth.py
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

VALID_TOKEN = "valid_token"

@pytest.mark.unit
def test_weather_today_with_token(monkeypatch):
    # mock verify_id_token
    def mock_verify_id_token(token):
        if token == VALID_TOKEN:
            return {"uid": "test_uid"}
        raise Exception("Invalid token")

    # Firebase SDK の auth.verify_id_token をモック
    import app.core.security as security
    monkeypatch.setattr(security.auth, "verify_id_token", mock_verify_id_token)

    res = client.get(
        "/weather/today",
        headers={"Authorization": f"Bearer {VALID_TOKEN}"}
    )
    assert res.status_code == 200
    assert res.json()["summaryJa"] == "晴れ"

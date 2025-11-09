import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

@pytest.mark.unit
def test_weather_today_returns_response():
    """正常系: /weather/today が正しくレスポンスを返す"""
    res = client.get("/weather/today")
    assert res.status_code == 200
    data = res.json()
    assert "summaryPika" in data
    assert "summaryJa" in data
    assert isinstance(data["summaryPika"], str)
    assert isinstance(data["summaryJa"], str)

@pytest.mark.unit
def test_cors_headers():
    """CORS ヘッダが正しく付与されているか"""
    res = client.get("/weather/today", headers={"Origin": "http://localhost:3000"})
    assert res.status_code == 200
    assert res.headers.get("access-control-allow-origin") == "http://localhost:3000"

@pytest.mark.unit
def test_validation_error_structure():
    """422 バリデーションエラーの形式確認"""
    res = client.get("/weather/error_test?param=abc")  # 整数でないので422
    assert res.status_code == 422
    data = res.json()
    assert "code" in data
    assert data["code"] == "VALIDATION_ERROR"
    assert "message" in data
    assert "details" in data
    assert isinstance(data["details"], list)

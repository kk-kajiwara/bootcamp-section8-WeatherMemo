@pytest.fixture(autouse=True)
def mock_user_service(monkeypatch):
    # DBアクセスをモックして、ユーザーオブジェクトだけ返す
    monkeypatch.setattr(
        "app.services.user_service.get_or_create_user_by_firebase_uid",
        lambda db, uid: type("U", (), {"firebase_uid": uid})()
    )


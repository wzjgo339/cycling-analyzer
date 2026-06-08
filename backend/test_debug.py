import sys
sys.path.insert(0, r"D:\桌面\地理\骑行APP\backend")

from app.main import app
from fastapi.testclient import TestClient

client = TestClient(app)
response = client.get("/api/rides")
print(f"Status: {response.status_code}")
print(f"Body: {response.text[:500]}")
if response.status_code >= 400:
    try:
        print(f"Detail: {response.json()}")
    except Exception as e:
        print(f"JSON error: {e}")

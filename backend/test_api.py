import sys
sys.path.insert(0, r"D:\桌面\地理\骑行APP\backend")

import asyncio
from httpx import AsyncClient, ASGITransport
from app.main import app


async def test():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        resp = await client.get("/api/rides")
        print(f"Status: {resp.status_code}")
        print(f"Body: {resp.text[:1000]}")


asyncio.run(test())

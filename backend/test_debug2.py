import sys
sys.path.insert(0, r"D:\桌面\地理\骑行APP\backend")

import asyncio
from app.database import connect_to_mongo, get_db, close_mongo_connection

async def test():
    await connect_to_mongo()
    db = get_db()
    print(f"db is None: {db is None}")
    print(f"db name: {db.name}")

    total = await db.rides.count_documents({})
    print(f"Total rides: {total}")

    cursor = db.rides.find({}, {"track_points": 0}).limit(5).sort("uploaded_at", -1)
    docs = await cursor.to_list(length=5)
    print(f"Docs: {len(docs)}")
    for doc in docs:
        doc["_id"] = str(doc["_id"])
        summary = doc.get("summary", {})
        print(f"  {doc['name']}: dist={summary.get('total_distance')}, elev={summary.get('total_elevation_gain')}, speed={summary.get('avg_speed')}")

    await close_mongo_connection()

asyncio.run(test())

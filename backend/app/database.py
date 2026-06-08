from motor.motor_asyncio import AsyncIOMotorClient
from .config import settings

client: AsyncIOMotorClient | None = None
db = None


async def connect_to_mongo():
    global client, db
    client = AsyncIOMotorClient(settings.mongodb_uri)
    db = client[settings.mongodb_db]
    await db.rides.create_index([("uploaded_at", -1)])


async def close_mongo_connection():
    global client
    if client:
        client.close()


async def get_db():
    global client, db
    if db is None:
        client = AsyncIOMotorClient(settings.mongodb_uri)
        db = client[settings.mongodb_db]
        await db.rides.create_index([("uploaded_at", -1)])
    return db

"""
database.py — Async MongoDB connection using Motor.

Usage:
    from app.database import get_db, Database

    # In a route with dependency injection:
    async def my_route(db = Depends(get_db)):
        users = db["users"]
"""
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from app.config import settings
import logging

logger = logging.getLogger(__name__)


class Database:
    client: AsyncIOMotorClient = None
    db: AsyncIOMotorDatabase = None


# Singleton instance
db_instance = Database()


async def connect_db():
    """Called on app startup — creates the Motor client and verifies connection."""
    try:
        db_instance.client = AsyncIOMotorClient(
            settings.MONGODB_URL,
            serverSelectionTimeoutMS=5000,
            maxPoolSize=10,
            minPoolSize=1,
        )
        db_instance.db = db_instance.client[settings.DATABASE_NAME]

        # Verify connection
        await db_instance.client.admin.command("ping")
        logger.info(f"✅ MongoDB connected — database: '{settings.DATABASE_NAME}'")

        # Create indexes on startup
        await create_indexes()

    except Exception as e:
        logger.error(f"❌ MongoDB connection failed: {e}")
        raise


async def disconnect_db():
    """Called on app shutdown — closes the Motor client."""
    if db_instance.client:
        db_instance.client.close()
        logger.info("MongoDB connection closed.")


async def create_indexes():
    """Create compound indexes for performance and uniqueness."""
    db = db_instance.db

    # Users — unique email
    await db["users"].create_index("email", unique=True)

    # Incidents — sort by date, geo queries
    await db["incidents"].create_index([("createdAt", -1)])
    await db["incidents"].create_index([("latitude", 1), ("longitude", 1)])
    await db["incidents"].create_index("status")
    await db["incidents"].create_index("reportedBy")

    # SOS — active lookups
    await db["sos"].create_index("status")
    await db["sos"].create_index("user")
    await db["sos"].create_index([("createdAt", -1)])

    logger.info("✅ Database indexes created.")


def get_db() -> AsyncIOMotorDatabase:
    """
    FastAPI dependency — inject the active database into any route.

    Example:
        async def route(db: AsyncIOMotorDatabase = Depends(get_db)):
            ...
    """
    return db_instance.db

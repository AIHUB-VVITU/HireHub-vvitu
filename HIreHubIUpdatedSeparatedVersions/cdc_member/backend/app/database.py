from motor.motor_asyncio import AsyncIOMotorClient
from typing import Optional
from app.config import settings
import logging

logger = logging.getLogger(__name__)


class Database:
    client: Optional[AsyncIOMotorClient] = None
    
    @classmethod
    async def connect_db(cls):
        """Connect to MongoDB"""
        try:
            cls.client = AsyncIOMotorClient(settings.MONGODB_URL)
            # Test connection
            await cls.client.admin.command('ping')
            logger.info(f"✅ Connected to MongoDB at {settings.MONGODB_URL}")
            logger.info(f"📦 Using database: {settings.DATABASE_NAME}")
            
            # Create indexes
            await cls.create_indexes()
            
        except Exception as e:
            logger.error(f"❌ Could not connect to MongoDB: {e}")
            raise
    
    @classmethod
    async def close_db(cls):
        """Close MongoDB connection"""
        if cls.client:
            cls.client.close()
            logger.info("🔌 Disconnected from MongoDB")
    
    @classmethod
    def get_database(cls):
        """Get database instance"""
        if cls.client is None:
            raise Exception("Database not connected. Call connect_db() first.")
        return cls.client[settings.DATABASE_NAME]
    
    @classmethod
    async def create_indexes(cls):
        """Create database indexes for performance"""
        try:
            db = cls.get_database()
            
            # Job Notifications indexes
            await db.job_notifications.create_index("status")
            await db.job_notifications.create_index("applicationDeadline")
            await db.job_notifications.create_index("createdAt")
            await db.job_notifications.create_index([("company", "text"), ("jobRole", "text")])
            
            # CDC Members indexes
            await db.cdc_members.create_index("email", unique=True)
            
            # Applications indexes
            await db.applications.create_index("notificationId")
            await db.applications.create_index("studentId")
            await db.applications.create_index([("notificationId", 1), ("studentId", 1)], unique=True)
            
            logger.info("📊 Database indexes created successfully")
            
        except Exception as e:
            logger.warning(f"⚠️ Could not create indexes: {e}")


# Dependency to get database in route handlers
async def get_db():
    """FastAPI dependency for database access"""
    return Database.get_database()

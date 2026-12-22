import asyncio
from app.core.database import init_db, engine
from app.models import User

async def test():
    await init_db()
    async with engine.begin() as conn:
        result = await conn.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='users'")
        row = result.fetchone()
        print(f"users table exists: {row is not None}")

asyncio.run(test())

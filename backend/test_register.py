import asyncio
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.core.database import init_db

async def test():
    await init_db()
    async with AsyncClient(transport=ASGITransport(app=app), base_url='http://test') as client:
        response = await client.post('/api/v1/auth/register', json={
            'email': 'test2@example.com',
            'full_name': 'Test User 2',
            'password': 'password123',
            'role': 'engineer'
        })
        print(f'Register Status: {response.status_code}')
        print(f'Register Response: {response.json()}')

asyncio.run(test())

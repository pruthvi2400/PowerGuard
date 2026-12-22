import asyncio
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.core.database import init_db

async def test():
    await init_db()
    async with AsyncClient(transport=ASGITransport(app=app), base_url='http://test') as client:
        # Register
        await client.post('/api/v1/auth/register', json={
            'email': 'verify@example.com',
            'full_name': 'Verify User',
            'password': 'password123',
            'role': 'engineer'
        })
        # Login
        response = await client.post('/api/v1/auth/login', json={
            'email': 'verify@example.com',
            'password': 'password123'
        })
        print(f'Login Status: {response.status_code}')
        print(f'Login Response: {response.json()}')

asyncio.run(test())

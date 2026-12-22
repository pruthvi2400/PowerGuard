import asyncio
from datetime import datetime, timedelta
from httpx import AsyncClient

async def test():
    async with AsyncClient(base_url='http://127.0.0.1:8000') as client:
        r = await client.post('/api/v1/auth/register', json={
            'email': 'calc3@example.com', 'full_name': 'Calc3 User', 'password': 'password123', 'role': 'engineer'
        })
        r = await client.post('/api/v1/auth/login', json={'email': 'calc3@example.com', 'password': 'password123'})
        token = r.json()['accessToken']
        headers = {'Authorization': f'Bearer {token}'}
        
        me = await client.get('/api/v1/auth/me', headers=headers)
        user_id = me.json()['id']
        
        r = await client.post('/api/v1/connections', headers=headers, json={
            'consumerNumber': 'CONN-CALC3-001', 'discom': 'BESCOM', 'connectionType': 'HT',
            'meterNumber': 'MTR-CALC3-001', 'tariffCategory': 'HT-Industrial',
            'sanctionedLoadKva': 1000, 'contractDemandKva': 800
        })
        connection_id = r.json()['id']
        
        r = await client.post('/api/v1/outages', headers=headers, json={
            'connectionId': connection_id, 'outageType': 'unscheduled',
            'startTime': (datetime.now() - timedelta(hours=2)).isoformat(),
            'reportedBy': user_id, 'description': 'Calc test outage', 'affectedLoadKw': 500
        })
        outage_id = r.json()['id']
        print(f'Outage ID: {outage_id}')
        
        industries = ['plastic_injection', 'cold_storage', 'data_centre', 'pharmaceutical', 'automotive', 'generic']
        for ind in industries:
            r = await client.post('/api/v1/industry/calculate', headers=headers, json={
                'outageReportId': outage_id,
                'industryId': ind,
                'durationMinutes': 120,
                'saveToDb': False
            })
            if r.status_code == 201:
                data = r.json()
                print(f'{ind}: total={data["estimatedTotalEconomicImpactInr"]}, eligible={data["potentiallyEligibleInsuranceLossInr"]}')
            else:
                print(f'{ind}: ERROR {r.status_code} {r.text[:200]}')

asyncio.run(test())

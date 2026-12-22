"""
Quick API Verification Script - Stage 5
=======================================
Manual verification of API endpoints
"""

import asyncio
from datetime import datetime, timedelta
from decimal import Decimal
from httpx import AsyncClient, ASGITransport

from app.main import app
from app.core.database import init_db
from app.models.core import User, ElectricityConnection, Facility, OutageReport
from app.core.security import get_password_hash


async def test_api():
    """Run quick API verification."""
    await init_db()
    
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        print("=" * 60)
        print("API VERIFICATION TESTS")
        print("=" * 60)
        
        # 1. Health check
        print("\n1. Health Check...")
        response = await client.get("/health")
        assert response.status_code == 200
        print(f"   OK Health check: {response.json()}")
        
        # 2. Register user
        print("\n2. User Registration...")
        response = await client.post("/api/v1/auth/register", json={
            "email": "verify@example.com",
            "full_name": "Verify User",
            "password": "password123",
            "role": "engineer"
        })
        assert response.status_code == 201
        user_data = response.json()
        print(f"   OK Registered: {user_data['email']} (ID: {user_data['id']})")
        
        # 3. Login
        print("\n3. User Login...")
        response = await client.post("/api/v1/auth/login", json={
            "email": "verify@example.com",
            "password": "password123"
        })
        assert response.status_code == 200
        token_data = response.json()
        access_token = token_data["accessToken"]
        headers = {"Authorization": f"Bearer {access_token}"}
        print(f"   OK Login successful, token type: {token_data['tokenType']}")
        
        # 4. Get current user
        print("\n4. Get Current User...")
        response = await client.get("/api/v1/auth/me", headers=headers)
        assert response.status_code == 200
        me_data = response.json()
        print(f"   OK Current user: {me_data['fullName']} ({me_data['email']})")
        
        # 5. Create connection
        print("\n5. Create Electricity Connection...")
        response = await client.post("/api/v1/connections", headers=headers, json={
            "consumerNumber": "CONN-VERIFY-001",
            "discom": "BESCOM",
            "connectionType": "HT",
            "meterNumber": "MTR-VERIFY-001",
            "tariffCategory": "HT-Industrial",
            "sanctionedLoadKva": 1000,
            "contractDemandKva": 800
        })
        assert response.status_code == 201
        conn_data = response.json()
        connection_id = conn_data["id"]
        print(f"   OK Created connection: {conn_data['consumerNumber']} (ID: {connection_id})")
        
        # 6. List connections
        print("\n6. List Connections...")
        response = await client.get("/api/v1/connections", headers=headers)
        assert response.status_code == 200
        list_data = response.json()
        print(f"   OK Found {list_data['total']} connections")
        
        # 7. Create outage
        print("\n7. Create Outage Report...")
        response = await client.post("/api/v1/outages", headers=headers, json={
            "connectionId": connection_id,
            "outageType": "unscheduled",
            "startTime": (datetime.now() - timedelta(hours=2)).isoformat(),
            "reportedBy": me_data["id"],
            "description": "Verification test outage",
            "affectedLoadKw": 500
        })
        assert response.status_code == 201
        outage_data = response.json()
        outage_id = outage_data["id"]
        print(f"   OK Created outage: {outage_id} (Type: {outage_data['outageType']})")
        
        # 8. List outages
        print("\n8. List Outages...")
        response = await client.get("/api/v1/outages", headers=headers)
        assert response.status_code == 200
        outage_list = response.json()
        print(f"   OK Found {outage_list['total']} outages")
        
        # 9. Restore outage
        print("\n9. Restore Outage...")
        response = await client.post(f"/api/v1/outages/{outage_id}/restore", headers=headers)
        assert response.status_code == 200
        restored = response.json()
        assert restored["status"] == "restored"
        print(f"   OK Outage restored: {restored['id']}")
        
        # 10. Industry profiles
        print("\n10. Industry Profiles...")
        response = await client.get("/api/v1/industry/profiles", headers=headers)
        assert response.status_code == 200
        profiles = response.json()
        print(f"   OK Found {profiles['total']} industry profiles")
        
        # 11. Resilience assessment
        print("\n11. Resilience Assessment...")
        response = await client.post("/api/v1/resilience/assess", headers=headers, json={
            "facilityId": "test-fac-001",  # May not exist, test error handling
            "assessmentDate": datetime.now().isoformat(),
            "overallScore": 75.5,
            "pillarScores": {"electrical": 80, "mechanical": 70},
            "vulnerabilities": [],
            "improvementRecommendations": []
        })
        print(f"   OK Assessment endpoint responded: {response.status_code}")
        
        # 12. What-if scenario
        print("\n12. What-If Scenario...")
        response = await client.post("/api/v1/resilience/what-if", headers=headers, json={
            "facilityId": "test-fac-001",
            "name": "Test Scenario",
            "scenarioType": "backup_power",
            "parameters": {},
            "baselineResilienceScore": 75.5,
            "projectedResilienceScore": 90.0
        })
        print(f"   OK What-if endpoint responded: {response.status_code}")
        
        # 13. Insurance policies
        print("\n13. Insurance Policies...")
        response = await client.get("/api/v1/insurance/policies", headers=headers)
        assert response.status_code == 200
        policies = response.json()
        print(f"   OK Found {policies['total']} insurance policies")
        
        # 14. AI knowledge stats
        print("\n14. AI Knowledge Base...")
        response = await client.get("/api/v1/ai/knowledge/stats", headers=headers)
        assert response.status_code == 200
        stats = response.json()
        print(f"   OK Knowledge base stats: {stats['totalEntries']} entries")
        
        # 15. RAG search
        print("\n15. RAG Search...")
        response = await client.post("/api/v1/ai/rag/search", headers=headers, json={
            "query": "power outage",
            "topK": 3
        })
        assert response.status_code == 200
        search = response.json()
        print(f"   OK Search returned {search['totalResults']} results")
        
        # 16. Chat completion
        print("\n16. Chat Completion...")
        response = await client.post("/api/v1/ai/chat/completions", headers=headers, json={
            "messages": [{"role": "user", "content": "Hello"}],
            "model": "local-model"
        })
        assert response.status_code == 200
        chat = response.json()
        print(f"   OK Chat completion: {chat['choices'][0]['message']['content'][:50]}...")
        
        # 17. Unauthorized access test
        print("\n17. Unauthorized Access Test...")
        response = await client.get("/api/v1/connections")
        assert response.status_code == 401
        print(f"   OK Unauthorized correctly rejected: {response.status_code}")
        
        # 18. Invalid file upload test
        print("\n18. File Upload Validation...")
        files = {"file": ("test.exe", b"bad content", "application/x-msdownload")}
        data = {"outageReportId": outage_id}
        response = await client.post("/api/v1/upload/evidence", headers=headers, files=files, data=data)
        assert response.status_code == 415
        print(f"   OK Invalid file type correctly rejected: {response.status_code}")
        
        # 19. Valid file upload test
        print("\n19. Valid File Upload...")
        files = {"file": ("test.jpg", b"fake image", "image/jpeg")}
        data = {"outageReportId": outage_id, "category": "meter_reading"}
        response = await client.post("/api/v1/upload/evidence", headers=headers, files=files, data=data)
        assert response.status_code == 201
        upload = response.json()
        print(f"   OK File uploaded: {upload['fileName']} ({upload['documentType']})")
        
        print("\n" + "=" * 60)
        print("ALL VERIFICATION TESTS PASSED!")
        print("=" * 60)


if __name__ == "__main__":
    asyncio.run(test_api())

"""
API Integration Tests - Stage 5
===============================
Tests for all router endpoints
"""

import pytest
import uuid
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from httpx import AsyncClient, ASGITransport
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.pool import StaticPool

from app.main import app
from app.core.database import Base, get_db
from app.models.core import User, ElectricityConnection, Facility, OutageReport
from app.core.security import get_password_hash


# Test fixtures
@pytest.fixture(scope="session")
def anyio_backend():
    return "asyncio"


async def _delete_if_exists(db_session: AsyncSession, model, pk) -> None:
    """Delete a fixture row only if it still exists in the database.

    A test may delete the row through the API (committed via the request
    session); unconditionally deleting the fixture's identity-mapped
    instance then issues a DELETE matching 0 rows (SQLAlchemy SAWarning).
    """
    existing = (await db_session.execute(
        select(model).where(model.id == pk)
    )).scalar_one_or_none()
    if existing is not None:
        await db_session.delete(existing)
        await db_session.commit()


@pytest.fixture(scope="function")
async def db_session():
    engine = create_async_engine(
        "sqlite+aiosqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    session_maker = async_sessionmaker(
        engine,
        class_=AsyncSession,
        expire_on_commit=False,
        autoflush=False,
    )

    async def override_get_db():
        async with session_maker() as session:
            try:
                yield session
                await session.commit()
            except Exception:
                await session.rollback()
                raise

    app.dependency_overrides[get_db] = override_get_db

    session = session_maker()
    try:
        yield session
    finally:
        app.dependency_overrides.pop(get_db, None)
        await session.close()
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.drop_all)
        await engine.dispose()


@pytest.fixture(scope="function")
async def client(db_session):
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()


@pytest.fixture(scope="function")
async def test_user(db_session: AsyncSession):
    """Create a test user."""
    user = User(
        id="test-user-001",
        name="Test User",
        email="test@example.com",
        mobile="+919999999999",
        role="engineer",
        state="Karnataka",
        city="Bengaluru",
        preferred_language="English",
        organization_name="Test Org",
        password_hash=get_password_hash("testpassword123")
    )
    db_session.add(user)
    await db_session.commit()
    await db_session.refresh(user)
    yield user
    # Cleanup (row may already have been deleted via the API)
    await _delete_if_exists(db_session, User, user.id)


@pytest.fixture(scope="function")
async def auth_headers(client: AsyncClient, test_user: User):
    """Get authentication headers for test user."""
    response = await client.post("/api/v1/auth/login", json={
        "email": "test@example.com",
        "password": "testpassword123"
    })
    assert response.status_code == 200
    token = response.json()["accessToken"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture(scope="function")
async def test_facility(db_session: AsyncSession, test_user: User):
    """Create a test facility."""
    facility = Facility(
        id="test-fac-001",
        user_id=test_user.id,
        name="Test Facility",
        industry_id="automotive",
        type="manufacturing",
        address="123 Test St",
        city="Bengaluru",
        state="Karnataka",
        connection_ids=[],
        primary_discom="BESCOM",
        sanctioned_load_kw=1000.0,
        operating_shifts_per_day=3
    )
    db_session.add(facility)
    await db_session.commit()
    await db_session.refresh(facility)
    yield facility
    await _delete_if_exists(db_session, Facility, facility.id)


@pytest.fixture(scope="function")
async def test_connection(db_session: AsyncSession, test_user: User, test_facility: Facility):
    """Create a test electricity connection."""
    conn = ElectricityConnection(
        id="test-conn-001",
        user_id=test_user.id,
        facility_id=test_facility.id,
        consumer_name=test_user.name,
        consumer_number="CONN123456",
        meter_number="MTR123456",
        discom="BESCOM",
        state="Karnataka",
        district="Bengaluru Urban",
        city="Bengaluru",
        connection_type="industrial",
        tariff_category="HT-Industrial",
        sanctioned_load_kw=1000.0,
        contract_demand_kva=800.0,
        status="active"
    )
    db_session.add(conn)
    await db_session.commit()
    await db_session.refresh(conn)
    yield conn
    await _delete_if_exists(db_session, ElectricityConnection, conn.id)


# =====================================================================
# AUTH TESTS
# =====================================================================

class TestAuth:
    async def test_register_success(self, client: AsyncClient):
        response = await client.post("/api/v1/auth/register", json={
            "email": "newuser@example.com",
            "full_name": "New User",
            "password": "password123",
            "role": "engineer"
        })
        assert response.status_code == 201
        data = response.json()
        assert data["email"] == "newuser@example.com"
        assert data["fullName"] == "New User"
        assert "id" in data

    async def test_register_duplicate_email(self, client: AsyncClient, test_user: User):
        response = await client.post("/api/v1/auth/register", json={
            "email": "test@example.com",
            "full_name": "Duplicate User",
            "password": "password123",
            "role": "engineer"
        })
        assert response.status_code == 400
        assert "already registered" in response.json()["detail"]

    async def test_login_success(self, client: AsyncClient, test_user: User):
        response = await client.post("/api/v1/auth/login", json={
            "email": "test@example.com",
            "password": "testpassword123"
        })
        assert response.status_code == 200
        data = response.json()
        assert "accessToken" in data
        assert data["tokenType"] == "bearer"
        assert data["user"]["email"] == "test@example.com"

    async def test_login_invalid_password(self, client: AsyncClient, test_user: User):
        response = await client.post("/api/v1/auth/login", json={
            "email": "test@example.com",
            "password": "wrongpassword"
        })
        assert response.status_code == 401

    async def test_login_nonexistent_user(self, client: AsyncClient):
        response = await client.post("/api/v1/auth/login", json={
            "email": "nonexistent@example.com",
            "password": "password123"
        })
        assert response.status_code == 401

    async def test_get_me(self, client: AsyncClient, auth_headers: dict):
        response = await client.get("/api/v1/auth/me", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["email"] == "test@example.com"
        assert data["fullName"] == "Test User"

    async def test_get_me_unauthorized(self, client: AsyncClient):
        response = await client.get("/api/v1/auth/me")
        assert response.status_code == 401


# =====================================================================
# CONNECTIONS TESTS
# =====================================================================

class TestConnections:
    async def test_list_connections(self, client: AsyncClient, auth_headers: dict, test_connection: ElectricityConnection):
        response = await client.get("/api/v1/connections", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["total"] >= 1
        assert len(data["items"]) >= 1
        assert data["items"][0]["consumerNumber"] == "CONN123456"

    async def test_create_connection(self, client: AsyncClient, auth_headers: dict, test_facility: Facility):
        response = await client.post("/api/v1/connections", headers=auth_headers, json={
            "consumerNumber": "CONN789012",
            "discom": "BESCOM",
            "connectionType": "HT",
            "meterNumber": "MTR789012",
            "tariffCategory": "HT-Industrial",
            "sanctionedLoadKva": 500,
            "contractDemandKva": 400,
            "facilityId": test_facility.id
        })
        assert response.status_code == 201
        data = response.json()
        assert data["consumerNumber"] == "CONN789012"
        assert data["discom"] == "BESCOM"

    async def test_create_connection_invalid_facility(self, client: AsyncClient, auth_headers: dict):
        response = await client.post("/api/v1/connections", headers=auth_headers, json={
            "consumerNumber": "CONN999",
            "discom": "BESCOM",
            "connectionType": "HT",
            "meterNumber": "MTR999",
            "tariffCategory": "HT-Industrial",
            "facilityId": "non-existent-facility"
        })
        assert response.status_code == 404

    async def test_get_connection(self, client: AsyncClient, auth_headers: dict, test_connection: ElectricityConnection):
        response = await client.get(f"/api/v1/connections/{test_connection.id}", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["id"] == test_connection.id
        assert data["consumerNumber"] == test_connection.consumer_number

    async def test_get_connection_not_found(self, client: AsyncClient, auth_headers: dict):
        response = await client.get("/api/v1/connections/non-existent", headers=auth_headers)
        assert response.status_code == 404

    async def test_update_connection(self, client: AsyncClient, auth_headers: dict, test_connection: ElectricityConnection):
        response = await client.put(f"/api/v1/connections/{test_connection.id}", headers=auth_headers, json={
            "tariffCategory": "HT-Industrial-Updated",
            "contractDemandKva": 900
        })
        assert response.status_code == 200
        data = response.json()
        assert data["tariffCategory"] == "HT-Industrial-Updated"
        assert data["contractDemandKva"] == 900

    async def test_delete_connection(self, client: AsyncClient, auth_headers: dict, test_connection: ElectricityConnection):
        response = await client.delete(f"/api/v1/connections/{test_connection.id}", headers=auth_headers)
        assert response.status_code == 204

        # Verify deleted
        response = await client.get(f"/api/v1/connections/{test_connection.id}", headers=auth_headers)
        assert response.status_code == 404

    async def test_unauthorized_access(self, client: AsyncClient):
        response = await client.get("/api/v1/connections")
        assert response.status_code == 401


# =====================================================================
# OUTAGES TESTS
# =====================================================================

def assessment_terms():
    return {
        "policyLabel": "Factory cover", "validFrom": "2025-01-02", "validUntil": "2025-01-02",
        "trigger": "confirmed", "damage": "not_required", "waitingMinutes": 90,
        "categories": ["production", "equipment"], "deductible": "50.25", "limit": "200",
    }


class TestOutages:
    async def test_active_report_export(self, client, auth_headers, test_connection):
        created = await client.post("/api/v1/outages", headers=auth_headers, json={
            "connectionId": test_connection.id, "reportedBy": "test-user-001",
            "startTime": "2025-01-01T00:00:00Z", "outageType": "unscheduled",
            "description": "Power interruption",
        })
        url = f"/api/v1/outages/{created.json()['id']}/report"
        assert (await client.get(url)).status_code in (401, 403)
        result = await client.get(url, headers=auth_headers)
        assert result.status_code == 200
        assert "no-store" in result.headers["cache-control"]
        data = result.json()
        assert data["consumerNumber"] == test_connection.consumer_number
        assert data["outage"]["lossEstimate"] is None
        assert data["outage"]["restorationTime"] is None
        assert data["recommendations"]["actions"][0]["key"] == "active"

    async def test_outage_assistant(self, client, auth_headers, test_connection, monkeypatch):
        import httpx
        from app.services import outage_assistant as service

        created = await client.post("/api/v1/outages", headers=auth_headers, json={
            "connectionId": test_connection.id, "reportedBy": "test-user-001",
            "startTime": "2025-01-01T19:00:00Z", "endTime": "2025-01-01T20:30:00Z",
            "description": "private report", "outageType": "unscheduled",
        })
        path = "/api/v1/outages/" + created.json()["id"]
        await client.put(path + "/loss-estimate", headers=auth_headers, json={
            "lostUnitsPerHour": 0, "contributionPerUnit": 0, "idleLabourPerHour": 0,
            "equipmentCost": 125, "fuelLitres": 0, "pricePerLitre": 0,
        })
        url = path + "/assistant"
        payload = {"question": "How much did I lose?"}
        assert (await client.post(url, json=payload)).status_code in (401, 403)
        assert (await client.post(url, headers=auth_headers, json={"question": " "})).status_code == 422
        monkeypatch.setattr(service.settings, "LM_STUDIO_BASE_URL", "http://127.0.0.1:1234/v1")

        async def fake_post(self, endpoint, **kwargs):
            assert "private" not in str(kwargs) and "125" not in str(kwargs)
            return httpx.Response(200, request=httpx.Request("POST", endpoint),
                                  json={"choices": [{"message": {"content": "loss"}}]})

        monkeypatch.setattr(httpx.AsyncClient, "post", fake_post)
        result = await client.request("POST", url, headers=auth_headers, json=payload)
        assert result.json()["source"] == "local_model"
        assert "125.00" in result.json()["answer"]
        monkeypatch.setattr(service.settings, "LM_STUDIO_BASE_URL", "https://example.com/v1")
        for question, expected in [("duration", "90 minutes"), ("insurance", "No insurance"),
                                   ("next steps", "INR"), ("xyz", "Ask about")]:
            result = await client.request("POST", url, headers=auth_headers, json={"question": question})
            assert result.json()["source"] == "rules"
            assert expected in result.json()["answer"]

    async def test_recommendations(self, client, auth_headers, test_connection, monkeypatch):
        import httpx
        from app.services import recommendations as service

        async def create(day, minutes=None):
            start = datetime(2025, 1, day, tzinfo=timezone.utc)
            payload = {
                "connectionId": test_connection.id, "reportedBy": "test-user-001",
                "startTime": start.isoformat(), "outageType": "unscheduled",
                "description": "private description",
            }
            if minutes is not None:
                payload["endTime"] = (start + timedelta(minutes=minutes)).isoformat()
            response = await client.post("/api/v1/outages", headers=auth_headers, json=payload)
            return "/api/v1/outages/" + response.json()["id"]

        active = await create(1)
        result = await client.get(active + "/recommendations", headers=auth_headers)
        assert result.json()["actions"][0]["key"] == "active"
        inputs = {
            "lostUnitsPerHour": 0, "contributionPerUnit": 0, "idleLabourPerHour": 0,
            "equipmentCost": 100, "fuelLitres": 0, "pricePerLitre": 0,
        }
        for day, minutes, cost in [(2, 55, 100), (3, 60, 150), (4, 65, 200),
                                   (5, 100, 900), (8, 60, 999)]:
            path = await create(day, minutes)
            response = await client.put(path + "/loss-estimate", headers=auth_headers,
                                        json={**inputs, "equipmentCost": cost})
            assert response.status_code == 200
        path = await create(7, 60)
        url = path + "/recommendations"
        result = (await client.get(url, headers=auth_headers)).json()
        assert result["ranking"] == "rules" and result["comparableCount"] == 3
        assert [a["key"] for a in result["actions"]] == ["estimate", "history", "pattern"]
        assert "150.00" in result["actions"][1]["reason"]
        assert "3 of 3" in result["actions"][2]["reason"]
        await client.put(path + "/loss-estimate", headers=auth_headers, json=inputs)
        await client.put(path + "/insurance-assessment", headers=auth_headers,
                         json={**assessment_terms(), "policyLabel": "private policy"})
        actions = (await client.get(url, headers=auth_headers)).json()["actions"]
        assert [a["key"] for a in actions] == ["equipment", "blocked", "history", "pattern"]

        monkeypatch.setattr(service.settings, "LM_STUDIO_BASE_URL", "http://127.0.0.1:1234/v1")
        reply = '["history","pattern","blocked","equipment"]'

        async def fake_post(self, endpoint, **kwargs):
            assert endpoint == "http://127.0.0.1:1234/v1/chat/completions"
            prompt = str(kwargs["json"])
            assert "private" not in prompt and "100.00" not in prompt
            return httpx.Response(200, request=httpx.Request("POST", endpoint),
                                  json={"choices": [{"message": {"content": reply}}]})

        monkeypatch.setattr(httpx.AsyncClient, "post", fake_post)
        ranked = (await client.get(url + "?local_model=true", headers=auth_headers)).json()
        assert ranked["ranking"] == "local_model" and ranked["actions"][0] == actions[2]
        reply = '["invented"]'
        fallback = (await client.get(url + "?local_model=true", headers=auth_headers)).json()
        assert fallback["ranking"] == "fallback" and fallback["actions"] == actions
        monkeypatch.setattr(service.settings, "LM_STUDIO_BASE_URL", "https://example.com/v1")
        assert await service.rank_locally([service.Action(**a) for a in actions]) is None

    async def test_insurance_assessment(self, client, auth_headers, test_connection):
        created = await client.post("/api/v1/outages", headers=auth_headers, json={
            "connectionId": test_connection.id, "reportedBy": "test-user-001",
            "startTime": "2025-01-01T19:00:00Z", "endTime": "2025-01-01T20:30:00Z",
            "outageType": "unscheduled",
        })
        path = f"/api/v1/outages/{created.json()['id']}"
        terms = assessment_terms()
        url = path + "/insurance-assessment"

        async def assess(**changes):
            return await client.put(url, headers=auth_headers, json={**terms, **changes})

        assert (await assess()).status_code == 409
        inputs = {
            "lostUnitsPerHour": 10, "contributionPerUnit": 20, "idleLabourPerHour": 50,
            "equipmentCost": 100, "fuelLitres": 2.5, "pricePerLitre": 90,
        }
        await client.put(path + "/loss-estimate", headers=auth_headers, json=inputs)
        for change in ({"deductible": -1}, {"categories": ["labour", "labour"]},
                       {"validUntil": "2024-01-01"}, {"recovery": 100}):
            assert (await assess(**change)).status_code == 422
        for change in ({"waitingMinutes": 91}, {"trigger": "excluded"}, {"damage": "absent"},
                       {"validFrom": "2024-01-01", "validUntil": "2025-01-01"}, {"categories": []}):
            blocked = (await assess(**change)).json()["insurance"]
            assert blocked["status"] == "blocked" and blocked["recovery"] == "0.00"
        review = (await assess(trigger="unknown")).json()["insurance"]
        assert review["status"] == "review" and review["recovery"] is None
        result = (await assess()).json()["insurance"]
        assert result["eventDate"] == "2025-01-02"
        assert result["selectedLoss"] == "400.00"
        assert result["deductibleApplied"] == "50.25"
        assert result["aboveLimit"] == "149.75"
        assert result["recovery"] == "200.00" and result["remaining"] == "500.00"
        updated = await client.put(path + "/loss-estimate", headers=auth_headers,
                                   json={**inputs, "lostUnitsPerHour": 0})
        assert updated.json()["insurance"]["recovery"] == "49.75"
        history = await client.get("/api/v1/outages", headers=auth_headers)
        assert history.json()["items"][0]["lossEstimate"] == updated.json()
        exported = await client.get(path + "/report", headers=auth_headers)
        assert exported.json()["outage"]["lossEstimate"] == updated.json()

    async def test_loss_estimate(self, client, auth_headers, test_connection):
        created = await client.post("/api/v1/outages", headers=auth_headers, json={
            "connectionId": test_connection.id, "reportedBy": "test-user-001",
            "startTime": "2025-01-01T00:00:00Z", "endTime": "2025-01-01T01:30:00Z",
            "outageType": "unscheduled",
        })
        assert created.status_code == 201
        path = f"/api/v1/outages/{created.json()['id']}"
        url = path + "/loss-estimate"
        inputs = {
            "lostUnitsPerHour": "10", "contributionPerUnit": "20",
            "idleLabourPerHour": "50", "equipmentCost": "100",
            "fuelLitres": "2.5", "pricePerLitre": "90",
        }
        saved = await client.put(url, headers=auth_headers, json=inputs)
        assert saved.status_code == 200
        assert saved.json() == {
            "insurance": None, "inputs": inputs, "production": "300.00", "labour": "75.00",
            "equipment": "100.00", "generator": "225.00", "total": "700.00",
        }
        for invalid in ({"fuelLitres": "-1"}, {"equipmentCost": "0.009"}, {"total": "10"}):
            rejected = await client.put(url, headers=auth_headers, json={**inputs, **invalid})
            assert rejected.status_code == 422
        history = await client.get("/api/v1/outages", headers=auth_headers)
        assert history.json()["items"][0]["lossEstimate"] == saved.json()
        edited = await client.put(url, headers=auth_headers, json={**inputs, "idleLabourPerHour": "0.01"})
        assert edited.json()["total"] == "625.02"
        detail = await client.get(path, headers=auth_headers)
        assert detail.json()["lossEstimate"] == edited.json()

    async def test_dashboard_is_scoped_to_account(self, client, auth_headers, test_connection):
        created = await client.post("/api/v1/outages", headers=auth_headers, json={
            "connectionId": test_connection.id, "reportedBy": "test-user-001",
            "startTime": "2025-01-01T00:00:00Z", "outageType": "unscheduled",
        })
        assert created.status_code == 201
        credentials = {"email": "second@example.com", "password": "testpassword123"}
        registered = await client.post("/api/v1/auth/register", json={
            **credentials, "fullName": "Second Account", "mobile": "9876501234",
        })
        assert registered.status_code == 201
        login = await client.post("/api/v1/auth/login", json=credentials)
        other = {"Authorization": "Bearer " + login.json()["accessToken"]}
        for resource in ("connections", "outages"):
            url = "/api/v1/" + resource
            owner = await client.get(url, headers=auth_headers)
            assert owner.json()["total"] == 1
            response = await client.get(url, headers=other)
            assert response.json()["total"] == 0
            assert response.json()["items"] == []
        restore = await client.post(
            f"/api/v1/outages/{created.json()['id']}/restore", headers=other
        )
        assert restore.status_code == 404
        path = f"/api/v1/outages/{created.json()['id']}/loss-estimate"
        inputs = {
            "lostUnitsPerHour": 0, "contributionPerUnit": 0, "idleLabourPerHour": 0,
            "equipmentCost": 0, "fuelLitres": 0, "pricePerLitre": 0,
        }
        export = path.replace("loss-estimate", "report")
        assert (await client.get(export, headers=other)).status_code == 404
        advice = path.replace("loss-estimate", "recommendations")
        assert (await client.get(advice, headers=other)).status_code == 404
        insurance = path.replace("loss-estimate", "insurance-assessment")
        assert (await client.put(insurance, headers=other, json=assessment_terms())).status_code == 404
        assert (await client.put(path, headers=other, json=inputs)).status_code == 404
        assert (await client.put(path, headers=auth_headers, json=inputs)).status_code == 409

    async def test_outage_history_and_restoration(self, client, auth_headers, test_connection):
        payload = {
            "connectionId": test_connection.id, "reportedBy": "test-user-001",
            "startTime": "2025-01-01T05:30:00+05:30", "outageType": "unscheduled",
        }
        ids = set()
        for _ in range(2):
            created = await client.post("/api/v1/outages", headers=auth_headers, json=payload)
            assert created.status_code == 201
            report = created.json()
            assert report["startTime"].startswith("2025-01-01T00:00:00")
            ids.add(uuid.UUID(report["id"]))
        assert len(ids) == 2
        url = f"/api/v1/outages/{report['id']}/restore"
        restored = await client.post(url, headers=auth_headers)
        assert restored.status_code == 200
        repeated = await client.post(url, headers=auth_headers)
        assert repeated.json()["restorationTime"] == restored.json()["restorationTime"]
        history = await client.get("/api/v1/outages", headers=auth_headers)
        assert {uuid.UUID(item["id"]) for item in history.json()["items"]} == ids


    async def test_create_outage(self, client: AsyncClient, auth_headers: dict, test_connection: ElectricityConnection):
        response = await client.post("/api/v1/outages", headers=auth_headers, json={
            "connectionId": test_connection.id,
            "outageType": "unscheduled",
            "startTime": (datetime.now() - timedelta(hours=1)).isoformat(),
            "reportedBy": "test-user-001",
            "description": "Power outage due to transformer failure",
            "affectedLoadKw": 500
        })
        assert response.status_code == 201
        data = response.json()
        assert data["outageType"] == "unscheduled"
        assert data["description"] == "Power outage due to transformer failure"

    async def test_create_outage_invalid_connection(self, client: AsyncClient, auth_headers: dict):
        response = await client.post("/api/v1/outages", headers=auth_headers, json={
            "connectionId": "non-existent",
            "outageType": "unscheduled",
            "startTime": datetime.now().isoformat(),
            "reportedBy": "test-user-001",
            "description": "Test"
        })
        assert response.status_code == 404

    async def test_restore_outage(self, client: AsyncClient, auth_headers: dict, test_connection: ElectricityConnection, db_session: AsyncSession):
        # Create outage first
        outage = OutageReport(
            id="test-outage-restore",
            user_id="test-user-001",
            connection_id=test_connection.id,
            outage_type="unscheduled",
            start_time=datetime.now(timezone.utc) - timedelta(hours=1),
            description="Test outage for restore",
            status="reported",
            latitude=12.9716,
            longitude=77.5946
        )
        db_session.add(outage)
        await db_session.commit()

        response = await client.post(f"/api/v1/outages/{outage.id}/restore", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "restored"
        assert data["endTime"] is not None


# =====================================================================
# INDUSTRY TESTS
# =====================================================================

class TestIndustry:
    async def test_list_industry_profiles(self, client: AsyncClient, auth_headers: dict):
        response = await client.get("/api/v1/industry/profiles", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert "items" in data
        assert "total" in data

    async def test_get_industry_profile(self, client: AsyncClient, auth_headers: dict):
        response = await client.get("/api/v1/industry/profiles/automotive", headers=auth_headers)
        # May return 404 if not seeded, that's OK
        assert response.status_code in [200, 404]

    async def test_list_branches(self, client: AsyncClient, auth_headers: dict):
        response = await client.get("/api/v1/industry/branches", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert "items" in data

    async def test_get_cost_config(self, client: AsyncClient, auth_headers: dict):
        response = await client.get("/api/v1/industry/cost-config", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert "items" in data


# =====================================================================
# RESILIENCE TESTS
# =====================================================================

class TestResilience:
    async def test_list_assessments(self, client: AsyncClient, auth_headers: dict, test_facility: Facility):
        response = await client.get("/api/v1/resilience/assess", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert "items" in data

    async def test_create_assessment(self, client: AsyncClient, auth_headers: dict, test_facility: Facility):
        response = await client.post("/api/v1/resilience/assess", headers=auth_headers, json={
            "facilityId": test_facility.id,
            "assessmentDate": datetime.now().isoformat(),
            "overallScore": 75.5,
            "pillarScores": {"electrical": 80, "mechanical": 70, "operational": 75},
            "vulnerabilities": [{"pillar": "mechanical", "description": "Aging equipment"}],
            "improvementRecommendations": [{"pillar": "mechanical", "action": "Replace aging transformers"}],
            "assessorName": "Test Engineer"
        })
        assert response.status_code == 201
        data = response.json()
        assert data["overallScore"] == 75.5
        assert data["facilityId"] == test_facility.id

    async def test_create_what_if_scenario(self, client: AsyncClient, auth_headers: dict, test_facility: Facility):
        response = await client.post("/api/v1/resilience/what-if", headers=auth_headers, json={
            "facilityId": test_facility.id,
            "name": "Backup Generator Upgrade",
            "scenarioType": "backup_power",
            "parameters": {"generatorCapacityKva": 1000},
            "baselineResilienceScore": 75.5,
            "projectedResilienceScore": 90.0,
            "costEstimate": 5000000,
            "paybackPeriodMonths": 24
        })
        assert response.status_code == 201
        data = response.json()
        assert data["name"] == "Backup Generator Upgrade"
        assert data["scenarioType"] == "backup_power"

    async def test_list_what_if_scenarios(self, client: AsyncClient, auth_headers: dict):
        response = await client.get("/api/v1/resilience/what-if", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert "items" in data


# =====================================================================
# INSURANCE TESTS
# =====================================================================

class TestInsurance:
    async def test_list_policies(self, client: AsyncClient, auth_headers: dict):
        response = await client.get("/api/v1/insurance/policies", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert "items" in data

    async def test_create_policy(self, client: AsyncClient, auth_headers: dict):
        response = await client.post("/api/v1/insurance/policies", headers=auth_headers, json={
            "policyNumber": "POL-TEST-001",
            "insurerName": "Test Insurance Co",
            "policyType": "business_interruption",
            "coverageLimit": 10000000,
            "deductible": 500000,
            "premiumAmount": 200000,
            "startDate": datetime.now().isoformat(),
            "endDate": (datetime.now() + timedelta(days=365)).isoformat(),
            "waitingPeriodHours": 24,
            "maxIndemnityPeriodDays": 365
        })
        assert response.status_code == 201
        data = response.json()
        assert data["policyNumber"] == "POL-TEST-001"
        assert data["insurerName"] == "Test Insurance Co"

    async def test_list_claims(self, client: AsyncClient, auth_headers: dict):
        response = await client.get("/api/v1/insurance/claims", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert "items" in data


# =====================================================================
# AI TESTS
# =====================================================================

class TestAI:
    async def test_knowledge_stats(self, client: AsyncClient, auth_headers: dict):
        response = await client.get("/api/v1/ai/knowledge/stats", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert "total_entries" in data

    async def test_rag_search(self, client: AsyncClient, auth_headers: dict):
        response = await client.post("/api/v1/ai/rag/search", headers=auth_headers, json={
            "query": "power outage",
            "topK": 5
        })
        assert response.status_code == 200
        data = response.json()
        assert "results" in data
        assert "query" in data

    async def test_chat_completion(self, client: AsyncClient, auth_headers: dict):
        response = await client.post("/api/v1/ai/chat/completions", headers=auth_headers, json={
            "messages": [{"role": "user", "content": "Hello"}],
            "model": "local-model"
        })
        assert response.status_code == 200
        data = response.json()
        assert "choices" in data
        assert len(data["choices"]) > 0

    async def test_create_chat_session(self, client: AsyncClient, auth_headers: dict):
        response = await client.post("/api/v1/ai/chat/sessions", headers=auth_headers, json={
            "title": "Test Session"
        })
        assert response.status_code == 201
        data = response.json()
        assert data["title"] == "Test Session"
        assert data["userId"] == "test-user-001"


# =====================================================================
# UPLOAD TESTS
# =====================================================================

class TestUpload:
    async def test_upload_evidence(self, client: AsyncClient, auth_headers: dict, test_connection: ElectricityConnection, db_session: AsyncSession):
        # Create outage first
        outage = OutageReport(
            id="test-outage-upload",
            user_id="test-user-001",
            connection_id=test_connection.id,
            outage_type="unscheduled",
            start_time=datetime.now() - timedelta(hours=1),
            description="Outage for upload test",
            status="reported",
            latitude=12.9716,
            longitude=77.5946
        )
        db_session.add(outage)
        await db_session.commit()

        # Upload file
        files = {"file": ("test.jpg", b"fake image content", "image/jpeg")}
        data = {
            "outage_report_id": outage.id,
            "category": "meter_reading",
            "description": "Meter reading during outage"
        }
        response = await client.post("/api/v1/upload/evidence", headers=auth_headers, files=files, data=data)
        assert response.status_code == 201
        result = response.json()
        assert result["outageReportId"] == outage.id
        assert result["documentType"] == "meter_reading"

    async def test_upload_invalid_file_type(self, client: AsyncClient, auth_headers: dict, test_connection: ElectricityConnection, db_session: AsyncSession):
        outage = OutageReport(
            id="test-outage-upload2",
            user_id="test-user-001",
            connection_id=test_connection.id,
            outage_type="unscheduled",
            start_time=datetime.now() - timedelta(hours=1),
            description="Outage for upload test",
            status="reported",
            latitude=12.9716,
            longitude=77.5946
        )
        db_session.add(outage)
        await db_session.commit()

        files = {"file": ("test.exe", b"executable content", "application/x-msdownload")}
        data = {"outage_report_id": outage.id}
        response = await client.post("/api/v1/upload/evidence", headers=auth_headers, files=files, data=data)
        assert response.status_code == 415

    async def test_list_evidence(self, client: AsyncClient, auth_headers: dict):
        response = await client.get("/api/v1/upload/evidence", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert "items" in data


# =====================================================================
# REGRESSION TESTS (stabilization of the nine pre-existing failures)
# =====================================================================

class TestRegressionConnections:
    async def test_contract_demand_and_sanctioned_load_are_numeric(self, client: AsyncClient, auth_headers: dict, test_connection: ElectricityConnection):
        response = await client.put(f"/api/v1/connections/{test_connection.id}", headers=auth_headers, json={
            "contractDemandKva": 900,
            "sanctionedLoadKw": 1200,
        })
        assert response.status_code == 200
        data = response.json()
        for field, expected in (("contractDemandKva", 900), ("sanctionedLoadKw", 1200)):
            assert isinstance(data[field], (int, float))
            assert not isinstance(data[field], bool)
            assert data[field] == expected

        get_response = await client.get(f"/api/v1/connections/{test_connection.id}", headers=auth_headers)
        assert get_response.status_code == 200
        get_data = get_response.json()
        assert isinstance(get_data["contractDemandKva"], (int, float))
        assert get_data["contractDemandKva"] == 900
        # Canonical frontend (TS ElectricityConnection) fields are present
        assert get_data["consumerName"] == "Test User"
        assert get_data["state"] == "Karnataka"
        assert get_data["district"] == "Bengaluru Urban"
        assert get_data["city"] == "Bengaluru"
        assert get_data["status"] == "active"
        assert "substationId" in get_data
        assert "feederId" in get_data
        assert "area" in get_data
        assert "address" in get_data


class TestRegressionOutages:
    async def _create_outage(self, db_session: AsyncSession, test_connection: ElectricityConnection, suffix: str) -> OutageReport:
        outage = OutageReport(
            id=f"outage-regr-{suffix}",
            user_id="test-user-001",
            connection_id=test_connection.id,
            facility_id=test_connection.facility_id,
            outage_type="unscheduled",
            start_time=datetime(2026, 1, 1, 10, 0, 0),
            status="reported",
            duration_minutes=60,
            description="Regression outage",
            latitude=12.9716,
            longitude=77.5946,
        )
        db_session.add(outage)
        await db_session.commit()
        return outage

    async def test_restore_populates_end_time_and_restoration_time(self, client: AsyncClient, auth_headers: dict, test_connection: ElectricityConnection, db_session: AsyncSession):
        outage = await self._create_outage(db_session, test_connection, "restore")

        response = await client.post(f"/api/v1/outages/{outage.id}/restore", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "restored"
        assert data["endTime"] is not None
        assert data["restorationTime"] is not None
        assert data["endTime"] == data["restorationTime"]
        assert isinstance(data["durationMinutes"], int)
        assert data["durationMinutes"] >= 0
        # Canonical frontend (TS OutageReport) fields are present
        assert data["userId"] == "test-user-001"
        assert data["latitude"] == 12.9716
        assert data["longitude"] == 77.5946
        assert "feederName" in data
        assert "corroboratedReportsCount" in data

    async def test_update_outage_end_time_maps_to_restoration_time(self, client: AsyncClient, auth_headers: dict, test_connection: ElectricityConnection, db_session: AsyncSession):
        outage = await self._create_outage(db_session, test_connection, "update")

        response = await client.put(f"/api/v1/outages/{outage.id}", headers=auth_headers, json={
            "endTime": "2026-01-01T12:00:00",
        })
        assert response.status_code == 200
        data = response.json()
        assert data["endTime"] is not None
        assert data["restorationTime"] is not None
        assert data["durationMinutes"] == 120


class TestRegressionResilience:
    async def test_create_and_list_assessment_roundtrip(self, client: AsyncClient, auth_headers: dict, test_facility: Facility, test_connection: ElectricityConnection):
        payload = {
            "facilityId": test_facility.id,
            "connectionId": test_connection.id,
            "assessmentDate": datetime.now().isoformat(),
            "overallScore": 75.5,
            "pillarScores": {"electrical": 80, "operational": 75, "mechanical": 70},
            "vulnerabilities": [{"pillar": "electrical", "description": "Low backup"}],
            "improvementRecommendations": [{"pillar": "electrical", "action": "Add DG"}],
            "assessorName": "Regression Tester",
        }
        response = await client.post("/api/v1/resilience/assess", headers=auth_headers, json=payload)
        assert response.status_code == 201
        data = response.json()
        assert data["overallScore"] == 75.5
        assert data["connectionId"] == test_connection.id
        assert data["assessmentDate"] is not None
        assert data["lastAssessedAt"] is not None
        assert data["pillarScores"]["electrical"] == 80
        assert data["electricalResilience"] == 80
        assert data["productionResilience"] == 75
        assert data["equipmentResilience"] == 70
        assert data["keyVulnerabilities"] == ["Low backup"]
        assert data["recommendedImprovements"] == ["Add DG"]
        assert data["vulnerabilities"][0]["description"] == "Low backup"
        assert data["userId"] == "test-user-001"
        assert data["assessorName"] == "Regression Tester"

        list_response = await client.get(
            f"/api/v1/resilience/assess?facilityId={test_facility.id}", headers=auth_headers
        )
        assert list_response.status_code == 200
        assert data["id"] in [item["id"] for item in list_response.json()["items"]]

    async def test_create_and_get_what_if_scenario_name_mapping(self, client: AsyncClient, auth_headers: dict, test_facility: Facility):
        response = await client.post("/api/v1/resilience/what-if", headers=auth_headers, json={
            "facilityId": test_facility.id,
            "name": "Backup Generator Upgrade",
            "scenarioType": "backup_power",
            "parameters": {"durationHours": 4, "generatorCapacityKva": 1000},
            "baselineResilienceScore": 60,
            "projectedResilienceScore": 90,
            "costEstimate": 5000000,
            "paybackPeriodMonths": 24,
        })
        assert response.status_code == 201
        data = response.json()
        assert data["name"] == "Backup Generator Upgrade"
        assert data["scenarioName"] == "Backup Generator Upgrade"
        assert data["scenarioType"] == "backup_power"
        assert data["backupType"] == "backup_power"
        assert data["resilienceScore"] == 90
        assert data["durationHours"] == 4
        assert data["parameters"]["durationHours"] == 4
        assert data["costEstimate"] == 5000000
        assert data["netEconomicLossInr"] == 5000000
        assert data["scenarioId"]

        get_response = await client.get(f"/api/v1/resilience/what-if/{data['id']}", headers=auth_headers)
        assert get_response.status_code == 200
        assert get_response.json()["name"] == "Backup Generator Upgrade"


class TestRegressionInsurance:
    async def test_create_policy_superset_get_and_update(self, client: AsyncClient, auth_headers: dict):
        response = await client.post("/api/v1/insurance/policies", headers=auth_headers, json={
            "policyNumber": "POL-REGR-001",
            "insurerName": "Regression Insurance Co",
            "policyType": "business_interruption",
            "coverageLimit": 10000000,
            "deductible": 500000,
            "premiumAmount": 200000,
            "startDate": datetime.now().isoformat(),
            "endDate": (datetime.now() + timedelta(days=365)).isoformat(),
            "coveredPerils": ["power_failure"],
            "excludedPerils": ["war"],
            "waitingPeriodHours": 24,
            "maxIndemnityPeriodDays": 365,
        })
        assert response.status_code == 201
        data = response.json()
        assert data["insurer"] == "Regression Insurance Co"
        assert data["insurerName"] == "Regression Insurance Co"
        assert data["policyName"] == "POL-REGR-001"
        assert data["policyNumber"] == "POL-REGR-001"
        assert isinstance(data["coverageLimit"], (int, float))
        assert data["coverageLimit"] == 10000000
        assert data["coverageLimitInr"] == 10000000
        assert data["deductibleInr"] == 500000
        assert data["triggers"] == ["power_failure"]
        assert data["coveredPerils"] == ["power_failure"]
        assert data["exclusions"] == ["war"]
        assert data["indemnityPeriodDays"] == 365
        assert data["maxIndemnityPeriodDays"] == 365
        assert data["effectiveDate"]
        assert data["startDate"] is not None
        assert data["endDate"] is not None
        assert data["verificationStatus"] == data["status"]

        get_response = await client.get(f"/api/v1/insurance/policies/{data['id']}", headers=auth_headers)
        assert get_response.status_code == 200
        assert get_response.json()["insurer"] == "Regression Insurance Co"

        put_response = await client.put(f"/api/v1/insurance/policies/{data['id']}", headers=auth_headers, json={
            "coverageLimit": 20000000,
            "deductible": 250000,
        })
        assert put_response.status_code == 200
        updated = put_response.json()
        assert updated["coverageLimitInr"] == 20000000
        assert updated["coverageLimit"] == 20000000
        assert updated["deductibleInr"] == 250000


class TestRegressionAI:
    async def test_knowledge_stats_dual_contract_keys(self, client: AsyncClient, auth_headers: dict):
        response = await client.get("/api/v1/ai/knowledge/stats", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["totalEntries"] == data["total_entries"]
        assert isinstance(data["total_entries"], int)
        assert data["totalCharacters"] == data["total_characters"]
        assert data["fileTypes"] == data["file_types"]

    async def test_chat_session_owner_is_token_user(self, client: AsyncClient, auth_headers: dict):
        response = await client.post("/api/v1/ai/chat/sessions", headers=auth_headers, json={
            "title": "No User Session",
        })
        assert response.status_code == 201
        assert response.json()["userId"] == "test-user-001"
        assert response.json()["title"] == "No User Session"

        spoofed = await client.post("/api/v1/ai/chat/sessions", headers=auth_headers, json={
            "title": "Spoofed Session",
            "userId": "someone-else",
        })
        assert spoofed.status_code == 201
        assert spoofed.json()["userId"] == "test-user-001"

    async def test_chat_message_roundtrip_sequence(self, client: AsyncClient, auth_headers: dict):
        session_response = await client.post("/api/v1/ai/chat/sessions", headers=auth_headers, json={
            "title": "Message Session",
        })
        assert session_response.status_code == 201
        session_id = session_response.json()["id"]

        first = await client.post(f"/api/v1/ai/chat/sessions/{session_id}/messages", headers=auth_headers, json={
            "role": "user",
            "content": "Hello",
        })
        assert first.status_code == 201
        assert first.json()["content"] == "Hello"
        assert first.json()["sequence"] == 1

        second = await client.post(f"/api/v1/ai/chat/sessions/{session_id}/messages", headers=auth_headers, json={
            "role": "assistant",
            "content": "Hi there",
        })
        assert second.status_code == 201
        assert second.json()["sequence"] == 2

        list_response = await client.get(f"/api/v1/ai/chat/sessions/{session_id}/messages", headers=auth_headers)
        assert list_response.status_code == 200
        items = list_response.json()["items"]
        assert [item["sequence"] for item in items] == [1, 2]


class TestRegressionUpload:
    async def test_upload_document_list_and_delete_roundtrip(self, client: AsyncClient, auth_headers: dict):
        files = {"file": ("invoice.pdf", b"%PDF-1.4 regression content", "application/pdf")}
        data = {"document_type": "invoice", "title": "Regression Invoice", "description": "desc"}
        response = await client.post("/api/v1/upload/document", headers=auth_headers, files=files, data=data)
        assert response.status_code == 201
        created = response.json()
        assert created["fileName"] == "invoice.pdf"
        assert created["title"] == "invoice.pdf"
        assert created["documentType"] == "invoice"
        assert created["mimeType"] == "application/pdf"
        assert created["fileSize"] > 0
        assert created["uploadedAt"] is not None

        list_response = await client.get("/api/v1/upload/documents", headers=auth_headers)
        assert list_response.status_code == 200
        assert created["id"] in [item["id"] for item in list_response.json()["items"]]

        delete_response = await client.delete(f"/api/v1/upload/documents/{created['id']}", headers=auth_headers)
        assert delete_response.status_code == 204

        after_response = await client.get("/api/v1/upload/documents", headers=auth_headers)
        assert after_response.status_code == 200
        assert created["id"] not in [item["id"] for item in after_response.json()["items"]]

    async def test_list_evidence_after_upload_contains_item(self, client: AsyncClient, auth_headers: dict, test_connection: ElectricityConnection, db_session: AsyncSession):
        outage = OutageReport(
            id="outage-regr-upload",
            user_id="test-user-001",
            connection_id=test_connection.id,
            facility_id=test_connection.facility_id,
            outage_type="unscheduled",
            start_time=datetime(2026, 1, 1, 10, 0, 0),
            status="reported",
            duration_minutes=60,
            description="Regression outage",
            latitude=12.9716,
            longitude=77.5946,
        )
        db_session.add(outage)
        await db_session.commit()

        files = {"file": ("photo.jpg", b"fake jpeg content", "image/jpeg")}
        data = {"outage_report_id": outage.id, "category": "meter_reading"}
        upload_response = await client.post("/api/v1/upload/evidence", headers=auth_headers, files=files, data=data)
        assert upload_response.status_code == 201
        uploaded_id = upload_response.json()["id"]

        list_response = await client.get("/api/v1/upload/evidence", headers=auth_headers)
        assert list_response.status_code == 200
        items = list_response.json()["items"]
        matching = [item for item in items if item["id"] == uploaded_id]
        assert matching
        assert matching[0]["outageReportId"] == outage.id


class TestRegressionFacilitiesOrganizations:
    async def test_me_returns_frontend_user_fields(self, client: AsyncClient, auth_headers: dict):
        response = await client.get("/api/v1/auth/me", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["name"] == "Test User"
        assert data["fullName"] == "Test User"
        assert data["mobile"] == "+919999999999"
        assert data["state"] == "Karnataka"
        assert data["city"] == "Bengaluru"
        assert data["organizationName"] == "Test Org"
        assert data["organizationId"] == "Test Org"
        assert data["preferredLanguage"] == "English"

    async def test_facility_endpoints_return_frontend_contract_fields(self, client: AsyncClient, auth_headers: dict):
        create_response = await client.post("/api/v1/facilities", headers=auth_headers, json={
            "name": "Regression Facility",
            "address": "1 Factory Road",
            "city": "Bengaluru",
            "state": "Karnataka",
            "industryId": "automotive",
        })
        assert create_response.status_code == 201
        created = create_response.json()
        assert created["name"] == "Regression Facility"
        assert created["userId"] == "test-user-001"
        assert isinstance(created["sanctionedLoadKw"], (int, float))
        assert created["operatingShiftsPerDay"] == 3
        assert created["primaryDiscom"] is not None
        assert created["type"] is not None
        assert "connectionIds" in created
        assert created["createdAt"] is not None

        facility_id = created["id"]
        get_response = await client.get(f"/api/v1/facilities/{facility_id}", headers=auth_headers)
        assert get_response.status_code == 200
        assert get_response.json()["userId"] == "test-user-001"

        list_response = await client.get("/api/v1/facilities", headers=auth_headers)
        assert list_response.status_code == 200
        assert facility_id in [item["id"] for item in list_response.json()]

        put_response = await client.put(f"/api/v1/facilities/{facility_id}", headers=auth_headers, json={
            "name": "Regression Facility Updated",
        })
        assert put_response.status_code == 200
        assert put_response.json()["name"] == "Regression Facility Updated"

        delete_response = await client.delete(f"/api/v1/facilities/{facility_id}", headers=auth_headers)
        assert delete_response.status_code == 204

        after_response = await client.get(f"/api/v1/facilities/{facility_id}", headers=auth_headers)
        assert after_response.status_code == 404

    async def test_organization_endpoints_return_frontend_contract_fields(self, client: AsyncClient, auth_headers: dict):
        create_response = await client.post("/api/v1/organizations", headers=auth_headers, json={
            "name": "Regression Org",
            "code": "REGR-ORG",
            "city": "Bengaluru",
            "state": "Karnataka",
            "contactEmail": "ops@regression.example",
            "industryType": "automotive",
        })
        assert create_response.status_code == 201
        created = create_response.json()
        assert created["name"] == "Regression Org"
        assert created["industryCategory"] == "automotive"
        assert created["email"] == "ops@regression.example"
        # Legacy schema aliases are preserved alongside canonical fields
        assert created["industryType"] == "automotive"
        assert created["contactEmail"] == "ops@regression.example"
        assert created["createdAt"] is not None

        get_response = await client.get(f"/api/v1/organizations/{created['id']}", headers=auth_headers)
        assert get_response.status_code == 200
        assert get_response.json()["code"] == "REGR-ORG"


# =====================================================================
# PHASE A REGRESSION TESTS — the 18 previously untested endpoints
# =====================================================================

class TestRegressionAiEndpoints:
    async def test_knowledge_entry_crud(self, client: AsyncClient, auth_headers: dict):
        create_response = await client.post("/api/v1/ai/knowledge", headers=auth_headers, json={
            "sourceFile": "regression.pdf",
            "fileType": "pdf",
            "content": "Regression knowledge content",
            "chunkIndex": 0,
        })
        assert create_response.status_code == 201
        entry = create_response.json()
        assert entry["sourceFile"] == "regression.pdf"
        assert entry["content"] == "Regression knowledge content"

        list_response = await client.get("/api/v1/ai/knowledge", headers=auth_headers)
        assert list_response.status_code == 200
        assert entry["id"] in [item["id"] for item in list_response.json()["items"]]

        get_response = await client.get(f"/api/v1/ai/knowledge/{entry['id']}", headers=auth_headers)
        assert get_response.status_code == 200
        assert get_response.json()["metadata"] is None

    async def test_provider_config_crud(self, client: AsyncClient, auth_headers: dict):
        create_response = await client.post("/api/v1/ai/providers", headers=auth_headers, json={
            "name": "Regression Provider",
            "providerType": "ollama",
            "baseUrl": "http://localhost:11434",
            "modelName": "test-model",
        })
        assert create_response.status_code == 201
        config = create_response.json()
        assert config["providerType"] == "ollama"
        assert config["baseUrl"] == "http://localhost:11434"

        list_response = await client.get("/api/v1/ai/providers", headers=auth_headers)
        assert list_response.status_code == 200
        assert config["id"] in [item["id"] for item in list_response.json()["items"]]

    async def test_tool_definition_and_execution(self, client: AsyncClient, auth_headers: dict):
        create_response = await client.post("/api/v1/ai/tools", headers=auth_headers, json={
            "name": "regression-tool",
            "description": "A regression tool",
            "parametersSchema": {"type": "object"},
        })
        assert create_response.status_code == 201
        tool = create_response.json()
        assert tool["name"] == "regression-tool"
        assert tool["parametersSchema"] == {"type": "object"}

        exec_response = await client.post("/api/v1/ai/tools/execute", headers=auth_headers, json={
            "toolDefinitionId": tool["id"],
            "inputParameters": {"a": 1},
        })
        assert exec_response.status_code == 201
        execution = exec_response.json()
        assert execution["executionStatus"] == "completed"

        list_response = await client.get("/api/v1/ai/tools/executions", headers=auth_headers)
        assert list_response.status_code == 200
        assert execution["id"] in [item["id"] for item in list_response.json()["items"]]

    async def test_parse_nl_incident(self, client: AsyncClient, auth_headers: dict):
        response = await client.post("/api/v1/ai/parse-incident", headers=auth_headers, json={
            "rawText": "Power outage at the eastern plant",
            "parsedIncident": {},
            "confidenceScore": 0.9,
            "extractedEntities": {},
        })
        assert response.status_code == 201
        data = response.json()
        assert data["rawText"] == "Power outage at the eastern plant"
        assert data["confidenceScore"] == 0.9


class TestRegressionIndustryEndpoints:
    async def test_industry_profile_create_and_update(self, client: AsyncClient, auth_headers: dict):
        profile_id = f"prof-{uuid.uuid4().hex[:8]}"
        create_response = await client.post("/api/v1/industry/profiles", headers=auth_headers, json={
            "id": profile_id,
            "name": "Regression Industry",
            "code": "REGR-IND",
            "criticalEquipment": ["transformer"],
        })
        assert create_response.status_code == 201
        profile = create_response.json()
        assert profile["name"] == "Regression Industry"
        assert profile["code"] == "REGR-IND"
        assert profile["isActive"] is True

        update_response = await client.put(f"/api/v1/industry/profiles/{profile_id}", headers=auth_headers, json={
            "name": "Updated Industry",
        })
        assert update_response.status_code == 200
        assert update_response.json()["name"] == "Updated Industry"

    async def test_dynamic_outage_data_and_impact(self, client: AsyncClient, auth_headers: dict, test_connection: ElectricityConnection, db_session: AsyncSession):
        outage = OutageReport(
            id="outage-phase-a-industry",
            user_id="test-user-001",
            connection_id=test_connection.id,
            facility_id=test_connection.facility_id,
            outage_type="unscheduled",
            start_time=datetime(2026, 1, 1, 10, 0, 0),
            status="reported",
            duration_minutes=60,
            description="Phase A industry outage",
            latitude=12.9716,
            longitude=77.5946,
        )
        db_session.add(outage)
        await db_session.commit()

        profile_id = f"prof-{uuid.uuid4().hex[:8]}"
        await client.post("/api/v1/industry/profiles", headers=auth_headers, json={
            "id": profile_id, "name": "Profile", "code": "P1",
        })

        data_response = await client.post("/api/v1/industry/outage-data", headers=auth_headers, json={
            "outageReportId": outage.id,
            "industryId": profile_id,
            "autoLineStopped": True,
            "autoVehiclesAffected": 12,
        })
        assert data_response.status_code == 201
        data = data_response.json()
        assert data["autoLineStopped"] is True
        assert data["autoVehiclesAffected"] == 12

        get_response = await client.get(f"/api/v1/industry/outage-data/{outage.id}", headers=auth_headers)
        assert get_response.status_code == 200
        assert get_response.json()["autoLineStopped"] is True

        impact_response = await client.post("/api/v1/industry/impact", headers=auth_headers, json={
            "outageReportId": outage.id,
            "industryId": profile_id,
            "productionLoss": 125000.50,
            "overtimeCost": 15000,
        })
        assert impact_response.status_code == 201
        impact = impact_response.json()
        assert impact["productionLoss"] == 125000.50

        get_response = await client.get(f"/api/v1/industry/impact/{outage.id}", headers=auth_headers)
        assert get_response.status_code == 200
        assert get_response.json()["productionLoss"] == 125000.50


class TestRegressionResilienceEndpoints:
    async def _make_outage(self, client, auth_headers, test_connection, db_session, suffix: str) -> str:
        outage_id = f"outage-phase-a-{suffix}"
        outage = OutageReport(
            id=outage_id,
            user_id="test-user-001",
            connection_id=test_connection.id,
            facility_id=test_connection.facility_id,
            outage_type="unscheduled",
            start_time=datetime(2026, 1, 1, 10, 0, 0),
            status="reported",
            duration_minutes=60,
            description=f"Phase A outage {suffix}",
            latitude=12.9716,
            longitude=77.5946,
        )
        db_session.add(outage)
        await db_session.commit()
        return outage_id

    async def test_digital_twin_simulation(self, client: AsyncClient, auth_headers: dict, test_facility: Facility):
        create_response = await client.post("/api/v1/resilience/digital-twin", headers=auth_headers, json={
            "facilityId": test_facility.id,
            "simulationName": "Regression Twin",
            "simulationType": "load_flow",
        })
        assert create_response.status_code == 201
        sim = create_response.json()
        assert sim["facilityId"] == test_facility.id
        assert sim["status"] == "pending"

        list_response = await client.get(
            f"/api/v1/resilience/digital-twin?facilityId={test_facility.id}", headers=auth_headers
        )
        assert list_response.status_code == 200
        assert sim["id"] in [item["id"] for item in list_response.json()["items"]]

    async def test_backup_optimization(self, client: AsyncClient, auth_headers: dict, test_facility: Facility):
        create_response = await client.post("/api/v1/resilience/backup-optimization", headers=auth_headers, json={
            "facilityId": test_facility.id,
            "optimizationName": "Regression Backup",
            "criticalLoadsKw": 100,
            "totalLoadKw": 250,
            "backupSources": [{"type": "diesel_generator", "capacityKw": 300}],
        })
        assert create_response.status_code == 201
        opt = create_response.json()
        assert opt["optimizationName"] == "Regression Backup"
        assert opt["criticalLoadsKw"] == 100

        list_response = await client.get("/api/v1/resilience/backup-optimization", headers=auth_headers)
        assert list_response.status_code == 200
        assert opt["id"] in [item["id"] for item in list_response.json()["items"]]

    async def test_carbon_impact(self, client: AsyncClient, auth_headers: dict, test_facility: Facility):
        create_response = await client.post("/api/v1/resilience/carbon-impact", headers=auth_headers, json={
            "facilityId": test_facility.id,
            "gridEmissionFactorKgCo2PerKwh": 0.82,
            "gridEnergyConsumedKwh": 1000,
        })
        assert create_response.status_code == 201
        impact = create_response.json()
        assert impact["generatorFuelLiters"] == 0

        list_response = await client.get("/api/v1/resilience/carbon-impact", headers=auth_headers)
        assert list_response.status_code == 200
        assert impact["id"] in [item["id"] for item in list_response.json()["items"]]

    async def test_power_quality_reading(self, client: AsyncClient, auth_headers: dict, test_connection: ElectricityConnection):
        create_response = await client.post("/api/v1/resilience/power-quality/readings", headers=auth_headers, json={
            "connectionId": test_connection.id,
            "timestamp": "2026-01-01T10:00:00+05:30",
            "voltageRmsV": 230.0,
            "currentRmsA": 10.5,
            "frequencyHz": 50.0,
            "activePowerKw": 2.3,
            "reactivePowerKvar": 0.4,
            "apparentPowerKva": 2.33,
            "powerFactor": 0.98,
        })
        assert create_response.status_code == 201
        reading = create_response.json()
        assert reading["voltageRmsV"] == 230.0
        assert reading["frequencyHz"] == 50.0

        list_response = await client.get(
            f"/api/v1/resilience/power-quality/readings?connectionId={test_connection.id}", headers=auth_headers
        )
        assert list_response.status_code == 200
        assert reading["id"] in [item["id"] for item in list_response.json()["items"]]

    async def test_outage_severity(self, client: AsyncClient, auth_headers: dict, test_connection: ElectricityConnection, db_session: AsyncSession):
        outage_id = await self._make_outage(client, auth_headers, test_connection, db_session, "severity")
        response = await client.post("/api/v1/resilience/outage-severity", headers=auth_headers, json={
            "outageReportId": outage_id,
        })
        assert response.status_code == 201
        data = response.json()
        assert data["totalScore"] == 0
        assert data["severityTier"] == "low"

    async def test_incident_timeline(self, client: AsyncClient, auth_headers: dict, test_connection: ElectricityConnection, db_session: AsyncSession):
        outage_id = await self._make_outage(client, auth_headers, test_connection, db_session, "timeline")
        response = await client.post("/api/v1/resilience/incident-timeline", headers=auth_headers, json={
            "outageReportId": outage_id,
            "eventTime": "2026-01-01T10:00:00+05:30",
            "eventType": "outage_start",
            "description": "Outage started",
            "actor": "operator",
        })
        assert response.status_code == 201
        data = response.json()
        assert data["eventType"] == "outage_start"
        assert data["actor"] == "operator"

    async def test_root_cause_signal(self, client: AsyncClient, auth_headers: dict, test_connection: ElectricityConnection, db_session: AsyncSession):
        outage_id = await self._make_outage(client, auth_headers, test_connection, db_session, "root-cause")
        response = await client.post("/api/v1/resilience/root-cause-signals", headers=auth_headers, json={
            "outageReportId": outage_id,
            "signalName": "Voltage collapse",
            "signalValue": 0.6,
        })
        assert response.status_code == 201
        data = response.json()
        assert data["signalName"] == "Voltage collapse"
        assert data["probability"] == 0

    async def test_equipment_health(self, client: AsyncClient, auth_headers: dict, test_facility: Facility):
        response = await client.post("/api/v1/resilience/equipment-health", headers=auth_headers, json={
            "facilityId": test_facility.id,
            "equipmentId": "asset-regr-1",
            "equipmentName": "Regression Transformer",
            "equipmentType": "transformer",
            "healthScore": 85,
        })
        assert response.status_code == 201
        data = response.json()
        assert data["equipmentId"] == "asset-regr-1"
        assert data["healthScore"] == 85
        assert data["ageYears"] == 0

    async def test_spare_part(self, client: AsyncClient, auth_headers: dict, test_facility: Facility):
        response = await client.post("/api/v1/resilience/spare-parts", headers=auth_headers, json={
            "facilityId": test_facility.id,
            "partNumber": "SP-REGR-1",
            "partName": "Circuit Breaker",
            "unitCost": 5000,
            "currentStock": 5,
        })
        assert response.status_code == 201
        data = response.json()
        assert data["partNumber"] == "SP-REGR-1"
        assert data["unitCost"] == 5000

    async def test_vendor_risk(self, client: AsyncClient, auth_headers: dict):
        response = await client.post("/api/v1/resilience/vendor-risk", headers=auth_headers, json={
            "vendorId": "vendor-regr-1",
            "vendorName": "Regression Vendor",
            "assessmentDate": "2026-01-01T00:00:00+05:30",
            "overallRiskScore": 75,
            "riskLevel": "medium",
        })
        assert response.status_code == 201
        data = response.json()
        assert data["vendorName"] == "Regression Vendor"
        assert data["riskLevel"] == "medium"


# =====================================================================
# PHASE B REGRESSION TESTS — frontend contract alignment
# =====================================================================

class TestRegressionPhaseB:
    async def test_connection_create_uses_ts_contract_and_user_values(self, client: AsyncClient, auth_headers: dict, test_facility: Facility):
        response = await client.post("/api/v1/connections", headers=auth_headers, json={
            "consumerNumber": "CONN-PHASEB",
            "consumerName": "Phase B Consumer",
            "discom": "BESCOM",
            "connectionType": "industrial",
            "state": "Maharashtra",
            "district": "Pune",
            "city": "Pune",
            "area": "Hinjewadi",
            "address": "Plot 42",
            "tariffCategory": "LT-Commercial",
            "sanctionedLoadKw": 75,
            "contractDemandKva": 60,
            "facilityId": test_facility.id,
        })
        assert response.status_code == 201
        data = response.json()
        assert data["connectionType"] == "industrial"
        assert data["state"] == "Maharashtra"
        assert data["district"] == "Pune"
        assert data["city"] == "Pune"
        assert data["area"] == "Hinjewadi"
        assert data["address"] == "Plot 42"
        assert data["consumerName"] == "Phase B Consumer"

        # Legacy Python enum values remain accepted
        legacy_response = await client.post("/api/v1/connections", headers=auth_headers, json={
            "consumerNumber": "CONN-LEGACY",
            "discom": "BESCOM",
            "connectionType": "HT",
            "state": "",
            "district": "",
            "city": "",
            "facilityId": test_facility.id,
        })
        assert legacy_response.status_code == 201
        assert legacy_response.json()["connectionType"] == "HT"

    async def test_facility_create_uses_user_provided_type(self, client: AsyncClient, auth_headers: dict):
        response = await client.post("/api/v1/facilities", headers=auth_headers, json={
            "name": "Phase B Facility",
            "type": "commercial",
            "address": "123 Industrial Road",
            "city": "Chennai",
            "state": "Tamil Nadu",
        })
        assert response.status_code == 201
        data = response.json()
        assert data["type"] == "commercial"
        assert data["name"] == "Phase B Facility"

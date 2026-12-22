import asyncio
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.core.database import init_db
async def main():
    await init_db()
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as cl:
        for em in ["o1@e.com","o2@e.com"]:
            await cl.post("/api/v1/auth/register", json={"email":em,"fullName":"U","password":"password123","role":"engineer"})
        ra=await cl.post("/api/v1/auth/login", json={"email":"o1@e.com","password":"password123"})
        rb=await cl.post("/api/v1/auth/login", json={"email":"o2@e.com","password":"password123"})
        ha={"Authorization":"Bearer "+ra.json()["accessToken"]}
        hb={"Authorization":"Bearer "+rb.json()["accessToken"]}
        f=await cl.post("/api/v1/facilities", json={"name":"Fac","city":"X","state":"Y"}, headers=ha)
        fid=f.json()["id"]; print("fac", f.status_code)
        cn=await cl.post("/api/v1/connections", json={"consumerNumber":"CN-O2","discom":"BESCOM","facilityId":fid}, headers=ha)
        cid=cn.json()["id"]; print("conn", cn.status_code)
        o=await cl.post("/api/v1/outages", json={"connectionId":cid,"facilityId":fid,"startTime":"2026-01-01T10:00:00","durationMinutes":60,"cause":"planned","outageType":"unscheduled","reportedBy":"op1"}, headers=ha)
        print("outage create", o.status_code, o.text[:300])
        if o.status_code==201:
            oid=o.json()["id"]
            x=await cl.get("/api/v1/outages/"+oid, headers=hb)
            print("cross-user get", x.status_code)
            bad=await cl.post("/api/v1/outages", json={"connectionId":"bad","facilityId":fid,"durationMinutes":10}, headers=ha)
            print("invalid conn", bad.status_code)
asyncio.run(main())



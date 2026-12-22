import asyncio
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.core.database import init_db

results = []
def check(name, cond, detail=""):
    results.append((name, cond, detail))
    print(("PASS " if cond else "FAIL ") + name + ((" :: "+detail) if detail and not cond else ""))

async def main():
    await init_db()
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
        # Register two users
        for em in ["a@example.com","b@example.com"]:
            await c.post("/api/v1/auth/register", json={"email":em,"fullName":"U","password":"password123","role":"engineer"})
        ra = await c.post("/api/v1/auth/login", json={"email":"a@example.com","password":"password123"})
        rb = await c.post("/api/v1/auth/login", json={"email":"b@example.com","password":"password123"})
        check("auth login A", ra.status_code==200, str(ra.status_code))
        ha = {"Authorization": f"Bearer {ra.json()['accessToken']}"}
        hb = {"Authorization": f"Bearer {rb.json()['accessToken']}"}

        # Organizations CRUD
        o = await c.post("/api/v1/organizations", json={"name":"OrgA","code":"ORGA-1"}, headers=ha)
        check("org create", o.status_code==201, f"{o.status_code} {o.text[:200]}")
        oid = o.json().get("id","") if o.status_code==201 else ""
        check("org camelCase", "name" in str(o.text) and "createdAt" in str(o.text))
        g = await c.get(f"/api/v1/organizations/{oid}", headers=ha)
        check("org get valid", g.status_code==200 and g.json().get("id")==oid)
        g404 = await c.get("/api/v1/organizations/nonexistent-id", headers=ha)
        check("org get invalid 404", g404.status_code==404, str(g404.status_code))
        u = await c.put(f"/api/v1/organizations/{oid}", json={"name":"OrgA2"}, headers=ha)
        check("org update", u.status_code==200 and u.json().get("name")=="OrgA2")

        # Facilities CRUD + linking
        f = await c.post("/api/v1/facilities", json={"name":"FacA","city":"X","state":"Y","organizationId":oid}, headers=ha)
        check("facility create", f.status_code==201, f"{f.status_code} {f.text[:200]}")
        fid = f.json().get("id","") if f.status_code==201 else ""
        check("facility org link", f.status_code==201 and f.json().get("organizationId")==oid)
        g = await c.get(f"/api/v1/facilities/{fid}", headers=ha)
        check("facility get", g.status_code==200)
        g404 = await c.get("/api/v1/facilities/bad-id", headers=ha)
        check("facility get invalid 404", g404.status_code==404)
        u = await c.put(f"/api/v1/facilities/{fid}", json={"name":"FacA2"}, headers=ha)
        check("facility update", u.status_code==200 and u.json().get("name")=="FacA2")

        # Invalid foreign keys
        bad = await c.post("/api/v1/facilities", json={"name":"Bad","city":"X","state":"Y","organizationId":"no-such-org"}, headers=ha)
        check("facility invalid org 404", bad.status_code==404, str(bad.status_code))
        miss = await c.post("/api/v1/facilities", json={"city":"X"}, headers=ha)
        check("facility missing field 422", miss.status_code==422, str(miss.status_code))

        # Connections linked to facility
        conn = await c.post("/api/v1/connections", json={"consumerNumber":"CN-1","discom":"BESCOM","facilityId":fid}, headers=ha)
        check("connection create with facility", conn.status_code in (200,201), f"{conn.status_code} {conn.text[:200]}")
        if conn.status_code in (200,201):
            check("connection facility link", conn.json().get("facilityId")==fid, str(conn.json()))

        # Cross-organization / cross-user access
        c1 = await c.get(f"/api/v1/facilities/{fid}", headers=hb)
        check("cross-user facility read blocked", c1.status_code in (403,404), str(c1.status_code))
        c2 = await c.put(f"/api/v1/facilities/{fid}", json={"name":"Hacked"}, headers=hb)
        check("cross-user facility update blocked", c2.status_code in (403,404), str(c2.status_code))
        c3 = await c.delete(f"/api/v1/facilities/{fid}", headers=hb)
        check("cross-user facility delete blocked", c3.status_code in (403,404), str(c3.status_code))
        c4 = await c.get("/api/v1/facilities", headers=hb)
        leaked = any(x.get("id")==fid for x in (c4.json() if c4.status_code==200 else []))
        check("cross-user list does not leak", not leaked)

        # Delete operations (owner)
        d = await c.delete(f"/api/v1/facilities/{fid}", headers=ha)
        check("facility delete", d.status_code in (200,204), str(d.status_code))
        d2 = await c.delete(f"/api/v1/organizations/{oid}", headers=ha)
        check("org delete", d2.status_code in (200,204), str(d2.status_code))

        # Unauthorized
        un = await c.get("/api/v1/facilities")
        check("unauthorized no token", un.status_code in (401,403), str(un.status_code))

    passed = sum(1 for _,ok,_ in results if ok)
    print(f"RESULT {passed}/{len(results)} passed")

asyncio.run(main())

"""End-to-end smoke test over real HTTP against a running NagarSeva server (see smoke_test.sh).

Runs inside the api container of the THROWAWAY smoke stack. It creates two signed-in demo citizens directly in the
database (Google sign-in needs a real Google account), then drives everything else through the HTTP API exactly
like the web pages and the mobile app do: photos to MinIO, PostGIS duplicate check, triage, department review,
wallet reward, field worker via the mobile token API, repeat-spot rule, central tracker / escalation / revoke.
"""
import io
import json
import random
import sys
from datetime import datetime, timezone

import httpx
from PIL import Image, ImageDraw

sys.path.insert(0, "/app/backend")  # the app's code inside the api container (for creating the demo citizens)

BASE = "http://localhost:8000"
PASSWORD = "Smoke@test-123"
SPOT = (17.4401, 78.3489)
passed = 0


def check(cond, what):
    global passed
    if not cond:
        print(f"FAIL  {what}")
        sys.exit(1)
    passed += 1
    print(f"ok    {what}")


def photo(seed):
    rnd = random.Random(seed)
    img = Image.new("RGB", (800, 600), tuple(rnd.randint(0, 255) for _ in range(3)))
    d = ImageDraw.Draw(img)
    for _ in range(60):
        x, y = rnd.randint(0, 760), rnd.randint(0, 560)
        d.rectangle([x, y, x + rnd.randint(10, 160), y + rnd.randint(10, 160)], fill=tuple(rnd.randint(0, 255) for _ in range(3)))
    b = io.BytesIO()
    img.save(b, "JPEG")
    return b.getvalue()


def make_citizens(n):
    from app import auth
    from app.db import SessionLocal
    from app.models import Citizen
    out = []
    with SessionLocal() as db:
        for i in range(n):
            ref = f"CIT-SMOKE{random.randint(10000, 99999)}{i}"
            c = Citizen(citizen_ref=ref, google_sub=f"smoke-{ref}", email_masked="sm***@example.com",
                        aadhaar_verified=True, google_verified=True)
            db.add(c)
            db.commit()
            out.append({"Authorization": "Bearer " + auth.create_session(db, c)})
    return out


def report(h, desc, spot, seed, camera=True):
    cap = [{"source": "camera" if camera else "gallery", "latitude": spot[0], "longitude": spot[1], "accuracy_m": 9,
            "taken_at": datetime.now(timezone.utc).isoformat()}]
    r = httpx.post(f"{BASE}/api/complaints", headers=h, timeout=60,
                   data={"description": desc, "latitude": spot[0], "longitude": spot[1], "capture_info": json.dumps(cap)},
                   files=[("photos", ("p.jpg", photo(seed), "image/jpeg"))])
    check(r.status_code == 200, f"citizen files '{desc[:30]}' -> {r.status_code}")
    return r.json()


def staff_login(user):
    cl = httpx.Client(base_url=BASE, headers={"X-Requested-With": "nagarseva"}, timeout=30)
    r = cl.post("/api/staff/login", json={"username": user, "password": PASSWORD})
    check(r.status_code == 200, f"{user} logs in")
    return cl


def version(cl, cid):
    return cl.get(f"/api/staff/complaints/{cid}").json()["version"]


def wallet(h):
    return httpx.get(f"{BASE}/api/wallet", headers=h).json()


def main():
    check(httpx.get(f"{BASE}/api/health").json()["ok"], "server healthy")
    for page in ("/", "/verify", "/report", "/track", "/wallet", "/staff", "/admin", "/central"):
        check(httpx.get(BASE + page).status_code == 200, f"page {page}")
    check(httpx.get(f"{BASE}/api/wallet").status_code == 401, "wallet needs sign-in")

    a, b, c = make_citizens(3)
    m = report(a, "Garbage pile dumped near the bus stop, bad smell", SPOT, 1)
    cid = m["complaint_id"]
    check(m["routing"]["routing_status"] == "NEEDS_TRIAGE", "no AI key: goes to the triage desk (AI never decides alone)")
    check(m["reward"]["status"] == "PENDING", "first reporter: reward pending")
    img = m["images"][0]["image_id"]
    r = httpx.get(f"{BASE}/api/complaints/{cid}/images/{img}", headers=a)
    check(r.status_code == 200 and r.content[:2] == b"\xff\xd8", "photo stored in MinIO and served back to its owner")
    check(httpx.get(f"{BASE}/api/complaints/{cid}/images/{img}", headers=b).status_code == 404, "another citizen can't see it")

    d = report(b, "Lots of garbage waste at the same bus stop", (SPOT[0] + 0.0002, SPOT[1]), 2)
    check(d["duplicate"]["is_duplicate"] and d["duplicate"]["master_complaint_id"] == cid, "second reporter linked as duplicate (PostGIS)")
    check(d["reward"]["status"] == "NOT_ELIGIBLE", "second reporter: no reward")

    triage = staff_login("triage.officer")
    check(triage.post(f"/api/staff/complaints/{cid}/genuine", json={"version": version(triage, cid)}).status_code == 403,
          "triage can't mark genuine")
    r = triage.post(f"/api/staff/complaints/{cid}/triage-assign", json={"version": version(triage, cid), "category": "garbage_pile"})
    check(r.status_code == 200 and r.json()["department"] == "SANITATION", "triage sends it to Sanitation")

    san = staff_login("sanitation.admin")
    check(httpx.post(f"{BASE}/api/staff/complaints/{cid}/genuine", json={"version": 1}).status_code == 401, "staff write needs login")
    nocsrf = httpx.Client(base_url=BASE, cookies=san.cookies)
    check(nocsrf.post(f"/api/staff/complaints/{cid}/genuine", json={"version": version(san, cid)}).status_code == 403,
          "staff write without the CSRF header is refused")
    det = san.get(f"/api/staff/complaints/{cid}").json()
    check(det["reward_preview"]["eligible"] is True, "officer sees: first reporter will get Rs 500")
    r = san.post(f"/api/staff/complaints/{cid}/genuine",
                 json={"version": det["version"], "worker": "sanitation.worker1", "note": "Checked on map"})
    check(r.status_code == 200 and r.json()["reward"]["status"] == "CREDITED", "marked genuine + worker assigned")
    w = wallet(a)
    check(w["balance_inr"] == 500 and w["transactions"][0]["kind"] == "REWARD", "Rs 500 in the first reporter's wallet")
    check(wallet(b)["balance_inr"] == 0, "second reporter's wallet still Rs 0")
    r = san.post(f"/api/staff/complaints/{cid}/genuine", json={"version": det["version"]})
    check(r.status_code == 409, "stale version refused (optimistic lock)")

    # field worker through the mobile-app API (bearer token)
    tok = httpx.post(f"{BASE}/api/staff/token-login", json={"username": "sanitation.worker1", "password": PASSWORD}).json()["token"]
    wh = {"Authorization": "Bearer " + tok}
    jobs = httpx.get(f"{BASE}/api/staff/complaints?tab=assigned", headers=wh).json()
    check(any(j["complaint_id"] == cid for j in jobs), "worker sees the job in the app")
    v = httpx.get(f"{BASE}/api/staff/complaints/{cid}", headers=wh).json()["version"]
    check(httpx.post(f"{BASE}/api/staff/complaints/{cid}/start", headers=wh, json={"version": v}).status_code == 200, "worker starts work")
    v = httpx.get(f"{BASE}/api/staff/complaints/{cid}", headers=wh).json()["version"]
    r = httpx.post(f"{BASE}/api/staff/complaints/{cid}/resolve", headers=wh, timeout=60,
                   data={"version": str(v), "note": "Garbage cleared and area washed"},
                   files=[("photo", ("after.jpg", photo(99), "image/jpeg"))])
    check(r.status_code == 200 and r.json()["status"] == "RESOLVED", "worker resolves with an after photo")
    view = httpx.get(f"{BASE}/api/complaints/{cid}", headers=a).json()
    check(view["status"] == "RESOLVED" and view["after_images"], "citizen sees it fixed with the after photo")
    dview = httpx.get(f"{BASE}/api/complaints/{d['complaint_id']}", headers=b).json()
    check(dview["status"] == "RESOLVED", "duplicate reporter follows the original")

    # staged repeat at the same spot: not a duplicate (original fixed) but a repeat spot -> no money
    m2 = report(c, "Garbage dumped again near the bus stop", (SPOT[0] + 0.0001, SPOT[1]), 3)
    c2 = m2["complaint_id"]
    check(not m2["duplicate"]["is_duplicate"], "new report after the fix is not a duplicate")
    triage.post(f"/api/staff/complaints/{c2}/triage-assign", json={"version": version(triage, c2), "category": "garbage_pile"})
    prev = san.get(f"/api/staff/complaints/{c2}").json()["reward_preview"]
    check(prev["eligible"] is False and "this spot" in prev["reasons"][0], "officer sees: repeat spot, no reward")
    san.post(f"/api/staff/complaints/{c2}/genuine", json={"version": version(san, c2)})
    check(wallet(c)["balance_inr"] == 0, "repeat-spot reporter gets nothing")

    # gallery-only photo: no reward
    m3 = report(c, "Water pipe leak on the main road", (17.47, 78.37), 4, camera=False)
    triage.post(f"/api/staff/complaints/{m3['complaint_id']}/triage-assign",
                json={"version": version(triage, m3["complaint_id"]), "category": "pipe_leak"})
    water = staff_login("water.admin")
    water.post(f"/api/staff/complaints/{m3['complaint_id']}/genuine", json={"version": version(water, m3["complaint_id"])})
    check(httpx.get(f"{BASE}/api/complaints/{m3['complaint_id']}", headers=c).json()["reward"]["status"] == "NOT_ELIGIBLE",
          "gallery-only photo: no reward")

    # super admin: tracker, escalation, revoke
    central = staff_login("central.admin")
    t = central.get("/api/staff/central/tracker").json()
    check(any(i["complaint_id"] == c2 for i in t["items"]) and t["matrix"], "super admin tracker lists open complaints")
    check(central.post(f"/api/staff/complaints/{c2}/escalate", json={"reason": "Two days, please act"}).status_code == 200,
          "super admin escalates")
    check(any(n["type"] == "escalated" for n in san.get("/api/staff/notifications").json()["items"]), "department got the escalation")
    r = central.post(f"/api/staff/complaints/{cid}/revoke-reward", json={"reason": "Smoke test: taking it back"})
    check(r.status_code == 200 and wallet(a)["balance_inr"] == 0, "super admin takes the reward back")
    s = central.get("/api/staff/central/summary").json()["wallet"]
    check(s["rewards_reversed"] == 1 and s["wallet_balance_total_inr"] == 0, "central wallet totals add up")
    check(san.get("/api/staff/central/summary").status_code == 403, "department can't open the central summary")
    print(f"\nSMOKE TEST PASSED: {passed} checks")


if __name__ == "__main__":
    main()

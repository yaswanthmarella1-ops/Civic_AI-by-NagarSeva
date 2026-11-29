"""Central tracker ("where is it stuck") and escalations ("taking too long") by central officials."""
from datetime import timedelta

import pytest
from sqlalchemy import select, update

from app import ai, casework
from app.db import SessionLocal
from app.main import app
from app.models import Complaint, Notification
from app.workflow import now
from helpers import Citizen, act, detail, fake_groq, new_spot, staff


@pytest.fixture(scope="module")
def client(app_client):
    return app_client


@pytest.fixture
def garbage(monkeypatch):
    monkeypatch.setattr(ai, "analyze", fake_groq("garbage_pile"))


def alerts(cid: str, type_: str) -> list[Notification]:
    with SessionLocal() as db:
        return db.scalars(select(Notification).where(Notification.complaint_id == cid, Notification.type == type_)).all()


def set_cols(cid: str, **values):
    with SessionLocal() as db:
        db.execute(update(Complaint).where(Complaint.complaint_id == cid).values(**values))
        db.commit()


def escalate(cl, cid, reason="Waiting for 5 days, please act today"):
    return cl.post(f"/api/staff/complaints/{cid}/escalate", json={"reason": reason})


def tracked(cl, cid, scope="open"):
    r = cl.get(f"/api/staff/central/tracker?scope={scope}")
    assert r.status_code == 200, r.text
    data = r.json()
    return data, next((i for i in data["items"] if i["complaint_id"] == cid), None)


def test_escalate_marks_alerts_and_clears_when_department_acts(client, garbage):
    cit = Citizen(client)
    first = cit.submit(new_spot())["complaint_id"]
    late = cit.submit(new_spot())["complaint_id"]
    central, san = staff(app, "central.admin"), staff(app, "sanitation.admin")

    assert "escalate" in detail(central, late)["allowed_actions"]
    r = escalate(central, late)
    assert r.status_code == 200, r.text
    assert r.json()["escalated"] is True and r.json()["escalation_count"] == 1

    # exactly one alert, in the owner department's inbox
    assert [n.department for n in alerts(late, "escalated")] == ["SANITATION"]
    inbox = san.get("/api/staff/notifications").json()["items"]
    assert any(n["complaint_id"] == late and n["type"] == "escalated" for n in inbox)

    # top of the department's list, in its own tab and counted
    new_tab = [x["complaint_id"] for x in san.get("/api/staff/complaints?tab=new").json()]
    assert new_tab.index(late) < new_tab.index(first)
    assert late in [x["complaint_id"] for x in san.get("/api/staff/complaints?tab=escalated").json()]
    assert first not in [x["complaint_id"] for x in san.get("/api/staff/complaints?tab=escalated").json()]
    assert san.get("/api/staff/kpis").json()["escalated"] >= 1

    d = detail(san, late)
    assert d["escalated"] and d["escalations"][0]["reason"].startswith("Waiting for 5 days")
    assert d["escalations"][0]["raised_by"] == "central.admin" and d["escalations"][0]["cleared_at"] is None
    assert "escalate" not in d["allowed_actions"]  # departments can't escalate

    # the citizen is not told
    assert not any("escalat" in (t["note"] or "").lower() for t in cit.get(late)["timeline"])

    # no repeat within the hour
    assert escalate(central, late).status_code == 409

    # the department acts -> no longer escalated, and the record says who cleared it
    assert act(san, late, "genuine").status_code == 200
    d = detail(san, late)
    assert d["escalated"] is False
    assert d["escalations"][0]["cleared_by"] == "sanitation.admin"
    assert late not in [x["complaint_id"] for x in san.get("/api/staff/complaints?tab=escalated").json()]


def test_escalation_tells_the_assigned_worker(client, garbage, monkeypatch):
    told = []
    monkeypatch.setattr(casework, "tell_worker", lambda w, cid, code="NEW_JOB": told.append((w.username, cid, code)))
    cid = Citizen(client).submit(new_spot())["complaint_id"]
    san, central = staff(app, "sanitation.admin"), staff(app, "central.admin")
    assert act(san, cid, "genuine", worker="sanitation.worker1").status_code == 200
    assert escalate(central, cid).status_code == 200
    assert ("sanitation.worker1", cid, "ESCALATED") in told


def test_escalation_guards(client, garbage):
    cit = Citizen(client)
    spot = new_spot()
    cid = cit.submit(spot)["complaint_id"]
    dup = Citizen(client).submit(spot)["complaint_id"]  # same spot -> linked duplicate
    san, roads, central = staff(app, "sanitation.admin"), staff(app, "roads.admin"), staff(app, "central.admin")
    w1 = staff(app, "sanitation.worker1")

    assert escalate(san, cid).status_code == 403              # departments can't escalate
    assert escalate(roads, cid).status_code == 404            # can't even see another department's complaint
    assert escalate(w1, cid).status_code == 404               # not assigned to this worker
    assert escalate(central, cid, reason="no").status_code == 400  # a real reason is needed
    assert escalate(central, dup).status_code == 409          # act on the original instead
    assert act(san, cid, "reject", reason="Private land, not a civic problem").status_code == 200
    assert escalate(central, cid).status_code == 409          # closed complaints can't be escalated
    assert "escalate" not in detail(central, cid)["allowed_actions"]


def test_tracker_shows_where_it_is_stuck(client, garbage, monkeypatch):
    central, san = staff(app, "central.admin"), staff(app, "sanitation.admin")
    assert san.get("/api/staff/central/tracker").status_code == 403

    cid = Citizen(client).submit(new_spot())["complaint_id"]
    data, it = tracked(central, cid)
    assert it["stage"] == "NEW" and it["stuck"] is False and it["in_stage_hours"] < 1
    assert it["waiting_on"].startswith("Department admin") and it["department_name"].startswith("Sanitation")
    assert set(data["stages"]) == {"NEW", "UNDER_REVIEW", "ASSIGNED", "IN_PROGRESS"}

    # 30 hours without anyone checking it -> stuck in "NEW" (limit 24 h), counted in the department table
    set_cols(cid, stage_since=now() - timedelta(hours=30))
    data, it = tracked(central, cid)
    assert it["stuck"] is True and any("in this stage" in r for r in it["reasons"])
    san_row = next(r for r in data["matrix"] if r["department"] == "SANITATION")
    assert san_row["cells"]["NEW"]["stuck"] >= 1 and san_row["stuck"] >= 1

    # the department moves it: the stage clock restarts
    assert act(san, cid, "genuine").status_code == 200
    _, it = tracked(central, cid)
    assert it["stage"] == "UNDER_REVIEW" and it["in_stage_hours"] < 1 and it["stuck"] is False
    assert it["waiting_on"] == "Department admin: assign a field worker"

    # past the fix-by time -> stuck whatever the stage
    set_cols(cid, sla_deadline=now() - timedelta(hours=1))
    _, it = tracked(central, cid)
    assert it["stuck"] and it["overdue"] and "past its fix-by time" in it["reasons"]

    # unclear complaints wait on the triage desk
    monkeypatch.setattr(ai, "analyze", fake_groq("pothole_road_damage", confidence=0.3))
    tid = Citizen(client).submit(new_spot())["complaint_id"]
    _, it = tracked(central, tid)
    assert it["department"] == "TRIAGE" and it["waiting_on"].startswith("Triage desk")

    # closed complaints only with scope=all; duplicates never (they follow their original)
    assert act(san, cid, "reject", reason="Not a civic problem, private land").status_code == 200
    assert tracked(central, cid)[1] is None
    _, it = tracked(central, cid, "all")
    assert it["open"] is False and it["stage"] == "REJECTED" and it["stuck"] is False
    assert central.get("/api/staff/central/tracker?scope=nope").status_code == 400

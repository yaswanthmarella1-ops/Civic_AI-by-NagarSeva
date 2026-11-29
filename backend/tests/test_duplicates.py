"""Duplicate rule at the exact same location: same category + within DUPLICATE_RADIUS_M + original still open."""
import pytest
from sqlalchemy import select

from app import ai
from app.db import SessionLocal
from app.main import app
from app.models import Notification
from helpers import Citizen, act, detail, fake_groq, near, new_spot, staff


@pytest.fixture(scope="module")
def client(app_client):
    return app_client


@pytest.fixture
def garbage(monkeypatch):
    monkeypatch.setattr(ai, "analyze", fake_groq("garbage_pile"))


def alerts(cid: str) -> int:
    with SessionLocal() as db:
        return len(db.scalars(select(Notification).where(Notification.complaint_id == cid)).all())


def test_same_exact_location_is_duplicate(client, garbage):
    spot = new_spot()
    a, b, c = Citizen(client), Citizen(client), Citizen(client)
    m = a.submit(spot)
    assert m["duplicate"]["is_duplicate"] is False and m["routing"]["routing_status"] == "AUTO_ASSIGNED"
    master = m["complaint_id"]

    d1, d2 = b.submit(spot), c.submit(spot)  # identical GPS point, other citizens
    for d in (d1, d2):
        assert d["duplicate"]["is_duplicate"] is True
        assert d["duplicate"]["master_complaint_id"] == master
        assert d["duplicate"]["distance_m"] < 1
        assert d["routing"]["routing_status"] == "LINKED_DUPLICATE"
        assert d["routing"]["admin_notified"] is False
        assert alerts(d["complaint_id"]) == 0  # no new department alert

    assert alerts(master) == 1  # the department was alerted once, for the original only
    san = staff(app, "sanitation.admin")
    md = detail(san, master)
    assert md["reporter_count"] == 3
    assert md["severity"] == "HIGH"  # MEDIUM -> HIGH at 3 reporters


def test_same_citizen_same_spot_twice_is_duplicate(client, garbage):
    spot = new_spot()
    a = Citizen(client)
    m = a.submit(spot)
    again = a.submit(spot, desc="Garbage still lying at the same gate")
    assert again["duplicate"]["is_duplicate"] is True
    assert again["duplicate"]["master_complaint_id"] == m["complaint_id"]


def test_same_spot_other_category_is_new(client, garbage, monkeypatch):
    spot = new_spot()
    Citizen(client).submit(spot)
    monkeypatch.setattr(ai, "analyze", fake_groq("streetlight_fault"))
    other = Citizen(client).submit(spot, desc="Streetlight not working")
    assert other["duplicate"]["is_duplicate"] is False
    assert other["current_department"] == "ELECTRICAL"


def test_radius_edge(client, garbage):
    spot = new_spot()
    master = Citizen(client).submit(spot)["complaint_id"]
    inside = Citizen(client).submit(near(spot, 95))
    outside = Citizen(client).submit(near(spot, 110))
    assert inside["duplicate"]["master_complaint_id"] == master
    assert outside["duplicate"]["is_duplicate"] is False


def test_same_spot_after_original_rejected_is_new(client, garbage):
    spot = new_spot()
    m = Citizen(client).submit(spot)["complaint_id"]
    san = staff(app, "sanitation.admin")
    assert act(san, m, "reject", reason="Not a civic problem, private land").status_code == 200
    fresh = Citizen(client).submit(spot)
    assert fresh["duplicate"]["is_duplicate"] is False  # closed originals do not absorb new reports
    assert fresh["routing"]["routing_status"] == "AUTO_ASSIGNED"

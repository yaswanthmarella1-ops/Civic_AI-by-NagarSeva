"""Wallet: Rs 500 for the FIRST reporter of a genuine complaint, with the anti-gaming rules in app/wallet.py."""
from contextlib import contextmanager
from datetime import timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import func, select, update
from sqlalchemy.exc import IntegrityError

from app import ai
from app.config import settings
from app.db import SessionLocal
from app.main import app
from app.models import Complaint, Wallet, WalletTransaction
from app.workflow import now
from helpers import Citizen, act, detail, fake_groq, make_photo, near, new_spot, resolve, staff


@pytest.fixture(scope="module")
def client(app_client):
    return app_client


@pytest.fixture
def garbage(monkeypatch):
    monkeypatch.setattr(ai, "analyze", fake_groq("garbage_pile"))


@contextmanager
def setting(name, value):
    old = getattr(settings, name)
    object.__setattr__(settings, name, value)  # Settings is a frozen dataclass
    try:
        yield
    finally:
        object.__setattr__(settings, name, old)


def wallet(cit: Citizen) -> dict:
    r = cit.client.get("/api/wallet", headers=cit.h)
    assert r.status_code == 200, r.text
    return r.json()


def reward(cit: Citizen, cid: str) -> dict:
    return cit.get(cid)["reward"]


@pytest.fixture
def san():
    return staff(app, "sanitation.admin")


# ------------------------------------------------------------------ the main rule
def test_first_reporter_gets_500_when_accepted_others_get_nothing(client, garbage, san):
    spot = new_spot()
    first, second, third = Citizen(client), Citizen(client), Citizen(client)
    cid = first.submit(spot, camera=True)["complaint_id"]
    d2 = second.submit(spot, camera=True)
    d3 = third.submit(near(spot, 40), camera=True)
    assert d2["duplicate"]["is_duplicate"] and d3["duplicate"]["is_duplicate"]

    # nothing before the department accepts it
    assert reward(first, cid)["status"] == "PENDING"
    w = wallet(first)
    assert w["balance_inr"] == 0 and w["waiting_for_check"] == 1 and w["demo"] is True
    assert w["rules"]["amount_inr"] == 500
    # the 2nd and 3rd reporters are told straight away that only the first reporter earns
    for cit, d in ((second, d2), (third, d3)):
        r = reward(cit, d["complaint_id"])
        assert r["status"] == "NOT_ELIGIBLE" and "first" in r["note"]

    # the officer sees it qualifies, then marks it genuine -> Rs 500, once
    assert detail(san, cid)["reward_preview"] == {"eligible": True, "reasons": [], "amount_inr": 500}
    assert act(san, cid, "genuine").status_code == 200
    w = wallet(first)
    assert w["balance_inr"] == 500 and w["earned_inr"] == 500 and w["rewards"] == 1
    tx = w["transactions"][0]
    assert tx["kind"] == "REWARD" and tx["amount_inr"] == 500 and tx["balance_after"] == 500 and tx["complaint_id"] == cid
    assert reward(first, cid)["status"] == "CREDITED"
    assert any("₹500 has been added to your wallet" in (t["note"] or "") for t in first.get(cid)["timeline"])
    assert wallet(second)["balance_inr"] == 0 and wallet(third)["balance_inr"] == 0

    # assigning a worker later (another "genuine" step) does not pay again
    assert act(san, cid, "genuine", worker="sanitation.worker1").status_code == 200
    assert wallet(first)["balance_inr"] == 500
    assert detail(san, cid)["reward"]["status"] == "CREDITED" and detail(san, cid)["reward_preview"] is None


def test_wallet_needs_sign_in_and_is_private(client, garbage, san):
    assert TestClient(app).get("/api/wallet").status_code == 401
    a, b = Citizen(client), Citizen(client)
    cid = a.submit(new_spot(), camera=True)["complaint_id"]
    act(san, cid, "genuine")
    assert wallet(a)["balance_inr"] == 500
    assert wallet(b)["balance_inr"] == 0 and wallet(b)["transactions"] == []


# ------------------------------------------------------------------ anti-gaming rules
def test_gallery_only_photos_do_not_earn(client, garbage, san):
    cit = Citizen(client)
    cid = cit.submit(new_spot(), camera=False)["complaint_id"]
    prev = detail(san, cid)["reward_preview"]
    assert prev["eligible"] is False and "camera" in prev["reasons"][0]
    act(san, cid, "genuine")
    r = reward(cit, cid)
    assert r["status"] == "NOT_ELIGIBLE" and "camera" in r["note"]
    assert wallet(cit)["balance_inr"] == 0
    assert any("No wallet reward" in (t["note"] or "") for t in cit.get(cid)["timeline"])


def test_reused_photo_does_not_earn(client, garbage, san):
    photo = make_photo()
    Citizen(client).submit(new_spot(), photo=photo, camera=True)
    cheat = Citizen(client)
    m = cheat.submit(new_spot(), photo=photo, camera=True)  # same picture, somewhere else
    assert m["ai_flags"]["legitimacy_level"] == "RED" and m["current_department"] == "TRIAGE"
    triage = staff(app, "triage.officer")
    assert act(triage, m["complaint_id"], "triage-assign", category="garbage_pile").status_code == 200
    act(san, m["complaint_id"], "genuine")
    r = reward(cheat, m["complaint_id"])
    assert r["status"] == "NOT_ELIGIBLE" and "photo did not pass" in r["note"]
    assert wallet(cheat)["balance_inr"] == 0


def test_repeat_spot_staged_dumping_does_not_earn(client, garbage, san):
    """Drop waste, report, get it cleaned, drop it again: the second report at that spot earns nothing."""
    spot = new_spot()
    honest = Citizen(client)
    cid = honest.submit(spot, camera=True)["complaint_id"]
    act(san, cid, "genuine", worker="sanitation.worker1")
    w1 = staff(app, "sanitation.worker1")
    act(w1, cid, "start")
    assert resolve(w1, cid, make_photo()).status_code == 200
    assert wallet(honest)["balance_inr"] == 500

    # original is fixed (not open), so a new report at the spot is not a duplicate... but it is a repeat spot
    again = Citizen(client)
    m = again.submit(near(spot, 30), camera=True)
    assert m["duplicate"]["is_duplicate"] is False
    act(san, m["complaint_id"], "genuine")
    r = reward(again, m["complaint_id"])
    assert r["status"] == "NOT_ELIGIBLE" and "already reported at this spot" in r["note"] and cid in r["note"]
    assert wallet(again)["balance_inr"] == 0

    # a different problem at the same spot is a new problem and does earn
    elec = staff(app, "electrical.admin")
    other = Citizen(client)
    with pytest.MonkeyPatch.context() as mp:
        mp.setattr(ai, "analyze", fake_groq("streetlight_fault"))
        lid = other.submit(near(spot, 20), desc="Streetlight not working", camera=True)["complaint_id"]
    act(elec, lid, "genuine")
    assert wallet(other)["balance_inr"] == 500

    # an earlier report that was REJECTED does not block the next honest reporter
    spot2 = new_spot()
    fake = Citizen(client).submit(spot2, camera=True)["complaint_id"]
    act(san, fake, "reject", reason="Photo shows a private compound")
    real = Citizen(client)
    rid = real.submit(near(spot2, 10), camera=True)["complaint_id"]
    act(san, rid, "genuine")
    assert wallet(real)["balance_inr"] == 500


def test_same_citizen_same_area_earns_once(client, garbage, san, monkeypatch):
    cit = Citizen(client)
    spot = new_spot()
    act(san, cit.submit(spot, camera=True)["complaint_id"], "genuine")
    assert wallet(cit)["balance_inr"] == 500
    # a different problem 150 m away, by the same citizen, within 30 days: no
    monkeypatch.setattr(ai, "analyze", fake_groq("blocked_drain"))
    drain = staff(app, "drainage.admin")
    cid = cit.submit(near(spot, 150), desc="Drain blocked", camera=True)["complaint_id"]
    act(drain, cid, "genuine")
    assert reward(cit, cid)["status"] == "NOT_ELIGIBLE" and "within 200 m" in reward(cit, cid)["note"]
    # 400 m away is another area: yes
    cid2 = cit.submit(near(spot, 400), desc="Drain blocked again", camera=True)["complaint_id"]
    act(drain, cid2, "genuine")
    assert reward(cit, cid2)["status"] == "CREDITED"
    assert wallet(cit)["balance_inr"] == 1000


def test_daily_and_monthly_limits(client, garbage, san):
    cit = Citizen(client)
    ids = [cit.submit(new_spot(), camera=True)["complaint_id"] for _ in range(4)]
    for cid in ids:
        act(san, cid, "genuine")
    assert [reward(cit, i)["status"] for i in ids] == ["CREDITED"] * 3 + ["NOT_ELIGIBLE"]
    assert "Daily limit" in reward(cit, ids[3])["note"]
    assert wallet(cit)["balance_inr"] == 1500

    # a day later the daily limit is free again, but the monthly one can still stop it
    with SessionLocal() as db:
        db.execute(update(Complaint).where(Complaint.complaint_id.in_(ids[:3]))
                   .values(reward_decided_at=now() - timedelta(days=2)))
        db.commit()
    with setting("reward_monthly_limit", 3):
        cid = cit.submit(new_spot(), camera=True)["complaint_id"]
        act(san, cid, "genuine")
        assert reward(cit, cid)["status"] == "NOT_ELIGIBLE" and "Monthly limit" in reward(cit, cid)["note"]
    cid = cit.submit(new_spot(), camera=True)["complaint_id"]
    act(san, cid, "genuine")
    assert reward(cit, cid)["status"] == "CREDITED" and wallet(cit)["balance_inr"] == 2000


# ------------------------------------------------------------------ people decide, and can take it back
def test_officer_can_withhold_with_a_reason(client, garbage, san):
    cit = Citizen(client)
    cid = cit.submit(new_spot(), camera=True)["complaint_id"]
    assert detail(san, cid)["reward_preview"]["eligible"] is True
    assert act(san, cid, "genuine", withhold_reward=True).status_code == 400          # reason needed
    assert act(san, cid, "genuine", withhold_reward=True, withhold_reason="Looks freshly dumped, staged").status_code == 200
    r = reward(cit, cid)
    assert r["status"] == "WITHHELD" and "staged" in r["note"]
    assert wallet(cit)["balance_inr"] == 0


def test_reject_after_reward_takes_it_back(client, garbage, san):
    cit = Citizen(client)
    cid = cit.submit(new_spot(), camera=True)["complaint_id"]
    act(san, cid, "genuine")
    assert wallet(cit)["balance_inr"] == 500
    assert act(san, cid, "reject", reason="Second visit: this is private land").status_code == 200
    w = wallet(cit)
    assert w["balance_inr"] == 0 and w["earned_inr"] == 500 and w["taken_back_inr"] == 500
    assert [t["kind"] for t in w["transactions"]] == ["REVERSAL", "REWARD"]
    assert w["transactions"][0]["amount_inr"] == -500 and w["transactions"][0]["balance_after"] == 0
    assert reward(cit, cid)["status"] == "REVERSED"
    assert any("taken back" in (t["note"] or "") for t in cit.get(cid)["timeline"])

    # rejected before any reward: simply not eligible, nothing moves
    cit2 = Citizen(client)
    cid2 = cit2.submit(new_spot(), camera=True)["complaint_id"]
    act(san, cid2, "reject", reason="Not a civic problem at all")
    assert reward(cit2, cid2)["status"] == "NOT_ELIGIBLE" and wallet(cit2)["transactions"] == []


def test_linking_as_duplicate_takes_it_back(client, garbage, san):
    spot = new_spot()
    early, late = Citizen(client), Citizen(client)
    a = early.submit(spot, camera=True)["complaint_id"]
    b = late.submit(near(spot, 150), camera=True)["complaint_id"]  # outside 100 m: not auto-linked
    act(san, b, "genuine")
    assert wallet(late)["balance_inr"] == 500
    # the officer decides it is the same problem as the earlier report
    assert act(san, b, "link-duplicate", master_complaint_id=a).status_code == 200
    assert wallet(late)["balance_inr"] == 0 and reward(late, b)["status"] == "REVERSED"
    act(san, a, "genuine")
    assert wallet(early)["balance_inr"] == 500  # the first reporter is the one paid


def test_central_can_revoke_a_reward(client, garbage, san):
    cit = Citizen(client)
    cid = cit.submit(new_spot(), camera=True)["complaint_id"]
    act(san, cid, "genuine")
    central = staff(app, "central.admin")
    assert "revoke_reward" in detail(central, cid)["allowed_actions"]
    url = f"/api/staff/complaints/{cid}/revoke-reward"
    assert san.post(url, json={"reason": "Found to be staged"}).status_code == 403
    assert central.post(url, json={"reason": "no"}).status_code == 400
    assert central.post(url, json={"reason": "CCTV shows the citizen dumped it"}).status_code == 200
    assert wallet(cit)["balance_inr"] == 0 and reward(cit, cid)["status"] == "REVERSED"
    assert central.post(url, json={"reason": "CCTV shows the citizen dumped it"}).status_code == 409
    assert "revoke_reward" not in detail(central, cid)["allowed_actions"]
    w = central.get("/api/staff/central/summary").json()["wallet"]
    assert w["rewards_reversed"] >= 1 and w["rewards_credited"] >= 1


def test_reopened_and_accepted_again_pays_once(client, garbage, san):
    cit = Citizen(client)
    cid = cit.submit(new_spot(), camera=True)["complaint_id"]
    act(san, cid, "genuine", worker="sanitation.worker1")
    w1 = staff(app, "sanitation.worker1")
    act(w1, cid, "start")
    resolve(w1, cid, make_photo())
    assert cit.reopen(cid).status_code == 200
    assert act(san, cid, "genuine", worker="sanitation.worker1").status_code == 200
    assert wallet(cit)["balance_inr"] == 500 and wallet(cit)["rewards"] == 1


# ------------------------------------------------------------------ ledger integrity
def test_ledger_is_consistent_and_one_reward_per_complaint(client, garbage, san):
    with SessionLocal() as db:
        for w in db.scalars(select(Wallet)):
            txs = db.scalars(select(WalletTransaction).where(WalletTransaction.wallet_id == w.id)
                             .order_by(WalletTransaction.id)).all()
            assert w.balance_inr == sum(t.amount_inr for t in txs) >= 0
            running = 0
            for t in txs:
                running += t.amount_inr
                assert t.balance_after == running
        dup_rewards = db.execute(select(WalletTransaction.complaint_pk, func.count())
                                 .where(WalletTransaction.kind == "REWARD")
                                 .group_by(WalletTransaction.complaint_pk).having(func.count() > 1)).all()
        assert dup_rewards == []
        # the database itself refuses a second reward for the same complaint
        tx = db.scalar(select(WalletTransaction).where(WalletTransaction.kind == "REWARD"))
        db.add(WalletTransaction(wallet_id=tx.wallet_id, complaint_pk=tx.complaint_pk, kind="REWARD", amount_inr=500,
                                 balance_after=0, note="double", created_by="test"))
        with pytest.raises(IntegrityError):
            db.flush()
        db.rollback()
        db.add(WalletTransaction(wallet_id=tx.wallet_id, complaint_pk=None, kind="BONUS", amount_inr=1,
                                 balance_after=0, note="unknown kind", created_by="test"))
        with pytest.raises(IntegrityError):
            db.flush()
        db.rollback()

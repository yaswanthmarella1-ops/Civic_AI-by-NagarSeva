"""Citizen wallet: a demo reward (default Rs 500) for the FIRST reporter of a genuine complaint.

No real money and no payment gateway: the wallet is a ledger in our own database.

When a department marks a complaint genuine (casework.mark_genuine, or assign on a reopened complaint without a
verdict), `on_genuine()` decides the reward once per complaint. It is credited only if ALL of these hold:

  1. Original report: linked duplicates (the 2nd, 3rd... reporter) never earn.
  2. Photos passed the checks: legitimacy is not RED (reused / internet photo, or not a civic problem).
  3. At least one photo was taken live with the camera (app or website), not only picked from the gallery.
     This is reported by the app/browser (capture_info), so it is a speed bump against downloaded or old photos,
     not proof: the officer who checks the photos still decides (rule 7).
  4. Not a repeat spot: the same problem was not already reported within REWARD_REPEAT_RADIUS_M in the last
     REWARD_REPEAT_DAYS (by anyone, and not rejected). Stops "drop waste, report, clean, repeat".
  5. Not the same area again: this citizen was not rewarded within REWARD_CITIZEN_AREA_M in the last
     REWARD_REPEAT_DAYS. Stops farming around one's own street.
  6. Limits: at most REWARD_DAILY_LIMIT rewards per 24 h and REWARD_MONTHLY_LIMIT per 30 days per citizen.
  7. The officer marking it genuine did not withhold it (e.g. "looks staged"), with a reason.

A credited reward is taken back (REVERSAL) if the complaint is later rejected, linked as a duplicate, or revoked
by a central official. The ledger is append-only; wallets.balance_inr always equals the sum of the ledger, and a
partial unique index allows at most one REWARD per complaint.
"""
from datetime import timedelta

from fastapi import HTTPException
from sqlalchemy import func, select, text
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.orm import Session

from .config import settings
from .models import Citizen, Complaint, Wallet, WalletTransaction
from .notify import tell_citizen
from .workflow import now

CREDITED, NOT_ELIGIBLE, WITHHELD, REVERSED = "CREDITED", "NOT_ELIGIBLE", "WITHHELD", "REVERSED"


def amount() -> int:
    return settings.reward_amount_inr


def rupees(n: int) -> str:
    return f"₹{n:,}"


# ---------------------------------------------------------------- rules
def _camera_photo(c: Complaint) -> bool:
    return any(((img or {}).get("app_capture") or {}).get("source") == "camera" for img in (c.meta or {}).get("images", []))


def reasons_not_eligible(db: Session, c: Complaint) -> list[str]:
    """Plain-English reasons this complaint can't earn a reward (empty list = it can). No side effects."""
    out: list[str] = []
    if c.is_duplicate:
        out.append(f"Someone reported this problem first ({c.master_complaint_id}). Only the first reporter is rewarded.")
        return out
    flags = (c.meta or {}).get("ai_flags", {})
    if flags.get("legitimacy_level") == "RED":
        out.append("The photo did not pass the checks (it was used before, or does not show a civic problem).")
    if settings.reward_require_camera and not _camera_photo(c):
        out.append("No photo was taken live with the camera. Photos picked from the gallery don't earn rewards.")

    since = c.created_at - timedelta(days=settings.reward_repeat_days)
    point = f"SRID=4326;POINT({c.longitude} {c.latitude})"
    earlier = db.execute(text("""
        SELECT complaint_id FROM complaints
        WHERE id <> :id AND is_duplicate = false AND category = :cat AND status <> 'REJECTED'
          AND created_at >= :since AND created_at < :created
          AND ST_DWithin(location, ST_GeogFromText(:p), :r)
        ORDER BY created_at DESC LIMIT 1
    """), {"id": c.id, "cat": c.category, "since": since, "created": c.created_at, "p": point,
           "r": settings.reward_repeat_radius_m}).scalar()
    if earlier:
        out.append(f"The same problem was already reported at this spot in the last {settings.reward_repeat_days} days "
                   f"({earlier}). Repeat problems at one spot don't earn rewards.")

    area = db.execute(text("""
        SELECT complaint_id FROM complaints
        WHERE id <> :id AND citizen_id = :cit AND reward_status = 'CREDITED' AND reward_decided_at >= :since
          AND ST_DWithin(location, ST_GeogFromText(:p), :r)
        LIMIT 1
    """), {"id": c.id, "cit": c.citizen_id, "since": now() - timedelta(days=settings.reward_repeat_days),
           "p": point, "r": settings.reward_citizen_area_m}).scalar()
    if area:
        out.append(f"You were already rewarded for a problem within {settings.reward_citizen_area_m:g} m of here in the "
                   f"last {settings.reward_repeat_days} days ({area}).")

    def credited_since(delta: timedelta) -> int:
        return db.scalar(select(func.count()).select_from(Complaint).where(
            Complaint.citizen_id == c.citizen_id, Complaint.id != c.id, Complaint.reward_status == CREDITED,
            Complaint.reward_decided_at >= now() - delta))
    if credited_since(timedelta(days=1)) >= settings.reward_daily_limit:
        out.append(f"Daily limit reached ({settings.reward_daily_limit} rewards in 24 hours).")
    elif credited_since(timedelta(days=30)) >= settings.reward_monthly_limit:
        out.append(f"Monthly limit reached ({settings.reward_monthly_limit} rewards in 30 days).")
    return out


def preview(db: Session, c: Complaint) -> dict | None:
    """For the officer about to mark it genuine: would the citizen get a reward? None once decided."""
    if c.reward_status is not None:
        return None
    reasons = reasons_not_eligible(db, c)
    return {"eligible": not reasons, "reasons": reasons, "amount_inr": amount()}


# ---------------------------------------------------------------- ledger
def _wallet(db: Session, citizen_id: int) -> Wallet:
    """The citizen's wallet, created on first use, locked for this transaction (one writer per wallet)."""
    db.execute(pg_insert(Wallet).values(citizen_id=citizen_id, balance_inr=0, created_at=now(), updated_at=now())
               .on_conflict_do_nothing(index_elements=["citizen_id"]))
    return db.scalar(select(Wallet).where(Wallet.citizen_id == citizen_id).with_for_update())


def _post(db: Session, c: Complaint, kind: str, amount_inr: int, note: str, actor: str) -> WalletTransaction:
    w = _wallet(db, c.citizen_id)
    w.balance_inr += amount_inr
    w.updated_at = now()
    tx = WalletTransaction(wallet_id=w.id, complaint_pk=c.id, kind=kind, amount_inr=amount_inr,
                           balance_after=w.balance_inr, note=note, created_by=actor[:40])
    db.add(tx)
    db.flush()  # the unique index (one REWARD per complaint) fails here, inside the caller's transaction
    return tx


def decide(c: Complaint, status: str, note: str) -> None:
    c.reward_status, c.reward_note, c.reward_decided_at = status, note, now()


def on_genuine(db: Session, c: Complaint, actor: str, withhold_reason: str | None = None) -> str | None:
    """Decide the reward once, when the complaint is first accepted as genuine. Returns a sentence for the citizen
    (added to their timeline), or None if it was already decided. Runs inside the caller's transaction."""
    if c.reward_status is not None:
        return None
    _wallet(db, c.citizen_id)  # lock first: limits are counted with no other reward running for this citizen
    reasons = reasons_not_eligible(db, c)
    if reasons:
        decide(c, NOT_ELIGIBLE, " ".join(reasons))
        return f"No wallet reward for this report: {reasons[0]}"
    if withhold_reason:
        decide(c, WITHHELD, f"Withheld by the department: {withhold_reason}")
        return f"No wallet reward for this report: the department withheld it ({withhold_reason})."
    n = amount()
    _post(db, c, "REWARD", n, f"{rupees(n)} for being the first to report a genuine problem ({c.complaint_id}).", actor)
    decide(c, CREDITED, f"{rupees(n)} credited for being the first to report this genuine problem.")
    tell_citizen(db.get(Citizen, c.citizen_id), c.complaint_id, "REWARD", f"{rupees(n)} added to your wallet")
    return f"{rupees(n)} has been added to your wallet for reporting this first."


def reverse(db: Session, c: Complaint, actor: str, why: str) -> str | None:
    """Take a credited reward back. Returns a sentence for the citizen, or None if nothing was credited."""
    if c.reward_status != CREDITED:
        return None
    n = amount()
    tx = db.scalar(select(WalletTransaction).where(WalletTransaction.complaint_pk == c.id,
                                                   WalletTransaction.kind == "REWARD"))
    if tx:
        n = tx.amount_inr  # take back exactly what was paid, even if the setting changed since
    _post(db, c, "REVERSAL", -n, f"{rupees(n)} taken back for {c.complaint_id}: {why}", actor)
    decide(c, REVERSED, f"The {rupees(n)} reward was taken back: {why}")
    tell_citizen(db.get(Citizen, c.citizen_id), c.complaint_id, "REWARD_REVERSED", f"{rupees(n)} reward taken back")
    return f"The {rupees(n)} wallet reward for this report was taken back: {why}"


def not_eligible_duplicate(c: Complaint, master_id: str) -> None:
    """A report linked to an earlier one never earns (only the first reporter does)."""
    if c.reward_status is None:
        decide(c, NOT_ELIGIBLE, f"Someone reported this problem first ({master_id}). Only the first reporter is rewarded.")


# ---------------------------------------------------------------- views
def reward_view(c: Complaint) -> dict:
    return {"status": c.reward_status or "PENDING", "amount_inr": amount(), "note": c.reward_note,
            "decided_at": c.reward_decided_at.isoformat() if c.reward_decided_at else None}


def rules() -> dict:
    return {"amount_inr": amount(), "repeat_days": settings.reward_repeat_days,
            "repeat_radius_m": settings.reward_repeat_radius_m, "citizen_area_m": settings.reward_citizen_area_m,
            "daily_limit": settings.reward_daily_limit, "monthly_limit": settings.reward_monthly_limit,
            "require_camera": settings.reward_require_camera}


def wallet_view(db: Session, citizen: Citizen) -> dict:
    w = db.scalar(select(Wallet).where(Wallet.citizen_id == citizen.id))
    rows = [] if not w else db.execute(
        select(WalletTransaction, Complaint.complaint_id).outerjoin(Complaint, Complaint.id == WalletTransaction.complaint_pk)
        .where(WalletTransaction.wallet_id == w.id).order_by(WalletTransaction.created_at.desc(), WalletTransaction.id.desc())
        .limit(200)).all()
    earned = sum(t.amount_inr for t, _ in rows if t.kind == "REWARD")
    taken = -sum(t.amount_inr for t, _ in rows if t.kind == "REVERSAL")
    pending = db.scalar(select(func.count()).select_from(Complaint).where(
        Complaint.citizen_id == citizen.id, Complaint.is_duplicate.is_(False), Complaint.reward_status.is_(None),
        Complaint.status.in_(("REGISTERED", "REOPENED"))))
    return {
        "balance_inr": w.balance_inr if w else 0, "currency": "INR", "demo": True,
        "earned_inr": earned, "taken_back_inr": taken,
        "rewards": sum(1 for t, _ in rows if t.kind == "REWARD"), "waiting_for_check": pending,
        "transactions": [{"kind": t.kind, "amount_inr": t.amount_inr, "balance_after": t.balance_after,
                          "note": t.note, "complaint_id": cid, "created_at": t.created_at.isoformat()} for t, cid in rows],
        "rules": rules(),
    }


def totals(db: Session) -> dict:
    """For the central dashboard."""
    credited = db.scalar(select(func.count()).select_from(Complaint).where(Complaint.reward_status == CREDITED))
    paid = db.scalar(select(func.coalesce(func.sum(Wallet.balance_inr), 0)))
    return {"rewards_credited": credited, "wallet_balance_total_inr": int(paid),
            "rewards_reversed": db.scalar(select(func.count()).select_from(Complaint).where(Complaint.reward_status == REVERSED)),
            "rewards_withheld": db.scalar(select(func.count()).select_from(Complaint).where(Complaint.reward_status == WITHHELD))}


def check_revocable(c: Complaint) -> None:
    if c.reward_status != CREDITED:
        raise HTTPException(409, "There is no credited reward on this complaint to take back.")

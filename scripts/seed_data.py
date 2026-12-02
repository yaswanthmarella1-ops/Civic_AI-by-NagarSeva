"""Fill the database with realistic activity from the last three weeks (citizens, complaints, photos, staff work,
wallet rewards), so the dashboards and portals have something to show.

Runs INSIDE the api container and goes through the app's own code (pipeline, casework, wallet), so every row,
photo, history entry, notification and metadata JSON is exactly what real use would produce. Only two things are
stood in for: the AI answer (fixed per complaint, so the story is predictable) and the clock (each step happens
at its own time in the past).

    docker compose exec -T -w /app/backend api python /app/scripts/seed_data.py > .seeded.json

It prints the ids it created (JSON) so they can be removed later; the data itself carries no marker.
Refuses to run twice (it checks for its first complaint's description).
"""
import io
import json
import random
import secrets
import sys
from datetime import datetime as _dt, timedelta, timezone
from zoneinfo import ZoneInfo

sys.path.insert(0, "/app/backend")

import imagehash  # noqa: E402
from PIL import Image, ImageDraw, ImageFilter  # noqa: E402
from sqlalchemy import select, text  # noqa: E402

from app import ai, auth, casework, models, pipeline, workflow  # noqa: E402
from app.config import settings  # noqa: E402
from app.db import SessionLocal  # noqa: E402
from app.models import AadhaarVault, Citizen, Complaint, StaffUser, TransferRequest  # noqa: E402

IST = ZoneInfo("Asia/Kolkata")
REAL_NOW = _dt.now(timezone.utc)
rnd = random.Random(20261129)


# ---------------------------------------------------------------- the clock: every step at its own past time
class Clock:
    t: _dt | None = None


class PastDatetime(_dt):
    @classmethod
    def now(cls, tz=None):
        t = Clock.t or _dt.now(timezone.utc)
        return t.astimezone(tz) if tz else t.replace(tzinfo=None)


for _m in (models, workflow, pipeline, casework):
    _m.datetime = PastDatetime


def at(days_ago: float, hour: float) -> _dt:
    """IST wall-clock time `days_ago` days back, at `hour` (e.g. 9.5 = 09:30)."""
    d = (REAL_NOW.astimezone(IST) - timedelta(days=days_ago)).replace(hour=0, minute=0, second=0, microsecond=0)
    t = (d + timedelta(hours=hour, minutes=rnd.randint(0, 25))).astimezone(timezone.utc)
    return min(t, REAL_NOW - timedelta(minutes=20))


# ---------------------------------------------------------------- photos: street scenes drawn per problem type
_hashes: list = []


def _scene(seed: int, cat: str, after: bool) -> Image.Image:
    r = random.Random(seed)
    W, H = 1280, 960
    night = cat == "streetlight_fault" and not after
    img = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(img)
    horizon = r.randint(330, 470)
    top = (40, 52, 92) if night else (r.randint(120, 175), r.randint(170, 205), r.randint(215, 240))
    for y in range(horizon):
        k = y / horizon
        d.line([(0, y), (W, y)], fill=tuple(int(c * (1 - .25 * k) + 235 * .25 * k) for c in top))
    x = -r.randint(0, 80)
    while x < W:  # buildings
        bw, bh = r.randint(110, 260), r.randint(120, horizon - 20)
        base = r.choice([(214, 200, 182), (190, 176, 160), (226, 214, 196), (170, 182, 196), (204, 188, 170), (236, 226, 214)])
        col = tuple(int(c * (.55 if night else 1)) for c in base)
        d.rectangle([x, horizon - bh, x + bw, horizon + 40], fill=col)
        for wy in range(horizon - bh + 18, horizon - 10, 36):
            for wx in range(x + 14, x + bw - 20, 34):
                lit = night and r.random() < .5
                d.rectangle([wx, wy, wx + 16, wy + 20], fill=(250, 220, 140) if lit else tuple(int(c * .7) for c in col))
        x += bw + r.randint(0, 30)
    for _ in range(r.randint(2, 6)):  # trees
        tx, ty = r.randint(0, W), horizon + r.randint(-10, 30)
        d.rectangle([tx - 6, ty - 10, tx + 6, ty + 60], fill=(96, 72, 52))
        g = (r.randint(50, 90), r.randint(110, 150), r.randint(50, 80))
        for _ in range(5):
            rr = r.randint(30, 55)
            ox, oy = tx + r.randint(-35, 35), ty - 40 + r.randint(-30, 20)
            d.ellipse([ox - rr, oy - rr, ox + rr, oy + rr], fill=g if not night else tuple(c // 2 for c in g))
    # footpath + road
    fp = horizon + r.randint(40, 90)
    d.rectangle([0, horizon + 30, W, fp], fill=(178, 170, 160) if not night else (90, 88, 86))
    road = (98, 100, 104) if not night else (52, 54, 58)
    d.polygon([(0, fp), (W, fp), (W, H), (0, H)], fill=road)
    for lx in range(r.randint(-80, 0), W, 220):
        d.polygon([(lx, (fp + H) // 2 + 30), (lx + 110, (fp + H) // 2 + 30), (lx + 104, (fp + H) // 2 + 44), (lx - 6, (fp + H) // 2 + 44)],
                  fill=(225, 225, 215) if not night else (140, 140, 132))
    cx, cy = r.randint(380, 900), r.randint(fp + 60, H - 160)

    if cat in ("garbage_pile",) and not after:
        for _ in range(r.randint(45, 80)):
            bx, by = cx + r.randint(-240, 240), cy + r.randint(-90, 70)
            s = r.randint(18, 60)
            col = r.choice([(30, 30, 34), (40, 70, 140), (235, 235, 230), (120, 90, 60), (200, 60, 50), (60, 110, 60), (210, 190, 120)])
            d.ellipse([bx - s, by - s * .7, bx + s, by + s * .7], fill=col)
    elif cat == "dead_animal" and not after:
        d.ellipse([cx - 120, cy - 34, cx + 120, cy + 34], fill=(122, 92, 64))
        d.ellipse([cx + 90, cy - 40, cx + 160, cy + 10], fill=(110, 82, 56))
        for lx in (-80, -40, 40, 80):
            d.line([(cx + lx, cy + 20), (cx + lx + r.randint(-20, 20), cy + 70)], fill=(96, 70, 48), width=10)
    elif cat == "pothole_road_damage":
        if after:
            d.polygon([(cx - 200, cy - 70), (cx + 210, cy - 60), (cx + 190, cy + 80), (cx - 210, cy + 70)], fill=(70, 70, 74))
        else:
            pts = [(cx + int(200 * r.uniform(.7, 1.1) * __import__("math").cos(a / 10 * 6.283)),
                    cy + int(80 * r.uniform(.7, 1.1) * __import__("math").sin(a / 10 * 6.283))) for a in range(10)]
            d.polygon(pts, fill=(54, 50, 46))
            d.ellipse([cx - 110, cy - 30, cx + 90, cy + 34], fill=(92, 104, 112))
            for _ in range(8):
                ax, ay = r.choice(pts)
                d.line([(ax, ay), (ax + r.randint(-90, 90), ay + r.randint(-40, 40))], fill=(40, 40, 40), width=4)
    elif cat in ("blocked_drain", "sewage_overflow"):
        d.rectangle([0, fp - 18, W, fp + 22], fill=(70, 66, 60))
        if not after:
            for _ in range(60):
                bx = r.randint(0, W)
                d.ellipse([bx - 20, fp - 22, bx + 20, fp + 18], fill=r.choice([(90, 80, 60), (40, 40, 40), (210, 210, 200), (60, 90, 60)]))
            if cat == "sewage_overflow":
                d.ellipse([cx - 60, cy - 24, cx + 60, cy + 24], fill=(60, 60, 64))
                d.ellipse([cx - 330, cy - 60, cx + 330, cy + 120], fill=(104, 96, 62))
    elif cat == "waterlogging" and not after:
        d.rectangle([0, fp + 10, W, H], fill=(112, 124, 128))
        for _ in range(40):
            y = r.randint(fp + 20, H)
            d.line([(r.randint(0, W), y), (r.randint(0, W), y)], fill=(150, 165, 170), width=2)
    elif cat in ("streetlight_fault", "open_wire"):
        px = r.randint(250, 1000)
        d.rectangle([px - 9, horizon - 260, px + 9, fp + 10], fill=(70, 74, 80))
        d.line([(px, horizon - 255), (px + 120, horizon - 280)], fill=(70, 74, 80), width=10)
        lamp = (60, 60, 60) if cat == "streetlight_fault" and not after else (255, 238, 170)
        d.ellipse([px + 100, horizon - 300, px + 170, horizon - 270], fill=lamp)
        if cat == "open_wire":
            d.line([(0, horizon - 230), (px, horizon - 240), (W, horizon - 220)], fill=(20, 20, 20), width=4)
            if not after:
                pts, y = [(px, horizon - 238)], horizon - 238
                while y < fp + 60:
                    y += 40
                    pts.append((px + r.randint(-60, 80), y))
                d.line(pts, fill=(15, 15, 15), width=5)
    elif cat in ("pipe_leak", "no_water", "dirty_water"):
        d.rectangle([cx - 400, fp - 40, cx + 300, fp - 20], fill=(70, 120, 170))
        d.rectangle([cx + 120, fp - 120, cx + 140, fp - 20], fill=(150, 150, 150))
        d.rectangle([cx + 140, fp - 120, cx + 190, fp - 100], fill=(150, 150, 150))
        if cat == "pipe_leak" and not after:
            for _ in range(140):
                a, s = r.uniform(-1.2, 1.2), r.uniform(20, 220)
                px2, py2 = cx - 100 + s * __import__("math").sin(a), fp - 40 - s * abs(__import__("math").cos(a)) * .9
                d.ellipse([px2 - 4, py2 - 4, px2 + 4, py2 + 4], fill=(200, 225, 240))
            d.ellipse([cx - 380, fp - 10, cx + 200, fp + 80], fill=(80, 90, 96))
        if cat == "dirty_water" and not after:
            d.line([(cx + 185, fp - 100), (cx + 185, fp + 40)], fill=(130, 100, 50), width=12)
            d.rectangle([cx + 140, fp + 40, cx + 230, fp + 140], fill=(60, 110, 170))
            d.rectangle([cx + 148, fp + 48, cx + 222, fp + 70], fill=(126, 96, 46))
        if cat == "no_water" and not after:
            for i in range(7):
                d.ellipse([cx - 360 + i * 90, fp + 40, cx - 290 + i * 90, fp + 120],
                          fill=r.choice([(200, 70, 60), (60, 110, 190), (230, 180, 60), (90, 160, 90)]))
    elif cat == "private_parking":
        d.rectangle([cx - 230, cy - 80, cx + 230, cy + 40], fill=(180, 30, 40))
        d.rectangle([cx - 150, cy - 150, cx + 140, cy - 70], fill=(150, 25, 35))
        for wx in (cx - 150, cx + 150):
            d.ellipse([wx - 50, cy + 10, wx + 50, cy + 90], fill=(20, 20, 20))

    img = img.filter(ImageFilter.GaussianBlur(.7))
    noise = Image.effect_noise((W, H), 14).convert("L")
    img = Image.blend(img, Image.merge("RGB", (noise, noise, noise)), .06)
    if after:  # taken a few steps away: different framing
        z = r.uniform(.78, .9)
        cw, ch = int(W * z), int(H * z)
        ox, oy = r.randint(0, W - cw), r.randint(0, H - ch)
        img = img.crop((ox, oy, ox + cw, oy + ch)).resize((W, H))
    return img


def photo(cat: str, after: bool = False) -> bytes:
    """A JPEG that no earlier photo resembles (so the reused-photo check never fires by accident)."""
    for _ in range(40):
        seed = rnd.randint(1, 10**9)
        img = _scene(seed, cat, after)
        h = imagehash.phash(img)
        if all(h - o > 12 for o in _hashes):
            _hashes.append(h)
            b = io.BytesIO()
            img.save(b, "JPEG", quality=86)
            return b.getvalue()
    raise RuntimeError("could not make a distinct photo")


# ---------------------------------------------------------------- people and places
PLACES = {
    "kondapur_bus": (17.46902, 78.36385, "Kondapur bus stop"),
    "gachi_flyover": (17.44012, 78.34891, "Below Gachibowli flyover, service road"),
    "madhapur_ps": (17.44826, 78.39148, "Lane behind Madhapur police station"),
    "kukat_metro": (17.49481, 78.39962, "Near Kukatpally metro station"),
    "miyapur_x": (17.49683, 78.36142, "Miyapur X roads"),
    "chandanagar": (17.49502, 78.32702, "Chandanagar main road, near the vegetable market"),
    "raidurg": (17.43441, 78.38663, "Raidurg metro, exit B"),
    "botanical": (17.45812, 78.35552, "Botanical Garden road, near the main gate"),
    "kothaguda": (17.46051, 78.37002, "Kothaguda junction"),
    "manikonda": (17.40542, 78.38431, "Manikonda, Puppalaguda road"),
    "jntu": (17.49332, 78.39152, "JNTU metro, below the station"),
    "hitech_mmts": (17.45041, 78.38081, "Hitech City MMTS station road"),
    "kphb": (17.48461, 78.39012, "KPHB 4th phase, near the park"),
    "gachi_dlf": (17.44431, 78.35021, "DLF road, Gachibowli"),
    "madhapur_100ft": (17.44312, 78.38521, "Madhapur 100 feet road"),
    "nallagandla": (17.47231, 78.30902, "Nallagandla, near the lake"),
    "kondapur_rto": (17.46302, 78.35681, "Kondapur RTO office road"),
    "temple_rd": (17.45721, 78.36602, "Temple road, Kondapur"),
}
NAMES = ["ravi.kumar", "priya.reddy", "suresh.n", "anjali.sharma", "mahesh.goud", "lakshmi.p", "kiran.rao", "deepa.v",
         "srinivas.k", "fatima.begum", "arjun.m", "kavya.naidu", "rahul.verma", "swathi.ch", "venkat.r", "neha.gupta",
         "imran.khan", "padma.s", "harish.b", "meena.k", "naveen.t", "divya.j", "sai.teja", "pooja.m", "ramesh.y",
         "shalini.d", "vamshi.k", "asha.r", "prakash.g", "bhavana.s", "zoya.ali", "manoj.p", "sneha.l", "karthik.v",
         "rekha.m", "ajay.d"]


def make_citizen(db, i: int, when: _dt) -> Citizen:
    Clock.t = when
    body = str(rnd.randint(2, 9)) + "".join(str(rnd.randint(0, 9)) for _ in range(10))
    aadhaar = body + auth.verhoeff_check_digit(body)
    vault = AadhaarVault(token="adv_" + secrets.token_hex(8), aadhaar_hmac=auth._hmac("aadhaar:" + aadhaar))
    db.add(vault)
    db.flush()
    c = Citizen(citizen_ref="TEMP", google_sub=str(rnd.randint(10**20, 10**21 - 1)),
                email_masked=auth.mask_email(f"{NAMES[i % len(NAMES)]}{rnd.randint(1, 99)}@gmail.com"),
                aadhaar_verified=True, google_verified=True, aadhaar_vault_token=vault.token)
    db.add(c)
    db.flush()
    c.citizen_ref = f"CIT-{c.id:05d}"
    db.commit()
    return c


def ai_answer(cat, sev, conf, summary, civic=True, matches=True, danger=None):
    return {"category": cat, "confidence": conf, "severity": sev, "severity_reason": {
        "LOW": "Inconvenience, no immediate risk.", "MEDIUM": "Affects daily movement and hygiene in the area.",
        "HIGH": "Risk of accidents or disease if not fixed soon.", "CRITICAL": "Immediate danger to people."}[sev],
        "is_civic_issue": civic, "photo_matches_text": matches, "looks_like_screenshot": False, "language": "en",
        "ai_summary": summary, "danger_signals": danger or [], "visible_objects": [], "ai_source": "groq",
        "model": settings.groq_model}


# ---------------------------------------------------------------- the story
# key, days ago, hour (IST), citizen, place, metres north of it, problem type, severity, confidence, camera?,
# description, AI summary, [extra AI fields], steps: (hours after filing, action, args)
W = "worker"
S = [
    ("c01", 20, 8.2, 0, "kondapur_bus", 0, "garbage_pile", "MEDIUM", .93, True,
     "Garbage has not been collected near Kondapur bus stop for 5 days. Dogs are spreading it on the road and the smell is very bad.",
     "Uncollected garbage pile at a bus stop, spreading onto the road.", {},
     [(5, "genuine", "sanitation.worker1"), (20, "start"), (26, "resolve", "Garbage cleared, area swept and bleaching powder spread.")]),
    ("c02", 18, 9.1, 1, "gachi_flyover", 0, "pothole_road_damage", "HIGH", .91, True,
     "Big pothole on the service road below Gachibowli flyover. Two-wheelers are skidding, especially at night.",
     "Large pothole on a service road causing two-wheeler skids.", {},
     [(3, "genuine", "roads.worker1"), (30, "start"), (50, "resolve", "Pothole filled with hot mix and rolled.")]),
    ("c03", 16, 21.0, 2, "madhapur_ps", 0, "streetlight_fault", "MEDIUM", .88, True,
     "Streetlight in the lane behind Madhapur police station is not working for a week. The lane is completely dark.",
     "Non-working streetlight leaving a lane dark.", {},
     [(14, "genuine", "electrical.worker1"), (36, "start"), (40, "resolve", "Replaced the LED fitting and the choke. Light working.")]),
    ("c04", 15, 7.0, 3, "kukat_metro", 0, "blocked_drain", "HIGH", .9, True,
     "Drain near Kukatpally metro is fully blocked with plastic. Water is standing on the road since morning.",
     "Plastic-choked drain with water stagnating on the road.", {},
     [(4, "genuine", "drainage.worker1"), (8, "start"), (22, "resolve", "Drain desilted, plastic removed, flow restored.")]),
    ("c05", 14, 6.3, 4, "miyapur_x", 0, "pipe_leak", "HIGH", .92, True,
     "Drinking water pipe burst at Miyapur X roads. Lot of water is wasting since 5 am.",
     "Burst water supply pipe wasting water at a junction.", {},
     [(2, "genuine", "water.worker1"), (5, "start"), (12, "resolve", "Burst section replaced and supply restored.")]),
    ("d05", 14, 9.4, 5, "miyapur_x", 30, "pipe_leak", "HIGH", .9, True,
     "Pipeline leaking heavily near the X roads signal, road is flooded.", "Leaking water pipeline flooding the road.", {}, []),
    ("c06", 12, 8.0, 6, "chandanagar", 0, "dead_animal", "HIGH", .95, True,
     "Dead dog lying on Chandanagar main road near the vegetable market since last night.",
     "Dead animal on a main road near a market.", {},
     [(1, "genuine", "sanitation.worker2"), (2, "start"), (4, "resolve", "Carcass removed and the area disinfected.")]),
    ("c07", 11, 18.0, 7, "raidurg", 0, "waterlogging", "MEDIUM", .86, True,
     "After the rain, water is logged near Raidurg metro exit B. People cannot walk to the station.",
     "Waterlogging blocking pedestrian access to a metro exit.", {},
     [(16, "genuine", "drainage.worker2"), (40, "start"), (60, "resolve", "Cleared the inlet chamber; water drained out.")]),
    ("c08", 10, 10.0, 8, "botanical", 0, "garbage_pile", "MEDIUM", .9, True,
     "Construction debris and garbage dumped on the footpath at Botanical Garden road. Pedestrians walk on the road.",
     "Debris and garbage blocking a footpath.", {},
     [(6, "genuine", "sanitation.worker1"), (24, "start"), (30, "resolve", "Debris and garbage lifted from the footpath."),
      (78, "reopen", "Only half the debris was taken. More bags are lying there again."),
      (84, "assign", "sanitation.worker2"), (98, "start")]),
    ("c09", 9, 17.0, 9, "kothaguda", 0, "open_wire", "CRITICAL", .94, True,
     "Live electric wire hanging low at Kothaguda junction, very close to the bus stop. Children walk here.",
     "Low-hanging live wire near a bus stop.", {"danger": ["live electric wire"]},
     [(1, "genuine", "electrical.worker2"), (2, "start"), (5, "resolve", "Wire insulated and moved into the junction box.")]),
    ("c10", 9, 7.0, 10, "manikonda", 0, "dirty_water", "HIGH", .89, True,
     "Tap water in Puppalaguda is coming brown and smelly for 3 days. Children are falling sick.",
     "Contaminated brown tap water in a residential area.", {},
     [(6, "genuine", "water.worker2"), (28, "start"), (52, "resolve", "Leaking sewer line near the main pipe sealed; line flushed and chlorinated.")]),
    ("d10a", 8, 19.0, 11, "manikonda", 50, "dirty_water", "HIGH", .88, True,
     "మా ఇంట్లో నల్లా నీళ్లు మురికిగా వస్తున్నాయి, వాసన కూడా వస్తోంది.", "Dirty, smelly tap water at home.", {}, []),
    ("d10b", 8, 21.0, 12, "manikonda", 70, "dirty_water", "HIGH", .87, True,
     "Same problem in our street also, the water is not drinkable.", "Undrinkable tap water in the street.", {}, []),
    ("c30", 7, 20.0, 0, "kphb", 0, "streetlight_fault", "MEDIUM", .9, True,
     "Three streetlights near the KPHB 4th phase park are off. It is unsafe in the evening.",
     "Several streetlights off near a park.", {},
     [(15, "genuine", "electrical.worker1"), (40, "start"), (44, "resolve", "Faulty cable joint repaired; all three lights on.")]),
    ("c25", 7, 11.0, 28, "gachi_dlf", 0, "garbage_pile", "LOW", .82, False,
     "Garbage bags kept in the apartment compound, please clear.", "Garbage bags inside an apartment compound.", {},
     [(5, "reject", "The bags are inside a private apartment compound. The apartment association has to hand them to the collection vehicle.")]),
    ("c24", 6, 10.0, 27, "temple_rd", 0, "unclear", "LOW", .35, True,
     "My neighbour parks his car in front of my gate every day.", "Car parked in front of a house gate.",
     {"civic": False, "photo": "private_parking"},
     [(3, "reject", "This is a private parking dispute, not a civic problem. Please contact the local traffic police.")]),
    ("c29", 6, 9.0, 32, "kukat_metro", 600, "garbage_pile", "MEDIUM", .9, True,
     "Garbage dumped next to the shops near Kukatpally Y junction.", "Garbage dumped beside a row of shops.", {},
     [(4, "genuine", "sanitation.worker2"), (20, "start"), (24, "resolve", "Garbage cleared."),
      (75, "revoke", "Site check: the waste was dumped by the reporter's own shop the same morning.")]),
    ("c11", 5, 9.0, 13, "kondapur_bus", 15, "garbage_pile", "MEDIUM", .9, True,
     "Garbage again at Kondapur bus stop, please clean.", "Garbage pile at a bus stop.", {},
     [(6, "genuine", "sanitation.worker1"), (30, "start")]),
    ("c27", 5, 8.0, 30, "nallagandla", 0, "waterlogging", "MEDIUM", .84, True,
     "Water flowing on the road near Nallagandla lake for two days, footpath is under water.",
     "Water flowing over a road and footpath.", {},
     [(3, "transfer", ("WATER_SUPPLY", "The water is coming from a burst main supply pipe, not from rain or a drain.")),
      (6, "approve"), (9, "genuine", "water.worker2"), (30, "start")]),
    ("c31", 5, 11.0, 33, "manikonda", 900, "pothole_road_damage", "MEDIUM", .87, False,
     "Road is broken near the Manikonda water tank, many small potholes.", "Broken road surface with several potholes.", {},
     [(8, "genuine", "roads.worker2"), (40, "start"), (60, "resolve", "Patch work done on the damaged stretch.")]),
    ("c12", 4, 8.0, 14, "hitech_mmts", 0, "pothole_road_damage", "HIGH", .9, True,
     "Deep pothole on Hitech City MMTS road, a bike fell this morning.", "Deep pothole that caused a bike fall.", {},
     [(6, "genuine", "roads.worker2"), (75, "escalate", "Assigned 3 days ago and no visit yet. A rider fell here; please fix it today.")]),
    ("c28", 4, 15.0, 31, "raidurg", 500, "garbage_pile", "MEDIUM", .9, True,
     "Garbage bags dumped on the corner of the road near Raidurg.", "Garbage bags dumped at a road corner.", {},
     [(5, "genuine_withhold", ("sanitation.worker1", "The bags look freshly placed for the photo, with no sign of old dumping."))]),
    ("c13", 3, 7.0, 15, "jntu", 0, "sewage_overflow", "CRITICAL", .93, True,
     "Sewage is overflowing from the manhole below JNTU metro. The whole road is dirty and smelling.",
     "Manhole sewage overflow spreading across a road.", {"danger": ["sewage on a busy road"]},
     [(2, "genuine", "drainage.worker1"), (5, "start"), (70, "escalate", "Overflowing for three days on a busy road. Please send the jetting machine today.")]),
    ("c22", 3, 10.0, 25, "kphb", 800, "waterlogging", "MEDIUM", .55, True,
     "Water on road and bad smell near KPHB colony", "Water on the road with a bad smell.", {},
     [(4, "triage", ("sewage_overflow", "Smell and colour show it is sewage, not rain water.")), (9, "genuine", "drainage.worker2")]),
    ("c14", 2, 18.0, 16, "madhapur_ps", 900, "garbage_pile", "MEDIUM", .91, True,
     "Garbage not lifted in Madhapur, Ayyappa Society lane, for 4 days.", "Uncollected garbage in a residential lane.", {}, []),
    ("c15", 2, 20.0, 17, "kukat_metro", -800, "streetlight_fault", "MEDIUM", .89, True,
     "Streetlights on the Kukatpally canal road are off from last two days.", "Streetlights off on a canal road.", {},
     [(15, "genuine", None)]),
    ("c26", 2, 12.0, 29, "madhapur_100ft", 0, "blocked_drain", "HIGH", .86, True,
     "Drain cover is broken on Madhapur 100 feet road and the road around it is caving in.",
     "Broken drain cover with the road caving around it.", {},
     [(5, "transfer", ("ROADS", "The drain is fine; the road around the cover is caving in. Roads has to repair the road and the cover frame."))]),
    ("c16", 1, 6.0, 18, "chandanagar", 700, "no_water", "HIGH", .9, True,
     "No water supply in our colony in Chandanagar since yesterday morning.", "No water supply in a colony for a day.", {},
     [(3, "genuine", "water.worker1"), (5, "start")]),
    ("c20", 1, 17.0, 23, "manikonda", 400, "waterlogging", "MEDIUM", .85, True,
     "Rain water logged near Manikonda bus stop, buses are not stopping.", "Rain waterlogging at a bus stop.", {},
     [(2, "genuine", None)]),
    ("c21", 1, 20.0, 24, "temple_rd", 300, "unclear", "MEDIUM", .42, True,
     "Something is wrong on the road near the temple, very dangerous at night, please check.",
     "Unclear road hazard near a temple.", {"photo": "pothole_road_damage"}, []),
    ("c17", 1, 9.0, 19, "miyapur_x", 1200, "pothole_road_damage", "HIGH", .9, True,
     "మియాపూర్ మెట్రో దగ్గర రోడ్డు మీద పెద్ద గుంత ఉంది, బైక్‌లు పడిపోతున్నాయి.",
     "Large pothole near a metro station causing bike falls.", {}, []),
    ("c18", 0, 8.0, 20, "gachi_dlf", 600, "garbage_pile", "MEDIUM", .92, True,
     "गचीबौली में DLF रोड के पास कचरे का ढेर लगा है, बहुत बदबू आ रही है।", "Garbage pile with a strong smell on a main road.", {}, []),
    ("d18", 0, 11.0, 21, "gachi_dlf", 640, "garbage_pile", "MEDIUM", .9, True,
     "Garbage heap near DLF road, not cleared.", "Garbage heap on a main road.", {}, []),
    ("c19", 0, 9.0, 22, "kondapur_rto", 0, "blocked_drain", "MEDIUM", .88, True,
     "Drain blocked near Kondapur RTO office, dirty water on the footpath.", "Blocked drain spilling onto a footpath.", {}, []),
    ("c23", 0, 7.0, 26, "botanical", 1500, "dead_animal", "HIGH", .7, True,
     "Dead cow near the colony entrance, please remove quickly.", "Reported dead animal at a colony entrance.",
     {"matches": False, "photo": "garbage_pile"}, []),
]


def main():
    out = {"citizens": [], "complaints": []}
    with SessionLocal() as db:
        if db.scalar(select(Complaint.id).where(Complaint.description == S[0][10])):
            sys.exit("Already seeded (the first complaint exists). Nothing done.")
        staff = {u.username: u for u in db.scalars(select(StaffUser))}
        need = {"sanitation.admin", "roads.admin", "drainage.admin", "electrical.admin", "water.admin",
                "triage.officer", "central.admin"}
        if not need <= set(staff):
            sys.exit("Demo staff accounts are missing (SEED_DEMO_STAFF=true).")

        # citizens sign up a little before their first complaint
        first_use = {}
        for s in S:
            t = at(s[1], s[2])
            first_use[s[3]] = min(first_use.get(s[3], t), t)
        people = {}
        for i in sorted(first_use):
            people[i] = make_citizen(db, i, first_use[i] - timedelta(minutes=rnd.randint(5, 50)))
            out["citizens"].append(people[i].id)

        # every filing and every step, in time order
        events = []
        for s in S:
            t0 = at(s[1], s[2])
            events.append((t0, 0, s, None))
            for n, step in enumerate(s[13]):
                events.append((t0 + timedelta(hours=step[0], minutes=rnd.randint(0, 40)), n + 1, s, step))
        events.sort(key=lambda e: (e[0], e[1]))
        ids = {}

        def admin_for(c):
            return staff[{"ROADS": "roads.admin", "SANITATION": "sanitation.admin", "DRAINAGE": "drainage.admin",
                          "ELECTRICAL": "electrical.admin", "WATER_SUPPLY": "water.admin", "TRIAGE": "triage.officer"}[c.department]]

        for t, _, s, step in events:
            if t > REAL_NOW - timedelta(minutes=10):
                continue  # still in the future: not happened yet
            Clock.t = t
            key, cat, sev, conf, camera, desc, summary, extra = s[0], s[6], s[7], s[8], s[9], s[10], s[11], s[12]
            if step is None:
                lat0, lng0, landmark = PLACES[s[4]]
                lat, lng = lat0 + s[5] / 111_320, lng0
                ai.analyze = lambda d, u, _a=ai_answer(cat, sev, conf, summary, extra.get("civic", True),
                                                        extra.get("matches", True), extra.get("danger")): dict(_a)
                cap = [{"source": "camera" if camera else "gallery", "latitude": lat + rnd.uniform(-4e-5, 4e-5),
                        "longitude": lng + rnd.uniform(-4e-5, 4e-5), "accuracy_m": rnd.randint(5, 18),
                        "taken_at": (t - timedelta(minutes=rnd.randint(1, 6))).isoformat()}]
                c = pipeline.submit_complaint(db, people[s[3]], desc, round(lat, 6), round(lng, 6), round(rnd.uniform(5, 18), 1),
                                              landmark if rnd.random() < .7 else None, [photo(extra.get("photo", cat))],
                                              json.dumps(cap))
                ids[key] = c.complaint_id
                out["complaints"].append(c.complaint_id)
                continue
            cid, action = ids[key], step[1]
            c = db.scalar(select(Complaint).where(Complaint.complaint_id == cid).with_for_update())
            u = admin_for(c)
            if action == "genuine":
                casework.mark_genuine(db, u, c, step[2], None)
            elif action == "genuine_withhold":
                casework.mark_genuine(db, u, c, step[2][0], None, True, step[2][1])
            elif action == "assign":
                casework.assign(db, u, c, step[2])
            elif action == "start":
                casework.start(db, staff[db.get(StaffUser, c.assigned_to).username], c)
            elif action == "resolve":
                w = db.get(StaffUser, c.assigned_to)
                lat, lng = c.latitude, c.longitude
                cap = json.dumps([{"source": "camera", "latitude": lat + rnd.uniform(-3e-5, 3e-5), "longitude": lng,
                                   "accuracy_m": rnd.randint(4, 12), "taken_at": t.isoformat()}])
                casework.resolve(db, w, c, photo(c.category, after=True), step[2], cap)
            elif action == "reject":
                casework.reject(db, u, c, step[2])
            elif action == "reopen":
                casework.reopen(db, db.get(Citizen, c.citizen_id), cid, step[2])
            elif action == "transfer":
                casework.request_transfer(db, u, c, step[2][0], step[2][1])
            elif action == "approve":
                tr = db.scalar(select(TransferRequest).where(TransferRequest.complaint_pk == c.id,
                                                             TransferRequest.status == "PENDING"))
                db.commit()
                casework.decide_transfer(db, staff["triage.officer"], tr.id, True, "Agreed, the source is the supply main.")
            elif action == "triage":
                casework.triage_assign(db, staff["triage.officer"], c, step[2][0], step[2][1])
            elif action == "escalate":
                casework.escalate(db, staff["central.admin"], c, step[2])
            elif action == "revoke":
                casework.revoke_reward(db, staff["central.admin"], c, step[2])
            db.commit()

        Clock.t = REAL_NOW
        closed = casework.auto_close(db)  # fixed more than 7 days ago and not reopened: closed, as the hourly job does
        out["closed"] = closed

        # Staff open their alerts when they act (the portal marks them read). Still unread: new complaints nobody
        # has looked at yet, escalations, and the transfer request waiting for the triage desk.
        db.execute(text("""
            UPDATE notifications n SET read_at = LEAST(n.created_at + make_interval(mins => 5 + (n.id * 37) % 180), now())
            FROM complaints c
            WHERE c.complaint_id = n.complaint_id AND c.complaint_id = ANY(:ids) AND n.read_at IS NULL
              AND n.type <> 'escalated'
              AND NOT (c.status IN ('REGISTERED', 'REOPENED') AND n.type IN ('new_complaint', 'triage_assigned', 'transfer_in', 'reopened'))
              AND NOT (n.type = 'transfer_request' AND EXISTS (
                    SELECT 1 FROM transfer_requests t WHERE t.complaint_pk = c.id AND t.status = 'PENDING'))
        """), {"ids": out["complaints"]})
        db.commit()
    print(json.dumps(out))


if __name__ == "__main__":
    main()

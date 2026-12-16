# 🌾 Farmers Project — OpenKisan AI

**A free, open-source AI agronomist for every farmer.**

> Photo bhejo, jawab pao — voice mein, apni bhasha mein.
> Send a photo, get an answer — in voice, in your own language.

Built with farmers, agronomists, translators and developers across the world.
**Free forever. No farmer data is ever sold. Code is open; personal data is private.**

---

## Why this exists

Farmers make season-defining decisions — sow, spray, sell — often with no expert to ask.
One wrong call can cost a whole season. Large farms hire agronomists; small farmers
(who feed the world) get advice from the shopkeeper or nobody.

Farmers Project gives every farmer a pocket agronomist:
- 📸 **Photo diagnosis** — leaf/crop photo → likely pest, disease or nutrient problem, with confidence level
- 🌦️ **Weather risk** — "Kal spray mat karo, barish aayegi" — 3-day alerts tied to spraying/sowing decisions
- 📈 **Mandi prices** — nearest markets' prices, every week, as a voice note
- 🔔 **Season reminders** — sowing, spray and harvest windows for their crop

Map-first and Punjabi-first, works on any phone. Pick your field on a map and
get weather, soil and satellite vegetation view for that exact spot.

## Principles

1. **Free for all farmers, forever.** The core is open source under MIT (see `LICENSE`).
2. **Safety before speed.** Advice always shows confidence, says "confirm locally" when unsure, and escalates to a human agronomist. Pesticide guidance follows the label — never invented dosages. See `docs/SAFETY.md`.
3. **Farmer data belongs to farmers.** Personal data is never open-sourced and never sold. Only anonymised, consented crop images build the shared knowledge base.
4. **One crop, one district, then the world.** We perfect one wedge before expanding. See `docs/ROADMAP.md`.
5. **Built in the open.** Roadmap, decisions and disagreements are public. Farmers are co-designers, not users-after-the-fact.

## How to help

| You are | You can |
|---|---|
| Farmer | Test it, report wrong advice with a photo, tell us what's missing |
| Agronomist / KVK / extension officer | Validate diagnoses, review the knowledge base |
| Developer | Build features — start with `docs/ARCHITECTURE.md` |
| Translator | Add your language's voice/text quality |
| Organisation (FPO, NGO, cooperative) | Pilot it with your farmers, host a demo chaupal |

Read `CONTRIBUTING.md` to start. Every contribution — including a farmer correcting us — counts.

## Status

🚧 **Pre-launch / concierge pilot phase.** Wedge locked: **Punjab — wheat (Rabi)
and rice/paddy (Kharif), Punjabi first.** A human + AI team supports farmers manually
in the app while we learn. Automation comes only after farmers say it works.
See `docs/ROADMAP.md`.

## 📱 The App — ਕਿਸਾਨ ਐਪ (Android + iPhone, one lightweight PWA)

**Live:** https://xhardeep.github.io/farmers_project/ — open on a phone, tap
*Install / Add to Home Screen*. ~50 KB, works offline, Punjabi-first.

📍 Tap-to-pin field map (satellite vegetation view included) · weather, soil &
elevation for your field · spray advice · crop photo help · wheat/rice MSP &
mandi info · season calendar. Details + install guide: [`app/README.md`](app/README.md).

## Project layout

```
farmers_project/
├── README.md            # you are here
├── LICENSE              # MIT — free for everyone
├── CONTRIBUTING.md
├── docs/
│   ├── MISSION.md       # why, for whom, success = farmer income
│   ├── ROADMAP.md       # wedge → 100 farmers → automation → next crops
│   ├── ARCHITECTURE.md  # map-first PWA, provider-agnostic data sources
│   ├── SAFETY.md        # diagnosis trust rules (non-negotiable)
│   └── FARMER_INTERVIEWS.md  # week-1 interview script (EN/HI/PA)
├── prompts/
│   └── diagnosis.md     # the agronomist prompt, openly improved
└── data/
    └── case_schema.csv  # anonymised case log format
```

## Sustainability (without charging farmers)

Open source doesn't mean unfunded. Hosting costs are covered by grants,
CSR, donations, and optional paid support/training for organisations —
**never** by farmer subscriptions or data sales. Farmers always ride free.

---

*Farmers feed the world. They deserve its best tools first — not last.*

# Roadmap

## Wedge (locked)
**Punjab — wheat (Rabi) and rice / paddy (Kharif). Punjabi first.**

## Phase 0 — Learn (Weeks 1–2)
- [ ] Pick ONE district in Punjab from where farmer contacts are strongest
      (then run rice in Kharif season, wheat in Rabi season)
- [ ] Interview 10 farmers with `FARMER_INTERVIEWS.md`
- [ ] Recruit 1–2 agronomist verifiers (extension officer / KVK / experienced farmer)

## Phase 1 — Concierge pilot (Weeks 2–6)
- [ ] App (PWA) live with field-map; human + AI answer every query manually
- [ ] 25–30 farmers, ONE village, via one trusted local partner
      (dealer / cooperative society / FPO / panchayat)
- [ ] 4 jobs only: photo diagnosis, weather risk, mandi price, season reminders
- [ ] Every case logged (anonymised) in `data/case_schema.csv` format
- **Exit:** farmers return unprompted; expert agreement with AI ≥ 85%

## Phase 2 — Automation (Weeks 6–12)
- [ ] In-app automation per `ARCHITECTURE.md` (voice transcription → LLM →
      human review queue for low-confidence cases)
- [ ] Weather alerts (Open-Meteo), weekly mandi prices (Agmarknet/eNAM public data)
- [ ] Grow to 100 farmers in one village cluster

## Phase 3 — Open the knowledge base
- [ ] Publish anonymised, consented image/diagnosis dataset (CC BY-SA)
- [ ] Public prompt library per crop/language in `prompts/`
- [ ] Translation contributors onboarded

## Phase 4 — Expand (Year 1+)
- [ ] Crop #2, district #2 — only after Phase 2 metrics hold
- [ ] SMS/IVR channel for non-smartphone farmers
- [ ] Partner deployments: FPOs, NGOs, universities run their own instances

## Scoreboard (every week, public)
Active farmers · Cases diagnosed · Expert-agreement % · Advice followed %
· Crops/sprays saved (farmer-reported) · Cost per farmer per season

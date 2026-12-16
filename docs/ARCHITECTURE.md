# Architecture (v0 — deliberately simple)

Design rule: **Map-first PWA, provider-agnostic data sources, human-in-the-loop.**
No farmer should ever need to install an app or type English.

## Flow

```
Farmer (app: field pin on map + voice note / photo / text, any language)
        │
        ▼
1. INTAKE ── Farmers Project PWA (field pin saved on-device;
             manual human+AI in pilot, automated later)
        │
        ▼
2. UNDERSTAND ── speech-to-text (Whisper-class, self-hostable)
                 + vision model on crop photo
                 + LLM in the farmer's language/dialect
        │
        ▼
3. GROUND ── weather: Open-Meteo API · prices: Agmarknet/eNAM public data
             crop calendar + knowledge base (prompts/, validated by agronomists)
        │
        ▼
4. REVIEW QUEUE ── low-confidence or high-risk cases → human agronomist
                   (every pilot-phase case; sampled later)
        │
        ▼
5. REPLY ── short text + voice note in farmer's language
            confidence stated; "confirm locally" when unsure
        │
        ▼
6. LOG ── anonymised case (schema: data/case_schema.csv)
          personal data stays in the private ops database, never in git
```

## Components (all replaceable)

| Layer | Choice | Why |
|---|---|---|
| Channel | Installable PWA (SMS/IVR later) | One link, Android + iOS, ~60 KB, offline |
| Voice | Whisper-class STT + TTS | Voice-first = literacy-proof |
| Brain | Any major LLM via API, swappable | No vendor lock-in; prompts are ours (`prompts/`) |
| Vision | Vision LLM + growing local dataset | Local crop/disease photos beat generic models |
| Weather | Open-Meteo (free, no key) | Hyperlocal forecasts |
| Prices | Agmarknet / eNAM public feeds | Mandi prices farmers trust |
| Automation | n8n (self-hostable, open) | Community can extend without us |
| Ops data | Private DB + anonymised export to repo | Privacy by design |

## Offline/low-connectivity path (future)
SMS keywords and IVR voice menus for feature phones — same backend, thinner channel.

## Non-goals for v1
Native app · marketplace · payments/loans · drone imagery · fully automatic
high-risk advice (human review stays for chemical/emergency cases)

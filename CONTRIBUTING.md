# Contributing

Everyone is welcome — especially farmers. If you use this and something is wrong,
unclear, or missing, that report is more valuable than code.

## Ways to contribute

- **Farmers:** use the pilot, send crop photos, correct wrong advice, suggest features.
- **Agronomists / extension officers / experienced farmers:** join the verification
  rota — every AI diagnosis in the pilot is human-checked. Review `prompts/diagnosis.md`.
- **Developers:** pick an issue, open a PR against the architecture in
  `docs/ARCHITECTURE.md`. Keep it simple, map-first PWA, provider-agnostic data sources.
- **Translators:** improve prompts and voice scripts in your language — dialect matters.
- **Designers/writers:** plain-language explanations a farmer can act on in 30 seconds.

## Ground rules

1. **Raw farmer data never enters this repo.** No names, phone numbers, exact
   farm locations, or identifiable photos. Use the anonymised schema in
   `data/case_schema.csv` for examples.
2. **Safety issues jump the queue.** A report that advice could harm a crop,
   livestock, or a person is fixed before any feature work. See `docs/SAFETY.md`.
3. **Test with real farmers before automating.** If a workflow hasn't worked
   manually, it doesn't get automated.
4. Be kind. Farmers, agronomists and developers are equal contributors here.

## Getting started

1. Fork, branch: `feat/your-thing` or `fix/your-thing`.
2. Read `docs/MISSION.md`, `docs/SAFETY.md`, and the issue you pick.
3. Open a PR describing: what changed, how a farmer benefits, how you tested it
   (ideally: with a farmer).

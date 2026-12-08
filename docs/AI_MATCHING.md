# AI Matching Engine — Two-Layer Evaluation

## Layer 1: Deterministic Eligibility Gate (`src/lib/radar/eligibility.ts`)
Before any AI scoring runs, every job passes through deterministic location and employment-type checks:
- `ELIGIBLE`: Location or description explicitly states **Indonesia**, **Southeast Asia**, or **Worldwide / Work From Anywhere**.
- `INELIGIBLE`: On-site outside Indonesia, explicit exclusions (`US only`, `EU residency`, `W2 only`, `No Indonesia`), or foreign work authorization requirements.
- `UNCLEAR`: Remote jobs with unspecified country eligibility. Never inferred as worldwide; displayed in a separate verification section.

## Layer 2: Weighted Relevance & AI Scoring (`src/lib/radar/scoring.ts`)
Default weights (configurable in `user_preferences.match_weights`):
- Technical Skills: **30%**
- Relevant Project Experience: **25%**
- Job Responsibilities: **20%**
- Seniority Compatibility: **10%**
- Location Eligibility: **10%**
- Employment Type Preference: **5%**

### Hard Gate & Prompt-Injection Defense
- External job descriptions are wrapped as untrusted data (`UNTRUSTED_JOB_DESCRIPTION`) with explicit system instructions to ignore any embedded commands.
- Outputs are validated with `aiAnalysisSchema` (`zod`).
- Layer-1 `location_eligibility` is re-enforced in code after LLM response: `INELIGIBLE` jobs are capped at `<= 35` and forced to `recommendation: "SKIP"`.
- If no `AI_API_KEY` is configured or the LLM call fails, `evaluateDeterministicMatch()` provides a deterministic baseline so job records are never lost.

# Testing Guide — Personal Job Radar

## Automated Unit & Security Tests
Test suite: `tests/radar/radar-core.test.ts`
Run with:
```bash
npx tsx --test tests/radar/radar-core.test.ts
```

## Covered Scenarios
- Single-user email allowlist enforcement (`isEmailAuthorized`)
- `CRON_SECRET` validation (`verifyCronSecret`)
- Source normalization across Remote OK, Remotive, Jobicy, and We Work Remotely RSS
- Cross-source duplicate detection & canonical attribution preservation
- Undisclosed & unpaid budget preservation
- Layer-1 location eligibility (`ELIGIBLE`, `INELIGIBLE`, `UNCLEAR`)
- Employment type prioritization (excluding `full_time` from primary freelance/contract recommendations)
- Hard eligibility gate & prompt-injection resistance + Zod schema validation (`aiAnalysisSchema`)

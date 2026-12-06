# Unified charter enquiry verification

Captured from the reviewed branch’s local production-mode build with isolated fixtures. The proposal form shows a Bahamas prefill. No screenshots show customer information. The homepage images crop to the enquiry section and suppress the fixed site header during capture.

| Width | Proposal page | Homepage enquiry section |
| --- | --- | --- |
| 1440 px | [Proposal at 1440 px](proposal-1440.jpg) | [Homepage at 1440 px](homepage-enquiry-1440.jpg) |
| 768 px | [Proposal at 768 px](proposal-768.jpg) | [Homepage at 768 px](homepage-enquiry-768.jpg) |
| 390 px | [Proposal at 390 px](proposal-390.jpg) | [Homepage at 390 px](homepage-enquiry-390.jpg) |
| 320 px | [Proposal at 320 px](proposal-320.jpg) | [Homepage at 320 px](homepage-enquiry-320.jpg) |

## Automated checks

- Node 22 dependency installation, TypeScript, ESLint and the Next.js production build passed. ESLint reported 11 warnings in existing files.
- The isolated enquiry suite exercises 31 checks with disposable PostgreSQL and real PostgREST, mocked CYA and Resend, and synthetic data. It covers the single inbox and approved reply-to, captain-only and bareboat classifications, guest context, yacht-free general leads, validation, both rate limits, double submit, request conflict, browser and server lost responses, database timeout, independent and simultaneous delivery failures, protected concurrent recovery, retired-address quarantine, overlapping deployment, and preview isolation.
- Browser checks cover yacht, Cabin and Sail & Stay form compatibility, new tabs and reloads, the destination/catalogue/detail journey, keyboard focus, validation, and the eight responsive captures.
- The isolated migration replay confirms legacy anonymous/authenticated INSERT privileges and denies public reading or privileged RPC access.
- Local Chromium desktop and mobile fixture projects passed all 20 existing browser checks. GitHub Actions runs the existing full matrix, including WebKit, as well as the new isolated enquiry suite. See [draft PR #3](https://github.com/Captinsteve2025/mcc-website/pull/3) for run links and the known gallery baseline dependency.

## Reproduce

Use Node 22 and an available Docker engine. The enquiry script creates and removes its own database and REST containers.

```sh
npm ci
npm run typecheck
npm run lint
npm run build
npm exec -- playwright install --with-deps chromium webkit
npm run test:browser
ENQUIRY_SCREEN_DIR=.playwright/release-screens npm run test:enquiry
```

# Unified charter enquiry verification

Captured on the local production build with CYA and Resend fixtures and a disposable PostgreSQL database. The proposal form shows a Bahamas prefill, and all fields use synthetic values or are blank.

| Width | Proposal page | Homepage enquiry section |
| --- | --- | --- |
| 1440 px | [Proposal at 1440 px](proposal-1440.jpg) | [Homepage at 1440 px](homepage-enquiry-1440.jpg) |
| 768 px | [Proposal at 768 px](proposal-768.jpg) | [Homepage at 768 px](homepage-enquiry-768.jpg) |
| 390 px | [Proposal at 390 px](proposal-390.jpg) | [Homepage at 390 px](homepage-enquiry-390.jpg) |
| 320 px | [Proposal at 320 px](proposal-320.jpg) | [Homepage at 320 px](homepage-enquiry-320.jpg) |

## Automated checks

- Node 22 TypeScript, ESLint and Next.js production build passed. ESLint reported 11 warnings in existing files.
- The isolated enquiry suite covers 20 Chromium checks with real PostgreSQL and PostgREST, mocked CYA and Resend, and no live mail. It covered general success and validation, durable conversion deduplication, simultaneous requests, a lost database response and a lost browser response, database failure, both rate limits, separate broker and customer failures, staff retry and inspection, expired ambiguous attempts, overlapping deployment acceptance, legacy payloads, the three existing product forms, campaign handoff and all four viewport widths.
- PostgreSQL migration replay and privilege checks passed. Legacy anonymous and authenticated inserts remained available, while public reads and queue or RPC access were denied.
- The existing desktop and mobile Chromium fixture projects passed all 20 checks.
- The local Playwright CDN and browser image mirror blocked the WebKit download. The existing GitHub validation workflow covers the additional iPhone WebKit project.

# Page assignment and review workflow

The framework draft is the Phase 1 deliverable. Steve approves the framework and the pilot briefs before any pilot branch is created or any page is edited. The five branch names below are reserved for approved assignments. Each agent starts from the latest `origin/collaborate` once the approved framework is available there. Lady keeps ownership of her active design work. Ask her through the technical lead to confirm file ownership, image selections and visual direction before starting overlapping work.

## Five-agent pilot

Use the [Phase 2 preparation brief](phase-2-preparation.md) and its five individual prompts for exact authorisation, filenames, commercial direction and handoffs. The prompts specify the seven-night Exumas route and expansion of the existing BVI cost guide.

Every assignment must meet the common acceptance criteria below. The lead records the approved public path and local file scope in each assignment before kickoff. Each agent owns one separate branch and worktree, its route-local assets, and its corresponding `tests/migration/<page>.spec.ts`. Existing assets and shared components are available for reuse.

| Agent and branch | Page ownership | Dependencies | Page-specific acceptance |
| --- | --- | --- | --- |
| Agent 1 · `agent/bahamas-yacht-charters` | Bahamas destination. Starts with `src/app/destinations/bahamas/`. If the lead approves a route move to preserve `/the-bahamas/`, the brief lists both paths. Owns the parent itinerary summary. | MCC's public Bahamas content, Lady-approved photos, Steve's route and proposal decisions, verified catalogue filter. Agree a summary and optional link with Agent 4. | One approved indexable landing with retained Bahamas/Nassau/Exumas/Abacos intent. Fleet CTA uses a verified destination filter such as `/charter-yachts?destination=bahamas`. No placeholder yacht inventory or unsupported discounts. The proposal route is verified, and the Exumas summary and link follow the agreed handoff. |
| Agent 2 · `agent/us-virgin-islands-yacht-charters` | USVI destination. Starts with `src/app/destinations/us-virgin-islands/`. The brief records any approved route move to preserve `/us-virgin-islands/`. | MCC's public USVI source, Lady-approved imagery, verified USVI filter and broker confirmation of entry and cross-border guidance. | One approved USVI canonical. Preserve distinct St. Thomas and St. John content and the wider Virgin Islands hub. Claims about boarding, St. Croix, passports and BVI crossings have an approved source. Fleet and proposal paths work end to end, with no placeholder boats. |
| Agent 3 · `agent/seven-day-bvi-sailing-itinerary` | Standalone BVI itinerary at the approved existing article path if validated, plus route-local content and assets. The BVI destination, timing guide and Sail + Stay remain outside the agent's file scope. | Confirm the family itinerary's content and canonical from the CMS. Get Steve's approval for the source itinerary, skipper review and Lady's imagery. Request parent links from their owners. | Exactly seven clearly labelled sample days. Boarding, stops and optional activities match the approved route. Distances, customs and weather caveats have a named source where included. Distinct from the Sail + Stay package. Preserve verified inbound value and link to the BVI destination and approved proposal. |
| Agent 4 · `agent/seven-night-exumas-sailing-itinerary` | Standalone seven-night Exumas itinerary under the lead-approved path after the CMS and search-intent checks. Agent 1 owns the existing Bahamas summary. | Confirm standalone status in the CMS. Verify seven nights, the route and the embarkation and disembarkation points. Coordinate the parent summary with Agent 1. | Present all approved days and clarify nights, finish location and weather flexibility. Verify claims about parks, anchorages and access. Use licensed location-matched imagery. Preserve `/the-bahamas/` and its intent. A standalone itinerary has its own canonical and working Bahamas and proposal links. |
| Agent 5 · `agent/all-inclusive-yacht-charter-pricing-guide` | Expansion of `src/app/bvi-yacht-charter-cost/` after Lady's scope clearance. The all-inclusive landing and shared Sail + Stay components remain with their owners. | Verify existing pricing queries and canonicals. Steve and the broker approve intent, monetary figures, currencies, basis, sources and any effective date. | Preserve the BVI cost canonical and the crewed landing's commercial intent. Explain typical inclusions, exclusions, variable charges, APA when applicable and what a tailored quote covers. Every figure has a source and scope. The proposal CTA works, and a separate guide requires distinct intent and one approved indexable URL. |

Agents 1 and 4 may work in parallel on separate files once the itinerary's scope is confirmed. Agent 1 alone edits the Bahamas parent while that ownership stands. Add cross-links when the target is present on the reviewed branch or existing public site. If a companion change must land first, link the PRs and record order and checks. The technical lead coordinates the combined preview when a cross-branch journey requires it. For Agent 3, the relevant owners handle inbound edits to BVI destination and timing-guide files. Agent 5 can work independently once Lady clears the BVI cost guide's scope and the broker approves the commercial evidence.

## Assignment instructions

Use this briefing form in the issue or draft PR for every page or logical package.

```text
Page and commercial goal
Agent, branch, base SHA and exact first-party files
Existing public URL and canonical, target route, and redirect decision
Source links, approved copy/claims, photo ownership or licence
Primary CTA, existing destination, and related pages
Dependencies, Lady's scope and required reviewers
Page-specific acceptance and browser evidence to attach
Register entry and unresolved decisions
```

1. Verify the exact repository and working-tree status. Read [AGENTS.md](../../AGENTS.md) and its required references. Use `git fetch origin collaborate` and `git rev-parse origin/collaborate` or fetch directly into that remote-tracking ref if the checkout has a narrow fetch refspec. Verify against `git ls-remote origin refs/heads/collaborate`. Use `git worktree add -b <assigned-branch> <new-worktree> origin/collaborate` or an equivalent clean checkout.
2. Inspect the public source and deployed visual references before coding. Observe the homepage and two relevant MCC pages. Record URL, response, canonical, title, description, headings, relevant social metadata or schema, query evidence and internal links. Attach a comparison and proposed alias map when URLs differ. Have Steve approve any SEO configuration or redirect work as a separate scope.
3. Use the relevant [page template](page-templates.md). Keep page content and tests in assigned files. Ask the lead to resolve collisions before edits. Check Lady's latest work at kickoff and again before handoff. Use the PR to record sources, approved commercial facts, decisions, evidence and scope changes.
4. Add the route smoke spec, run the validation commands and open a draft PR. Record the Vercel Preview URL and head SHA. Apply the acceptance checklist to that exact commit. Tests that depend on real providers use read-only preview interactions. For write flows, use approved fixtures or approved test infrastructure.
5. Move out of draft after all evidence and dependencies are ready. Apply requested changes, rerun affected checks and refresh screenshots after updates. Steve controls approval and release. Mark the register with the observed status and evidence.

## Mandatory acceptance criteria

| Gate | Required evidence |
| --- | --- |
| Automated validation | Node 22 and `npm ci`. Run `npm run typecheck`, `npm run lint`, `npm run build` and `npm run test:browser`. `Validate website` runs the same gates on PRs. Every check passes with zero new warnings attributable to the change. |
| Per-page browser checks | Add a route-local spec using [`checkMigrationPage`](../../tests/migration/check-page.ts) and the [existing example](../../tests/migration/bvi-yacht-charter-cost.spec.ts). Supply the content root, expected H1, title, description, canonical and exact primary and secondary CTA hrefs. The shared helper runs 1440 and 768 px on desktop Chromium and 390 and 320 px on mobile Chromium and WebKit. It checks layout overflow, visible content image decoding, CTA targets, metadata and same-origin content links and fragments. Add focused assertions for unique interactions and URL aliases where appropriate. |
| Preview browser review | Attach screenshots for 1440, 768, 390 and 320 px. Inspect image crops and loading, layout and text wrapping, menu, focus, interaction states, keyboard navigation, contrast and reduced motion where relevant. Exercise every page-owned component, secondary link, lazy or CSS background image and responsive state. Record inherited shell defects with the lead and get a disposition. Fix regressions and any shared defect that blocks the assigned guest journey through the approved owner. |
| SEO and link preservation | Check the rendered HTML/head, one canonical and one primary H1, unique title and description, retained relevant social tags and valid structured data, index directives and canonical-host consistency. Compare intent and retained content against the source pages and query baseline. Verify inbound and outbound links and any approved alias returns one permanent redirect to the canonical HTTP 200 with no loops or chains. The published page remains indexable and private previews use the existing protection. Coordinate sitemap changes and post-release monitoring with the lead. |
| Fleet and enquiry | Click every main and secondary CTA on desktop and mobile on the exact preview. Verify final URL or anchor, destination filter and appropriate result or empty state. Confirm the approved proposal destination opens and any agreed prefill renders. Keep verification read-only against live intake. Exercise submission and error handling in fixtures or approved test infrastructure if the brief includes a form. |
| Commercial and visual | Record provenance for every new image and every changed rate, operating claim, availability statement and vessel fact. Review the approved brand, all ten product standards and page-specific criteria with Steve and Lady. Keep the checklist and evidence current in the PR and register. |

To reproduce the automated browser checks locally:

```sh
npm exec -- playwright install --with-deps chromium webkit
npm run test:browser
npm run test:browser -- tests/migration/bvi-yacht-charter-cost.spec.ts
```

The fixture suite starts the production build on port 3170. The new migration checks use the same runner and GitHub check as the existing yacht tests. Keep route checks deterministic. The helper validates same-origin links within the declared content root by status and server-rendered fragment ID. Check absolute public URLs, shared navigation, redirect policy, social metadata, offscreen or CSS imagery and real CTA clicks in the preview review. The existing live suite is separate. Use `PLAYWRIGHT_BASE_URL` with the authorized preview and leave reporting/import endpoints and tokens unset for a read-only run.

## Proposed GitHub rules and release

For Steve's approval. Check the visible GitHub status context before making it required. The existing workflow is **Validate website**, job **validate**. The scheduled **Browser verification** workflow is a production health signal and runs separately from PR validation.

- Target `collaborate` with a GitHub branch ruleset. Require pull requests, at least one independent approving review, dismissal of stale approvals, approval of the latest reviewable push, resolved discussions and successful required checks on an up-to-date branch. Block force pushes and deletion. Limit emergency bypass to named maintainers and document its use. Confirm the reviewer accounts and exact status contexts before enabling enforcement.
- Require technical lead review, Lady's visual approval for design work and Steve or the assigned broker's commercial approval. Capture these in the PR. Apply CODEOWNERS only after the named GitHub identities and paths are confirmed.
- Use Vercel Preview for the feature branch and confirm its source SHA and target. A successful preview build does not count as visual or commercial approval. Framework approval and rollout remain explicit decisions. Preserve the existing release path until Steve approves a change.
- When Steve authorizes a future release, a maintainer merges approved PRs in dependency order into `collaborate`, observes the Vercel production deployment and confirms the deployed SHA. Record desktop/mobile production checks, canonicals and redirects, and qualified enquiry routing. Use Search Console to monitor coverage, errors and relevant queries after cutover. Record remaining visual or commercial items in the relevant register.

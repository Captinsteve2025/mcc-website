# MCC Phase 2 preparation

The framework and correction are in [draft PR #2](https://github.com/Captinsteve2025/mcc-website/pull/2) against `collaborate` at `97c1026`. Steve's final approval gates the five pilot branches, page implementation and any production release. The GitHub ruleset below is prepared for an authorised maintainer.

## CI baseline

The [unmodified `collaborate` run](https://github.com/Captinsteve2025/mcc-website/actions/runs/47565589726) and [original framework run](https://github.com/Captinsteve2025/mcc-website/actions/runs/47565373715) reproduced the same result in desktop Chromium, mobile Chromium and mobile WebKit. The test sets a 1280 × 800 viewport in each project. The gallery started at 365.5 CSS px against the existing limit of less than 350 px.

The desktop failure is an avoidable line break in the yacht identity section. The assertion was introduced in [`8775e6f`](https://github.com/Captinsteve2025/mcc-website/commit/8775e6fae309122bf1a856f281ba07b006d246dd), and the BVI guidance was added in [`d21a959`](https://github.com/Captinsteve2025/mcc-website/commit/d21a959d63f0af4b02907b52d4d0cb6b56da76dd). At 1280 px, the later paragraph had spare horizontal room before the CTA group but was capped at 512 px. Ordinary local Chromium text fit on one line and yielded 342.75 px. Applying 0.2 px letter spacing to that paragraph in the evidence browser reproduced the CI line break, its 22.75 px line-height cost and the exact 365.5 px gallery offset. This isolates the wrap without relying on the runner's font choice. The mobile capture shows the appropriate two-line guidance and a fully visible lead photo.

The correction changes one Tailwind class list in [the yacht detail page](../../src/app/charter-yachts/%5Bid%5D/page.tsx). `xl:max-w-xl` gives the paragraph up to 576 px at widths of 1280 px and above. The original fixture assertion and all other tests remain in force.

| Fixture measurement | Before | Corrected |
| --- | --- | --- |
| 1280 × 800, simulated wider glyphs, gallery top | 365.50 px | 342.75 px |
| 1440 × 900, gallery top | 342.75 px | 342.75 px |
| 768 × 900, gallery top | 402.75 px | 402.75 px |
| 390 × 844, gallery top / lead photo bottom | 472.50 / 741 px | 472.50 / 741 px |
| 320 × 800, gallery top / lead photo bottom | 472.50 / 688.50 px | 472.50 / 688.50 px |

The desktop and mobile screenshots were inspected before editing and compared with the corrected build. They use local fixture data with repository images substituted solely for visual inspection. All measured widths had zero horizontal overflow. The 390 px before and after captures encoded identically. [Desktop before](evidence/desktop-before.jpg) · [Desktop after](evidence/desktop-after.jpg) · [Mobile comparison](evidence/mobile.jpg)

Use the [PR checks](https://github.com/Captinsteve2025/mcc-website/pull/2/checks) to verify the complete corrected Node 22 run. It installs from the lockfile, runs TypeScript, ESLint, the production build and the complete Chromium and WebKit fixture matrix. The approved production branch receives the fix only through the later release process.

## Lady's scope and pilot safeguards

As audited on 2026-12-05, `lady/content-migration` ends at `9739639` and has no commits beyond `collaborate`. The corresponding [Lady PR #1](https://github.com/Captinsteve2025/mcc-website/pull/1) is merged. GitHub shows no open Lady PR or unmerged work on that branch. This establishes published GitHub scope. Confirm with Lady that there are no pending local or unpublished edits before authorising an overlapping pilot.

Lady's merged work includes BVI cabin charters and its yacht detail pages, Sail + Stay and its quick views/full listings, BVI history and hidden gems, the timing and BVI cost guides, and the BVI destination's cabin CTA. Her merge also touched shared navigation and enquiry/calendar code. The proposed pricing expansion directly overlaps her existing guide, so Agent 5 needs her scope clearance. Agent 3 owns only the standalone itinerary and asks the lead and Lady to coordinate any inbound changes to the destination or timing guide. No direct file overlap with Lady is visible for the Bahamas, USVI or Exumas assignments.

Each prompt permits edits only in its own route, test and media paths, with designated legacy alias files for the two destination pages. The five allowlists are disjoint. Shared CYA, Supabase, Resend and enquiry infrastructure, global styles and shared components, production credentials and environment settings, global routing and another agent's files stay outside their write scope. The lead handles cross-links, shared routing and updates to the migration register. Route-local aliases need approved URL mapping. Verify path and trailing-slash behaviour separately on Vercel Preview and the public host before cutover.

## Ready-to-submit prompts

| Pilot | Prompt | Source or release decision |
| --- | --- | --- |
| Bahamas Yacht Charters | [Agent 1](pilot-prompts/01-bahamas-yacht-charters.md) | Retain `/the-bahamas/` and verify Palm Cay and Bahamas operating claims. Agent 1 owns the parent itinerary summary. |
| US Virgin Islands Yacht Charters | [Agent 2](pilot-prompts/02-us-virgin-islands-yacht-charters.md) | Retain `/us-virgin-islands/`, centre St Thomas and St John, and verify cross-border claims. |
| Seven-Day BVI Sailing Itinerary | [Agent 3](pilot-prompts/03-seven-day-bvi-sailing-itinerary.md) | The previously blocked public family article is now readable. Its family intent and inbound links are visible. Confirm the CMS record, rendered canonical and available query evidence before implementation. |
| Seven-Night Exumas Sailing Itinerary | [Agent 4](pilot-prompts/04-seven-night-exumas-sailing-itinerary.md) | The public Bahamas source describes seven nights with departure on day eight. Confirm the embarkation, disembarkation and standalone URL plan. |
| All-Inclusive Yacht Charter Pricing Guide | [Agent 5](pilot-prompts/05-all-inclusive-yacht-charter-pricing-guide.md) | Expand the existing BVI cost guide after Lady's scope clearance and broker approval of price evidence. |

Once the framework and correction have final approval and are present on `collaborate`, launch the five prompts on their own branches from the same verified base. Agents 1 and 4 coordinate their reciprocal link through the lead. Agent 3 can build independently of inbound-link edits by other owners. Keep each page PR in draft until its exact Vercel Preview, commercial evidence and mandatory checks are ready.

## How to enable branch protection on collaborate

GitHub showed an active `main` ruleset and no effective rules for `collaborate` on 2026-12-05. Steve or a repo admin can apply the following after the corrected check is green and the rule is approved.

1. Open **Settings → Rules → Rulesets → New ruleset → New branch ruleset**. Name it `Collaborate production protection`. Under target branches, include the exact pattern `collaborate`. Keep the bypass list empty at rollout. Review the matcher before setting enforcement to **Active** and saving. [GitHub ruleset setup](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository)
2. Enable **Require a pull request before merging**. Require at least one approval by an independent reviewer with write access. Dismiss stale approvals on new commits, require approval of the most recent reviewable push and require conversation resolution. Ask for Lady's visual sign-off on design changes and Steve's or the assigned broker's commercial sign-off in the PR. Configure Code Owners review separately after the GitHub identities and paths are verified. [Available rules](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets)
3. Enable **Require status checks to pass** and **Require branches to be up to date before merging**. Add the exact GitHub Actions check **`validate`** from **Validate website**. Add the **`Vercel`** deployment status from the verified Vercel integration on the PR head for preview readiness. Select the observed source app when GitHub offers that choice. **Vercel Preview Comments** and the scheduled **Browser verification** workflow are informational, with the latter reserved for production monitoring. [PR check contexts](https://github.com/Captinsteve2025/mcc-website/pull/2/checks)
4. Enable **Block force pushes** and **Restrict deletions**. Verify the effective rules in GitHub or run `gh api repos/Captinsteve2025/mcc-website/rules/branches/collaborate`. Confirm against a draft PR targeting `collaborate` that GitHub presents the required checks and independent review gate. Keep release authority with Steve and authorised maintainers. [GitHub effective branch rules API](https://docs.github.com/en/rest/repos/rules#get-rules-for-a-branch)

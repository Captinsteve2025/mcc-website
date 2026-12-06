# Agent development instructions

Every development session on this repository MUST read and apply:

- `BRAND_GUIDE.md` — the mandatory MCC styling packet. Read it and inspect the established website components before beginning any new page migration. Seek Steve’s approval before introducing new palettes, fonts, or design conventions.
- `MCC_PRODUCT_STANDARDS.md` — the commercial quality bar and the ten assessment criteria (functional correctness, premium visual presentation, customer experience, engagement, conversion, mobile, performance, accessibility, SEO, production browser verification).
- `MCC_PRODUCT_IMPROVEMENT_REGISTER.md` — the status register for every component. Update it when implementing, deploying or verifying work. An implemented component is not automatically complete.

Standing boundaries: never modify the enquiry system, database configuration, email notifications, CYA booking integration or SEO migration configuration without explicit instruction. Never fabricate CYA content — display exactly what the data supplies, and preserve complete original content in a collapsed panel when reliable extraction is impossible.

## Website migration

- Verify `origin` is `Captinsteve2025/mcc-website`, fetch `origin/collaborate`, and record its SHA before creating one branch and worktree per approved page or page package. Use Node.js 22 and the committed npm lockfile. Open draft pull requests against `collaborate` with a Vercel Preview for the PR head. Direct pushes, agent merges and production deploys are prohibited.
- Read the [migration register](docs/migration/register.md), [page templates](docs/migration/page-templates.md) and [assignment and review workflow](docs/migration/workflow.md). Confirm the file scope and Lady's active work with the technical lead. Get approval before editing shared components, navigation, global styling, routing, or another assignment's files. Keep the styling packet's navy, orange and approved neutrals. Use existing licensed or MCC-owned photography and record its source. The approved palette excludes peach and unrelated accents.
- Record the live canonical URL, metadata, source material, existing inbound links and any redirect needs before editing. Preserve ranking-critical content and search intent, avoid duplicate indexable pages, and leave global SEO configuration and redirects to an explicitly approved change. Use only approved sources for rates, vessel details, availability and commercial terms. Verify each CTA reaches an existing, approved enquiry or catalogue path.
- Keep production variables and credentials, Supabase schemas, shared CYA, Resend and enquiry infrastructure outside page scope. Use fixtures and read-only preview checks. Run the build, TypeScript, ESLint and browser checks, including at 1440, 768, 390 and 320 px, and attach the acceptance evidence in the workflow. Record implementation, preview verification and commercial approval as distinct milestones. Update the product improvement register when its tracked items change.

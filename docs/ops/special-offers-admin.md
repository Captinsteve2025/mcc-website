# Special Offers staff editor

The homepage footer links to the generic `/login` page. Approved staff sign in there to open the private editor at `/admin/special-offers`. Public offer sections and yacht pages have no dependency on the editor or its tables.

## Access and setup

1. Verify the destination Supabase project. Use the existing website `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` for Supabase Auth and the Data API. The editor uses each staff member's access token.
2. Apply only the reviewed `20261211160121_mcc_special_offers_admin.sql` migration to the verified project. The two tables are isolated from the enquiry schema. Preview deployments require a separate Supabase project to enable the editor.
3. Provision a named user through the approved Supabase Auth workflow and verify that the user has a working email and password sign-in. Once staff membership is approved, an authorised database administrator inserts that user's Auth UUID into `public.mcc_special_offer_staff`. Removing the membership row revokes the editor and CYA lookup access even if the user's session remains active.
4. After deploying the approved admin release, verify that the homepage login opens `/login`, a signed-out request for the editor redirects there, an unlisted account cannot access drafts, and a staff account can save and reopen a draft. The server keeps the access token in a secure HTTP-only cookie for up to 30 minutes. Sign-out clears the cookie.

## Preparing an offer

Start in **CYA specials**. The list shows active and upcoming guest-facing specials in the Caribbean and Bahamas. It excludes yachts that CYA explicitly labels bareboat or captain-only. Search by yacht or offer name, or filter by cruising area and timing. Select an offer to bring its yacht, headline, photo when available, and terms into the editor. If it has already been saved, the list opens the existing record with its staff edits. Expand the CYA source to review the original terms and dates before setting the booking deadline and travel window.

Use **Enter manually** to start with an MCC yacht page link or CYA yacht ID. **Load from CYA** can still look up that yacht and copy one of its specials into the form.

Set the badge, guest-facing terms, dates, and placements, then save the record. The private preview shows the badge, terms, and yacht link. Approval requires guest-facing terms and a booking deadline. **Approved for rollout** records the staff decision for a later release.

## Public release

In a separately approved change, wire the homepage, Crewed Charters, and yacht pages to the same active, approved offer by yacht ID. The offers card image must open the relevant offer on the existing yacht page. Verify eligible dates, withdrawal, expiry, the existing offers redirect, and enquiry links. Preserve a rollback to the current public sections.

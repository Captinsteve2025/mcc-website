# Special Offers staff editor

The homepage footer links to the generic `/login` page. Approved staff sign in there to open the private editor at `/admin/special-offers`. The public site reads the approved guest fields through the publication view after the public release is enabled.

## Access and setup

1. Verify the destination Supabase project. Use the existing website `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` for Supabase Auth and the Data API. The editor uses each staff member's access token.
2. Apply only the reviewed `20261211160121_mcc_special_offers_admin.sql` migration to the verified project. The two tables are isolated from the enquiry schema. Preview deployments require a separate Supabase project to enable the editor.
3. Provision a named user through the approved Supabase Auth workflow and verify that the user has a working email and password sign-in. Once staff membership is approved, an authorised database administrator inserts that user's Auth UUID into `public.mcc_special_offer_staff`. Removing the membership row revokes the editor and CYA lookup access even if the user's session remains active.
4. After deploying the approved admin release, verify that the homepage login opens `/login`, a signed-out request for the editor redirects there, an unlisted account cannot access drafts, and a staff account can save and reopen a draft. The server keeps the access token in a secure HTTP-only cookie for up to 30 minutes. Sign-out clears the cookie.

## Preparing an offer

Start in **CYA specials**. The list shows active and upcoming guest-facing specials in the Caribbean and Bahamas. It excludes yachts that CYA explicitly labels bareboat or captain-only. Search by yacht or offer name, or filter by cruising area and timing. Select an offer to bring its yacht, headline, photo when available, and terms into the editor. If it has already been saved, the list opens the existing record with its staff edits. Expand the CYA source to review the original terms and dates before setting the booking deadline and travel window.

Use **Enter manually** to start with an MCC yacht page link or CYA yacht ID. **Load from CYA** can still look up that yacht and copy one of its specials into the form.

Set the badge, guest-facing terms, dates, and placements, then save the record. The private preview shows the badge, terms, and yacht link. Approval requires guest-facing terms and a booking deadline. After the public release, **Approved for rollout** makes an eligible offer available to the selected placements. Use **Draft** or **Withdrawn** to take it off the site.

## Public release

1. Deploy the approved website PR. Until the publication view exists, the offer lists use the existing CYA feed.
2. Apply `20261211194127_mcc_public_special_offers.sql` to the verified MCC Supabase project. The view uses the existing production Supabase URL and publishable key. It exposes only guest fields for approved offers that have a placement and whose book-by and travel end dates have not passed in Tortola. The database also excludes broker-only, commission and broker-bonus terms.
3. Verify each approved offer on its selected pages, the card image link to the matching yacht offer, the existing offers redirect and enquiry links. Check that held and withdrawn offers are absent. The server can cache the guest feed for up to 30 seconds.

To roll back publication, remove the guest view, its source-column grant and its guest policy in an approved rollback migration. With the view absent, the website returns to the existing CYA cards and the staff editor retains its records. The permission regression fixture is `tests/fixtures/special-offers-public-permissions.sql` and runs in an isolated database after both offers migrations.

# MCC staff enquiry dashboard brief

## Scope and ownership

Start with a protected work queue for the website enquiry store. Let the chosen MCC CRM own broker assignments, qualification, proposals, pipeline and bookings if it already supports these tasks. Confirm that ownership before building editable case management. Store a single mapping from enquiry reference to CRM lead or deal ID. Use an idempotent upsert with the unique enquiry reference. Keep immutable intake and provider evidence in Supabase. Use the current staff runbook until a separate dashboard implementation is approved.

## Work queue and record

Show the reference, source and submission time, enquiry kind, charter type, selected cruising area, party size, budget, dates and preferences, and yacht if one is present. Include campaign and page attribution alongside contact details on the protected record. Show separate broker and guest acceptance, provider outcome, last activity, and recovery eligibility. A bounce or delayed provider event is distinct from a successful intake.

Include current broker, status, next follow-up, first-response time and conversion outcome. Keep contact details in the individual record and mask them in alerts or shared views. Filter by assignee, status, date, type and area. Filter unresolved operational notifications by age and audience. Search by reference before querying personal details. Record the business timezone used by staff and store timestamps in UTC.

Candidate statuses are New, Assigned, Contacted, Qualified, Proposal sent, Follow-up required, Booking confirmed, Lost and Closed. Start with a mapping from the current database states. Preserve history of status changes and avoid two independent editable status fields if the CRM owns the pipeline. Derive response time from an explicit first staff contact event. Derive booking conversion only from a confirmed booking with a linked reference.

## Access and audit

Use the approved MCC identity provider with MFA and explicit role membership. Verify membership server-side on every protected request. Brokers see assigned enquiries with limited access to an unassigned triage queue. Managers triage, assign and read across the team. Support staff need a separate permission for recovery. Restrict exports to a named manager role and approved workspace. Use server-side private query endpoints and apply data retention rules. Keep all API secrets outside the browser.

Audit authentication anomalies, record access, export, recipient or template changes, assignment and status transitions, and notification or manual recovery. Each privileged action records actor, time, reference, action, outcome and reason. Avoid duplicating customer details in the audit trail. Manual recovery needs review of prior provider acceptance and staff handling. The dashboard must never silently replay historical or ambiguous sends.

## Alerts and acceptance

Start with a staff-owned queue at regular business-hours intervals. Alert operations when a broker notification has failed or an unresolved job reaches the team's threshold. Send a scheduled summary of aged acknowledgements and unassigned or overdue enquiries. Include an authenticated link and the reference only. Deduplicate alerts by reference and audience until the state changes. Keep provider acceptance, last event and actual inbox receipt distinct.

Before launch, verify least-privilege permissions, cross-broker access restrictions, safe retries, consent and retention, a representative CRM mapping, timezone accuracy, and staff accessibility. Approve recipients and escalation timing with the queue owner.

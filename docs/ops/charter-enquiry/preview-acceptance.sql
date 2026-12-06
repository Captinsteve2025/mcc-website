-- ISOLATED PREVIEW DATABASE ONLY. Replace the zero UUID with the synthetic receipt reference.
begin read only;

select client_request_id, enquiry_kind, cruising_area, charter_type,
       yacht_slug is null and yacht_name is null and cya_yacht_id is null as no_operational_yacht,
       originating_page, submission_page
from public.yacht_enquiries
where client_request_id='00000000-0000-0000-0000-000000000000';

select audience, outcome, attempt_count, provider_message_id is null as no_provider_acceptance
from public.charter_enquiry_notifications
where reference='00000000-0000-0000-0000-000000000000'
order by audience;

commit;

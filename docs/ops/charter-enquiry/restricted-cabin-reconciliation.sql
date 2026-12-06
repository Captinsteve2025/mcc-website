-- RESTRICTED OUTPUT. Run in the verified MCC Website Supabase SQL Editor.
-- Keep references, provider IDs and results in the restricted staff workspace.
begin read only;

select client_request_id as enquiry_reference,
       created_at at time zone 'America/Antigua' as submitted_at_antigua,
       case
         when additional_requests like 'Request: Broker-reviewed cabin hold%' then 'cabin hold'
         when additional_requests like 'Request: Callback%' then 'cabin callback'
         else 'cabin enquiry'
       end as enquiry_type,
       proposal_broker_email_id as broker_provider_id,
       proposal_guest_email_id as guest_provider_id,
       status,
       assigned_broker is not null as broker_assigned
from public.yacht_enquiries
where yacht_slug='bvi-cabin-charter'
  and created_at >= (timestamp '2026-12-05 00:00:00' at time zone 'America/Antigua')
  and created_at <  (timestamp '2026-12-06 00:00:00' at time zone 'America/Antigua')
order by created_at;

commit;

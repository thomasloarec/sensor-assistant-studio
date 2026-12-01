-- Explicit user choice when no catalogue industry applies. Geographic routing
-- remains the fallback unless a staff member assigns a specific owner.
insert into lead.industries(name) values ('Other') on conflict (name) do nothing;

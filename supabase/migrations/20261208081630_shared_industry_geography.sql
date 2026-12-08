begin;
-- Keep the existing national specialist as fallback; adding a colleague is not a transfer.
alter table lead.sales_industries add column owners uuid[] not null default '{}';
update lead.sales_industries set owners=array[owner] where owner is not null;
create or replace function lead_priv.sales_industry_change(_country text,_industry text,_person uuid,_remove boolean,_version int,_confirm boolean)
returns jsonb language plpgsql security definer set search_path=pg_catalog,lead,lead_priv,pg_temp as $$
declare actor uuid:=lead_priv.crm_require_admin(); s lead.sales_industries; previous jsonb; next_owners uuid[];
begin
 if not exists(select 1 from lead.geo_countries where code=_country) then raise exception 'UNKNOWN_COUNTRY'; end if;
 if not exists(select 1 from lead.industries where name=_industry) then raise exception 'INVALID_INDUSTRY'; end if;
 perform 1 from lead.crm_directory where id=_person and active and role='sales' for update;
 if not found then raise exception 'INVALID_SALES_PERSON'; end if;
 if _remove is null then raise exception 'BAD_OPERATION'; end if;
 insert into lead.sales_industries(country,industry) values(_country,_industry) on conflict do nothing;
 select * into s from lead.sales_industries where country=_country and industry=_industry for update;
 if s.version is distinct from _version then raise exception 'TERRITORY_STALE'; end if;
 if _confirm is distinct from true then raise exception 'TRANSFER_CONFIRMATION_REQUIRED'; end if;
 previous:=to_jsonb(s);
 if _remove and not (_person=any(s.owners)) then raise exception 'TERRITORY_STALE'; end if;
 next_owners:=case when _remove then array_remove(s.owners,_person)
   when _person=any(s.owners) then s.owners else array_append(s.owners,_person) end;
 update lead.sales_industries set owners=next_owners,owner=next_owners[1],version=version+1
 where country=_country and industry=_industry returning * into s;
 insert into lead.audit_log(actor,action,detail) values(actor,'sales_industry_changed',jsonb_build_object('before',previous,'after',to_jsonb(s)));
 return lead_priv.sales_overview();
end $$;

create or replace function lead_priv.sales_industry_person_guard() returns trigger language plpgsql security definer
set search_path=pg_catalog,lead,pg_temp as $$
begin
 if (not new.active or new.role<>'sales') and exists(select 1 from lead.sales_industries where new.id=any(owners)) then
  raise exception 'TRANSFER_INDUSTRIES_FIRST';
 end if;
 return new;
end $$;

create or replace function lead_priv.sales_resolve_industry(_country text,_region text,_industry text) returns jsonb
language plpgsql stable security definer set search_path=pg_catalog,lead,lead_priv,pg_temp as $$
declare s lead.sales_industries; geo jsonb; selected uuid;
begin
 geo:=lead_priv.sales_resolve(_country,_region);
 select * into s from lead.sales_industries where country=_country and industry=_industry;
 if found then
  -- A geographical owner wins only if they also specialise in this industry.
  select p.id into selected from unnest(s.owners) with ordinality as candidate(id,position)
   join lead.crm_directory p on p.id=candidate.id and p.active and p.role='sales'
   order by (p.id=(geo->>'person_id')::uuid) desc nulls last,candidate.position limit 1;
  if selected is not null then
   return jsonb_build_object('person_id',selected,'reason','assigned','version',(geo->>'version')::int,
    'basis','industry','industry_version',s.version);
  end if;
 end if;
 return geo||jsonb_build_object('basis','geography','industry_version',null);
end $$;
-- Existing signatures, grants, administrator check, locks, audit and RLS remain in force.
revoke all on function lead_priv.sales_resolve_industry(text,text,text),lead_priv.sales_industry_person_guard() from public,anon,authenticated;
commit;

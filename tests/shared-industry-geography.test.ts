import { beforeAll, afterAll, expect, test } from "bun:test";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
const ADMIN = "10000000-0000-4000-8000-000000000001",
  SALES = "10000000-0000-4000-8000-000000000002";
const GILLES = "20000000-0000-4000-8000-000000000001",
  THOMAS = "20000000-0000-4000-8000-000000000002";
let db: PGlite;
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create schema storage; create schema extensions;
    create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,is_anonymous boolean default false);
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
    create table storage.buckets(id text primary key,name text,public boolean default false,file_size_limit bigint,allowed_mime_types text[]);
    create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text,name text,owner uuid,owner_id text,metadata jsonb default '{}');
    alter table storage.objects enable row level security;
    grant usage on schema auth,storage to anon,authenticated,service_role;
    grant select,insert,update,delete on storage.objects to authenticated;
    grant execute on function auth.uid() to anon,authenticated,service_role;`);
  for (const f of [
    "supabase/schema/migration_v1.2_lead_magnet.sql",
    "supabase/schema/migration_v1.8_crm_dashboard.sql",
    "supabase/migrations/20260917110421_feedback_20260917_site_location.sql",
    "supabase/migrations/20261104085232_sales_territories.sql",
    "supabase/migrations/20261104134443_industry_routing.sql",
    "supabase/migrations/20261201120000_other_industry.sql",
  ])
    await db.exec(readFileSync(f, "utf8"));
  await db.exec(`insert into auth.users(id,email) values('${ADMIN}','admin@example.invalid'),('${SALES}','sales@example.invalid');
    insert into lead.staff_members(user_id,role) values('${ADMIN}','admin'),('${SALES}','sales');
    insert into lead.crm_directory(id,first_name,last_name,role) values('${GILLES}','Gilles','Test','sales'),('${THOMAS}','Thomas','Test','sales');
    insert into lead.geo_countries values('FR'),('DE'),('AQ');
    insert into lead.geo_regions values('FR.11','FR','Île-de-France'),('FR.53','FR','Bretagne'),('FR.44','FR','Grand Est'),('DE.02','DE','Bayern');
    insert into lead.geo_cities values('1','Paris','FR','FR.11','75','|paris'),('2','Saint-Test','FR','FR.53','35','|saint-test'),('3','Saint-Test','FR','FR.44','57','|saint-test'),('4','München','DE','DE.02','091','|munchen|munich');
    insert into lead.geo_imports values('FR',now(),'test',3),('DE',now(),'test',1);`);
}, 30000);
afterAll(async () => {
  await db?.close();
});
async function as(role = "authenticated", uid = ADMIN) {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [uid]);
  await db.exec("set role " + role);
}
async function industry(
  person: string,
  version: number,
  remove = false,
  confirm = true,
  name = "Automotive",
  country = "FR",
) {
  return db.query("select public.lead_sales_industry_change($1,$2,$3,$4,$5,$6) as value", [
    country,
    name,
    person,
    remove,
    version,
    confirm,
  ]);
}
async function contact(name: string | null, city: string | null = "2", country = "FR") {
  return (
    await db.query<any>("select public.lead_sales_contact_for_industry($1,$2,$3) as value", [
      country,
      city,
      name,
    ])
  ).rows[0].value;
}
test("shared specialists prefer the regional specialist, preserve the original fallback and remove only one membership", async () => {
 await as();
 await industry(GILLES,0,false,true,"Automotive","DE");
 await db.exec("reset role");
 await db.exec(readFileSync("supabase/migrations/20261208081630_shared_industry_geography.sql","utf8"));
 await db.exec(`insert into lead.geo_regions values('DE.01','DE','Baden-Wurttemberg');
 insert into lead.geo_cities values('2811405','Welschingen','DE','DE.01','083','|welschingen'),('2930201','Engen','DE','DE.01','083','|engen');`);
 await as();
 await db.query("select public.lead_sales_change($1,$2,$3,$4,$5,$6)",["DE",THOMAS,"regions",["DE.01"],0,true]);
 expect((await contact("Automotive","2811405","DE")).contact.id).toBe(GILLES);
 await expect(industry(THOMAS,1,false,false,"Automotive","DE")).rejects.toThrow("TRANSFER_CONFIRMATION_REQUIRED");
 await industry(THOMAS,1,false,true,"Automotive","DE");
 for(const city of ["2811405","2930201"]) expect((await contact("Automotive",city,"DE")).contact.id).toBe(THOMAS);
 expect((await contact("Automotive","4","DE")).contact.id).toBe(GILLES);
 expect((await contact("Automotive",null,"DE")).contact.id).toBe(GILLES);
 expect((await contact("Medical","2811405","DE")).contact.id).toBe(THOMAS);
 await expect(industry(THOMAS,1,true,true,"Automotive","DE")).rejects.toThrow("TERRITORY_STALE");
 const overview=(await db.query<any>("select public.lead_sales_overview() as v")).rows[0].v;
 expect(overview.industries.find((i:any)=>i.country==='DE').owners).toEqual([GILLES,THOMAS]);
 await db.exec("reset role");
 await expect(db.query("update lead.crm_directory set active=false where id=$1",[THOMAS])).rejects.toThrow();
 await as("anon","");
 expect((await contact("Automotive","2811405","DE")).contact.id).toBe(THOMAS);
 await expect(industry(THOMAS,2,true,true,"Automotive","DE")).rejects.toThrow();
 await expect(db.query("select * from lead.sales_industries")).rejects.toThrow();
 await as("authenticated",SALES);
 await expect(industry(THOMAS,2,true,true,"Automotive","DE")).rejects.toThrow("NOT_ALLOWED");
 await as();
 await industry(THOMAS,2,true,true,"Automotive","DE");
 expect((await contact("Automotive","2811405","DE")).contact.id).toBe(GILLES);
 await industry(GILLES,3,true,true,"Automotive","DE");
 expect((await contact("Automotive","2811405","DE")).basis).toBe("geography");
});

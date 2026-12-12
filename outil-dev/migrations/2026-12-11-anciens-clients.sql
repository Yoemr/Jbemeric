-- Anciens clients de JB : exports de sa base Access envoyés en décembre 2014
-- pour SendinBlue, retrouvés dans la boîte hotmail de Yoan le 11 décembre 2026.
-- Rangés à part, sans les mélanger aux familles qui réservent aujourd'hui
-- (table contacts) : Yoan décidera plus tard quoi en faire (fiche
-- docs/chantiers/2026-12-10-base-clients-brevo.md). Les données ne sont pas
-- dans le dépôt, qui est public : seule la structure y est.

create table if not exists anciens_clients (
  id         bigserial primary key,
  email      text,
  telephone  text,
  nom        text,
  prenom     text,
  sexe       text,
  source     text not null,          -- le fichier d'origine
  importe_le timestamptz not null default now()
);

create unique index if not exists anciens_clients_email on anciens_clients (lower(email)) where email is not null;
create unique index if not exists anciens_clients_tel on anciens_clients (telephone) where telephone is not null and email is null;

alter table anciens_clients enable row level security;
drop policy if exists anciens_clients_admin on anciens_clients;
create policy anciens_clients_admin on anciens_clients for all using (est_admin()) with check (est_admin());

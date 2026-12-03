-- Réservation : les essais séparés du réel dans la même base.
-- Fiche docs/chantiers/2026-12-03-reservation-essai-et-reel.md, validée par
-- Yoan le 3 décembre 2026.
--
-- Une ligne « essai » n'est jamais lue par le public ni par le tableau de
-- bord de JB : seules les fonctions Netlify (clé de service, qui passe outre
-- ces règles) la voient. Les fonctions en mode essai n'écrivent que des
-- lignes essai, celles du site réel jamais.

alter table events       add column if not exists essai boolean not null default false;
alter table inscriptions add column if not exists essai boolean not null default false;
alter table bons_cadeaux add column if not exists essai boolean not null default false;

drop policy if exists events_public_read on events;
create policy events_public_read on events for select
  using (visible_site = true and essai = false);

drop policy if exists events_admin_all on events;
create policy events_admin_all on events for all
  using (est_admin() and essai = false) with check (est_admin() and essai = false);

drop policy if exists inscriptions_admin_read on inscriptions;
create policy inscriptions_admin_read on inscriptions for select
  using (est_admin() and essai = false);

drop policy if exists inscriptions_admin_write on inscriptions;
create policy inscriptions_admin_write on inscriptions for all
  using (est_admin() and essai = false) with check (est_admin() and essai = false);

drop policy if exists inscriptions_public_insert on inscriptions;
create policy inscriptions_public_insert on inscriptions for insert
  with check (statut = 'en_attente' and essai = false);

drop policy if exists bons_cadeaux_admin on bons_cadeaux;
create policy bons_cadeaux_admin on bons_cadeaux for all
  using (est_admin() and essai = false) with check (est_admin() and essai = false);

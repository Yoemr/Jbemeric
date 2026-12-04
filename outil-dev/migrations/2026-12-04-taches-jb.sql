-- Les tâches que Yoan confie à JB, proposées par son assistant ChatGPT.
-- Fiche docs/chantiers/2026-12-04-taches-pour-jb.md.
create table if not exists taches_jb (
  id           bigserial primary key,
  cree_le      timestamptz not null default now(),
  maj_le       timestamptz not null default now(),
  titre        text not null,
  pourquoi     text,                       -- en une phrase, pour JB
  duree        text,                       -- « 5 minutes »
  mode         text not null default 'conversation' check (mode in ('conversation', 'agent')),
  consignes    text not null,              -- les étapes, pour l'assistant (et l'agent)
  statut       text not null default 'a_faire'
               check (statut in ('a_faire', 'acceptee', 'reportee', 'faite', 'bloquee', 'refusee', 'annulee')),
  compte_rendu text,
  essai        boolean not null default false
);
alter table taches_jb enable row level security;
create policy taches_jb_admin on taches_jb for all using (est_admin()) with check (est_admin());

-- Même jour, liste cliquable (fiche, section « Liste cliquable ») : le tableau
-- de bord ne voit que les vraies tâches, comme les réservations.
drop policy if exists taches_jb_admin on taches_jb;
create policy taches_jb_admin on taches_jb for all using (est_admin() and essai = false) with check (est_admin() and essai = false);
alter table taches_jb add column if not exists rendue_le timestamptz;

-- Les modèles de dates : choisir un modèle, choisir le jour, la date est faite.
-- Fiche docs/chantiers/2026-12-05-tableau-de-bord-application.md.
-- Une date créée reçoit une copie des valeurs du modèle : changer un modèle ne
-- touche jamais aux dates déjà créées (le prix d'une date en vente ne bouge pas).
create table if not exists modeles_dates (
  id           bigserial primary key,
  nom          text not null,                 -- « Brignoles, enfants, la journée »
  formule_id   int references formules(id),
  circuit_id   int references circuits(id),
  prix         numeric,
  nb_places    int,
  status       text not null default 'Open',
  visible_site boolean not null default true,
  photo        text,
  resume       text,
  description  text,
  actif        boolean not null default true,
  ordre        int not null default 100,
  cree_le      timestamptz not null default now()
);
alter table modeles_dates enable row level security;
create policy modeles_dates_admin on modeles_dates for all using (est_admin()) with check (est_admin());

-- Premier modèle : la seule combinaison déjà utilisée (Brignoles, karting
-- enfant, 195 €, 6 places, comme la date du 22 décembre 2026).
insert into modeles_dates (nom, formule_id, circuit_id, prix, nb_places, ordre)
select 'Brignoles, enfants, la journée', f.id, c.id, 195, 6, 10
from formules f, circuits c
where f.cle = 'karting-enfant-journee' and c.nom = 'Circuit de Brignoles'
  and not exists (select 1 from modeles_dates where nom = 'Brignoles, enfants, la journée');

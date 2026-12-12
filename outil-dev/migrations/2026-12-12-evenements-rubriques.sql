-- La page Événements, hub de tous les événements (fiche
-- docs/chantiers/2026-12-10-hub-evenements.md, accord de Yoan « élargir »).
--
-- Quatre colonnes ajoutées à events, aucune détruite ni renommée.
--   rubrique   karting, voiture, autre (hors catégorie)
--   aussi_sur  rubriques où l'événement s'affiche en plus (une course hors
--              catégorie marquée karting sort aussi sur l'Académie)
--   date_fin   facultative : un événement de plusieurs jours reste à venir
--              jusqu'à cette date
--   lieu       texte libre, quand ce n'est pas un circuit de la table circuits

alter table public.events add column if not exists rubrique text;
alter table public.events add column if not exists aussi_sur text[] not null default '{}';
alter table public.events add column if not exists date_fin date;
alter table public.events add column if not exists lieu text;

-- Les lignes existantes : karting si le type le dit, voiture sinon.
update public.events set rubrique = case when type ilike '%karting%' then 'karting' else 'voiture' end
 where rubrique is null;

-- Papa proof : une date saisie sans rubrique (tableau de bord, assistant,
-- modèles) la reçoit d'après son type, comme ci-dessus.
create or replace function public.events_rubrique_defaut() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.rubrique is null or new.rubrique = '' then
    new.rubrique := case when new.type ilike '%karting%' then 'karting' else 'voiture' end;
  end if;
  if new.aussi_sur is null then new.aussi_sur := '{}'; end if;
  return new;
end $$;

drop trigger if exists events_rubrique_defaut on public.events;
create trigger events_rubrique_defaut before insert or update on public.events
  for each row execute function public.events_rubrique_defaut();

alter table public.events alter column rubrique set not null;
alter table public.events drop constraint if exists events_rubrique_connue;
alter table public.events add constraint events_rubrique_connue
  check (rubrique in ('karting', 'voiture', 'autre'));
alter table public.events drop constraint if exists events_aussi_sur_connu;
alter table public.events add constraint events_aussi_sur_connu
  check (aussi_sur <@ array['karting', 'voiture', 'autre']::text[]);
alter table public.events drop constraint if exists events_date_fin_apres;
alter table public.events add constraint events_date_fin_apres
  check (date_fin is null or date_fin >= date_event);

-- Le calcul des tarifs d'une formule, réglable par JB.
-- Fiche docs/chantiers/2026-12-04-reservation-avoirs.md, « Le calcul proposé ».
--   prix par place pour n places = (frais_fixes + marge_journee) / n + frais_par_place + marge_par_place,
--   arrondi à l'euro, jamais au-dessus du plafond.
-- Le barème calculé n'est appliqué qu'une fois validé (bareme_valide).
create table if not exists tarifs_formules (
  id              bigserial primary key,
  formule_id      bigint not null unique references formules(id),
  frais_fixes     numeric not null default 0,   -- par journée, quel que soit le nombre d'enfants
  frais_par_place numeric not null default 0,   -- ce que coûte chaque enfant en plus
  marge_journee   numeric not null default 0,   -- ce que JB veut gagner par journée
  marge_par_place numeric not null default 0,   -- ce que JB veut gagner par enfant
  plafond         numeric,                      -- prix maximum pour un enfant seul
  places_max      int not null default 6,
  bareme_actuel   jsonb,                        -- le barème de JB avant le calcul, pour comparer
  bareme_valide   jsonb,                        -- le barème que JB a validé : { "1": 290, "2": 240, ... }
  valide_le       timestamptz,
  maj_le          timestamptz not null default now()
);
alter table tarifs_formules enable row level security;
create policy tarifs_formules_lire on tarifs_formules for select using (true);
create policy tarifs_formules_admin on tarifs_formules for all using (est_admin()) with check (est_admin());

-- Départ : valeurs tirées du barème de JB (demande n° 8) par moindres carrés,
-- à remplacer par ses vrais coûts (tâche n° 5 de son assistant).
insert into tarifs_formules (formule_id, frais_fixes, frais_par_place, plafond, places_max, bareme_actuel)
select id, 127, 168, 290, 6, '{"1":290,"2":240,"3":224,"4":204,"5":186,"6":179}'::jsonb
from formules where cle = 'karting-enfant-journee'
on conflict (formule_id) do nothing;

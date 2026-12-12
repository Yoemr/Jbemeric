-- Mails automatiques aux familles (fiche 2026-12-11-mails-familles-et-bon-cadeau).
-- heure_rdv : l'heure de rendez-vous du stage, réglée par JB (10 h par défaut).
-- rappel_le, avis_le : quand le rappel de la veille et la demande d'avis sont
-- partis ; un mail ne part jamais deux fois.
alter table events add column if not exists heure_rdv time not null default '10:00';
alter table events add column if not exists rappel_le timestamptz;
alter table events add column if not exists avis_le timestamptz;

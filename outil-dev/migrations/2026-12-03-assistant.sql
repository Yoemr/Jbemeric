-- L'assistant ChatGPT de JB : son journal et ses demandes.
-- Fiche docs/chantiers/2026-12-03-assistant-chatgpt.md.
--
-- Seule la fonction Netlify « assistant » écrit ici (clé de service).
-- JB et Yoan lisent depuis le tableau de bord (rôle admin).

create table if not exists journal_assistant (
  numero      bigint generated always as identity primary key,
  quand       timestamptz not null default now(),
  action      text not null,          -- texte, image, creer, modifier, annulation
  table_cible text not null,          -- site_content, events, faq…
  cle         text not null,          -- id de la ligne ou référence du texte
  avant       jsonb,                  -- la ligne (ou les champs) avant
  apres       jsonb,                  -- après
  page        text,                   -- adresse de la page concernée
  compte_rendu text not null,         -- le texte lu par JB
  annule_par  bigint references journal_assistant(numero)
);

create table if not exists demandes_assistant (
  id        bigint generated always as identity primary key,
  quand     timestamptz not null default now(),
  demande   text not null,            -- ce que JB voulait faire
  pourquoi  text,                     -- pourquoi l'assistant n'a pas pu
  detail    text,                     -- précisions techniques pour Yoan
  statut    text not null default 'nouvelle'   -- nouvelle, acceptee, refusee, faite
);

alter table journal_assistant  enable row level security;
alter table demandes_assistant enable row level security;

drop policy if exists journal_assistant_admin on journal_assistant;
create policy journal_assistant_admin on journal_assistant for select using (est_admin());
drop policy if exists demandes_assistant_admin on demandes_assistant;
create policy demandes_assistant_admin on demandes_assistant for all using (est_admin()) with check (est_admin());

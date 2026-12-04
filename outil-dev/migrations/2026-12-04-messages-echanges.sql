-- L'historique des conversations avec les clients (fiche 2026-12-04-messages).
-- Chaque message du formulaire de contact ouvre une conversation ; chaque
-- réponse de JB (tableau de bord, assistant, plus tard Outlook) et chaque
-- nouvelle réponse du client s'y ajoutent ici.
create table if not exists messages_echanges (
  id          bigint generated always as identity primary key,
  message_id  uuid not null references messages(id) on delete cascade,
  quand       timestamptz not null default now(),
  sens        text not null check (sens in ('recu', 'envoye')),
  source      text not null check (source in ('tableau', 'assistant', 'outlook', 'client')),
  texte       text not null,
  objet       text
);
create index if not exists messages_echanges_message on messages_echanges(message_id, quand);
alter table messages_echanges enable row level security;
drop policy if exists messages_echanges_admin on messages_echanges;
create policy messages_echanges_admin on messages_echanges for select using (est_admin());

-- L'espace « Mon compte » des familles (fiche docs/chantiers/2026-12-10-espace-compte-client.md).
--
-- contacts : une ligne par adresse mail, la fiche de la famille. Elle sert aussi
-- à la base clients et à Brevo (fiche 2026-12-10-base-clients-brevo.md).
--   mails : 'oui' ou 'non', le choix de la famille pour les nouvelles de JB ;
--           vide tant qu'elle n'a pas répondu.
--   enfants : [{ "prenom": "Lucas", "age": 10 }, ...]
--   lien_le : dernier lien de connexion envoyé (pas plus d'un par minute).
-- Lue et écrite par les fonctions du site (clé de service) et par JB (admin).
create table if not exists contacts (
  email      text primary key check (email = lower(email)),
  prenom     text,
  nom        text,
  telephone  text,
  enfants    jsonb not null default '[]'::jsonb,
  mails      text check (mails in ('oui', 'non')),
  mails_le   timestamptz,
  compte_le  timestamptz,
  lien_le    timestamptz,
  cree_le    timestamptz not null default now(),
  maj_le     timestamptz not null default now()
);
alter table contacts enable row level security;
drop policy if exists contacts_admin on contacts;
create policy contacts_admin on contacts for all using (est_admin()) with check (est_admin());

-- Une réservation peut être réglée par plusieurs codes (une famille connectée
-- emploie tous ses avoirs et bons d'un coup).
--   codes : [{ "id": "...", "code": "JB-…", "montant": 66, "nature": "avoir" }, ...]
--   code_offert : la part réglée par des codes offerts, qui ne compte pas comme payée.
alter table inscriptions add column if not exists codes jsonb;
alter table inscriptions add column if not exists code_offert numeric not null default 0;
update inscriptions set code_offert = code_montant where code_nature = 'offert' and code_offert = 0;

-- Rendre à un code ce qu'on lui avait pris, quand une réservation à plusieurs
-- codes échoue en chemin. Réservé aux fonctions du site.
create or replace function code_rendre(p_id uuid, p_montant numeric)
returns numeric language sql security definer set search_path = public as $$
  update bons_cadeaux
     set solde = least(montant, solde + p_montant),
         statut = case when statut = 'utilise' then 'paye' else statut end
   where id = p_id and p_montant > 0
  returning solde;
$$;
revoke all on function code_rendre(uuid, numeric) from public, anon, authenticated;

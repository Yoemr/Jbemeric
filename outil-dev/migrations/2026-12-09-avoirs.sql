-- Bons et avoirs : un seul code en euros (fiche docs/chantiers/2026-12-09-bons-et-avoirs.md).
--
-- Un code (table bons_cadeaux) a une nature et un solde :
--   achete : payé par PayPal sur le site, ou payé à JB en main propre ;
--   offert : donné par JB, ne compte pas comme payé pour un avoir ;
--   avoir  : créé par le site à la clôture d'un stage.
-- Le solde baisse à chaque emploi ; le code est « utilise » quand il tombe à zéro.
alter table bons_cadeaux add column if not exists nature text not null default 'achete';
alter table bons_cadeaux drop constraint if exists bons_cadeaux_nature_check;
alter table bons_cadeaux add constraint bons_cadeaux_nature_check check (nature in ('achete', 'offert', 'avoir'));
alter table bons_cadeaux add column if not exists solde numeric;
alter table bons_cadeaux add column if not exists source_inscription_id uuid references inscriptions(id);
update bons_cadeaux set solde = case when statut = 'utilise' then 0 else montant end where solde is null;
-- Un seul avoir par réservation : une clôture rejouée ne double rien.
create unique index if not exists bons_cadeaux_un_avoir on bons_cadeaux (source_inscription_id) where nature = 'avoir';

-- Une réservation retient la part réglée par un code, et la nature de ce code.
-- montant reste le prix total de la place ; PayPal encaisse montant - code_montant.
-- Ce que la famille a vraiment payé = montant, moins code_montant si le code était offert.
alter table inscriptions add column if not exists code_montant numeric not null default 0;
alter table inscriptions add column if not exists code_nature text;

-- La clôture d'un stage par JB : le nombre d'enfants retenu et le moment.
alter table events add column if not exists cloture_le timestamptz;
alter table events add column if not exists cloture_nb int;

-- Débiter un code, d'un seul geste : refusé si le code n'est plus utilisable
-- ou si son solde ne suffit pas (deux réservations au même instant).
-- Réservé aux fonctions du site (clé de service).
create or replace function code_debiter(p_id uuid, p_montant numeric, p_inscription uuid)
returns numeric language sql security definer set search_path = public as $$
  update bons_cadeaux
     set solde = solde - p_montant,
         statut = case when solde - p_montant <= 0 then 'utilise' else statut end,
         utilise_le = now(),
         inscription_id = p_inscription
   where id = p_id and statut = 'paye' and p_montant > 0 and solde >= p_montant
     and (valable_jusqu is null or valable_jusqu >= current_date)
  returning solde;
$$;
revoke all on function code_debiter(uuid, numeric, uuid) from public, anon, authenticated;

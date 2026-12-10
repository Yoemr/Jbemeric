-- Une photo par circuit, affichée sur une date qui n'a pas sa propre photo
-- (fiche 2026-12-05-academie-formateur-et-journee, accord de Yoan du 9 décembre).
-- photo_credit : l'auteur et la licence, affichés en petit sous la photo quand
-- elle vient d'une banque libre (Wikimedia Commons). Vide pour une photo de JB.
alter table public.circuits add column if not exists photo text;
alter table public.circuits add column if not exists photo_credit text;

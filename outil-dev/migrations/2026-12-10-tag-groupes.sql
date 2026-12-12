-- Page Groupes (D-243) : le tag « groupes » pour la FAQ et les avis.
-- Même liste que window.JBE_VOCABULAIRE.PAGES (gestion-vocabulaire.js).
alter table faq  drop constraint faq_tags_connus;
alter table faq  add  constraint faq_tags_connus  check (tags <@ array['academie','coaching','evenements','groupes']::text[]);
alter table avis drop constraint avis_tags_connus;
alter table avis add  constraint avis_tags_connus check (tags <@ array['academie','coaching','evenements','groupes']::text[]);

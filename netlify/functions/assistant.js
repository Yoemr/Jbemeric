// assistant : la porte d'entrée de l'assistant ChatGPT de JB.
//
// Fiche docs/chantiers/2026-12-03-assistant-chatgpt.md. Décisions de Yoan du
// 3 décembre 2026 : l'assistant administre le site (textes, images, tableau
// de bord) mais jamais le code ; chaque action est appliquée tout de suite et
// suivie d'un compte rendu détaillé, écrit pour un homme de 65 ans ; tout ce
// qui touche à l'argent attend la confirmation de JB ; une demande que
// l'assistant ne sait pas satisfaire part par mail à Yoan.
//
// Sécurité :
//   - une clé secrète (ASSISTANT_CLE, variable secrète Netlify), recopiée par
//     Yoan dans la configuration du GPT. Sans elle, rien ne répond ;
//   - une liste fermée de tables et de colonnes (TABLES ci-dessous). Rien
//     d'autre n'est lisible ni modifiable, ni le code, ni les réglages ;
//   - jamais de suppression : on masque. Les lignes d'essai sont invisibles ;
//   - l'argent : la première demande renvoie une explication et un code ; rien
//     ne se fait sans le second appel portant ce code. C'est le serveur qui
//     l'exige, pas ChatGPT ;
//   - tout est inscrit au journal (journal_assistant), avec l'avant et
//     l'après, et s'annule par son numéro.
//
// Adresse : https://jbemeric.com/api/assistant/... (_redirects).

const crypto = require('crypto')
const B = require('./_boutique')
const PhotoCircuit = require('./_photo-circuit')
const E = require('./_emails')
const Msg = require('./_messages')
const Tch = require('./_taches')
const Tarifs = require('../../assets/js/tarifs-calcul.js')
const Av = require('./_avoirs')
const PLAN = require('./_plan-textes.json')

const SITE = 'https://jbemeric.com'
const STOCKAGE = 'https://fyaybxamuabawerqzuud.supabase.co/storage/v1/object/'

// ── Les tables du tableau de bord ───────────────────────────────────────────
// lire : colonnes rendues ; ecrire : colonnes modifiables ; creer : l'assistant
// peut ajouter une ligne ; argent : colonnes qui exigent la confirmation de JB ;
// masquer : la colonne qui retire une ligne du site sans l'effacer.
const TABLES = {
  dates: {
    table: 'events', titre: 'les dates de stage', une: 'la date', essai: true,
    lire: 'id,date_event,type,status,prix,nb_places,nb_inscrits,circuit_id,formule_id,visible_site,photo,resume,description',
    ecrire: ['date_event', 'type', 'status', 'prix', 'nb_places', 'circuit_id', 'formule_id', 'visible_site', 'photo', 'resume', 'description'],
    creer: true, argent: ['prix'], masquer: 'visible_site', tri: 'date_event.desc',
    page: SITE + '/academie.html#dates',
    nommer: l => 'la date du ' + jour(l.date_event) + (l.type ? ' (' + l.type + ')' : ''),
  },
  formules: {
    table: 'formules', titre: 'les formules', une: 'la formule',
    lire: 'id,cle,libelle,nature,unite,prix_conseille,places_defaut,actif,bon_cadeau,ordre,description',
    ecrire: ['libelle', 'nature', 'unite', 'prix_conseille', 'places_defaut', 'actif', 'bon_cadeau', 'ordre', 'description'],
    creer: true, argent: ['prix_conseille'], masquer: 'actif', tri: 'ordre.asc',
    page: SITE + '/academie.html',
    nommer: l => 'la formule « ' + (l.libelle || l.id) + ' »',
  },
  reservations: {
    table: 'inscriptions', titre: 'les réservations', une: 'la réservation', essai: true,
    lire: 'id,created_at,prenom,nom,age,email,telephone,statut,montant,code_montant,paye_le,bon_code,notes,events(date_event,type)',
    // prenom, nom, age, email : une réservation prise au téléphone se complète
    // ensuite (8 décembre 2026, les deux pilotes du 9 décembre à Trets).
    ecrire: ['statut', 'notes', 'telephone', 'prenom', 'nom', 'age', 'email'],
    completer: (v, avant) => {
      if (v.prenom != null || v.nom != null) v.user_name = [v.prenom != null ? v.prenom : avant.prenom, v.nom != null ? v.nom : avant.nom].filter(Boolean).join(' ')
      return v
    },
    // Une réservation prise hors du site (téléphone, sur place) se saisit par
    // l'assistant (8 décembre 2026, Brignoles le 22 décembre). Le montant payé
    // demande la confirmation de JB.
    creer: true, creerChamps: ['event_id', 'prenom', 'nom', 'age', 'email', 'telephone', 'montant', 'notes'],
    argent: ['statut', 'montant'], tri: 'created_at.desc',
    page: SITE + '/admin/gestion.html',
    nommer: l => 'la réservation de ' + [l.prenom, l.nom].filter(Boolean).join(' '),
  },
  bons: {
    table: 'bons_cadeaux', titre: 'les bons et avoirs', une: 'le code', essai: true,
    lire: 'id,code,nature,libelle,montant,solde,acheteur_nom,acheteur_email,beneficiaire,message,statut,cree_le,paye_le,valable_jusqu,utilise_le',
    ecrire: ['statut', 'valable_jusqu', 'beneficiaire', 'message'],
    creer: false, argent: ['statut', 'valable_jusqu', 'beneficiaire', 'message'], tri: 'cree_le.desc',
    page: SITE + '/admin/gestion.html',
    nommer: l => 'le bon cadeau ' + (l.code || l.id),
  },
  messages: {
    table: 'messages', titre: 'les messages du formulaire', une: 'le message',
    lire: 'id,created_at,prenom,nom,email,telephone,sujet,message,statut',
    ecrire: ['statut'], creer: false, argent: [], tri: 'created_at.desc',
    page: SITE + '/admin/gestion.html',
    nommer: l => 'le message de ' + [l.prenom, l.nom].filter(Boolean).join(' '),
  },
  veille: {
    table: 'veille_candidats', titre: 'la veille des événements', une: 'l\'événement repéré',
    lire: 'id,date_event,titre,statut,circuit_nom,organisateur,prix,lien,resume',
    ecrire: ['statut'], creer: false, argent: [], tri: 'date_event.asc',
    page: SITE + '/admin/gestion.html',
    nommer: l => 'l\'événement repéré « ' + (l.titre || l.id) + ' »',
  },
  faq: {
    table: 'faq', titre: 'la foire aux questions', une: 'la question',
    lire: 'id,question,reponse,tags,ordre,visible',
    ecrire: ['question', 'reponse', 'tags', 'ordre', 'visible'],
    creer: true, argent: [], masquer: 'visible', tri: 'ordre.asc',
    page: SITE + '/academie.html#faq',
    nommer: l => 'la question « ' + court(l.question, 60) + ' »',
  },
  avis: {
    table: 'avis', titre: 'les avis écrits à la main', une: 'l\'avis',
    lire: 'id,auteur,contexte,texte,note,tags,ordre,visible',
    ecrire: ['auteur', 'contexte', 'texte', 'note', 'tags', 'ordre', 'visible'],
    creer: true, argent: [], masquer: 'visible', tri: 'ordre.asc',
    page: SITE + '/academie.html#avis',
    nommer: l => 'l\'avis de ' + (l.auteur || l.id),
  },
  circuits: {
    table: 'circuits', titre: 'les circuits', une: 'le circuit',
    // Création permise depuis le 3 décembre 2026 : JB attendait le circuit du
    // Rove pour publier six dates (demande n° 2).
    // photo, photo_credit : la photo du circuit, posée d'office (photo-circuits.js), que JB peut remplacer.
    lire: 'id,nom,region,type,pays,photo,photo_credit', ecrire: ['nom', 'region', 'type', 'pays', 'photo', 'photo_credit'], creer: true, argent: [], tri: 'nom.asc',
    nommer: l => 'le circuit ' + l.nom,
  },
  // Les articles du Paddock (11 décembre 2026, demande de Yoan) : ChatGPT ne
  // sait pas ouvrir les pages d'article, dont le texte s'affiche par
  // programme. JB les relit ici, les corrige ou les cache. La liste ne
  // donne pas le texte (trop long) : lire_ligne le donne, article par article.
  articles: {
    table: 'docs', titre: 'les articles du Paddock', une: 'l\'article',
    base: 'type=eq.article&slug=not.is.null',
    lire: 'id,slug,title,category,visible,published_at,intro',
    lireUne: 'id,slug,title,category,visible,published_at,intro,content',
    ecrire: ['title', 'intro', 'content', 'visible'],
    creer: false, argent: [], masquer: 'visible', tri: 'published_at.desc.nullslast',
    page: SITE + '/paddock/articles.html',
    enrichir: l => Object.assign(l, { adresse: SITE + '/paddock/articles/' + l.slug }),
    nommer: l => 'l\'article « ' + court(l.title, 70) + ' »',
  },
  // Les modèles de dates (fiche 2026-12-05-tableau-de-bord-application) : une
  // date créée avec modele_id en reçoit une copie (voir creer).
  modeles: {
    table: 'modeles_dates', titre: 'les modèles de dates', une: 'le modèle',
    lire: 'id,nom,formule_id,circuit_id,prix,nb_places,status,visible_site,photo,resume,description,actif,ordre',
    ecrire: ['nom', 'formule_id', 'circuit_id', 'prix', 'nb_places', 'status', 'visible_site', 'photo', 'resume', 'description', 'actif', 'ordre'],
    creer: true, argent: ['prix'], masquer: 'actif', tri: 'ordre.asc',
    page: SITE + '/admin/gestion.html#modeles',
    nommer: l => 'le modèle « ' + (l.nom || l.id) + ' »',
  },
  // Le calcul du prix selon le nombre d'enfants (fiche 2026-12-04-reservation-
  // avoirs). Le même calcul que l'onglet Tarifs (assets/js/tarifs-calcul.js).
  // « valider » range le barème calculé dans bareme_valide : c'est de l'argent,
  // donc confirmé par JB comme un prix.
  tarifs: {
    table: 'tarifs_formules', titre: 'les tarifs calculés', une: 'le calcul de tarif',
    lire: 'id,formule_id,frais_fixes,frais_par_place,marge_journee,marge_par_place,plafond,places_max,bareme_actuel,bareme_valide,valide_le,formules(libelle)',
    ecrire: ['frais_fixes', 'frais_par_place', 'marge_journee', 'marge_par_place', 'plafond', 'places_max', 'valider'],
    creer: false, argent: ['frais_fixes', 'frais_par_place', 'marge_journee', 'marge_par_place', 'plafond', 'places_max', 'bareme_valide'],
    tri: 'formule_id.asc', page: SITE + '/admin/gestion.html#tarifs',
    nommer: l => 'les tarifs de « ' + (l.formules ? l.formules.libelle : l.formule_id) + ' »',
    enrichir: l => Object.assign(l, { bareme_propose: Tarifs.bareme(l) }),
    completer: (v, avant) => {
      const valider = v.valider === true || v.valider === 'true'
      delete v.valider
      if (valider) {
        const r = Object.assign({}, avant, v)
        v.bareme_valide = Tarifs.baremeObjet(r)
        v.valide_le = new Date().toISOString()
      }
      if (Object.keys(v).length) v.maj_le = new Date().toISOString()
      return v
    },
  },
}

// Le nom en clair d'une colonne, pour le compte rendu de JB.
const CHAMP = {
  nom: 'le nom', region: 'la région', pays: 'le pays',
  frais_fixes: 'les frais fixes de la journée', frais_par_place: 'les frais par enfant', marge_journee: 'la marge par journée',
  marge_par_place: 'la marge par enfant', plafond: 'le prix maximum pour un enfant seul', places_max: 'le nombre maximum d\'enfants',
  bareme_valide: 'le barème validé', valide_le: 'la date de validation', maj_le: 'la dernière modification',
  date_event: 'la date', type: 'le nom affiché', status: 'le statut', prix: 'le prix par personne',
  nb_places: 'le nombre de places', circuit_id: 'le circuit', formule_id: 'la formule',
  visible_site: 'l\'affichage sur le site', photo: 'la photo', resume: 'le résumé', description: 'la description',
  libelle: 'le nom', nature: 'pour qui', unite: 'le prix est pour', prix_conseille: 'le prix', places_defaut: 'le nombre de places habituel',
  actif: 'l\'activation', bon_cadeau: 'la vente en bon cadeau', ordre: 'la position', statut: 'le statut',
  notes: 'les notes', montant: 'le montant payé', event_id: 'le stage', telephone: 'le téléphone', prenom: 'le prénom', age: 'l\'âge', email: 'l\'adresse mail', user_name: 'le nom complet', valable_jusqu: 'la date limite', beneficiaire: 'le bénéficiaire',
  message: 'le message', question: 'la question', reponse: 'la réponse', tags: 'les pages où elle apparaît',
  title: 'le titre', intro: 'le résumé', content: 'le texte de l\'article',
  visible: 'l\'affichage sur le site', auteur: 'l\'auteur', contexte: 'le contexte', texte: 'le texte', note: 'la note',
}

// ── Petits outils ───────────────────────────────────────────────────────────
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
function jour(iso) {
  if (!iso) return '?'
  const d = new Date(String(iso).slice(0, 10) + 'T12:00:00')
  return JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()] + ' ' + d.getFullYear()
}
function court(t, n) { t = String(t == null ? '' : t).replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1) + '…' : t }
function enClair(v) {
  if (v === true) return 'oui'
  if (v === false) return 'non'
  if (v == null || v === '') return '(vide)'
  if (Array.isArray(v)) return v.join(', ') || '(vide)'
  return String(v)
}
// Une valeur dans le compte rendu : les prix avec leur €.
const EN_CLAIR = { journee: 'la journée', 'demi-journee': 'la demi-journée', session: 'la session', forfait: 'le forfait', place: 'la place',
  karting: 'karting à la personne', groupe: 'karting en groupe', Open: 'ouvert aux réservations', confirmee: 'confirmée', payee: 'payée', annulee: 'annulée', Full: 'complet', Potential: 'en préparation', Draft: 'brouillon' }
function val(k, v) {
  if ((k === 'unite' || k === 'nature' || k === 'status' || k === 'statut') && EN_CLAIR[v]) return EN_CLAIR[v]
  // Un barème { "1": 290, "2": 232 } se lit « 1 enfant 290 €, 2 enfants 232 € ».
  if (v && typeof v === 'object' && !Array.isArray(v)) {
    return Object.keys(v).map(n => n + (n === '1' ? ' enfant ' : ' enfants ') + v[n] + ' €').join(', ')
  }
  // Un texte long (un article) : le début seulement, le journal garde tout.
  if (typeof v === 'string' && v.length > 400) return court(v.replace(/<[^>]+>/g, ' '), 400)
  if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:/.test(v)) {
    return new Date(v).toLocaleString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' })
  }
  return enClair(v) + (/prix|montant|frais|marge|plafond/.test(k) && v != null && v !== '' ? ' €' : '')
}
function rep(statut, corps) { return B.reponse(statut, corps) }

function egal(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b))
  return x.length === y.length && crypto.timingSafeEqual(x, y)
}

// ── La confirmation pour l'argent ───────────────────────────────────────────
// Le code scelle la demande exacte (quoi, où, quelles valeurs) et vaut 30 min.
function sceau(demande, expire) {
  return crypto.createHmac('sha256', process.env.ASSISTANT_CLE).update(expire + '|' + JSON.stringify(demande)).digest('hex').slice(0, 10).toUpperCase()
}
function codeConfirmation(demande) {
  const expire = Math.floor(Date.now() / 1000) + 1800
  return expire.toString(36).toUpperCase() + '-' + sceau(demande, expire)
}
function codeValable(code, demande) {
  const m = /^([0-9A-Z]+)-([0-9A-F]{10})$/.exec(String(code || '').toUpperCase())
  if (!m) return false
  const expire = parseInt(m[1], 36)
  if (!(expire > Date.now() / 1000)) return false
  return egal(m[2], sceau(demande, expire))
}

// ── Le journal ──────────────────────────────────────────────────────────────
async function noter(entree) {
  const l = (await B.sb('journal_assistant', { methode: 'POST', corps: entree }))[0]
  return l.numero
}
function finRapport(numero, page) {
  return (page ? '\nOù le voir : ' + page : '') +
    '\nCette modification porte le numéro ' + numero + '. Pour revenir en arrière, il suffit de me dire : « annule la modification n° ' + numero + ' ».'
}

// ── Les pages et leurs textes ───────────────────────────────────────────────
function pageDe(cle) { return PLAN.pages.find(p => cle.indexOf(p.page + '__') === 0) }
function elementDe(cle) {
  const p = pageDe(cle)
  if (!p) return null
  return p.textes.find(t => t.cle === cle) || p.images.find(i => i.cle === cle) || null
}
function nomPage(p) {
  const n = { index: 'la page d\'accueil', academie: 'la page Académie', contact: 'la page Contact',
    'mentions-legales': 'la page Mentions légales', confidentialite: 'la page Confidentialité', palmares: 'la page Palmarès' }
  return n[p.page] || 'la page ' + p.page
}
// Pour un titre, la « partie » relevée est celle d'avant : le titre ouvre la
// suivante (constat du 3 décembre, « Hébergement » annoncé dans « Éditeur du site »).
function endroit(el) {
  if (/titre/.test(el.nature)) return el.nature + (el.section ? ', juste après la partie « ' + court(el.section, 70) + ' »' : ', en haut de la page')
  return el.nature + (el.section ? ', dans la partie « ' + court(el.section, 70) + ' »' : ', en haut de la page')
}
async function contenusDe(prefixe) {
  const l = await B.sb('site_content?id=like.' + encodeURIComponent(prefixe + '__*') + '&select=id,content,media_type,alt_text')
  const m = {}
  for (const r of l || []) m[r.id] = r
  return m
}

async function listerPages() {
  return rep(200, {
    pages: PLAN.pages.map(p => ({ page: p.page, nom: nomPage(p), adresse: p.adresse, textes: p.textes.length, images: p.images.length })),
    note: 'Pour voir les textes d\'une page : /pages/{page}, avec ?recherche=mot pour filtrer.',
  })
}

async function lirePage(nom, q) {
  const p = PLAN.pages.find(x => x.page === nom)
  if (!p) return rep(404, { erreur: 'Page inconnue. Pages possibles : ' + PLAN.pages.map(x => x.page).join(', ') })
  const db = await contenusDe(p.page)
  const recherche = (q.recherche || '').toLowerCase()
  const textes = p.textes.map(t => ({ cle: t.cle, endroit: endroit(t), texte: (db[t.cle] && db[t.cle].content) || t.texte }))
    .filter(t => !recherche || (t.texte + ' ' + t.endroit).toLowerCase().indexOf(recherche) !== -1)
  const images = p.images.map(i => ({ cle: i.cle, endroit: endroit(i), adresse: (db[i.cle] && db[i.cle].content) || i.adresse, description: (db[i.cle] && db[i.cle].alt_text) || i.description }))
    .filter(i => !recherche || (i.endroit + ' ' + i.description).toLowerCase().indexOf(recherche) !== -1)
  const max = 150
  return rep(200, {
    page: p.page, nom: nomPage(p), adresse: p.adresse,
    textes: textes.slice(0, max), images: images.slice(0, 60),
    tronque: textes.length > max ? 'Seuls les ' + max + ' premiers textes sur ' + textes.length + ' : précisez ?recherche=.' : undefined,
  })
}

async function modifierTexte(corps) {
  const cle = String(corps.cle || '')
  const el = elementDe(cle)
  const p = pageDe(cle)
  if (!el || !p || el.nature === 'image' || el.nature === 'vidéo') return rep(404, { erreur: 'Ce texte n\'existe pas. Lisez d\'abord la page avec /pages/{page} pour trouver la bonne référence (cle).' })
  // Les grands titres qui portent les mots cherchés sur Google sont
  // verrouillés (data-jbe-verrou, 11 décembre 2026, demande de Yoan).
  if (el.verrou) return rep(403, { erreur: 'Ce texte sert au référencement Google (les mots que les gens tapent pour trouver JB). Il ne se modifie pas d\'ici : demandez à Yoan.' })
  const texte = B.texte(corps.texte, 5000)
  if (!texte) return rep(400, { erreur: 'Le nouveau texte est vide. Pour retirer un texte, demandez à Yoan.' })
  const db = await contenusDe(p.page)
  const avant = (db[cle] && db[cle].content) || el.texte
  await B.sb('site_content?on_conflict=id', { methode: 'POST', corps: { id: cle, content: texte, updated_at: new Date().toISOString() }, entetes: { Prefer: 'resolution=merge-duplicates,return=representation' } })
  const cr = 'J\'ai modifié un texte sur ' + nomPage(p) + '.\n' +
    'Adresse de la page : ' + p.adresse + '\n' +
    'Endroit : ' + endroit(el) + '.\n' +
    'Avant : « ' + avant + ' »\n' +
    'Maintenant : « ' + texte + ' »'
  const numero = await noter({ action: 'texte', table_cible: 'site_content', cle, avant: db[cle] ? { content: db[cle].content } : null, apres: { content: texte }, page: p.adresse, compte_rendu: cr })
  return rep(200, { ok: true, numero, compte_rendu: cr + finRapport(numero, p.adresse) })
}

// ── Les photos ──────────────────────────────────────────────────────────────
// ChatGPT transmet une image jointe à la conversation par openaiFileIdRefs
// (un lien de téléchargement temporaire). Elle part dans le stockage « media ».
async function deposer(corps) {
  const ref = (corps.openaiFileIdRefs || [])[0]
  const lien = typeof ref === 'string' ? ref : ref && (ref.download_link || ref.url)
  const source = lien || corps.adresse_image
  if (!source || !/^https:\/\//.test(source)) return null
  const r = await fetch(source)
  if (!r.ok) throw new Error('Image injoignable (' + r.status + ')')
  const type = (ref && ref.mime_type) || r.headers.get('content-type') || 'image/jpeg'
  if (!/^image\//.test(type)) throw new Error('Ce fichier n\'est pas une image.')
  const octets = Buffer.from(await r.arrayBuffer())
  if (octets.length > 12 * 1024 * 1024) throw new Error('Image trop lourde (12 Mo au plus).')
  const nom = ((ref && ref.name) || 'photo.jpg').replace(/[^a-zA-Z0-9.\-_]/g, '-')
  const chemin = 'uploads/' + Date.now() + '-' + nom
  const cle = B.config().sbCle
  const d = await fetch(STOCKAGE + 'media/' + chemin, { method: 'POST', headers: { apikey: cle, Authorization: 'Bearer ' + cle, 'Content-Type': type }, body: octets })
  if (!d.ok) throw new Error('Stockage : ' + d.status + ' ' + (await d.text()).slice(0, 120))
  return STOCKAGE + 'public/media/' + chemin
}

async function photo(corps) {
  const adresse = await deposer(corps)
  if (!adresse) return rep(400, { erreur: 'Aucune image reçue. Joignez la photo à la conversation.' })
  return rep(200, { ok: true, adresse, note: 'Photo déposée. Utilisez cette adresse pour une image de page (/images) ou la photo d\'une date (champ photo).' })
}

async function remplacerImage(corps) {
  const cle = String(corps.cle || '')
  const el = elementDe(cle)
  const p = pageDe(cle)
  if (!el || !p || !(el.nature === 'image' || el.nature === 'vidéo')) return rep(404, { erreur: 'Cette image n\'existe pas. Lisez d\'abord la page avec /pages/{page}.' })
  const adresse = await deposer(corps)
  if (!adresse) return rep(400, { erreur: 'Aucune image reçue. Joignez la photo à la conversation.' })
  const db = await contenusDe(p.page)
  const avant = db[cle] || null
  const description = B.texte(corps.description, 200) || (avant && avant.alt_text) || el.description || ''
  await B.sb('site_content?on_conflict=id', { methode: 'POST', corps: { id: cle, content: adresse, media_type: 'image', alt_text: description, updated_at: new Date().toISOString() }, entetes: { Prefer: 'resolution=merge-duplicates,return=representation' } })
  const cr = 'J\'ai remplacé une image sur ' + nomPage(p) + '.\n' +
    'Adresse de la page : ' + p.adresse + '\n' +
    'Endroit : ' + endroit(el) + '.\n' +
    'Ancienne image : ' + ((avant && avant.content) || el.adresse) + '\n' +
    'Nouvelle image : ' + adresse
  const numero = await noter({ action: 'image', table_cible: 'site_content', cle, avant: avant ? { content: avant.content, media_type: avant.media_type, alt_text: avant.alt_text } : null, apres: { content: adresse, media_type: 'image', alt_text: description }, page: p.adresse, compte_rendu: cr })
  return rep(200, { ok: true, numero, compte_rendu: cr + finRapport(numero, p.adresse) })
}

// ── Le tableau de bord ──────────────────────────────────────────────────────
// Les tables qui ont une colonne « essai » : le site réel ne voit que le réel,
// le site d'essai que l'essai (fiche 2026-12-03-reservation-essai-et-reel).
function def(nom) {
  const d = TABLES[nom]
  if (!d) return null
  // base : ce que la table montre toujours (les articles parmi les documents).
  const filtre = [d.essai ? 'essai=eq.' + B.config().essai : '', d.base || ''].filter(Boolean).join('&')
  return Object.assign({}, d, { filtre })
}
function nettoyer(d, valeurs) {
  const v = {}
  for (const k of Object.keys(valeurs || {})) if (d.ecrire.indexOf(k) !== -1) v[k] = valeurs[k]
  return v
}

async function lister(nom, q) {
  const d = def(nom)
  if (!d) return rep(404, { erreur: 'Table inconnue. Tables possibles : ' + Object.keys(TABLES).join(', ') })
  let chemin = d.table + '?select=' + d.lire + '&order=' + d.tri + '&limit=' + Math.min(parseInt(q.limite, 10) || 50, 200)
  if (d.filtre) chemin += '&' + d.filtre
  if (q.a_venir && d.table === 'events') chemin += '&date_event=gte.' + new Date().toISOString().slice(0, 10)
  if (q.statut) chemin += '&' + (d.table === 'events' ? 'status' : 'statut') + '=eq.' + encodeURIComponent(q.statut)
  let lignes = await B.sb(chemin)
  if (d.enrichir) lignes = (lignes || []).map(d.enrichir)
  return rep(200, { table: nom, titre: d.titre, lignes })
}

async function lireLigne(d, id) {
  return (await B.sb(d.table + '?id=eq.' + encodeURIComponent(id) + (d.filtre ? '&' + d.filtre : '') + '&select=' + (d.lireUne || d.lire).replace(/,events\([^)]*\)/, '')))[0] || null
}

// Une ligne en entier, avec ce que la liste ne donne pas (le texte d'un article).
async function lireUneLigne(nom, id) {
  const d = def(nom)
  if (!d) return rep(404, { erreur: 'Table inconnue. Tables possibles : ' + Object.keys(TABLES).join(', ') })
  let l = await lireLigne(d, id)
  if (!l) return rep(404, { erreur: 'Ligne introuvable.' })
  if (d.enrichir) l = d.enrichir(l)
  return rep(200, { table: nom, titre: d.titre, ligne: l })
}

// La date créée suit la formule, comme dans le tableau de bord.
async function completerDate(v) {
  if (!v.formule_id) return v
  const f = (await B.sb('formules?id=eq.' + Number(v.formule_id) + '&select=libelle,prix_conseille,places_defaut'))[0]
  if (f) {
    if (!v.type) v.type = f.libelle
    if (v.prix == null) v.prix = f.prix_conseille
    if (v.nb_places == null) v.nb_places = f.places_defaut
  }
  if (!v.status) v.status = 'Open'
  if (v.visible_site == null) v.visible_site = true
  return v
}

function demandeArgent(op, nom, id, v, explication) {
  const demande = { op, nom, id: id || null, v }
  return rep(200, {
    a_confirmer: true,
    explication,
    code_confirmation: codeConfirmation(demande),
    consigne: 'Rien n\'est fait. Expliquez ceci à JB avec des mots simples et demandez-lui de répondre oui. S\'il dit oui, refaites exactement le même appel en ajoutant code_confirmation. Le code vaut 30 minutes.',
  })
}

async function creer(nom, corps, interne) {
  const d = def(nom)
  if (!d || !d.creer) return rep(403, { erreur: 'L\'assistant ne peut pas créer de ligne dans ' + (d ? d.titre : 'cette table') + '. Utilisez /demandes pour le signaler à Yoan.' })
  let v = nettoyer(d.creerChamps ? Object.assign({}, d, { ecrire: d.creerChamps }) : d, corps.valeurs)
  if (d.table === 'inscriptions') {
    if (!v.event_id) return rep(400, { erreur: 'Il faut le stage (event_id, l\'identifiant de la date).' })
    const ev = (await B.sb('events?id=eq.' + encodeURIComponent(v.event_id) + '&' + essaiFiltre() + '&select=id'))[0]
    if (!ev) return rep(404, { erreur: 'Stage introuvable.' })
    if (!v.prenom && !v.nom) return rep(400, { erreur: 'Il faut au moins le prénom ou le nom du pilote.' })
    if (!(Number(v.montant) >= 0)) return rep(400, { erreur: 'Il faut le montant payé (0 si rien encore).' })
    v.montant = Number(v.montant)
    v.statut = 'confirmee'
    v.user_name = [v.prenom, v.nom].filter(Boolean).join(' ')
    if (!v.email) v.email = 'jbemeric@jbemeric.com'   // adresse provisoire, à compléter
  }
  if (d.table === 'events') {
    if (!v.date_event) return rep(400, { erreur: 'Il faut une date (date_event, au format AAAA-MM-JJ).' })
    // Une date peut partir d'un modèle (modele_id), comme « Nouvelle date »
    // dans le tableau de bord : ce que JB ne précise pas vient du modèle.
    const mid = corps.valeurs && corps.valeurs.modele_id
    if (mid) {
      const m = (await B.sb('modeles_dates?id=eq.' + encodeURIComponent(mid) + '&select=*'))[0]
      if (!m) return rep(404, { erreur: 'Modèle introuvable. Les modèles se lisent avec la table modeles.' })
      for (const k of ['formule_id', 'circuit_id', 'prix', 'nb_places', 'status', 'visible_site', 'photo', 'resume', 'description']) {
        if (v[k] == null && m[k] != null) v[k] = m[k]
      }
    }
    v = await completerDate(v)
  }
  // Une formule : comme dans le tableau de bord, karting par défaut, à la
  // journée par défaut, et sa clé technique tirée du nom (demande de JB du
  // 3 décembre : une formule à la demi-journée).
  if (d.table === 'formules') {
    if (!v.libelle) return rep(400, { erreur: 'Il faut un nom de formule (libelle).' })
    if (['karting', 'groupe'].indexOf(v.nature) === -1) v.nature = 'karting'
    if (['journee', 'demi-journee', 'session', 'forfait', 'place'].indexOf(v.unite) === -1) v.unite = 'journee'
    if (v.actif == null) v.actif = true
    if (v.ordre == null) v.ordre = 200
  }
  const touche = d.argent.filter(k => v[k] != null)
  if (touche.length && !interne && !codeValable(corps.code_confirmation, { op: 'creer', nom, id: null, v })) {
    return demandeArgent('creer', nom, null, v, 'Je vais créer ' + d.une + ' avec ' + touche.map(k => CHAMP[k] + ' = ' + val(k, v[k])).join(', ') +
      (d.table === 'inscriptions' ? '. C\'est ce que la famille a payé, noté sur sa réservation.' : '. Ce prix sera celui que paieront les clients en ligne.'))
  }
  let ecrit = d.essai ? Object.assign({ essai: B.config().essai }, v) : v
  if (d.table === 'formules') {
    const cle = String(v.libelle).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60)
    ecrit = Object.assign({ cle: cle + '-' + Date.now().toString(36) }, v)
  }
  const l = (await B.sb(d.table, { methode: 'POST', corps: ecrit }))[0]
  // Un nouveau circuit reçoit tout de suite une photo libre de droits, si JB n'en a pas donné.
  if (d.table === 'circuits' && !l.photo) { try { await PhotoCircuit.completer(B.sb, l.id) } catch (e) { /* le passage de la nuit réessaiera */ } }
  const cr = 'J\'ai créé ' + d.nommer(l) + ' dans ' + d.titre + '.\n' +
    Object.keys(v).map(k => '• ' + (CHAMP[k] || k) + ' : ' + val(k, v[k])).join('\n')
  const numero = await noter({ action: 'creer', table_cible: d.table, cle: String(l.id), avant: null, apres: v, page: d.page || null, compte_rendu: cr })
  return rep(200, { ok: true, numero, id: l.id, compte_rendu: cr + finRapport(numero, d.page) })
}

async function modifier(nom, id, corps, interne) {
  const d = def(nom)
  if (!d || !d.ecrire.length) return rep(403, { erreur: 'L\'assistant ne peut rien modifier dans ' + (d ? d.titre : 'cette table') + '.' })
  const avant = await lireLigne(d, id)
  if (!avant) return rep(404, { erreur: 'Ligne introuvable.' })
  let v = nettoyer(d, corps.valeurs)
  if (d.completer) v = d.completer(v, avant)
  const changes = Object.keys(v).filter(k => k !== 'maj_le' && JSON.stringify(v[k]) !== JSON.stringify(avant[k]))
  if (!changes.length) return rep(200, { ok: true, compte_rendu: 'Rien à changer : ' + d.nommer(avant) + ' a déjà ces valeurs.' })
  // Une réservation : seul le changement de statut d'une réservation payée
  // touche à l'argent (l'annuler veut dire rembourser).
  let touche = changes.filter(k => d.argent.indexOf(k) !== -1)
  if (nom === 'reservations' && !/payee|confirmee/.test(avant.statut || '')) touche = []
  const finale = {}
  for (const k of changes) finale[k] = v[k]
  if (v.maj_le) finale.maj_le = v.maj_le
  // Le code de confirmation porte sur ce que JB décide, pas sur les heures
  // que le site ajoute : sinon il changerait entre la demande et le oui.
  const scelle = {}
  for (const k of Object.keys(finale)) if (k !== 'maj_le' && k !== 'valide_le') scelle[k] = finale[k]
  if (touche.length && !interne && !codeValable(corps.code_confirmation, { op: 'modifier', nom, id: String(id), v: scelle })) {
    const lignes = touche.map(k => CHAMP[k] + ' passerait de « ' + val(k, avant[k]) + ' » à « ' + val(k, finale[k]) + ' »')
    const plus = nom === 'reservations' ? ' Attention : cette personne a déjà payé. Annuler ici ne la rembourse pas : le remboursement se fait dans PayPal.' : ''
    return demandeArgent('modifier', nom, String(id), scelle, 'Pour ' + d.nommer(avant) + ', ' + lignes.join(' ; ') + '.' + plus)
  }
  await B.sb(d.table + '?id=eq.' + encodeURIComponent(id) + (d.filtre ? '&' + d.filtre : ''), { methode: 'PATCH', corps: finale })
  const cr = 'J\'ai modifié ' + d.nommer(avant) + ' (' + d.titre + ').\n' +
    changes.map(k => '• ' + (CHAMP[k] || k) + ' : avant « ' + val(k, avant[k]) + ' », maintenant « ' + val(k, finale[k]) + ' »').join('\n')
  const ancien = {}
  for (const k of changes) ancien[k] = avant[k]
  const numero = await noter({ action: 'modifier', table_cible: d.table, cle: String(id), avant: ancien, apres: finale, page: d.page || null, compte_rendu: cr })
  return rep(200, { ok: true, numero, compte_rendu: cr + finRapport(numero, d.page) })
}

// ── Le journal : lire et annuler ────────────────────────────────────────────
async function journal(q) {
  let chemin = 'journal_assistant?select=numero,quand,action,compte_rendu,annule_par&order=numero.desc&limit=' + Math.min(parseInt(q.limite, 10) || 30, 100)
  if (q.depuis) chemin += '&quand=gte.' + encodeURIComponent(q.depuis)
  return rep(200, { modifications: await B.sb(chemin) })
}

async function annuler(numero) {
  const e = (await B.sb('journal_assistant?numero=eq.' + Number(numero) + '&select=*'))[0]
  if (!e) return rep(404, { erreur: 'Aucune modification n° ' + numero + '.' })
  if (e.annule_par) return rep(409, { erreur: 'La modification n° ' + numero + ' a déjà été annulée (n° ' + e.annule_par + ').' })
  if (e.action === 'annulation') return rep(409, { erreur: 'On n\'annule pas une annulation : refaites la modification.' })
  // Une clôture a envoyé des mails : elle ne se défait pas. Un code créé à la
  // main s'annule s'il n'a pas encore servi.
  if (e.action === 'cloture') return rep(409, { erreur: 'Une clôture de stage ne se défait pas : les avoirs sont partis par mail. Demandez à Yoan.' })
  let cr
  if (e.action === 'code') {
    const bon = (await B.sb('bons_cadeaux?id=eq.' + encodeURIComponent(e.cle) + '&select=montant,solde,statut'))[0]
    const intact = bon && bon.statut === 'paye' && Number(bon.solde) === Number(bon.montant)
    const fait = intact ? await B.sb('bons_cadeaux?id=eq.' + encodeURIComponent(e.cle) + '&statut=eq.paye&solde=eq.' + bon.solde, { methode: 'PATCH', corps: { statut: 'annule' } }) : null
    if (!fait || !fait.length) return rep(409, { erreur: 'Ce code a déjà servi : il ne peut plus être annulé. Demandez à Yoan.' })
    const n = await noter({ action: 'annulation', table_cible: e.table_cible, cle: e.cle, avant: e.apres, apres: { statut: 'annule' }, page: null, compte_rendu: 'Code ' + (e.apres || {}).code + ' annulé.' })
    await B.sb('journal_assistant?numero=eq.' + e.numero, { methode: 'PATCH', corps: { annule_par: n } })
    return rep(200, { ok: true, numero: n, compte_rendu: 'J\'ai annulé le code ' + (e.apres || {}).code + ' : il ne peut plus servir.' })
  }
  if (e.table_cible === 'site_content') {
    if (e.avant) {
      await B.sb('site_content?id=eq.' + encodeURIComponent(e.cle), { methode: 'PATCH', corps: Object.assign({ updated_at: new Date().toISOString() }, e.avant) })
    } else {
      // Avant la modification, la page montrait son texte d'origine : on retire
      // la valeur ajoutée, la page le retrouve.
      await B.sb('site_content?id=eq.' + encodeURIComponent(e.cle), { methode: 'DELETE' })
    }
    cr = 'J\'ai annulé la modification n° ' + e.numero + ' : ' + (e.action === 'image' ? 'l\'image' : 'le texte') + ' est revenu comme avant.\nAdresse de la page : ' + e.page
  } else {
    const d = Object.keys(TABLES).map(def).find(t => t.table === e.table_cible)
    if (e.action === 'creer') {
      if (!d || !d.masquer) return rep(409, { erreur: 'Cette création ne peut pas être retirée par l\'assistant. Demandez à Yoan.' })
      await B.sb(d.table + '?id=eq.' + encodeURIComponent(e.cle), { methode: 'PATCH', corps: { [d.masquer]: false } })
      cr = 'J\'ai annulé la modification n° ' + e.numero + ' : ce que j\'avais créé est retiré du site (masqué, pas effacé).'
    } else {
      await B.sb(e.table_cible + '?id=eq.' + encodeURIComponent(e.cle), { methode: 'PATCH', corps: e.avant })
      cr = 'J\'ai annulé la modification n° ' + e.numero + ' : les valeurs d\'avant sont remises.\n' +
        Object.keys(e.avant || {}).map(k => '• ' + (CHAMP[k] || k) + ' : de nouveau « ' + val(k, e.avant[k]) + ' »').join('\n')
    }
  }
  const n = await noter({ action: 'annulation', table_cible: e.table_cible, cle: e.cle, avant: e.apres, apres: e.avant, page: e.page, compte_rendu: cr })
  await B.sb('journal_assistant?numero=eq.' + e.numero, { methode: 'PATCH', corps: { annule_par: n } })
  return rep(200, { ok: true, numero: n, compte_rendu: cr + (e.page ? '\nOù le voir : ' + e.page : '') })
}

// ── Les écrans dans ChatGPT (fiche 2026-12-06-chatgpt-ecrans) ───────────────
// Les écrans du tableau de bord, dessinés dans la conversation de JB par la
// ressource ui://widget/jbemeric.html (mcp.js). Ici : les données de chaque
// écran, et les gestes de ses boutons.
//
// Un geste fait sur l'écran est un clic de JB, après avoir vu ce qui change :
// il vaut confirmation, comme un clic dans le tableau de bord. Pour que le
// modèle ne puisse pas s'en servir à sa place, un geste exige le jeton d'écran,
// que mcp.js glisse dans la partie de la réponse que seul l'écran lit
// (_meta). Chaque geste est inscrit au journal : il s'annule.
function jetonEcran() {
  const expire = Math.floor(Date.now() / 1000) + 12 * 3600
  return expire.toString(36).toUpperCase() + '-' + sceau({ op: 'ecran' }, expire)
}
function jetonValable(j) { return codeValable(j, { op: 'ecran' }) }
function adresseSite() {
  try { return require('./_contexte.json').adresse || SITE } catch (e) { return SITE }
}
function isoJour(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') }
function aujourdhui() { return new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' }) }
async function circuits() {
  const l = await B.sb('circuits?select=id,nom') || []
  const c = {}
  l.forEach(x => { c[x.id] = String(x.nom || '').replace(/^Circuit (de |du |d')?/, '') })
  return c
}
const filtreDates = () => 'formule_id=not.is.null&' + essaiFiltre()
function stageCourt(e, c) {
  return { id: e.id, jour: e.date_event, lieu: c[e.circuit_id] || '', type: e.type || '', prix: e.prix == null ? null : Number(e.prix),
    places: e.nb_places, inscrits: e.nb_inscrits || 0, complet: e.status === 'Full' || (e.nb_places > 0 && (e.nb_inscrits || 0) >= e.nb_places),
    sur_site: e.visible_site !== false, status: e.status }
}

async function ecranDonnees(ecran, q) {
  const lien = adresseSite() + '/admin/gestion.html#'
  const c = await circuits()
  const auj = aujourdhui()
  if (ecran === 'accueil') {
    const semaine = new Date(Date.now() - 7 * 864e5).toISOString()
    const [msgs, resas, stages, taches, clotures] = await Promise.all([
      B.sb('messages?statut=eq.nouveau&select=id,prenom,nom,created_at&order=created_at.desc&limit=5'),
      B.sb('inscriptions?' + essaiFiltre() + '&statut=in.(payee,confirmee)&created_at=gte.' + semaine + '&select=prenom,nom,event_id,events(date_event)&order=created_at.desc&limit=5'),
      B.sb('events?' + filtreDates() + '&date_event=gte.' + auj + '&select=id,date_event,type,prix,nb_places,nb_inscrits,circuit_id,visible_site,status&order=date_event.asc&limit=4'),
      B.sb('taches_jb?' + essaiFiltre() + '&statut=in.(a_faire,reportee,acceptee)&select=id,titre,duree&order=cree_le.asc'),
      // Les stages passés à clôturer (Yoan, 11 décembre 2026) : JB le fait lui-même.
      B.config().essai ? [] : Av.aCloturer().catch(() => []),
    ])
    return { ecran, lien: lien + 'aujourdhui',
      a_cloturer: (clotures || []).map(x => ({ id: x.id, jour: x.date_event, type: x.type, enfants: x.n })),
      messages: (msgs || []).map(m => ({ id: m.id, nom: (m.prenom + ' ' + m.nom).trim(), quand: m.created_at })),
      reservations: (resas || []).map(r => ({ nom: (r.prenom + ' ' + r.nom).trim(), stage: r.event_id, jour: r.events ? r.events.date_event : null })),
      stages: (stages || []).map(e => stageCourt(e, c)),
      taches: (taches || []).map(t => ({ id: t.id, titre: t.titre, duree: t.duree })) }
  }
  if (ecran === 'agenda') {
    const mois = /^\d{4}-\d{2}$/.test(q.mois || '') ? q.mois : auj.slice(0, 7)
    const [a, m] = mois.split('-').map(Number)
    const fin = isoJour(new Date(a, m, 0))
    const [stages, modeles] = await Promise.all([
      B.sb('events?' + filtreDates() + '&date_event=gte.' + mois + '-01&date_event=lte.' + fin + '&select=id,date_event,type,prix,nb_places,nb_inscrits,circuit_id,visible_site,status&order=date_event.asc'),
      B.sb('modeles_dates?actif=eq.true&select=id,nom,prix,nb_places&order=ordre.asc'),
    ])
    return { ecran, mois, aujourdhui: auj, lien: lien + 'calendrier', stages: (stages || []).map(e => stageCourt(e, c)),
      modeles: (modeles || []).map(x => ({ id: x.id, nom: x.nom, prix: x.prix == null ? null : Number(x.prix), places: x.nb_places })) }
  }
  if (ecran === 'stage') {
    const e = (await B.sb('events?id=eq.' + encodeURIComponent(q.stage || '') + '&' + filtreDates() + '&select=id,date_event,type,prix,nb_places,nb_inscrits,circuit_id,visible_site,status'))[0]
    if (!e) return null
    const ins = await B.sb('inscriptions?event_id=eq.' + encodeURIComponent(e.id) + '&statut=neq.annulee&select=prenom,nom,age,statut,montant&order=created_at.asc') || []
    const payes = ins.filter(i => i.statut === 'payee' || i.statut === 'confirmee')
    return Object.assign({ ecran, lien: lien + 'calendrier/' + e.date_event }, stageCourt(e, c), {
      encaisse: payes.reduce((t, i) => t + Number(i.montant || 0), 0),
      familles: payes.length,
      enfants: ins.map(i => ({ nom: (i.prenom + ' ' + i.nom).trim(), age: i.age, statut: i.statut })) })
  }
  if (ecran === 'messages') {
    const l = await B.sb('messages?statut=in.(nouveau,lu)&select=id,prenom,nom,created_at,message,statut&order=created_at.desc&limit=10') || []
    return { ecran, lien: lien + 'messages', messages: l.map(m => ({ id: m.id, nom: (m.prenom + ' ' + m.nom).trim(), quand: m.created_at, extrait: court(m.message, 180), nouveau: m.statut === 'nouveau' })) }
  }
  return undefined
}

async function ecranLire(ecran, q) {
  const d = await ecranDonnees(ecran, q)
  if (d === undefined) return rep(404, { erreur: 'Écran inconnu. Écrans : accueil, agenda, stage, messages.' })
  if (d === null) return rep(404, { erreur: 'Stage introuvable.' })
  return rep(200, d)
}

async function ecranGeste(corps) {
  if (!jetonValable(corps.jeton)) return rep(403, { erreur: 'Ce geste se fait avec les boutons de l\'écran.' })
  const g = corps.geste
  if (g === 'annuler') return await annulerGeste(corps.numero)
  if (g === 'creer') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(corps.jour || '') || !corps.modele) return rep(400, { erreur: 'Il faut un jour et un modèle.' })
    const deja = await B.sb('events?' + filtreDates() + '&date_event=eq.' + corps.jour + '&select=id')
    if (deja && deja.length) return rep(409, { erreur: 'Il y a déjà un stage le ' + jour(corps.jour) + '.' })
    return await creer('dates', { valeurs: { date_event: corps.jour, modele_id: corps.modele } }, true)
  }
  const d = def('dates')
  const e = await lireLigne(d, corps.stage)
  if (!e) return rep(404, { erreur: 'Stage introuvable.' })
  if (g === 'dupliquer') {
    const x = new Date(e.date_event + 'T12:00:00'); x.setDate(x.getDate() + 7)
    const j = isoJour(x)
    const deja = await B.sb('events?' + filtreDates() + '&date_event=eq.' + j + '&select=id')
    if (deja && deja.length) return rep(409, { erreur: 'Il y a déjà un stage le ' + jour(j) + '.' })
    const v = { date_event: j, status: 'Open' }
    for (const k of ['formule_id', 'circuit_id', 'type', 'prix', 'nb_places', 'visible_site', 'photo', 'resume', 'description']) if (e[k] != null) v[k] = e[k]
    return await creer('dates', { valeurs: v }, true)
  }
  if (g === 'prix') {
    const prix = Number(corps.prix)
    if (!(prix >= 0 && prix < 10000)) return rep(400, { erreur: 'Prix impossible.' })
    return await modifier('dates', e.id, { valeurs: { prix } }, true)
  }
  if (g === 'complet') {
    const plein = e.status === 'Full' || (e.nb_places > 0 && (e.nb_inscrits || 0) >= e.nb_places)
    return await modifier('dates', e.id, { valeurs: plein ? { status: 'Open', nb_places: (e.nb_places || 0) + 1 } : { status: 'Full' } }, true)
  }
  if (g === 'site') return await modifier('dates', e.id, { valeurs: { visible_site: e.visible_site === false } }, true)
  return rep(400, { erreur: 'Geste inconnu.' })
}

// Annuler un geste de l'écran : comme dans le tableau de bord, un stage
// qu'on vient de créer s'efface s'il n'a encore aucun inscrit ; sinon, le
// journal remet les valeurs d'avant.
async function annulerGeste(numero) {
  const e = (await B.sb('journal_assistant?numero=eq.' + Number(numero) + '&select=*'))[0]
  if (!e) return rep(404, { erreur: 'Rien à annuler.' })
  if (e.action === 'creer' && e.table_cible === 'events' && !e.annule_par) {
    const parti = await B.sb('events?id=eq.' + encodeURIComponent(e.cle) + '&nb_inscrits=eq.0', { methode: 'DELETE' })
    if (parti && parti.length) {
      const cr = 'J\'ai annulé la modification n° ' + e.numero + ' : le stage créé est effacé, personne ne s\'y était inscrit.'
      const n = await noter({ action: 'annulation', table_cible: e.table_cible, cle: e.cle, avant: e.apres, apres: null, page: e.page, compte_rendu: cr })
      await B.sb('journal_assistant?numero=eq.' + e.numero, { methode: 'PATCH', corps: { annule_par: n } })
      return rep(200, { ok: true, numero: n, compte_rendu: cr })
    }
  }
  return await annuler(numero)
}

// ── Les demandes pour Yoan ──────────────────────────────────────────────────
// Yoan, 4 décembre 2026 : JB formule souvent une solution d'hier (« un PDF à
// imprimer ») au lieu du besoin (« que le client ait son bon tout de suite,
// sans que j'y touche »). L'assistant doit d'abord cadrer : le vrai problème,
// des questions à JB avec ses réponses, un avis critique et une solution
// moderne. Le serveur refuse une demande qui n'a pas ces quatre parties :
// la règle ne dépend pas de la bonne volonté de ChatGPT.
const CADRAGE = 'Avant de transmettre, cadrez la demande avec JB : (1) le probleme de fond, ce qu\'il veut obtenir et pour qui ; (1 bis) le systeme qu\'il a en tête, décrit étape par étape tel qu\'il l\'imagine (qui fait quoi, dans quel ordre, avec quel outil) ; ' +
  '(2) au moins trois questions posées à JB avec ses réponses (qui fait quoi aujourd\'hui, combien de fois, ce qui coûte du temps ou de l\'argent, ce qui se passe si on ne fait rien) ; ' +
  '(3) votre avis critique : en quoi sa solution est datée, ou trop compliquée ; (4) une alternative moderne et automatisée, la plus simple possible pour lui et ses clients.'
async function demande(corps) {
  const d = {
    demande: B.texte(corps.demande, 2000),
    probleme: B.texte(corps.probleme, 2000),
    systeme_imagine: B.texte(corps.systeme_imagine, 3000),
    questions_reponses: B.texte(corps.questions_reponses, 4000),
    avis: B.texte(corps.avis, 3000),
    alternative: B.texte(corps.alternative, 3000),
    pourquoi: B.texte(corps.pourquoi, 2000) || null,
    detail: B.texte(corps.detail, 4000) || null,
  }
  // Yoan, 4 décembre : il ne s'agit pas de refuser, mais de comprendre. Une
  // demande incomplète revient à l'assistant avec les questions à poser ; si
  // JB ne sait pas ou ne veut pas répondre, l'assistant la transmet quand
  // même (transmettre_quand_meme), et Yoan voit ce qui manque.
  const manque = ['probleme', 'systeme_imagine', 'questions_reponses', 'avis', 'alternative'].filter(k => !d[k] || d[k].length < 20)
  const questions = (d.questions_reponses.match(/\?/g) || []).length
  if (!d.demande) return rep(400, { erreur: 'Décrivez la demande.' })
  if ((manque.length || questions < 3) && !corps.transmettre_quand_meme) {
    return rep(200, {
      a_cadrer: true,
      a_faire: CADRAGE,
      encore_a_comprendre: manque,
      consigne: 'Rien n\'est encore transmis, et ce n\'est pas un refus : posez d\'abord ces questions à JB, une à la fois, avec bienveillance, pour que Yoan comprenne son besoin et le système qu\'il imagine. Puis refaites l\'appel avec ses réponses. S\'il ne sait pas ou ne veut pas répondre, refaites l\'appel avec transmettre_quand_meme: true.',
    })
  }
  if (manque.length || questions < 3) d.detail = '[Cadrage incomplet : ' + (manque.join(', ') || 'moins de trois questions') + '] ' + (d.detail || '')
  const l = (await B.sb('demandes_assistant', { methode: 'POST', corps: d }))[0]
  await E.sansRisque(() => E.pourYoan('[Assistant JB] Demande n° ' + l.id + ' : ' + court(d.demande, 70),
    'Demande de JB à son assistant ChatGPT, ' + new Date().toISOString() + '\n\n' +
    'CE QUE JB DEMANDE\n' + d.demande + '\n\n' +
    'LE PROBLÈME DE FOND\n' + d.probleme + '\n\n' +
    'LE SYSTÈME QUE JB A EN TÊTE\n' + d.systeme_imagine + '\n\n' +
    'QUESTIONS POSÉES À JB ET SES RÉPONSES\n' + d.questions_reponses + '\n\n' +
    'AVIS CRITIQUE DE L\'ASSISTANT\n' + d.avis + '\n\n' +
    'ALTERNATIVE MODERNE PROPOSÉE\n' + d.alternative + '\n\n' +
    'POURQUOI L\'ASSISTANT NE PEUT PAS LE FAIRE\n' + (d.pourquoi || '(non précisé)') + '\n\n' +
    'DÉTAIL TECHNIQUE\n' + (d.detail || '(aucun)') + '\n\n' +
    'Rangée dans la table demandes_assistant, n° ' + l.id + '.'))
  return rep(200, { ok: true, numero: l.id, compte_rendu: 'J\'ai transmis votre demande à Yoan (demande n° ' + l.id + '), avec vos réponses et la solution que je vous ai proposée. Il vous dira ce qu\'il en pense.' })
}

// ── L'aiguillage ────────────────────────────────────────────────────────────
// ── Répondre à un client (fiche 2026-12-04-messages) ────────────────────────
// Même voie que l'onglet Messages : mise en forme professionnelle, envoi par
// Brevo, historique, statut « répondu ». Un mail ne se rattrape pas : rien ne
// part sans que JB ait vu le mail final et dit oui (code de confirmation lié
// au texte exact).
async function lireConversation(id) {
  const c = await Msg.conversation(id)
  return c ? rep(200, c) : rep(404, { erreur: 'Message introuvable.' })
}

async function repondreMessage(id, corps) {
  const a = await Msg.repondre(id, corps.texte, 'assistant', true)
  if (a.erreur) return rep(400, a)
  const demande = { op: 'repondre', id: String(id), v: a.texte }
  if (!codeValable(corps.code_confirmation, demande)) {
    return rep(200, {
      a_confirmer: true,
      apercu: { a: a.a, objet: a.objet, texte: a.texte },
      code_confirmation: codeConfirmation(demande),
      consigne: 'Rien n\'est parti. Montrez à JB le mail ci-dessus en entier (destinataire, objet, texte) et demandez-lui : « Voulez-vous que je l\'envoie ? Répondez oui ou non. » S\'il dit oui, refaites le même appel avec exactement le même texte et code_confirmation. S\'il veut changer quelque chose, refaites l\'appel sans code avec le nouveau texte.',
    })
  }
  const r = await Msg.repondre(id, corps.texte, 'assistant', false)
  if (r.erreur) return rep(400, r)
  if (r.essai) return rep(200, { ok: true, compte_rendu: 'Site d\'essai : la réponse est partie à l\'adresse d\'essai, pas au client. Rien n\'a changé sur le message.' })
  return rep(200, {
    ok: true,
    compte_rendu: 'Votre réponse est partie à ' + r.a + ', objet « ' + r.objet + ' ». Le message est maintenant marqué « Répondu » dans le tableau de bord, et votre réponse est rangée dans l\'historique. Un mail envoyé ne peut pas être annulé.',
  })
}

// Écrire aux familles d'un stage : même voie que le bouton du calendrier, même
// règle qu'une réponse (le mail final montré à JB, puis son oui).
async function ecrireFamilles(id, corps) {
  const a = await Msg.ecrireAuxFamilles(id, corps.texte, true)
  if (a.erreur) return rep(400, a)
  const demande = { op: 'familles', id: String(id), v: a.texte }
  if (!codeValable(corps.code_confirmation, demande)) {
    return rep(200, {
      a_confirmer: true,
      apercu: { a: a.a, objet: a.objet, texte: a.texte },
      code_confirmation: codeConfirmation(demande),
      consigne: 'Rien n\'est parti. Montrez à JB le mail ci-dessus en entier et à combien de familles il part, et demandez-lui : « Voulez-vous que je l\'envoie ? Répondez oui ou non. » S\'il dit oui, refaites le même appel avec exactement le même texte et code_confirmation.',
    })
  }
  const r = await Msg.ecrireAuxFamilles(id, corps.texte, false)
  if (r.erreur) return rep(400, r)
  if (r.essai) return rep(200, { ok: true, compte_rendu: 'Site d\'essai : un seul mail est parti, à l\'adresse d\'essai, avec la liste des ' + r.a + ' qui l\'auraient reçu.' })
  return rep(200, { ok: true, compte_rendu: 'Votre mail est parti à ' + r.envoyes + ' famille' + (r.envoyes > 1 ? 's' : '') + ', objet « ' + r.objet + ' ». Chaque famille l\'a reçu seule, sans voir les autres adresses.' + (r.rates.length ? ' Il n\'est pas parti à : ' + r.rates.join(', ') + '.' : '') + ' Un mail envoyé ne peut pas être annulé.' })
}

// ── Clôturer un stage et faire les avoirs (fiche 2026-12-09-bons-et-avoirs) ──
// Même calcul que le bouton de l'Agenda. C'est de l'argent : le bilan est
// montré à JB, rien n'est créé avant son oui (code de confirmation).
async function cloturerStage(id, corps) {
  const b = await Av.bilan(id)
  if (b.erreur) return rep(404, b)
  if (b.raison) return rep(400, { erreur: b.raison, bilan: Av.bilanEnClair(b) })
  const demande = { op: 'cloture', id: String(id), v: b.lignes.map(l => l.inscription_id + ':' + l.avoir).join(',') }
  if (!codeValable(corps.code_confirmation, demande)) {
    return rep(200, {
      a_confirmer: true, bilan: Av.bilanEnClair(b),
      code_confirmation: codeConfirmation(demande),
      consigne: 'Rien n\'est fait. Montrez à JB ce bilan en entier (chaque enfant, ce qu\'il a payé, son avoir). Rappelez-lui que chaque famille recevra son avoir par mail, valable un an, et qu\'une clôture ne se défait pas. Demandez-lui de vérifier que tous les enfants sont venus et ont réglé, puis : « Voulez-vous clôturer le stage ? Répondez oui ou non. » S\'il dit oui, refaites le même appel avec code_confirmation.',
    })
  }
  const r = await Av.cloturer(id)
  if (r.erreur) return rep(409, r)
  const numero = await noter({ action: 'cloture', table_cible: 'events', cle: String(id), avant: null, apres: { avoirs: r.crees.map(c => ({ code: c.code, montant: c.montant, pour: c.acheteur_nom })) }, compte_rendu: 'Clôture du stage du ' + E.quand(r.bilan.ev.date_event) + ', ' + r.crees.length + ' avoir(s).' })
  return rep(200, { ok: true, compte_rendu: 'Le stage est clôturé. ' + (r.crees.length ? r.crees.length + ' avoir' + (r.crees.length > 1 ? 's' : '') + ' créé' + (r.crees.length > 1 ? 's' : '') + ' : ' + r.crees.map(c => c.acheteur_nom + ' ' + c.montant + ' € (code ' + c.code + ')').join(', ') + '. Chaque famille a reçu le sien par mail, valable un an.' : 'Aucun avoir à faire.') +
    (r.sans_mail.length ? ' Pas d\'adresse mail pour : ' + r.sans_mail.join(', ') + ' : donnez-leur le code vous-même.' : '') + ' Une clôture ne se défait pas (n° ' + numero + ' au journal).' })
}

// ── Créer un code à la main (bon offert ou payé à JB) ──────────────────────
async function creerCodeMain(corps) {
  const v = { montant: Number(corps.montant), nature: corps.nature, pour: String(corps.pour || ''), email: String(corps.email || '') }
  if (!(v.montant > 0)) return rep(400, { erreur: 'Quel montant ?' })
  const demande = { op: 'code', v }
  if (!codeValable(corps.code_confirmation, demande)) {
    return rep(200, {
      a_confirmer: true,
      code_confirmation: codeConfirmation(demande),
      explication: 'Un bon de ' + v.montant + ' € pour ' + v.pour + ', ' + (v.nature === 'achete' ? 'payé par la personne' : 'offert par JB (il ne donnera pas d\'avoir)') + (v.email ? ', envoyé par mail à ' + v.email : ', sans mail : JB recopiera le code sur un bon papier') + '.',
      consigne: 'Rien n\'est fait. Relisez à JB l\'explication et demandez-lui de répondre oui. S\'il dit oui, refaites exactement le même appel avec code_confirmation.',
    })
  }
  const r = await Av.creerCode(Object.assign({ message: corps.message }, v), B.config().essai)
  if (r.erreur) return rep(400, r)
  const numero = await noter({ action: 'code', table_cible: 'bons_cadeaux', cle: r.bon.id, avant: null, apres: { code: r.bon.code, montant: r.bon.montant, nature: r.bon.nature, pour: r.bon.acheteur_nom }, compte_rendu: 'Code ' + r.bon.code + ' créé : ' + r.bon.montant + ' € pour ' + r.bon.acheteur_nom + '.' })
  return rep(200, { ok: true, code: r.bon.code, compte_rendu: 'Le code est créé : ' + r.bon.code + ', ' + r.bon.montant + ' € pour ' + r.bon.acheteur_nom + '. Recopiez-le sur le bon papier.' + (r.mail ? ' Il est aussi parti par mail.' : '') + ' Pour l\'annuler, dites-le moi : il passera « annulé » (n° ' + numero + ' au journal).' })
}

// ── PayPal, en lecture (pour Yoan et Claude, pas un outil de JB) ──────────────
// GET /paypal/transactions?depuis=AAAA-MM-JJ&jusqu=AAAA-MM-JJ (31 jours au plus,
// 30 derniers jours par défaut). Rien ne s'écrit, aucun remboursement ne part.
async function paypalTransactions(q) {
  const jour = /^\d{4}-\d{2}-\d{2}$/
  const fin = jour.test(q.jusqu || '') ? new Date(q.jusqu + 'T23:59:59Z') : new Date()
  const debut = jour.test(q.depuis || '') ? new Date(q.depuis + 'T00:00:00Z') : new Date(fin.getTime() - 30 * 864e5)
  if (fin - debut > 31 * 864e5) return rep(400, { erreur: '31 jours au plus par lecture.' })
  const iso = d => d.toISOString().replace(/\.\d{3}Z$/, '-0000')
  const lignes = []
  for (let page = 1, total = 1; page <= total && page <= 10; page++) {
    const j = await B.paypalLire('/v1/reporting/transactions?start_date=' + encodeURIComponent(iso(debut)) + '&end_date=' + encodeURIComponent(iso(fin)) +
      '&fields=transaction_info,payer_info,cart_info&page_size=100&page=' + page)
    total = j.total_pages || 1
    for (const t of j.transaction_details || []) {
      const i = t.transaction_info || {}, p = t.payer_info || {}
      lignes.push({
        quand: i.transaction_initiation_date, id: i.transaction_id, code: i.transaction_event_code, statut: i.transaction_status,
        montant: i.transaction_amount && i.transaction_amount.value, devise: i.transaction_amount && i.transaction_amount.currency_code,
        frais: i.fee_amount && i.fee_amount.value, objet: i.transaction_subject || i.transaction_note || '',
        client: [p.payer_name && (p.payer_name.alternate_full_name || [p.payer_name.given_name, p.payer_name.surname].filter(Boolean).join(' ')), p.email_address].filter(Boolean).join(', '),
        articles: ((t.cart_info || {}).item_details || []).map(a => a.item_name).filter(Boolean),
      })
    }
  }
  return rep(200, { compte: B.config().ppEnv, depuis: debut.toISOString().slice(0, 10), jusqu: fin.toISOString().slice(0, 10), nombre: lignes.length, transactions: lignes,
    codes: 'T0006/T0003 : paiement reçu ; T1107 : remboursement ; T1201 : litige ; T0400 : retrait vers la banque' })
}

// ── Les tâches de JB (fiche 2026-12-04-taches-pour-jb) ──────────────────────
// Yoan (ou Claude) confie une tâche ; l'assistant de JB la lui propose au début
// de la conversation suivante, le guide, puis rend compte. Chaque changement
// d'état part par mail à Yoan.
const essaiFiltre = () => 'essai=eq.' + (B.config().essai ? 'true' : 'false')

async function tachesEnAttente() {
  const l = await B.sb('taches_jb?' + essaiFiltre() + '&statut=in.(a_faire,reportee,acceptee)&order=cree_le.asc&select=id,cree_le,titre,pourquoi,duree,mode,consignes,statut')
  return rep(200, {
    taches: l || [],
    consigne: (l && l.length)
      ? 'Montrez à JB la liste numérotée (titre et durée), et demandez-lui le numéro de celle qu\'il veut faire maintenant. Suivez ensuite les consignes générales sur les tâches.'
      : 'Aucune tâche en attente : ne parlez pas de tâches à JB.',
  })
}

async function creerTache(corps) {
  const r = await Tch.creer(corps)
  return rep(r.erreur ? 400 : 200, r)
}

async function majTache(id, corps) {
  const r = await Tch.changer(id, String(corps.statut || ''), corps.compte_rendu)
  if (r.erreur) return rep(r.erreur === 'Tâche introuvable.' ? 404 : 400, r)
  return rep(200, { ok: true, compte_rendu: 'C\'est noté : la tâche « ' + r.titre + ' » est ' + r.statut + '. Yoan est prévenu.' })
}

exports.handler = async (event) => {
  if (!process.env.ASSISTANT_CLE) return rep(503, { erreur: 'Assistant pas encore branché (ASSISTANT_CLE absente).' })
  const auth = (event.headers.authorization || event.headers.Authorization || '').replace(/^Bearer\s+/i, '')
  if (!auth || !egal(auth, process.env.ASSISTANT_CLE)) return rep(401, { erreur: 'Clé absente ou fausse.' })

  const morceaux = (event.path || '').split('/assistant')[1] || ''
  const p = morceaux.split('/').filter(Boolean)
  const q = event.queryStringParameters || {}
  let corps = {}
  if (event.body) { try { corps = JSON.parse(event.body) } catch (e) { return rep(400, { erreur: 'Corps illisible (JSON attendu).' }) } }
  const m = event.httpMethod

  try {
    if (p[0] === 'pages' && m === 'GET') return await (p[1] ? lirePage(p[1], q) : listerPages())
    if (p[0] === 'textes' && m === 'POST') return await modifierTexte(corps)
    if (p[0] === 'images' && m === 'POST') return await remplacerImage(corps)
    if (p[0] === 'photos' && m === 'POST') return await photo(corps)
    if (p[0] === 'tableau' && p[1] && p[2] && m === 'GET') return await lireUneLigne(p[1], p[2])
    if (p[0] === 'tableau' && p[1] && m === 'GET') return await lister(p[1], q)
    if (p[0] === 'tableau' && p[1] && !p[2] && m === 'POST') return await creer(p[1], corps)
    if (p[0] === 'tableau' && p[1] && p[2] && (m === 'PATCH' || m === 'POST')) return await modifier(p[1], p[2], corps)
    if (p[0] === 'journal' && !p[1] && m === 'GET') return await journal(q)
    if (p[0] === 'journal' && p[1] && p[2] === 'annuler' && m === 'POST') return await annuler(p[1])
    if (p[0] === 'demandes' && m === 'POST') return await demande(corps)
    if (p[0] === 'taches' && !p[1] && m === 'GET') return await tachesEnAttente()
    if (p[0] === 'taches' && !p[1] && m === 'POST') return await creerTache(corps)
    if (p[0] === 'taches' && p[1] && (m === 'POST' || m === 'PATCH')) return await majTache(p[1], corps)
    if (p[0] === 'paypal' && p[1] === 'transactions' && m === 'GET') return await paypalTransactions(q)
    if (p[0] === 'messages' && p[1] && !p[2] && m === 'GET') return await lireConversation(p[1])
    if (p[0] === 'messages' && p[1] && p[2] === 'repondre' && m === 'POST') return await repondreMessage(p[1], corps)
    if (p[0] === 'stages' && p[1] && p[2] === 'familles' && m === 'POST') return await ecrireFamilles(p[1], corps)
    if (p[0] === 'stages' && p[1] && p[2] === 'cloture' && m === 'POST') return await cloturerStage(p[1], corps)
    if (p[0] === 'codes' && !p[1] && m === 'POST') return await creerCodeMain(corps)
    // Horaires Google des dimanches de stage : GET montre, POST envoie (_horaires.js).
    if (p[0] === 'google' && p[1] === 'horaires' && (m === 'GET' || m === 'POST')) return B.reponse(200, await require('./_horaires').synchroniser(m === 'POST'))
    // Les publications « Événement » de la fiche Google (11 décembre 2026) :
    // GET montre ce qui serait publié ou retiré, POST le fait.
    if (p[0] === 'google' && p[1] === 'publications' && (m === 'GET' || m === 'POST')) return B.reponse(200, await require('./_publications').synchroniser(m === 'POST'))
    if (p[0] === 'ecran' && p[1] === 'geste' && m === 'POST') return await ecranGeste(corps)
    if (p[0] === 'ecran' && p[1] && m === 'GET') return await ecranLire(p[1], q)
    return rep(404, { erreur: 'Action inconnue.' })
  } catch (e) {
    console.error('[assistant]', e.message)
    return rep(502, { erreur: 'Échec : ' + court(e.message, 200) })
  }
}

// Pour les essais en local.
exports._interne = { TABLES, codeConfirmation, codeValable, elementDe }
exports.jetonEcran = jetonEcran

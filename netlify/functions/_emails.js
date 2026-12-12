// _emails.js : les emails de la boutique, envoyés par Brevo.
//
// Aperçu validé avec Yoan le 19 novembre 2026 : un avis pour JB à chaque
// réservation ou bon cadeau, une confirmation pour le client.
//
//   BREVO_API_KEY      la clé API de Brevo (secrète, dans Netlify)
//   EMAIL_EXPEDITEUR   l'adresse d'envoi, validée chez Brevo (défaut jbemeric@jbemeric.com)
//   EMAIL_JB           où JB reçoit ses avis (défaut emeric.jb@gmail.com)
//   EMAIL_REPONSE      où arrivent les réponses des clients (défaut emeric.jb@gmail.com)
//
// Sans clé, rien ne part, et rien ne casse. Un email qui échoue ne bloque
// jamais un paiement : la réservation est déjà enregistrée, elle reste visible
// dans le dashboard.

const SITE = 'https://jbemeric.com'
const TEL = '06 60 18 87 87'
const CONDITIONS = 'Les journées ont lieu même sous la pluie. Un report de date se demande au moins 15 jours avant. ' +
  'Une annulation se notifie par lettre recommandée : jusqu\'à 11 jours avant, JB conserve l\'acompte de 30 % ; ' +
  'à moins de 10 jours, le règlement complet est conservé. Si le circuit annule, ou pour une raison de sécurité, un report est proposé.'
const MOIS = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre']
const JOURS = ['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi']

// Le contexte Netlify, écrit à la construction par outil-dev/contexte.js :
// CONTEXT n'existe pas quand la fonction tourne.
function contexte() {
  try { return require('./_contexte.json').contexte } catch (e) { return process.env.CONTEXT || 'local' }
}

function reglages() {
  const e = process.env
  return {
    cle: e.BREVO_API_KEY || '',
    de: e.EMAIL_EXPEDITEUR || 'jbemeric@jbemeric.com',
    jb: e.EMAIL_JB || 'emeric.jb@gmail.com',
    reponse: e.EMAIL_REPONSE || 'emeric.jb@gmail.com',
    site: e.URL_SITE || SITE,
    // Hors production (site d'essai) : rien pour JB, et le testeur voit
    // [ESSAI] dans l'objet (fiche 2026-12-03-reservation-essai-et-reel).
    essai: contexte() !== 'production',
  }
}

function ech(v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') }
function quand(iso) { if (!iso) return ''; const d = new Date(iso + 'T12:00:00'); return JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()] + ' ' + d.getFullYear() }
function euros(n) { return (Math.round(Number(n) * 100) / 100).toFixed(2).replace('.', ',') + ' €' }

function gabarit(titre, corps, site) {
  return '<!doctype html><html lang="fr"><body style="margin:0;background:#e9edf5;font-family:Helvetica,Arial,sans-serif;color:#0d1530">' +
    '<div style="max-width:600px;margin:0 auto;background:#fff">' +
    '<div style="background:#040a1e;padding:18px 24px;border-bottom:3px solid #FFCF00">' +
      '<img src="' + site + '/assets/images/LOGO/logo-jb-emeric-web.png" alt="JB EMERIC" width="219" height="28" style="display:block"></div>' +
    '<div style="padding:8px 24px 4px"><h1 style="font-size:22px">' + ech(titre) + '</h1>' + corps + '</div>' +
    '<div style="background:#f4f6fb;color:#6b7390;font-size:12px;padding:14px 24px;margin-top:16px">JB EMERIC · Association Promotion Sport Auto · ' + TEL + '</div>' +
    '</div></body></html>'
}
function tableau(lignes) {
  return '<table style="border-collapse:collapse;font-size:14px;width:100%">' + lignes.filter(l => l[1]).map(l =>
    '<tr><td style="padding:7px 0;border-bottom:1px solid #edf0f6;color:#6b7390;width:150px;vertical-align:top">' + ech(l[0]) + '</td>' +
    '<td style="padding:7px 0;border-bottom:1px solid #edf0f6">' + l[1] + '</td></tr>').join('') + '</table>'
}
const p = t => '<p style="font-size:15px;line-height:1.6">' + t + '</p>'
const petit = t => '<p style="font-size:12px;line-height:1.6;color:#6b7390">' + t + '</p>'

// pieces : [{ name, content }] (contenu en base64), joints par Brevo.
async function envoyer(a, objet, html, r, pieces) {
  if (r.essai && a === r.jb) return
  if (r.essai) objet = '[ESSAI] ' + objet
  const corps = { sender: { name: 'JB EMERIC', email: r.de }, to: [{ email: a }], replyTo: { email: r.reponse }, subject: objet, htmlContent: html }
  if (pieces && pieces.length) corps.attachment = pieces
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': r.cle, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(corps),
  })
  if (!res.ok) throw new Error('Brevo ' + res.status + ' ' + (await res.text()).slice(0, 200))
}

// Une réservation payée (ou réglée par un bon cadeau).
// ins : prenom, nom, age, email, telephone, montant, bon_code ; ev : date_event, type, nb_places, nb_inscrits ; lieu : nom du circuit
async function reservation(ins, ev, lieu) {
  const r = reglages()
  if (!r.cle) return 'eteint'
  const date = quand(ev.date_event)
  // Un code peut régler toute la place ou une partie, PayPal le reste.
  const parCode = Number(ins.code_montant || 0), parPaypal = Math.max(0, Number(ins.montant || 0) - parCode)
  const regle = ins.bon_code
    ? euros(parCode || ins.montant) + ' par le code ' + ech(ins.bon_code) + (parCode && parPaypal > 0 ? ' et ' + euros(parPaypal) + ' par PayPal' : '')
    : euros(ins.montant) + ' par PayPal'
  const avecPaypal = !ins.bon_code || (parCode && parPaypal > 0)
  const restantes = ev.nb_places > 0 ? Math.max(0, ev.nb_places - (ev.nb_inscrits || 0)) : null
  const pourJb = gabarit(ins.bon_code ? 'Nouvelle réservation, avec un code' : 'Nouvelle réservation payée',
    tableau([
      ['Journée', ech(ev.type)],
      ['Date', ech(date) + (lieu ? ' · ' + ech(lieu) : '')],
      ['Pilote', ech(ins.prenom + ' ' + ins.nom) + (ins.age ? ', ' + ech(ins.age) + ' ans' : '')],
      ['Email', '<a href="mailto:' + ech(ins.email) + '">' + ech(ins.email) + '</a>'],
      ['Téléphone', ins.telephone ? '<a href="tel:' + ech(ins.telephone) + '">' + ech(ins.telephone) + '</a>' : ''],
      ['Réglé', regle],
      ['Places', restantes === null ? '' : (restantes === 0 ? 'la date est complète' : restantes + ' restante' + (restantes > 1 ? 's' : ''))],
    ]) + p('<a href="' + r.site + '/admin/gestion.html#reservations" style="display:inline-block;background:#FFCF00;color:#040a1e;text-decoration:none;font-weight:700;padding:12px 18px;border-radius:6px">Voir toutes les réservations</a>'), r.site)
  const pourClient = gabarit('C\'est réservé, merci !',
    p('Bonjour ' + ech(ins.prenom) + ',') +
    p('La journée est confirmée : <b>' + ech(ev.type) + ', ' + ech(date) + (lieu ? ', ' + ech(lieu) : '') + '</b>.') +
    tableau([['Horaires', 'de 10 h à 18 h'], ['Compris', 'kart 4 temps, piste, encadrement, théorie, sept sessions et repas du midi'], ['À prévoir', 'boissons et goûter'], ['Réglé', regle + (avecPaypal ? ' (le reçu PayPal arrive à part)' : '')]]) +
    petit(CONDITIONS) +
    p('Une question ? Répondez à cet email ou appelez JB au <b>' + TEL + '</b>.') + p('À bientôt sur la piste,<br>Jean-Baptiste Emeric'), r.site)
  await envoyer(r.jb, 'Nouvelle réservation : ' + ev.type + ', ' + date, pourJb, r)
  await envoyer(ins.email, 'Votre journée karting du ' + date + ' est réservée', pourClient, r)
  return 'envoye'
}

// Le bon en PDF, prêt à joindre. Un échec du PDF ne bloque jamais le mail :
// il part alors sans pièce jointe.
function bonJoint(bon) {
  try {
    const pdf = require('./_bon-pdf').bonPdf(bon)
    return [{ name: 'Bon cadeau JB EMERIC ' + String(bon.code || '').replace(/[^A-Z0-9-]/gi, '') + '.pdf', content: pdf.toString('base64') }]
  } catch (e) { console.error('[emails] PDF du bon', e.message); return null }
}

// Un bon cadeau payé. bon : code, libelle, montant, acheteur_nom, acheteur_email, beneficiaire, message
async function cadeau(bon) {
  const r = reglages()
  if (!r.cle) return 'eteint'
  const pourJb = gabarit('Nouveau bon cadeau vendu', tableau([
    ['Formule', ech(bon.libelle)], ['Code', '<b>' + ech(bon.code) + '</b>'], ['Montant', euros(bon.montant) + ' par PayPal'],
    ['Offert par', ech(bon.acheteur_nom) + ' · <a href="mailto:' + ech(bon.acheteur_email) + '">' + ech(bon.acheteur_email) + '</a>'],
    ['Pour', ech(bon.beneficiaire)], ['Message', ech(bon.message)],
  ]), r.site)
  const pourAcheteur = gabarit('Merci pour ce cadeau',
    p('Bonjour ' + ech(bon.acheteur_nom) + ',') +
    p('Voici le bon <b>« ' + ech(bon.libelle) + ' »</b>' + (bon.beneficiaire ? ' offert à <b>' + ech(bon.beneficiaire) + '</b>' : '') + ' :') +
    '<p style="font-family:Menlo,monospace;font-size:24px;letter-spacing:2px;background:#FFCF00;display:inline-block;padding:8px 14px;border-radius:6px">' + ech(bon.code) + '</p>' +
    p('Le bon à imprimer est joint à ce mail (une feuille A4 à plier en deux). Il n\'a pas de durée de validité. Pour réserver, il suffit de choisir une date sur le site, de cliquer sur « Réserver » et de saisir ce code : son montant est déduit du prix.') +
    (bon.message ? petit('Votre mot : « ' + ech(bon.message) + ' »') : ''), r.site)
  await envoyer(r.jb, 'Bon cadeau vendu : ' + bon.libelle + ' (' + bon.code + ')', pourJb, r)
  await envoyer(bon.acheteur_email, 'Votre bon cadeau : ' + bon.libelle, pourAcheteur, r, bonJoint(bon))
  return 'envoye'
}

// Un code en euros envoyé à une famille : un avoir après la clôture d'un stage
// (fiche 2026-12-09-bons-et-avoirs), ou un bon créé à la main par JB.
// bon : code, nature, montant, valable_jusqu, acheteur_nom, acheteur_email, message
// avoir (pour un avoir seulement) : stage, lieu, prixFinal, n, paye
async function code(bon, avoir) {
  const r = reglages()
  if (!r.cle || !bon.acheteur_email) return 'eteint'
  const encadre = '<p style="font-family:Menlo,monospace;font-size:24px;letter-spacing:2px;background:#FFCF00;display:inline-block;padding:8px 14px;border-radius:6px">' + ech(bon.code) + '</p>'
  const validite = bon.valable_jusqu ? 'Il est valable jusqu\'au ' + ech(quand(bon.valable_jusqu)) + '.' : 'Il n\'a pas de durée de validité.'
  const mode = p('Pour vous en servir : choisissez une date sur le site, cliquez sur « Réserver » et saisissez ce code. Son montant est déduit du prix, et s\'il en reste, le reste se garde pour la fois suivante.')
  let titre, objet, corps
  if (bon.nature === 'avoir' && avoir) {
    titre = 'Votre avoir de ' + euros(bon.montant)
    objet = 'Votre avoir de ' + euros(bon.montant) + ' (stage du ' + quand(avoir.stage.date_event) + ')'
    corps = p('Bonjour,') +
      p('Le stage du <b>' + ech(quand(avoir.stage.date_event)) + (avoir.lieu ? ', ' + ech(avoir.lieu) : '') + '</b> a réuni <b>' + avoir.n + ' enfant' + (avoir.n > 1 ? 's' : '') + '</b>. ' +
        'Plus le groupe est grand, moins la journée coûte : au barème, elle revient à ' + euros(avoir.prixFinal) + ' par enfant. Vous aviez payé ' + euros(avoir.paye) + ', la différence vous revient en avoir :') +
      encadre + p(validite) + mode
  } else {
    titre = 'Votre bon de ' + euros(bon.montant)
    objet = 'Votre bon JB EMERIC de ' + euros(bon.montant)
    corps = p('Bonjour ' + ech(bon.acheteur_nom) + ',') + p('Jean-Baptiste Emeric vous adresse un bon de <b>' + euros(bon.montant) + '</b> :') +
      encadre + (bon.message ? p('« ' + ech(bon.message) + ' »') : '') + p(validite) + mode +
      p('Le bon à imprimer est joint à ce mail (une feuille A4 à plier en deux).')
  }
  corps += p('Une question ? Répondez à cet email ou appelez JB au <b>' + TEL + '</b>.') + p('À bientôt sur la piste,<br>Jean-Baptiste Emeric')
  await envoyer(bon.acheteur_email, objet, gabarit(titre, corps, r.site), r, bon.nature === 'avoir' ? null : bonJoint(bon))
  return 'envoye'
}

// Le lien de connexion à « Mon compte » (fiche 2026-12-10-espace-compte-client).
// Il part même sur le site d'essai (objet marqué [ESSAI]) : c'est la seule
// façon de se connecter.
async function lienCompte(email, lien) {
  const r = reglages()
  if (!r.cle) return 'eteint'
  const corps = p('Bonjour,') +
    p('Pour ouvrir votre compte JB EMERIC (vos stages, vos avoirs et vos bons), touchez le bouton :') +
    p('<a href="' + ech(lien) + '" style="display:inline-block;background:#FFCF00;color:#040a1e;text-decoration:none;font-weight:700;padding:14px 22px;border-radius:6px">Ouvrir mon compte</a>') +
    petit('Ce lien marche une seule fois, pendant une heure. Vous n\'avez rien demandé ? Ignorez ce mail : personne ne peut entrer sans lui.')
  await envoyer(email, 'Votre lien de connexion JB EMERIC', gabarit('Votre lien de connexion', corps, r.site), r)
  return 'envoye'
}

// Un message du formulaire de contact, pour JB. Répondre écrit au visiteur.
// m : prenom, nom, email, telephone, sujet, message
// L'adresse de suivi des réponses (voie A), seulement quand elle est branchée
// de bout en bout (REPONSES_ACTIF) : sinon la réponse de JB irait nulle part.
function suivi(m) {
  if (!process.env.REPONSES_ACTIF || !m.id) return null
  return require('./_messages').adresseSuivi(m.id)
}

async function message(m) {
  const r = reglages()
  if (!r.cle) return 'eteint'
  const html = gabarit('Nouveau message du site', tableau([
    ['De', ech(m.prenom + ' ' + m.nom)],
    ['Email', '<a href="mailto:' + ech(m.email) + '">' + ech(m.email) + '</a>'],
    ['Téléphone', m.telephone ? '<a href="tel:' + ech(m.telephone) + '">' + ech(m.telephone) + '</a>' : ''],
    ['Sujet', ech(m.sujet)],
  ]) + '<p style="font-size:15px;line-height:1.6;white-space:pre-wrap;background:#f4f6fb;padding:14px;border-radius:6px">' + ech(m.message) + '</p>' +
    p(suivi(m)
      ? 'Pour répondre, répondez simplement à cet email : votre réponse part chez ' + ech(m.prenom) + ', mise en forme avec votre signature, et elle est rangée dans le tableau de bord.'
      : 'Pour répondre, répondez simplement à cet email : la réponse part chez ' + ech(m.prenom) + '.') +
    p('<a href="' + r.site + '/admin/gestion.html#messages" style="color:#0A3D91">Tous les messages dans le dashboard</a>'), r.site)
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': r.cle, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ sender: { name: 'Site JB EMERIC', email: r.de }, to: [{ email: r.jb }],
      replyTo: { email: suivi(m) || m.email, name: m.prenom + ' ' + m.nom },
      subject: 'Message du site : ' + (m.sujet || 'demande') + ', ' + m.prenom + ' ' + m.nom, htmlContent: html }),
  })
  if (!res.ok) throw new Error('Brevo ' + res.status + ' ' + (await res.text()).slice(0, 200))
  return 'envoye'
}

// Jamais d'exception vers l'appelant : le paiement est déjà fait.
async function sansRisque(fn) {
  try { return await fn() } catch (e) { console.error('[emails]', e.message); return 'echec' }
}

// Un mail simple à Yoan (demandes de l'assistant ChatGPT de JB). L'adresse
// est dans la variable EMAIL_YOAN, jamais dans le dépôt, qui est public.
async function pourYoan(objet, texte) {
  const r = reglages()
  const a = process.env.EMAIL_YOAN
  if (!r.cle || !a) return 'eteint'
  await envoyer(a, objet, gabarit(objet, '<pre style="white-space:pre-wrap;font-size:14px;font-family:Helvetica,Arial,sans-serif">' + ech(texte) + '</pre>', r.site), Object.assign({}, r, { essai: false }))
  return 'envoye'
}

// Le rappel quotidien de JB (resume-quotidien.js) : un mail mis en forme
// comme les autres, vers l'adresse donnée.
async function rappel(a, objet, corps) {
  const r = reglages()
  if (!r.cle || !a) return 'eteint'
  await envoyer(a, objet, gabarit(objet, corps, r.site), r)
  return 'envoye'
}

// ── Les mails automatiques aux familles (mails-familles.js) ────────────────
// Fiche docs/chantiers/2026-12-11-mails-familles-et-bon-cadeau.md.
// La fiche Google de JB, la même que site-data.js (google.laisserAvis).
const AVIS_GOOGLE = 'https://search.google.com/local/writereview?placeid=ChIJz4t8wJKjyRIR321_MPrnG7k'
const A_APPORTER = 'des chaussures fermées, une tenue adaptée à la météo, des boissons et un goûter'
const FOURNI = 'le kart, le casque, la combinaison et les gants, le repas du midi'
// « 10:00:00 » devient « 10 h », « 14:45 » devient « 14 h 45 ».
function heure(h) {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(h || ''))
  if (!m) return ''
  return Number(m[1]) + ' h' + (m[2] !== '00' ? ' ' + m[2] : '')
}
function jourCourt(iso) { const d = new Date(String(iso).slice(0, 10) + 'T12:00:00'); return JOURS[d.getDay()] }
function pilotes(f) { const n = (f.enfants || []).filter(Boolean); return n.length ? (n.length > 1 ? 'Pilotes : ' : 'Pilote : ') + n.join(', ') + '.' : '' }

// Le rappel, la veille. f : { email, enfants } ; ev : date_event, type, heure_rdv ; lieu : nom du circuit.
// a : l'adresse où il part (celle de la famille, ou l'adresse d'essai).
async function rappelVeille(a, f, ev, lieu, note) {
  const r = reglages()
  if (!r.cle || !a) return 'eteint'
  const h = heure(ev.heure_rdv)
  const carte = lieu ? '<a href="https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(lieu) + '" style="color:#0A3D91">' + ech(lieu) + '</a>' : ''
  const corps = p('Bonjour,') +
    p('C\'est demain : <b>' + ech(ev.type || 'Stage de karting') + ', ' + ech(quand(ev.date_event)) + (lieu ? ', ' + ech(lieu) : '') + '.</b> ' + ech(pilotes(f))) +
    tableau([['Rendez-vous', h ? ech(h) : ''], ['Lieu', carte], ['À apporter', ech(A_APPORTER)], ['Fourni', ech(FOURNI)]]) +
    p('Un empêchement ou un retard ? Appelez JB au <b>' + TEL + '</b>.') +
    p('À demain sur la piste,<br>Jean-Baptiste Emeric') + (note ? petit(ech(note)) : '')
  await envoyer(a, 'Demain, votre journée karting' + (lieu ? ', ' + lieu : ''), gabarit('C\'est demain', corps, r.site), r)
  return 'envoye'
}

// La demande d'avis, le lendemain.
async function demandeAvis(a, f, ev, lieu, note) {
  const r = reglages()
  if (!r.cle || !a) return 'eteint'
  const corps = p('Bonjour,') +
    p('Merci d\'être venus au stage de ' + ech(jourCourt(ev.date_event)) + (lieu ? ' au ' + ech(lieu.replace(/^Circuit /, 'circuit ')) : '') + '.') +
    p('Si la journée vous a plu, quelques mots sur Google aident d\'autres familles à trouver JB. Une minute suffit :') +
    p('<a href="' + AVIS_GOOGLE + '" style="display:inline-block;background:#FFCF00;color:#040a1e;text-decoration:none;font-weight:700;padding:14px 22px;border-radius:6px">Laisser un avis sur Google</a>') +
    p('Une remarque ? Répondez à ce mail, JB le lit.') +
    p('Merci,<br>Jean-Baptiste Emeric') + (note ? petit(ech(note)) : '')
  await envoyer(a, 'Merci pour la journée de ' + jourCourt(ev.date_event), gabarit('Merci pour la journée', corps, r.site), r)
  return 'envoye'
}

module.exports = { reservation, cadeau, code, lienCompte, message, pourYoan, rappel, rappelVeille, demandeAvis, sansRisque, ech, quand, heure }

// _messages.js : répondre à un client, depuis le tableau de bord ou l'assistant.
//
// Fiche docs/chantiers/2026-12-04-messages.md. Une seule façon d'écrire au
// client, quel que soit l'outil :
//   - la réponse part de jbemeric@jbemeric.com, au nom de JB, et le client
//     répond à cette même adresse ;
//   - Yoan, 4 décembre : « que ça garde une formulation très pro […] il faut
//     se protéger de mon père ». Le texte passe par texte-propre.js (majuscules
//     oubliées, « !!! »), la formule d'appel, la formule de politesse et la
//     signature sont posées ici, les familiarités (« salut », « bises »)
//     remplacées ;
//   - chaque envoi est rangé dans messages_echanges, et le message passe en
//     « répondu ».
const crypto = require('crypto')
const B = require('./_boutique')
const T = require('../../assets/js/texte-propre.js')

const SIGNATURE = ['Jean-Baptiste Emeric', 'JB EMERIC, école de pilotage depuis 1989', '06 60 18 87 87 · jbemeric.com']
const SUJETS = { karting: 'karting enfant', 'karting-adulte': 'karting adulte', competition: 'compétition karting', entreprise: 'votre groupe', colonie: 'votre colonie', course: 'la course', autre: '' }

function ech(v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') }
function jour(iso) { return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' }) }

async function conversation(id) {
  const m = (await B.sb('messages?id=eq.' + encodeURIComponent(id) + '&select=id,created_at,prenom,nom,email,telephone,sujet,message,statut'))[0]
  if (!m) return null
  const echanges = await B.sb('messages_echanges?message_id=eq.' + encodeURIComponent(id) + '&order=quand.asc&select=quand,sens,source,texte') || []
  return { message: m, echanges, adresse_suivi: adresseSuivi(m.id) }
}

// Le texte de JB, rendu présentable. Rend { corps, texte } : le corps HTML du
// mail et sa version texte (rangée dans l'historique).
function mettreEnForme(m, brut) {
  let t = String(brut || '').replace(/\r/g, '').trim()
  t = T.proteger(t, { modele: '', lexique: [m.prenom, m.nom, 'JB', 'EMERIC', 'Brignoles', 'Rove', 'Trets', 'PayPal'] })
  t = t.replace(/!{2,}/g, '!').replace(/\?{2,}/g, '?').replace(/\.{4,}/g, '…').replace(/[ \t]{2,}/g, ' ')
  // Phrases tapées en majuscules : remises en minuscules, majuscule en tête de phrase.
  t = t.replace(/[^.!?\n]+[.!?]*/g, ph => {
    const l = ph.replace(/[^A-Za-zÀ-ÿ]/g, '')
    if (l.length < 8 || ph.trim().split(/\s+/).length < 3 || l.replace(/[^A-ZÀ-Þ]/g, '').length / l.length < 0.7) return ph
    const bas = ph.toLowerCase()
    return bas.replace(/[a-zà-ÿ]/, c => c.toUpperCase())
  })
  // Familiarités en tête (avec le prénom qui suit) et en fin.
  const prenom = String(m.prenom || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  t = t.replace(new RegExp('^(salut|coucou|hello|yo)\\b[ ,!]*' + (prenom ? '(' + prenom + ')?[ ,!]*' : ''), 'i'), '')
  t = t.replace(/^[a-zà-ÿ]/, c => c.toUpperCase())
  t = t.replace(/\n?\s*(bises|bisous|grosses bises|a\+|à \+|ciao)\s*[!.,]*\s*$/i, '').trim()
  // Signature tapée à la main : la vraie est ajoutée plus bas.
  t = t.replace(/[\s,.]*(jb|jb emeric|jean[- ]baptiste( emeric)?)\s*\.?\s*$/i, '').trim()
  if (t && !/[.!?…]$/.test(t)) t += '.'
  // Sans prénom (un mail à toutes les familles d'un stage) : « Bonjour, ».
  const salutation = /^(bonjour|bonsoir|cher|chère|madame|monsieur)\b/i.test(t) ? '' : 'Bonjour' + (m.prenom ? ' ' + m.prenom : '') + ','
  const politesse = /(cordialement|salutations|bien à vous|à bientôt|au plaisir|bonne journée|bonne soirée)[ ,.!]*$/i.test(t) ? '' : 'Bien cordialement,'
  const lignes = [salutation, t, politesse].filter(Boolean)
  const texte = lignes.join('\n\n') + '\n\n' + SIGNATURE.join('\n')
  return { texte, ok: t.length >= 15 }
}

function corpsHtml(m, texte, site) {
  const para = texte.split(/\n{2,}/).map(b => '<p style="font-size:15px;line-height:1.6;margin:0 0 14px">' + ech(b).replace(/\n/g, '<br>') + '</p>').join('')
  const cite = !m.message ? '' : '<div style="margin-top:22px;padding:12px 14px;border-left:3px solid #d6dbe8;color:#6b7390;font-size:13px;line-height:1.5">' +
    'Votre message du ' + ech(jour(m.created_at)) + ' :<br>' + ech(m.message).replace(/\n/g, '<br>') + '</div>'
  return '<!doctype html><html lang="fr"><body style="margin:0;background:#ffffff;font-family:Helvetica,Arial,sans-serif;color:#0d1530">' +
    '<div style="max-width:600px;margin:0 auto;padding:20px 22px">' + para + cite +
    '<div style="margin-top:22px"><img src="' + site + '/assets/images/LOGO/logo-jb-emeric-web.png" alt="JB EMERIC" width="160" style="display:block"></div>' +
    '</div></body></html>'
}

function objetDe(m) {
  const s = SUJETS[m.sujet]
  return 'Votre demande' + (s ? ' : ' + s : '') + ', JB EMERIC'
}

// Un mail au nom de JB, par Brevo. Rend 0 s'il est parti, sinon le statut.
function site() { return process.env.URL_SITE || 'https://jbemeric.com' }
async function envoyerMail(dest, objet, html, texte) {
  const e = process.env
  const de = e.EMAIL_EXPEDITEUR || 'jbemeric@jbemeric.com'
  const r = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': e.BREVO_API_KEY || '', 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      sender: { name: 'Jean-Baptiste Emeric', email: de },
      to: [dest],
      replyTo: { email: e.EMAIL_REPONSE || de, name: 'Jean-Baptiste Emeric' },
      subject: objet, htmlContent: html, textContent: texte,
    }),
  })
  return r.ok ? 0 : r.status
}

// Envoie (ou prépare seulement, apercu = true) la réponse au client.
async function repondre(id, brut, source, apercu) {
  const c = await conversation(id)
  if (!c) return { erreur: 'Message introuvable.' }
  const m = c.message
  const f = mettreEnForme(m, brut)
  if (!f.ok) return { erreur: 'La réponse est trop courte.' }
  const objet = objetDe(m)
  const essai = B.config().essai
  if (apercu) return { apercu: true, a: essai ? 'adresse d\'essai (à la place de ' + m.email + ')' : m.email, objet, texte: f.texte }

  const e = process.env
  // Site d'essai : la réponse va à Yoan, jamais au client (les messages sont
  // les vrais, la table n'a pas de version d'essai).
  const dest = essai ? { email: e.EMAIL_YOAN, name: 'Essai pour ' + m.prenom + ' ' + m.nom } : { email: m.email, name: m.prenom + ' ' + m.nom }
  if (!dest.email) return { erreur: 'Site d\'essai : aucune adresse d\'essai réglée, rien n\'est parti.' }
  const statut = await envoyerMail(dest, (essai ? '[ESSAI] ' : '') + objet, corpsHtml(m, f.texte, site()),
    f.texte + '\n\nVotre message du ' + jour(m.created_at) + ' :\n' + m.message)
  if (statut) return { erreur: 'Le mail n\'est pas parti (Brevo ' + statut + ').' }
  // Un essai ne laisse aucune trace sur un vrai message.
  if (essai) return { ok: true, essai: true, a: 'adresse d\'essai (à la place de ' + m.email + ')', objet, texte: f.texte }
  await B.sb('messages_echanges', { methode: 'POST', corps: { message_id: m.id, sens: 'envoye', source, texte: f.texte, objet } })
  await B.sb('messages?id=eq.' + m.id, { methode: 'PATCH', corps: { statut: 'repondu' } })
  return { ok: true, a: m.email, objet, texte: f.texte }
}

// ── Écrire aux familles d'un stage (fiche 2026-12-05-tableau-de-bord) ───────
// Un mail par famille, pour que personne ne voie l'adresse des autres. Les
// familles sont les adresses des inscriptions payées ou confirmées, une fois
// chacune (deux enfants d'une même famille : un seul mail). Même mise en forme
// que les réponses (« Bonjour, », politesse, signature). Site d'essai : un
// seul mail, à Yoan, qui dit à qui il serait parti.
async function famillesDe(eventId) {
  const ev = (await B.sb('events?id=eq.' + encodeURIComponent(eventId) + '&select=id,date_event,circuit_id'))[0]
  if (!ev) return null
  // En ligne, les inscriptions faites pour essai ne comptent pas ; sur le site
  // d'essai, tout compte (rien ne part aux familles de toute façon).
  const filtre = B.config().essai ? '' : '&essai=eq.false'
  const ins = await B.sb('inscriptions?event_id=eq.' + encodeURIComponent(eventId) + '&statut=in.(payee,confirmee)' + filtre + '&select=email,prenom,nom') || []
  const vues = {}
  const familles = []
  ins.forEach(i => {
    const cle = String(i.email || '').trim().toLowerCase()
    if (!cle || !/@/.test(cle)) return
    if (vues[cle]) { vues[cle].enfants.push(i.prenom); return }
    vues[cle] = { email: String(i.email).trim(), enfants: [i.prenom] }
    familles.push(vues[cle])
  })
  const c = ev.circuit_id ? (await B.sb('circuits?id=eq.' + ev.circuit_id + '&select=nom'))[0] : null
  return { ev, familles, lieu: c ? c.nom.replace(/^Circuit (de |du |d')?/, '') : '' }
}
function jourStage(iso) { return new Date(String(iso).slice(0, 10) + 'T12:00:00Z').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Paris' }) }

async function ecrireAuxFamilles(eventId, brut, apercu) {
  const d = await famillesDe(eventId)
  if (!d) return { erreur: 'Stage introuvable.' }
  if (!d.familles.length) return { erreur: 'Personne n\'est inscrit à ce stage : il n\'y a personne à qui écrire.' }
  const f = mettreEnForme({}, brut)
  if (!f.ok) return { erreur: 'Le message est trop court.' }
  const objet = 'Votre stage du ' + jourStage(d.ev.date_event) + (d.lieu ? ' à ' + d.lieu : '') + ', JB EMERIC'
  const n = d.familles.length
  const a = n + ' famille' + (n > 1 ? 's' : '')
  const essai = B.config().essai
  if (apercu) return { apercu: true, nombre: n, a: essai ? a + ' (site d\'essai : un seul mail, à l\'adresse d\'essai)' : a, objet, texte: f.texte }
  if (essai) {
    const y = process.env.EMAIL_YOAN
    if (!y) return { erreur: 'Site d\'essai : aucune adresse d\'essai réglée, rien n\'est parti.' }
    const texte = f.texte + '\n\n[Essai : ce mail serait parti à ' + n + ' famille' + (n > 1 ? 's' : '') + ' : ' + d.familles.map(x => x.email).join(', ') + '.]'
    const st = await envoyerMail({ email: y, name: 'Essai' }, '[ESSAI] ' + objet, corpsHtml({}, texte, site()), texte)
    if (st) return { erreur: 'Le mail n\'est pas parti (Brevo ' + st + ').' }
    return { ok: true, essai: true, nombre: n, envoyes: 1, a, objet, texte: f.texte }
  }
  const html = corpsHtml({}, f.texte, site())
  const rates = []
  for (const x of d.familles) {
    const st = await envoyerMail({ email: x.email }, objet, html, f.texte)
    if (st) rates.push(x.email)
  }
  const envoyes = n - rates.length
  if (!envoyes) return { erreur: 'Aucun mail n\'est parti (Brevo refuse). Réessayez plus tard.' }
  return { ok: true, nombre: n, envoyes, rates, a, objet, texte: f.texte }
}

// ── Les réponses écrites depuis Outlook (voie A de la fiche) ────────────────
// Le mail « nouveau message du site » met en « répondre à » une adresse de
// suivi propre au message : r-<id>-<sceau>@reponses.jbemeric.com. Brevo reçoit
// la réponse de JB à cette adresse et la transmet à reponse-recue.js, qui la
// fait passer par repondre() comme une réponse du tableau de bord. Le sceau
// rend l'adresse impossible à deviner pour un autre message.
function domaineSuivi() { return process.env.REPONSES_DOMAINE || 'reponses.jbemeric.com' }
function sceau(id) {
  return crypto.createHmac('sha256', 'reponses:' + (process.env.SUPABASE_SERVICE_ROLE_KEY || '')).update(String(id)).digest('hex').slice(0, 10)
}
function adresseSuivi(id) { return 'r-' + id + '-' + sceau(id) + '@' + domaineSuivi() }
// Le numéro du message, si l'adresse est une adresse de suivi valable.
function messageDe(adresse) {
  const m = /^r-([0-9a-f-]{36})-([0-9a-f]{10})@(.+)$/i.exec(String(adresse || '').trim())
  if (!m || m[3].toLowerCase() !== domaineSuivi()) return null
  const a = Buffer.from(sceau(m[1].toLowerCase())), b = Buffer.from(m[2].toLowerCase())
  return a.length === b.length && crypto.timingSafeEqual(a, b) ? m[1].toLowerCase() : null
}

module.exports = { conversation, repondre, ecrireAuxFamilles, famillesDe, mettreEnForme, adresseSuivi, messageDe }

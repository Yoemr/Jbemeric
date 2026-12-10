// _compte.js : l'espace « Mon compte » des familles, côté serveur.
// Fiche docs/chantiers/2026-12-10-espace-compte-client.md.
//
// La connexion se fait sans mot de passe : un lien envoyé par mail (Brevo, au
// nom de JB). Le lien porte un jeton à usage unique fabriqué par Supabase
// (generate_link) ; la page compte.html l'échange contre une session
// (verifyOtp). Une famille n'a aucun rôle : elle ne lit que ce qui porte son
// adresse, et seulement par ces fonctions (clé de service), jamais en direct.
const B = require('./_boutique')

const AUTH = 'https://fyaybxamuabawerqzuud.supabase.co/auth/v1/'

function cleService() { return B.config().sbCle }

// L'utilisateur d'un jeton de session, vérifié par Supabase lui-même.
async function utilisateur(entete) {
  const jeton = String(entete || '').replace(/^Bearer\s+/i, '')
  if (!jeton || jeton.split('.').length !== 3) return null
  const r = await fetch(AUTH + 'user', { headers: { apikey: cleService(), Authorization: 'Bearer ' + jeton } })
  if (!r.ok) return null
  const u = await r.json()
  if (!u || !u.email) return null
  const role = (u.app_metadata && u.app_metadata.role) || null
  return { id: u.id, email: String(u.email).toLowerCase(), admin: role === 'admin' || role === 'moderateur' }
}

// Le compte de connexion d'une adresse : créé s'il n'existe pas, puis un jeton
// de connexion à usage unique. Rend le jeton (hashed_token).
async function jetonConnexion(email) {
  const h = { apikey: cleService(), Authorization: 'Bearer ' + cleService(), 'Content-Type': 'application/json' }
  // Déjà inscrite : Supabase refuse (422), c'est attendu.
  await fetch(AUTH + 'admin/users', { method: 'POST', headers: h, body: JSON.stringify({ email, email_confirm: true }) })
  const r = await fetch(AUTH + 'admin/generate_link', { method: 'POST', headers: h, body: JSON.stringify({ type: 'magiclink', email }) })
  const j = await r.json().catch(() => ({}))
  const jeton = j.hashed_token || (j.properties && j.properties.hashed_token)
  if (!r.ok || !jeton) throw new Error('Supabase generate_link : ' + r.status + ' ' + (j.msg || j.message || ''))
  return jeton
}

// Une adresse dans un filtre de la base, sans distinguer majuscules et
// minuscules : ilike sans joker, les jokers de l'adresse neutralisés.
function memeAdresse(email) {
  return 'ilike.' + encodeURIComponent(String(email).replace(/([%_\\])/g, '\\$1'))
}

async function contact(email) {
  return (await B.sb('contacts?email=eq.' + encodeURIComponent(email) + '&select=*'))[0] || null
}

async function ecrireContact(email, valeurs) {
  const corps = Object.assign({ email, maj_le: new Date().toISOString() }, valeurs)
  return (await B.sb('contacts?on_conflict=email', { methode: 'POST', corps, entetes: { Prefer: 'resolution=merge-duplicates,return=representation' } }))[0]
}

// Les codes qu'une famille peut employer : les siens (adresse du code), à
// utiliser, non expirés. Un bon acheté sur le site porte l'adresse de celui
// qui l'offre : il n'est pas employé d'office pour lui (paiement_ref vide).
async function codesDe(email, essai) {
  const auj = new Date().toISOString().slice(0, 10)
  const l = await B.sb('bons_cadeaux?acheteur_email=' + memeAdresse(email) + '&essai=eq.' + !!essai +
    '&statut=eq.paye&solde=gt.0&paiement_ref=is.null&select=id,code,nature,libelle,montant,solde,valable_jusqu&order=valable_jusqu.asc.nullslast,cree_le.asc') || []
  return l.filter(b => !b.valable_jusqu || b.valable_jusqu >= auj)
}

// Les enfants qu'on connaît déjà par les réservations, pour une première visite.
function enfantsDesReservations(ins) {
  const vus = {}, l = []
  ins.forEach(i => {
    const p = String(i.prenom || '').trim()
    if (!p || /^pilote$/i.test(p) || vus[p.toLowerCase()]) return
    vus[p.toLowerCase()] = 1
    l.push({ prenom: p, age: i.age || null })
  })
  return l.slice(0, 8)
}

// Tout ce que la page « Mon compte » affiche.
async function lire(u) {
  const essai = B.config().essai
  const ins = await B.sb('inscriptions?email=' + memeAdresse(u.email) + '&essai=eq.' + essai + '&statut=in.(payee,confirmee)' +
    '&select=id,prenom,nom,age,telephone,montant,code_montant,events(id,date_event,type,circuit_id,resume)&order=created_at.desc') || []
  let c = await contact(u.email)
  if (!c || !c.compte_le) {
    const r = ins[0] || {}
    c = await ecrireContact(u.email, Object.assign({ compte_le: new Date().toISOString() },
      !c ? { nom: r.nom && !/^\d+$/.test(r.nom) ? r.nom : null, telephone: r.telephone || null, enfants: enfantsDesReservations(ins) } : {}))
  }
  const ids = [...new Set(ins.map(i => i.events && i.events.circuit_id).filter(Boolean))]
  const circuits = ids.length ? await B.sb('circuits?id=in.(' + ids.join(',') + ')&select=id,nom') || [] : []
  const nomCircuit = id => (circuits.find(x => x.id === id) || {}).nom || ''
  const auj = new Date().toISOString().slice(0, 10)
  const stage = i => ({ id: i.id, pilote: i.prenom, date: i.events.date_event, formule: i.events.type, lieu: nomCircuit(i.events.circuit_id), resume: i.events.resume || '', montant: Number(i.montant) })
  const avecDate = ins.filter(i => i.events && i.events.date_event)
  return {
    email: u.email, admin: u.admin,
    contact: { prenom: c.prenom, nom: c.nom, telephone: c.telephone, enfants: c.enfants || [], mails: c.mails },
    prochains: avecDate.filter(i => i.events.date_event >= auj).map(stage).sort((a, b) => a.date < b.date ? -1 : 1),
    passes: avecDate.filter(i => i.events.date_event < auj).map(stage),
    codes: (await codesDe(u.email, essai)).map(b => ({ code: b.code, nature: b.nature, libelle: b.libelle, montant: Number(b.montant), solde: Number(b.solde), valable_jusqu: b.valable_jusqu })),
  }
}

// Ce que la famille change elle-même : son choix pour les mails, ses
// coordonnées, ses enfants. Rien d'autre.
async function modifier(u, d) {
  const v = {}
  if (d.mails === 'oui' || d.mails === 'non') { v.mails = d.mails; v.mails_le = new Date().toISOString() }
  ;['prenom', 'nom'].forEach(k => { if (d[k] != null) v[k] = B.texte(d[k], 80) || null })
  if (d.telephone != null) v.telephone = B.texte(d.telephone, 30) || null
  if (Array.isArray(d.enfants)) {
    v.enfants = d.enfants.slice(0, 8).map(e => ({
      prenom: B.texte(e && e.prenom, 40),
      age: Math.max(0, Math.min(99, parseInt(e && e.age, 10) || 0)) || null,
    })).filter(e => e.prenom)
  }
  if (!Object.keys(v).length) return { erreur: 'Rien à changer.' }
  await ecrireContact(u.email, v)
  return { ok: true }
}

module.exports = { utilisateur, jetonConnexion, contact, ecrireContact, codesDe, lire, modifier, memeAdresse }

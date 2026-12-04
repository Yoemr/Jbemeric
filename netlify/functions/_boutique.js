// _boutique.js : l'outillage commun des fonctions de la boutique.
//
// Fiche : docs/chantiers/2026-11-10-boutique.md. Le seul code serveur du site.
// Il tourne chez Netlify, jamais dans le navigateur : c'est ici que vivent la
// clé de service de Supabase et le secret PayPal, lus dans les variables
// d'environnement de Netlify, jamais écrits dans le dépôt.
//
//   SUPABASE_SERVICE_ROLE_KEY  la clé de service (Supabase, Project Settings, API)
//   PAYPAL_CLIENT_ID           l'identifiant de l'application PayPal (public)
//   PAYPAL_SECRET              son secret
//   PAYPAL_ENV                 « sandbox » pour les essais, « live » pour le réel
//
// Tant que l'une manque, la boutique se déclare éteinte (paiement-config) et
// le site garde son bouton vers le formulaire de contact.
//
// ── Essai et réel (fiche 2026-12-03-reservation-essai-et-reel) ─────────────
// Le site en production (jbemeric.com) vend pour de vrai : PayPal « live »
// exigé. Toute autre version (branche essai, aperçu) est un essai : PayPal
// « sandbox » exigé, et tout ce qu'elle écrit porte essai = true. Un réglage
// qui ne concorde pas avec le site ferme la boutique : jamais de vrai argent
// sur un essai, jamais un faux paiement sur jbemeric.com.

const SB = 'https://fyaybxamuabawerqzuud.supabase.co/rest/v1/'

// Le contexte Netlify, écrit à la construction par outil-dev/contexte.js :
// CONTEXT n'existe pas quand la fonction tourne.
function contexte() {
  try { return require('./_contexte.json').contexte } catch (e) { return process.env.CONTEXT || 'local' }
}

function config() {
  const env = process.env
  return {
    sbCle: env.SUPABASE_SERVICE_ROLE_KEY || '',
    ppId: env.PAYPAL_CLIENT_ID || '',
    ppSecret: env.PAYPAL_SECRET || '',
    ppBase: env.PAYPAL_ENV === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com',
    ppEnv: env.PAYPAL_ENV === 'live' ? 'live' : 'sandbox',
    essai: contexte() !== 'production',
  }
}
function concorde() { const c = config(); return c.essai ? c.ppEnv === 'sandbox' : c.ppEnv === 'live' }
function active() { const c = config(); return !!(c.sbCle && c.ppId && c.ppSecret) && concorde() }

function reponse(statut, corps) {
  return { statusCode: statut, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(corps) }
}

// Supabase avec la clé de service : la seule voie d'écriture des paiements.
async function sb(chemin, options) {
  options = options || {}
  const c = config()
  const r = await fetch(SB + chemin, {
    method: options.methode || 'GET',
    headers: Object.assign({ apikey: c.sbCle, Authorization: 'Bearer ' + c.sbCle, 'Content-Type': 'application/json', Prefer: 'return=representation' }, options.entetes || {}),
    body: options.corps ? JSON.stringify(options.corps) : undefined,
  })
  const texte = await r.text()
  if (!r.ok) throw new Error('Base : ' + r.status + ' ' + texte)
  return texte ? JSON.parse(texte) : null
}

async function paypalJeton() {
  const c = config()
  const r = await fetch(c.ppBase + '/v1/oauth2/token', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + Buffer.from(c.ppId + ':' + c.ppSecret).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
  })
  const j = await r.json()
  if (!r.ok || !j.access_token) throw new Error('PayPal refuse la connexion')
  return j.access_token
}

async function paypal(chemin, corps) {
  const c = config()
  const jeton = await paypalJeton()
  const r = await fetch(c.ppBase + chemin, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + jeton, 'Content-Type': 'application/json' },
    body: corps ? JSON.stringify(corps) : undefined,
  })
  const j = await r.json()
  if (!r.ok) throw new Error('PayPal : ' + r.status + ' ' + (j.message || j.name || ''))
  return j
}

// Lecture seule : l'historique du compte PayPal (encaissements, remboursements).
// API « Transaction Search » : 31 jours au plus par appel, données avec
// quelques heures de retard. Il faut que l'application PayPal ait la
// permission « Transaction search » (developer.paypal.com, Apps, Features).
async function paypalLire(chemin) {
  const c = config()
  const jeton = await paypalJeton()
  const r = await fetch(c.ppBase + chemin, { headers: { Authorization: 'Bearer ' + jeton, 'Content-Type': 'application/json' } })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error('PayPal : ' + r.status + ' ' + (j.message || j.name || ''))
  return j
}

// Le jeton d'une session du tableau de bord est-il celui d'un administrateur ?
// Supabase le vérifie lui-même (fonction est_admin, la même que les règles des
// tables). Sert aux fonctions appelées depuis le tableau de bord.
const CLE_PUBLIQUE = 'sb_publishable_9XPoYkZmVACEtI6UfPRhYg_3RAfWXFD'
async function estAdmin(entete) {
  const jeton = String(entete || '').replace(/^Bearer\s+/i, '')
  if (!jeton || jeton === CLE_PUBLIQUE) return false
  const r = await fetch(SB + 'rpc/est_admin', {
    method: 'POST',
    headers: { apikey: CLE_PUBLIQUE, Authorization: 'Bearer ' + jeton, 'Content-Type': 'application/json' },
    body: '{}',
  })
  return r.ok && (await r.json()) === true
}

// Un montant en euros, au centime, comme PayPal le veut : « 195.00 ».
function euros(n) { return (Math.round(Number(n) * 100) / 100).toFixed(2) }

// Un code de bon cadeau lisible au téléphone : sans 0, O, 1, I ni L.
function codeCadeau() {
  const lettres = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  const octets = require('crypto').randomBytes(8)
  let s = ''
  for (let i = 0; i < 8; i++) s += lettres[octets[i] % lettres.length]
  return 'JB-' + s.slice(0, 4) + '-' + s.slice(4)
}

// La date (avec ses places à jour) et le nom de son circuit, pour les emails.
async function dateEtLieu(eventId) {
  const ev = (await sb('events?id=eq.' + encodeURIComponent(eventId) + '&select=date_event,type,nb_places,nb_inscrits,circuit_id'))[0] || {}
  const c = ev.circuit_id ? (await sb('circuits?id=eq.' + ev.circuit_id + '&select=nom'))[0] : null
  return { ev, lieu: c ? c.nom : '' }
}

function texte(v, max) { return String(v == null ? '' : v).trim().slice(0, max || 200) }
function emailValide(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '')) }

module.exports = { estAdmin, config, active, concorde, contexte, reponse, sb, paypal, paypalLire, euros, codeCadeau, texte, emailValide, dateEtLieu }

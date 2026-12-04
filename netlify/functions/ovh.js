// ovh.js : relais vers l'API OVH, réservé au domaine jbemeric.com et à sa zone DNS.
//
// Yoan, 4 décembre 2026 : que Claude Code agisse sur OVH sans lui. Le compte
// de service OVH « Claude Code » (client OAuth2, politique IAM
// claude-code-jbemeric : domaine et zone DNS jbemeric.com seulement) obtient
// son jeton avec un secret qu'OVH n'accepte que dans le corps de la demande ;
// un relais réseau ne sait pas l'y mettre (docs/07, 2.29). Ce relais garde le
// secret côté Netlify.
//
//   OVH_CLIENT_ID   l'identifiant du compte de service (non secret)
//   OVH_SECRET      son secret (variable secrète, collée par Yoan)
//   OVH_RELAIS_CLE  la clé qu'il faut présenter (en-tête Authorization: Bearer).
//                   Distincte de ASSISTANT_CLE : l'assistant de JB n'a jamais
//                   accès au DNS.
//
//   /api/ovh/domain/jbemeric.com/...       -> https://eu.api.ovh.com/1.0/domain/jbemeric.com/...
//   /api/ovh/domain/zone/jbemeric.com/...  -> https://eu.api.ovh.com/1.0/domain/zone/jbemeric.com/...
// Tout autre chemin est refusé ici, avant même OVH.
const crypto = require('crypto')

const API = 'https://eu.api.ovh.com/1.0/'
const PERMIS = /^domain\/(zone\/)?jbemeric\.com(\/|$)/
let jeton = null, expire = 0

function rep(statut, corps) {
  return { statusCode: statut, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(corps) }
}
function egal(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b))
  return x.length === y.length && crypto.timingSafeEqual(x, y)
}

async function jetonOvh() {
  if (jeton && Date.now() < expire) return jeton
  const r = await fetch('https://www.ovh.com/auth/oauth2/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'client_credentials', scope: 'all', client_id: process.env.OVH_CLIENT_ID, client_secret: process.env.OVH_SECRET }).toString(),
  })
  const j = await r.json().catch(() => ({}))
  if (!r.ok || !j.access_token) throw new Error('OVH refuse le compte de service : ' + (j.error || r.status))
  jeton = j.access_token
  expire = Date.now() + ((j.expires_in || 3600) - 120) * 1000
  return jeton
}

exports.handler = async (event) => {
  const e = process.env
  if (!e.OVH_CLIENT_ID || !e.OVH_SECRET || !e.OVH_RELAIS_CLE) return rep(503, { erreur: 'Relais OVH pas encore réglé (variables manquantes).' })
  const h = event.headers || {}
  const cle = String(h.authorization || h.Authorization || '').replace(/^Bearer\s+/i, '')
  if (!cle || !egal(cle, e.OVH_RELAIS_CLE)) return rep(401, { erreur: 'Clé absente ou fausse.' })

  const chemin = ((event.path || '').split('/ovh/')[1] || '').replace(/^\/+/, '')
  if (!PERMIS.test(chemin) || chemin.includes('..')) return rep(403, { erreur: 'Seuls le domaine jbemeric.com et sa zone DNS sont permis.' })
  const methode = event.httpMethod
  if (!['GET', 'POST', 'PUT', 'DELETE'].includes(methode)) return rep(405, { erreur: 'Méthode non permise.' })

  const q = event.rawQuery || new URLSearchParams(event.queryStringParameters || {}).toString()
  try {
    const r = await fetch(API + chemin + (q ? '?' + q : ''), {
      method: methode,
      headers: { Authorization: 'Bearer ' + (await jetonOvh()), 'Content-Type': 'application/json', Accept: 'application/json' },
      body: methode === 'GET' || methode === 'DELETE' ? undefined : (event.body || undefined),
    })
    const texte = await r.text()
    return { statusCode: r.status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: texte || 'null' }
  } catch (err) {
    return rep(502, { erreur: err.message })
  }
}

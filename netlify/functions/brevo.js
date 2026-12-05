// brevo.js : relais vers l'API Brevo, pour Claude Code, sur une liste fermée.
//
// Même principe que ovh.js : la clé Brevo du site (BREVO_API_KEY) reste chez
// Netlify ; Claude présente sa clé de relais (OVH_RELAIS_CLE, en-tête
// Authorization: Bearer), distincte de celle de l'assistant de JB. Seuls les
// chemins utiles à l'entretien sont permis : les webhooks (réception des
// réponses de JB, fiche 2026-12-04-messages, voie A), les journaux de
// réception, le compte, les expéditeurs et les domaines. Rien qui envoie un
// mail ou touche aux contacts.
const crypto = require('crypto')

const API = 'https://api.brevo.com/v3/'
const PERMIS = /^(webhooks|inbound\/events|account|senders|senders\/domains)(\/|$)/

function rep(statut, corps) {
  return { statusCode: statut, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(corps) }
}
function egal(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b))
  return x.length === y.length && crypto.timingSafeEqual(x, y)
}

exports.handler = async (event) => {
  const e = process.env
  if (!e.BREVO_API_KEY || !e.OVH_RELAIS_CLE) return rep(503, { erreur: 'Relais Brevo pas réglé.' })
  const h = event.headers || {}
  const cle = String(h.authorization || h.Authorization || '').replace(/^Bearer\s+/i, '')
  if (!cle || !egal(cle, e.OVH_RELAIS_CLE)) return rep(401, { erreur: 'Clé absente ou fausse.' })
  const chemin = ((event.path || '').split('/brevo/')[1] || '').replace(/^\/+/, '')
  if (!PERMIS.test(chemin) || chemin.includes('..')) return rep(403, { erreur: 'Chemin non permis.' })
  const methode = event.httpMethod
  if (!['GET', 'POST', 'PUT', 'DELETE'].includes(methode)) return rep(405, { erreur: 'Méthode non permise.' })
  // Un webhook ne se crée que vers le site lui-même.
  if (/^webhooks/.test(chemin) && (methode === 'POST' || methode === 'PUT')) {
    let d = {}
    try { d = JSON.parse(event.body || '{}') } catch (x) { return rep(400, { erreur: 'Corps illisible.' }) }
    if (d.url && !/^https:\/\/([a-z0-9-]+--)?(jbemeric\.com|jbemeric-site\.netlify\.app)\//.test(d.url)) return rep(403, { erreur: 'Un webhook ne peut viser que le site.' })
  }
  const q = event.rawQuery || new URLSearchParams(event.queryStringParameters || {}).toString()
  try {
    const r = await fetch(API + chemin + (q ? '?' + q : ''), {
      method: methode,
      headers: { 'api-key': e.BREVO_API_KEY, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: methode === 'GET' || methode === 'DELETE' ? undefined : (event.body || undefined),
    })
    const texte = await r.text()
    return { statusCode: r.status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: texte || 'null' }
  } catch (x) {
    return rep(502, { erreur: x.message })
  }
}

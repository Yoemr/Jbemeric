// message-repondre.js : l'onglet Messages du tableau de bord lit une
// conversation et répond au client. Fiche docs/chantiers/2026-12-04-messages.md.
//
// Réservé à un administrateur : le jeton de sa session est vérifié par
// Supabase lui-même (fonction est_admin, la même que les règles des tables).
//
//   POST { id, action: 'lire' }                    -> { message, echanges }
//   POST { id, action: 'apercu', texte }           -> { a, objet, texte }
//   POST { id, action: 'envoyer', texte }          -> { ok, a, objet, texte }
const B = require('./_boutique')
const M = require('./_messages')

const SB = 'https://fyaybxamuabawerqzuud.supabase.co/rest/v1/'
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

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') return B.reponse(405, { erreur: 'POST seulement.' })
  const h = event.headers || {}
  if (!(await estAdmin(h.authorization || h.Authorization))) return B.reponse(401, { erreur: 'Réservé à l\'administrateur.' })
  let d
  try { d = JSON.parse(event.body || '{}') } catch (e) { return B.reponse(400, { erreur: 'Demande illisible.' }) }
  if (!d.id) return B.reponse(400, { erreur: 'Quel message ?' })
  try {
    if (d.action === 'lire') {
      const c = await M.conversation(d.id)
      return c ? B.reponse(200, c) : B.reponse(404, { erreur: 'Message introuvable.' })
    }
    if (d.action === 'apercu' || d.action === 'envoyer') {
      const r = await M.repondre(d.id, d.texte, 'tableau', d.action === 'apercu')
      return B.reponse(r.erreur ? 400 : 200, r)
    }
    return B.reponse(400, { erreur: 'Action inconnue.' })
  } catch (e) {
    return B.reponse(500, { erreur: e.message })
  }
}

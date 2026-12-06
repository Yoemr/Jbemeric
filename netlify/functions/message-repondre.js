// message-repondre.js : l'onglet Messages du tableau de bord lit une
// conversation et répond au client. Fiche docs/chantiers/2026-12-04-messages.md.
//
// Réservé à un administrateur : le jeton de sa session est vérifié par
// Supabase lui-même (fonction est_admin, la même que les règles des tables).
//
//   POST { id, action: 'lire' }                    -> { message, echanges }
//   POST { id, action: 'apercu', texte }           -> { a, objet, texte }
//   POST { id, action: 'envoyer', texte }          -> { ok, a, objet, texte }
//   POST { stage, action: 'familles-apercu', texte }  -> { nombre, a, objet, texte }
//   POST { stage, action: 'familles-envoyer', texte } -> { ok, envoyes, rates, ... }
const B = require('./_boutique')
const M = require('./_messages')

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') return B.reponse(405, { erreur: 'POST seulement.' })
  const h = event.headers || {}
  if (!(await B.estAdmin(h.authorization || h.Authorization))) return B.reponse(401, { erreur: 'Réservé à l\'administrateur.' })
  let d
  try { d = JSON.parse(event.body || '{}') } catch (e) { return B.reponse(400, { erreur: 'Demande illisible.' }) }
  try {
    if (d.action === 'familles-apercu' || d.action === 'familles-envoyer') {
      if (!d.stage) return B.reponse(400, { erreur: 'Quel stage ?' })
      const r = await M.ecrireAuxFamilles(d.stage, d.texte, d.action === 'familles-apercu')
      return B.reponse(r.erreur ? 400 : 200, r)
    }
    if (!d.id) return B.reponse(400, { erreur: 'Quel message ?' })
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

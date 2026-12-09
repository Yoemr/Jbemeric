// avoirs.js : le tableau de bord clôture un stage et crée des codes.
// Fiche docs/chantiers/2026-12-09-bons-et-avoirs.md. Le calcul vit dans _avoirs.js,
// partagé avec l'assistant de JB.
//
// Réservé à un administrateur (jeton de session vérifié par Supabase, est_admin).
//
//   POST { action: 'bilan', stage }       -> ce que la clôture créerait, sans rien écrire
//   POST { action: 'cloturer', stage }    -> clôture, avoirs créés et envoyés
//   POST { action: 'creer-code', montant, nature: 'offert'|'achete', pour, email?, message? }
const B = require('./_boutique')
const A = require('./_avoirs')

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') return B.reponse(405, { erreur: 'POST seulement.' })
  const h = event.headers || {}
  if (!(await B.estAdmin(h.authorization || h.Authorization))) return B.reponse(401, { erreur: 'Réservé à l\'administrateur.' })
  let d
  try { d = JSON.parse(event.body || '{}') } catch (e) { return B.reponse(400, { erreur: 'Demande illisible.' }) }
  try {
    if (d.action === 'bilan' || d.action === 'cloturer') {
      if (!d.stage) return B.reponse(400, { erreur: 'Quel stage ?' })
      if (d.action === 'bilan') {
        const b = await A.bilan(d.stage)
        return B.reponse(b.erreur ? 404 : 200, b.erreur ? b : Object.assign(b, { texte: A.bilanEnClair(b) }))
      }
      const r = await A.cloturer(d.stage)
      return B.reponse(r.erreur ? 409 : 200, r.erreur ? r : Object.assign(r, { texte: A.bilanEnClair(r.bilan) }))
    }
    if (d.action === 'creer-code') {
      const r = await A.creerCode(d, B.config().essai)
      return B.reponse(r.erreur ? 400 : 200, r)
    }
    return B.reponse(400, { erreur: 'Action inconnue.' })
  } catch (e) {
    console.error('[avoirs]', e.message)
    return B.reponse(500, { erreur: e.message })
  }
}

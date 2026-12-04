// tache.js : les tâches de JB, côté tableau de bord et côté agent ChatGPT.
// Fiche docs/chantiers/2026-12-04-taches-pour-jb.md.
//
//   POST { action: 'lien', id }                       administrateur -> { url }
//   POST { action: 'creer', titre, pourquoi, duree, consignes }   administrateur
//   POST { action: 'rendre', id, j, statut, compte_rendu }        l'agent, par
//        le lien signé de admin/tache.html (statut : faite ou bloquee)
//   GET  ?t=<id>&j=<sceau>                            le titre, pour la page
const B = require('./_boutique')
const T = require('./_taches')

function base(event) {
  const h = event.headers || {}
  const hote = h['x-forwarded-host'] || h.host
  return hote ? 'https://' + hote : undefined
}

exports.handler = async (event) => {
  try {
    if (event.httpMethod === 'GET') {
      const q = event.queryStringParameters || {}
      if (!T.jetonValable(q.t, q.j)) return B.reponse(403, { erreur: 'Lien invalide.' })
      const t = await T.lire(q.t)
      return t ? B.reponse(200, { titre: t.titre, statut: T.ETATS[t.statut], rendue: !!t.rendue_le }) : B.reponse(404, { erreur: 'Tâche introuvable.' })
    }
    if (event.httpMethod !== 'POST') return B.reponse(405, { erreur: 'POST ou GET.' })
    let d
    try { d = JSON.parse(event.body || '{}') } catch (e) { return B.reponse(400, { erreur: 'Demande illisible.' }) }

    if (d.action === 'rendre') {
      if (!T.jetonValable(d.id, d.j)) return B.reponse(403, { erreur: 'Lien invalide.' })
      const t = await T.lire(d.id)
      if (!t) return B.reponse(404, { erreur: 'Tâche introuvable.' })
      // À usage unique : une tâche faite ne se rouvre pas par ce lien.
      if (t.statut === 'faite' || t.statut === 'annulee') return B.reponse(409, { erreur: 'Cette tâche est déjà ' + T.ETATS[t.statut] + '.' })
      if (d.statut !== 'faite' && d.statut !== 'bloquee') return B.reponse(400, { erreur: 'État : faite ou bloquee.' })
      if (String(d.compte_rendu || '').trim().length < 10) return B.reponse(400, { erreur: 'Le compte rendu est trop court.' })
      const r = await T.changer(t.id, d.statut, d.compte_rendu)
      return B.reponse(r.erreur ? 400 : 200, r)
    }

    const h = event.headers || {}
    if (!(await B.estAdmin(h.authorization || h.Authorization))) return B.reponse(401, { erreur: 'Réservé à l\'administrateur.' })
    if (d.action === 'lien') {
      const t = await T.lire(d.id)
      return t ? B.reponse(200, { url: T.lienChatGPT(t, base(event)) }) : B.reponse(404, { erreur: 'Tâche introuvable.' })
    }
    if (d.action === 'creer') {
      const r = await T.creer(d, base(event))
      return B.reponse(r.erreur ? 400 : 200, r)
    }
    return B.reponse(400, { erreur: 'Action inconnue.' })
  } catch (e) {
    return B.reponse(500, { erreur: e.message })
  }
}

// compte.js : la page « Mon compte » des familles (compte.html).
// Fiche docs/chantiers/2026-12-10-espace-compte-client.md. Le travail est dans _compte.js.
//
//   POST { action: 'lien', email }      -> envoie le lien de connexion (sans session)
//   POST { action: 'lire' }             -> tout ce que la page affiche (session exigée)
//   POST { action: 'modifier', ... }    -> mails, prenom, nom, telephone, enfants (session exigée)
const B = require('./_boutique')
const C = require('./_compte')
const E = require('./_emails')

// Le lien ramène sur le site qui l'a envoyé (jbemeric.com, ou le site d'essai
// pour un essai), jamais ailleurs.
function site(event) {
  const h = String((event.headers || {}).host || '').toLowerCase()
  if (/^([a-z0-9-]+--)?jbemeric-site\.netlify\.app$|^jbemeric\.com$/.test(h)) return 'https://' + h
  return process.env.URL_SITE || 'https://jbemeric.com'
}

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') return B.reponse(405, { erreur: 'POST seulement.' })
  let d
  try { d = JSON.parse(event.body || '{}') } catch (e) { return B.reponse(400, { erreur: 'Demande illisible.' }) }
  try {
    if (d.action === 'lien') {
      const email = B.texte(d.email, 120).toLowerCase()
      if (!B.emailValide(email)) return B.reponse(400, { erreur: 'Cette adresse mail ne semble pas complète.' })
      // Pas plus d'un lien par minute pour une même adresse.
      const c = await C.contact(email)
      if (c && c.lien_le && Date.now() - new Date(c.lien_le).getTime() < 60000) return B.reponse(429, { erreur: 'Un lien vient de partir à cette adresse. Regardez vos mails, ou réessayez dans une minute.' })
      await C.ecrireContact(email, { lien_le: new Date().toISOString() })
      const jeton = await C.jetonConnexion(email)
      const r = await E.lienCompte(email, site(event) + '/compte.html?lien=' + encodeURIComponent(jeton))
      if (r !== 'envoye') return B.reponse(502, { erreur: 'Le mail n\'a pas pu partir. Réessayez, ou appelez JB au 06 60 18 87 87.' })
      return B.reponse(200, { ok: true })
    }
    const h = event.headers || {}
    const u = await C.utilisateur(h.authorization || h.Authorization)
    if (!u) return B.reponse(401, { erreur: 'Votre connexion a expiré. Demandez un nouveau lien.' })
    if (d.action === 'lire') return B.reponse(200, await C.lire(u))
    if (d.action === 'modifier') {
      const r = await C.modifier(u, d)
      return B.reponse(r.erreur ? 400 : 200, r)
    }
    return B.reponse(400, { erreur: 'Action inconnue.' })
  } catch (e) {
    console.error('[compte]', e.message)
    return B.reponse(500, { erreur: 'Le site n\'a pas pu répondre. Réessayez dans un instant.' })
  }
}

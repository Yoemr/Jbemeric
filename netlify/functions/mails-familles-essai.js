// mails-familles-essai : jouer les mails automatiques aux familles sur le
// site d'essai, puisque Netlify n'y lance pas les fonctions planifiées.
//
// /.netlify/functions/mails-familles-essai?quoi=rappel&date=2027-06-15
// (quoi : rappel ou avis). Seuls les stages d'essai comptent, et chaque mail
// part à l'adresse d'essai (EMAIL_YOAN) avec [ESSAI] dans l'objet et, en
// bas, l'adresse de la famille à qui il serait parti. Aucune famille réelle
// ne peut recevoir un mail d'ici. En production, cette fonction ne répond rien.
const B = require('./_boutique')
const F = require('./mails-familles')

exports.handler = async (event) => {
  if (!B.config().essai) return B.reponse(404, { erreur: 'Rien ici.' })
  const q = event.queryStringParameters || {}
  const quoi = q.quoi === 'avis' ? 'avis' : 'rappel'
  const date = /^\d{4}-\d{2}-\d{2}$/.test(q.date || '') ? q.date : F.jour(quoi === 'rappel' ? 1 : -1)
  const a = process.env.EMAIL_YOAN
  if (!a) return B.reponse(503, { erreur: 'Aucune adresse d\'essai réglée (EMAIL_YOAN).' })
  try {
    return B.reponse(200, { quoi, date, stages: await F.envoyerPour(quoi, date, { a }) })
  } catch (e) {
    console.error('[mails-familles-essai]', e.message)
    return B.reponse(502, { erreur: e.message })
  }
}

// publications-google : chaque nuit, une publication « Événement » sur la
// fiche Google pour chaque date de stage karting ouverte, et le retrait de
// celles dont la date a disparu (travail dans _publications.js). Planifiée
// dans netlify.toml ; ne tourne qu'en production.
const B = require('./_boutique')
const P = require('./_publications')

exports.handler = async () => {
  if (B.config().essai) return { statusCode: 200, body: 'essai : rien' }
  try {
    const r = await P.synchroniser(true)
    console.log('[publications-google]', JSON.stringify(r))
    return { statusCode: 200, body: r.message || r.erreur }
  } catch (e) {
    console.error('[publications-google]', e.message)
    return { statusCode: 200, body: 'échec' }
  }
}

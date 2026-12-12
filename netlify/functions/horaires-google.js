// horaires-google : chaque nuit, ouvre sur la fiche Google les dimanches de
// stage (fiche docs/chantiers/2026-12-11-horaires-google.md, travail dans
// _horaires.js). Planifiée dans netlify.toml ; ne tourne qu'en production.
const B = require('./_boutique')
const H = require('./_horaires')

exports.handler = async () => {
  if (B.config().essai) return { statusCode: 200, body: 'essai : rien' }
  try {
    const r = await H.synchroniser(true)
    console.log('[horaires-google]', JSON.stringify(r))
    return { statusCode: 200, body: r.message || r.erreur }
  } catch (e) {
    console.error('[horaires-google]', e.message)
    return { statusCode: 200, body: 'échec' }
  }
}

// photo-circuits : pose une photo libre de droits sur chaque circuit qui n'en
// a pas (fiche 2026-12-05-academie-formateur-et-journee, 9 décembre 2026).
//
// Lancée chaque nuit par Netlify (netlify.toml) : un circuit créé dans le
// tableau de bord, par l'assistant ou à la main reçoit sa photo au plus tard
// le lendemain. L'assistant l'appelle aussi dès qu'il crée un circuit.
// Un circuit sans photo libre trouvée garde sa case vide : la carte de la date
// montre alors la photo par défaut du site (dates.js).
const B = require('./_boutique')
const P = require('./_photo-circuit')

exports.handler = async () => {
  try {
    const fait = await P.completer(B.sb)
    return { statusCode: 200, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ok: true, fait }) }
  } catch (e) {
    return { statusCode: 500, body: JSON.stringify({ ok: false, erreur: e.message }) }
  }
}

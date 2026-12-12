// _google.js : l'accès à la fiche Google Business de JB, commun aux fonctions
// qui la lisent (avis-google) ou la modifient (horaires exceptionnels).
//
// Variables Netlify (docs/chantiers/2026-11-29-avis-google-tripadvisor.md) :
//   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET   le client OAuth du projet Google Cloud
//   GOOGLE_REFRESH_TOKEN                     jeton du compte de Yoan, administrateur
//                                            de la fiche, portée business.manage
//   GOOGLE_LOCATION                          facultatif : « accounts/…/locations/… »

const NOM_FICHE = /jb\s*emeric/i

async function json(url, options) {
  const r = await fetch(url, options)
  const j = await r.json().catch(() => ({}))
  if (!r.ok) { const e = new Error((j.error && (j.error.message || j.error)) || j.error_description || 'HTTP ' + r.status); e.statut = r.status; throw e }
  return j
}

function actif() {
  const e = process.env
  return !!(e.GOOGLE_CLIENT_ID && e.GOOGLE_CLIENT_SECRET && e.GOOGLE_REFRESH_TOKEN)
}

// Un jeton d'accès frais, et l'en-tête qui le porte.
async function auth() {
  const j = await json('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
      grant_type: 'refresh_token',
    }),
  })
  return { headers: { Authorization: 'Bearer ' + j.access_token } }
}

// Le nom complet de la fiche, « accounts/…/locations/… ».
async function fiche(a) {
  if (process.env.GOOGLE_LOCATION) return process.env.GOOGLE_LOCATION
  const comptes = (await json('https://mybusinessaccountmanagement.googleapis.com/v1/accounts', a)).accounts || []
  for (const c of comptes) {
    const fiches = (await json('https://mybusinessbusinessinformation.googleapis.com/v1/' + c.name +
      '/locations?readMask=name,title&pageSize=100', a)).locations || []
    const f = fiches.find(x => NOM_FICHE.test(x.title || '')) || (comptes.length === 1 && fiches.length === 1 && fiches[0])
    if (f) return c.name + '/' + f.name
  }
  throw new Error('fiche JB EMERIC introuvable dans les comptes de ce jeton')
}

module.exports = { json, actif, auth, fiche }

// avis-google : les vrais avis Google de JB, lus en direct.
//
// Demande de Yoan, 12 novembre 2026 : « les vrais, pas de copier-coller ».
// Deux sources possibles, la première disponible l'emporte :
//
// 1. L'API Google Business Profile (retenue le 29 novembre 2026, D-222) :
//    gratuite, sans carte bancaire, tous les avis. Elle lit la fiche avec le
//    compte propriétaire, par un jeton OAuth.
//      GOOGLE_CLIENT_ID       identifiant du client OAuth (projet jb-emeric-site)
//      GOOGLE_CLIENT_SECRET   secret de ce client
//      GOOGLE_REFRESH_TOKEN   jeton du compte propriétaire, portée business.manage
//      GOOGLE_LOCATION        facultatif : « accounts/…/locations/… », sinon
//                             la fiche est cherchée par son nom
//    Google ne donne pas l'adresse d'un avis précis : le clic ouvre la fiche.
//
// 2. L'API Places (D-219), en repli si Google refuse l'accès ci-dessus.
//    Carte bancaire obligatoire, cinq avis au plus, lien vers chaque avis.
//      GOOGLE_PLACES_KEY, GOOGLE_PLACE_ID
//
// La réponse est gardée sept jours par le réseau de Netlify : une lecture par
// semaine, plus une après chaque publication (Netlify vide son cache), loin
// des quotas gratuits (décision du 29 novembre 2026). Sans variables, la
// fonction répond « inactive » et la page garde ses liens vers les fiches.

// La fiche Google de JB (docs/chantiers/2026-11-29-avis-google-tripadvisor.md)
const FICHE = 'https://www.google.com/maps?cid=13338509783129353695'
const NOM_FICHE = /jb\s*emeric/i
const ETOILES = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 }

// L'étape en cours, rendue en cas d'échec (1er décembre 2026) : « jeton » dit
// que Google refuse les identifiants, « comptes » ou « avis » que l'accès à
// l'API n'est pas encore accordé. Aucun secret n'y figure.
let etape = ''

async function json(url, options) {
  const r = await fetch(url, options)
  const j = await r.json().catch(() => ({}))
  if (!r.ok) { const e = new Error((j.error && (j.error.message || j.error)) || j.error_description || 'HTTP ' + r.status); e.statut = r.status; throw e }
  return j
}

// « il y a 3 mois », comme l'écrit Google sur la fiche
function depuis(iso) {
  const jours = Math.floor((Date.now() - new Date(iso).getTime()) / 864e5)
  if (!(jours >= 0)) return ''
  if (jours < 1) return "aujourd'hui"
  if (jours < 7) return 'il y a ' + jours + (jours > 1 ? ' jours' : ' jour')
  if (jours < 30) { const s = Math.floor(jours / 7); return 'il y a ' + s + (s > 1 ? ' semaines' : ' semaine') }
  if (jours < 365) return 'il y a ' + Math.floor(jours / 30) + ' mois'
  const a = Math.floor(jours / 365); return 'il y a ' + a + (a > 1 ? ' ans' : ' an')
}

// Google ajoute sa traduction au texte d'un avis écrit dans une autre langue :
// « (Translated by Google) … (Original) … ». On garde les mots du client.
function texteOriginal(c) {
  c = String(c || '')
  const o = c.indexOf('(Original)')
  if (o !== -1) return c.slice(o + 10).trim()
  const t = c.indexOf('(Translated by Google)')
  return (t > 0 ? c.slice(0, t) : c).trim()
}

async function parBusinessProfile() {
  etape = 'jeton'
  const jeton = await json('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
      grant_type: 'refresh_token',
    }),
  })
  const auth = { headers: { Authorization: 'Bearer ' + jeton.access_token } }

  etape = 'comptes'
  let lieu = process.env.GOOGLE_LOCATION
  if (!lieu) {
    const comptes = (await json('https://mybusinessaccountmanagement.googleapis.com/v1/accounts', auth)).accounts || []
    for (const c of comptes) {
      const fiches = (await json('https://mybusinessbusinessinformation.googleapis.com/v1/' + c.name +
        '/locations?readMask=name,title&pageSize=100', auth)).locations || []
      const f = fiches.find(x => NOM_FICHE.test(x.title || '')) || (comptes.length === 1 && fiches.length === 1 && fiches[0])
      if (f) { lieu = c.name + '/' + f.name; break }
    }
    if (!lieu) throw new Error('fiche JB EMERIC introuvable dans les comptes de ce jeton')
  }

  etape = 'avis'
  let avis = [], page = '', note = null, nombre = 0
  do {
    const j = await json('https://mybusiness.googleapis.com/v4/' + lieu + '/reviews?pageSize=50' +
      (page ? '&pageToken=' + encodeURIComponent(page) : ''), auth)
    avis = avis.concat(j.reviews || [])
    note = j.averageRating ? Math.round(j.averageRating * 10) / 10 : note
    nombre = j.totalReviewCount || nombre
    page = j.nextPageToken
  } while (page && avis.length < 500)

  return {
    note, nombre, lien: FICHE,
    avis: avis.map(a => ({
      auteur: (a.reviewer && !a.reviewer.isAnonymous && a.reviewer.displayName) || 'Client Google',
      photo: (a.reviewer && a.reviewer.profilePhotoUrl) || null,
      profil: null,
      note: ETOILES[a.starRating] || null,
      texte: texteOriginal(a.comment),
      quand: depuis(a.createTime),
      date: a.createTime || null,
      lien: FICHE,
    })).filter(a => a.texte),
  }
}

async function parPlaces() {
  const j = await json('https://places.googleapis.com/v1/places/' + encodeURIComponent(process.env.GOOGLE_PLACE_ID) + '?languageCode=fr', {
    headers: { 'X-Goog-Api-Key': process.env.GOOGLE_PLACES_KEY, 'X-Goog-FieldMask': 'rating,userRatingCount,googleMapsUri,reviews' },
  })
  return {
    note: j.rating || null, nombre: j.userRatingCount || 0, lien: j.googleMapsUri || FICHE,
    avis: (j.reviews || []).map(a => ({
      auteur: (a.authorAttribution && a.authorAttribution.displayName) || 'Client Google',
      photo: (a.authorAttribution && a.authorAttribution.photoUri) || null,
      profil: (a.authorAttribution && a.authorAttribution.uri) || null,
      note: a.rating || null,
      texte: (a.originalText && a.originalText.text) || (a.text && a.text.text) || '',
      quand: a.relativePublishTimeDescription || '',
      date: a.publishTime || null,
      lien: a.googleMapsUri || j.googleMapsUri || FICHE,
    })).filter(a => a.texte),
  }
}

exports.handler = async () => {
  const e = process.env
  const entetes = { 'Content-Type': 'application/json' }
  const source = (e.GOOGLE_CLIENT_ID && e.GOOGLE_CLIENT_SECRET && e.GOOGLE_REFRESH_TOKEN) ? parBusinessProfile
    : (e.GOOGLE_PLACES_KEY && e.GOOGLE_PLACE_ID) ? parPlaces : null
  if (!source) return { statusCode: 200, headers: entetes, body: JSON.stringify({ active: false }) }
  try {
    const d = await source()
    return {
      statusCode: 200,
      headers: Object.assign(entetes, { 'Cache-Control': 'public, max-age=3600', 'Netlify-CDN-Cache-Control': 'public, max-age=604800, stale-while-revalidate=86400' }),
      body: JSON.stringify(Object.assign({ active: true, source: 'Google' }, d)),
    }
  } catch (err) {
    console.error('[avis-google]', err.message)
    return { statusCode: 502, headers: entetes, body: JSON.stringify({ active: false, erreur: 'Google ne répond pas', etape: etape, statut: err.statut || null, detail: String(err.message || '').slice(0, 160) }) }
  }
}

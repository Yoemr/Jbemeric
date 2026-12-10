// _photo-circuit.js : une photo libre de droits pour un circuit.
//
// Demande de Yoan, 9 décembre 2026 : chaque date montre une photo. Si JB n'en
// a pas mis, c'est celle du circuit. Les circuits déjà en base en ont reçu
// une ; un circuit ajouté plus tard (tableau de bord ou assistant ChatGPT) en
// reçoit une tout seul, que JB peut remplacer.
//
// La source est Wikimedia Commons, la banque de photos libres que Google
// montre avec le filtre « licences Creative Commons ». Seules les licences qui
// permettent la réutilisation sont gardées, et le crédit (auteur, licence) est
// rangé à côté pour être affiché sous la photo.
//
// Utilisé par photo-circuits.js (passage quotidien) et assistant.js (création
// d'un circuit). Sans dépendance : fetch de Node 18.

const API = 'https://commons.wikimedia.org/w/api.php'
// Les licences acceptées, lues dans LicenseShortName.
const SUJET = /(circuit|kart|piste|track|raceway|racing|course|grand prix|gp\b|autodrom|ring\b|virage|paddock|stand)/i
const LIBRE = /^(cc[ -]?by(-sa)?[ -]?\d|cc0|public domain|domaine public|pd\b|cc[ -]?by(-sa)?$)/i

function sansBalises(s) {
  return String(s || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

// Les mots qui ne disent rien du lieu : « circuit de Brignoles » se cherche
// « Brignoles ».
function motsDuLieu(nom) {
  return String(nom || '').replace(/\b(circuit|karting|kart|piste|du|de|des|la|le|d'|l')\b/gi, ' ').replace(/[^\p{L}\p{N}' -]/gu, ' ').replace(/\s+/g, ' ').trim()
}

const pause = ms => new Promise(r => setTimeout(r, ms))

async function chercherUne(requete, essai) {
  const u = API + '?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=12' +
    '&gsrsearch=' + encodeURIComponent(requete + ' filetype:bitmap') +
    '&prop=imageinfo&iiprop=url|extmetadata|size|mime&iiurlwidth=1280&origin=*'
  const r = await fetch(u, { headers: { 'User-Agent': 'site-ecole-pilotage/1.0' } })
  if (r.status === 429 && !(essai > 2)) { await pause(5000 * ((essai || 0) + 1)); return chercherUne(requete, (essai || 0) + 1) }
  if (!r.ok) throw new Error('Commons HTTP ' + r.status)
  const j = await r.json()
  const pages = Object.values((j.query && j.query.pages) || {}).sort((a, b) => (a.index || 0) - (b.index || 0))
  for (const p of pages) {
    // Le titre du fichier doit parler de piste : la recherche de Commons est
    // large, et « Circuit de Brignoles » rendait une photo de canards du village.
    if (!SUJET.test(p.title || '')) continue
    if (/crash|accident|incendie|fire|feu\b|wreck|map|plan|layout|trac[eé]\b/i.test(p.title || '')) continue
    const ii = (p.imageinfo || [])[0]
    if (!ii || !ii.thumburl) continue
    if (ii.mime !== 'image/jpeg') continue   // une photo : les plans de circuit sont en PNG ou SVG
    if ((ii.width || 0) < 800 || (ii.width || 0) < (ii.height || 0)) continue   // une photo en largeur, assez grande
    const m = ii.extmetadata || {}
    const licence = sansBalises(m.LicenseShortName && m.LicenseShortName.value)
    if (!LIBRE.test(licence)) continue
    const auteur = sansBalises(m.Artist && m.Artist.value) || 'auteur inconnu'
    return {
      photo: String(ii.thumburl).split('?')[0],
      photo_credit: 'Photo : ' + auteur + ', ' + licence + ', Wikimedia Commons',
      source: ii.descriptionurl,
    }
  }
  return null
}

// Une photo pour un circuit, ou null. Plusieurs essais, du plus précis au plus large.
async function chercher(nom) {
  const lieu = motsDuLieu(nom)
  const essais = [nom, lieu + ' circuit', lieu + ' karting'].filter((x, i, t) => x && t.indexOf(x) === i)
  for (const q of essais) {
    const t = await chercherUne(q)
    if (t) return t
    await pause(1500)   // Commons refuse les rafales (HTTP 429)
  }
  return null
}

// Pose une photo sur les circuits qui n'en ont pas (un seul si id est donné).
// sb : la fonction d'accès à la base de _boutique.js, avec la clé de service.
async function completer(sb, id) {
  const filtre = 'circuits?photo=is.null&select=id,nom' + (id ? '&id=eq.' + encodeURIComponent(id) : '')
  const liste = (await sb(filtre)) || []
  const fait = []
  for (const c of liste) {
    try {
      const t = await chercher(c.nom)
      if (!t) { fait.push({ id: c.id, nom: c.nom, photo: null }); continue }
      await sb('circuits?id=eq.' + c.id, { methode: 'PATCH', corps: { photo: t.photo, photo_credit: t.photo_credit } })
      fait.push({ id: c.id, nom: c.nom, photo: t.photo })
      await pause(1500)
    } catch (e) {
      fait.push({ id: c.id, nom: c.nom, erreur: e.message })
    }
  }
  return fait
}

module.exports = { chercher, completer }

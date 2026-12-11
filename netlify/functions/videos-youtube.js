// videos-youtube : les dernières vidéos karting de la chaîne de JB.
//
// Demande de Yoan, 6 décembre 2026 : la section vidéos de l'Académie doit
// suivre la chaîne toute seule. YouTube publie pour chaque chaîne un flux
// public (les 15 dernières vidéos), sans clé ni quota. La fonction le lit,
// garde les vidéos dont le titre parle de karting, nettoie les titres
// (mots-dièse) et écarte les titres vides (« Untitled video ») et rend la liste, la plus récente en tête.
//
// videos.js s'en sert pour un conteneur qui porte data-videos-direct. Sans
// réponse, ou sans vidéo karting dans le flux, la page garde la liste écrite
// dans site-data.js. La réponse est gardée un jour par le réseau de Netlify.
//
// ?tout=1 : toutes les vidéos de la chaîne, karting ou non (le Paddock, décision
// de Yoan du 11 décembre 2026 : « les dernières vidéos de la chaîne qui se
// mettent à jour seules »).

const CHAINE = 'UCMTQjYff8llakx2twVNH2SA'
const KARTING = /kart/i
const ECARTER = /en direct|\blive\b/i

function texte(x) {
  return x.replace(/<!\[CDATA\[|\]\]>/g, '')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
}

function propre(titre) {
  return titre.replace(/#\S+/g, '').replace(/\s*\|\s*$/, '').replace(/\s{2,}/g, ' ').trim()
}

function lire(xml, tout) {
  const out = []
  const entrees = xml.split('<entry>').slice(1)
  for (const e of entrees) {
    const id = (e.match(/<yt:videoId>([^<]+)</) || [])[1]
    const brut = texte((e.match(/<title>([^<]*)<\/title>/) || [])[1] || '')
    if (!id || (!tout && !KARTING.test(brut)) || ECARTER.test(brut) || /^untitled/i.test(brut)) continue
    const titre = propre(brut)
    if (titre.length < 8) continue
    out.push({
      id,
      titre,
      theme: /trajectoire/i.test(brut) ? 'trajectoires' : 'karting',
      court: /\/shorts\//.test(e),
      date: (e.match(/<published>([^<]+)</) || [])[1] || null
    })
  }
  // Les vidéos longues d'abord : la première se montre en grand, un format
  // vertical (Shorts) y serait coupé.
  return out.filter(v => !v.court).concat(out.filter(v => v.court))
}

exports.handler = async (event) => {
  const tout = !!(event && event.queryStringParameters && event.queryStringParameters.tout)
  const entetes = { 'Content-Type': 'application/json; charset=utf-8' }
  try {
    const r = await fetch('https://www.youtube.com/feeds/videos.xml?channel_id=' + CHAINE)
    if (!r.ok) throw new Error('HTTP ' + r.status)
    const videos = lire(await r.text(), tout)
    return {
      statusCode: 200,
      headers: Object.assign(entetes, { 'Cache-Control': 'public, max-age=3600', 'Netlify-CDN-Cache-Control': 'public, max-age=86400, stale-while-revalidate=86400' }),
      body: JSON.stringify({ active: true, videos })
    }
  } catch (err) {
    return { statusCode: 502, headers: entetes, body: JSON.stringify({ active: false, erreur: String(err.message || err).slice(0, 160) }) }
  }
}

exports.lire = lire

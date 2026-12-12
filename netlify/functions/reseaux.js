// reseaux : les dernières publications de JB sur ses réseaux, pour le Paddock.
//
// Fiche docs/chantiers/2026-12-12-paddock-reseaux.md, décisions de Yoan du
// 12 décembre 2026 : Instagram, les deux pages Facebook, TikTok ; LinkedIn
// plus tard. Sur le modèle de videos-youtube.js : la page ne parle jamais à
// un réseau, elle lit cette fonction, gardée une heure par Netlify.
//
// Les jetons sont dans la table reseaux_comptes (aucune lecture publique).
// Personne ne les recopie : JB, connecté au tableau de bord, touche
// « Connecter », se connecte au réseau, et le retour les enregistre.
//
//   GET  /api/reseaux                      les publications (public)
//   POST /api/reseaux/connecter/<reseau>   adresse de connexion (JB connecté)
//   GET  /api/reseaux/retour/<reseau>      retour du réseau après connexion
//
// Variables secrètes Netlify : META_APP_ID, META_APP_SECRET (Facebook et
// Instagram), TIKTOK_CLIENT_KEY, TIKTOK_CLIENT_SECRET.

const crypto = require('crypto')
const B = require('./_boutique')

const SITE = 'https://jbemeric.com'
const GRAPH = 'https://graph.facebook.com/v21.0'
const PAR_COMPTE = 6

function retour(reseau) { return SITE + '/api/reseaux/retour/' + reseau }
function court(t, n) { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1) + '…' : t }

async function json(url, options) {
  const r = await fetch(url, options)
  const j = await r.json().catch(() => ({}))
  if (!r.ok || j.error) throw new Error((j.error && (j.error.message || j.error.code)) || ('HTTP ' + r.status))
  return j
}

// ── L'état signé : la connexion ne s'accepte que si JB l'a demandée ────────
function cle(reseau) { return reseau === 'tiktok' ? process.env.TIKTOK_CLIENT_SECRET : process.env.META_APP_SECRET }
function signer(reseau) {
  const t = String(Date.now())
  return t + '.' + crypto.createHmac('sha256', cle(reseau)).update(reseau + t).digest('hex').slice(0, 32)
}
function etatValable(reseau, etat) {
  const [t, s] = String(etat || '').split('.')
  if (!t || !s || Date.now() - Number(t) > 15 * 60e3) return false
  const attendu = crypto.createHmac('sha256', cle(reseau)).update(reseau + t).digest('hex').slice(0, 32)
  return s.length === attendu.length && crypto.timingSafeEqual(Buffer.from(s), Buffer.from(attendu))
}

// ── Lire les publications ──────────────────────────────────────────────────
async function facebook(c) {
  const j = await json(GRAPH + '/' + encodeURIComponent(c.compte_id) + '/posts?fields=message,created_time,full_picture,permalink_url&limit=' + PAR_COMPTE + '&access_token=' + encodeURIComponent(c.jeton))
  return (j.data || []).filter(p => p.message || p.full_picture).map(p => ({
    reseau: 'facebook', compte: c.nom, texte: court(p.message, 220), image: p.full_picture || null, lien: p.permalink_url, date: p.created_time,
  }))
}
async function instagram(c) {
  const j = await json(GRAPH + '/' + encodeURIComponent(c.compte_id) + '/media?fields=caption,media_type,media_url,thumbnail_url,permalink,timestamp&limit=' + PAR_COMPTE + '&access_token=' + encodeURIComponent(c.jeton))
  return (j.data || []).map(p => ({
    reseau: 'instagram', compte: c.nom, texte: court(p.caption, 220), image: p.media_type === 'VIDEO' ? (p.thumbnail_url || null) : (p.media_url || null),
    video: p.media_type === 'VIDEO', lien: p.permalink, date: p.timestamp,
  }))
}
// Un jeton TikTok vaut 24 heures : on le renouvelle avec le jeton de
// rafraîchissement (un an), et on enregistre le nouveau.
async function jetonTiktok(c) {
  if (c.expire_le && new Date(c.expire_le).getTime() - Date.now() > 5 * 60e3) return c.jeton
  const j = await json('https://open.tiktokapis.com/v2/oauth/token/', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_key: process.env.TIKTOK_CLIENT_KEY, client_secret: process.env.TIKTOK_CLIENT_SECRET, grant_type: 'refresh_token', refresh_token: c.jeton_rafraichir }),
  })
  await enregistrer([{ reseau: 'tiktok', compte_id: c.compte_id, nom: c.nom, jeton: j.access_token, jeton_rafraichir: j.refresh_token || c.jeton_rafraichir, expire_le: new Date(Date.now() + j.expires_in * 1000).toISOString() }])
  return j.access_token
}
async function tiktok(c) {
  const jeton = await jetonTiktok(c)
  const j = await json('https://open.tiktokapis.com/v2/video/list/?fields=id,title,video_description,cover_image_url,share_url,create_time', {
    method: 'POST', headers: { Authorization: 'Bearer ' + jeton, 'Content-Type': 'application/json' }, body: JSON.stringify({ max_count: PAR_COMPTE }),
  })
  return ((j.data && j.data.videos) || []).map(v => ({
    reseau: 'tiktok', compte: c.nom, texte: court(v.title || v.video_description, 220), image: v.cover_image_url || null, video: true,
    lien: v.share_url, date: new Date(v.create_time * 1000).toISOString(),
  }))
}
const LECTEURS = { facebook, instagram, tiktok }

async function publications() {
  const comptes = await B.sb('reseaux_comptes?select=reseau,compte_id,nom,jeton,jeton_rafraichir,expire_le&jeton=not.is.null')
  const lots = await Promise.all((comptes || []).filter(c => LECTEURS[c.reseau]).map(c =>
    LECTEURS[c.reseau](c).catch(e => { console.error('[reseaux]', c.reseau, c.nom, e.message); return [] })))
  const liste = [].concat(...lots).filter(p => p.lien).sort((a, b) => String(b.date).localeCompare(String(a.date)))
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=600', 'Netlify-CDN-Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400' },
    body: JSON.stringify({ publications: liste, branches: [...new Set((comptes || []).map(c => c.reseau))] }),
  }
}

// ── Connecter un compte ────────────────────────────────────────────────────
async function enregistrer(lignes) {
  if (!lignes.length) return
  await B.sb('reseaux_comptes?on_conflict=reseau,compte_id', {
    methode: 'POST', corps: lignes.map(l => Object.assign({ maj_le: new Date().toISOString() }, l)),
    entetes: { Prefer: 'resolution=merge-duplicates,return=minimal' },
  })
}

function adresseConnexion(reseau) {
  if (reseau === 'meta') {
    if (!process.env.META_APP_ID || !process.env.META_APP_SECRET) return null
    return 'https://www.facebook.com/v21.0/dialog/oauth?' + new URLSearchParams({
      client_id: process.env.META_APP_ID, redirect_uri: retour('meta'), state: signer('meta'),
      scope: 'pages_show_list,pages_read_engagement,instagram_basic,business_management',
    })
  }
  if (reseau === 'tiktok') {
    if (!process.env.TIKTOK_CLIENT_KEY || !process.env.TIKTOK_CLIENT_SECRET) return null
    return 'https://www.tiktok.com/v2/auth/authorize/?' + new URLSearchParams({
      client_key: process.env.TIKTOK_CLIENT_KEY, redirect_uri: retour('tiktok'), state: signer('tiktok'),
      scope: 'user.info.basic,video.list', response_type: 'code',
    })
  }
  return null
}

// Meta : un jeton de page tiré d'un jeton utilisateur de longue durée
// n'expire pas. Chaque page de JB est enregistrée, avec son Instagram relié.
async function retourMeta(code) {
  const p = { client_id: process.env.META_APP_ID, client_secret: process.env.META_APP_SECRET }
  const bref = await json(GRAPH + '/oauth/access_token?' + new URLSearchParams(Object.assign({ redirect_uri: retour('meta'), code }, p)))
  const long = await json(GRAPH + '/oauth/access_token?' + new URLSearchParams(Object.assign({ grant_type: 'fb_exchange_token', fb_exchange_token: bref.access_token }, p)))
  const pages = await json(GRAPH + '/me/accounts?fields=id,name,access_token,instagram_business_account{id,username}&limit=50&access_token=' + encodeURIComponent(long.access_token))
  const lignes = []
  for (const pg of pages.data || []) {
    lignes.push({ reseau: 'facebook', compte_id: pg.id, nom: pg.name, jeton: pg.access_token, jeton_rafraichir: null, expire_le: null })
    const ig = pg.instagram_business_account
    if (ig) lignes.push({ reseau: 'instagram', compte_id: ig.id, nom: '@' + ig.username, jeton: pg.access_token, jeton_rafraichir: null, expire_le: null })
  }
  await enregistrer(lignes)
  return lignes.map(l => l.reseau + ' ' + l.nom)
}
async function retourTiktok(code) {
  const j = await json('https://open.tiktokapis.com/v2/oauth/token/', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_key: process.env.TIKTOK_CLIENT_KEY, client_secret: process.env.TIKTOK_CLIENT_SECRET, code, grant_type: 'authorization_code', redirect_uri: retour('tiktok') }),
  })
  let nom = 'TikTok'
  try {
    const u = await json('https://open.tiktokapis.com/v2/user/info/?fields=display_name', { headers: { Authorization: 'Bearer ' + j.access_token } })
    nom = (u.data && u.data.user && u.data.user.display_name) || nom
  } catch (e) { /* le nom n'est qu'un libellé */ }
  await enregistrer([{ reseau: 'tiktok', compte_id: j.open_id, nom, jeton: j.access_token, jeton_rafraichir: j.refresh_token, expire_le: new Date(Date.now() + j.expires_in * 1000).toISOString() }])
  return ['tiktok ' + nom]
}

function versGestion(message) {
  return { statusCode: 302, headers: { Location: SITE + '/admin/gestion.html?reseaux=' + encodeURIComponent(message) + '#reseaux', 'Cache-Control': 'no-store' }, body: '' }
}

exports.handler = async (event) => {
  const p = ((event.path || '').split(/\/reseaux/)[1] || '').split('/').filter(Boolean)
  const q = event.queryStringParameters || {}
  try {
    if (!p.length && event.httpMethod === 'GET') return await publications()
    if (p[0] === 'connecter' && event.httpMethod === 'POST') {
      if (!(await B.estAdmin(event.headers.authorization || event.headers.Authorization))) return B.reponse(401, { erreur: 'Réservé à JB, connecté.' })
      const url = adresseConnexion(p[1])
      return url ? B.reponse(200, { url }) : B.reponse(503, { erreur: 'Ce réseau n\'est pas encore branché (application ou clé absente).' })
    }
    if (p[0] === 'retour' && (p[1] === 'meta' || p[1] === 'tiktok')) {
      if (q.error || !q.code) return versGestion('Connexion annulée.')
      if (!etatValable(p[1], q.state)) return versGestion('Connexion expirée, recommencez.')
      const comptes = p[1] === 'meta' ? await retourMeta(q.code) : await retourTiktok(q.code)
      return versGestion(comptes.length ? 'Connecté : ' + comptes.join(', ') + '.' : 'Aucune page trouvée sur ce compte.')
    }
    return B.reponse(404, { erreur: 'Action inconnue.' })
  } catch (e) {
    console.error('[reseaux]', e.message)
    if (p[0] === 'retour') return versGestion('Échec : ' + court(e.message, 120))
    return B.reponse(502, { erreur: court(e.message, 160) })
  }
}

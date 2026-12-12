// dates-html.js : les prochaines dates de stage écrites dans le HTML, à
// chaque mise en ligne.
//
// Lancement Netlify : déclaré dans netlify.toml (production), après
// build-cache.js. Lancement à la main, sans rien écrire dans le dépôt :
//   DATES_HTML_RACINE=<copie du site> node outil-dev/dates-html.js
//
// ── Pourquoi (11 décembre 2026, fiche référencement point 8) ────────────────
// dates.js dessine les dates à chaque visite, en JavaScript. Google les lit
// après coup ; Bing, ChatGPT et les aperçus de lien (WhatsApp, Facebook) ne
// lancent pas le JavaScript et lisaient les cartes d'exemple, « [Jour] [Date]
// [Mois] ». Ce script écrit les mêmes cartes dans chaque liste [data-dates],
// et leur balisage Event dans le <head>. Le dessin vient de
// assets/js/date-carte.js, le même que celui de la page : rien n'est écrit
// deux fois. dates.js redessine ensuite à chaque visite, comme avant.
//
// Sans date à venir, ou si Supabase ne répond pas, les pages restent telles
// quelles. Le script sort toujours en code 0 : une mise en ligne ne doit
// jamais être bloquée par la base (même règle que build-cache.js).
var https = require('https')
var fs    = require('fs')
var path  = require('path')
var C     = require('../assets/js/date-carte.js')

var SB   = process.env.SUPABASE_URL      || 'https://fyaybxamuabawerqzuud.supabase.co'
var KEY  = process.env.SUPABASE_ANON_KEY || 'sb_publishable_9XPoYkZmVACEtI6UfPRhYg_3RAfWXFD'
var ROOT = process.env.DATES_HTML_RACINE ? path.resolve(process.env.DATES_HTML_RACINE) : path.resolve(__dirname, '..')
var IGNORE = ['old', 'node_modules', '.git', 'docs', '.claude', 'outil-dev', 'assets', 'admin']

function lire(chemin) {
  return new Promise(function (ok, ko) {
    https.get(SB + '/rest/v1/' + chemin, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } }, function (res) {
      var data = ''
      res.on('data', function (c) { data += c })
      res.on('end', function () {
        try {
          var j = JSON.parse(data)
          if (!Array.isArray(j)) throw new Error('réponse inattendue : ' + data.slice(0, 200))
          ok(j)
        } catch (e) { ko(e) }
      })
    }).on('error', ko)
  })
}

function pages(dir, rel, out) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (e) {
    var r = rel ? rel + '/' + e.name : e.name
    if (e.isDirectory()) { if (IGNORE.indexOf(e.name) === -1) pages(path.join(dir, e.name), r, out) }
    else if (/\.html$/.test(e.name)) out.push(r)
  })
  return out
}

// La fin de l'élément qui s'ouvre à « debut » : on compte les <div> ouverts
// et fermés à partir de sa balise d'ouverture.
function finDuDiv(html, debut) {
  var re = /<div\b|<\/div>/g
  re.lastIndex = html.indexOf('>', debut) + 1
  var prof = 1, m
  while ((m = re.exec(html))) {
    prof += m[0] === '</div>' ? -1 : 1
    if (prof === 0) return m.index
  }
  return -1
}

function attr(balise, nom) {
  var m = new RegExp('\\s' + nom + '="([^"]*)"').exec(balise)
  return m ? m[1] : null
}

function remplir(html, events, circuits) {
  var annonces = []
  var re = /<div\b[^>]*\sdata-dates="[^"]*"[^>]*>/g
  var m, morceaux = [], dernier = 0
  while ((m = re.exec(html))) {
    var fin = finDuDiv(html, m.index)
    if (fin < 0) continue
    var choix = C.choisir(events, attr(m[0], 'data-dates'), parseInt(attr(m[0], 'data-dates-max'), 10) || 6)
    if (!choix.length) continue
    choix.forEach(function (e) { if (annonces.indexOf(e) === -1) annonces.push(e) })
    var debutContenu = m.index + m[0].length
    morceaux.push(html.slice(dernier, debutContenu),
      '\n      <!-- Écrit par outil-dev/dates-html.js à la mise en ligne, redessiné par dates.js -->\n      ' +
      choix.map(function (e) { return C.carte(e, circuits) }).join('\n      ') + '\n    ')
    dernier = fin
    re.lastIndex = fin
  }
  if (!annonces.length) return null
  morceaux.push(html.slice(dernier))
  html = morceaux.join('')
  // Le balisage Event, que donnees-structurees.js remplace ensuite à la visite.
  var ld = JSON.stringify({ '@context': 'https://schema.org', '@graph': annonces.map(function (e) { return C.evenement(e, circuits) }) }).replace(/</g, '\\u003c')
  html = html.replace('</head>', '<script type="application/ld+json" data-ld="dates">' + ld + '</script>\n</head>')
  return { html: html, n: annonces.length }
}

var auj = new Date().toISOString().slice(0, 10)
Promise.all([
  lire('events?visible_site=eq.true&date_event=gte.' + auj + '&order=date_event.asc&limit=60&select=id,date_event,type,status,prix,nb_places,nb_inscrits,circuit_id,photo'),
  lire('circuits?select=id,nom,photo,photo_credit,region'),
]).then(function (res) {
  // Même tri que dates.js : une date annulée ou close n'est jamais montrée.
  var events = res[0].filter(function (e) { return !/annul|cancel|clos/i.test(e.status || '') })
  var circuits = {}
  res[1].forEach(function (c) { circuits[c.id] = c })
  var n = 0
  pages(ROOT, '', []).forEach(function (rel) {
    var f = path.join(ROOT, rel)
    var html = fs.readFileSync(f, 'utf8')
    if (html.indexOf('data-dates="') === -1) return
    var r = remplir(html, events, circuits)
    if (!r) return
    fs.writeFileSync(f, r.html)
    n++
    console.log('[dates-html] ' + rel + ' : ' + r.n + ' date(s)')
  })
  console.log('[dates-html] ' + events.length + ' date(s) à venir, ' + n + ' page(s) écrite(s)')
}).catch(function (e) {
  console.log('[dates-html] base injoignable, pages laissées telles quelles : ' + e.message)
})

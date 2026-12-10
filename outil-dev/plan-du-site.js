// plan-du-site.js : remet à jour les dates <lastmod> de sitemap.xml.
//
// Passe SEO du 11 décembre 2026 (fiche docs/chantiers/2026-12-11-passe-seo.md) :
// le plan du site gardait des dates d'octobre. Lancé à chaque construction
// Netlify (netlify.toml) et à la main si besoin : pour chaque adresse du plan,
// la date du dernier commit qui a touché la page. Sans historique git (clone
// superficiel), la date déjà écrite est gardée. Sort toujours en code 0 : une
// publication ne doit jamais être bloquée par ce script.
const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')

const RACINE = path.join(__dirname, '..')
const PLAN = path.join(RACINE, 'sitemap.xml')

function fichierDe(adresse) {
  const chemin = new URL(adresse).pathname.replace(/^\//, '')
  return chemin === '' ? 'index.html' : chemin
}

function dateGit(fichier) {
  try {
    const d = execFileSync('git', ['log', '-1', '--format=%cs', '--', fichier], { cwd: RACINE, encoding: 'utf8' }).trim()
    return /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null
  } catch (e) { return null }
}

try {
  let xml = fs.readFileSync(PLAN, 'utf8')
  let changees = 0
  xml = xml.replace(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g, (tout, loc, ancienne) => {
    const d = dateGit(fichierDe(loc))
    if (!d || d === ancienne) return tout
    changees++
    return tout.replace('<lastmod>' + ancienne + '</lastmod>', '<lastmod>' + d + '</lastmod>')
  })
  fs.writeFileSync(PLAN, xml)
  console.log('Plan du site : ' + changees + ' date(s) mise(s) à jour')
} catch (e) {
  console.log('Plan du site : inchangé (' + e.message + ')')
}

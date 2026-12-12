// publication-propre.js : retire les commentaires des fichiers servis au public.
//
// Demande de Yoan, 11 décembre 2026 : dans Chrome, « Afficher le code source »
// montrait nos commentaires de travail (dates, décisions, noms, échanges).
// Ils restent dans le dépôt, où ils servent ; ils ne partent plus en ligne.
//
// Tourne dans la commande de construction Netlify (netlify.toml), sur la copie
// de construction : les fichiers du dépôt ne sont jamais modifiés. Sans
// dépendance. Touche les .html, .css et .js publiés, et les <script> et
// <style> en ligne. Laisse le code serveur (netlify/functions), l'atelier,
// la documentation et les archives, qui ne sont pas servis.
//
//   node outil-dev/publication-propre.js <copie>   (à la main, sur une copie)
//   node outil-dev/publication-propre.js           (Netlify seulement)
//
// Échoue (code 1) si un fichier JavaScript ne se lit plus après nettoyage :
// mieux vaut une construction refusée qu'un site cassé.

const fs = require('fs')
const path = require('path')
const vm = require('vm')

// Sans dossier en argument, il ne tourne que dans la construction Netlify
// (NETLIFY=true) : lancé à la main sur le dépôt, il effacerait nos commentaires.
const RACINE = path.resolve(process.argv[2] || path.join(__dirname, '..'))
if (require.main === module && !process.argv[2] && process.env.NETLIFY !== 'true') {
  console.error('  publication-propre : donner un dossier de copie (ce script ne touche pas le dépôt hors de Netlify).')
  process.exit(1)
}
const EXCLUS = new Set(['.git', '.claude', '.netlify', 'node_modules', 'outil-dev', 'docs', 'old', '_data', 'netlify'])

// ── JavaScript ──────────────────────────────────────────────────────────────
// Après ces signes ou mots, un « / » ouvre une expression régulière ; après un
// nom, un nombre ou une parenthèse fermante, c'est une division.
const AVANT_REGEX = new Set(['return', 'typeof', 'case', 'do', 'else', 'in', 'of', 'new', 'delete', 'void', 'throw', 'instanceof', 'yield', 'await'])

function js(src) {
  let out = '', i = 0, dernier = '', mot = ''
  const pile = [] // profondeur d'accolades des ${ } de gabarits ouverts
  const n = src.length
  const regexPermise = () => {
    if (!dernier) return true
    if (/[A-Za-z0-9_$]/.test(dernier)) return AVANT_REGEX.has(mot)
    return !/[)\]]/.test(dernier)
  }
  function gabarit() { // lit un gabarit `...` à partir de i (après le `)
    while (i < n) {
      const c = src[i]
      if (c === '\\') { out += src.slice(i, i + 2); i += 2; continue }
      if (c === '`') { out += c; i++; dernier = '`'; mot = ''; return }
      if (c === '$' && src[i + 1] === '{') { out += '${'; i += 2; pile.push(0); dernier = '{'; mot = ''; return 'ouvert' }
      out += c; i++
    }
  }
  while (i < n) {
    const c = src[i], d = src[i + 1]
    if (c === '"' || c === "'") {
      let j = i + 1
      while (j < n && src[j] !== c && src[j] !== '\n') j += src[j] === '\\' ? 2 : 1
      out += src.slice(i, j + 1); i = j + 1; dernier = c; mot = ''; continue
    }
    if (c === '`') { out += c; i++; gabarit(); continue }
    if (pile.length && c === '{') { pile[pile.length - 1]++; out += c; i++; dernier = c; mot = ''; continue }
    if (pile.length && c === '}') {
      if (pile[pile.length - 1] === 0) { pile.pop(); out += c; i++; gabarit(); continue }
      pile[pile.length - 1]--; out += c; i++; dernier = c; mot = ''; continue
    }
    if (c === '/' && d === '/') {
      while (i < n && src[i] !== '\n') i++
      continue
    }
    if (c === '/' && d === '*') {
      const f = src.indexOf('*/', i + 2), fin = f < 0 ? n : f + 2
      out += src.slice(i, fin).includes('\n') ? '\n' : ' '
      i = fin; continue
    }
    if (c === '/' && regexPermise()) {
      let j = i + 1, classe = false
      while (j < n && src[j] !== '\n') {
        if (src[j] === '\\') { j += 2; continue }
        if (src[j] === '[') classe = true
        else if (src[j] === ']') classe = false
        else if (src[j] === '/' && !classe) break
        j++
      }
      j++
      while (j < n && /[a-z]/i.test(src[j])) j++
      out += src.slice(i, j); i = j; dernier = '/'; mot = ''; continue
    }
    if (/[A-Za-z0-9_$]/.test(c)) {
      let j = i
      while (j < n && /[A-Za-z0-9_$]/.test(src[j])) j++
      mot = src.slice(i, j); out += mot; i = j; dernier = mot[mot.length - 1]; continue
    }
    if (!/\s/.test(c)) { dernier = c; mot = '' }
    out += c; i++
  }
  return lignes(out)
}

// ── CSS ─────────────────────────────────────────────────────────────────────
function css(src) {
  let out = '', i = 0
  const n = src.length
  while (i < n) {
    const c = src[i]
    if (c === '"' || c === "'") {
      let j = i + 1
      while (j < n && src[j] !== c && src[j] !== '\n') j += src[j] === '\\' ? 2 : 1
      out += src.slice(i, j + 1); i = j + 1; continue
    }
    if (c === '/' && src[i + 1] === '*') {
      const f = src.indexOf('*/', i + 2)
      i = f < 0 ? n : f + 2; out += ' '; continue
    }
    out += c; i++
  }
  return lignes(out)
}

// Les lignes vidées par le retrait des commentaires disparaissent.
function lignes(s) {
  return s.split('\n').map(l => l.replace(/[ \t]+$/, '')).filter((l, k, t) => l || (k > 0 && t[k - 1])).join('\n')
}

// ── HTML ────────────────────────────────────────────────────────────────────
function html(src) {
  let out = '', i = 0
  const bas = src.toLowerCase()
  while (i < src.length) {
    const prochains = ['<!--', '<script', '<style'].map(m => [bas.indexOf(m, i), m]).filter(x => x[0] >= 0).sort((a, b) => a[0] - b[0])
    if (!prochains.length) { out += src.slice(i); break }
    const [p, m] = prochains[0]
    out += src.slice(i, p)
    if (m === '<!--') {
      const f = src.indexOf('-->', p + 4), fin = f < 0 ? src.length : f + 3
      if (src.startsWith('<!--[if', p)) out += src.slice(p, fin) // commentaires conditionnels : gardés
      i = fin; continue
    }
    const balise = m.slice(1)
    const ouv = src.indexOf('>', p), fer = bas.indexOf('</' + balise, ouv)
    if (ouv < 0 || fer < 0) { out += src.slice(p); break }
    const tete = src.slice(p, ouv + 1), corps = src.slice(ouv + 1, fer)
    const type = (/\btype\s*=\s*["']?([^"'\s>]+)/i.exec(tete) || [])[1] || ''
    let propre = corps
    if (balise === 'style') propre = css(corps)
    else if (!/src\s*=/i.test(tete) && (!type || /javascript|module/i.test(type))) propre = js(corps)
    out += tete + propre
    i = fer
  }
  return out.replace(/\n[ \t]*\n(?:[ \t]*\n)+/g, '\n\n')
}

// ── Parcours des fichiers publiés ───────────────────────────────────────────
function fichiers(dossier, liste = []) {
  for (const e of fs.readdirSync(dossier, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!EXCLUS.has(e.name) && !e.name.startsWith('.')) fichiers(path.join(dossier, e.name), liste) }
    else if (/\.(html|css|js)$/.test(e.name)) liste.push(path.join(dossier, e.name))
  }
  return liste
}

// Le nettoyage ne doit jamais rendre illisible un fichier qui se lisait.
// Un module (import, export) se vérifie par « node --check » sur un .mjs.
function lisible(code) {
  try { new vm.Script(code); return true } catch (e) {
    if (!/^\s*(import|export)\b/m.test(code)) return false
    const tmp = path.join(require('os').tmpdir(), 'publication-propre-' + process.pid + '.mjs')
    fs.writeFileSync(tmp, code)
    try { require('child_process').execFileSync(process.execPath, ['--check', tmp], { stdio: 'ignore' }); return true } catch (e2) { return false } finally { fs.unlinkSync(tmp) }
  }
}

module.exports = { js, css, html }

if (require.main === module) {
  let avant = 0, apres = 0, erreurs = 0
  for (const f of fichiers(RACINE)) {
    const src = fs.readFileSync(f, 'utf8')
    const ext = path.extname(f)
    const propre = ext === '.js' ? js(src) : ext === '.css' ? css(src) : html(src)
    if (ext === '.js' && lisible(src) && !lisible(propre)) {
      console.error('  ILLISIBLE après nettoyage : ' + path.relative(RACINE, f)); erreurs++; continue
    }
    avant += src.length; apres += propre.length
    if (propre !== src) fs.writeFileSync(f, propre)
  }
  console.log('  publication-propre : ' + Math.round((avant - apres) / 1024) + ' Ko de commentaires retirés')
  if (erreurs) process.exit(1)
}

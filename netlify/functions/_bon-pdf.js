// _bon-pdf.js : le bon cadeau en PDF, joint au mail (fiche
// docs/chantiers/2026-12-11-mails-familles-et-bon-cadeau.md).
//
// Une feuille A4 en paysage, à plier en deux comme une carte : à droite le
// recto (fond noir, logo, « BON CADEAU »), à gauche le verso karting (formule,
// montant, pour qui, le code, comment réserver). Pliée, la carte se retourne
// comme une page et les deux faces se lisent à l'endroit. Aucune imprimante
// recto verso n'est nécessaire.
//
// Le PDF est écrit à la main, sans bibliothèque : polices standard du PDF
// (Helvetica, Courier), texte en codage WinAnsi, logo en JPEG.
// bonPdf(bon) rend un Buffer. bon : code, libelle, montant, nature,
// beneficiaire, acheteur_nom, message, valable_jusqu.

const D = require('./_bon-pdf-donnees')

const TEL = '06 60 18 87 87'
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
const W = 842, H = 595, M = W / 2 // A4 paysage, pli au milieu
const JAUNE = '1 0.812 0', NOIR = '0.016 0.039 0.118', GRIS = '0.42 0.45 0.56', ENCRE = '0.05 0.08 0.19'

// Le codage WinAnsi (cp1252) des caractères hors latin-1.
const SPECIAUX = { '€': 0x80, '‚': 0x82, '„': 0x84, '…': 0x85, 'Œ': 0x8C, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '–': 0x96, 'œ': 0x9C, 'Ÿ': 0x9F, ' ': 0xA0 }
function octets(t) {
  const r = []
  for (const ch of String(t == null ? '' : t)) {
    const c = ch.codePointAt(0)
    if (SPECIAUX[ch]) r.push(SPECIAUX[ch])
    else if (c >= 32 && c <= 255 && !(c >= 0x80 && c < 0xA0)) r.push(c)
    else if (c === 10 || c === 9) r.push(32)
    else r.push(63) // « ? » pour ce que les polices standard ne savent pas écrire
  }
  return r
}
function chaine(t) {
  return '(' + octets(t).map(c => c === 40 || c === 41 || c === 92 ? '\\' + String.fromCharCode(c) : String.fromCharCode(c)).join('') + ')'
}
function largeur(t, police, corps) {
  if (police === 'C') return octets(t).length * 600 * corps / 1000
  const tab = D.largeurs[police === 'HB' ? 'Helvetica-Bold' : 'Helvetica']
  return octets(t).reduce((s, c) => s + (tab[c - 32] || 556), 0) * corps / 1000
}
// Coupe un texte en lignes d'au plus « max » points.
function lignes(t, police, corps, max) {
  const mots = String(t || '').replace(/\s+/g, ' ').trim().split(' ')
  const res = []
  let l = ''
  mots.forEach(m => {
    const essai = l ? l + ' ' + m : m
    if (largeur(essai, police, corps) <= max || !l) l = essai
    else { res.push(l); l = m }
  })
  if (l) res.push(l)
  return res
}
function euros(n) {
  const v = Math.round(Number(n) * 100) / 100
  return (Number.isInteger(v) ? String(v) : v.toFixed(2).replace('.', ',')) + ' €'
}
function quand(iso) { const d = new Date(String(iso).slice(0, 10) + 'T12:00:00'); return d.getDate() + ' ' + MOIS[d.getMonth()] + ' ' + d.getFullYear() }

function bonPdf(bon) {
  const c = [] // le dessin de la page, opérateur par opérateur
  const texte = (t, x, y, police, corps, couleur) => c.push('BT /' + police + ' ' + corps + ' Tf ' + couleur + ' rg ' + x.toFixed(1) + ' ' + y.toFixed(1) + ' Td ' + chaine(t) + ' Tj ET')
  const centre = (t, x0, x1, y, police, corps, couleur) => texte(t, (x0 + x1 - largeur(t, police, corps)) / 2, y, police, corps, couleur)

  // ── Recto, à droite ─────────────────────────────────────────────────────
  c.push(NOIR + ' rg ' + M + ' 0 ' + M + ' ' + H + ' re f')
  const lw = 300, lh = lw * D.logo.h / D.logo.l
  c.push('q ' + lw + ' 0 0 ' + lh.toFixed(2) + ' ' + (M + (M - lw) / 2) + ' 380 cm /Logo Do Q')
  centre('BON CADEAU', M, W, 290, 'HB', 46, JAUNE)
  c.push(JAUNE + ' rg ' + (M + 150) + ' 270 ' + (M - 300) + ' 3 re f')
  centre('Stage de pilotage karting', M, W, 238, 'H', 16, '1 1 1')
  centre('avec Jean-Baptiste Emeric', M, W, 216, 'H', 16, '1 1 1')
  centre('jbemeric.com', M, W, 50, 'HB', 12, JAUNE)

  // ── Verso, à gauche ─────────────────────────────────────────────────────
  const g = 40, d = M - 40, larg = d - g
  let y = 540
  texte('BON CADEAU', g, y, 'HB', 10, GRIS); y -= 34
  const formule = bon.libelle || 'Bon de ' + euros(bon.montant)
  lignes(formule, 'HB', 20, larg).slice(0, 2).forEach(l => { texte(l, g, y, 'HB', 20, ENCRE); y -= 24 })
  if (bon.libelle) { texte(euros(bon.montant), g, y, 'HB', 20, ENCRE); y -= 24 }
  y -= 8
  // Qui offre, à qui : sur le site, l'acheteur offre au bénéficiaire ; un bon
  // créé par JB est au nom de la personne qui le reçoit.
  const pour = bon.beneficiaire || (bon.nature === 'offert' || bon.nature === 'achete' ? bon.acheteur_nom : '')
  const de = bon.beneficiaire ? bon.acheteur_nom : (bon.nature === 'offert' ? 'Jean-Baptiste Emeric' : '')
  if (pour) { texte('Pour : ' + pour, g, y, 'H', 12, ENCRE); y -= 18 }
  if (de) { texte('De la part de : ' + de, g, y, 'H', 12, ENCRE); y -= 18 }
  if (bon.message) {
    lignes('« ' + bon.message + ' »', 'H', 11, larg).slice(0, 4).forEach(l => { texte(l, g, y, 'H', 11, GRIS); y -= 15 })
  }
  // Le code, en grand dans un cadre jaune.
  y -= 44
  const cc = String(bon.code || ''), cl = largeur(cc, 'C', 24)
  c.push(JAUNE + ' rg ' + g + ' ' + (y - 14) + ' ' + larg + ' 44 re f')
  texte('VOTRE CODE', g + 12, y + 18, 'HB', 8, ENCRE)
  texte(cc, g + (larg - cl) / 2, y - 3, 'C', 24, ENCRE)
  y -= 56
  texte('Pour réserver votre journée', g, y, 'HB', 12, ENCRE); y -= 18
  ;['1. Sur jbemeric.com, choisissez une date de stage karting.',
    '2. Touchez « Réserver » et saisissez ce code : son montant est déduit du prix.',
    '3. S\'il reste un solde, il se garde pour la fois suivante.',
  ].forEach(p => lignes(p, 'H', 10.5, larg).forEach((l, i) => { texte(l, g + (i ? 12 : 0), y, 'H', 10.5, ENCRE); y -= 14 }))
  y -= 6
  texte(bon.valable_jusqu ? 'Valable jusqu\'au ' + quand(bon.valable_jusqu) + '.' : 'Sans durée de validité.', g, y, 'H', 10.5, ENCRE)
  texte('Une question ? Appelez JB au ' + TEL + '.', g, 40, 'H', 10, GRIS)
  // Le pli, en pointillé.
  c.push('q 0.8 0.82 0.88 RG 0.6 w [3 3] 0 d ' + M + ' 0 m ' + M + ' ' + H + ' l S Q')

  // ── Assemblage du fichier ────────────────────────────────────────────────
  const flux = Buffer.from(c.join('\n'), 'latin1')
  const logo = Buffer.from(D.logo.jpeg, 'base64')
  const objets = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + W + ' ' + H + '] /Contents 4 0 R /Resources << /Font << /H 5 0 R /HB 6 0 R /C 7 0 R >> /XObject << /Logo 8 0 R >> >> >>',
    [Buffer.from('<< /Length ' + flux.length + ' >>\nstream\n'), flux, Buffer.from('\nendstream')],
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>',
    [Buffer.from('<< /Type /XObject /Subtype /Image /Width ' + D.logo.l + ' /Height ' + D.logo.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + logo.length + ' >>\nstream\n'), logo, Buffer.from('\nendstream')],
    '<< /Title ' + chaine('Bon cadeau JB EMERIC ' + cc) + ' /Producer (jbemeric.com) >>',
  ]
  const morceaux = [Buffer.from('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n', 'latin1')]
  let pos = morceaux[0].length
  const decalages = []
  objets.forEach((o, i) => {
    decalages.push(pos)
    const parts = [Buffer.from((i + 1) + ' 0 obj\n')].concat(Array.isArray(o) ? o : [Buffer.from(o, 'latin1')], [Buffer.from('\nendobj\n')])
    parts.forEach(p => { morceaux.push(p); pos += p.length })
  })
  const xref = 'xref\n0 ' + (objets.length + 1) + '\n0000000000 65535 f \n' + decalages.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') +
    'trailer\n<< /Size ' + (objets.length + 1) + ' /Root 1 0 R /Info ' + objets.length + ' 0 R >>\nstartxref\n' + pos + '\n%%EOF\n'
  morceaux.push(Buffer.from(xref, 'latin1'))
  return Buffer.concat(morceaux)
}

module.exports = { bonPdf }

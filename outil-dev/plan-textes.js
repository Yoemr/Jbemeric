#!/usr/bin/env node
// plan-textes.js : le plan des textes et des images modifiables, pour
// l'assistant ChatGPT de JB (fiche docs/chantiers/2026-12-03-assistant-chatgpt.md).
//
// Les références des textes (« academie__s_voies__article-0__p ») sont
// calculées dans le navigateur par live-editor.js. Ce script ouvre chaque
// page du périmètre dans un vrai navigateur, laisse l'éditeur faire son
// relevé, et range pour chaque texte : sa référence, sa nature, le titre de
// la section où il se trouve et sa valeur affichée. L'assistant s'en sert
// pour trouver « la phrase sous la photo de l'Académie ».
//
// À relancer quand une page du périmètre change de structure :
//   node outil-dev/dev-server.js &   puis   node outil-dev/plan-textes.js
// Il écrit netlify/functions/_plan-textes.json, emporté par la fonction.

const fs = require('fs')
const path = require('path')
const { chromium } = require('playwright')
const { PAGES } = require('./audit/perimetre')

const BASE = process.env.BASE || 'http://localhost:3000/'
const SORTIE = path.join(__dirname, '..', 'netlify', 'functions', '_plan-textes.json')
const SITE = 'https://jbemeric.com/'

;(async () => {
  const b = await chromium.launch()
  const pages = []
  for (const fichier of PAGES.filter(p => !/login/.test(p))) {
    const p = await b.newPage({ viewport: { width: 1400, height: 900 } })
    await p.goto(BASE + fichier, { waitUntil: 'load', timeout: 60000 })
    await p.waitForFunction(() => document.querySelectorAll('[data-legacy-id]').length > 0, null, { timeout: 30000 }).catch(() => {})
    await p.waitForTimeout(2500)
    const r = await p.evaluate(() => {
      const NATURE = { H1: 'grand titre', H2: 'titre de section', H3: 'sous-titre', H4: 'petit titre',
        P: 'paragraphe', LI: 'ligne de liste', SPAN: 'texte court', DIV: 'bloc de texte', A: 'lien',
        TD: 'case de tableau', BLOCKQUOTE: 'citation', FIGCAPTION: 'légende', STRONG: 'texte en gras', EM: 'texte en italique' }
      const titres = Array.from(document.querySelectorAll('h1,h2,h3'))
      function section(el) {
        let dernier = ''
        for (const t of titres) {
          if (t === el || t.contains(el)) continue
          if (t.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) dernier = t.textContent.trim().replace(/\s+/g, ' ')
        }
        return dernier.slice(0, 80)
      }
      const visible = el => el.getClientRects().length > 0
      // live-editor.js est un module : ses variables ne se lisent pas d'ici.
      // Il marque chaque élément relevé d'un data-legacy-id, et son id est la
      // référence stable. PAGE se calcule comme lui.
      const PAGE = (location.pathname.split('/').pop().replace('.html', '')) || 'index'
      const releves = Array.from(document.querySelectorAll('[data-legacy-id]'))
      const textes = releves.filter(el => !/^(IMG|VIDEO)$/.test(el.tagName)).filter(visible).map(el => ({
        cle: PAGE + '__' + el.id,
        nature: NATURE[el.tagName] || 'texte',
        section: section(el),
        texte: el.textContent.trim().replace(/\s+/g, ' '),
        // Verrouillé pour le référencement : l'assistant refuse d'y toucher.
        verrou: !!el.closest('[data-jbe-verrou]') || undefined,
      }))
      const images = releves.filter(el => /^(IMG|VIDEO)$/.test(el.tagName)).filter(visible).map(img => ({
        cle: PAGE + '__' + img.id,
        nature: img.tagName === 'VIDEO' ? 'vidéo' : 'image',
        section: section(img),
        description: (img.getAttribute('alt') || '').trim(),
        adresse: img.currentSrc || img.src || '',
      }))
      return { page: PAGE, textes, images }
    })
    const adresse = SITE + (fichier === 'index.html' ? '' : fichier)
    pages.push({ page: r.page, fichier, adresse, textes: r.textes, images: r.images })
    console.log(fichier.padEnd(36) + r.textes.length + ' textes, ' + r.images.length + ' images')
    await p.close()
  }
  await b.close()
  fs.writeFileSync(SORTIE, JSON.stringify({ genere_le: new Date().toISOString().slice(0, 10), pages }, null, 1) + '\n')
  console.log('Plan écrit : ' + path.relative(process.cwd(), SORTIE))
})().catch(e => { console.error(e); process.exit(1) })

// contexte.js : écrit le contexte Netlify pour les fonctions.
//
// Netlify ne donne CONTEXT (production, branch-deploy, deploy-preview) qu'au
// moment de la construction. Les fonctions, elles, tournent plus tard et ne
// le voient pas : le 3 décembre 2026, la boutique de jbemeric.com se croyait
// en essai et restait fermée. Lancé à chaque construction (netlify.toml), ce
// script range le contexte dans netlify/functions/_contexte.json, que les
// fonctions emportent avec elles (fiche 2026-12-03-reservation-essai-et-reel).
const fs = require('fs')
const path = require('path')
const contexte = process.env.CONTEXT || 'local'
// L'adresse de cette version du site, pour les liens que fabriquent les
// fonctions (compte rendu des tâches de JB) : jbemeric.com en production, le
// site d'essai sinon.
const adresse = contexte === 'production' ? (process.env.URL || '') : (process.env.DEPLOY_PRIME_URL || '')
fs.writeFileSync(path.join(__dirname, '..', 'netlify', 'functions', '_contexte.json'),
  JSON.stringify({ contexte, adresse }) + '\n')
console.log('Contexte des fonctions : ' + contexte)

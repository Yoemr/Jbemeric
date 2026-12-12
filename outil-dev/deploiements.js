#!/usr/bin/env node
// deploiements.js : le compteur de crédits Netlify.
//
// ── Ce que Netlify fait payer, relevé le 3 décembre 2026 ────────────────────
// Mail de Netlify du 3 décembre : « 50 % of your 300 credit allowance in the
// current billing cycle from November 18 to December 17 ». La règle d'août
// (« 300 publications par mois ») était une erreur de lecture : ce sont 300
// CRÉDITS, et une mise en ligne en production en coûte 15. Soit 20 mises en
// ligne par cycle, visites et fonctions comprises dans le même budget.
//
// Source : docs Netlify, « How credits work ». Seul un déploiement de
// production réussi coûte (15 crédits). Les pushes sur une branche de travail
// (branch deploys, deploy previews) sont gratuits. Un déploiement qui échoue
// aussi.
//
// Donc : on ne compte que les pushes vers origin/main. Pousser la branche de
// travail est libre.
//
// ── La porte ────────────────────────────────────────────────────────────────
// Le crochet pre-push appelle --peut-on avec la branche visée. Hors de main,
// toujours oui. Vers main : une mise en ligne par jour (heure de Gemenos), et
// jamais au point d'entamer la réserve gardée pour la bascule de jbemeric.com.
// Accord de Yoan, 3 décembre 2026. Pour passer outre : git push --no-verify.
//
// ── D'où il tient ses chiffres ──────────────────────────────────────────────
// Du reflog de origin/main (ce qui est réellement parti), recopié dans
// deploiements.json pour survivre au conteneur jetable.
//
// Les visites et les fonctions consomment aussi des crédits, que ce poste ne
// voit pas. Le chiffre affiché est donc un minimum : le vrai solde est dans
// le tableau de bord Netlify, page Billing.
//
// ── Usage ───────────────────────────────────────────────────────────────────
//   node outil-dev/deploiements.js             affiche le compteur
//   node outil-dev/deploiements.js --court     deux lignes, pour l'ouverture de session
//   node outil-dev/deploiements.js --peut-on refs/heads/main   la porte

const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')

const RACINE   = path.resolve(__dirname, '..')
const REGISTRE = path.join(__dirname, 'deploiements.json')

// Le contrat Netlify. À changer ici seulement si l'offre change. Depuis le
// 3 décembre 2026 (D-226), le site est dans l'équipe payante de Yoan
// (« Yoemr's team », offre Personal, créée un 18 avril : cycle du 18 au 17),
// 1 000 crédits par cycle, partagés avec ses autres projets (GymBro). Les
// mises en ligne d'avant le 3 décembre, comptées ici, étaient sur l'ancien
// budget : le compteur se trompe donc du côté prudent jusqu'au 18 décembre.
const CREDITS_CYCLE = 1000  // offre Personal, équipe de Yoan
const PAR_MISE      = 15    // une mise en ligne en production
const JOUR_CYCLE    = 18    // le cycle va du 18 au 17
const RESERVE       = 30    // deux mises en ligne gardées pour une urgence
const PAR_JOUR      = 1     // mises en ligne sur main par jour
const PROD          = 'origin/main'
const FUSEAU        = 'Europe/Paris'

// Ce qui ne change rien pour un visiteur. Les scripts de construction
// (build-cache.js, contexte.js, plan-du-site.js) restent dehors : ils font le site.
function sansEffet(f) {
  if (f === 'outil-dev/build-cache.js' || f === 'outil-dev/contexte.js' || f === 'outil-dev/plan-du-site.js' || f === 'outil-dev/publication-propre.js') return false
  return /^(docs\/|old\/|outil-dev\/|\.claude\/)/.test(f) || f === 'CLAUDE.md'
}
// Les fichiers changés entre ce que main a en ligne et ce qui part. null si
// on ne sait pas (première mise en ligne, commit inconnu) : la porte laisse
// alors passer, comme avant.
function fichiersChanges(avant, apres) {
  if (!avant || !apres || /^0+$/.test(avant)) return null
  try {
    return execFileSync('git', ['diff', '--name-only', avant, apres], { cwd: RACINE, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
      .split('\n').filter(Boolean)
  } catch { return null }
}

function duReflog() {
  const vus = []
  // Seul main coûte. Les pushes de branche ne sont plus enregistrés : chacun
  // aurait laissé le registre modifié derrière le push qui l'emporte.
  for (const ref of ['refs/remotes/origin/main']) {
    let sortie = ''
    try {
      sortie = execFileSync('git', ['reflog', 'show', '--date=iso-strict', ref],
        { cwd: RACINE, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
    } catch { continue }
    for (const ligne of sortie.split('\n')) {
      const m = ligne.match(/@\{([^}]+)\}:\s*(.*)$/)
      if (!m || !/push/.test(m[2])) continue
      const t = Date.parse(m[1])
      if (!Number.isNaN(t)) vus.push({ le: new Date(t).toISOString(), ou: ref.replace('refs/remotes/', '') })
    }
  }
  return vus
}

function duRegistre() {
  try {
    const j = JSON.parse(fs.readFileSync(REGISTRE, 'utf8'))
    return Array.isArray(j.publications) ? j.publications : []
  } catch { return [] }
}

function toutes() {
  const parCle = new Map()
  for (const p of duRegistre().concat(duReflog()).filter(p => p.ou === PROD)) {
    const cle = p.le.slice(0, 19) + '|' + (p.ou || '')
    if (!parCle.has(cle)) parCle.set(cle, p)
  }
  return [...parCle.values()].sort((a, b) => a.le.localeCompare(b.le))
}

function jourLocal(t) {
  return new Date(t).toLocaleDateString('fr-CA', { timeZone: FUSEAU })   // AAAA-MM-JJ
}

// Début du cycle de facturation en cours (le 18 du mois, ou du mois d'avant).
function debutCycle(maintenant) {
  const [a, m, j] = jourLocal(maintenant).split('-').map(Number)
  const d = j >= JOUR_CYCLE ? new Date(Date.UTC(a, m - 1, JOUR_CYCLE)) : new Date(Date.UTC(a, m - 2, JOUR_CYCLE))
  return d.toISOString().slice(0, 10)
}

function etat(pubs, maintenant) {
  const debut = debutCycle(maintenant)
  const prod = pubs.filter(p => p.ou === PROD)
  const duCycle = prod.filter(p => jourLocal(p.le) >= debut).length
  const duJour = prod.filter(p => jourLocal(p.le) === jourLocal(maintenant)).length
  const depense = duCycle * PAR_MISE
  const fin = new Date(Date.parse(debut) + 0)
  fin.setUTCMonth(fin.getUTCMonth() + 1); fin.setUTCDate(JOUR_CYCLE - 1)
  return { debut, fin: fin.toISOString().slice(0, 10), duCycle, duJour, depense,
           reste: CREDITS_CYCLE - depense,
           possibles: Math.max(0, Math.floor((CREDITS_CYCLE - RESERVE - depense) / PAR_MISE)) }
}

function main() {
  const args = process.argv.slice(2)
  const maintenant = new Date()
  const pubs = toutes()
  if (pubs.length !== duRegistre().length) {
    fs.writeFileSync(REGISTRE, JSON.stringify({ publications: pubs }, null, 2) + '\n')
  }
  const e = etat(pubs, maintenant)

  if (args.includes('--peut-on')) {
    const cible = args[args.indexOf('--peut-on') + 1] || ''
    if (cible !== 'refs/heads/main') return          // branche de travail : gratuit
    // Une mise en ligne qui ne change rien pour un visiteur (que des notes ou
    // des outils de test) coûte quand même 15 crédits : elle est refusée.
    // Le 7 décembre 2026, une publication n'emportait que des notes (Yoan :
    // « éviter de gaspiller des push »).
    const avant = args[args.indexOf('--peut-on') + 2], apres = args[args.indexOf('--peut-on') + 3]
    const changes = fichiersChanges(avant, apres)
    if (changes && changes.length && changes.every(sansEffet)) {
      console.error(`\n  MISE EN LIGNE REFUSEE   rien ne change pour un visiteur : ${changes.length} fichier(s), tous des notes ou des outils de test.`)
      console.error(`  Pousser sur la branche reste libre. Passer outre : git push --no-verify (Yoan)\n`)
      process.exit(1)
    }
    if (e.possibles <= 0) {
      console.error(`\n  MISE EN LIGNE REFUSEE   ${e.depense} credits sur ${CREDITS_CYCLE} deja pris (cycle ${e.debut} au ${e.fin}).`)
      console.error(`                          La reserve de ${RESERVE} credits est gardee pour une urgence.`)
      console.error(`  Pousser sur la branche reste libre. Passer outre : git push --no-verify (Yoan)\n`)
      process.exit(1)
    }
    if (e.duJour >= PAR_JOUR) {
      console.error(`\n  MISE EN LIGNE REFUSEE   deja ${e.duJour} aujourd'hui sur main, la regle est ${PAR_JOUR} par jour.`)
      console.error(`  Pousser sur la branche reste libre. Passer outre : git push --no-verify (Yoan)\n`)
      process.exit(1)
    }
    console.error(`  Mise en ligne : ${PAR_MISE} credits. Apres elle, ${e.depense + PAR_MISE} / ${CREDITS_CYCLE} pris sur le cycle.`)
    return
  }

  const ligne = `  NETLIFY   ${e.duCycle} mise(s) en ligne sur main depuis le ${e.debut}, ${e.depense} / ${CREDITS_CYCLE} credits au minimum`
              + `\n            encore ${e.possibles} possible(s) avant la reserve d'urgence, ${e.duJour} / ${PAR_JOUR} aujourd'hui. Branche : gratuit.`
  console.log(ligne)
  if (!args.includes('--court')) {
    console.log(`\n  Les visites et les fonctions prennent aussi des credits : le vrai solde`)
    console.log(`  est dans Netlify, Billing. Ce compteur ne voit que les mises en ligne.\n`)
  }
}

main()

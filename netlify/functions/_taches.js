// _taches.js : les tâches que Yoan confie à JB, faites par le mode agent de ChatGPT.
//
// Fiche docs/chantiers/2026-12-04-taches-pour-jb.md. Yoan : « une liste de
// tâches à faire, il clique et l'IA la fait pour lui, avec le minimum
// d'interaction ». Chaque tâche porte donc :
//   - un lien qui ouvre ChatGPT en mode agent avec la tâche déjà écrite ;
//   - un lien de compte rendu, signé, que l'agent ouvre lui-même à la fin pour
//     dire ce qu'il a fait (il ne dépend pas des outils du site, que le mode
//     agent n'a peut-être pas).
const crypto = require('crypto')
const B = require('./_boutique')
const E = require('./_emails')

const ETATS = { a_faire: 'à faire', acceptee: 'acceptée', reportee: 'reportée', faite: 'faite', bloquee: 'bloquée', refusee: 'refusée', annulee: 'annulée' }

function site() {
  let a = ''
  try { a = require('./_contexte.json').adresse || '' } catch (e) { /* local */ }
  return a || process.env.URL_SITE || 'https://jbemeric.com'
}

// Le sceau du lien de compte rendu : propre à la tâche, impossible à deviner.
function jeton(id) {
  return crypto.createHmac('sha256', 'taches-jb:' + (process.env.SUPABASE_SERVICE_ROLE_KEY || '')).update(String(id)).digest('hex').slice(0, 24)
}
function jetonValable(id, j) {
  const a = Buffer.from(jeton(id)), b = Buffer.from(String(j || ''))
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

function lienRendu(t, base) { return (base || site()) + '/admin/tache.html?t=' + t.id + '&j=' + jeton(t.id) }

// Ce que l'agent lit en premier. Les règles de sécurité viennent avant la
// tâche : une consigne de tâche ne peut pas les lever.
function texteAgent(t, base) {
  return [
    'Tu es l\'assistant de Jean-Baptiste Emeric (JB), 65 ans. Son fils Yoan lui a confié cette tâche, et tu la fais entièrement à sa place dans le navigateur. Vouvoie JB, parle simplement.',
    '',
    'Règles :',
    '- Quand une page demande un identifiant, un mot de passe ou un code reçu par SMS, arrête-toi et rends la main à JB pour qu\'il le tape. Tu ne tapes jamais un mot de passe ou un code, et tu ne lui en demandes jamais.',
    '- Tu ne crées, ne supprimes et ne modifies rien d\'autre que ce que la tâche demande. Si un écran ne ressemble pas à ce qui est décrit, arrête-toi et explique à JB ce que tu vois.',
    '',
    'TÂCHE : ' + t.titre,
    t.pourquoi ? 'Pourquoi : ' + t.pourquoi : '',
    '',
    t.consignes,
    '',
    'À la fin, que la tâche soit faite ou bloquée, ouvre cette adresse et remplis le formulaire (ce qui a été fait, ce qui était déjà en place, et tout message d\'erreur mot pour mot) : ' + lienRendu(t, base),
    'Puis dis à JB, en une phrase, que c\'est terminé et que Yoan est prévenu.',
  ].filter(l => l !== null).join('\n')
}

// Le lien « Faire maintenant ». hints=agent ouvre le mode agent (non documenté
// par OpenAI : s'il n'agit pas, JB choisit « Agent » d'un clic).
function lienChatGPT(t, base) {
  return 'https://chatgpt.com/?hints=agent&q=' + encodeURIComponent(texteAgent(t, base))
}

async function lire(id) {
  return (await B.sb('taches_jb?id=eq.' + Number(id) + '&essai=eq.' + (B.config().essai ? 'true' : 'false') + '&select=*'))[0] || null
}

async function creer(corps, base) {
  const t = {
    titre: B.texte(corps.titre, 200), pourquoi: B.texte(corps.pourquoi, 500), duree: B.texte(corps.duree, 50),
    mode: corps.mode === 'conversation' ? 'conversation' : 'agent', consignes: B.texte(corps.consignes, 6000), essai: B.config().essai,
  }
  if (!t.titre || !t.consignes) return { erreur: 'Il faut un titre et des consignes.' }
  const l = (await B.sb('taches_jb', { methode: 'POST', corps: t }))[0]
  // JB est prévenu sur son Gmail, avec le bouton ; sur le site d'essai, Yoan.
  const a = t.essai ? process.env.EMAIL_YOAN : process.env.EMAIL_JB_RAPPEL
  const p = x => '<p style="font-size:15px;line-height:1.6">' + x + '</p>'
  const corpsMail = p('Bonjour,') +
    p('Yoan a besoin de vous pour une petite chose' + (t.duree ? ' (' + E.ech(t.duree) + ')' : '') + ' : <b>' + E.ech(t.titre) + '</b>.' + (t.pourquoi ? ' ' + E.ech(t.pourquoi) : '')) +
    p('Cliquez sur le bouton : ChatGPT s\'ouvre et fait tout pour vous. Il vous rendra la main seulement si un site vous demande votre mot de passe ou un code.') +
    '<p style="margin:22px 0"><a href="' + E.ech(lienChatGPT(l, base)) + '" style="background:#FFCF00;color:#0d1530;padding:14px 26px;border-radius:6px;font-weight:700;text-decoration:none;font-size:16px">Faire maintenant</a></p>' +
    p('Vous retrouvez aussi cette tâche dans votre tableau de bord, onglet « Tâches ».')
  const envoi = a ? await E.sansRisque(() => E.rappel(a, 'Yoan a besoin de vous : ' + t.titre, corpsMail)) : 'pas d\'adresse'
  return { ok: true, id: l.id, mail: envoi }
}

async function changer(id, statut, compteRendu) {
  if (!ETATS[statut] || statut === 'a_faire') return { erreur: 'État possible : ' + Object.keys(ETATS).filter(s => s !== 'a_faire').join(', ') }
  const avant = await lire(id)
  if (!avant) return { erreur: 'Tâche introuvable.' }
  const cr = B.texte(compteRendu, 4000)
  const maj = { statut, compte_rendu: cr || avant.compte_rendu, maj_le: new Date().toISOString() }
  if (statut === 'faite' || statut === 'bloquee') maj.rendue_le = maj.maj_le
  await B.sb('taches_jb?id=eq.' + avant.id, { methode: 'PATCH', corps: maj })
  await E.sansRisque(() => E.pourYoan('[Tâche JB] n° ' + avant.id + ' ' + ETATS[statut] + ' : ' + avant.titre.slice(0, 60),
    'Tâche n° ' + avant.id + ' : ' + avant.titre + '\nÉtat : ' + ETATS[statut] + ' (avant : ' + ETATS[avant.statut] + ')\n\nCOMPTE RENDU\n' + (cr || '(aucun)')))
  return { ok: true, titre: avant.titre, statut: ETATS[statut] }
}

module.exports = { ETATS, jeton, jetonValable, lienChatGPT, texteAgent, lire, creer, changer }

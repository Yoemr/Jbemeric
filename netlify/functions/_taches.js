// _taches.js : les tâches que Yoan confie à JB, faites par le mode agent de ChatGPT.
//
// Fiche docs/chantiers/2026-12-04-taches-pour-jb.md. Tout se passe dans le
// ChatGPT de JB (Yoan : « les tâches et les comptes rendus doivent être sur son
// ChatGPT à lui, pas sur le site ») : la base ne fait que les garder pour que
// l'assistant les lise. JB écrit « mes tâches », choisit, l'assistant (ou le
// mode agent) la fait, et le compte rendu part aussi par mail à Yoan.
const B = require('./_boutique')
const E = require('./_emails')

const ETATS = { a_faire: 'à faire', acceptee: 'acceptée', reportee: 'reportée', faite: 'faite', bloquee: 'bloquée', refusee: 'refusée', annulee: 'annulée' }

// Les tâches encore à faire, dans l'ordre d'arrivée, numérotées de 1 à n :
// le numéro bouge à mesure que JB les fait. L'identifiant (id) reste interne.
async function enAttente() {
  const l = await B.sb('taches_jb?essai=eq.' + (B.config().essai ? 'true' : 'false') + '&statut=in.(a_faire,reportee,acceptee)&order=cree_le.asc&select=id,cree_le,titre,pourquoi,duree,mode,consignes,statut') || []
  return l.map((t, i) => Object.assign({ numero: i + 1 }, t))
}

async function lire(id) {
  return (await B.sb('taches_jb?id=eq.' + Number(id) + '&essai=eq.' + (B.config().essai ? 'true' : 'false') + '&select=*'))[0] || null
}

async function creer(corps) {
  const t = {
    titre: B.texte(corps.titre, 200), pourquoi: B.texte(corps.pourquoi, 500), duree: B.texte(corps.duree, 50),
    mode: corps.mode === 'conversation' ? 'conversation' : 'agent', consignes: B.texte(corps.consignes, 6000), essai: B.config().essai,
  }
  if (!t.titre || !t.consignes) return { erreur: 'Il faut un titre et des consignes.' }
  const l = (await B.sb('taches_jb', { methode: 'POST', corps: t }))[0]
  // JB n'est plus prévenu tâche par tâche : ses nouvelles tâches sont dans le
  // mail du soir (resume-quotidien.js), un seul par jour (Yoan, 11 décembre
  // 2026). Sur le site d'essai, Yoan reçoit encore le mail, pour essayer.
  if (!t.essai) return { ok: true, id: l.id, mail: 'dans le résumé du soir de JB' }
  const a = process.env.EMAIL_YOAN
  const p = x => '<p style="font-size:15px;line-height:1.6">' + x + '</p>'
  const corpsMail = p('Bonjour,') +
    p('Yoan a besoin de vous pour une petite chose' + (t.duree ? ' (' + E.ech(t.duree) + ')' : '') + ' : <b>' + E.ech(t.titre) + '</b>.' + (t.pourquoi ? ' ' + E.ech(t.pourquoi) : '')) +
    p('Ouvrez ChatGPT et écrivez simplement : <b>mes tâches</b>. Votre assistant vous montre la liste ; vous choisissez, et il fait le travail pour vous. Il vous rendra la main seulement si un site vous demande votre mot de passe ou un code.')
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
  // Yoan suit les tâches par ce qu'il reste à faire, numérotées de 1 à n dans
  // l'ordre d'arrivée, et non par leur identifiant (Yoan, 12 décembre 2026).
  const reste = (await enAttente().catch(() => [])).length
  await E.sansRisque(() => E.pourYoan('[Tâche JB] ' + ETATS[statut] + ' : ' + avant.titre.slice(0, 60) + ' (il en reste ' + reste + ')',
    'Tâche : ' + avant.titre + '\nÉtat : ' + ETATS[statut] + ' (avant : ' + ETATS[avant.statut] + ')\nTâches encore à faire : ' + reste + '\n\nCOMPTE RENDU\n' + (cr || '(aucun)')))
  return { ok: true, titre: avant.titre, statut: ETATS[statut] }
}

module.exports = { ETATS, lire, creer, changer, enAttente }

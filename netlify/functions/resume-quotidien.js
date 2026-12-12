// resume-quotidien : le rappel du soir de JB, sur son Gmail.
//
// Demande de Yoan, 4 décembre 2026 : les mails du site arrivent sur
// jbemeric@jbemeric.com, plus professionnel, mais JB doit être sûr de ne rien
// laisser sans réponse. Une fois par jour, s'il y a quelque chose à traiter,
// un mail court part sur son Gmail (EMAIL_JB_RAPPEL) : les messages du
// formulaire encore « nouveau », les réservations des dernières 24 heures.
// Rien à signaler : aucun mail.
//
// Lancée par Netlify chaque jour à 17 h UTC, soit 18 h à Gémenos en hiver et
// 19 h en été (netlify.toml, [functions."resume-quotidien"]). Les fonctions
// planifiées ne tournent qu'en production.
const B = require('./_boutique')
const E = require('./_emails')
const A = require('./_avoirs')
const M = require('./_messages')

exports.handler = async () => {
  if (B.config().essai) return { statusCode: 200, body: 'essai : rien' }
  const a = process.env.EMAIL_JB_RAPPEL
  if (!a) return { statusCode: 200, body: 'pas d\'adresse' }
  const hier = new Date(Date.now() - 24 * 3600 * 1000).toISOString()
  try {
    const messages = await B.sb('messages?statut=eq.nouveau&order=created_at.asc&select=created_at,prenom,nom,sujet,message') || []
    const resas = await B.sb('inscriptions?essai=eq.false&created_at=gte.' + hier + '&statut=in.(payee,confirmee)&select=prenom,nom,montant,events(date_event,type)') || []
    // Les stages passés à clôturer (avoirs), rappelés chaque soir jusqu'à ce
    // que JB le fasse (Yoan, 11 décembre 2026).
    const clotures = await A.aCloturer().catch(() => [])
    // Les rappels partis cet après-midi aux familles des stages de demain
    // (mails-familles.js), pour que JB sache que c'est fait.
    const depuis = new Date(Date.now() - 6 * 3600 * 1000).toISOString()
    const rappels = await B.sb('events?essai=eq.false&rappel_le=gte.' + depuis + '&select=id,type,date_event').catch(() => []) || []
    for (const r of rappels) { const d = await M.famillesDe(r.id).catch(() => null); r.n = d ? d.familles.length : 0; r.lieu = d ? d.lieu : '' }
    // Le forum du Paddock, ouvert à tous (D-247) : ce que les visiteurs ont
    // écrit depuis hier, sauf JB lui-même (Yoan, 11 décembre 2026).
    const forum = (await B.sb('forum_threads?created_at=gte.' + hier + '&author_name=neq.JB%20EMERIC&select=title,author_name').catch(() => []) || [])
      .concat(await B.sb('forum_replies?created_at=gte.' + hier + '&is_jb=eq.false&select=author_name,content').catch(() => []) || [])
    // Les tâches de Yoan créées depuis hier : plus de mail à chaque tâche, tout
    // passe ici (Yoan, 11 décembre 2026). Les autres tâches encore à faire
    // sont seulement comptées.
    const taches = await B.sb('taches_jb?essai=eq.false&statut=eq.a_faire&select=titre,duree,cree_le&order=cree_le.asc').catch(() => []) || []
    const nouvelles = taches.filter(t => t.cree_le >= hier), autres = taches.length - nouvelles.length
    if (!messages.length && !resas.length && !clotures.length && !forum.length && !nouvelles.length) return { statusCode: 200, body: 'rien à signaler' }

    const p = t => '<p style="font-size:15px;line-height:1.6">' + t + '</p>'
    let corps = p('Bonsoir,')
    if (messages.length) {
      corps += p('<b>' + messages.length + ' message' + (messages.length > 1 ? 's' : '') + ' du site attend' + (messages.length > 1 ? 'ent' : '') + ' une réponse</b> (vous ' + (messages.length > 1 ? 'les avez reçus' : 'l\'avez reçu') + ' sur jbemeric@jbemeric.com) :') +
        '<ul style="font-size:15px;line-height:1.6">' + messages.map(m =>
          '<li>' + E.ech(m.prenom + ' ' + m.nom) + ', le ' + E.quand(String(m.created_at).slice(0, 10)) +
          (m.sujet ? ' (' + E.ech(m.sujet) + ')' : '') + ' : « ' + E.ech(String(m.message || '').slice(0, 120)) + (String(m.message || '').length > 120 ? '…' : '') + ' »</li>').join('') + '</ul>' +
        p('Quand vous avez répondu, passez le message en « répondu » dans le tableau de bord, ou dites-le à votre assistant ChatGPT.')
    }
    if (resas.length) {
      corps += p('<b>' + resas.length + ' nouvelle' + (resas.length > 1 ? 's' : '') + ' réservation' + (resas.length > 1 ? 's' : '') + ' depuis hier :</b>') +
        '<ul style="font-size:15px;line-height:1.6">' + resas.map(r =>
          '<li>' + E.ech(r.prenom + ' ' + r.nom) + ' : ' + E.ech((r.events && r.events.type) || 'journée') + ' du ' + E.quand(r.events && r.events.date_event) + ', ' + E.ech(r.montant) + ' €</li>').join('') + '</ul>'
    }
    if (clotures.length) {
      corps += p('<b>' + (clotures.length > 1 ? clotures.length + ' stages passés sont' : 'Un stage passé est') + ' à clôturer</b> : la clôture calcule les avoirs et les envoie aux familles.') +
        '<ul style="font-size:15px;line-height:1.6">' + clotures.map(c =>
          '<li>' + E.ech(c.type || 'Stage') + ' du ' + E.quand(c.date_event) + ', ' + c.n + ' enfant' + (c.n > 1 ? 's' : '') +
          ' : <a href="https://jbemeric.com/admin/gestion.html#calendrier/' + c.date_event + '" style="color:#0A3D91">ouvrir le stage</a></li>').join('') + '</ul>' +
        p('Dans le stage, touchez « Clôturer le stage et faire les avoirs ». Ou dites à votre assistant ChatGPT : « Clôture le stage du ' + E.quand(clotures[0].date_event) + ' ».')
    }
    if (rappels.length) {
      corps += p(rappels.map(r => 'Rappel parti à ' + r.n + ' famille' + (r.n > 1 ? 's' : '') + ' pour le stage de demain' + (r.lieu ? ' (' + E.ech(r.lieu) + ')' : '') + '.').join('<br>'))
    }
    if (forum.length) {
      corps += p('<b>Forum : ' + forum.length + ' nouveau' + (forum.length > 1 ? 'x' : '') + ' message' + (forum.length > 1 ? 's' : '') + ' depuis hier</b>' +
        ' (déjà en ligne ; pour en retirer un : tableau de bord, Forum ou Réponses, décocher « Afficher sur le site ») :') +
        '<ul style="font-size:15px;line-height:1.6">' + forum.map(f =>
          '<li>' + E.ech(f.author_name || '') + ' : « ' + E.ech(String(f.title || f.content || '').slice(0, 100)) + ' »</li>').join('') + '</ul>' +
        p('<a href="https://jbemeric.com/paddock.html#forum" style="color:#0A3D91">Voir le forum</a>')
    }
    if (nouvelles.length) {
      corps += p('<b>Yoan a besoin de vous : ' + (nouvelles.length > 1 ? nouvelles.length + ' nouvelles tâches' : 'une nouvelle tâche') + '</b>' +
        (autres > 0 ? ' (et ' + autres + ' autre' + (autres > 1 ? 's' : '') + ' qui attend' + (autres > 1 ? 'ent' : '') + ' encore)' : '') + ' :') +
        '<ul style="font-size:15px;line-height:1.6">' + nouvelles.map(t =>
          '<li>' + E.ech(t.titre) + (t.duree ? ' (' + E.ech(t.duree) + ')' : '') + '</li>').join('') + '</ul>' +
        p('Ouvrez ChatGPT et écrivez simplement : <b>mes tâches</b>. Votre assistant vous montre la liste ; vous choisissez, et il fait le travail pour vous. Il vous rendra la main seulement si un site vous demande votre mot de passe ou un code.')
    }
    corps += p('<a href="https://jbemeric.com/admin/gestion.html" style="color:#0A3D91">Ouvrir le tableau de bord</a>')
    const objet = 'JB EMERIC, à traiter : ' + [messages.length ? messages.length + ' message' + (messages.length > 1 ? 's' : '') : '', resas.length ? resas.length + ' réservation' + (resas.length > 1 ? 's' : '') : '', clotures.length ? clotures.length + ' stage' + (clotures.length > 1 ? 's' : '') + ' à clôturer' : '', forum.length ? forum.length + ' message' + (forum.length > 1 ? 's' : '') + ' au forum' : '', nouvelles.length ? nouvelles.length + ' tâche' + (nouvelles.length > 1 ? 's' : '') + ' de Yoan' : ''].filter(Boolean).join(', ')
    const r = await E.sansRisque(() => E.rappel(a, objet, corps))
    return { statusCode: 200, body: r }
  } catch (e) {
    console.error('[resume-quotidien]', e.message)
    return { statusCode: 200, body: 'échec' }
  }
}

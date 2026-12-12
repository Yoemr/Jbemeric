// mails-familles : les deux mails automatiques aux familles.
//
// Fiche docs/chantiers/2026-12-11-mails-familles-et-bon-cadeau.md, validée
// par Yoan le 11 décembre 2026. Chaque jour à 16 h UTC (17 h à Gémenos en
// hiver, netlify.toml), avant le mail du soir de JB :
//   - le rappel aux familles des stages du lendemain (heure de rendez-vous,
//     lieu, ce qu'il faut apporter) ;
//   - la demande d'avis Google aux familles des stages de la veille.
// Les familles sont celles des inscriptions payées ou confirmées, un mail par
// adresse (famillesDe, la même liste que « Écrire aux familles »). Chaque
// stage garde la date d'envoi (events.rappel_le, events.avis_le) : un mail ne
// part jamais deux fois, même si Netlify relance la fonction.
//
// Les fonctions planifiées ne tournent qu'en production. Sur le site d'essai,
// mails-familles-essai.js joue la même chose sur les stages d'essai, vers
// l'adresse d'essai seulement.
const B = require('./_boutique')
const E = require('./_emails')
const M = require('./_messages')

// Le jour à Gémenos, décalé de n jours : « 2026-12-21 ».
function jour(n) {
  const d = new Date(Date.now() + (n || 0) * 24 * 3600 * 1000)
  return d.toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' })
}

// quoi : 'rappel' ou 'avis'. date : le jour des stages visés.
// essai : null en production ; sinon { a: adresse d'essai } et seuls les
// stages d'essai comptent, sans lire ni poser la marque d'envoi.
async function envoyerPour(quoi, date, essai) {
  const colonne = quoi === 'rappel' ? 'rappel_le' : 'avis_le'
  const filtre = essai ? '&essai=eq.true' : '&essai=eq.false&' + colonne + '=is.null'
  const stages = await B.sb('events?date_event=eq.' + date + filtre + '&status=in.(Open,Full)&select=id,date_event,type,heure_rdv') || []
  const bilan = []
  for (const ev of stages) {
    const d = await M.famillesDe(ev.id)
    if (!d || !d.familles.length) continue
    const nomLieu = await nomCircuit(ev.id)
    const faire = quoi === 'rappel' ? E.rappelVeille : E.demandeAvis
    let partis = 0
    for (const f of d.familles) {
      const a = essai ? essai.a : f.email
      const note = essai ? '[Essai : ce mail serait parti à ' + f.email + '.]' : ''
      const st = await E.sansRisque(() => faire(a, f, ev, nomLieu, note))
      if (st === 'envoye') partis++
    }
    if (partis && !essai) await B.sb('events?id=eq.' + ev.id, { methode: 'PATCH', corps: { [colonne]: new Date().toISOString() } })
    bilan.push({ stage: ev.id, date: ev.date_event, familles: d.familles.length, partis })
  }
  return bilan
}
// Le nom complet du circuit (« Circuit du Rove »), tel qu'en base.
async function nomCircuit(eventId) {
  try { return (await B.dateEtLieu(eventId)).lieu } catch (e) { return '' }
}

exports.envoyerPour = envoyerPour
exports.jour = jour
exports.handler = async () => {
  if (B.config().essai) return { statusCode: 200, body: 'essai : rien' }
  try {
    const rappels = await envoyerPour('rappel', jour(1))
    const avis = await envoyerPour('avis', jour(-1))
    return { statusCode: 200, body: JSON.stringify({ rappels, avis }) }
  } catch (e) {
    console.error('[mails-familles]', e.message)
    return { statusCode: 200, body: 'échec' }
  }
}

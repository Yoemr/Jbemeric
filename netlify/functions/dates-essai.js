// dates-essai : les dates d'essai, pour le site d'essai seulement.
//
// Fiche docs/chantiers/2026-12-03-reservation-essai-et-reel.md. Une date
// d'essai (essai = true) est invisible pour le public : la règle de la base
// l'écarte. Le site d'essai la demande donc ici, avec la clé de service.
// En production (jbemeric.com), cette fonction ne répond rien.
const B = require('./_boutique')
// Les colonnes lues : les mêmes que dates.js (fiche hub-evenements).
const { COLONNES } = require('../../assets/js/date-carte.js')

exports.handler = async () => {
  if (!B.config().essai) return B.reponse(404, { erreur: 'Rien ici.' })
  const auj = new Date().toISOString().slice(0, 10)
  try {
    const dates = await B.sb('events?essai=eq.true&visible_site=eq.true&or=(date_event.gte.' + auj + ',date_fin.gte.' + auj + ')' +
      '&order=date_event.asc&limit=60&select=' + COLONNES)
    return B.reponse(200, dates || [])
  } catch (e) {
    console.error('[dates-essai]', e.message)
    return B.reponse(502, { erreur: 'Base injoignable.' })
  }
}

// _horaires.js : ouvre sur Google les dimanches où JB a un stage.
//
// Demande de Yoan, 11 décembre 2026. La fiche Google Business est fermée le
// dimanche (horaires standards : lundi à samedi). Un dimanche de stage, elle
// doit dire « ouvert ». Le site lit son calendrier (table events) et écrit ces
// dimanches dans les horaires exceptionnels de la fiche (specialHours), qui
// priment sur les horaires standards.
//
// Google remplace toute la liste à chaque envoi : on relit la liste existante,
// on garde tout ce que le site n'a pas posé (fermetures, jours fériés, congés
// saisis à la main), on retire les dimanches ouverts dont le stage a disparu,
// on ajoute les nouveaux. Rien n'est envoyé si rien ne change.
// Un dimanche ouvert reprend les heures du samedi de la fiche (sinon 9 h à 18 h).
const B = require('./_boutique')
const G = require('./_google')

const API = 'https://mybusinessbusinessinformation.googleapis.com/v1/'
const HORIZON = 120 // jours

function iso(d) { return d.year + '-' + String(d.month).padStart(2, '0') + '-' + String(d.day).padStart(2, '0') }
function gDate(s) { const [y, m, d] = s.split('-').map(Number); return { year: y, month: m, day: d } }
function dimanche(s) { return new Date(s + 'T12:00:00Z').getUTCDay() === 0 }

// Les dimanches à venir où un stage est en ligne.
async function dimanchesDeStage() {
  const auj = new Date().toISOString().slice(0, 10)
  const fin = new Date(Date.now() + HORIZON * 864e5).toISOString().slice(0, 10)
  // Seules les dates confirmées (Open, Full) ; « en préparation » n'ouvre rien.
  const evs = await B.sb('events?essai=eq.false&visible_site=eq.true&archive_le=is.null&status=in.(Open,Full)' +
    '&date_event=gte.' + auj + '&date_event=lte.' + fin + '&select=date_event') || []
  return [...new Set(evs.map(e => String(e.date_event).slice(0, 10)).filter(dimanche))].sort()
}

// Ce qu'il faut changer sur la fiche. ecrire = false : ne rien envoyer.
async function synchroniser(ecrire) {
  if (!G.actif()) return { erreur: 'Accès Google non réglé.' }
  const a = await G.auth()
  const nom = await G.fiche(a)
  const id = nom.replace(/^accounts\/[^/]+\//, '')
  const f = await G.json(API + id + '?readMask=regularHours,specialHours', a)
  const existants = ((f.specialHours || {}).specialHourPeriods) || []
  const samedi = ((f.regularHours || {}).periods || []).find(p => p.openDay === 'SATURDAY')
  const ouverture = samedi && samedi.openTime ? samedi.openTime : { hours: 9 }
  const fermeture = samedi && samedi.closeTime ? samedi.closeTime : { hours: 18 }

  const auj = new Date().toISOString().slice(0, 10)
  const voulus = await dimanchesDeStage()
  // Un dimanche ouvert, futur : c'est le site qui le gère.
  const duSite = p => !p.closed && p.startDate && dimanche(iso(p.startDate)) && iso(p.startDate) >= auj
  const gardes = existants.filter(p => !duSite(p) || voulus.includes(iso(p.startDate)))
  const deja = gardes.filter(duSite).map(p => iso(p.startDate))
  // Un jour fermé à la main par JB l'emporte : on n'ouvre pas par-dessus.
  const fermesMain = existants.filter(p => p.closed && p.startDate).map(p => iso(p.startDate))
  const ajouts = voulus.filter(j => !deja.includes(j) && !fermesMain.includes(j))
  const retraits = existants.filter(p => duSite(p) && !voulus.includes(iso(p.startDate))).map(p => iso(p.startDate))
  const liste = gardes.concat(ajouts.map(j => ({ startDate: gDate(j), endDate: gDate(j), openTime: ouverture, closeTime: fermeture, closed: false })))

  const bilan = { fiche: f.title || nom, dimanches_de_stage: voulus, ajoutes: ajouts, retires: retraits, gardes_a_la_main: existants.length - existants.filter(duSite).length }
  if (!ajouts.length && !retraits.length) return Object.assign(bilan, { envoye: false, message: 'Rien à changer.' })
  if (!ecrire) return Object.assign(bilan, { envoye: false, message: 'Aperçu : rien n\'a été envoyé.' })
  await G.json(API + id + '?updateMask=specialHours', Object.assign({}, a, {
    method: 'PATCH',
    headers: Object.assign({ 'Content-Type': 'application/json' }, a.headers),
    body: JSON.stringify({ specialHours: { specialHourPeriods: liste } }),
  }))
  return Object.assign(bilan, { envoye: true, message: 'Horaires exceptionnels mis à jour.' })
}

module.exports = { synchroniser, dimanchesDeStage }

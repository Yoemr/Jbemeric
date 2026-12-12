// _publications.js : une publication « Événement » sur la fiche Google pour
// chaque date de stage karting ouverte.
//
// Demande de Yoan, 11 décembre 2026 (fiche référencement, suite du point 17).
// Les quatre premières ont été faites à la main par Claude Bureau ; le site
// prend le relais. Chaque nuit (publications-google.js), il compare les dates
// ouvertes des 60 prochains jours avec les publications de la fiche :
//   - une date ouverte sans publication : il la publie ;
//   - une publication du site dont la date a disparu, est complète ou annulée :
//     il la retire.
// Une publication « du site » est un Événement dont le bouton mène à
// jbemeric.com/academie.html : celles faites à la main sur ce modèle sont
// reconnues, et ne sont donc pas publiées deux fois. Les autres publications
// (offres, nouveautés, événements d'un autre genre) ne sont jamais touchées.
// Les publications passées restent : Google les range de lui-même.
//
// API : Google My Business v4 (localPosts), même jeton que les horaires et les
// avis (_google.js, portée business.manage).
const B = require('./_boutique')
const G = require('./_google')

const API = 'https://mybusiness.googleapis.com/v4/'
const SITE = 'https://jbemeric.com'
const RESERVER = SITE + '/academie.html#dates'
const HORIZON = 60 // jours
const MAX_PAR_PASSAGE = 10

// Un titre saisi à la main peut différer d'une majuscule, d'un accent ou d'une
// espace : on compare sans eux, pour ne jamais publier une date deux fois.
function normal(t) {
  return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}
function iso(d) { return d.year + '-' + String(d.month).padStart(2, '0') + '-' + String(d.day).padStart(2, '0') }
function gDate(s) { const [y, m, d] = s.split('-').map(Number); return { year: y, month: m, day: d } }

// « Karting adulte, la journée » au « Circuit du Rove » donne
// « Karting adulte, Circuit du Rove », le titre des publications faites à la main.
function titre(e, circuit) {
  const type = String(e.type || 'Stage de karting').replace(/,\s*la journ[ée]e\s*$/i, '')
  return circuit ? type + ', ' + circuit : type
}

// L'heure de rendez-vous de la date si JB l'a saisie, sinon 10 h. Fin à 18 h.
function heure(t, defaut) {
  const m = /^(\d{1,2}):(\d{2})/.exec(t || '')
  return m ? { hours: Number(m[1]), minutes: Number(m[2]) || undefined } : defaut
}

// Les dates karting ouvertes à venir, telles qu'une publication les montre.
async function datesVoulues() {
  const auj = new Date().toISOString().slice(0, 10)
  const fin = new Date(Date.now() + HORIZON * 864e5).toISOString().slice(0, 10)
  const evs = await B.sb('events?essai=eq.false&visible_site=eq.true&archive_le=is.null&status=eq.Open' +
    '&type=ilike.*karting*&date_event=gte.' + auj + '&date_event=lte.' + fin +
    '&order=date_event.asc&select=id,date_event,type,prix,heure_rdv,circuit_id') || []
  const ids = [...new Set(evs.map(e => e.circuit_id).filter(Boolean))]
  const circuits = {}
  if (ids.length) (await B.sb('circuits?id=in.(' + ids.join(',') + ')&select=id,nom') || []).forEach(c => { circuits[c.id] = c.nom })
  return evs.map(e => {
    const jour = String(e.date_event).slice(0, 10)
    const debut = heure(e.heure_rdv, { hours: 10 })
    const t = titre(e, circuits[e.circuit_id])
    return {
      cle: jour + '|' + normal(t),
      jour, titre: t,
      corps: {
        languageCode: 'fr',
        topicType: 'EVENT',
        summary: 'Une journée encadrée par Jean-Baptiste Emeric, ' +
          (debut.hours + ' h' + (debut.minutes ? ' ' + String(debut.minutes).padStart(2, '0') : '')) + ' à 18 h, repas compris' +
          (e.prix > 0 ? ', ' + Math.round(e.prix) + ' €' : '') + '.',
        event: { title: t, schedule: { startDate: gDate(jour), startTime: debut, endDate: gDate(jour), endTime: { hours: 18 } } },
        callToAction: { actionType: 'BOOK', url: RESERVER },
      },
    }
  })
}

function duSite(p) {
  return p.topicType === 'EVENT' && p.event && p.event.schedule && p.event.schedule.startDate &&
    p.callToAction && String(p.callToAction.url || '').indexOf(SITE + '/academie.html') === 0
}

async function publications(a, loc) {
  const toutes = []
  let page = ''
  for (let i = 0; i < 10; i++) {
    const j = await G.json(API + loc + '/localPosts?pageSize=100' + (page ? '&pageToken=' + encodeURIComponent(page) : ''), a)
    toutes.push(...(j.localPosts || []))
    if (!(page = j.nextPageToken)) break
  }
  return toutes
}

// ecrire = false : aperçu, rien n'est envoyé.
async function synchroniser(ecrire) {
  if (!G.actif()) return { erreur: 'Accès Google non réglé.' }
  const a = await G.auth()
  const loc = await G.fiche(a)
  const auj = new Date().toISOString().slice(0, 10)
  const voulues = await datesVoulues()
  const existantes = (await publications(a, loc)).filter(duSite)
  const cle = p => iso(p.event.schedule.startDate) + '|' + normal(p.event.title)
  const deja = existantes.map(cle)
  const ajouts = voulues.filter(v => !deja.includes(v.cle)).slice(0, MAX_PAR_PASSAGE)
  const vcles = voulues.map(v => v.cle)
  const retraits = existantes.filter(p => iso(p.event.schedule.startDate) >= auj && !vcles.includes(cle(p)))

  const bilan = {
    dates_ouvertes: voulues.map(v => v.jour + ', ' + v.titre),
    deja_publiees: existantes.filter(p => vcles.includes(cle(p))).length,
    a_publier: ajouts.map(v => v.jour + ', ' + v.titre),
    a_retirer: retraits.map(p => iso(p.event.schedule.startDate) + ', ' + p.event.title),
  }
  if (!ajouts.length && !retraits.length) return Object.assign(bilan, { envoye: false, message: 'Rien à changer.' })
  if (!ecrire) return Object.assign(bilan, { envoye: false, message: 'Aperçu : rien n\'a été envoyé.' })

  const erreurs = []
  for (const v of ajouts) {
    try {
      await G.json(API + loc + '/localPosts', Object.assign({}, a, {
        method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json' }, a.headers),
        body: JSON.stringify(v.corps),
      }))
    } catch (e) { erreurs.push(v.jour + ' : ' + e.message) }
  }
  for (const p of retraits) {
    try { await G.json(API + p.name, Object.assign({}, a, { method: 'DELETE' })) }
    catch (e) { erreurs.push('retrait ' + iso(p.event.schedule.startDate) + ' : ' + e.message) }
  }
  return Object.assign(bilan, { envoye: true, erreurs, message: erreurs.length ? 'Fait en partie.' : 'Publications à jour.' })
}

module.exports = { synchroniser, datesVoulues, titre }

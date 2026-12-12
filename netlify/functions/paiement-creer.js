// paiement-creer : prépare un paiement, une réservation ou un bon cadeau.
//
// Le prix ne vient jamais du navigateur : il est relu dans la base (la date
// pour une journée, la formule pour un bon cadeau). La réservation ou le bon
// est enregistré « en attente de paiement », puis la commande PayPal est créée
// avec sa référence. paiement-valider encaissera.
//
// Corps attendu (JSON) :
//   { quoi: 'journee', event_id, prenom, nom, age?, email, telephone?, bon_code? }
//   { quoi: 'code', event_id, bon_code?, avec_compte? }   (ce que les codes règlent, sans rien écrire)
// avec_compte : la famille connectée (en-tête Authorization) emploie tous ses codes.
//   { quoi: 'cadeau', formule_id, acheteur_nom, acheteur_email, beneficiaire?, message? }
const B = require('./_boutique')
const E = require('./_emails')
const A = require('./_avoirs')
const C = require('./_compte')

async function journee(d, event) {
  const ev = (await B.sb('events?id=eq.' + encodeURIComponent(d.event_id) +
    '&select=id,date_event,type,prix,nb_places,nb_inscrits,status,visible_site,formule_id,essai'))[0]
  const aujourdhui = new Date().toISOString().slice(0, 10)
  const essai = B.config().essai
  // Le site réel ne vend que des dates réelles, le site d'essai que des dates d'essai.
  // Une date retirée du site ne se vend qu'à JB connecté : c'est ainsi qu'il
  // essaie un vrai paiement (date à 2 €, 11 décembre 2026) sans l'ouvrir au public.
  const cachee = ev && !ev.visible_site && !(await B.estAdmin((event.headers || {}).authorization || (event.headers || {}).Authorization))
  if (!ev || ev.essai !== essai || cachee || ev.status !== 'Open' || ev.date_event < aujourdhui) return B.reponse(409, { erreur: 'Cette date n\'est plus ouverte aux réservations.' })
  if (ev.nb_places > 0 && (ev.nb_inscrits || 0) >= ev.nb_places) return B.reponse(409, { erreur: 'Cette date est complète.' })
  if (!(ev.prix > 0)) return B.reponse(409, { erreur: 'Le prix de cette date n\'est pas fixé, appelez JB.' })

  const prenom = B.texte(d.prenom, 80), nom = B.texte(d.nom, 80), email = B.texte(d.email, 120)
  if (!prenom || !nom || !B.emailValide(email)) return B.reponse(400, { erreur: 'Il manque le prénom, le nom ou un email valide.' })
  const fiche = {
    event_id: ev.id, prenom, nom, user_name: prenom + ' ' + nom, email,
    telephone: B.texte(d.telephone, 30) || null,
    age: d.age ? Math.max(0, Math.min(99, parseInt(d.age, 10) || 0)) || null : null,
    montant: ev.prix,
    essai,
  }

  // Les codes (bons et avoirs, fiche 2026-12-09-bons-et-avoirs) se déduisent du
  // prix : s'ils couvrent tout, pas de PayPal ; sinon PayPal encaisse le reste,
  // et les codes ne sont débités qu'une fois le paiement encaissé (paiement-valider).
  const p = await planCodes(ev, d, essai, event)
  if (p.erreur) return B.reponse(409, { erreur: p.erreur })
  if (p.parts.length) Object.assign(fiche, {
    codes: p.parts.map(x => ({ id: x.bon.id, code: x.bon.code, montant: x.montant, nature: x.bon.nature })),
    bon_code: p.parts.map(x => x.bon.code).join(', '),
    code_montant: p.deduit, code_offert: p.offert,
    code_nature: p.parts.length === 1 ? p.parts[0].bon.nature : 'plusieurs',
  })
  const reste = p.reste

  if (p.parts.length && reste <= 0) {
    // Tout est réglé par les codes : on les débite tout de suite, et si l'un
    // a servi entre-temps, on rend aux autres ce qu'on leur avait pris.
    const faits = []
    for (const x of p.parts) {
      if (await A.debiter(x.bon.id, x.montant, null) === null) {
        for (const f of faits) await B.sb('rpc/code_rendre', { methode: 'POST', corps: { p_id: f.bon.id, p_montant: f.montant } })
        return B.reponse(409, { erreur: 'Le code ' + x.bon.code + ' n\'est plus valable ou a déjà servi.' })
      }
      faits.push(x)
    }
    const ins = (await B.sb('inscriptions', { methode: 'POST', corps: Object.assign(fiche, { statut: 'confirmee', paye_le: new Date().toISOString() }) }))[0]
    for (const x of p.parts) await B.sb('bons_cadeaux?id=eq.' + x.bon.id, { methode: 'PATCH', corps: { inscription_id: ins.id } })
    await E.sansRisque(async () => { const d = await B.dateEtLieu(ev.id); return E.reservation(ins, d.ev, d.lieu) })
    return B.reponse(200, { confirme: true, date: ev.date_event, type: ev.type })
  }

  const ins = (await B.sb('inscriptions', { methode: 'POST', corps: Object.assign(fiche, { statut: 'attente_paiement' }) }))[0]
  const commande = await B.paypal('/v2/checkout/orders', {
    intent: 'CAPTURE',
    purchase_units: [{
      reference_id: 'journee', custom_id: 'I:' + ins.id,
      description: (ev.type || 'Journée karting') + ' du ' + ev.date_event + (p.deduit ? ' (' + p.deduit + ' € de codes déduits)' : ''),
      amount: { currency_code: 'EUR', value: B.euros(reste) },
    }],
  })
  await B.sb('inscriptions?id=eq.' + ins.id, { methode: 'PATCH', corps: { paiement_ref: commande.id } })
  return B.reponse(200, { orderID: commande.id })
}

// Les codes employés pour une réservation :
//   - le code tapé dans la fenêtre (bon_code) ;
//   - et, pour une famille connectée qui le demande (avec_compte), tous ses
//     codes à elle, les plus proches de leur fin d'abord (espace Mon compte).
// Rend { parts: [{ bon, montant }], deduit, offert, reste } ou { erreur }.
async function planCodes(ev, d, essai, event) {
  const bons = []
  if (d.bon_code) {
    const c = await A.lireCode(d.bon_code, essai)
    if (c.erreur) return { erreur: c.erreur }
    bons.push(c.bon)
  }
  if (d.avec_compte && event) {
    const h = event.headers || {}
    const u = await C.utilisateur(h.authorization || h.Authorization)
    if (u) (await C.codesDe(u.email, essai)).forEach(b => { if (!bons.some(x => x.id === b.id)) bons.push(b) })
  }
  const parts = []
  let reste = Math.round(Number(ev.prix) * 100) / 100, offert = 0
  for (const bon of bons) {
    if (reste <= 0) break
    const m = A.partage(reste, bon.solde).deduit
    if (!(m > 0)) continue
    parts.push({ bon, montant: m })
    reste = Math.round((reste - m) * 100) / 100
    if (bon.nature === 'offert') offert += m
  }
  const deduit = Math.round((Number(ev.prix) - reste) * 100) / 100
  return { parts, deduit, offert: Math.round(offert * 100) / 100, reste }
}

// Ce que les codes règlent sur une date, sans rien écrire : la fenêtre de
// réservation l'affiche dès qu'un code est saisi, ou dès l'ouverture pour une
// famille connectée.
async function verifierCode(d, event) {
  const ev = (await B.sb('events?id=eq.' + encodeURIComponent(d.event_id) + '&select=prix,essai'))[0]
  if (!ev || ev.essai !== B.config().essai || !(ev.prix > 0)) return B.reponse(409, { erreur: 'Cette date n\'est plus ouverte aux réservations.' })
  const p = await planCodes(ev, d, B.config().essai, event)
  if (p.erreur) return B.reponse(409, { erreur: p.erreur })
  const restant = p.parts.reduce((s, x) => s + Number(x.bon.solde) - x.montant, 0)
  return B.reponse(200, { deduit: p.deduit, reste: p.reste, solde_apres: Math.round(restant * 100) / 100, codes: p.parts.map(x => ({ code: x.bon.code, montant: x.montant })) })
}

async function cadeau(d) {
  const f = (await B.sb('formules?id=eq.' + encodeURIComponent(d.formule_id) + '&actif=eq.true&bon_cadeau=eq.true&select=id,libelle,prix_conseille'))[0]
  if (!f || !(f.prix_conseille > 0)) return B.reponse(409, { erreur: 'Cette formule ne se vend pas en bon cadeau.' })
  const nom = B.texte(d.acheteur_nom, 120), email = B.texte(d.acheteur_email, 120)
  if (!nom || !B.emailValide(email)) return B.reponse(400, { erreur: 'Il manque votre nom ou un email valide.' })
  const bon = (await B.sb('bons_cadeaux', { methode: 'POST', corps: {
    code: B.codeCadeau(), formule_id: f.id, libelle: f.libelle, montant: f.prix_conseille,
    acheteur_nom: nom, acheteur_email: email, essai: B.config().essai,
    beneficiaire: B.texte(d.beneficiaire, 120) || null, message: B.texte(d.message, 500) || null,
  } }))[0]
  const commande = await B.paypal('/v2/checkout/orders', {
    intent: 'CAPTURE',
    purchase_units: [{
      reference_id: 'cadeau', custom_id: 'B:' + bon.id,
      description: 'Bon cadeau : ' + f.libelle,
      amount: { currency_code: 'EUR', value: B.euros(f.prix_conseille) },
    }],
  })
  await B.sb('bons_cadeaux?id=eq.' + bon.id, { methode: 'PATCH', corps: { paiement_ref: commande.id } })
  return B.reponse(200, { orderID: commande.id })
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return B.reponse(405, { erreur: 'POST seulement' })
  if (!B.active()) return B.reponse(503, { erreur: 'La boutique n\'est pas encore ouverte.' })
  let d
  try { d = JSON.parse(event.body || '{}') } catch (e) { return B.reponse(400, { erreur: 'Demande illisible.' }) }
  try {
    if (d.quoi === 'code') return await verifierCode(d, event)
    if (d.quoi === 'journee') return await journee(d, event)
    if (d.quoi === 'cadeau') return await cadeau(d)
    return B.reponse(400, { erreur: 'Demande inconnue.' })
  } catch (e) {
    console.error('[paiement-creer]', e.message)
    return B.reponse(502, { erreur: 'Le paiement n\'a pas pu être préparé. Réessayez, ou appelez JB.' })
  }
}

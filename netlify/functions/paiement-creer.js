// paiement-creer : prépare un paiement, une réservation ou un bon cadeau.
//
// Le prix ne vient jamais du navigateur : il est relu dans la base (la date
// pour une journée, la formule pour un bon cadeau). La réservation ou le bon
// est enregistré « en attente de paiement », puis la commande PayPal est créée
// avec sa référence. paiement-valider encaissera.
//
// Corps attendu (JSON) :
//   { quoi: 'journee', event_id, prenom, nom, age?, email, telephone?, bon_code? }
//   { quoi: 'code', event_id, bon_code }   (ce que le code règle, sans rien écrire)
//   { quoi: 'cadeau', formule_id, acheteur_nom, acheteur_email, beneficiaire?, message? }
const B = require('./_boutique')
const E = require('./_emails')
const A = require('./_avoirs')

async function journee(d) {
  const ev = (await B.sb('events?id=eq.' + encodeURIComponent(d.event_id) +
    '&select=id,date_event,type,prix,nb_places,nb_inscrits,status,visible_site,formule_id,essai'))[0]
  const aujourdhui = new Date().toISOString().slice(0, 10)
  const essai = B.config().essai
  // Le site réel ne vend que des dates réelles, le site d'essai que des dates d'essai.
  if (!ev || ev.essai !== essai || !ev.visible_site || ev.status !== 'Open' || ev.date_event < aujourdhui) return B.reponse(409, { erreur: 'Cette date n\'est plus ouverte aux réservations.' })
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

  // Un code (bon ou avoir, fiche 2026-12-09-bons-et-avoirs) se déduit du prix :
  // s'il couvre tout, pas de PayPal ; sinon PayPal encaisse le reste, et le code
  // n'est débité qu'une fois le paiement encaissé (paiement-valider).
  let bon = null, deduit = 0
  if (d.bon_code) {
    const c = await A.lireCode(d.bon_code, essai)
    if (c.erreur) return B.reponse(409, { erreur: c.erreur })
    bon = c.bon
    deduit = A.partage(ev.prix, bon.solde).deduit
    Object.assign(fiche, { bon_code: bon.code, code_montant: deduit, code_nature: bon.nature })
  }
  const reste = Math.round((Number(ev.prix) - deduit) * 100) / 100

  if (bon && reste <= 0) {
    if (await A.debiter(bon.id, deduit, null) === null) return B.reponse(409, { erreur: 'Ce code n\'est pas valable ou a déjà servi.' })
    const ins = (await B.sb('inscriptions', { methode: 'POST', corps: Object.assign(fiche, { statut: 'confirmee', paye_le: new Date().toISOString() }) }))[0]
    await B.sb('bons_cadeaux?id=eq.' + bon.id, { methode: 'PATCH', corps: { inscription_id: ins.id } })
    await E.sansRisque(async () => { const d = await B.dateEtLieu(ev.id); return E.reservation(ins, d.ev, d.lieu) })
    return B.reponse(200, { confirme: true, date: ev.date_event, type: ev.type })
  }

  const ins = (await B.sb('inscriptions', { methode: 'POST', corps: Object.assign(fiche, { statut: 'attente_paiement' }) }))[0]
  const commande = await B.paypal('/v2/checkout/orders', {
    intent: 'CAPTURE',
    purchase_units: [{
      reference_id: 'journee', custom_id: 'I:' + ins.id,
      description: (ev.type || 'Journée karting') + ' du ' + ev.date_event + (deduit ? ' (code ' + bon.code + ' déduit)' : ''),
      amount: { currency_code: 'EUR', value: B.euros(reste) },
    }],
  })
  await B.sb('inscriptions?id=eq.' + ins.id, { methode: 'PATCH', corps: { paiement_ref: commande.id } })
  return B.reponse(200, { orderID: commande.id })
}

// Ce qu'un code règle sur une date, sans rien écrire : la fenêtre de
// réservation l'affiche dès que le code est saisi.
async function verifierCode(d) {
  const ev = (await B.sb('events?id=eq.' + encodeURIComponent(d.event_id) + '&select=prix,essai'))[0]
  if (!ev || ev.essai !== B.config().essai || !(ev.prix > 0)) return B.reponse(409, { erreur: 'Cette date n\'est plus ouverte aux réservations.' })
  const c = await A.lireCode(d.bon_code, B.config().essai)
  if (c.erreur) return B.reponse(409, { erreur: c.erreur })
  const p = A.partage(ev.prix, c.bon.solde)
  return B.reponse(200, { deduit: p.deduit, reste: p.reste, solde_apres: Math.round((c.bon.solde - p.deduit) * 100) / 100 })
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
    if (d.quoi === 'code') return await verifierCode(d)
    if (d.quoi === 'journee') return await journee(d)
    if (d.quoi === 'cadeau') return await cadeau(d)
    return B.reponse(400, { erreur: 'Demande inconnue.' })
  } catch (e) {
    console.error('[paiement-creer]', e.message)
    return B.reponse(502, { erreur: 'Le paiement n\'a pas pu être préparé. Réessayez, ou appelez JB.' })
  }
}

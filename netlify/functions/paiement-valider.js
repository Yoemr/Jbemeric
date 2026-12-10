// paiement-valider : encaisse une commande PayPal validée par le client.
//
// L'encaissement se fait ici, côté serveur : le navigateur ne peut pas se
// déclarer payé. La somme encaissée est comparée à celle enregistrée ; la
// réservation passe « payee » (la jauge de la date baisse seule, par le
// déclencheur de la base) ou le bon cadeau passe « paye ». Un bon n'expire
// pas : « sans durée de validité », règle de JB dans la FAQ.
// Appeler deux fois pour la même commande ne fait rien de plus.
const B = require('./_boutique')
const E = require('./_emails')
const A = require('./_avoirs')

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return B.reponse(405, { erreur: 'POST seulement' })
  if (!B.active()) return B.reponse(503, { erreur: 'La boutique n\'est pas encore ouverte.' })
  let d
  try { d = JSON.parse(event.body || '{}') } catch (e) { return B.reponse(400, { erreur: 'Demande illisible.' }) }
  const id = B.texte(d.orderID, 64)
  if (!/^[A-Z0-9-]+$/i.test(id)) return B.reponse(400, { erreur: 'Commande inconnue.' })

  try {
    const ins = (await B.sb('inscriptions?paiement_ref=eq.' + encodeURIComponent(id) + '&select=id,statut,montant,code_montant,code_nature,codes,event_id,prenom,nom,age,email,telephone,bon_code,notes,essai'))[0]
    const bon = ins ? null : (await B.sb('bons_cadeaux?paiement_ref=eq.' + encodeURIComponent(id) + '&select=id,statut,montant,code,libelle,acheteur_nom,acheteur_email,beneficiaire,message'))[0]
    const ligne = ins || bon
    if (!ligne) return B.reponse(404, { erreur: 'Commande inconnue.' })

    // Déjà encaissée : on renvoie le même résultat.
    if (ins && ins.statut === 'payee') return B.reponse(200, { ok: true, quoi: 'journee' })
    if (bon && bon.statut === 'paye') return B.reponse(200, { ok: true, quoi: 'cadeau', code: bon.code, libelle: bon.libelle })

    const r = await B.paypal('/v2/checkout/orders/' + encodeURIComponent(id) + '/capture')
    const capture = (((r.purchase_units || [])[0] || {}).payments || {}).captures || []
    const c = capture[0] || {}
    if (r.status !== 'COMPLETED' || c.status !== 'COMPLETED') return B.reponse(402, { erreur: 'Le paiement n\'a pas abouti.' })
    // Pour une réservation réglée en partie par un code, PayPal n'encaisse que le reste.
    const attendu = ins ? Number(ins.montant) - Number(ins.code_montant || 0) : Number(ligne.montant)
    if (!c.amount || c.amount.currency_code !== 'EUR' || B.euros(c.amount.value) !== B.euros(attendu)) {
      console.error('[paiement-valider] montant inattendu', id, c.amount, attendu)
      return B.reponse(409, { erreur: 'Le montant reçu ne correspond pas. JB va vous recontacter.' })
    }
    const maintenant = new Date().toISOString()
    if (ins) {
      const maj = { statut: 'payee', paye_le: maintenant }
      // Les codes ne sont débités qu'ici, une fois le reste encaissé. Si l'un a
      // servi entre-temps ailleurs, la place reste payée et JB est prévenu de l'écart.
      const parts = Array.isArray(ins.codes) && ins.codes.length ? ins.codes
        : (ins.bon_code && Number(ins.code_montant) > 0 ? [{ code: ins.bon_code, montant: Number(ins.code_montant) }] : [])
      const rates = []
      for (const x of parts) {
        const id = x.id || ((await B.sb('bons_cadeaux?code=eq.' + encodeURIComponent(x.code) + '&essai=eq.' + !!ins.essai + '&select=id'))[0] || {}).id
        const solde = id ? await A.debiter(id, x.montant, ins.id) : null
        if (solde === null) rates.push(x.code + ' (' + x.montant + ' €)')
      }
      if (rates.length) {
        maj.notes = [ins.notes, 'À vérifier : code non débité, déjà utilisé ailleurs entre-temps : ' + rates.join(', ') + '.'].filter(Boolean).join(' ')
        await E.sansRisque(() => E.pourYoan('Code non débité', 'Réservation ' + ins.id + ' de ' + ins.prenom + ' ' + ins.nom + ' : PayPal a encaissé le reste, mais ces codes n\'ont pas pu être débités : ' + rates.join(', ') + '.'))
      }
      await B.sb('inscriptions?id=eq.' + ins.id, { methode: 'PATCH', corps: maj })
      // Les emails partent après l'enregistrement du paiement, et un échec
      // d'envoi ne change rien à la réponse : la place est payée.
      await E.sansRisque(async () => { const d = await B.dateEtLieu(ins.event_id); return E.reservation(ins, d.ev, d.lieu) })
      return B.reponse(200, { ok: true, quoi: 'journee' })
    }
    await B.sb('bons_cadeaux?id=eq.' + bon.id, { methode: 'PATCH', corps: { statut: 'paye', paye_le: maintenant } })
    await E.sansRisque(() => E.cadeau(bon))
    return B.reponse(200, { ok: true, quoi: 'cadeau', code: bon.code, libelle: bon.libelle })
  } catch (e) {
    console.error('[paiement-valider]', e.message)
    return B.reponse(502, { erreur: 'Le paiement n\'a pas pu être confirmé. Ne repayez pas : appelez JB, il vérifie.' })
  }
}

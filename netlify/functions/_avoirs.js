// _avoirs.js : les codes en euros (bons et avoirs) et la clôture d'un stage.
//
// Fiche docs/chantiers/2026-12-09-bons-et-avoirs.md. Un seul module pour le
// site (paiement-creer, paiement-valider), le tableau de bord (fonction avoirs)
// et l'assistant de JB.
//
// Les règles (Yoan et JB, 8 et 9 décembre 2026) :
//   - tout le monde paie le prix du stage ; à la clôture, l'avoir de chacun est
//     ce qu'il a vraiment payé moins le prix du barème pour le nombre final
//     d'enfants, jamais négatif ;
//   - un code offert par JB ne compte pas comme payé ;
//   - JB clôture lui-même, une fois le stage passé ; avant, rien n'est créé ;
//   - un avoir vaut un an (réponse de JB du 9 décembre) ; un bon n'expire pas.
const B = require('./_boutique')
const E = require('./_emails')
const Tarifs = require('../../assets/js/tarifs-calcul.js')

// L'adresse mise sur une réservation prise au téléphone, en attendant la vraie :
// aucun mail d'avoir n'y part.
const ADRESSE_PROVISOIRE = 'jbemeric@jbemeric.com'
const NATURES = ['achete', 'offert', 'avoir']
const NATURE_EN_CLAIR = { achete: 'bon payé', offert: 'bon offert', avoir: 'avoir' }

const arrondi = n => Math.round(Number(n || 0) * 100) / 100
const jourIso = d => d.toISOString().slice(0, 10)
function dansUnAn(iso) { const d = new Date(iso + 'T12:00:00Z'); d.setUTCFullYear(d.getUTCFullYear() + 1); return jourIso(d) }

// ── Lire et débiter un code ─────────────────────────────────────────────────
async function lireCode(saisi, essai) {
  const code = B.texte(saisi, 20).toUpperCase().replace(/\s+/g, '')
  if (!code) return { erreur: 'Saisissez le code.' }
  const bon = (await B.sb('bons_cadeaux?code=eq.' + encodeURIComponent(code) + '&essai=eq.' + !!essai +
    '&select=id,code,nature,statut,montant,solde,valable_jusqu,libelle'))[0]
  if (!bon || bon.statut !== 'paye' || !(Number(bon.solde) > 0)) return { erreur: 'Ce code n\'est pas valable ou a déjà servi.' }
  if (bon.valable_jusqu && bon.valable_jusqu < jourIso(new Date())) return { erreur: 'Ce code a expiré le ' + E.quand(bon.valable_jusqu) + '.' }
  return { bon }
}

// Ce qu'un code règle sur un prix, et ce qui reste à payer.
function partage(prix, solde) {
  const deduit = arrondi(Math.min(Number(prix), Number(solde)))
  return { deduit, reste: arrondi(Number(prix) - deduit) }
}

// Débite le code d'un seul geste (fonction code_debiter de la base). Rend le
// nouveau solde, ou null si le code n'a pas pu être débité.
async function debiter(bonId, montant, inscriptionId) {
  const r = await B.sb('rpc/code_debiter', { methode: 'POST', corps: { p_id: bonId, p_montant: arrondi(montant), p_inscription: inscriptionId } })
  return r == null ? null : Number(r)
}

// Ce qu'une famille a vraiment payé pour sa place : le prix, moins la part
// réglée par un code offert.
function payeReel(ins) {
  const offert = Number(ins.code_offert || 0) || (ins.code_nature === 'offert' ? Number(ins.code_montant || 0) : 0)
  return arrondi(Number(ins.montant || 0) - offert)
}

// ── Le bilan d'un stage, avant et après clôture ────────────────────────────
// Rend tout ce qu'il faut pour montrer à JB ce que la clôture va créer.
async function bilan(eventId) {
  const ev = (await B.sb('events?id=eq.' + encodeURIComponent(eventId) +
    '&select=id,date_event,type,prix,formule_id,circuit_id,cloture_le,cloture_nb,essai'))[0]
  if (!ev) return { erreur: 'Stage introuvable.' }
  const t = ev.formule_id ? (await B.sb('tarifs_formules?formule_id=eq.' + ev.formule_id + '&select=bareme_valide'))[0] : null
  const bareme = t && t.bareme_valide
  const ins = await B.sb('inscriptions?event_id=eq.' + encodeURIComponent(ev.id) + '&statut=in.(payee,confirmee)' +
    '&select=id,prenom,nom,email,montant,code_montant,code_nature,code_offert&order=created_at.asc') || []
  const deja = ins.length ? await B.sb('bons_cadeaux?nature=eq.avoir&source_inscription_id=in.(' + ins.map(i => i.id).join(',') + ')&select=code,montant,source_inscription_id') || [] : []
  const n = ins.length
  const prixFinal = bareme && n ? Tarifs.prixDans(bareme, n) : null
  const maxBareme = bareme ? Math.max.apply(null, Object.keys(bareme).map(Number)) : 0
  const lignes = ins.map(i => {
    const paye = payeReel(i)
    const existant = deja.find(d => d.source_inscription_id === i.id)
    return {
      inscription_id: i.id, nom: [i.prenom, i.nom].filter(Boolean).join(' '), email: i.email,
      paye, avoir: prixFinal == null ? 0 : Tarifs.avoir(paye, prixFinal),
      code: existant ? existant.code : null,
      sans_adresse: !B.emailValide(i.email) || i.email === ADRESSE_PROVISOIRE,
    }
  })
  let raison = null
  if (ev.cloture_le) raison = 'Ce stage est déjà clôturé.'
  else if (!bareme) raison = 'Ce stage n\'a pas de barème validé : pas d\'avoir.'
  // Le barème part du prix pour un enfant seul (290 €). Un stage à un autre prix
  // de la même formule (les journées à 195 € du Rove et de Brignoles) ne donne
  // pas d'avoir : mail de JB du 9 décembre 2026, en attendant que ses offres
  // soient séparées (tâche n° 8).
  else if (Number(ev.prix) !== Number(bareme['1'])) raison = 'Ce stage est à ' + Number(ev.prix) + ' €, pas au prix du barème (' + Number(bareme['1']) + ' €) : pas d\'avoir.'
  else if (ev.date_event > jourIso(new Date())) raison = 'Le stage n\'a pas encore eu lieu : il se clôture après.'
  else if (!n) raison = 'Aucun inscrit confirmé sur ce stage.'
  return {
    ev, bareme, n, prix_final: prixFinal, lignes, raison,
    total: lignes.reduce((s, l) => s + l.avoir, 0),
    alerte: bareme && n > maxBareme ? 'Plus de ' + maxBareme + ' enfants : le barème s\'arrête à ' + maxBareme + ', le prix retenu est celui de ' + maxBareme + '. Vérifiez.' : null,
  }
}

// Le bilan dit en clair, pour JB (assistant, tableau de bord).
function bilanEnClair(b) {
  const quand = E.quand(b.ev.date_event)
  if (b.raison && !b.ev.cloture_le) return 'Stage du ' + quand + ' : ' + b.raison
  const tete = 'Stage du ' + quand + ', ' + b.n + ' enfant' + (b.n > 1 ? 's' : '') + (b.prix_final != null ? ', ' + b.prix_final + ' € chacun au barème' : '') + '.'
  const corps = b.lignes.map(l => '- ' + l.nom + ' : a payé ' + l.paye + ' €, avoir de ' + l.avoir + ' €' +
    (l.code ? ' (code ' + l.code + ')' : '') + (l.avoir > 0 && l.sans_adresse ? ', pas d\'adresse mail' : '')).join('\n')
  return [tete, corps, b.alerte || ''].filter(Boolean).join('\n')
}

// ── La clôture ──────────────────────────────────────────────────────────────
// Verrouille le stage, crée un avoir par famille (un an), envoie les mails.
// Rejouée, elle ne crée rien de plus (stage déjà clôturé, un avoir par réservation).
async function cloturer(eventId) {
  const b = await bilan(eventId)
  if (b.erreur || b.raison) return { erreur: b.erreur || b.raison }
  const verrou = await B.sb('events?id=eq.' + encodeURIComponent(eventId) + '&cloture_le=is.null',
    { methode: 'PATCH', corps: { cloture_le: new Date().toISOString(), cloture_nb: b.n } })
  if (!verrou || !verrou.length) return { erreur: 'Ce stage est déjà clôturé.' }
  const lieu = b.ev.circuit_id ? ((await B.sb('circuits?id=eq.' + b.ev.circuit_id + '&select=nom'))[0] || {}).nom : ''
  const crees = [], sansMail = []
  for (const l of b.lignes) {
    if (!(l.avoir > 0) || l.code) continue
    const bon = (await B.sb('bons_cadeaux', { methode: 'POST', corps: {
      code: B.codeCadeau(), nature: 'avoir', statut: 'paye', paye_le: new Date().toISOString(),
      montant: l.avoir, solde: l.avoir, libelle: 'Avoir du stage du ' + E.quand(b.ev.date_event),
      acheteur_nom: l.nom, acheteur_email: l.sans_adresse ? null : l.email, beneficiaire: l.nom,
      valable_jusqu: dansUnAn(b.ev.date_event), source_inscription_id: l.inscription_id, essai: !!b.ev.essai,
    } }))[0]
    l.code = bon.code
    crees.push(bon)
    if (l.sans_adresse) sansMail.push(l.nom)
    else await E.sansRisque(() => E.code(bon, { stage: b.ev, lieu, prixFinal: b.prix_final, n: b.n, paye: l.paye }))
  }
  b.ev.cloture_le = verrou[0].cloture_le
  return { ok: true, bilan: b, crees, sans_mail: sansMail }
}

// ── Les stages à clôturer ───────────────────────────────────────────────────
// Yoan, 11 décembre 2026 : JB clôture lui-même ; le site le lui rappelle. Un
// stage passé (60 derniers jours), pas encore clôturé, avec au moins un inscrit
// confirmé, au prix du barème de sa formule. Rend [{ id, date_event, type, n }].
async function aCloturer() {
  const auj = jourIso(new Date())
  const depuis = jourIso(new Date(Date.now() - 60 * 864e5))
  const evs = await B.sb('events?essai=eq.false&cloture_le=is.null&date_event=lt.' + auj + '&date_event=gte.' + depuis +
    '&formule_id=not.is.null&select=id,date_event,type,prix,formule_id&order=date_event.asc') || []
  if (!evs.length) return []
  const tarifs = await B.sb('tarifs_formules?bareme_valide=not.is.null&select=formule_id,bareme_valide') || []
  const l = []
  for (const ev of evs) {
    const t = tarifs.find(x => x.formule_id === ev.formule_id)
    if (!t || Number(ev.prix) !== Number(t.bareme_valide['1'])) continue
    const ins = await B.sb('inscriptions?event_id=eq.' + ev.id + '&statut=in.(payee,confirmee)&select=id') || []
    if (ins.length) l.push({ id: ev.id, date_event: ev.date_event, type: ev.type, n: ins.length })
  }
  return l
}

// ── Un code créé à la main par JB ──────────────────────────────────────────
// nature : offert (cadeau de JB) ou achete (payé à JB en main propre).
async function creerCode(d, essai) {
  const montant = arrondi(d.montant)
  if (!(montant > 0) || montant > 2000) return { erreur: 'Le montant doit être entre 1 et 2 000 €.' }
  const nature = d.nature === 'achete' ? 'achete' : d.nature === 'offert' ? 'offert' : null
  if (!nature) return { erreur: 'Dites si le bon est offert ou payé.' }
  const pour = B.texte(d.pour, 120)
  if (!pour) return { erreur: 'Pour qui est ce bon ?' }
  const email = B.texte(d.email, 120)
  if (email && !B.emailValide(email)) return { erreur: 'Cette adresse mail n\'est pas valide.' }
  const bon = (await B.sb('bons_cadeaux', { methode: 'POST', corps: {
    code: B.codeCadeau(), nature, statut: 'paye', paye_le: new Date().toISOString(),
    montant, solde: montant, libelle: nature === 'offert' ? 'Bon offert par JB' : 'Bon payé à JB',
    acheteur_nom: pour, acheteur_email: email || null, beneficiaire: pour,
    message: B.texte(d.message, 500) || null, essai: !!essai,
  } }))[0]
  let mail = false
  if (email) mail = (await E.sansRisque(() => E.code(bon))) === 'envoye'
  return { ok: true, bon, mail }
}

module.exports = { lireCode, partage, debiter, payeReel, bilan, bilanEnClair, cloturer, creerCode, aCloturer, NATURES, NATURE_EN_CLAIR, ADRESSE_PROVISOIRE }

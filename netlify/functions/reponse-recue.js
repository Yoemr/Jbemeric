// reponse-recue.js : JB répond depuis Outlook au mail « nouveau message du site ».
//
// Fiche docs/chantiers/2026-12-04-messages.md, voie A. Brevo reçoit les mails
// adressés à *@reponses.jbemeric.com (entrées MX chez OVH) et les poste ici
// (webhook « inbound », documentation Brevo « Parse inbound email ») :
//   { items: [ { From: { Address }, To: [ { Address } ], Recipients: [...],
//                ExtractedMarkdownMessage, RawHtmlBody, Subject, ... } ] }
//
// Pour chaque mail : l'adresse r-<id>-<sceau>@… désigne le message ; l'auteur
// doit être JB (ou Yoan) ; le texte, sans la citation ni la signature, part
// alors au client par la même voie que le tableau de bord (_messages.repondre :
// mise en forme, signature, historique, « Répondu »). Si ça ne part pas, JB
// est prévenu tout de suite, avec l'adresse du client : rien ne se perd.
//
// Toujours 200 : sinon Brevo renverrait le même mail en boucle.
const B = require('./_boutique')
const E = require('./_emails')
const M = require('./_messages')

function auteursPermis() {
  const e = process.env
  return [e.EMAIL_JB, e.EMAIL_JB_RAPPEL, e.EMAIL_REPONSE, e.EMAIL_YOAN, 'jbemeric@jbemeric.com']
    .filter(Boolean).map(a => a.trim().toLowerCase())
}

// Le markdown de Brevo ramené à du texte simple, comme JB l'a tapé.
function texteSimple(md) {
  return String(md || '')
    .replace(/\r/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')            // images
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')          // liens : le texte seul
    .replace(/(\*\*|__)(.*?)\1/g, '$2').replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/^>.*$/gm, '')                           // citations restées
    .replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n')
    .trim()
}

function adresses(it) {
  return [].concat(it.Recipients || [], it.To || [], it.Cc || [])
    .map(x => (typeof x === 'string' ? x : x && x.Address) || '').filter(Boolean)
}

async function prevenirJB(sujet, texte) {
  const a = process.env.EMAIL_JB || 'jbemeric@jbemeric.com'
  await E.sansRisque(() => E.rappel(a, sujet, '<p style="font-size:15px;line-height:1.6;white-space:pre-wrap">' + E.ech(texte) + '</p>'))
  await E.sansRisque(() => E.pourYoan('[Réponses Outlook] ' + sujet, texte))
}

async function traiter(it) {
  const id = adresses(it).map(M.messageDe).find(Boolean)
  if (!id) return 'pas une adresse de suivi'
  const de = String((it.From && it.From.Address) || '').trim().toLowerCase()
  if (auteursPermis().indexOf(de) === -1) { console.warn('[reponse-recue] auteur refusé', de); return 'auteur refusé' }

  const texte = texteSimple(it.ExtractedMarkdownMessage)
  const pj = (it.Attachments || []).length
  const r = await M.repondre(id, texte, 'outlook', false)
  if (r.erreur) {
    const c = await M.conversation(id).catch(() => null)
    const client = c ? c.message.prenom + ' ' + c.message.nom + ' (' + c.message.email + ')' : 'le client'
    await prevenirJB('Votre réponse n\'est pas partie', 'Votre réponse à ' + client + ' n\'a pas pu partir par le site : ' + r.erreur +
      '\n\nRépondez-lui directement à son adresse : ' + (c ? c.message.email : '') + '\n\nVotre texte :\n' + texte)
    return 'échec : ' + r.erreur
  }
  if (pj) await prevenirJB('Pièce jointe non transmise', 'Votre réponse est bien partie, mais sans ' + (pj > 1 ? 'les ' + pj + ' pièces jointes' : 'la pièce jointe') +
    ' : le site ne les transmet pas. Envoyez-les directement à ' + r.a + '.')
  return 'envoyée à ' + r.a
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return B.reponse(200, { ok: true })
  let d
  try { d = JSON.parse(event.body || '{}') } catch (e) { return B.reponse(200, { ok: false }) }
  const bilan = []
  for (const it of (d.items || [])) {
    try { bilan.push(await traiter(it)) } catch (e) { console.error('[reponse-recue]', e.message); bilan.push('erreur') }
  }
  console.log('[reponse-recue]', JSON.stringify(bilan))
  return B.reponse(200, { ok: true, bilan })
}

exports._interne = { texteSimple, traiter }

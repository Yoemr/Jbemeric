// forum : écrire sur le forum du Paddock, sans compte.
//
// Décision de Yoan, 11 décembre 2026 : le forum est ouvert à tout le monde,
// « c'est l'intérêt ». Personne n'écrit donc en direct dans la base : tout
// passe ici, avec la clé de service, et JB modère depuis la gestion (onglets
// Forum et Réponses, bascule « Afficher sur le site »).
//
// POST { quoi: 'sujet', nom, titre, tag, texte }
// POST { quoi: 'reponse', nom, sujet, texte }
//
// Anti-robot, comme le formulaire de contact : un champ « site_web » caché aux
// humains ; rempli, on répond « ok » sans rien enregistrer. Un lien dans le
// texte est refusé : c'est la signature du robot publicitaire.
const B = require('./_boutique')
const TAGS = ['meca', 'elec', 'chas', 'data', 'regl', 'coaching']
const LIEN = /https?:\/\/|www\.|\.(com|net|ru|xyz|info|biz)\b/i

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return B.reponse(405, { erreur: 'POST seulement' })
  let d
  try { d = JSON.parse(event.body || '{}') } catch (e) { return B.reponse(400, { erreur: 'Demande illisible.' }) }
  if (d.site_web) return B.reponse(200, { ok: true })
  if (!B.config().sbCle) return B.reponse(503, { erreur: 'Le forum ne répond pas pour le moment.' })

  // JB connecté (sa session dans l'en-tête) : son message porte son nom et
  // l'étoile « Coach JB EMERIC », quel que soit le prénom saisi.
  const jb = await B.estAdmin(event.headers && (event.headers.authorization || event.headers.Authorization)).catch(() => false)
  const nom = jb ? 'JB EMERIC' : B.texte(d.nom, 60)
  const texte = B.texte(d.texte, 4000)
  if (nom.length < 2) return B.reponse(400, { erreur: 'Indiquez votre prénom.' })
  if (texte.length < 3) return B.reponse(400, { erreur: 'Le message est vide.' })
  // Le site met une étoile « Coach JB EMERIC » sur les messages de JB, d'après
  // le nom : personne d'autre ne peut le prendre.
  if (!jb && /emeric|jean.?baptiste|^\s*jb\b/i.test(nom)) return B.reponse(400, { erreur: 'Ce nom est réservé. Indiquez votre prénom.' })
  if (LIEN.test(texte) || LIEN.test(nom)) return B.reponse(400, { erreur: 'Les liens ne sont pas acceptés dans le forum.' })

  try {
    if (d.quoi === 'sujet') {
      const titre = B.texte(d.titre, 140)
      if (titre.length < 3) return B.reponse(400, { erreur: 'Donnez un titre au sujet.' })
      if (LIEN.test(titre)) return B.reponse(400, { erreur: 'Les liens ne sont pas acceptés dans le forum.' })
      const tag = TAGS.indexOf(d.tag) !== -1 ? d.tag : 'meca'
      const l = await B.sb('forum_threads', { methode: 'POST', corps: { title: titre, tag, content: texte, author_name: nom } })
      return B.reponse(200, { ok: true, id: l && l[0] && l[0].id })
    }
    if (d.quoi === 'reponse') {
      const sujet = String(d.sujet || '')
      if (!/^[0-9a-f-]{36}$/i.test(sujet)) return B.reponse(400, { erreur: 'Sujet inconnu.' })
      const s = await B.sb('forum_threads?select=id&visible=eq.true&id=eq.' + sujet)
      if (!s || !s.length) return B.reponse(404, { erreur: 'Ce sujet n\'existe plus.' })
      await B.sb('forum_replies', { methode: 'POST', corps: { thread_id: sujet, author_name: nom, content: texte, is_jb: jb } })
      const n = await B.sb('forum_replies?select=id&visible=eq.true&thread_id=eq.' + sujet)
      await B.sb('forum_threads?id=eq.' + sujet, { methode: 'PATCH', corps: { reply_count: (n || []).length, updated_at: new Date().toISOString() } })
      return B.reponse(200, { ok: true })
    }
    return B.reponse(400, { erreur: 'Demande inconnue.' })
  } catch (e) {
    console.error('[forum]', e.message)
    return B.reponse(503, { erreur: 'Le forum ne répond pas pour le moment.' })
  }
}

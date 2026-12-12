// perimetre.js : les pages qui comptent.
//
// Declare par Yoan le 4 aout 2026 : « je veux un focus sur index, academie,
// karting adulte et enfant, competition, coaching, track et paddock. Les
// autres pages honnetement je m'en fous un peu. »
//
// Consequence pour l'audit : un defaut sur une de ces pages est une faute qui
// fait echouer. Un defaut ailleurs est releve mais range a part, sans faire
// echouer, et masque par defaut. Il ne disparait pas, il cesse d'occuper la
// place.
//
// Les feuilles et les scripts suivent leurs pages : un CSS charge par au moins
// une page du perimetre est dans le perimetre.

// 9 octobre 2026, Yoan : « je voudrais qu'on se focus uniquement sur tout ce
// qui concerne le karting et rien d'autre pour l'instant. On va cacher le
// reste. » Le perimetre suit ce qui se voit : les pages karting, et les pages
// qu'un visiteur du site karting peut atteindre par le menu ou le pied de
// page. La reservation passe par le formulaire de contact, la connexion sert
// a JB, les pages legales sont obligatoires pour la mise en ligne.
const PAGES = [
  'index.html',
  'academie.html',
  'admin/legal/contact.html',
  'admin/legal/mentions-legales.html',
  'admin/legal/confidentialite.html',
  'admin/login.html',
  'paddock/palmares.html',        // reaffiche le 13 octobre 2026 (D-207)
  'compte.html',                  // Mon compte des familles, 10 decembre 2026 (accord de Yoan)
  'groupes/karting-groupes.html', // reaffichee le 10 decembre 2026 (accord de Yoan)
  // 11 decembre 2026, Yoan : « rouvre le perimetre ». Chantiers voiture
  // (stages, track days), Coaching et Paddock, chacun dans sa conversation.
  // Ces pages restent masquees au public tant qu'elles ne sont pas finies.
  'coaching.html',
  'evenements.html',
  'evenement.html',
  'paddock.html',
]

// Masquees le 9 octobre 2026 (theme.css section 5), donc sorties du
// perimetre sans etre supprimees. Elles y reviennent avec leur affichage.
const MASQUEES = [
  'academie/competition.html',
  'courses-karting.html',       // masquee le 5 novembre 2026 : JB ne fait plus de courses
  'academie/competition-karting.html', // masquee le 30 novembre 2026, refaite dans une conversation a part (Yoan)
]

// Volontairement dehors : le tableau de bord et les autres pages admin/, les
// gabarits d'articles du paddock, et nos-voitures dont le sort n'est pas tranche.

function estDedans(chemin, ctx) {
  if (PAGES.includes(chemin)) return true

  // Un fichier partage suit ses pages. Une feuille chargee par une page du
  // perimetre compte, meme si elle sert aussi ailleurs.
  if (chemin.endsWith('.css')) {
    const nom = chemin.replace(/^assets\/css\//, '')
    return ctx.pages.some(p => PAGES.includes(p.chemin) && p.feuilles.some(f => f.endsWith(nom)))
  }
  if (chemin.endsWith('.js')) {
    if (chemin.startsWith('outil-dev/')) return false
    // Le code serveur (paiement, contact, assistant de JB, relais) sert les
    // pages du perimetre sans qu'aucune ne le charge par une balise. Le 4
    // decembre 2026, une apostrophe non echappee dans mcp.js cassait
    // l'assistant du site d'essai : l'audit l'avait vue, et la masquait.
    if (chemin.startsWith('netlify/functions/')) return true
    const nom = chemin.replace(/^assets\/js\//, '')
    return ctx.pages.some(p => PAGES.includes(p.chemin) && p.html.includes(nom))
  }

  return false
}

module.exports = { PAGES, MASQUEES, estDedans }

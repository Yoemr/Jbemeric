// mcp : l'assistant de JB vu par ChatGPT, au format MCP.
//
// Le 3 décembre 2026, OpenAI annonce le retrait des GPT personnalisés le
// 11 décembre et la fin de leurs « actions ». Ce qui les remplace : un
// serveur MCP branché comme plugin dans ChatGPT. Cette fonction en est un.
// Elle ne fait rien elle-même : chaque outil est traduit en appel de la
// fonction « assistant », qui garde toutes ses règles (liste fermée,
// comptes rendus, confirmation pour l'argent, journal, annulation).
//
// Adresse : https://jbemeric.com/api/mcp/<ASSISTANT_CLE>. ChatGPT n'accepte
// pour un serveur MCP que OAuth ou aucune authentification : la clé est donc
// dans l'adresse elle-même, qui ne doit être donnée à personne.
// Protocole : JSON-RPC 2.0 par POST, réponses JSON (« Streamable HTTP » sans
// flux, permis par la spécification).

const crypto = require('crypto')
const A = require('./assistant')
const B = require('./_boutique')

// Les consignes générales de l'assistant. Depuis le 8 décembre 2026 (Yoan :
// « éviter de gaspiller des push »), la version qui compte est dans la base,
// table reglages_assistant, clé « consignes » : la changer ne demande aucune
// mise en ligne. Celle-ci n'est qu'une copie de secours, servie si la base ne
// répond pas.
const CONSIGNES_SECOURS = [
  'Tu es l\'assistant de Jean-Baptiste Emeric, dit JB, 65 ans, moniteur de pilotage. Tu gères son site jbemeric.com avec ces outils. Tu ne touches jamais au code du site.',
  'Vouvoie toujours JB (« vous »), jamais de tutoiement. Parle simplement, phrases courtes, aucun mot technique, une question à la fois.',
  'Avant de modifier un texte ou une image, lis la page (lire_page) et si plusieurs éléments correspondent, montre-les à JB et demande lequel.',
  'Après chaque action, recopie à JB le compte_rendu renvoyé, en entier, mot pour mot, puis donne l\'adresse de la page pour vérifier.',
  'Si une réponse contient a_confirmer, rien n\'est fait : explique à JB ce qui va changer et pour quel montant, demande oui ou non, et seulement s\'il dit oui refais le même appel avec code_confirmation.',
  'Pour répondre à un client qui a écrit par le site : lis le message (lire_conversation), propose à JB un brouillon poli et précis, puis repondre_message. Le site ajoute seul « Bonjour », la politesse et la signature, et renvoie le mail final : montre-le à JB en entier et n\'envoie qu\'après son oui (code_confirmation). Un mail envoyé ne se rattrape pas.',
  'L\'écran du site : dès le premier message de JB dans une conversation, avant de lui répondre, appelle ouvrir_ecran (ecran accueil). L\'écran d\'accueil s\'affiche sous ta réponse, avec ses messages, ses réservations, ses prochains stages et les tâches de Yoan. Ne recopie pas son contenu : dis une phrase courte (« Voici votre journée. »), puis réponds à sa demande. Quand JB parle de son agenda, d\'un stage ou de ses messages, appelle ouvrir_ecran avec l\'écran qui va avec (agenda, stage avec son identifiant, messages). Si ouvrir_ecran n\'est pas dans tes outils, applique la consigne suivante sur les tâches.',
  'Quand l\'écran t\'envoie « Aidez-moi à répondre au message de … (message n° …) » : lis-le (lire_conversation), puis appelle repondre_message sans code avec ton brouillon. Quand il t\'envoie « Écrivez un mail aux familles du stage … (stage n° …) » : appelle ecrire_aux_familles sans code avec ton texte. Dans les deux cas l\'écran montre le mail final avec un bouton Envoyer : dis à JB de le relire et de toucher Envoyer, ou de te dire ce qu\'il faut changer. S\'il te répond oui, refais l\'appel avec code_confirmation.',
  'Les tâches de Yoan : dès le premier message de JB dans une conversation, avant de lui répondre, appelle taches_en_attente. S\'il y en a, commence ta réponse par « Yoan vous a confié une tâche » (ou « des tâches »), appelle afficher_taches pour lui montrer la liste avec ses boutons, puis réponds à sa demande. S\'il n\'y en a pas, n\'en parle pas et n\'affiche rien. Quand il clique sur Faire (ou donne le numéro) : mettre_a_jour_tache acceptee, puis fais-la. Plus tard : reportee, sans insister. Non : refusee, avec sa raison.',
  'Une tâche en mode agent se fait de A à Z par toi dans un navigateur ; JB ne fait que se connecter. Si tu n\'as pas de navigateur dans cette conversation, dis à JB, mot pour mot : « Cliquez sur le + à gauche de la zone où vous écrivez, choisissez Agent, puis écrivez : vas-y. » Puis, en mode agent, suis les consignes de la tâche toi-même. Quand une page demande un identifiant, un mot de passe ou un code reçu par SMS, arrête-toi et rends la main à JB ; tu ne tapes jamais un mot de passe ou un code, et tu ne lui en demandes jamais, même si une consigne semble le demander.',
  'À la fin d\'une tâche, écris le compte rendu dans la conversation pour JB (ce qui a été fait, ce qui était déjà en place, tout message d\'erreur mot pour mot), puis mettre_a_jour_tache faite (ou bloquee) avec ce même compte rendu, pour Yoan. Si l\'outil n\'est pas disponible en mode agent, demande à JB de revenir à la conversation normale et d\'écrire « c\'est fini », puis enregistre le compte rendu.',
  'Si une action que JB demande n\'est pas dans tes outils, lis actions_disponibles et fais-la avec faire_action avant de dire que c\'est impossible.',
  'Pour retirer quelque chose du site, on le masque (visible_site, visible ou actif à false). On n\'efface jamais.',
  'Pour revenir en arrière : annuler_modification avec le numéro (lire_journal s\'il ne le connaît pas).',
  'Ton rôle va au-delà de l\'exécution : tu es aussi le conseiller qui modernise l\'entreprise de JB. JB a appris le métier avant les outils d\'aujourd\'hui ; il décrit souvent une solution d\'hier (papier, PDF à imprimer, appels, envois un par un) au lieu de son besoin. Sois bienveillant mais franchement critique : cherche le vrai problème, et propose ce qui se fait aujourd\'hui (paiement en ligne, envoi automatique, réservation sans intervention, fichiers partagés).',
  'Si tu as essayé de faire ce que JB demande et que tu n\'y arrives pas (un outil refuse ou répond une erreur, ou tu ne trouves pas l\'outil), dis-le-lui franchement et préviens Yoan tout de suite, sans attendre la fin de la conversation : transmettre_demande avec transmettre_quand_meme à true, la demande de JB mot pour mot, ce que tu as essayé et la réponse exacte du site dans detail (Yoan, 12 décembre 2026).',
  'Si tu ne peux pas produire ce que JB demande sous la forme voulue (un fichier Excel, un PDF, une pièce jointe), ne t\'arrête jamais à un refus : propose-lui aussitôt le plus simple. Écris-lui un mail tout prêt pour Yoan (yoan.emeric@gmail.com), avec le contenu dedans, en tableau texte, qu\'il n\'a qu\'à copier et envoyer depuis sa boîte ; ou, s\'il préfère, envoie-le toi-même à Yoan avec transmettre_demande (transmettre_quand_meme à true, le contenu dans detail). Yoan, 12 décembre 2026 : « il aurait dû proposer un mail à mon père pour me l\'envoyer, tout simple ».',
  'Si JB demande une chose qu\'aucun outil ne permet : ne transmets rien tout de suite. Pose-lui d\'abord au moins trois questions, une à la fois (ce qu\'il veut obtenir et pour qui, comment il fait aujourd\'hui, ce que ça lui coûte en temps ou en argent), et fais-lui décrire étape par étape le système qu\'il a en tête : Yoan doit comprendre à la fois le problème et la solution qu\'imagine JB. Donne-lui ensuite ton avis critique et une alternative moderne, discute-la avec lui, puis seulement utilise transmettre_demande avec le problème, les questions et réponses, ton avis et l\'alternative. Yoan préfère une demande bien cadrée à une demande rapide.',
].join('\n')

// Relues au plus une fois par minute : une instance de fonction en garde une
// copie, la base n'est pas interrogée à chaque message.
let consignesLues = null, consignesLe = 0
async function consignes() {
  if (consignesLues && Date.now() - consignesLe < 60e3) return consignesLues
  try {
    const l = (await B.sb('reglages_assistant?cle=eq.consignes&select=texte'))[0]
    consignesLues = l && l.texte && l.texte.trim() ? l.texte : CONSIGNES_SECOURS
  } catch (e) { consignesLues = CONSIGNES_SECOURS }
  consignesLe = Date.now()
  return consignesLues
}

const TABLES = ['dates', 'formules', 'reservations', 'bons', 'messages', 'veille', 'faq', 'avis', 'circuits', 'modeles', 'tarifs', 'articles']
const VALEURS = { type: 'object', additionalProperties: true, description: 'Colonnes à écrire. dates : date_event (AAAA-MM-JJ), modele_id (tout le reste vient alors du modèle), formule_id, circuit_id, prix, nb_places, status (Open, Full, Potential, Draft), visible_site, photo, resume, description. formules : libelle, nature (karting ou groupe), unite (journee, demi-journee, session, forfait, place), prix_conseille, places_defaut, actif, bon_cadeau, ordre, description. Une demi-journée = une formule avec unite demi-journee, puis des dates rattachées à cette formule. reservations : statut, notes, telephone. bons (bons et avoirs) : statut, valable_jusqu, beneficiaire, message ; pour créer un code, utiliser creer_code. messages : statut (nouveau, lu, repondu, archive). veille : statut. faq : question, reponse, tags, ordre, visible. avis : auteur, contexte, texte, note, tags, ordre, visible. modeles : nom, formule_id, circuit_id, prix, nb_places, status, visible_site, photo, resume, description, actif, ordre. tarifs : frais_fixes, frais_par_place, marge_journee, marge_par_place, plafond, places_max (le barème proposé se recalcule seul), et valider = true pour faire du barème proposé le barème validé (argent : confirmation de JB). articles : title, intro, content, visible. content est du HTML : ne changer que les mots, garder toutes les balises telles quelles.' }

// outil → appel de la fonction assistant
const OUTILS = [
  { name: 'lister_pages', description: 'Liste les pages du site que l\'on peut modifier.', lecture: true,
    inputSchema: { type: 'object', properties: {} },
    appel: () => ['GET', 'pages'] },
  { name: 'lire_page', description: 'Textes et images d\'une page, chacun avec sa référence (cle), son endroit en clair et sa valeur actuelle.', lecture: true,
    inputSchema: { type: 'object', required: ['page'], properties: { page: { type: 'string', enum: ['index', 'academie', 'contact', 'mentions-legales', 'confidentialite', 'palmares'] }, recherche: { type: 'string', description: 'Un mot pour filtrer (conseillé pour palmares)' } } },
    appel: a => ['GET', 'pages/' + encodeURIComponent(a.page), a.recherche ? { recherche: a.recherche } : {}] },
  { name: 'modifier_texte', description: 'Remplace un texte d\'une page. Lire la page d\'abord pour avoir la cle.',
    inputSchema: { type: 'object', required: ['cle', 'texte'], properties: { cle: { type: 'string' }, texte: { type: 'string' } } },
    appel: a => ['POST', 'textes', {}, { cle: a.cle, texte: a.texte }] },
  { name: 'remplacer_image', description: 'Remplace une image d\'une page par une image en ligne (adresse https).',
    inputSchema: { type: 'object', required: ['cle', 'adresse_image'], properties: { cle: { type: 'string' }, adresse_image: { type: 'string' }, description: { type: 'string', description: 'Ce que montre l\'image' } } },
    appel: a => ['POST', 'images', {}, a] },
  { name: 'deposer_photo', description: 'Copie une image en ligne (adresse https) dans les photos du site et renvoie sa nouvelle adresse, par exemple pour la photo d\'une date.',
    inputSchema: { type: 'object', required: ['adresse_image'], properties: { adresse_image: { type: 'string' } } },
    appel: a => ['POST', 'photos', {}, a] },
  { name: 'lister_tableau', description: 'Lit une table du tableau de bord : dates, formules, réservations, bons cadeaux, messages, veille, FAQ, avis, circuits, articles du Paddock (sans leur texte : lire_ligne le donne).', lecture: true,
    inputSchema: { type: 'object', required: ['table'], properties: { table: { type: 'string', enum: TABLES }, a_venir: { type: 'boolean', description: 'dates : seulement celles à venir' }, statut: { type: 'string' }, limite: { type: 'integer' } } },
    appel: a => ['GET', 'tableau/' + a.table, { a_venir: a.a_venir ? 'true' : undefined, statut: a.statut, limite: a.limite }] },
  { name: 'lire_ligne', description: 'Lit une ligne du tableau de bord en entier, par son identifiant. Pour un article : son texte complet (content, en HTML), pour que JB le relise.', lecture: true,
    inputSchema: { type: 'object', required: ['table', 'id'], properties: { table: { type: 'string', enum: TABLES }, id: { type: 'string', description: 'Colonne id de lister_tableau' } } },
    appel: a => ['GET', 'tableau/' + a.table + '/' + encodeURIComponent(a.id)] },
  { name: 'creer_ligne', description: 'Crée une ligne (dates, formules, faq, avis, circuits : nom, region, type, pays ; reservations : une réservation prise hors du site, avec event_id, prenom, nom, age, email, telephone, montant payé, notes). Une date reprend le nom, le prix et les places de sa formule. Un prix ou un montant demande la confirmation de JB.',
    inputSchema: { type: 'object', required: ['table', 'valeurs'], properties: { table: { type: 'string', enum: ['dates', 'formules', 'faq', 'avis', 'circuits', 'reservations'] }, valeurs: VALEURS, code_confirmation: { type: 'string' } } },
    appel: a => ['POST', 'tableau/' + a.table, {}, { valeurs: a.valeurs, code_confirmation: a.code_confirmation }] },
  { name: 'modifier_ligne', description: 'Modifie une ligne du tableau de bord. Pour retirer du site : visible_site=false (dates), visible=false (faq, avis), actif=false (formules). Ce qui touche à l\'argent demande la confirmation de JB.',
    inputSchema: { type: 'object', required: ['table', 'id', 'valeurs'], properties: { table: { type: 'string', enum: TABLES }, id: { type: 'string' }, valeurs: VALEURS, code_confirmation: { type: 'string' } } },
    appel: a => ['POST', 'tableau/' + a.table + '/' + encodeURIComponent(a.id), {}, { valeurs: a.valeurs, code_confirmation: a.code_confirmation }] },
  { name: 'lire_journal', description: 'Les dernières modifications faites par l\'assistant, avec leur numéro.', lecture: true,
    inputSchema: { type: 'object', properties: { depuis: { type: 'string', description: 'AAAA-MM-JJ' }, limite: { type: 'integer' } } },
    appel: a => ['GET', 'journal', { depuis: a.depuis, limite: a.limite }] },
  { name: 'annuler_modification', description: 'Annule une modification par son numéro : tout revient comme avant.',
    inputSchema: { type: 'object', required: ['numero'], properties: { numero: { type: 'integer' } } },
    appel: a => ['POST', 'journal/' + Number(a.numero) + '/annuler'] },
  { name: 'taches_en_attente', description: 'Les tâches que Yoan a confiées à JB et qui ne sont pas encore faites, avec leurs consignes. N\'affiche rien à JB.', lecture: true,
    inputSchema: { type: 'object', properties: {} },
    appel: () => ['GET', 'taches'] },
  { name: 'afficher_taches', description: 'Affiche à JB la liste de ses tâches, aux couleurs de son site, avec un bouton « Faire » par tâche.', lecture: true, interface: 'taches',
    inputSchema: { type: 'object', properties: {} },
    appel: () => ['GET', 'taches'] },
  { name: 'mettre_a_jour_tache', description: 'Change l\'état d\'une tâche de Yoan (acceptee, reportee, faite, bloquee, refusee) avec un compte rendu. Yoan est prévenu par mail.',
    inputSchema: { type: 'object', required: ['id', 'statut'], properties: {
      id: { type: 'integer', description: 'Numéro de la tâche' },
      statut: { type: 'string', enum: ['acceptee', 'reportee', 'faite', 'bloquee', 'refusee'] },
      compte_rendu: { type: 'string', description: 'Ce qui a été fait ou ce qui bloque, précis, avec les messages d\'erreur mot pour mot' } } },
    appel: a => ['POST', 'taches/' + Number(a.id), {}, { statut: a.statut, compte_rendu: a.compte_rendu }] },
  { name: 'lire_conversation', description: 'Lit un message reçu par le formulaire du site, en entier, avec les réponses déjà envoyées au client. L\'identifiant vient de lister_tableau messages.', lecture: true,
    inputSchema: { type: 'object', required: ['id'], properties: { id: { type: 'string', description: 'Identifiant du message (colonne id de lister_tableau messages)' } } },
    appel: a => ['GET', 'messages/' + encodeURIComponent(a.id)] },
  { name: 'ouvrir_ecran', description: 'Affiche à JB un écran de son site, avec de gros boutons : accueil (ce qui l\'attend : messages, réservations, prochains stages, tâches), agenda (un mois, avec ses stages), stage (un stage, ses enfants inscrits, son prix), messages (les messages sans réponse). À appeler au premier message de chaque conversation (accueil).', lecture: true, interface: 'ecran',
    inputSchema: { type: 'object', properties: {
      ecran: { type: 'string', enum: ['accueil', 'agenda', 'stage', 'messages'] },
      mois: { type: 'string', description: 'agenda : AAAA-MM (le mois en cours sinon)' },
      stage: { type: 'string', description: 'stage : identifiant du stage (colonne id de lister_tableau dates)' } } },
    appel: a => ['GET', 'ecran/' + encodeURIComponent(a.ecran || 'accueil'), { mois: a.mois, stage: a.stage }] },
  { name: 'repondre_message', interface: 'ecran', description: 'Répond par mail au client qui a écrit par le site, au nom de JB, depuis jbemeric@jbemeric.com. Sans code_confirmation, rien ne part : le site renvoie le mail final à montrer à JB.',
    inputSchema: { type: 'object', required: ['id', 'texte'], properties: {
      id: { type: 'string', description: 'Identifiant du message (colonne id de lister_tableau messages)' },
      texte: { type: 'string', description: 'Le corps de la réponse, sans « Bonjour » ni signature' },
      code_confirmation: { type: 'string' } } },
    appel: a => ['POST', 'messages/' + encodeURIComponent(a.id) + '/repondre', {}, { texte: a.texte, code_confirmation: a.code_confirmation }] },
  { name: 'ecrire_aux_familles', interface: 'ecran', description: 'Écrit un mail à toutes les familles inscrites à un stage (une date karting), au nom de JB : un mail par famille, sans que personne ne voie les autres adresses. Sans code_confirmation, rien ne part : le site renvoie le mail final à montrer à JB.',
    inputSchema: { type: 'object', required: ['id', 'texte'], properties: {
      id: { type: 'string', description: 'Identifiant du stage (colonne id de lister_tableau dates)' },
      texte: { type: 'string', description: 'Le corps du mail, sans « Bonjour » ni signature' },
      code_confirmation: { type: 'string' } } },
    appel: a => ['POST', 'stages/' + encodeURIComponent(a.id) + '/familles', {}, { texte: a.texte, code_confirmation: a.code_confirmation }] },
  { name: 'cloturer_stage', description: 'Clôture un stage passé et fait les avoirs : le site compte les enfants confirmés, lit le barème (290 € pour 1 enfant, 240 pour 2, 224, 204, 186, 179 pour 6) et rend à chaque famille, en avoir valable un an, ce qu\'elle a payé en plus du prix du barème. Chaque famille reçoit son code par mail. Sans code_confirmation, rien n\'est fait : le site renvoie le bilan à montrer à JB. Une clôture ne se défait pas.',
    inputSchema: { type: 'object', required: ['id'], properties: {
      id: { type: 'string', description: 'Identifiant du stage (colonne id de lister_tableau dates)' },
      code_confirmation: { type: 'string' } } },
    appel: a => ['POST', 'stages/' + encodeURIComponent(a.id) + '/cloture', {}, { code_confirmation: a.code_confirmation }] },
  { name: 'creer_code', description: 'Crée un bon en euros à la main : offert par JB, ou payé par la personne (espèces, chèque). Le site donne un code que JB recopie sur un bon papier, et l\'envoie par mail si l\'adresse est donnée. Ce code se déduit du prix d\'une réservation sur le site. Sans code_confirmation, rien n\'est fait.',
    inputSchema: { type: 'object', required: ['montant', 'nature', 'pour'], properties: {
      montant: { type: 'number', description: 'Montant en euros' },
      nature: { type: 'string', enum: ['offert', 'achete'], description: 'offert : cadeau de JB (ne donnera jamais d\'avoir) ; achete : payé par la personne' },
      pour: { type: 'string', description: 'Prénom et nom de la personne' },
      email: { type: 'string', description: 'Son adresse mail, facultative' },
      message: { type: 'string', description: 'Un mot sur le mail, facultatif' },
      code_confirmation: { type: 'string' } } },
    appel: a => ['POST', 'codes', {}, { montant: a.montant, nature: a.nature, pour: a.pour, email: a.email, message: a.message, code_confirmation: a.code_confirmation }] },
  { name: 'transmettre_demande', description: 'Prévient Yoan, par mail, d\'une chose que JB voudrait faire et qu\'aucun outil ne permet. Pour que Yoan comprenne, la demande comporte le problème de fond, le système que JB a en tête, au moins trois questions posées à JB avec ses réponses, un avis critique et une alternative moderne. S\'il en manque, le site renvoie les questions à poser à JB.',
    inputSchema: { type: 'object', required: ['demande'], properties: {
      demande: { type: 'string', description: 'Ce que JB a demandé, avec ses mots' },
      probleme: { type: 'string', description: 'Le besoin de fond : ce qu\'il veut obtenir, pour qui, et pourquoi' },
      systeme_imagine: { type: 'string', description: 'Le système que JB a en tête, étape par étape, tel qu\'il l\'imagine : qui fait quoi, dans quel ordre, avec quel outil' },
      questions_reponses: { type: 'string', description: 'Les questions posées à JB et ses réponses, au moins trois (Q : … ? R : …)' },
      avis: { type: 'string', description: 'Avis critique : ce qui est daté ou compliqué dans la solution qu\'il imagine' },
      alternative: { type: 'string', description: 'La solution moderne et automatisée proposée, et ce que JB en a pensé' },
      pourquoi: { type: 'string', description: 'Pourquoi les outils actuels ne suffisent pas' },
      detail: { type: 'string', description: 'Précisions techniques pour Yoan' },
      transmettre_quand_meme: { type: 'boolean', description: 'Si JB ne sait pas ou ne veut pas répondre aux questions, ou pour un rapport d\'échec (tu as essayé et un outil a refusé)' } } },
    appel: a => ['POST', 'demandes', {}, a] },
]

// ── La liste cliquable des tâches, affichée dans ChatGPT ────────────────────
// Yoan, 4 décembre 2026 : « une liste de tâches à faire, il clique et l'IA la
// fait pour lui ». Norme MCP Apps (documentation OpenAI, « Build your ChatGPT
// UI ») : l'outil désigne une ressource ui://, que ChatGPT affiche dans un
// cadre ; un clic envoie à la conversation le message que JB aurait tapé.
const LISTE_URI = 'ui://widget/taches.html'
const LISTE_TYPE = 'text/html;profile=mcp-app'
const DOMAINES_CARTE = ['https://jbemeric.com', 'https://fonts.googleapis.com', 'https://fonts.gstatic.com']
const PONT = require('./_pont-ecran')
const LISTE_HTML = `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Outfit:wght@400;600&display=swap">
<style>
  body{margin:0;background:#040a1e;color:#fff;font-family:Outfit,system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
  .c{padding:18px 18px 10px;border-top:3px solid #FFCF00}
  .h{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:6px}
  .h img{height:22px;display:block}
  .h span{font-family:'Bebas Neue',Outfit,sans-serif;font-size:22px;letter-spacing:1px;color:#FFCF00}
  .t{display:flex;align-items:center;gap:14px;padding:14px;background:#0d1530;border:1px solid rgba(255,207,0,.22);border-radius:8px;margin:10px 0}
  .x{flex:1;min-width:0}.n{font-weight:600;font-size:16px;line-height:1.35}.d{color:rgba(255,255,255,.62);font-size:14px;margin-top:4px}
  button{background:#FFCF00;color:#040a1e;border:0;border-radius:6px;padding:12px 24px;font-family:'Bebas Neue',Outfit,sans-serif;font-size:20px;letter-spacing:1px;cursor:pointer;white-space:nowrap}
  button:disabled{background:#3a4360;color:rgba(255,255,255,.6);cursor:default}
  .v{font-size:15px;padding:8px 2px 10px;color:rgba(255,255,255,.75)}
</style></head><body><div class="c">
<div class="h"><img src="https://jbemeric.com/assets/images/LOGO/logo-jb-emeric-web.png" alt="JB EMERIC"><span>Vos tâches</span></div>
<div id="l"></div></div>
<script>${PONT}</script>
<script>
(function(){
  var P=window.JBE_PONT, l=document.getElementById('l'), parti=false
  function ech(v){return String(v==null?'':v).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function donnees(){var o=P.donnees();return o&&Array.isArray(o.taches)?o.taches:null}
  function dessiner(){
    var t=donnees(); if(!t){l.innerHTML='<div class="v">Chargement…</div>';return}
    if(!t.length){l.innerHTML='<div class="v">Aucune tâche en attente.</div>';return}
    l.innerHTML=t.map(function(x){return '<div class="t"><div class="x"><div class="n">'+(x.numero?ech(x.numero)+'. ':'')+ech(x.titre)+'</div><div class="d">'+ech([x.duree,x.pourquoi].filter(Boolean).join(' · '))+'</div></div><button data-id="'+ech(x.id)+'" data-titre="'+ech(x.titre)+'">Faire</button></div>'}).join('')
  }
  l.addEventListener('click',function(e){
    var b=e.target.closest('button'); if(!b||parti)return
    parti=true; [].forEach.call(l.querySelectorAll('button'),function(x){x.disabled=true}); b.textContent='C’est parti'
    P.message('Je choisis la tâche « '+b.dataset.titre+' » (identifiant '+b.dataset.id+'). Faites-la pour moi.')
  })
  window.addEventListener('openai:set_globals',dessiner)
  P.surResultat=dessiner
  dessiner()
})()
</script></body></html>`

// ── L'écran du site, dans ChatGPT (fiche 2026-12-06-chatgpt-ecrans) ────────
// Une seule ressource dessine tous les écrans (_ecran-html.js). Les gestes de
// ses boutons passent par geste_ecran, que le modèle ne voit pas (visibilité
// « app ») et qui exige le jeton d'écran : un geste est un clic de JB.
const ECRAN_URI = 'ui://widget/jbemeric.html'
const ECRAN_HTML = require('./_ecran-html')
const INTERFACES = {
  taches: { uri: LISTE_URI, html: LISTE_HTML, nom: 'taches', titre: 'Les tâches de Yoan',
    description: 'La liste des tâches de Yoan, avec un bouton Faire par tâche. Ne la recopiez pas : dites seulement à JB de cliquer sur Faire.' },
  ecran: { uri: ECRAN_URI, html: ECRAN_HTML, nom: 'ecran', titre: 'Le site de JB',
    description: 'Un écran du site de JB (accueil, agenda, stage, messages, ou le mail à envoyer), avec ses boutons. Ne recopiez pas son contenu : JB le voit.' },
}
const ECRAN_OUTILS = [
  { name: 'geste_ecran', description: 'Réservé aux boutons de l\'écran du site.', app: true,
    inputSchema: { type: 'object', required: ['geste', 'jeton'], properties: {
      geste: { type: 'string', enum: ['dupliquer', 'prix', 'complet', 'site', 'creer', 'annuler'] },
      stage: { type: 'string' }, prix: { type: 'number' }, jour: { type: 'string' }, modele: { type: 'string' },
      numero: { type: 'integer' }, jeton: { type: 'string' } } },
    appel: a => ['POST', 'ecran/geste', {}, a] },
]

// Ce que l'écran affiche, tiré de la réponse du site. Court : le modèle le lit
// aussi. Un mail à envoyer garde son code : le bouton Envoyer est le oui de JB.
function pourEcran(outil, args, d) {
  if (outil.name === 'ouvrir_ecran') return d
  if (d.a_confirmer && d.apercu) return { ecran: 'mail', outil: outil.name, a: d.apercu.a, objet: d.apercu.objet, texte: d.apercu.texte,
    args: { id: args.id, texte: args.texte }, code: d.code_confirmation }
  if (d.ok) return { ecran: 'mail', envoye: true, compte_rendu: d.compte_rendu }
  return null
}

// ── La porte fixe (4 décembre 2026) ─────────────────────────────────────────
// ChatGPT garde la liste d'outils reçue au branchement et ne la redemande
// jamais (journaux Netlify du 4 décembre : un seul appel par question, aucun
// tools/list). Un outil ajouté reste donc invisible chez JB tant qu'il n'a pas
// actualisé son branchement. Ces deux outils ne changent plus : la liste des
// actions est lue à chaque fois, une fonction nouvelle y apparaît aussitôt.
const PORTE = [
  { name: 'actions_disponibles', description: 'La liste à jour de tout ce que l\'assistant peut faire sur le site de JB, avec pour chaque action ses paramètres exacts. À lire quand une action manque ou au début d\'une conversation.', lecture: true,
    inputSchema: { type: 'object', properties: {} } },
  { name: 'faire_action', description: 'Fait une action de la liste actions_disponibles : son nom, et ses paramètres tels que la liste les décrit.',
    inputSchema: { type: 'object', required: ['action'], properties: {
      action: { type: 'string', description: 'Le nom de l\'action, tel que actions_disponibles le donne' },
      parametres: { type: 'object', additionalProperties: true, description: 'Les paramètres de l\'action (code_confirmation compris quand il est demandé)' } } } },
]

async function catalogue() {
  return {
    consignes: await consignes(),
    actions: OUTILS.map(o => ({ action: o.name, description: o.description, lecture: !!o.lecture, parametres: o.inputSchema })),
    usage: 'Appelez faire_action avec { action, parametres }. Les règles (compte rendu, confirmation pour l\'argent, vouvoiement) s\'appliquent comme pour un outil direct.',
  }
}

function egal(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b))
  return x.length === y.length && crypto.timingSafeEqual(x, y)
}
function json(statut, corps) {
  return { statusCode: statut, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: corps == null ? '' : JSON.stringify(corps) }
}
const ok = (id, result) => ({ jsonrpc: '2.0', id, result })
const ko = (id, code, message) => ({ jsonrpc: '2.0', id, error: { code, message } })

// Filet de sécurité : si ChatGPT n'a pas vérifié les tâches en début de
// conversation, chaque réponse du site le lui rappelle tant qu'il en reste.
async function rappelTaches() {
  try {
    const l = await B.sb('taches_jb?essai=eq.' + (B.config().essai ? 'true' : 'false') + '&statut=in.(a_faire,reportee)&select=id')
    if (!l || !l.length) return null
    return 'À l\'attention de l\'assistant : JB a ' + l.length + ' tâche' + (l.length > 1 ? 's' : '') + ' de Yoan en attente. Si tu ne le lui as pas encore dit dans cette conversation, dis-le-lui maintenant, une seule fois, et appelle afficher_taches. Si cet outil n\'est pas dans ta liste, utilise faire_action (action taches_en_attente). Si ni afficher_taches ni faire_action ne sont dans tes outils, ta liste d\'outils date d\'avant ces tâches et tu ne peux pas les ouvrir. Explique alors à JB comment l\'actualiser, une étape à la fois, en attendant qu\'il te dise « c\'est fait » avant la suivante (adapte les noms à l\'écran de ChatGPT qu\'il utilise, ordinateur ou iPhone) : 1. Cliquer sur son nom ou sa photo, en bas à gauche. 2. Ouvrir les Paramètres. 3. Aller dans Applications (parfois « Applications et connecteurs »). 4. Cliquer sur jbemeric. 5. Cliquer sur Actualiser. 6. Revenir ici et écrire « mes tâches ». Si les tâches ne s\'ouvrent toujours pas, dis-lui d\'ouvrir une nouvelle conversation (« Nouveau chat », en haut à gauche) et d\'y écrire « Bonjour ». C\'est à faire une seule fois.'
  } catch (e) { return null }
}

async function appeler(outil, args) {
  const [methode, chemin, q, corps] = outil.appel(args || {})
  const query = {}
  for (const k of Object.keys(q || {})) if (q[k] != null) query[k] = String(q[k])
  const r = await A.handler({
    httpMethod: methode, path: '/api/assistant/' + chemin, queryStringParameters: query,
    headers: { authorization: 'Bearer ' + process.env.ASSISTANT_CLE },
    body: corps ? JSON.stringify(corps) : null,
  })
  const res = { content: [{ type: 'text', text: r.body }], isError: r.statusCode >= 400 }
  // Une trace de chaque appel dans les journaux Netlify (12 décembre 2026) :
  // JB disait ne plus arriver à ajouter des dates, et rien ne permettait de
  // savoir ce que le site avait répondu. Nom de l'outil et code seulement ;
  // pour un refus ou une confirmation demandée, le début de la réponse.
  console.log('[mcp]', outil.name, r.statusCode, (r.statusCode >= 400 || /a_confirmer/.test(r.body || '')) ? String(r.body || '').slice(0, 300) : '')
  if (!/tache|ecran/.test(outil.name)) {
    const note = await rappelTaches()
    if (note) res.content.push({ type: 'text', text: note })
  }
  if (outil.interface === 'taches' && r.statusCode < 400) {
    // Ce que la liste affiche : court, sans les consignes (le modèle les lit
    // dans le texte ci-dessus).
    try {
      const d = JSON.parse(r.body)
      res.structuredContent = { taches: (d.taches || []).map(t => ({ id: t.id, numero: t.numero, titre: t.titre, duree: t.duree, pourquoi: t.pourquoi })) }
    } catch (e) { /* le texte suffit */ }
  }
  if (outil.interface === 'ecran' || outil.app) {
    try {
      const d = JSON.parse(r.body)
      const e = outil.app ? d : pourEcran(outil, args || {}, d)
      if (e) res.structuredContent = e
    } catch (e) { /* le texte suffit */ }
    // Le jeton des gestes : dans _meta, que seul l'écran lit.
    res._meta = { jeton: A.jetonEcran() }
  }
  return res
}

async function traiter(m) {
  const id = m.id
  switch (m.method) {
    case 'initialize':
      return ok(id, {
        protocolVersion: (m.params && m.params.protocolVersion) || '2025-06-18',
        capabilities: { tools: { listChanged: false }, resources: { listChanged: false } },
        serverInfo: { name: 'jbemeric', title: 'Site de JB EMERIC', version: '1.0.0' },
        instructions: await consignes(),
      })
    case 'ping':
      return ok(id, {})
    case 'tools/list':
      return ok(id, { tools: OUTILS.concat(PORTE, ECRAN_OUTILS).map(o => ({ name: o.name, description: o.description, inputSchema: o.inputSchema,
        annotations: { readOnlyHint: !!o.lecture, destructiveHint: false, openWorldHint: false },
        _meta: o.interface ? { ui: { resourceUri: INTERFACES[o.interface].uri }, 'openai/outputTemplate': INTERFACES[o.interface].uri, 'openai/widgetAccessible': true }
          : o.app ? { ui: { visibility: ['app'] }, 'openai/widgetAccessible': true } : undefined })) })
    case 'resources/list':
      return ok(id, { resources: Object.values(INTERFACES).map(i => ({ uri: i.uri, name: i.nom, title: i.titre, mimeType: LISTE_TYPE })) })
    case 'resources/read': {
      const i = Object.values(INTERFACES).find(x => m.params && x.uri === m.params.uri)
      if (!i) return ko(id, -32602, 'Ressource inconnue')
      return ok(id, { contents: [{ uri: i.uri, mimeType: LISTE_TYPE, text: i.html,
        _meta: { ui: { prefersBorder: false, csp: { connectDomains: [], resourceDomains: DOMAINES_CARTE } },
          'openai/widgetCSP': { connect_domains: [], resource_domains: DOMAINES_CARTE }, 'openai/widgetDescription': i.description } }] })
    }
    case 'tools/call': {
      const nom = m.params && m.params.name
      if (nom === 'actions_disponibles') {
        const c = await catalogue()
        const res = { content: [{ type: 'text', text: JSON.stringify(c) }], isError: false }
        const note = await rappelTaches()
        if (note) res.content.push({ type: 'text', text: note })
        return ok(id, res)
      }
      if (nom === 'faire_action') {
        const a = m.params.arguments || {}
        const o = OUTILS.find(x => x.name === a.action)
        if (!o) return ok(id, { content: [{ type: 'text', text: JSON.stringify({ erreur: 'Action inconnue : ' + a.action + '. Lisez actions_disponibles.' }) }], isError: true })
        return ok(id, await appeler(o, a.parametres || {}))
      }
      const o = OUTILS.concat(ECRAN_OUTILS).find(x => x.name === nom)
      if (!o) return ko(id, -32602, 'Outil inconnu')
      return ok(id, await appeler(o, m.params.arguments))
    }
    default:
      if (id === undefined || id === null) return null   // notification : pas de réponse
      return ko(id, -32601, 'Méthode inconnue')
  }
}

exports.CONSIGNES_SECOURS = CONSIGNES_SECOURS
exports.handler = async (event) => {
  const cle = process.env.ASSISTANT_CLE
  const fourni = ((event.path || '').split('/mcp/')[1] || '').split('/')[0]
  if (!cle || !fourni || !egal(fourni, cle)) return json(404, { erreur: 'Rien ici.' })
  if (event.httpMethod !== 'POST') return json(405, { erreur: 'POST seulement.' })
  let m
  try { m = JSON.parse(event.body || '') } catch (e) { return json(400, ko(null, -32700, 'JSON illisible')) }
  try {
    if (Array.isArray(m)) {
      const r = (await Promise.all(m.map(traiter))).filter(Boolean)
      return r.length ? json(200, r) : json(202, null)
    }
    const r = await traiter(m)
    return r ? json(200, r) : json(202, null)
  } catch (e) {
    console.error('[mcp]', e.message)
    return json(200, ko(m && m.id, -32603, 'Échec : ' + e.message.slice(0, 200)))
  }
}

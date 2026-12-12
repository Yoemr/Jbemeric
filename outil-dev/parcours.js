// parcours.js : est-ce qu'un visiteur peut cliquer ?
//
//   node outil-dev/parcours.js            joue tous les parcours
//   node outil-dev/parcours.js accordeon  seulement ceux dont le nom contient ca
//
// ── Ce que ca repond, et que rien d'autre ne repondait ──────────────────────
// L'audit verifie que les liens pointent quelque part. fumee.js verifie que les
// pages ne plantent pas. Aucun des deux ne verifie qu'un bouton FAIT quelque
// chose.
//
// Or une bonne partie de ce site ne marche que par JavaScript : les portes de
// l'Academie naviguent par onclick et non par un <a>, l'accordeon de la FAQ
// n'ouvre rien sans son script, le menu telephone est un burger. Un lien
// correct dans le HTML ne prouve rien de tout ca.
//
// ── Ce que ca ne fait pas, volontairement ───────────────────────────────────
// Aucune ecriture dans la base de production de JB. Personne n'a demande a y
// semer des donnees de test.
//
// L'inscription est tout de meme testee, en remplacant fetch le temps du clic :
// la requete est capturee au lieu de partir, la reponse est simulee. Les deux
// parcours d'inscription sont donc jouables partout, y compris chez Yoan.
//
// Restent hors de portee : la connexion, et la sauvegarde d'un texte par JB.
// Elles attendent un environnement separe ou un compte d'essai.
//
// ── Honnetete sur la methode ────────────────────────────────────────────────
// Les clics sont declenches par element.click() via le protocole DevTools, pas
// par un vrai mouvement de souris. Un vrai clic testerait en plus que l'element
// n'est pas recouvert par un autre. C'est une limite connue, assumee, et
// suffisante pour prouver qu'un gestionnaire existe et fonctionne.

const { spawn } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')

// Le lien stable /opt/pw-browsers/chromium suit la version installée : le
// chemin numéroté (chromium-1194) a disparu avec une mise à jour du conteneur.
const CHROME = require('fs').existsSync('/opt/pw-browsers/chromium')
  ? '/opt/pw-browsers/chromium'
  : '/opt/pw-browsers/chromium-1194/chrome-linux/chrome'
const BASE = process.env.JBE_BASE || 'http://localhost:3000'
const PORT = 9334

// Les trois evenements de travail, servis a la place de Supabase. Ecrits une
// seule fois : trois parcours s'en servent, et deux definitions du meme jeu de
// donnees finiraient par diverger.
const PRELUDE_EVENEMENTS = `(function () {
  var tout = [
    { id:'p1', slug:'track-day-ledenon-19-septembre', date_event:'2099-09-19',
      type:'Track-Day GT & Tourisme', status:'Open', prix:'245.00', nb_places:10, nb_inscrits:0,
      visible_site:true, mode:'box', organisateur:'Circuit de Lédenon',
      lien_organisateur:'https://exemple.test/ledenon',
      photo:'assets/images/porsche-gt3-circuit-albi.jpg',
      resume:'Le circuit le plus technique du sud.',
      description:'Premier paragraphe de la journee.\\n\\nSecond paragraphe, apres une ligne vide.',
      circuits:{ nom:'Circuit de Lédenon', region:'Gard (30)' } },
    { id:'p2', slug:'stage-206-grand-sambuc-10-octobre', date_event:'2099-10-10',
      type:'Stage 206 S16', status:'Open', prix:'195.00', nb_places:8, nb_inscrits:0,
      visible_site:true, mode:'entier', organisateur:null, lien_organisateur:null,
      photo:'assets/images/peugeot-206-s16-ricard.jpg',
      resume:'Une journee entiere dans la 206 S16 preparee.',
      description:'Un paragraphe.\\n\\nUn autre paragraphe.',
      circuits:{ nom:'Circuit du Grand Sambuc', region:'Bouches-du-Rhône' } },
    { id:'p3', slug:'track-day-le-luc-7-novembre', date_event:'2099-11-07',
      type:'Track-Day voiture personnelle', status:'Open', prix:'175.00', nb_places:12, nb_inscrits:0,
      visible_site:true, mode:'greffe', organisateur:'Circuit du Var',
      lien_organisateur:'https://exemple.test/var',
      photo:'assets/images/lotus-circuit-du-luc.jpg',
      resume:'Le plus accessible des circuits du Var.',
      description:'Un paragraphe.\\n\\nUn autre paragraphe.',
      circuits:{ nom:'Circuit du Luc', region:'Var (83)' } }
  ]
  var vrai = window.fetch
  window.fetch = function (url) {
    var u = String(url)
    if (u.indexOf('/events?') !== -1) {
      var m = u.match(/slug=eq\\.([a-z0-9-]+)/)
      var r = m ? tout.filter(function (e) { return e.slug === m[1] }) : tout
      return Promise.resolve({ ok:true, status:200, json:function () { return Promise.resolve(r) } })
    }
    return vrai.apply(this, arguments)
  }
})()`

// Trois questions servies a la place de la table faq. Une par tag, plus une
// portant les deux : c'est elle qui prouve qu'une question s'ecrit une fois et
// s'affiche partout ou elle sert.
const PRELUDE_FAQ = `(function () {
  var tout = [
    { question:'Question tag coaching',   reponse:'Reponse A.', tags:['coaching'], ordre:10 },
    { question:'Question deux tags',      reponse:'Reponse B.', tags:['coaching','evenements'], ordre:20 },
    { question:'Question tag evenements', reponse:'Reponse C.', tags:['evenements'], ordre:30 },
    { question:'Question tag academie',   reponse:'Reponse D.', tags:['academie'], ordre:40 }
  ]
  // On rend TOUT, sans filtrer. Un banc qui filtre a la place du code ne
  // teste que lui-meme : le 9 aout, retirer le filtre de faq.js n'a fait
  // echouer aucun parcours tant que le banc faisait le travail.
  //
  // PostgREST filtre bien cote serveur en production. Ce parcours eprouve la
  // seconde barriere, celle de la page, qui est la seule a proteger contre une
  // requete mal formee.
  var vrai = window.fetch
  window.fetch = function (u) {
    if (String(u).indexOf('/faq?') !== -1) {
      return Promise.resolve({ ok:true, status:200, json:function () { return Promise.resolve(tout) } })
    }
    return vrai.apply(this, arguments)
  }
})()`

// Quatre avis servis a la place de la table avis. Deux sans tag, qui doivent
// sortir partout, et deux tagues, qui ne doivent sortir que sur leur page.
// C'est la regle inverse de la FAQ, et c'est elle qu'il faut garder.
const PRELUDE_AVIS = `(function () {
  var tout = [
    { auteur:'General un',  contexte:'Le Luc',  texte:'Avis sans tag, valable partout.', note:5, tags:[],             ordre:10 },
    { auteur:'Pour coaching', contexte:null,    texte:'Avis reserve au coaching.',       note:4, tags:['coaching'],   ordre:20 },
    { auteur:'General deux', contexte:null,     texte:'Second avis sans tag.',           note:5, tags:[],             ordre:30 },
    { auteur:'Pour evenements', contexte:null,  texte:'Avis reserve aux evenements.',    note:5, tags:['evenements'], ordre:40 }
  ]
  // On rend TOUT, sans filtrer, pour la meme raison que le prelude FAQ : un
  // banc qui filtre a la place du code ne mesure que lui-meme.
  var vrai = window.fetch
  window.fetch = function (u) {
    if (String(u).indexOf('/avis?') !== -1) {
      return Promise.resolve({ ok:true, status:200, json:function () { return Promise.resolve(tout) } })
    }
    return vrai.apply(this, arguments)
  }
})()`

// La fenetre de gestion, servie sans toucher a Supabase. Les lectures rendent
// un jeu fixe, les ecritures sont capturees dans window.__envois au lieu de
// partir. C'est ce qui rend ce parcours jouable partout, y compris chez Yoan,
// sur une page qui ecrit dans la base de production.
const PRELUDE_GESTION = `(function () {
  var FAQ = [
    { id:'f1', question:'Faut-il un niveau minimum ?', reponse:'Aucun.', tags:['coaching'], ordre:10, visible:true },
    { id:'f2', question:'Puis-je venir avec ma voiture ?', reponse:'Oui.', tags:['coaching','evenements'], ordre:20, visible:true },
    { id:'f3', question:'Question masquee', reponse:'Texte.', tags:[], ordre:30, visible:false }
  ]
  var EV = [
    { id:'e1', date_event:'2099-09-19', type:'Track-Day GT', mode:'box', slug:'essai-ledenon',
      visible_site:true, status:'Open', prix:245, nb_places:10, nb_inscrits:2, circuit_id:8 },
    { id:'e2', date_event:'2099-10-10', type:'Stage 206', mode:null, slug:null,
      visible_site:false, status:'Potential', prix:195, nb_places:8, circuit_id:7 }
  ]
  var CIRCUITS = [{ id:7, nom:'Circuit du Grand Sambuc' }, { id:8, nom:'Circuit de Lédenon' }]
  // La veille : une date jamais jugee, une retenue, une ecartee. C'est ce
  // melange qui decide quels boutons chaque ligne doit porter.
  var VEILLE = [
    { id:'v1', date_event:'2099-08-18', titre:'Roulage autos',  statut:'nouveau', event_id:null,
      discipline:'auto', genre:'roulage',
      debut:'2099-08-18T06:30:00.000Z', fin:'2099-08-18T16:00:00.000Z',
      photo:'https://static.wixstatic.com/media/photo-1~mv2.jpg', lien:'https://exemple.test/event-details/roulage-auto-1',
      circuit_nom:'Circuit du Luc', pays:'France', region:'Var (83)',
      veille_sources:{ nom:'Circuit du Var, agenda' } },
    { id:'v2', date_event:'2099-08-19', titre:'Roulage motos',  statut:'ecarte',  event_id:null,
      discipline:'moto', genre:'roulage',
      debut:'2099-08-19T12:00:00.000Z', fin:'2099-08-19T16:00:00.000Z',
      photo:null, lien:null,
      circuit_nom:'Circuit du Luc', pays:'France', region:'Var (83)',
      veille_sources:{ nom:'Circuit du Var, agenda' } },
    { id:'v3', date_event:'2099-09-20', titre:'Stage de pilotage GT', statut:'retenu', event_id:'e9',
      discipline:'auto', genre:'stage',
      photo:'https://static.wixstatic.com/media/photo-3~mv2.jpg', lien:'https://exemple.test/event-details/stage-3',
      circuit_nom:'Circuit de Lédenon', pays:'France', region:'Gard (30)',
      veille_sources:{ nom:'Circuit de Lédenon, agenda' } },
    // Une source qui publie son tarif et son texte, comme Ledenon. Le
    // formulaire de creation doit arriver prerempli avec.
    { id:'v4', date_event:'2099-09-11', titre:'Journée auto exclusive', statut:'nouveau', event_id:null,
      discipline:'auto', genre:'roulage', prix:300,
      resume:'7 sessions de 30 minutes. 20 vehicules maximum en piste.',
      debut:null, fin:null, photo:null, lien:'https://exemple.test/journees-autos',
      circuit_nom:'Circuit de Lédenon', pays:'France', region:'Gard (30)',
      veille_sources:{ nom:'Circuit de Lédenon, agenda' } }
  ]
  var FORMULES = [
    { id:101, cle:'karting-enfant-journee', libelle:'Karting enfant, la journée', nature:'karting', unite:'journee',
      prix_conseille:195, places_defaut:6, bon_cadeau:true, actif:true, ordre:100 }
  ]
  var REGLAGES = [{ horizon_mois: 3 }]
  var SOURCES = [
    { id:1, nom:'Circuit du Var, agenda', url:'https://exemple.test/agenda',
      sitemap_url:'https://exemple.test/event-pages-sitemap.xml',
      actif:true, vue_le:'2026-08-09T23:00:00Z', dernier_statut:200, dernier_message:null }
  ]
  var MESSAGES = [
    { id:'m1', created_at:'2099-01-02T10:00:00Z', prenom:'Donna', nom:'Rivera', email:'donna@exemple.test', telephone:null,
      sujet:'karting-adulte', statut:'nouveau', message:'Bonjour,\\nfaites-vous encore des stages ?\\nLigne trois du message, au-dela des 160 premiers caracteres qui etaient seuls visibles avant la refonte de cet onglet, pour verifier que tout se lit.' }
  ]
  var MODELES = [
    { id:3, nom:'Brignoles, enfants, la journee', formule_id:101, circuit_id:7, prix:180, nb_places:5, status:'Open',
      visible_site:true, photo:null, resume:'Une journee de pilotage', description:null, actif:true, ordre:10 }
  ]
  var INSCRITS = [
    { id:'i1', prenom:'Lucas', nom:'Martin', age:10, email:'parent@exemple.test', telephone:'0600000000', statut:'payee', montant:195,
      created_at:'2099-01-05T10:00:00Z', paye_le:'2099-01-05T10:01:00Z', bon_code:null, events:{ date_event:'2099-09-19', type:'Karting enfant' } },
    { id:'i2', prenom:'Emma', nom:'Martin', age:12, email:'Parent@Exemple.test', telephone:null, statut:'confirmee', montant:195,
      created_at:'2099-01-06T10:00:00Z', paye_le:null, bon_code:'JB-AAAA-BBBB', events:{ date_event:'2099-09-19', type:'Karting enfant' } }
  ]
  var BONS = [
    { code:'JB-AAAA-BBBB', libelle:'Karting enfant', montant:195, acheteur_nom:'Paul Durand', acheteur_email:'paul@exemple.test',
      beneficiaire:'Leo', statut:'paye', cree_le:'2099-01-02T10:00:00Z', valable_jusqu:'2099-12-31' }
  ]
  var TACHES = [
    { id:7, cree_le:'2099-01-01T10:00:00Z', titre:'Cocher Transaction search', pourquoi:'Pour retrouver les paiements.', duree:'5 minutes',
      mode:'agent', consignes:'1. ...', statut:'a_faire', compte_rendu:null },
    { id:8, cree_le:'2098-12-01T10:00:00Z', titre:'Tache deja faite', pourquoi:null, duree:null,
      mode:'agent', consignes:'1. ...', statut:'faite', compte_rendu:'Case deja cochee.' }
  ]
  var TARIFS = [
    { id:1, formule_id:6, frais_fixes:127, frais_par_place:168, marge_journee:0, marge_par_place:0, plafond:290, places_max:6,
      bareme_actuel:{ '1':290, '2':240, '3':224, '4':204, '5':186, '6':179 }, bareme_valide:null, valide_le:null,
      formules:{ libelle:'Karting enfant, la journée' } }
  ]
  window.__envois = []
  window.open = function () { var f = { location: { href: '' }, close: function () {} }; window.__fenetre = f; return f }
  var vrai = window.fetch
  window.fetch = function (url, opt) {
    var u = String(url); opt = opt || {}
    // La fonction des taches : capturee, jamais appelee.
    if (u.indexOf('/.netlify/functions/tache') !== -1) {
      window.__envois.push({ methode: 'FONCTION', url: 'tache', corps: opt.body, auth: (opt.headers || {}).Authorization })
      return Promise.resolve({ ok:true, status:200, json:function(){ return Promise.resolve({ url:'https://chatgpt.com/?hints=agent&q=essai' }) } })
    }
    // La fonction des avoirs (cloture, codes) : capturee, jamais appelee.
    if (u.indexOf('/.netlify/functions/avoirs') !== -1) {
      var da = JSON.parse(opt.body || '{}')
      window.__envois.push({ methode: 'FONCTION', url: 'avoirs', corps: opt.body, auth: (opt.headers || {}).Authorization })
      var lignesA = [{ inscription_id:'i1', nom:'Lucas Martin', email:'parent@exemple.test', paye:290, avoir:66, code:null, sans_adresse:false },
                     { inscription_id:'i2', nom:'Emma Martin', email:'jbemeric@jbemeric.com', paye:190, avoir:0, code:null, sans_adresse:true }]
      var ra = da.action === 'bilan' ? { n:3, prix_final:224, total:66, lignes:lignesA, raison:null, alerte:null }
             : da.action === 'cloturer' ? { ok:true, crees:[{ code:'JB-CCCC-DDDD', montant:66, acheteur_nom:'Lucas Martin' }], sans_mail:[] }
             : { ok:true, mail:false, bon:{ code:'JB-EEEE-FFFF', montant:Number(da.montant), nature:da.nature, acheteur_nom:da.pour } }
      return Promise.resolve({ ok:true, status:200, json:function(){ return Promise.resolve(ra) } })
    }
    // La fonction de reponse aux messages : capturee, jamais appelee.
    if (u.indexOf('/.netlify/functions/message-repondre') !== -1) {
      var d = JSON.parse(opt.body || '{}')
      window.__envois.push({ methode: 'FONCTION', url: 'message-repondre', corps: opt.body, auth: (opt.headers || {}).Authorization })
      var r = d.action === 'lire' ? { message: MESSAGES[0], echanges: [{ quand:'2099-01-03T09:00:00Z', sens:'envoye', source:'tableau', texte:'Reponse deja partie' }] }
            : d.action === 'apercu' ? { apercu:true, a:'donna@exemple.test', objet:'Votre demande', texte:'Bonjour Donna,\\n\\n' + d.texte }
            : d.action === 'familles-apercu' ? { apercu:true, nombre:1, a:'1 famille', objet:'Votre stage du samedi 19 septembre, JB EMERIC', texte:'Bonjour,\\n\\n' + d.texte }
            : d.action === 'familles-envoyer' ? { ok:true, nombre:1, envoyes:1, rates:[], a:'1 famille' }
            : { ok:true, a:'donna@exemple.test' }
      return Promise.resolve({ ok:true, status:200, json:function(){ return Promise.resolve(r) } })
    }
    if (u.indexOf('/rest/v1/') === -1) return vrai.apply(this, arguments)
    if (opt.method && opt.method !== 'GET') {
      window.__envois.push({ methode: opt.method, url: u.split('/rest/v1/')[1], corps: opt.body })
      // Le passage de veille rend une ligne par source, comme la vraie.
      var rep = u.indexOf('rpc/veille_passer') !== -1
        ? [{ source:'Circuit du Var, agenda', statut:200, trouves:18, nouveaux:2, message:null }]
        : [{}]
      // Comme la vraie base : une creation repond 201 sans corps.
      if (opt.method === 'POST' && u.indexOf('rpc/') === -1) return Promise.resolve({ ok:true, status:201, text:function(){ return Promise.resolve('') }, json:function(){ return Promise.reject(new SyntaxError('Unexpected end of JSON input')) } })
      return Promise.resolve({ ok:true, status:200, text:function(){ return Promise.resolve(JSON.stringify(rep)) }, json:function(){ return Promise.resolve(rep) } })
    }
    var jeu = u.indexOf('/faq?') !== -1 ? FAQ
            : u.indexOf('/events?') !== -1 ? EV
            : u.indexOf('/veille_candidats?') !== -1 ? VEILLE
            : u.indexOf('/veille_sources?') !== -1 ? SOURCES
            : u.indexOf('/veille_reglages?') !== -1 ? REGLAGES
            : u.indexOf('/formules?') !== -1 ? FORMULES
            : u.indexOf('/messages?') !== -1 ? MESSAGES
            : u.indexOf('/tarifs_formules?') !== -1 ? TARIFS
            : u.indexOf('/taches_jb?') !== -1 ? TACHES
            : u.indexOf('/modeles_dates?') !== -1 ? MODELES
            : u.indexOf('/inscriptions?') !== -1 ? INSCRITS
            : u.indexOf('/bons_cadeaux?') !== -1 ? BONS
            : CIRCUITS
    return Promise.resolve({ ok:true, status:200, text:function(){ return Promise.resolve(JSON.stringify(jeu)) }, json:function(){ return Promise.resolve(jeu) } })
  }
})()`

// Un parcours : une page, une largeur, une action, et ce qu'on attend apres.
// « action » et « attendu » sont evalues dans la page. « attendu » rend un
// booleen, ou une chaine expliquant l'echec.
const PARCOURS = [
  {
    nom: 'accordeon FAQ, Academie',
    page: 'academie.html',
    largeur: 1300,
    action: `document.querySelector('.fq .fq-q').click()`,
    attendu: `!!document.querySelector('.fq.open') || 'aucune question ne s est ouverte'`,
  },
  {
    nom: 'accordeon FAQ, Coaching',
    page: 'coaching.html',
    largeur: 1300,
    action: `document.querySelector('.fq .fq-q').click()`,
    attendu: `!!document.querySelector('.fq.open') || 'aucune question ne s est ouverte'`,
  },
  {
    nom: 'carte Karting de l accueil, vers l Academie',
    page: 'index.html',
    largeur: 1300,
    // Depuis D-212, l'accueil porte une carte par activite (#activites).
    action: `document.querySelector('#activites .act-carte[href*="academie"]').click()`,
    attente: 1200,
    attendu: `location.pathname.includes('academie') || 'la carte n a pas navigue, on est reste sur ' + location.pathname`,
  },
  {
    nom: 'palmares de l Academie, rempli depuis site-data',
    page: 'academie.html',
    largeur: 1300,
    action: `null`,
    attendu: `(function(){ var n = document.querySelectorAll('[data-palmares-une] .ac-pal-item').length, a = window.JBEMERIC_DATA.palmares.filter(function(e){return e.highlight}).length; return n === a || ('colonne : ' + n + ' resultats, a la une : ' + a) })()`,
  },
  {
    nom: 'barre de reservation de l Academie, visible en bas',
    page: 'academie.html',
    largeur: 390,
    action: `null`,
    attendu: `(function(){ var r = document.getElementById('resa-barre').getBoundingClientRect(); return (r.bottom <= innerHeight + 1 && r.top < innerHeight) || ('barre hors ecran, haut a ' + Math.round(r.top)) })()`,
  },
  {
    nom: 'menu burger, telephone',
    page: 'index.html',
    largeur: 390,
    action: `document.getElementById('nav-burger').click()`,
    attendu: `document.getElementById('nav-mobile').classList.contains('open') || 'le menu mobile ne s est pas ouvert'`,
  },
  {
    nom: 'sous-menu Academie, bureau',
    page: 'index.html',
    largeur: 1300,
    action: `null`,
    // Les entrees Karting enfant et Karting adulte, par leur libelle : depuis
    // le 11 decembre 2026 le menu n'ecrit plus les pages masquees, et l'ancien
    // compte par adresse tombait sur Competition karting et Groupes, caches.
    attendu: `[...document.querySelectorAll('#nav-root .nav-sub a')].filter(a => /karting (enfant|adulte)/i.test(a.textContent)).length >= 2 || 'les entrees karting du menu sont absentes'`,
  },
  {
    // Depuis D-208 : une miniature par video, le lecteur n'est pose qu'au clic.
    nom: 'videos YouTube, quatre miniatures sur grand ecran',
    page: 'academie.html',
    largeur: 1300,
    action: `null`,
    attendu: `document.querySelectorAll('[data-videos] .yt-lancer').length === 4 || 'attendu 4 miniatures, trouve ' + document.querySelectorAll('[data-videos] .yt-lancer').length`,
  },
  {
    nom: 'videos YouTube, miniatures et aucun lecteur sur telephone',
    page: 'academie.html',
    largeur: 390,
    action: `null`,
    attendu: `(document.querySelectorAll('[data-videos] .yt-lancer').length === 4 && document.querySelectorAll('[data-videos] iframe').length === 0) || 'telephone : ' + document.querySelectorAll('[data-videos] .yt-lancer').length + ' miniatures, ' + document.querySelectorAll('[data-videos] iframe').length + ' lecteurs'`,
  },
  {
    nom: 'videos YouTube, le clic pose le lecteur',
    page: 'academie.html',
    largeur: 390,
    action: `document.querySelector('[data-videos] .yt-lancer').click()`,
    attendu: `document.querySelectorAll('[data-videos] iframe').length === 1 || 'apres un clic : ' + document.querySelectorAll('[data-videos] iframe').length + ' lecteur(s)'`,
  },
  {
    nom: 'carte Coaching de l accueil, vers la bonne offre',
    page: 'index.html',
    largeur: 1300,
    masqueAvec: 'coaching.html',
    // Les cartes de l'accueil sont aspirees de coaching.html par sync-mirror.js
    // et pointent sur #amateur et #competition. Ces deux ancres ont manque
    // pendant des mois : le visiteur atterrissait en haut de la page au lieu
    // de l'offre sur laquelle il avait clique. Invisible pour un verificateur
    // de liens, qui ne lisait pas les ancres construites en JavaScript.
    action: `document.querySelector('#mirror-coaching a[href*="#amateur"]').click()`,
    attente: 1500,
    attendu: `(location.pathname.includes('coaching') && !!document.getElementById('amateur')) || 'arrive sur ' + location.pathname + location.hash + ', ancre presente : ' + !!document.getElementById('amateur')`,
  },
  {
    nom: 'calendrier Evenements, les dates arrivent de Supabase',
    page: 'evenements.html',
    largeur: 1300,
    // La grille est vide dans le HTML : elle ne contient qu'un « Chargement… »
    // que track-render.js remplace. Si la requete echoue, le visiteur reste
    // devant ce mot sans que rien ne signale une panne. L'audit de fichiers ne
    // peut pas voir ca, il ne lit pas la base.
    besoinBase: true,
    action: `null`,
    attente: 2500,
    attendu: `document.querySelectorAll('#sr-grid .sr-card').length > 0 || 'aucune date affichee, la grille est restee sur ' + document.getElementById('sr-grid').textContent.trim().slice(0, 40)`,
  },
  {
    nom: 'onglets Evenements, chaque filtre laisse quelque chose a voir',
    page: 'evenements.html',
    largeur: 1300,
    // L'onglet « Vote en cours » vidait la grille sans un mot d'explication :
    // aucune carte ne portait ce statut, le filtre ne pouvait qu'echouer. Il a
    // ete retire. Ce parcours verifie qu'aucun onglet survivant ne refait ca.
    besoinBase: true,
    action: `null`,
    attente: 2500,
    attendu: `(function () {
      var statuts = {}
      document.querySelectorAll('#sr-grid .sr-card').forEach(function (c) { statuts[c.dataset.status] = 1 })
      var morts = []
      document.querySelectorAll('.sr-tab').forEach(function (t) {
        var m = (t.getAttribute('onclick') || '').match(/filterCards\\(this,'([a-z]+)'\\)/)
        if (m && m[1] !== 'all' && !statuts[m[1]]) morts.push(t.textContent.trim())
      })
      return morts.length === 0 || 'onglet(s) sans aucune carte : ' + morts.join(', ')
    })()`,
  },
  {
    nom: 'inscription, le corps envoye est celui que la base accepte',
    page: 'evenements.html',
    largeur: 1300,
    // ── Comment ce parcours evite d'ecrire en production ────────────────────
    // Il remplace fetch le temps du clic. La requete est capturee au lieu de
    // partir, et la reponse est simulee reussie. Rien n'atteint Supabase, donc
    // ce parcours est jouable partout, y compris sur le poste de Yoan.
    //
    // Ce qu'il verifie, et qui a coute cher : la cle etrangere de
    // inscriptions.event_id visait track_days alors que le site envoie un
    // identifiant venu de events. La base refusait chaque inscription depuis
    // toujours, et personne ne pouvait le voir. Ce parcours fige le contrat
    // entre ce que la page envoie et ce que la base attend.
    action: `(function () {
      var vrai = window.fetch
      window.__capture = null
      window.fetch = function (url, options) {
        if (String(url).indexOf('/inscriptions') !== -1) {
          window.__capture = { url: String(url), corps: JSON.parse(options.body) }
          return Promise.resolve({ ok: true, status: 201, json: function () { return Promise.resolve({}) } })
        }
        return vrai.apply(this, arguments)
      }
      window.openModal('Essai', 195, 'Circuit de Brignoles', '00000000-1111-2222-3333-444444444444')
      document.getElementById('sr-prenom').value = 'Jean'
      document.getElementById('sr-nom').value    = 'Dupont'
      document.getElementById('sr-email').value  = 'jean.dupont@exemple.fr'
      document.getElementById('sr-tel').value    = '0612345678'
      window.confirmInscription()
    })()`,
    attente: 800,
    attendu: `(function () {
      var c = window.__capture
      if (!c) return 'aucune requete d inscription n a ete construite'

      // Les colonnes obligatoires de la table. user_name et email sont NOT NULL :
      // les oublier fait echouer l insertion sans que la page le sache.
      var obligatoires = ['user_name', 'email']
      var manquants = obligatoires.filter(function (k) { return !c.corps[k] })
      if (manquants.length) return 'champs obligatoires absents du corps : ' + manquants.join(', ')

      if (c.corps.event_id !== '00000000-1111-2222-3333-444444444444')
        return 'l identifiant de l evenement ne suit pas, recu : ' + c.corps.event_id

      if (c.corps.user_name !== 'Jean Dupont') return 'user_name mal compose : ' + c.corps.user_name
      if (c.corps.email !== 'jean.dupont@exemple.fr') return 'email mal transmis : ' + c.corps.email

      // Et la confirmation ne doit s afficher qu apres une reponse favorable.
      var conf = document.getElementById('sr-confirm-view')
      if (!conf || getComputedStyle(conf).display === 'none')
        return 'la base a repondu oui mais la confirmation ne s affiche pas'
      var rappel = document.getElementById('confirm-email')
      if (!rappel || rappel.textContent !== 'jean.dupont@exemple.fr')
        return 'la confirmation ne rappelle pas l adresse saisie, le visiteur ne peut pas voir sa faute de frappe'

      return true
    })()`,
  },
  {
    nom: 'inscription, un echec ne se deguise jamais en confirmation',
    page: 'evenements.html',
    largeur: 1300,
    // Le defaut le plus grave possible sur un formulaire, corrige le 8 aout :
    // l ecran de confirmation s affichait quoi qu il arrive. Le visiteur
    // repartait en croyant sa place reservee. Ni lui ni JB ne pouvaient le voir.
    action: `(function () {
      var vrai = window.fetch
      window.fetch = function (url) {
        if (String(url).indexOf('/inscriptions') !== -1) {
          return Promise.resolve({ ok: false, status: 500 })
        }
        return vrai.apply(this, arguments)
      }
      window.openModal('Essai', 195, 'Circuit de Brignoles', '00000000-1111-2222-3333-444444444444')
      document.getElementById('sr-prenom').value = 'Jean'
      document.getElementById('sr-nom').value    = 'Dupont'
      document.getElementById('sr-email').value  = 'jean.dupont@exemple.fr'
      window.confirmInscription()
    })()`,
    attente: 800,
    attendu: `(function () {
      var conf = document.getElementById('sr-confirm-view')
      if (conf && getComputedStyle(conf).display !== 'none')
        return 'la base a refuse et la page affiche pourtant une confirmation'

      var err = document.getElementById('sr-erreur')
      if (!err) return 'aucun message d erreur, le visiteur ne sait pas que rien n est enregistre'

      var tel = err.querySelector('a[href^="tel:"]')
      if (!tel) return 'le message d erreur ne donne aucun numero a appeler'
      if (tel.getAttribute('href') !== 'tel:+33660188787')
        return 'numero inattendu dans le message d erreur : ' + tel.getAttribute('href')

      return true
    })()`,
  },
  {
    nom: 'formulaire de contact, un message n est jamais perdu en silence',
    page: 'admin/legal/contact.html',
    largeur: 1300,
    // Cette page est hors perimetre, mais elle est le seul moyen de contact
    // propose par le pied de page des neuf pages qui comptent, et le seul que
    // possedent les pages de l'Academie : ni telephone ni adresse dans leur
    // corps. A ce titre elle casse le perimetre, donc elle se teste.
    //
    // Avant le 8 aout 2026 le formulaire n'avait ni action ni gestionnaire. Un
    // <form> sans action se renvoie sur sa propre URL en GET : la page se
    // rechargeait, le formulaire revenait vide, le message partait dans l'URL
    // et disparaissait. Rien ne le disait au visiteur.
    action: `(function () {
      var f = document.querySelector('form[data-contact]') || document.getElementById('contact-form')
      f.prenom.value  = 'Jean'
      f.nom.value     = 'Dupont'
      f.email.value   = 'jean.dupont@exemple.fr'
      f.message.value = 'Bonjour, je voudrais un coaching au Grand Sambuc.'
      document.getElementById('contact-btn').click()
    })()`,
    attente: 900,
    attendu: `(function () {
      if (location.search !== '')
        return 'la page s est rechargee, le message est parti dans l URL et le formulaire est vide'

      var f = document.getElementById('contact-form')
      if (!f || !f.message.value)
        return 'le message a disparu du formulaire'

      var zone = document.getElementById('contact-alert')
      if (!zone || getComputedStyle(zone).display === 'none')
        return 'rien n indique au visiteur ce qu il doit faire de son message'

      var courrier = zone.querySelector('a[href^="mailto:"]')
      if (!courrier) return 'aucun moyen d envoyer le message'
      var lien = decodeURIComponent(courrier.getAttribute('href'))
      if (lien.indexOf('Grand Sambuc') === -1)
        return 'le message du visiteur n est pas repris dans le courrier prepare'

      var tel = zone.querySelector('a[href^="tel:"]')
      if (!tel) return 'aucun numero de repli si la messagerie ne s ouvre pas'
      if (tel.getAttribute('href') !== 'tel:+33660188787')
        return 'numero inattendu : ' + tel.getAttribute('href')

      return true
    })()`,
  },
  {
    nom: 'carte d evenement, une photo, une date, un seul bouton',
    page: 'evenements.html',
    largeur: 1300,
    // Une carte ne decide plus rien. Elle montre, et elle mene a la page de
    // l'evenement. Empiler le prix, le mode et deux boutons dessus donnait une
    // grille illisible et forcait a choisir avant d'avoir lu.
    prelude: PRELUDE_EVENEMENTS,
    action: `null`,
    attente: 2500,
    attendu: `(function () {
      var cartes = document.querySelectorAll('#sr-grid .sr-card')
      if (cartes.length !== 3) return 'attendu 3 cartes, trouve ' + cartes.length

      for (var i = 0; i < cartes.length; i++) {
        var c = cartes[i]
        if (!c.querySelector('.sr-card-img img')) return 'carte ' + (i+1) + ' sans photo'
        if (!c.querySelector('.sr-card-date'))    return 'carte ' + (i+1) + ' sans date'
        if (!c.querySelector('.sr-card-resume'))  return 'carte ' + (i+1) + ' sans resume'

        var boutons = c.querySelectorAll('.sr-btn-savoir')
        if (boutons.length !== 1) return 'carte ' + (i+1) + ' porte ' + boutons.length + ' bouton(s), il en faut un'

        var lien = c.querySelector('.sr-card-lien')
        if (!lien) return 'carte ' + (i+1) + ' n est pas cliquable en entier'
        // Pas d'expression reguliere ici : dans un gabarit de chaine, le \/
        // d'une regex est avale a l'ecriture et le navigateur recoit une
        // division. indexOf ne pose pas ce probleme.
        if (String(lien.getAttribute('href')).indexOf('evenements/') !== 0)
          return 'carte ' + (i+1) + ' ne mene pas a la page de l evenement, mais a ' + lien.getAttribute('href')
      }
      return true
    })()`,
  },
  {
    nom: 'page d evenement, le mode decide de ce qu on peut faire',
    page: 'evenement.html?e=track-day-ledenon-19-septembre',
    largeur: 1300,
    // C'est ici que le basculement se joue. JB ne loue plus le circuit a la
    // journee : le plus souvent le pilote s'inscrit chez l'organisateur pour
    // rouler, et paie JB pour le coaching. Le site ne peut encaisser que
    // lorsque JB est le vendeur.
    prelude: PRELUDE_EVENEMENTS,
    action: `null`,
    attente: 2500,
    attendu: `(function () {
      if (!document.querySelector('.ev-titre')) return 'la page ne s est pas remplie'
      if (!/Lédenon/.test(document.querySelector('.ev-titre').textContent))
        return 'mauvais evenement affiche : ' + document.querySelector('.ev-titre').textContent
      if (document.querySelectorAll('.ev-texte p').length < 2)
        return 'la description n a pas ete decoupee en paragraphes'
      if (!/Lédenon/.test(document.title)) return 'le titre de la page ne nomme pas l evenement : ' + document.title

      // Mode box : deux gestes, l organisateur puis JB.
      var vers = document.querySelector('.ev-btn-creux[href]')
      if (!vers) return 'aucun lien vers l organisateur sur un mode box'
      if (vers.target !== '_blank') return 'le lien vers l organisateur reste dans l onglet'
      if (!document.querySelector('[data-inscr]')) return 'aucun moyen de reserver JB'

      // Et de quoi le joindre, quoi qu il arrive.
      if (!document.querySelector('.ev-joindre a[href^="tel:+33660188787"]'))
        return 'le telephone de JB manque sur la page'
      return true
    })()`,
  },
  {
    nom: 'page d evenement, la fiche d inscription s ouvre vraiment',
    page: 'evenement.html?e=track-day-ledenon-19-septembre',
    largeur: 1300,
    // Le point d'arrivee du chantier. Jusqu'au 9 aout 2026 la fiche vivait
    // dans le HTML de evenements.html : ce bouton renvoyait vers la liste,
    // et le visiteur qui venait de lire SA date repartait au debut.
    //
    // La fiche est maintenant un composant qui ecrit son propre balisage.
    // Ce parcours verifie qu'elle s'ouvre ici, qu'elle est habillee, et
    // qu'elle porte le prix de cette date et non un prix par defaut.
    prelude: PRELUDE_EVENEMENTS,
    action: `(function () {
      document.querySelector('[data-inscr]').click()
    })()`,
    attente: 800,
    attendu: `(function () {
      var voile = document.getElementById('sr-modal-overlay')
      if (!voile) return 'la fiche ne s est pas posee sur la page'
      if (getComputedStyle(voile).display === 'none') return 'la fiche est posee mais fermee'

      // Habillee : sans inscription.css elle s afficherait nue, et le reste
      // de ce parcours passerait quand meme.
      if (!getComputedStyle(voile).getPropertyValue('--sr-Y').trim())
        return 'inscription.css n est pas chargee sur cette page'
      var boite = document.getElementById('sr-modal')
      var fond = getComputedStyle(boite).backgroundColor
      if (fond === 'rgba(0, 0, 0, 0)' || fond === 'transparent')
        return 'la boite n a pas de fond : les couleurs ne sont pas resolues'

      // Le prix vient de la date ouverte, pas d une valeur par defaut.
      var base = document.getElementById('price-base').textContent
      if (base.indexOf('195') !== -1) return 'la fiche affiche le prix par defaut : ' + base

      // Et les champs que la base attend sont bien la.
      var champs = ['sr-prenom', 'sr-nom', 'sr-email', 'sr-tel']
      for (var i = 0; i < champs.length; i++)
        if (!document.getElementById(champs[i])) return 'champ manquant : ' + champs[i]
      return true
    })()`,
  },
  {
    nom: 'page d evenement, une adresse inconnue ne laisse pas dans le vide',
    page: 'evenement.html?e=cette-date-nexiste-pas',
    largeur: 1300,
    prelude: PRELUDE_EVENEMENTS,
    action: `null`,
    attente: 2000,
    attendu: `(function () {
      var bloc = document.querySelector('.ev-absent')
      if (!bloc) return 'aucun message, la page reste sur son chargement'
      if (/Chargement/.test(bloc.textContent)) return 'la page est restee sur « Chargement »'
      if (!bloc.querySelector('a[href="evenements.html"]')) return 'aucun retour vers le calendrier'
      return true
    })()`,
  },
  {
    nom: 'FAQ, chaque page ne recoit que les questions de son tag',
    page: 'coaching.html',
    largeur: 1300,
    // Une question s'ecrit une fois et porte les tags des pages ou elle sert.
    // Ce parcours verifie qu'une page ne recoit pas les questions des autres,
    // et qu'une question partagee sort bien sur celles qui la reclament.
    prelude: PRELUDE_FAQ,
    action: `null`,
    attente: 2000,
    attendu: `(function () {
      var bloc = document.querySelector('[data-faq="coaching"]')
      if (!bloc) return 'la page ne declare aucun tag de FAQ'
      var qs = [].map.call(bloc.querySelectorAll('.fq-q'), function (e) { return e.textContent.trim() })
      if (qs.indexOf('Question tag coaching') === -1) return 'la question de la page manque'
      if (qs.indexOf('Question deux tags') === -1)   return 'la question partagee ne sort pas ici'
      if (qs.indexOf('Question tag evenements') !== -1)
        return 'une question d une autre page s affiche : ' + qs.join(' | ')
      if (qs.indexOf('Question tag academie') !== -1)
        return 'une question d une autre page s affiche : ' + qs.join(' | ')
      return true
    })()`,
  },
  {
    nom: 'FAQ, une sous-page de l Academie recoit les questions du parent',
    page: 'academie/competition-karting.html',   // la page enfant est entree dans l'Academie le 30 novembre 2026
    largeur: 1300,
    // Regle donnee par Yoan le 9 aout 2026 : le tag se cree sur la page ou on
    // insere la FAQ, pas pour les sous-pages, ce sont les memes questions. Les
    // trois pages de l'Academie portent donc « academie » et rien d'autre.
    //
    // Ce parcours garde cette decision : si quelqu'un rendait a une sous-page
    // un tag a elle, elle cesserait de recevoir les questions du parent et ce
    // parcours le dirait.
    prelude: PRELUDE_FAQ,
    action: `null`,
    attente: 2000,
    attendu: `(function () {
      var bloc = document.querySelector('[data-faq]')
      if (!bloc) return 'la page ne declare aucun tag de FAQ'
      var tag = bloc.getAttribute('data-faq')
      if (tag !== 'academie') return 'la sous-page porte un tag a elle : ' + tag
      var qs = [].map.call(bloc.querySelectorAll('.fq-q'), function (e) { return e.textContent.trim() })
      if (qs.indexOf('Question tag academie') === -1)
        return 'les questions de l Academie n arrivent pas ici : ' + qs.join(' | ')
      if (qs.indexOf('Question tag coaching') !== -1)
        return 'une question d une autre page s affiche : ' + qs.join(' | ')
      return true
    })()`,
  },
  {
    nom: 'veille, chaque ligne porte les verbes de son etat',
    page: 'admin/gestion.html',
    onglet: 'veille',
    largeur: 1400,
    // La veille depose des candidats, JB tranche. Une ligne jamais jugee doit
    // pouvoir etre retenue ou ecartee ; une ligne deja retenue ne doit plus
    // proposer de l'etre une seconde fois ; une ligne ecartee doit pouvoir
    // revenir. Les verbes sont declares par l'onglet, la coquille les pose.
    prelude: PRELUDE_GESTION,
    // L'onglet s'ouvre filtre sur les trackdays. Ce parcours a besoin des trois
    // etats, il enleve donc les filtres avant de regarder.
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      setTimeout(function () { document.querySelector('[data-onglet="veille"]').click() }, 700)
      setTimeout(function () { document.querySelector('[data-filtre-vider]').click() }, 1400)
    })()`,
    attente: 2200,
    attendu: `(function () {
      var lignes = document.querySelectorAll('.g-table tbody tr')
      if (lignes.length !== 4) return 'attendu 4 candidats, trouve ' + lignes.length

      function verbes(i) {
        return [].map.call(lignes[i].querySelectorAll('[data-agir]'), function (b) {
          return b.dataset.agir
        }).sort().join(',')
      }
      // Aucun identifiant dans un onclick : la regle du 8 aout.
      if (document.querySelector('.g-table [onclick]')) return 'un onclick porte un identifiant'

      // On repere les lignes par leur texte, pas par leur rang : l'ordre change
      // des qu'une date s'ajoute au jeu d'essai.
      function verbesDe(mot) {
        var l = [].filter.call(lignes, function (t) { return t.textContent.indexOf(mot) !== -1 })[0]
        if (!l) return 'ligne introuvable'
        return [].map.call(l.querySelectorAll('[data-agir]'), function (b) { return b.dataset.agir }).sort().join(',')
      }
      if (verbesDe('Roulage autos') !== 'ecarter,retenir')     return 'ligne a trier : ' + verbesDe('Roulage autos')
      if (verbesDe('Roulage motos') !== 'rendre,retenir')      return 'ligne ecartee : ' + verbesDe('Roulage motos')
      if (verbesDe('Stage de pilotage') !== '')                return 'ligne deja retenue : ' + verbesDe('Stage de pilotage')

      // Le compte doit dire le travail restant, pas le nombre de lignes.
      var compte = document.querySelector('.g-compte').textContent
      // Pas d'expression reguliere : dans un gabarit de chaine, le \\d est
      // avale a l'ecriture et le navigateur recoit un « d » litteral.
      // Piege deja paye, docs/07 section 2.7.
      if (compte.indexOf('à trier') === -1) return 'le compte ne dit pas le travail restant : ' + compte

      // Rien ne se cree a la main ici.
      if (document.getElementById('g-nouveau')) return 'un bouton Nouveau traine sur la veille'
      if (!document.querySelector('[data-tete="chercher"]')) return 'pas de bouton pour chercher maintenant'

      // La photo de l evenement, demandee par Yoan. Une ligne sans photo garde
      // une case vide plutot qu une image cassee.
      var img = lignes[0].querySelector('img.g-vignette')
      if (!img) return 'la premiere ligne n affiche pas la photo du circuit'
      var src = img.getAttribute('src')
      if (src.indexOf('photo-1~mv2.jpg') === -1)
        return 'la vignette ne montre pas la photo de CETTE date : ' + src
      // Version reduite : 5 Ko au lieu de 43, mesure le 10 aout.
      if (src.indexOf('/v1/fill/w_160') === -1)
        return 'la vignette charge l image pleine taille : ' + src
      if (lignes[1].querySelector('img.g-vignette'))
        return 'une ligne sans photo affiche quand meme une image'

      // Le lien de verification mene a la page de CETTE date.
      var lien = lignes[0].querySelector('a.g-lien-source')
      if (!lien) return 'aucun lien pour verifier la date a la source'
      if (lien.getAttribute('href').indexOf('/event-details/roulage-auto-1') === -1)
        return 'le lien ne mene pas a la date : ' + lien.getAttribute('href')
      if (lien.target !== '_blank') return 'le lien de verification quitte la fenetre de gestion'

      // Les horaires, en heure de Gemenos. Une journee entiere ressort en gras,
      // une demi-journee non : c'est ce qui distingue un roulage d'un bapteme.
      var cellules = lignes[0].querySelectorAll('td')
      var horaire = cellules[2].textContent.trim()
      if (horaire.indexOf('08:30') === -1 || horaire.indexOf('18:00') === -1)
        return 'les horaires ne sont pas rendus en heure locale : ' + horaire
      if (!cellules[2].querySelector('strong'))
        return 'une journee entiere ne ressort pas'
      if (lignes[1].querySelectorAll('td')[2].querySelector('strong'))
        return 'une demi-journee ressort comme une journee entiere'
      return true
    })()`,
  },
  {
    nom: 'veille, l horizon se regle et part vers la base',
    page: 'admin/gestion.html',
    onglet: 'veille',
    largeur: 1400,
    // Mot de Yoan : « mon pere n'a pas vraiment besoin d'une vue sur l'annee
    // entiere, en general 3 mois suffit, mais je veux qu'il ait la liberte de
    // choisir ». Le reglage vit en base, pas dans le navigateur : JB le pose
    // une fois et le passage quotidien le respecte.
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      setTimeout(function () { document.querySelector('[data-onglet="veille"]').click() }, 700)
      setTimeout(function () {
        var s = document.querySelector('[data-horizon]')
        s.value = '6'
        s.dispatchEvent(new Event('change', { bubbles: true }))
      }, 1700)
    })()`,
    attente: 2800,
    attendu: `(function () {
      var s = document.querySelector('[data-horizon]')
      if (!s) return 'aucun reglage d horizon dans l en-tete'
      var e = (window.__envois || []).filter(function (x) {
        return x.url.indexOf('rpc/veille_horizon') === 0
      })[0]
      if (!e) return 'le reglage n a rien envoye : ' + JSON.stringify(window.__envois || [])
      if (JSON.parse(e.corps).p_mois !== 6) return 'mauvais horizon envoye : ' + e.corps
      return true
    })()`,
  },
  {
    nom: 'veille, le pied de page dit ce qui est lu',
    page: 'admin/gestion.html',
    onglet: 'veille',
    largeur: 1400,
    // Demande de Yoan : « peut-etre interessant de mettre le lien des sites
    // qu'on scanne quelque part discretement sur la page, pour qu'on puisse
    // double check ». Discret ne veut pas dire incomplet : l'adresse exacte,
    // la derniere lecture et ce qu'elle a repondu.
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      setTimeout(function () { document.querySelector('[data-onglet="veille"]').click() }, 700)
    })()`,
    attente: 2200,
    attendu: `(function () {
      var pied = document.getElementById('g-pied')
      if (!pied) return 'aucun pied de page sur la veille'
      var liens = [].map.call(pied.querySelectorAll('a'), function (a) { return a.getAttribute('href') })
      if (liens.indexOf('https://exemple.test/agenda') === -1)
        return 'l adresse lue n est pas affichee : ' + liens.join(' | ')
      if (liens.indexOf('https://exemple.test/event-pages-sitemap.xml') === -1)
        return 'le sitemap lu n est pas affiche : ' + liens.join(' | ')
      var t = pied.textContent
      if (t.indexOf('200') === -1) return 'le pied ne dit pas ce que la source a repondu'
      if (t.indexOf('lu le') === -1) return 'le pied ne dit pas quand la source a ete lue'
      return true
    })()`,
  },
  {
    nom: 'veille, les cases filtrent ce qu on voit',
    page: 'admin/gestion.html',
    onglet: 'veille',
    largeur: 1400,
    // Demande de Yoan du 10 aout : « des cases qu'on coche ou decoche pour
    // afficher ce qu'on veut ». Rien de coche affiche tout, et un filtre qui
    // n'offrirait qu'un seul choix ne s'affiche pas.
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      setTimeout(function () { document.querySelector('[data-onglet="veille"]').click() }, 700)
      setTimeout(function () { document.querySelector('[data-filtre-vider]').click() }, 1400)
      setTimeout(function () {
        var c = document.querySelector('[data-filtre="discipline"][value="moto"]')
        c.checked = true
        c.dispatchEvent(new Event('change', { bubbles: true }))
      }, 2000)
    })()`,
    attente: 2900,
    attendu: `(function () {
      var lignes = document.querySelectorAll('.g-table tbody tr')
      if (lignes.length !== 1) return 'cocher « moto » devait laisser 1 ligne, il en reste ' + lignes.length
      if (lignes[0].textContent.indexOf('Roulage motos') === -1)
        return 'ce n est pas la bonne ligne : ' + lignes[0].textContent.slice(0, 60)

      // Le compte doit dire ce qui est masque, sinon on croit avoir tout perdu.
      var compte = document.querySelector('.g-compte').textContent
      if (compte.indexOf('sur 4') === -1) return 'le compte ne dit pas ce qui est masque : ' + compte

      // Un filtre a un seul choix ne filtre rien, il ne doit pas s'afficher.
      if (document.querySelector('[data-filtre="pays"]'))
        return 'le filtre pays s affiche alors qu il n offre qu un choix'
      if (!document.querySelector('[data-filtre="region"]'))
        return 'le filtre region manque alors qu il y a deux regions'

      // Et de quoi tout revoir.
      if (!document.querySelector('[data-filtre-vider]')) return 'aucun moyen de tout reafficher'
      return true
    })()`,
  },
  {
    nom: 'veille, l onglet s ouvre sur les trackdays et rien d autre',
    page: 'admin/gestion.html',
    onglet: 'veille',
    largeur: 1400,
    // Mot de Yoan, 10 aout : « meme en dehors des filtres, bapteme et stage
    // n'ont rien a faire ici ». Ce sont les journees du circuit, avec ses
    // voitures : JB n'a rien a y vendre.
    //
    // Ils ne sont pas effaces pour autant. Si le classement se trompe sur un
    // titre, une date vendable serait perdue sans que personne ne le sache.
    // Le bouton « tout afficher » les ramene, et ce parcours le verifie aussi.
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      setTimeout(function () { document.querySelector('[data-onglet="veille"]').click() }, 700)
    })()`,
    attente: 2000,
    attendu: `(function () {
      var txt = [].map.call(document.querySelectorAll('.g-table tbody tr'), function (t) {
        return t.textContent
      }).join(' | ')
      if (txt.indexOf('Roulage autos') === -1) return 'le trackday n est pas la a l ouverture : ' + txt
      if (txt.indexOf('Stage de pilotage') !== -1) return 'un stage s affiche a l ouverture : ' + txt
      if (txt.indexOf('Roulage motos') !== -1)   return 'une date moto s affiche a l ouverture : ' + txt

      // Et on doit voir que quelque chose est masque, sinon on croit que la
      // veille n'a rien trouve.
      var compte = document.querySelector('.g-compte').textContent
      if (compte.indexOf('masqué') === -1) return 'rien ne dit que des dates sont masquees : ' + compte

      // Les cases posees d'avance sont visibles et decochables.
      var roulage = document.querySelector('[data-filtre="genre"][value="roulage"]')
      if (!roulage || !roulage.checked) return 'la case trackday n est pas cochee a l ouverture'
      return true
    })()`,
  },
  {
    nom: 'veille, le filtre isole les journees en voiture perso',
    page: 'admin/gestion.html',
    onglet: 'veille',
    largeur: 1400,
    // Reproche de Yoan, 10 aout : « ce que je veux savoir c'est les journees ou
    // on peut venir avec une voiture personnelle. On appelle ca un trackday
    // dans le jargon. C'est pas du tout la meme chose » qu'un bapteme ou un
    // stage, ou c'est le circuit qui fournit la voiture.
    //
    // Le circuit dit la meme chose : « Trackday | Roulage libre | Automobiles,
    // chaque mois une journee de roulage libre autos est organisee ».
    //
    // Ce parcours garde le sens des etiquettes, pas seulement le mecanisme.
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      setTimeout(function () { document.querySelector('[data-onglet="veille"]').click() }, 700)
      setTimeout(function () {
        var c = document.querySelector('[data-filtre="genre"][value="roulage"]')
        c.checked = true
        c.dispatchEvent(new Event('change', { bubbles: true }))
      }, 1600)
    })()`,
    attente: 2400,
    attendu: `(function () {
      // L etiquette doit nommer qui fournit la voiture. « Roulage libre » seul
      // ne dit rien a qui ne connait pas le jargon.
      var cases = [].map.call(document.querySelectorAll('[data-filtre="genre"]'), function (c) {
        return c.parentNode.textContent.trim()
      }).join(' | ')
      if (cases.indexOf('voiture perso') === -1)
        return 'aucune etiquette ne dit qu on vient avec sa voiture : ' + cases
      if (cases.indexOf('voiture du circuit') === -1)
        return 'rien ne distingue les dates ou le circuit fournit la voiture : ' + cases

      // Le filtre garde les roulages et ecarte les stages.
      var titres = [].map.call(document.querySelectorAll('.g-table tbody tr'), function (t) {
        return t.textContent
      }).join(' | ')
      if (titres.indexOf('Roulage autos') === -1) return 'le trackday auto a disparu : ' + titres
      if (titres.indexOf('Stage de pilotage') !== -1) return 'un stage passe le filtre : ' + titres
      return true
    })()`,
  },
  {
    nom: 'veille, decocher tout remet la liste entiere',
    page: 'admin/gestion.html',
    onglet: 'veille',
    largeur: 1400,
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      setTimeout(function () { document.querySelector('[data-onglet="veille"]').click() }, 700)
      setTimeout(function () {
        var c = document.querySelector('[data-filtre="genre"][value="stage"]')
        c.checked = true
        c.dispatchEvent(new Event('change', { bubbles: true }))
      }, 1500)
      setTimeout(function () { document.querySelector('[data-filtre-vider]').click() }, 2200)
    })()`,
    attente: 3000,
    attendu: `(function () {
      var lignes = document.querySelectorAll('.g-table tbody tr')
      if (lignes.length !== 4) return 'apres remise a zero il devait rester 4 lignes, il y en a ' + lignes.length
      if (document.querySelector('[data-filtre]:checked')) return 'une case est restee cochee'
      return true
    })()`,
  },
  {
    nom: 'veille, retenir ouvre le formulaire prerempli',
    page: 'admin/gestion.html',
    onglet: 'veille',
    largeur: 1400,
    // Retenir ne fabrique plus un brouillon nu : il ouvre la creation de
    // l'evenement, avec ce que la veille sait deja rappele en tete.
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      setTimeout(function () { document.querySelector('[data-onglet="veille"]').click() }, 700)
      setTimeout(function () { document.querySelector('[data-agir="retenir"]').click() }, 1600)
    })()`,
    attente: 2400,
    attendu: `(function () {
      var m = document.getElementById('g-modale')
      if (!m.classList.contains('ouverte')) return 'le formulaire ne s est pas ouvert'

      // Le titre du circuit sert de point de depart, il n est pas impose.
      var type = document.getElementById('ch-p_type')
      if (!type) return 'pas de champ pour ce que JB propose'
      if (type.value !== 'Roulage autos') return 'le titre du circuit n est pas repris : ' + type.value

      // Ce que la veille sait est rappele et non ressaisi.
      var sous = m.querySelector('.g-modale-sous')
      if (!sous) return 'la fiche ne rappelle pas ce qui est deja connu'
      if (sous.textContent.indexOf('08:30') === -1)
        return 'l heure n est pas rappelee : ' + sous.textContent
      if (!sous.querySelector('a[href*="/event-details/"]'))
        return 'pas de lien pour verifier chez le circuit'

      if (!document.getElementById('ch-p_prix')) return 'pas de champ prix'
      if (!document.getElementById('ch-p_mode')) return 'pas de champ pour ce qu on loue'

      // Et rien n est publie par defaut.
      var publier = document.getElementById('ch-p_publier')
      if (!publier) return 'pas de choix de mise en ligne'
      if (publier.checked) return 'la mise en ligne est cochee par defaut'
      return true
    })()`,
  },
  {
    nom: 'veille, le tarif publie par le circuit arrive prerempli',
    page: 'admin/gestion.html',
    onglet: 'veille',
    largeur: 1400,
    // Le Circuit du Var ne publie aucun tarif, Ledenon publie le sien et son
    // texte. Ce qui est connu ne doit pas etre resaisi, ce qui est inconnu
    // doit rester vide plutot que de porter un chiffre invente.
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      setTimeout(function () { document.querySelector('[data-onglet="veille"]').click() }, 700)
      setTimeout(function () {
        // La ligne de Ledenon, celle qui porte un tarif.
        var l = [].filter.call(document.querySelectorAll('.g-table tbody tr'), function (t) {
          return t.textContent.indexOf('Journée auto exclusive') !== -1
        })[0]
        l.querySelector('[data-agir="retenir"]').click()
      }, 1700)
    })()`,
    attente: 2600,
    attendu: `(function () {
      var prix = document.getElementById('ch-p_prix')
      if (!prix) return 'le formulaire ne s est pas ouvert'
      if (prix.value !== '300') return 'le tarif publie n est pas repris : ' + prix.value
      var res = document.getElementById('ch-p_resume')
      if (!res || res.value.indexOf('20 vehicules') === -1)
        return 'le texte du circuit n est pas repris : ' + (res && res.value)
      return true
    })()`,
  },
  {
    nom: 'veille, une date sans tarif publie laisse la case vide',
    page: 'admin/gestion.html',
    onglet: 'veille',
    largeur: 1400,
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      setTimeout(function () { document.querySelector('[data-onglet="veille"]').click() }, 700)
      setTimeout(function () {
        var l = [].filter.call(document.querySelectorAll('.g-table tbody tr'), function (t) {
          return t.textContent.indexOf('Roulage autos') !== -1
        })[0]
        l.querySelector('[data-agir="retenir"]').click()
      }, 1700)
    })()`,
    attente: 2600,
    attendu: `(function () {
      var prix = document.getElementById('ch-p_prix')
      if (!prix) return 'le formulaire ne s est pas ouvert'
      // Le Circuit du Var ne publie rien : un chiffre ici serait invente.
      if (prix.value !== '') return 'un tarif apparait alors que la source n en publie aucun : ' + prix.value
      return true
    })()`,
  },
  {
    nom: 'veille, creer envoie le bon corps et ne publie rien de lui-meme',
    page: 'admin/gestion.html',
    onglet: 'veille',
    largeur: 1400,
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      setTimeout(function () { document.querySelector('[data-onglet="veille"]').click() }, 700)
      setTimeout(function () { document.querySelector('[data-agir="retenir"]').click() }, 1600)
      setTimeout(function () {
        document.getElementById('ch-p_type').value = 'Track-Day voiture personnelle'
        document.getElementById('ch-p_prix').value = '175'
        document.getElementById('ch-p_mode').value = 'greffe'
        document.querySelector('[data-enregistrer]').click()
      }, 2300)
    })()`,
    attente: 3200,
    attendu: `(function () {
      var e = (window.__envois || []).filter(function (x) {
        return x.url.indexOf('rpc/veille_creer_evenement') === 0
      })[0]
      if (!e) return 'aucun appel a veille_creer_evenement : ' + JSON.stringify(window.__envois || [])
      var c = JSON.parse(e.corps)
      if (c.p_candidat !== 'v1')   return 'mauvais candidat : ' + e.corps
      if (c.p_type !== 'Track-Day voiture personnelle') return 'le titre saisi n est pas envoye : ' + c.p_type
      if (c.p_prix !== 175)        return 'le prix saisi n est pas envoye : ' + c.p_prix
      if (c.p_mode !== 'greffe')   return 'ce qu on loue n est pas envoye : ' + c.p_mode
      if (c.p_publier !== false)   return 'la mise en ligne part a vrai sans qu on l ait demandee'

      // C'est la base qui cree. La page ne doit pas ecrire dans events.
      var direct = (window.__envois || []).filter(function (x) { return x.url.indexOf('events') === 0 })
      if (direct.length) return 'la page ecrit dans events au lieu de passer par la base'
      return true
    })()`,
  },
  // ── La barre de filtres ────────────────────────────────────────────────────
  // Demande de Yoan du 11 aout : des categories en listes deroulantes, sur une
  // seule ligne, avec un champ de recherche.
  //
  // Les parcours d'avant cliquaient les cases directement. Ils continuent de
  // passer maintenant que les cases sont dans un panneau replie, parce que
  // element.click() marche sur un element cache. Ils ne prouvent donc plus
  // qu'un humain peut s'en servir. Ceux-ci le prouvent.
  {
    nom: 'barre, une recherche et une liste par categorie',
    page: 'admin/gestion.html',
    onglet: 'veille',
    largeur: 1400,
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      setTimeout(function () { document.querySelector('[data-onglet="veille"]').click() }, 700)
    })()`,
    attente: 1600,
    attendu: `(function () {
      if (!document.getElementById('g-recherche')) return 'pas de champ de recherche'
      var listes = [].map.call(document.querySelectorAll('.g-liste'), function (l) { return l.dataset.liste })
      // Les categories que le jeu d'essai peut remplir. Un filtre qui n'offre
      // qu'une seule valeur ne se dessine pas, c'est voulu.
      var attendues = ['discipline', 'genre', 'circuit', 'statut']
      var manquantes = attendues.filter(function (c) { return listes.indexOf(c) === -1 })
      if (manquantes.length) return 'categories absentes : ' + manquantes.join(', ')
      // Tout doit tenir sur une ligne : la barre et son premier enfant partagent
      // le haut. Un retour a la ligne se verrait sur le dernier element.
      var surUneLigne = [].slice.call(document.querySelectorAll('.g-cherche, .g-liste'))
      var haut = surUneLigne[0].getBoundingClientRect().top
      var casse = surUneLigne.filter(function (e) { return Math.abs(e.getBoundingClientRect().top - haut) > 4 })
      if (casse.length) return casse.length + ' categorie(s) passent a la ligne'
      // Rien ne doit etre deplie a l'ouverture.
      if (document.querySelector('.g-liste.ouverte')) return 'une liste est deja depliee a l ouverture'
      return true
    })()`,
  },
  {
    nom: 'barre, deplier une liste puis cliquer ailleurs la referme',
    page: 'admin/gestion.html',
    onglet: 'veille',
    largeur: 1400,
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      setTimeout(function () { document.querySelector('[data-onglet="veille"]').click() }, 700)
      setTimeout(function () {
        document.querySelector('.g-liste[data-liste="circuit"] [data-liste-ouvrir]').click()
        window.__vuDeplie = !!document.querySelector('.g-liste[data-liste="circuit"] .g-liste-panneau').offsetParent
      }, 1500)
      setTimeout(function () { document.querySelector('.g-tete h2').click() }, 1900)
    })()`,
    attente: 2600,
    attendu: `(function () {
      // offsetParent vaut null quand l'element ou un parent est en display:none.
      // C'est la seule facon de savoir qu'il est vraiment visible a l'ecran.
      if (!window.__vuDeplie) return 'le panneau ne s est pas affiche au clic'
      if (document.querySelector('.g-liste.ouverte')) return 'un clic ailleurs ne referme pas la liste'
      return true
    })()`,
  },
  {
    nom: 'barre, cocher dans une liste ne la referme pas',
    page: 'admin/gestion.html',
    onglet: 'veille',
    largeur: 1400,
    // Le piege du redessin : cocher une case reconstruit tout le tableau, donc
    // le panneau ouvert disparait avec. Sans rappel de l'etat, on ne peut
    // cocher qu'une valeur a la fois, ce qui rend le filtre inutilisable.
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      setTimeout(function () { document.querySelector('[data-onglet="veille"]').click() }, 700)
      setTimeout(function () {
        document.querySelector('.g-liste[data-liste="circuit"] [data-liste-ouvrir]').click()
      }, 1500)
      setTimeout(function () {
        var c = document.querySelector('.g-liste[data-liste="circuit"] input[type=checkbox]')
        c.checked = true
        c.dispatchEvent(new Event('change', { bubbles: true }))
      }, 1900)
    })()`,
    attente: 2600,
    attendu: `(function () {
      var boite = document.querySelector('.g-liste[data-liste="circuit"]')
      if (!boite) return 'la liste des circuits a disparu'
      if (!boite.classList.contains('ouverte')) return 'la liste s est refermee en cochant'
      if (!boite.querySelector('.g-liste-panneau').offsetParent) return 'le panneau n est plus visible'
      if (!boite.classList.contains('pris')) return 'le bouton ne montre pas qu un choix est pris'
      return true
    })()`,
  },
  {
    nom: 'barre, la recherche filtre le tableau et garde le curseur',
    page: 'admin/gestion.html',
    onglet: 'veille',
    largeur: 1400,
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      setTimeout(function () { document.querySelector('[data-onglet="veille"]').click() }, 700)
      setTimeout(function () {
        window.__avant = document.querySelectorAll('.g-table tbody tr').length
        var ch = document.getElementById('g-recherche')
        ch.focus()
        // Sans accent et en minuscules : la recherche doit trouver « Lédenon ».
        ch.value = 'ledenon'
        ch.dispatchEvent(new Event('input', { bubbles: true }))
      }, 1500)
    })()`,
    attente: 2300,
    attendu: `(function () {
      var lignes = document.querySelectorAll('.g-table tbody tr')
      if (window.__avant < 2) return 'le jeu d essai n a pas assez de lignes pour prouver quoi que ce soit'
      if (lignes.length !== 1) return 'attendu 1 ligne pour « ledenon », trouve ' + lignes.length
      if (lignes[0].textContent.indexOf('Journée auto exclusive') === -1)
        return 'ce n est pas la bonne ligne : ' + lignes[0].textContent.slice(0, 60)
      // Le tableau est reconstruit a chaque frappe. Si le curseur ne revient
      // pas, on ne peut taper qu une lettre.
      var actif = document.activeElement
      if (!actif || actif.id !== 'g-recherche') return 'le curseur a quitte le champ : ' + (actif && actif.tagName)
      if (document.getElementById('g-recherche').value !== 'ledenon') return 'le champ a perdu ce qui etait tape'
      return true
    })()`,
  },
  {
    nom: 'barre, tout afficher efface la recherche et les cases',
    page: 'admin/gestion.html',
    onglet: 'veille',
    largeur: 1400,
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      setTimeout(function () { document.querySelector('[data-onglet="veille"]').click() }, 700)
      setTimeout(function () {
        var ch = document.getElementById('g-recherche')
        ch.value = 'ledenon'
        ch.dispatchEvent(new Event('input', { bubbles: true }))
      }, 1400)
      setTimeout(function () { document.querySelector('[data-filtre-vider]').click() }, 1900)
    })()`,
    attente: 2600,
    attendu: `(function () {
      if (document.getElementById('g-recherche').value !== '') return 'la recherche n a pas ete effacee'
      // Les quatre candidats du jeu d essai, filtres par defaut compris.
      var lignes = document.querySelectorAll('.g-table tbody tr')
      if (lignes.length !== 4) return 'attendu les 4 candidats, trouve ' + lignes.length
      if (document.querySelector('.g-liste.pris')) return 'une categorie reste marquee comme prise'
      return true
    })()`,
  },
  {
    nom: 'inscription, Echap ferme vraiment la fiche',
    page: 'evenements.html',
    largeur: 1300,
    // La fiche s'ouvre par-dessus la page. Echap est le geste attendu pour la
    // fermer, et il doit fermer le voile en meme temps que la boite : sinon le
    // visiteur reste devant un ecran sombre et vide, sans rien a cliquer.
    action: `(function () {
      window.openModal('Essai', 195, 'Circuit de Brignoles', '00000000-1111-2222-3333-444444444444')
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })()`,
    attente: 500,
    attendu: `(function () {
      var voile = document.getElementById('sr-modal-overlay')
      if (!voile) return 'le voile de la fiche est introuvable'
      var vu = getComputedStyle(voile)
      if (vu.display !== 'none' && vu.visibility !== 'hidden' && vu.opacity !== '0')
        return 'Echap laisse le voile affiche : display ' + vu.display + ', opacity ' + vu.opacity
      if (document.body.style.overflow === 'hidden')
        return 'Echap laisse la page bloquee au defilement'
      return true
    })()`,
  },
  {
    nom: 'Avis, un avis sans tag sort partout, un avis tague reste chez lui',
    page: 'coaching.html',
    largeur: 1300,
    // La regle est l'inverse de celle de la FAQ, et c'est ce parcours qui
    // l'empeche de deriver vers celle de la FAQ le jour ou quelqu'un
    // recopiera faq.js pour aller plus vite.
    prelude: PRELUDE_AVIS,
    action: `null`,
    attente: 2000,
    attendu: `(function () {
      var bloc = document.querySelector('[data-avis]')
      if (!bloc) return 'la page ne declare aucun bloc d avis'
      var qui = [].map.call(bloc.querySelectorAll('.av-source'), function (e) { return e.textContent.trim() })
      var a = qui.join(' | ')
      if (a.indexOf('General un') === -1)  return 'un avis sans tag ne sort pas : ' + a
      if (a.indexOf('General deux') === -1) return 'un avis sans tag ne sort pas : ' + a
      if (a.indexOf('Pour coaching') === -1) return 'l avis de la page ne sort pas : ' + a
      if (a.indexOf('Pour evenements') !== -1) return 'un avis d une autre page s affiche : ' + a
      // Le contexte est facultatif en base. Une ligne sans contexte ne doit
      // pas laisser un separateur orphelin derriere le nom.
      if (a.indexOf('Pour coaching ·') !== -1) return 'un separateur reste sans contexte : ' + a
      // La note se rend en etoiles, JB saisit un chiffre.
      var notes = [].map.call(bloc.querySelectorAll('.av-note'), function (e) { return e.textContent.trim() })
      if (notes.indexOf('★★★★') === -1) return 'la note de 4 ne rend pas quatre etoiles : ' + notes.join(' | ')
      return true
    })()`,
  },
  {
    nom: 'Avis, la base et Google coupes ne montrent aucun faux avis',
    page: 'academie.html',
    largeur: 1300,
    // Regle de Yoan, 29 novembre 2026 : aucun avis ecrit dans la page, plus
    // de cartes d'exemple. Sans source, le bloc garde seulement les liens
    // vers les fiches Google et TripAdvisor (fiche avis-google-tripadvisor).
    prelude: `(function () {
      var vrai = window.fetch
      window.fetch = function (u) {
        if (String(u).indexOf('/avis?') !== -1 || String(u).indexOf('avis-google') !== -1) return Promise.reject(new Error('coupee'))
        return vrai.apply(this, arguments)
      }
    })()`,
    action: `null`,
    attente: 1500,
    attendu: `(function () {
      var bloc = document.querySelector('[data-avis]')
      if (!bloc) return 'la page ne declare aucun bloc d avis'
      var n = bloc.querySelectorAll('.av').length
      if (n) return n + ' carte(s) d avis sans aucune source : un avis ecrit dans la page'
      if (!bloc.querySelector('a[href*="writereview"]')) return 'le lien pour laisser un avis Google a disparu'
      // Le widget, ou depuis le 9 decembre 2026 un lien vers la fiche
      // (maquette de l'Academie validee par Yoan).
      if (!bloc.querySelector('#TA_selfserveprop146, a[href*="tripadvisor"]')) return 'TripAdvisor a disparu'
      // La feuille est-elle vraiment branchee ? Sans le <link>, le bloc
      // resterait la, sans fond ni cartes, et le reste du parcours passerait.
      // C'est la variable qui le dit : elle n'existe que dans avis.css.
      var v = getComputedStyle(bloc).getPropertyValue('--avis-fond').trim()
      if (!v) return 'avis.css n est pas chargee sur cette page'
      return true
    })()`,
  },
  {
    nom: 'FAQ, la base coupee laisse les questions ecrites dans la page',
    page: 'coaching.html',
    largeur: 1300,
    // Le HTML garde ses questions et sert de filet. Sans lui, une panne de
    // Supabase laisserait un trou a la place de la FAQ.
    prelude: `(function () {
      var vrai = window.fetch
      window.fetch = function (u) {
        if (String(u).indexOf('/faq?') !== -1) return Promise.reject(new Error('coupee'))
        return vrai.apply(this, arguments)
      }
    })()`,
    action: `document.querySelector('[data-faq] .fq .fq-q').click()`,
    attente: 1200,
    attendu: `(function () {
      var bloc = document.querySelector('[data-faq="coaching"]')
      var qs = bloc.querySelectorAll('.fq')
      if (!qs.length) return 'la FAQ est vide alors que la page en portait'
      if (!bloc.querySelector('.fq.open')) return 'l accordeon ne repond plus sans la base'
      return true
    })()`,
  },
  {
    nom: 'gestion, les onglets et le formulaire',
    page: 'admin/gestion.html',
    largeur: 1400,
    // ── La fenetre de gestion ───────────────────────────────────────────────
    // Une coquille a onglets. Elle ne connait aucun onglet : chacun declare sa
    // table, ses colonnes et ses champs, et la coquille fabrique le tableau et
    // le formulaire. Ajouter une fonction se fait en ajoutant un fichier.
    //
    // Ce parcours verifie la chaine entiere sans jamais ecrire en base : la
    // requete d'enregistrement est capturee au lieu de partir.
    prelude: PRELUDE_GESTION,
    // 5 decembre 2026 : quatre espaces (fiche 2026-12-05-tableau-de-bord-
    // application). Le tableau de bord s'ouvre sur Aujourd'hui, ses cartes ;
    // un clic sur Reglages montre ses onglets, et un onglet a table s'affiche.
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      window.__etapes = {}
      return new Promise(function (fini) {
        setTimeout(function () {
          window.__etapes.espaces = document.querySelectorAll('.g-espace').length
          var a = document.querySelector('.g-espace.actif')
          window.__etapes.actif = a ? a.dataset.espace : ''
          window.__etapes.cartes = document.querySelectorAll('.g-carte').length
          window.__etapes.ongletsAujourdhui = document.querySelectorAll('.g-onglet').length
          var r = document.querySelector('[data-espace="reglages"]'); if (r) r.click()
          setTimeout(function () {
            window.__etapes.ongletsReglages = document.querySelectorAll('.g-onglet').length
            window.__etapes.ligne = !!document.querySelector('.g-table tbody tr')
            fini()
          }, 900)
        }, 1200)
      })
    })()`,
    attente: 200,
    attendu: `(function () {
      var t = window.__etapes || {}
      if (t.espaces !== 4) return 'attendu quatre espaces, trouve ' + t.espaces
      if (t.actif !== 'aujourdhui') return 'le tableau de bord ne s ouvre pas sur Aujourd hui : ' + t.actif
      if (t.cartes < 3) return 'Aujourd hui montre ' + t.cartes + ' carte(s)'
      if (t.ongletsAujourdhui !== 0) return 'Aujourd hui ne devrait pas avoir de sous-onglets'
      if (t.ongletsReglages < 2) return 'Reglages devrait montrer ses onglets, trouve ' + t.ongletsReglages
      if (!t.ligne) return 'le premier onglet des Reglages est vide'
      return true
    })()`,
  },
  {
    nom: 'gestion, Calendrier : creer depuis un modele, retirer du site, annuler',
    page: 'admin/gestion.html',
    largeur: 1400,
    // Maquette du 5 decembre 2026 (gestion-agenda.js). Un jour libre propose
    // les modeles : un clic cree le stage avec la copie du modele. Un stage
    // ouvert se retire du site d'un clic, et « Annuler » le remet.
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      window.__etapes = {}
      function clic(sel) { var b = document.querySelector(sel); if (b) b.click(); return !!b }
      return new Promise(function (fini) {
        setTimeout(function () {
          JBE.ouvrir('calendrier')
          setTimeout(function () {
            var libres = [].filter.call(document.querySelectorAll('.g-ag-jour[data-ag-jour]'), function (b) { return !b.classList.contains('g-ag-passe') && !b.querySelector('.g-ag-stage') })
            var j = libres[libres.length - 1]; window.__etapes.jour = j && j.dataset.agJour; if (j) j.click()
            setTimeout(function () {
              window.__etapes.modeles = document.querySelectorAll('[data-ag-creer]').length
              clic('[data-ag-creer]')
              setTimeout(function () {
                clic('.g-ag-ligne[data-ag-jour="2099-09-19"]')
                setTimeout(function () {
                  window.__etapes.fiche = (document.querySelector('.g-ag-panneau') || {}).textContent || ''
                  clic('[data-ag-act="site"]')
                  setTimeout(function () {
                    window.__etapes.bandeau = (document.getElementById('g-ag-annuler') || {}).textContent || ''
                    clic('#g-ag-annuler button')
                    setTimeout(fini, 600)
                  }, 500)
                }, 600)
              }, 600)
            }, 600)
          }, 900)
        }, 900)
      })
    })()`,
    attente: 200,
    attendu: `(function () {
      var t = window.__etapes || {}
      if (!t.jour) return 'aucun jour libre a venir dans le mois'
      if (t.modeles < 1) return 'un jour libre ne propose pas les modeles'
      var env = window.__envois || []
      var cree = env.filter(function (e) { return e.methode === 'POST' && e.url.indexOf('events') === 0 })[0]
      if (!cree) return 'le stage n a pas ete cree'
      var c = JSON.parse(cree.corps)
      if (c.date_event !== t.jour || c.prix !== 180 || c.nb_places !== 5 || c.circuit_id !== 7) return 'le stage ne reprend pas le modele : ' + cree.corps
      if (t.fiche.indexOf('Retirer du site') === -1 || t.fiche.indexOf('Changer le prix') === -1) return 'la fiche du stage n a pas ses boutons'
      if (t.bandeau.indexOf('Annuler') === -1) return 'pas de bouton Annuler apres l action'
      var p = env.filter(function (e) { return e.methode === 'PATCH' && e.url.indexOf('events?id=eq.e1') === 0 }).map(function (e) { return JSON.parse(e.corps).visible_site })
      if (p.length !== 2 || p[0] !== false || p[1] !== true) return 'attendu retirer puis remettre, trouve ' + JSON.stringify(p)
      return true
    })()`,
  },
  {
    nom: 'gestion, Calendrier : ecrire aux familles, apercu puis envoi',
    page: 'admin/gestion.html',
    largeur: 1400,
    // Un stage avec des inscrits propose « Ecrire aux familles » : JB tape son
    // texte, voit le mail final (destinataires, objet, texte), puis l'envoie.
    // Rien ne part avant l'apercu.
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      window.__etapes = {}
      function clic(sel) { var b = document.querySelector(sel); if (b) b.click(); return !!b }
      function familles() { return (window.__envois || []).filter(function (e) { return e.url === 'message-repondre' }).map(function (e) { return JSON.parse(e.corps) }) }
      return new Promise(function (fini) {
        setTimeout(function () {
          JBE.ouvrir('calendrier')
          setTimeout(function () {
            clic('.g-ag-ligne[data-ag-jour="2099-09-19"]')
            setTimeout(function () {
              window.__etapes.bouton = clic('[data-ag-act="ecrire"]')
              setTimeout(function () {
                var z = document.getElementById('g-ag-texte'); if (z) z.value = 'Rendez-vous a 9 heures a l accueil du circuit.'
                clic('[data-ag-voir-mail]')
                setTimeout(function () {
                  window.__etapes.avant = familles().filter(function (d) { return d.action === 'familles-envoyer' }).length
                  window.__etapes.apercu = (document.querySelector('.g-ag-mail') || {}).textContent || ''
                  clic('[data-ag-envoyer-mail]')
                  setTimeout(function () {
                    window.__etapes.bandeau = (document.getElementById('g-ag-annuler') || {}).textContent || ''
                    window.__etapes.envois = familles()
                    fini()
                  }, 500)
                }, 500)
              }, 400)
            }, 600)
          }, 900)
        }, 900)
      })
    })()`,
    attente: 200,
    attendu: `(function () {
      var t = window.__etapes || {}
      if (!t.bouton) return 'le bouton Ecrire aux familles manque sur un stage avec inscrits'
      if (t.avant !== 0) return 'un envoi est parti avant l apercu'
      if (t.apercu.indexOf('1 famille') === -1 || t.apercu.indexOf('Votre stage du') === -1 || t.apercu.indexOf('Rendez-vous a 9 heures') === -1) return 'l apercu ne montre pas destinataires, objet et texte : ' + t.apercu
      var e = (t.envois || []).filter(function (d) { return d.action === 'familles-envoyer' })
      if (e.length !== 1) return 'attendu un envoi, trouve ' + e.length
      if (e[0].stage !== 'e1' || e[0].texte !== 'Rendez-vous a 9 heures a l accueil du circuit.') return 'envoi mal forme : ' + JSON.stringify(e[0])
      if (t.bandeau.indexOf('Mail parti a 1 famille') === -1 && t.bandeau.indexOf('Mail parti à 1 famille') === -1) return 'pas de compte rendu apres l envoi : ' + t.bandeau
      return true
    })()`,
  },
  {
    nom: 'gestion, Calendrier : cloturer un stage passe, bilan puis cloture',
    page: 'admin/gestion.html',
    largeur: 1400,
    // Fiche 2026-12-09-bons-et-avoirs. Un stage passe avec des inscrits propose
    // « Cloturer » : JB voit chaque enfant, ce qu'il a paye et son avoir, puis
    // confirme. Rien ne part avant son geste. « Aujourd'hui » est mis apres le
    // stage du 19 septembre 2099 pour ce parcours.
    prelude: PRELUDE_GESTION,
    action: `(function () {
      var V = Date
      function D(a, b, c, d, e, f, g) { return arguments.length ? (arguments.length === 1 ? new V(a) : new V(a, b, c || 1, d || 0, e || 0, f || 0, g || 0)) : new V('2099-12-01T12:00:00') }
      D.prototype = V.prototype; D.now = function () { return new V('2099-12-01T12:00:00').getTime() }; D.UTC = V.UTC; D.parse = V.parse
      window.Date = D
      JBE.demarrer('jeton-d-essai')
      window.__etapes = {}
      function clic(sel) { var b = document.querySelector(sel); if (b) b.click(); return !!b }
      function appels() { return (window.__envois || []).filter(function (e) { return e.url === 'avoirs' }).map(function (e) { return JSON.parse(e.corps) }) }
      return new Promise(function (fini) {
        setTimeout(function () {
          JBE.ouvrir('calendrier', '2099-09-19')
          setTimeout(function () {
            window.__etapes.bouton = clic('[data-ag-act="cloture"]')
            setTimeout(function () {
              window.__etapes.avant = appels().filter(function (d) { return d.action === 'cloturer' }).length
              window.__etapes.bilan = (document.querySelector('.g-ag-panneau') || {}).textContent || ''
              clic('[data-ag-cloturer]')
              setTimeout(function () {
                window.__etapes.bandeau = (document.getElementById('g-ag-annuler') || {}).textContent || ''
                window.__etapes.appels = appels()
                window.Date = V
                fini()
              }, 500)
            }, 500)
          }, 900)
        }, 900)
      })
    })()`,
    attente: 200,
    attendu: `(function () {
      var t = window.__etapes || {}
      if (!t.bouton) return 'le bouton Cloturer manque sur un stage passe avec inscrits'
      if (t.avant !== 0) return 'la cloture est partie avant que JB voie le bilan'
      if (t.bilan.indexOf('Lucas Martin') === -1 || t.bilan.indexOf('avoir 66') === -1 || t.bilan.indexOf('224') === -1) return 'le bilan ne montre pas enfants, avoirs et prix du bareme : ' + t.bilan.slice(0, 200)
      if (t.bilan.indexOf('pas d\\'adresse mail') === -1 && t.bilan.indexOf('pas d') === -1) return 'le bilan ne signale pas l enfant sans adresse'
      var c = (t.appels || []).filter(function (d) { return d.action === 'cloturer' })
      if (c.length !== 1 || c[0].stage !== 'e1') return 'attendu une cloture du stage e1, trouve ' + JSON.stringify(c)
      if (t.bandeau.indexOf('1 avoir') === -1) return 'pas de compte rendu apres la cloture : ' + t.bandeau
      return true
    })()`,
  },
  {
    nom: 'gestion, Bons et avoirs : creer un code, il s affiche en grand',
    page: 'admin/gestion.html',
    largeur: 1400,
    // JB tape un montant et un nom : la demande part avec la nature choisie
    // (offert par defaut), et le code revient en grand, a recopier.
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      function clic(sel) { var b = document.querySelector(sel); if (b) b.click(); return !!b }
      return new Promise(function (fini) {
        setTimeout(function () {
          JBE.ouvrir('bons')
          setTimeout(function () {
            window.__bouton = clic('[data-tete="creer-code"]')
            setTimeout(function () {
              var m = document.getElementById('ch-montant'); if (m) m.value = '100'
              var p = document.getElementById('ch-pour'); if (p) p.value = 'Paul Durand'
              clic('[data-enregistrer]')
              setTimeout(function () {
                window.__code = (document.querySelector('.g-code-grand') || {}).textContent || ''
                // « Imprimer le bon » (11 decembre 2026) : visible, et demande le PDF du code.
                var imp = document.querySelector('[data-imprimer-bon]')
                window.__imprimerVisible = !!(imp && imp.offsetParent)
                if (imp) imp.click()
                setTimeout(fini, 300)
              }, 500)
            }, 500)
          }, 900)
        }, 900)
      })
    })()`,
    attente: 200,
    attendu: `(function () {
      if (!window.__bouton) return 'pas de bouton Creer un code'
      var a = (window.__envois || []).filter(function (e) { return e.url === 'avoirs' }).map(function (e) { return JSON.parse(e.corps) })
      if (a.length !== 2) return 'attendu deux demandes (creer, imprimer), trouve ' + a.length
      var d = a[0]
      if (d.action !== 'creer-code' || Number(d.montant) !== 100 || d.pour !== 'Paul Durand' || d.nature !== 'offert') return 'demande mal formee : ' + JSON.stringify(d)
      if (window.__code !== 'JB-EEEE-FFFF') return 'le code n est pas affiche en grand : ' + window.__code
      if (!window.__imprimerVisible) return 'pas de bouton Imprimer le bon visible'
      if (a[1].action !== 'pdf' || a[1].code !== 'JB-EEEE-FFFF') return 'Imprimer le bon ne demande pas le PDF du code : ' + JSON.stringify(a[1])
      return true
    })()`,
  },
  {
    nom: 'gestion, ponts : une adresse precise ouvre le stage, le lien vers l assistant porte la demande',
    page: 'admin/gestion.html#calendrier/2099-09-19',
    largeur: 1400,
    // Fiche 2026-12-06-chatgpt-ecrans. Le lien « Tableau de bord » de l'ecran
    // ChatGPT mene a #calendrier/<jour> : le stage doit s'ouvrir. Dans l'autre
    // sens, « Le faire ecrire par mon assistant » ouvre ChatGPT, demande ecrite.
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      window.__etapes = {}
      return new Promise(function (fini) {
        setTimeout(function () {
          window.__etapes.panneau = (document.querySelector('.g-ag-panneau') || {}).textContent || ''
          var b = document.querySelector('[data-ag-act="ecrire"]'); if (b) b.click()
          setTimeout(function () {
            var a = document.querySelector('a.g-ag-pont'); window.__etapes.pont = a ? a.getAttribute('href') : ''
            fini()
          }, 400)
        }, 1500)
      })
    })()`,
    attente: 200,
    attendu: `(function () {
      var t = window.__etapes || {}
      if (t.panneau.indexOf('19 septembre') === -1) return 'l adresse precise n ouvre pas le stage du 19 septembre : ' + t.panneau.slice(0, 80)
      if (t.pont.indexOf('https://chatgpt.com/?q=') !== 0) return 'pas de lien vers l assistant : ' + t.pont
      var q = decodeURIComponent(t.pont.split('q=')[1] || '')
      if (q.indexOf('stage n° e1') === -1 || q.indexOf('19 septembre') === -1) return 'la demande ne designe pas le stage : ' + q
      return true
    })()`,
  },
  {
    nom: 'gestion, Agenda : une date creee depuis un modele, sur deux jours',
    page: 'admin/gestion.html',
    largeur: 1400,
    // Fiche docs/chantiers/2026-12-05-tableau-de-bord-application.md. « Nouvelle
    // date » : JB choisit le modele et deux jours ; deux dates partent, avec la
    // copie du modele (formule, circuit, prix, places, resume).
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      function clic(sel) { var b = document.querySelector(sel); if (b) b.click() }
      return new Promise(function (fini) {
        setTimeout(function () {
          JBE.ouvrir('dates-karting')
          setTimeout(function () {
            clic('[data-tete="nouvelle"]')
            setTimeout(function () {
              var j = document.querySelector('#g-modale [data-jour]'); if (j) j.value = '2099-10-03'
              clic('[data-jour-ajouter]')
              setTimeout(function () {
                window.__jourPropose = (document.querySelectorAll('#g-modale [data-jour]')[1] || {}).value
                clic('[data-enregistrer]')
                setTimeout(fini, 500)
              }, 200)
            }, 600)
          }, 700)
        }, 900)
      })
    })()`,
    attente: 200,
    attendu: `(function () {
      if (window.__jourPropose !== '2099-10-10') return 'le second jour propose devrait etre une semaine apres : ' + window.__jourPropose
      var p = (window.__envois || []).filter(function (e) { return e.methode === 'POST' && e.url.indexOf('events') === 0 })[0]
      if (!p) return 'aucune date creee'
      var d = JSON.parse(p.corps)
      if (!Array.isArray(d) || d.length !== 2) return 'attendu deux dates, trouve ' + p.corps.slice(0, 120)
      var a = d[0]
      if (a.date_event !== '2099-10-03' || d[1].date_event !== '2099-10-10') return 'mauvais jours : ' + a.date_event + ', ' + d[1].date_event
      // 180 € et 5 places : ceux du modele, differents de la formule (195 €, 6).
      if (a.prix !== 180 || a.nb_places !== 5 || a.circuit_id !== 7 || a.formule_id !== 101) return 'le modele n est pas recopie : ' + JSON.stringify(a)
      if (a.resume !== 'Une journee de pilotage' || a.status !== 'Open' || a.visible_site !== true) return 'resume, statut ou visibilite non recopies'
      return true
    })()`,
  },
  {
    nom: 'gestion, Agenda : la fiche d une date montre ses inscrits',
    page: 'admin/gestion.html',
    largeur: 1400,
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      return new Promise(function (fini) {
        setTimeout(function () {
          JBE.ouvrir('dates-karting')
          setTimeout(function () {
            var b = document.querySelector('[data-agir="ouvrir"]'); if (b) b.click()
            setTimeout(function () { window.__fiche = document.getElementById('g-modale').textContent; fini() }, 600)
          }, 700)
        }, 900)
      })
    })()`,
    attente: 200,
    attendu: `(function () {
      var t = window.__fiche || ''
      if (t.indexOf('Lucas Martin') === -1 || t.indexOf('Emma Martin') === -1) return 'les inscrits n apparaissent pas'
      if (t.indexOf('parent@exemple.test') === -1) return 'le contact manque'
      if (t.indexOf('Modifier cette date') === -1) return 'le bouton Modifier manque'
      return true
    })()`,
  },
  {
    nom: 'gestion, Clients : une personne regroupe messages, reservations et bons',
    page: 'admin/gestion.html',
    largeur: 1400,
    // Deux reservations sous la meme adresse ecrite differemment (casse) font
    // un seul client ; la recherche filtre ; la fiche montre son histoire.
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      window.__etapes = {}
      return new Promise(function (fini) {
        setTimeout(function () {
          var c = document.querySelector('[data-espace="clients"]'); if (c) c.click()
          setTimeout(function () {
            window.__etapes.nb = document.querySelectorAll('[data-client]').length
            var i = document.getElementById('g-clients-cherche')
            if (i) { i.value = 'durand'; i.dispatchEvent(new Event('input', { bubbles: true })) }
            setTimeout(function () {
              window.__etapes.filtre = document.querySelectorAll('[data-client]').length
              i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true }))
              var m = document.querySelector('[data-client="parent@exemple.test"]'); if (m) m.click()
              setTimeout(function () { window.__etapes.fiche = document.getElementById('g-modale').textContent; fini() }, 400)
            }, 300)
          }, 900)
        }, 900)
      })
    })()`,
    attente: 200,
    attendu: `(function () {
      var t = window.__etapes || {}
      // Les messages de test (Donna), les deux enfants Martin sous une adresse, l acheteur du bon.
      if (t.nb !== 3) return 'attendu trois clients, trouve ' + t.nb
      if (t.filtre !== 1) return 'la recherche « durand » devrait laisser un client, trouve ' + t.filtre
      var f = t.fiche || ''
      if (f.indexOf('Réservation') === -1 || f.indexOf('Lucas Martin') === -1 || f.indexOf('Emma Martin') === -1) return 'la fiche ne montre pas les deux reservations'
      return true
    })()`,
  },
  {
    nom: 'gestion, une ligne ouvre la chose : Aujourd hui vers le message, la fiche client vers son message et son stage',
    page: 'admin/gestion.html',
    largeur: 1400,
    // Troisieme passe (6 decembre 2026). Sur Aujourd'hui, la ligne d'un message
    // ouvre ce message ; dans la fiche d'un client, « Repondre » ouvre son
    // message, et la ligne d'une reservation ouvre le jour du stage.
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      window.__etapes = {}
      function clic(sel) { var b = document.querySelector(sel); if (b) b.click(); return !!b }
      return new Promise(function (fini) {
        setTimeout(function () {
          window.__etapes.ligne = clic('.g-carte-ligne[data-aller="messages"]')
          setTimeout(function () {
            window.__etapes.message = (document.getElementById('g-modale') || {}).textContent || ''
            JBE.fermer(); JBE.ouvrir('clients')
            setTimeout(function () {
              clic('[data-client="donna@exemple.test"]')
              setTimeout(function () {
                window.__etapes.fiche = (document.getElementById('g-modale') || {}).textContent || ''
                window.__etapes.repondre = clic('#g-modale [data-aller="messages"][data-detail="m1"]')
                setTimeout(function () {
                  window.__etapes.message2 = (document.getElementById('g-modale') || {}).textContent || ''
                  JBE.fermer(); JBE.ouvrir('clients')
                  setTimeout(function () {
                    clic('[data-client="parent@exemple.test"]')
                    setTimeout(function () {
                      window.__etapes.stage = clic('#g-modale .g-histoire-ligne[data-aller="calendrier"][data-detail="2099-09-19"]')
                      setTimeout(function () {
                        window.__etapes.panneau = (document.querySelector('.g-ag-panneau') || {}).textContent || ''
                        fini()
                      }, 900)
                    }, 400)
                  }, 900)
                }, 900)
              }, 400)
            }, 900)
          }, 900)
        }, 1200)
      })
    })()`,
    attente: 200,
    attendu: `(function () {
      var t = window.__etapes || {}
      if (!t.ligne) return 'la ligne du message manque sur Aujourd hui'
      if (t.message.indexOf('Message de Donna Rivera') === -1) return 'la ligne n ouvre pas le message : ' + t.message.slice(0, 80)
      if (t.fiche.indexOf('Écrire un mail') === -1 || t.fiche.indexOf('donna@exemple.test') === -1) return 'la fiche du client n a pas ses moyens de le joindre'
      if (!t.repondre) return 'pas de bouton Repondre vers le message m1 dans la fiche'
      if (t.message2.indexOf('Message de Donna Rivera') === -1) return 'Repondre n ouvre pas le message'
      if (!t.stage) return 'la reservation de la fiche ne mene pas au jour du stage'
      if (t.panneau.indexOf('19 septembre') === -1) return 'la reservation n ouvre pas le stage du 19 septembre : ' + t.panneau.slice(0, 60)
      return true
    })()`,
  },
  {
    nom: 'gestion, telephone : une ligne de liste montre toutes ses colonnes et ses boutons',
    page: 'admin/gestion.html',
    largeur: 390,
    // Sur telephone, une liste devient des cartes (6 decembre 2026) : aucune
    // colonne cachee, chaque valeur sous son titre, boutons visibles.
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      return new Promise(function (fini) {
        setTimeout(function () {
          JBE.ouvrir('reservations')
          setTimeout(function () {
            var tr = document.querySelector('.g-table tbody tr')
            var tds = tr ? [].slice.call(tr.children) : []
            window.__carte = {
              colonnes: document.querySelectorAll('.g-table thead th').length,
              visibles: tds.filter(function (td) { return getComputedStyle(td).display !== 'none' && td.getBoundingClientRect().right <= innerWidth + 1 }).length,
              titre: tds[0] ? getComputedStyle(tds[0], '::before').content : '',
              bouton: (function () { var b = tr && tr.querySelector('.g-actions .g-btn'); return b ? b.getBoundingClientRect().height : 0 })(),
              deborde: document.documentElement.scrollWidth - innerWidth,
            }
            fini()
          }, 900)
        }, 900)
      })
    })()`,
    attente: 200,
    attendu: `(function () {
      var c = window.__carte || {}
      if (!c.colonnes) return 'pas de liste'
      if (c.visibles !== c.colonnes) return 'colonnes visibles ' + c.visibles + ' sur ' + c.colonnes
      if (!/Date/.test(c.titre)) return 'la valeur n a pas son titre devant : ' + c.titre
      if (c.bouton < 44) return 'bouton trop petit : ' + c.bouton
      if (c.deborde > 0) return 'la page deborde de ' + c.deborde + ' px'
      return true
    })()`,
  },
  {
    nom: 'gestion, Tarifs : bareme calcule et validation',
    page: 'admin/gestion.html',
    largeur: 1400,
    // Fiche docs/chantiers/2026-12-04-reservation-avoirs.md. L'onglet montre le
    // bareme que tarifs-calcul.js propose (127 € de frais fixes, 168 € par
    // enfant, plafond 290 € : 290, 232, 210, 200, 193, 189) a cote de l'ancien ;
    // « Valider ce bareme » envoie exactement ce bareme.
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      window.__etapes = {}
      function clic(sel) { var b = document.querySelector(sel); if (b) b.click() }
      return new Promise(function (fini) {
        setTimeout(function () {
          JBE.ouvrir('tarifs')
          setTimeout(function () {
            window.__etapes.texte = document.getElementById('g-contenu').textContent
            clic('[data-agir="valider"]')
            setTimeout(function () {
              clic('[data-enregistrer]')
              setTimeout(fini, 500)
            }, 400)
          }, 700)
        }, 900)
      })
    })()`,
    attente: 300,
    attendu: `(function () {
      var t = (window.__etapes || {}).texte || ''
      var attendus = ['290 €', '232 €', '210 €', '200 €', '193 €', '189 €', '240 €', '179 €']
      for (var i = 0; i < attendus.length; i++) if (t.indexOf(attendus[i]) === -1) return 'le bareme ne montre pas ' + attendus[i]
      if (t.indexOf('Jamais validé') === -1) return 'l etat « Jamais validé » manque'
      var p = (window.__envois || []).filter(function (e) { return e.methode === 'PATCH' && e.url.indexOf('tarifs_formules?id=eq.1') === 0 })[0]
      if (!p) return 'la validation n a rien envoye'
      var b = JSON.parse(p.corps).bareme_valide
      if (JSON.stringify(b) !== JSON.stringify({ '1':290, '2':232, '3':210, '4':200, '5':193, '6':189 })) return 'bareme valide inattendu : ' + JSON.stringify(b)
      return true
    })()`,
  },
  {
    nom: 'gestion, Messages : lire en entier, repondre apres apercu',
    page: 'admin/gestion.html',
    largeur: 1400,
    // Fiche docs/chantiers/2026-12-04-messages.md. Le message se lit en
    // entier dans la liste ; « Lire et repondre » montre l'historique ; rien
    // ne part avant l'apercu, et l'envoi porte le jeton de l'administrateur.
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      window.__etapes = {}
      // Un bouton absent ne doit pas suspendre le parcours : il conclut, et
      // la verification dit ce qui manque.
      function clic(sel) { var b = document.querySelector(sel); if (b) b.click() }
      return new Promise(function (fini) {
        setTimeout(function () {
          JBE.ouvrir('messages')
          setTimeout(function () {
            window.__etapes.liste = document.getElementById('g-contenu').textContent
            clic('[data-agir="lire"]')
            setTimeout(function () {
              window.__etapes.modale = document.getElementById('g-modale').textContent
              var z = document.getElementById('ch-reponse'); if (z) z.value = 'oui, le 14 mars'
              clic('[data-enregistrer]')
              setTimeout(function () {
                window.__etapes.apercu = document.getElementById('g-modale').textContent
                window.__etapes.avantEnvoi = window.__envois.filter(function (e) { return e.corps && e.corps.indexOf('envoyer') !== -1 }).length
                clic('[data-enregistrer]')
                setTimeout(fini, 500)
              }, 500)
            }, 500)
          }, 700)
        }, 900)
      })
    })()`,
    attente: 300,
    attendu: `(function () {
      var t = window.__etapes || {}
      if ((t.liste || '').indexOf('pour verifier que tout se lit') === -1) return 'le message n est pas visible en entier dans la liste'
      if ((t.modale || '').indexOf('Reponse deja partie') === -1) return 'l historique n apparait pas dans la conversation'
      if ((t.apercu || '').indexOf('tel qu') === -1 || (t.apercu || '').indexOf('Bonjour Donna') === -1) return 'pas d apercu du mail avant envoi'
      if (t.avantEnvoi !== 0) return 'le mail est parti avant l apercu'
      var f = (window.__envois || []).filter(function (e) { return e.methode === 'FONCTION' })
      var envoi = f.filter(function (e) { return JSON.parse(e.corps).action === 'envoyer' })[0]
      if (!envoi) return 'aucun envoi apres confirmation'
      if (JSON.parse(envoi.corps).texte !== 'oui, le 14 mars') return 'le texte envoye n est pas celui saisi'
      if (envoi.auth !== 'Bearer jeton-d-essai') return 'l envoi ne porte pas le jeton de l administrateur'
      var lu = (window.__envois || []).filter(function (e) { return e.methode === 'PATCH' && e.url.indexOf('messages?id=eq.m1') === 0 })[0]
      if (!lu || JSON.parse(lu.corps).statut !== 'lu') return 'le message ouvert n est pas passe en lu'
      return true
    })()`,
  },
  {
    nom: 'gestion, modifier une question envoie le bon corps',
    page: 'admin/gestion.html',
    largeur: 1400,
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      return new Promise(function (fini) {
        setTimeout(function () {
          JBE.ouvrir('faq')
          setTimeout(function () {
            document.querySelector('[data-agir="modifier"]').click()
            setTimeout(function () {
              document.getElementById('ch-question').value = 'Question modifiee'
              var c = [].filter.call(document.querySelectorAll('.g-case input'), function (x) {
                return x.value === 'evenements'
              })[0]
              c.checked = true
              document.querySelector('[data-enregistrer]').click()
              setTimeout(fini, 600)
            }, 500)
          }, 700)
        }, 900)
      })
    })()`,
    attente: 400,
    attendu: `(function () {
      var e = window.__envois || []
      if (e.length !== 1) return 'attendu un envoi, trouve ' + e.length
      if (e[0].methode !== 'PATCH') return 'methode inattendue : ' + e[0].methode
      if (e[0].url.indexOf('faq?id=eq.') !== 0) return 'mauvaise cible : ' + e[0].url

      var corps = JSON.parse(e[0].corps)
      if (corps.question !== 'Question modifiee') return 'la question saisie n est pas transmise'
      if (corps.tags.indexOf('evenements') === -1) return 'le tag coche n est pas transmis'
      if (corps.tags.indexOf('coaching') === -1)   return 'le tag deja present a ete perdu'
      if (corps.visible !== true) return 'la bascule visible n est pas transmise'

      if (document.getElementById('g-modale').classList.contains('ouverte'))
        return 'la fenetre reste ouverte apres enregistrement'
      return true
    })()`,
  },
  {
    nom: 'gestion, une date karting reprend le nom, le prix et les places de sa formule',
    page: 'admin/gestion.html',
    onglet: 'dates-karting',
    largeur: 1400,
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      return new Promise(function (fini) {
        setTimeout(function () {
          JBE.ouvrir('dates-karting')
          // Depuis le 5 decembre, « Nouvelle date » propose les modeles ; le
          // choix « Sans modele » ouvre le formulaire complet d'avant.
          function clic(sel) { var b = document.querySelector(sel); if (b) b.click() }
          setTimeout(function () {
            clic('[data-tete="nouvelle"]')
            setTimeout(function () {
              var m = document.getElementById('ch-modele'); if (m) m.value = ''
              clic('[data-enregistrer]')
              setTimeout(function () {
                var f = document.getElementById('ch-formule_id'), d = document.getElementById('ch-date_event')
                if (f) f.value = '101'
                if (d) d.value = '2099-12-12'
                clic('[data-enregistrer]')
                setTimeout(fini, 600)
              }, 500)
            }, 500)
          }, 700)
        }, 900)
      })
    })()`,
    attente: 400,
    attendu: `(function () {
      var e = (window.__envois || []).filter(function (x) { return x.methode === 'POST' })
      if (e.length !== 1) return 'attendu une creation, trouve ' + e.length
      if (e[0].url.indexOf('events') !== 0) return 'mauvaise table : ' + e[0].url
      if (/Refus/.test(document.getElementById('g-message').textContent)) return 'message d erreur apres une creation reussie : ' + document.getElementById('g-message').textContent
      var c = JSON.parse(e[0].corps)
      if (c.formule_id !== 101) return 'formule_id non numerique ou absent : ' + JSON.stringify(c.formule_id)
      if (c.type !== 'Karting enfant, la journée') return 'le nom de la formule n est pas repris : ' + c.type
      if (c.prix !== 195) return 'le prix de la formule n est pas repris : ' + c.prix
      if (c.nb_places !== 6) return 'les places de la formule ne sont pas reprises : ' + c.nb_places
      if (c.visible_site !== true) return 'une date neuve devrait etre en ligne par defaut'
      return true
    })()`,
  },
  {
    nom: 'gestion, une formule creee recoit sa cle et sa nature karting',
    page: 'admin/gestion.html',
    onglet: 'formules',
    largeur: 1400,
    prelude: PRELUDE_GESTION,
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      return new Promise(function (fini) {
        setTimeout(function () {
          JBE.ouvrir('formules')
          setTimeout(function () {
            document.getElementById('g-nouveau').click()
            setTimeout(function () {
              document.getElementById('ch-libelle').value = 'Karting adulte, la demi-journée'
              document.getElementById('ch-prix_conseille').value = '120'
              document.querySelector('[data-enregistrer]').click()
              setTimeout(fini, 600)
            }, 500)
          }, 700)
        }, 900)
      })
    })()`,
    attente: 400,
    attendu: `(function () {
      var e = (window.__envois || []).filter(function (x) { return x.methode === 'POST' })
      if (e.length !== 1) return 'attendu une creation, trouve ' + e.length
      if (e[0].url.indexOf('formules') !== 0) return 'mauvaise table : ' + e[0].url
      var c = JSON.parse(e[0].corps)
      if (!/^karting-adulte-la-demi-journee-/.test(c.cle || '')) return 'cle mal formee : ' + c.cle
      if (c.nature !== 'karting') return 'nature inattendue : ' + c.nature
      if (c.prix_conseille !== 120) return 'prix non transmis : ' + c.prix_conseille
      if (c.actif !== true) return 'une formule neuve devrait etre proposee'
      return true
    })()`,
  },
  {
    nom: 'gestion, une question tapee en majuscules est remise en casse normale',
    page: 'admin/gestion.html',
    largeur: 1400,
    prelude: PRELUDE_GESTION,
    // La protection « papa proof » (texte-propre.js) : verrouillage des
    // majuscules oublie et ponctuation repetee, corriges a l'enregistrement.
    action: `(function () {
      JBE.demarrer('jeton-d-essai')
      return new Promise(function (fini) {
        setTimeout(function () {
          JBE.ouvrir('faq')
          setTimeout(function () {
            document.getElementById('g-nouveau').click()
            setTimeout(function () {
              document.getElementById('ch-question').value = 'QUEL EST LE PRIX D UNE JOURNEE DE KARTING ???'
              document.getElementById('ch-reponse').value = 'Diplômé BPJEPS, JB vous attend.'
              document.querySelector('.g-case input').checked = true
              document.querySelector('[data-enregistrer]').click()
              setTimeout(fini, 600)
            }, 500)
          }, 700)
        }, 900)
      })
    })()`,
    attente: 400,
    attendu: `(function () {
      var e = (window.__envois || []).filter(function (x) { return x.methode === 'POST' })
      if (e.length !== 1) return 'attendu une creation, trouve ' + e.length
      var c = JSON.parse(e[0].corps)
      if (c.question !== 'Quel est le prix d une journee de karting\u00a0?') return 'question non corrigee : ' + JSON.stringify(c.question)
      if (c.reponse !== 'Diplômé BPJEPS, JB vous attend.') return 'une phrase normale avec des sigles a ete touchee : ' + c.reponse
      return true
    })()`,
  },
  {
    nom: 'avis, les vrais avis Google en direct, filtres sur le karting',
    page: 'academie.html',
    largeur: 1300,
    // La fonction avis-google est simulee : deux avis, dont un seul parle de
    // karting. Le bloc de l'Academie ne garde que celui-la, avec la note
    // moyenne et le lien vers Google.
    prelude: `(function () {
      var vrai = window.fetch
      window.fetch = function (u, o) {
        if (String(u).indexOf('/.netlify/functions/avis-google') !== -1) return Promise.resolve({ ok: true, json: function () { return Promise.resolve({
          active: true, note: 4.9, nombre: 37, lien: 'https://maps.google.com/?cid=1',
          avis: [{ auteur: 'Marie D.', note: 5, texte: 'Mon fils a adore sa journee de karting.', quand: 'il y a 2 mois', lien: 'https://maps.google.com/?cid=1' },
                 { auteur: 'Paul', note: 5, texte: 'Super journee sur circuit avec ma voiture.', quand: 'il y a 1 an' }] }) } })
        return vrai.apply(this, arguments)
      }
    })()`,
    action: `null`,
    attente: 1500,
    attendu: `(function () {
      var cartes = document.querySelectorAll('#avis .av--direct')
      // La note : la ligne de resume, ou le bloc en grand (data-avis-score).
      var resume = (document.querySelector('#avis [data-avis-score]:not([hidden]), #avis .avis-resume') || {}).textContent || ''
      if (cartes.length !== 1) return 'attendu un avis karting, trouve ' + cartes.length
      if (!/4,9/.test(resume) || !/37 avis Google/.test(resume)) return 'resume : ' + resume
      return !!document.querySelector('#avis .av--direct a[href*="maps.google"]') || 'pas de lien vers l avis d origine'
    })()`,
  },
  {
    nom: 'Mon compte, sans session : l adresse part, la page dit de regarder ses mails',
    page: 'compte.html',
    largeur: 1300,
    // Fiche 2026-12-10-espace-compte-client. La fonction compte est simulee.
    prelude: `(function () {
      try { localStorage.removeItem('sb-fyaybxamuabawerqzuud-auth-token') } catch (e) {}
      window.__compte = []
      var vrai = window.fetch
      window.fetch = function (u, o) {
        if (String(u).indexOf('/.netlify/functions/compte') !== -1) { window.__compte.push(JSON.parse(o.body)); return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({ ok: true }) } }) }
        return vrai.apply(this, arguments)
      }
    })()`,
    action: `new Promise(function (fini) {
      setTimeout(function () {
        var i = document.getElementById('cpt-email'); if (i) i.value = 'claire@exemple.fr'
        var b = document.querySelector('#cpt-f-lien button'); if (b) b.click()
        setTimeout(fini, 600)
      }, 1500)
    })`,
    attente: 200,
    attendu: `(function () {
      var a = (window.__compte || []).filter(function (d) { return d.action === 'lien' })
      if (a.length !== 1 || a[0].email !== 'claire@exemple.fr') return 'demande de lien attendue, trouve ' + JSON.stringify(window.__compte)
      if (!/Regardez vos mails/.test(document.getElementById('cpt').textContent)) return 'la page ne dit pas de regarder ses mails'
      var m = document.querySelector('.nav-btn-compte')
      if (!m || !/Mon compte/.test(m.textContent)) return 'le menu n a pas l entree Mon compte'
      return true
    })()`,
  },
  {
    nom: 'Mon compte, premiere visite : la question des mails, puis stages, avoirs et famille',
    page: 'compte.html',
    largeur: 1300,
    // Une session simulee (jamais expiree), et la fonction compte simulee :
    // premiere visite (choix des mails vide), un stage a venir, deux codes.
    prelude: `(function () {
      try { localStorage.setItem('sb-fyaybxamuabawerqzuud-auth-token', JSON.stringify({ access_token: 'a.b.c', refresh_token: 'r', token_type: 'bearer', expires_in: 3600, expires_at: 4102444800,
        user: { id: 'u1', aud: 'authenticated', email: 'claire@exemple.fr', app_metadata: {}, user_metadata: {} } })) } catch (e) {}
      window.__compte = []
      var donnees = { email: 'claire@exemple.fr', admin: false,
        contact: { prenom: 'Claire', nom: 'Martin', telephone: '0655550123', enfants: [{ prenom: 'Lucas', age: 10 }], mails: null },
        prochains: [{ id: 'i1', pilote: 'Lucas', date: '2099-12-16', formule: 'Karting enfant, la journee', lieu: 'Circuit de Trets', resume: 'Rendez-vous a 14 h 45.' }],
        passes: [], codes: [{ code: 'JB-AAAA-BBBB', nature: 'avoir', libelle: 'Avoir du stage du 9 decembre', montant: 66, solde: 66, valable_jusqu: '2099-12-09' },
                            { code: 'JB-CCCC-DDDD', nature: 'offert', libelle: 'Bon offert par JB', montant: 100, solde: 40, valable_jusqu: null }] }
      var vrai = window.fetch
      window.fetch = function (u, o) {
        if (String(u).indexOf('/.netlify/functions/compte') !== -1) {
          var d = JSON.parse(o.body); window.__compte.push({ corps: d, auth: (o.headers || {}).Authorization })
          return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve(d.action === 'lire' ? donnees : { ok: true }) } })
        }
        return vrai.apply(this, arguments)
      }
    })()`,
    action: `new Promise(function (fini) {
      setTimeout(function () {
        window.__question = !!document.querySelector('[data-cpt-mails="oui"]')
        var b = document.querySelector('[data-cpt-mails="oui"]'); if (b) b.click()
        setTimeout(fini, 600)
      }, 2000)
    })`,
    attente: 200,
    attendu: `(function () {
      var c = window.__compte || []
      if (!c.length || c[0].auth !== 'Bearer a.b.c') return 'la lecture du compte ne porte pas la session : ' + JSON.stringify(c[0])
      if (!window.__question) return 'la premiere visite n a pas pose la question des mails'
      var m = c.filter(function (x) { return x.corps.action === 'modifier' })
      if (m.length !== 1 || m[0].corps.mails !== 'oui') return 'le choix oui n est pas parti : ' + JSON.stringify(m)
      var t = document.getElementById('cpt').textContent
      if (!document.querySelector('.cpt-billet') || !/Circuit de Trets/.test(t)) return 'le prochain stage ne s affiche pas'
      if (!/106 €/.test(t)) return 'le total des codes (66 + 40) n est pas affiche'
      if (!/Lucas/.test(t) || !document.querySelector('[data-cpt-pref="oui"].on')) return 'famille ou choix des mails absents'
      return true
    })()`,
  },
  {
    nom: 'formulaire de contact, l envoi direct depuis le site',
    page: 'admin/legal/contact.html',
    largeur: 1300,
    // La fonction contact-envoyer est simulee : elle repond 200.
    prelude: `(function () {
      window.__contact = null
      var vrai = window.fetch
      window.fetch = function (u, o) {
        if (String(u).indexOf('/.netlify/functions/contact-envoyer') !== -1) { window.__contact = JSON.parse(o.body); return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({ ok: true }) } }) }
        return vrai.apply(this, arguments)
      }
    })()`,
    action: `(function () {
      var f = document.querySelector('form[data-contact]')
      f.elements.prenom.value = 'Marc'; f.elements.nom.value = 'Durand'; f.elements.email.value = 'marc@exemple.fr'
      f.elements.message.value = 'Bonjour JB'
      f.querySelector('[type=submit]').click()
    })()`,
    attente: 800,
    attendu: `(function () {
      var z = document.getElementById('contact-alert')
      if (!window.__contact || window.__contact.prenom !== 'Marc') return 'rien n est parti vers contact-envoyer'
      if ('site_web' in window.__contact && window.__contact.site_web) return 'le champ piege est rempli par un humain'
      return /Message envoyé/.test(z.textContent) || ('message affiche : ' + z.textContent.slice(0, 120))
    })()`,
  },
]

// ── Pourquoi ce preambule existe ────────────────────────────────────────────
// Le 8 aout, les deux parcours ci-dessus ont echoue en annoncant « aucune date
// affichee ». Le site n'y etait pour rien : le poste ne joignait plus Supabase.
// Un outil qui ne sait pas distinguer « la page est cassee » de « le reseau est
// coupe » ment dans les deux sens, et c'est le pire des deux mensonges qu'on
// croit. Les parcours marques besoinBase sont donc declares non concluants
// quand la base est injoignable, au lieu d'etre comptes en echec.
const BASE_URL = 'https://fyaybxamuabawerqzuud.supabase.co/rest/v1/'
const BASE_CLE = 'sb_publishable_9XPoYkZmVACEtI6UfPRhYg_3RAfWXFD'

async function baseJoignable() {
  try {
    const r = await fetch(BASE_URL, { headers: { apikey: BASE_CLE }, signal: AbortSignal.timeout(10000) })
    return r.ok || r.status === 401 || r.status === 404   // elle repond, c'est tout ce qui compte
  } catch (e) { return false }
}

function dormir(ms) { return new Promise(r => setTimeout(r, ms)) }

async function attendrePret() {
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(`http://127.0.0.1:${PORT}/json/version`)).ok) return } catch (e) { /* pas pret */ }
    await dormir(250)
  }
  throw new Error('le navigateur n\'a pas ouvert son port de debogage')
}

// Un onglet neuf par parcours. Reutiliser le meme laisse l'etat de la page
// precedente, et un parcours peut alors passer grace au travail du precedent.
async function ouvrirOnglet() {
  return (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json()
}
async function fermerOnglet(id) {
  try { await fetch(`http://127.0.0.1:${PORT}/json/close/${id}`) } catch (e) { /* tant pis */ }
}

function dialogue(ws) {
  let id = 0
  const attentes = new Map()
  ws.onmessage = ev => {
    let m
    try { m = JSON.parse(ev.data) } catch (e) { return }
    // Le protocole enveloppe : le message porte { id, result }, et pour un
    // Runtime.evaluate ce result porte lui-meme { result: objet, exceptionDetails }.
    // Lire un niveau trop haut rend undefined partout, et tous les parcours
    // echouent pour la meme mauvaise raison.
    if (m.id && attentes.has(m.id)) { attentes.get(m.id)(m.result || {}); attentes.delete(m.id) }
  }
  return (method, params) => new Promise(ok => {
    const n = ++id
    attentes.set(n, ok)
    ws.send(JSON.stringify({ id: n, method, params: params || {} }))
  })
}

async function jouer(p) {
  const onglet = await ouvrirOnglet()
  const ws = new WebSocket(onglet.webSocketDebuggerUrl)
  await new Promise((ok, ko) => { ws.onopen = ok; ws.onerror = () => ko(new Error('websocket refuse')) })
  const envoyer = dialogue(ws)

  try {
    await envoyer('Emulation.setDeviceMetricsOverride', {
      width: p.largeur, height: 900, deviceScaleFactor: 1, mobile: p.largeur < 700,
    })
    await envoyer('Page.enable')
    await envoyer('Runtime.enable')
    // Le profil est neuf a chaque execution, donc le cache est deja vide. On le
    // coupe quand meme : un parcours qui recharge la page en cours de route
    // pourrait sinon relire un fichier d'avant la correction qu'on teste.
    // Piege paye le 8 aout sur un banc d'essai bricole qui gardait son profil :
    // la correction du formulaire de contact a semble ne rien changer pendant
    // trois essais.
    await envoyer('Network.enable')
    await envoyer('Network.setCacheDisabled', { cacheDisabled: true })
    // Un « prelude » s'execute avant les scripts de la page. C'est le seul
    // moment ou l'on peut remplacer fetch pour servir des donnees choisies :
    // apres la navigation, le calendrier a deja lance sa requete.
    if (p.prelude) await envoyer('Page.addScriptToEvaluateOnNewDocument', { source: p.prelude })
    // La fenêtre de gestion vérifie la session avec la vraie bibliothèque
    // Supabase (cdn.jsdelivr.net). Si elle se charge, elle ne trouve aucun
    // administrateur et part vers la connexion avant que le parcours ne
    // simule la sienne. Ces parcours ne passaient que parce que le réseau
    // bloquait ce serveur ; on la bloque donc ici, quel que soit le réseau
    // (4 décembre 2026, acquis 2.28).
    if (p.prelude === PRELUDE_GESTION) await envoyer('Network.setBlockedURLs', { urls: ['*cdn.jsdelivr.net/npm/@supabase*'] })
    await envoyer('Page.navigate', { url: `${BASE}/${p.page}` })
    await dormir(2500)

    if (p.action && p.action !== 'null') {
      const r = await envoyer('Runtime.evaluate', { expression: p.action, awaitPromise: true })
      if (r.exceptionDetails) {
        const d = r.exceptionDetails
        const texte = (d.exception && (d.exception.description || d.exception.value)) || d.text
        return { ok: false, pourquoi: 'l action a echoue : ' + String(texte).split('\n')[0] }
      }
    }
    await dormir(p.attente || 400)

    const v = await envoyer('Runtime.evaluate', { expression: p.attendu, returnByValue: true })
    if (v.exceptionDetails) {
      const d = v.exceptionDetails
      const texte = (d.exception && (d.exception.description || d.exception.value)) || d.text
      return { ok: false, pourquoi: 'la verification a plante : ' + String(texte).split('\n')[0] }
    }
    const valeur = v.result && v.result.value
    if (valeur === true) return { ok: true }
    return { ok: false, pourquoi: String(valeur) }
  } finally {
    ws.close()
    await fermerOnglet(onglet.id)
  }
}

async function principal() {
  const filtre = process.argv.slice(2).find(a => !a.startsWith('--'))
  const liste = filtre ? PARCOURS.filter(p => p.nom.includes(filtre)) : PARCOURS

  const profil = fs.mkdtempSync(path.join(os.tmpdir(), 'jbe-parcours-'))
  const nav = spawn(CHROME, [
    '--headless', '--no-sandbox', '--disable-gpu', '--no-proxy-server',
    '--user-data-dir=' + profil, '--remote-debugging-port=' + PORT, 'about:blank',
  ], { stdio: 'ignore' })

  let echecs = 0
  let sansBase = 0
  try {
    await attendrePret()
    const joignable = await baseJoignable()
    console.log('')
    console.log('  PARCOURS JB EMERIC   ' + new Date().toISOString().slice(0, 16).replace('T', ' '))
    console.log('  ' + '-'.repeat(66))
    console.log(`  ${liste.length} parcours, ${BASE}`)
    if (!joignable) console.log('  Supabase injoignable depuis ce poste : les parcours qui en dependent')
    if (!joignable) console.log('  seront declares non concluants, pas en echec.')
    console.log('')

    // Une page masquee (theme.css section 5) ne se teste pas : son parcours
    // echouerait sans qu'aucun visiteur puisse rencontrer le defaut.
    const { MASQUEES } = require('./audit/perimetre')
    // Un onglet de la gestion retiré de la barre (sa balise script mise en
    // commentaire dans admin/gestion.html) compte comme une page masquée.
    const gestionHtml = require('fs').readFileSync(require('path').join(__dirname, '..', 'admin/gestion.html'), 'utf8').replace(/<!--[\s\S]*?-->/g, '')
    const ongletRetire = cle => !!cle && gestionHtml.indexOf('assets/js/gestion-' + cle + '.js') === -1
    let masques = 0
    for (const p of liste) {
      const fichier = p.page.split('?')[0]
      if (MASQUEES.includes(fichier) || (p.masqueAvec && MASQUEES.includes(p.masqueAvec)) || ongletRetire(p.onglet)) {
        masques++
        console.log(`  MASQUEE  ${p.nom}`)
        continue
      }
      if (p.besoinBase && !joignable) {
        sansBase++
        console.log(`  SANS BASE ${p.nom}`)
        continue
      }
      const r = await jouer(p)
      if (r.ok) { console.log(`  OK       ${p.nom}`); continue }
      if (p.tolere) { console.log(`  CONNU    ${p.nom}`); console.log(`             ${r.pourquoi}`); continue }
      echecs++
      console.log(`  ECHEC    ${p.nom}`)
      console.log(`             ${r.pourquoi}`)
      console.log(`             page ${p.page}, largeur ${p.largeur}`)
    }

    console.log('')
    console.log('  ' + '-'.repeat(66))
    console.log(echecs ? `  ${echecs} parcours cassé(s).` : '  Tous les parcours joues passent.')
    if (sansBase) console.log(`  ${sansBase} parcours non joue(s), faute d acces a Supabase. A rejouer sur un poste connecte.`)
    if (masques) console.log(`  ${masques} parcours non joue(s), leur page est masquee (audit/perimetre.js).`)
    console.log('')
    console.log('  L inscription est testee sans rien ecrire : fetch est remplace le temps')
    console.log('  du clic, la requete est capturee et la reponse simulee. Restent hors de')
    console.log('  portee : la connexion, et la sauvegarde d un texte par JB.')
    console.log('')
  } finally {
    nav.kill()
    try { fs.rmSync(profil, { recursive: true, force: true }) } catch (e) { /* tant pis */ }
  }
  process.exit(echecs ? 1 : 0)
}

principal().catch(e => { console.error('  ' + e.message); process.exit(2) })

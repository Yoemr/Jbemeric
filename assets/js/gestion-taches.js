// gestion-taches.js : l'onglet Tâches, ce que Yoan demande à JB.
//
// Fiche docs/chantiers/2026-12-04-taches-pour-jb.md. Yoan : « une liste de
// tâches à faire, il clique et l'IA la fait pour lui ». « Faire maintenant »
// ouvre ChatGPT en mode agent avec la tâche déjà écrite ; l'agent fait tout,
// rend la main à JB seulement pour un mot de passe, et remplit lui-même le
// compte rendu à la fin. La tâche passe alors en « Faite » ici, et Yoan reçoit
// un mail. Les liens sont fabriqués par la fonction tache (le compte rendu
// porte un sceau que seul le serveur sait calculer).

;(function () {
  var ETATS = {
    a_faire:  { titre: 'À faire',  couleur: '#ffcf00' },
    acceptee: { titre: 'Commencée', couleur: '#ffcf00' },
    reportee: { titre: 'Reportée', couleur: '#9aa3bf' },
    faite:    { titre: 'Faite',    couleur: '#3ecf8e' },
    bloquee:  { titre: 'Bloquée',  couleur: '#ff6b7a' },
    refusee:  { titre: 'Refusée',  couleur: '#6b7390' },
    annulee:  { titre: 'Annulée',  couleur: '#6b7390' },
  }
  var OUVERTES = ['a_faire', 'acceptee', 'reportee', 'bloquee']

  function pastille(s) {
    var e = ETATS[s] || { titre: s, couleur: '#9aa3bf' }
    return '<span style="display:inline-block;padding:3px 9px;border-radius:10px;font-size:12px;font-weight:600;color:#0d1530;background:' + e.couleur + '">' + JBE.ech(e.titre) + '</span>'
  }

  function appeler(corps) {
    return fetch('/.netlify/functions/tache', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (JBE.jeton() || '') },
      body: JSON.stringify(corps),
    }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.erreur || ('HTTP ' + r.status)); return j }) })
  }

  // L'onglet ChatGPT s'ouvre tout de suite, au clic : ouvert après la réponse
  // du serveur, le navigateur le bloquerait comme une fenêtre surgissante.
  function faire(id) {
    var fen = window.open('about:blank', '_blank')
    appeler({ action: 'lien', id: id }).then(function (r) {
      if (fen) fen.location.href = r.url
      else location.href = r.url
      JBE.requete('taches_jb?id=eq.' + id, { methode: 'PATCH', corps: { statut: 'acceptee' } }).then(JBE.rafraichir)
    }).catch(function (e) { if (fen) fen.close(); JBE.dire(e.message, 'err') })
  }

  function nouvelle() {
    JBE.formulaire({
      titre: 'Nouvelle tâche pour JB',
      sous: 'JB la reçoit par mail sur son Gmail, avec un bouton « Faire maintenant », et la retrouve ici. Écrivez les étapes comme pour quelqu\'un qui ne connaît pas le site : c\'est ChatGPT qui les suivra dans le navigateur.',
      champs: [
        { cle: 'titre', titre: 'Titre', obligatoire: true, aide: 'Court, par exemple « Cocher Transaction search dans PayPal ».' },
        { cle: 'pourquoi', titre: 'Pourquoi', aide: 'Une phrase pour JB.' },
        { cle: 'duree', titre: 'Durée', aide: 'Par exemple « 5 minutes ».' },
        { cle: 'consignes', titre: 'Les étapes', type: 'texte-long', lignes: 10, obligatoire: true,
          aide: 'Adresses à ouvrir, boutons à cliquer, ce qu\'il ne faut pas toucher, ce qu\'il faut noter dans le compte rendu. Jamais de mot de passe.' },
      ],
      valider: 'Créer et prévenir JB',
      surValider: function (v) {
        appeler(Object.assign({ action: 'creer' }, v)).then(function () {
          JBE.fermer(); JBE.dire('Tâche créée, JB est prévenu.', 'ok'); JBE.rafraichir()
        }).catch(function (e) { JBE.dire(e.message, 'err') })
      },
    })
  }

  JBE.onglet({
    cle:   'taches',
    titre: 'Tâches',
    table: 'taches_jb',
    tri:   'cree_le.desc',
    boutonNouveau: false,
    boutonsTete: [{ cle: 'nouvelle', titre: '+ Nouvelle tâche', classe: 'g-btn-or', faire: nouvelle }],

    nommer: function (l) { return 'la tâche « ' + l.titre + ' »' },
    vide: 'Aucune tâche pour l\'instant. Quand Yoan a besoin de vous, elle apparaît ici, avec un bouton pour que ChatGPT la fasse à votre place.',

    filtres: [
      { cle: 'statut', titre: 'État', valeur: function (l) { return l.statut }, nommer: function (v) { return (ETATS[v] || {}).titre || v },
        parDefaut: OUVERTES },
    ],

    colonnes: [
      { titre: 'État', rendu: function (l) { return pastille(l.statut) } },
      { titre: 'Tâche', rendu: function (l) {
          return '<strong>' + JBE.ech(l.titre) + '</strong>' +
            (l.pourquoi ? '<br>' + JBE.ech(l.pourquoi) : '') +
            (l.duree ? '<br><span style="opacity:.7">' + JBE.ech(l.duree) + '</span>' : '')
        } },
      { titre: 'Compte rendu', rendu: function (l) { return '<div style="white-space:pre-wrap;line-height:1.5;max-width:480px">' + JBE.ech(l.compte_rendu || '') + '</div>' } },
    ],

    actions: [
      { cle: 'faire', titre: 'Faire maintenant', classe: 'g-btn-or',
        quand: function (l) { return OUVERTES.indexOf(l.statut) !== -1 }, faire: function (def, id) { faire(id) } },
      { cle: 'annuler', titre: 'Annuler', quand: function (l) { return OUVERTES.indexOf(l.statut) !== -1 },
        faire: function (def, id) {
          JBE.requete('taches_jb?id=eq.' + id, { methode: 'PATCH', corps: { statut: 'annulee' } })
            .then(function () { JBE.dire('Tâche annulée.', 'ok'); JBE.rafraichir() })
            .catch(function (e) { JBE.dire(e.message, 'err') })
        } },
    ],
  })
})()

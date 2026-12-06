// gestion-messages.js : l'onglet Messages, ce que les visiteurs écrivent par
// le formulaire de contact (contact-envoyer).
//
// Fiche docs/chantiers/2026-12-04-messages.md. Chaque message se lit en
// entier dans la liste. « Lire et répondre » ouvre la conversation (le
// message, puis chaque réponse déjà partie), et une zone pour répondre. La
// réponse passe par la fonction message-repondre : elle la met en forme
// (formule d'appel, politesse, signature), la montre telle que le client la
// recevra, et ne l'envoie qu'après ce second clic. Le message passe alors en
// « Répondu » tout seul.

;(function () {
  var STATUTS = [
    { valeur: 'nouveau',  titre: 'Nouveau' },
    { valeur: 'lu',       titre: 'Lu' },
    { valeur: 'repondu',  titre: 'Répondu' },
    { valeur: 'archive',  titre: 'Archivé' },
  ]
  var NOM = {}; STATUTS.forEach(function (s) { NOM[s.valeur] = s.titre })
  var COULEUR = { nouveau: '#ffcf00', lu: '#9aa3bf', repondu: '#3ecf8e', archive: '#6b7390' }
  var SUJETS = { karting: 'Karting enfant', 'karting-adulte': 'Karting adulte', competition: 'Compétition karting', entreprise: 'Entreprise ou CE', colonie: 'Colonie', course: 'Course', autre: 'Autre' }

  function quand(iso) {
    if (!iso) return ''
    var d = new Date(iso)
    return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) + ' à ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
  }
  function pastille(s) {
    return '<span style="display:inline-block;padding:3px 9px;border-radius:10px;font-size:14px;font-weight:600;color:#0d1530;background:' +
      (COULEUR[s] || '#9aa3bf') + '">' + JBE.ech(NOM[s] || s) + '</span>'
  }
  function bloc(entete, texte, envoye) {
    return '<div style="margin:10px 0;padding:10px 12px;border-radius:8px;border-left:3px solid ' + (envoye ? '#3ecf8e' : '#ffcf00') +
      ';background:var(--g-carte2)"><div style="font-size:15px;opacity:.7;margin-bottom:4px">' + entete + '</div>' +
      '<div style="white-space:pre-wrap;line-height:1.5">' + JBE.ech(texte) + '</div></div>'
  }

  function appeler(corps) { return JBE.fonction('message-repondre', corps) }

  // La conversation, puis la zone de réponse.
  function ouvrir(def, id, brouillon) {
    appeler({ id: id, action: 'lire' }).then(function (c) {
      var m = c.message
      var fil = bloc('Reçu le ' + JBE.ech(quand(m.created_at)) + ', de ' + JBE.ech(m.prenom + ' ' + m.nom), m.message, false) +
        (c.echanges || []).map(function (e) {
          return bloc((e.sens === 'envoye' ? 'Réponse envoyée le ' : 'Reçu le ') + JBE.ech(quand(e.quand)) +
            (e.source === 'assistant' ? ' (par l\'assistant)' : e.source === 'outlook' ? ' (depuis Outlook)' : ''), e.texte, e.sens === 'envoye')
        }).join('')
      var contact = '<strong>' + JBE.ech(m.prenom + ' ' + m.nom) + '</strong> · ' + JBE.ech(SUJETS[m.sujet] || m.sujet || '') +
        '<br><a href="mailto:' + JBE.ech(m.email) + '">' + JBE.ech(m.email) + '</a>' +
        (m.telephone ? ' · <a href="tel:' + JBE.ech(m.telephone) + '">' + JBE.ech(m.telephone) + '</a>' : '')
      JBE.formulaire({
        titre: 'Message de ' + m.prenom + ' ' + m.nom,
        sous: contact + fil + '<p><a class="g-btn" target="_blank" rel="noopener" href="' + JBE.ech(JBE.assistant('Aidez-moi à répondre au message de ' + m.prenom + ' ' + m.nom + ' (message n° ' + m.id + ').')) + '">Préparer la réponse avec mon assistant ↗</a></p>',
        champs: [{ cle: 'reponse', titre: 'Votre réponse', type: 'texte-long', lignes: 7, obligatoire: true,
          aide: 'Écrivez simplement. « Bonjour », la formule de politesse et votre signature sont ajoutés tout seuls. Vous verrez le mail avant qu\'il parte.' }],
        valeurs: { reponse: brouillon || '' },
        valider: 'Voir avant d\'envoyer',
        surValider: function (v) { apercu(def, id, v.reponse) },
      })
      // Ouvert : le message n'est plus « nouveau ».
      if (m.statut === 'nouveau') JBE.requete('messages?id=eq.' + id, { methode: 'PATCH', corps: { statut: 'lu' } }).then(JBE.rafraichir)
    }).catch(function (e) { JBE.dire(e.message, 'err') })
  }

  function apercu(def, id, texte) {
    appeler({ id: id, action: 'apercu', texte: texte }).then(function (a) {
      JBE.formulaire({
        titre: 'Le mail tel qu\'il partira',
        sous: 'À : <strong>' + JBE.ech(a.a) + '</strong><br>Objet : ' + JBE.ech(a.objet) + bloc('Votre réponse, mise en forme', a.texte, true),
        champs: [],
        valider: 'Envoyer',
        surValider: function () { envoyer(def, id, texte) },
      })
      // « Annuler » ramène au texte, pour le reprendre.
      var annuler = document.querySelector('#g-modale [data-fermer].g-btn')
      if (annuler) { annuler.textContent = 'Reprendre le texte'; annuler.removeAttribute('data-fermer'); annuler.onclick = function () { ouvrir(def, id, texte) } }
    }).catch(function (e) { JBE.dire(e.message, 'err') })
  }

  function envoyer(def, id, texte) {
    appeler({ id: id, action: 'envoyer', texte: texte }).then(function (r) {
      JBE.fermer()
      JBE.dire('Réponse envoyée à ' + r.a + '.', 'ok')
      JBE.rafraichir()
    }).catch(function (e) { JBE.dire(e.message, 'err') })
  }

  function statut(id, s) {
    JBE.requete('messages?id=eq.' + id, { methode: 'PATCH', corps: { statut: s } })
      .then(function () { JBE.dire('Message ' + NOM[s].toLowerCase() + '.', 'ok'); JBE.rafraichir() })
      .catch(function (e) { JBE.dire(e.message, 'err') })
  }

  JBE.onglet({
    cle:   'messages',
    espace: 'clients',
    titre: 'Messages',
    table: 'messages',
    tri:   'created_at.desc',
    voir:  '/admin/legal/contact.html',
    boutonNouveau: false,

    nommer: function (l) { return 'le message de ' + l.prenom + ' ' + l.nom },
    // #messages/<id> (lien de l'assistant ChatGPT) : le message s'ouvre.
    cible: function (def, id) { ouvrir(def, id) },
    vide: 'Aucun message pour l\'instant. Ils arrivent ici dès qu\'un visiteur écrit par le formulaire de contact.',

    filtres: [
      { cle: 'statut', titre: 'Statut', valeur: function (l) { return l.statut }, nommer: function (v) { return NOM[v] || v },
        parDefaut: ['nouveau', 'lu', 'repondu'] },
    ],

    colonnes: [
      { titre: 'Statut', rendu: function (l) { return pastille(l.statut) } },
      { titre: 'Reçu', rendu: function (l) { return JBE.ech(quand(l.created_at)) } },
      { titre: 'De', rendu: function (l) {
          return '<strong>' + JBE.ech(l.prenom + ' ' + l.nom) + '</strong><br>' + JBE.ech(SUJETS[l.sujet] || l.sujet || '') +
            '<br><a class="g-lien" href="mailto:' + JBE.ech(l.email) + '">' + JBE.ech(l.email) + '</a>' +
            (l.telephone ? '<br><a class="g-lien" href="tel:' + JBE.ech(l.telephone) + '">' + JBE.ech(l.telephone) + '</a>' : '')
        } },
      { titre: 'Message', rendu: function (l) { return '<div style="white-space:pre-wrap;line-height:1.5;max-width:560px">' + JBE.ech(l.message || '') + '</div>' } },
    ],

    actions: [
      { cle: 'lire', titre: 'Lire et répondre', classe: 'g-btn-or', faire: function (def, id) { ouvrir(def, id) } },
      { cle: 'archiver', titre: 'Archiver', quand: function (l) { return l.statut !== 'archive' }, faire: function (def, id) { statut(id, 'archive') } },
      { cle: 'desarchiver', titre: 'Sortir des archives', quand: function (l) { return l.statut === 'archive' }, faire: function (def, id) { statut(id, 'lu') } },
    ],
  })
})()

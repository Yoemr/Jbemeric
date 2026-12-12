// gestion-forum.js : les onglets Forum et Réponses, la modération de JB.
//
// Décision de Yoan, 11 décembre 2026 : le forum du Paddock est ouvert à tout
// le monde, sans compte. Ce qu'un visiteur écrit paraît tout de suite ; JB
// retire ce qui ne va pas en décochant « Afficher sur le site ». Pour
// répondre lui-même, il écrit sur la page Paddock en étant connecté : son
// message porte alors l'étoile « Coach JB EMERIC » (fonction forum).

;(function () {
  var TAGS = [
    { valeur: 'meca', titre: 'Mécanique' }, { valeur: 'elec', titre: 'Électronique' },
    { valeur: 'chas', titre: 'Châssis' }, { valeur: 'data', titre: 'Data' },
    { valeur: 'regl', titre: 'Réglages' }, { valeur: 'coaching', titre: 'Coaching' },
  ]
  function debut(t, n) { t = String(t || ''); return JBE.ech(t.length > n ? t.slice(0, n) + '…' : t) }
  function quand(l) { return l.created_at ? new Date(l.created_at).toLocaleDateString('fr-FR') : '' }
  function visible(l) { return l.visible ? '<span class="g-oui">oui</span>' : '<span class="g-non">non</span>' }

  JBE.onglet({
    cle:   'forum',
    titre: 'Forum',
    table: 'forum_threads',
    voir:  '/paddock.html#forum',
    tri:   'created_at.desc',
    boutonNouveau: false,
    vide:  'Aucun sujet pour l\'instant.',
    nommer: function (l) { return l.title },
    colonnes: [
      { titre: 'Le', rendu: quand },
      { cle: 'author_name', titre: 'Qui' },
      { titre: 'Sujet', rendu: function (l) { return debut(l.title, 70) } },
      { cle: 'reply_count', titre: 'Réponses' },
      { titre: 'Visible', rendu: visible },
    ],
    champs: [
      { cle: 'title', titre: 'Titre', obligatoire: true },
      { cle: 'content', titre: 'Message', type: 'texte-long', lignes: 8 },
      { cle: 'tag', titre: 'Rubrique', type: 'choix', options: TAGS },
      { cle: 'pinned', titre: 'Épinglé en tête', type: 'bascule', defaut: false, oui: 'épinglé' },
      { cle: 'visible', titre: 'Afficher sur le site', type: 'bascule', defaut: true, oui: 'visible',
        aide: 'Décocher retire le sujet du site sans l\'effacer.' },
    ],
  })

  JBE.onglet({
    cle:   'forum-reponses',
    titre: 'Réponses',
    table: 'forum_replies',
    voir:  '/paddock.html#forum',
    tri:   'created_at.desc',
    boutonNouveau: false,
    vide:  'Aucune réponse pour l\'instant.',
    nommer: function (l) { return l.author_name },
    colonnes: [
      { titre: 'Le', rendu: quand },
      { cle: 'author_name', titre: 'Qui' },
      { titre: 'Réponse', rendu: function (l) { return debut(l.content, 90) } },
      { titre: 'Visible', rendu: visible },
    ],
    champs: [
      { cle: 'content', titre: 'Réponse', type: 'texte-long', lignes: 6, obligatoire: true },
      { cle: 'visible', titre: 'Afficher sur le site', type: 'bascule', defaut: true, oui: 'visible',
        aide: 'Décocher retire la réponse du site sans l\'effacer.' },
    ],
  })
})()

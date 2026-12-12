// gestion-bons.js : l'onglet Bons et avoirs, espace Clients.
//
// Fiche docs/chantiers/2026-12-09-bons-et-avoirs.md : un seul code en euros.
// Trois natures : bon acheté (sur le site ou payé à JB), bon offert par JB,
// avoir créé à la clôture d'un stage (Agenda). Un code se déduit du prix d'une
// réservation ; ce qui n'est pas employé reste sur le code (solde).
// « + Créer un code » : JB tape un montant et un nom, le site donne le code à
// recopier sur un bon papier, et l'envoie par mail s'il a l'adresse.
// « Imprimer le bon » (Yoan, 11 décembre 2026) : la carte à plier en PDF.

;(function () {
  var STATUTS = [
    { valeur: 'paye',             titre: 'À utiliser' },
    { valeur: 'utilise',          titre: 'Utilisé' },
    { valeur: 'attente_paiement', titre: 'Paiement non terminé' },
    { valeur: 'annule',           titre: 'Annulé' },
  ]
  var NOM = {}; STATUTS.forEach(function (s) { NOM[s.valeur] = s.titre })
  var NATURE = { achete: 'Bon payé', offert: 'Bon offert', avoir: 'Avoir' }
  function euros(n) { return n == null ? '' : (Math.round(Number(n) * 100) / 100) + ' €' }
  function jour(iso) { if (!iso) return ''; var d = new Date(iso + 'T12:00:00'); return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) }

  // Le bon à imprimer : le même PDF que celui joint aux mails (avoirs.js,
  // action « pdf »), ouvert par le navigateur pour être imprimé.
  function imprimer(code) {
    JBE.dire('Préparation du bon…')
    return JBE.fonction('avoirs', { action: 'pdf', code: code }).then(function (r) {
      var octets = atob(r.pdf), t = new Uint8Array(octets.length)
      for (var i = 0; i < octets.length; i++) t[i] = octets.charCodeAt(i)
      var url = URL.createObjectURL(new Blob([t], { type: 'application/pdf' }))
      var a = document.createElement('a')
      a.href = url; a.download = r.nom; document.body.appendChild(a); a.click(); a.remove()
      setTimeout(function () { URL.revokeObjectURL(url) }, 60000)
      JBE.dire('Le bon est téléchargé : ouvrez-le et imprimez-le.', 'ok')
    }).catch(function (e) { JBE.dire(e.message, 'err') })
  }

  function creer() {
    JBE.formulaire({
      titre: 'Créer un code',
      sous: 'Le site vous donne un code à recopier sur votre bon papier. Si vous donnez une adresse mail, la personne le reçoit aussi par mail.',
      champs: [
        { cle: 'montant', titre: 'Montant en euros', type: 'number', obligatoire: true },
        { cle: 'pour', titre: 'Pour qui (prénom et nom)', obligatoire: true },
        { cle: 'nature', titre: 'Ce bon est', type: 'choix', obligatoire: true, defaut: 'offert', options: [
          { valeur: 'offert', titre: 'Offert par moi (il ne donnera pas d\'avoir)' },
          { valeur: 'achete', titre: 'Payé par la personne (espèces, chèque, virement)' },
        ] },
        { cle: 'email', titre: 'Son adresse mail (facultatif)', type: 'email' },
        { cle: 'message', titre: 'Un mot sur le mail (facultatif)', type: 'texte-long', lignes: 2 },
      ],
      valider: 'Créer le code',
      surValider: function (v) {
        JBE.fonction('avoirs', { action: 'creer-code', montant: v.montant, pour: v.pour, nature: v.nature, email: v.email, message: v.message })
          .then(function (r) {
            JBE.fermer()
            JBE.formulaire({
              titre: 'Le code de ' + r.bon.acheteur_nom,
              sous: '<p class="g-code-grand">' + JBE.ech(r.bon.code) + '</p>' +
                '<p>' + JBE.ech(euros(r.bon.montant)) + ', ' + (r.bon.nature === 'offert' ? 'offert' : 'payé') + '. Imprimez le bon, ou recopiez le code sur un bon papier.</p>' +
                (r.mail ? '<p>Il est aussi parti par mail, avec le bon à imprimer.</p>' : '') +
                '<p><button type="button" class="g-btn g-btn-or" data-imprimer-bon="' + JBE.ech(r.bon.code) + '">Imprimer le bon</button></p>',
              champs: [],
              valider: 'C\'est noté',
              surValider: function () { JBE.fermer(); JBE.rafraichir() },
            })
          })
          .catch(function (e) { JBE.dire(e.message, 'err') })
      },
    })
  }

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-imprimer-bon]')
    if (b) imprimer(b.getAttribute('data-imprimer-bon'))
  })

  JBE.onglet({
    cle:   'bons',
    espace: 'clients',
    titre: 'Bons et avoirs',
    table: 'bons_cadeaux',
    tri:   'cree_le.desc',
    voir:  '/academie.html',
    boutonNouveau: false,
    boutonsTete: [{ cle: 'creer-code', titre: '+ Créer un code', classe: 'g-btn-or', faire: creer }],

    nommer: function (l) { return l.code },
    vide: 'Aucun bon ni avoir pour l\'instant. « Créer un code » en fait un.',

    colonnes: [
      { cle: 'code', titre: 'Code' },
      { titre: 'Nature', rendu: function (l) { return JBE.ech(NATURE[l.nature] || l.nature || '') + (l.libelle ? '<br><span class="g-fade">' + JBE.ech(l.libelle) + '</span>' : '') } },
      { titre: 'Pour', rendu: function (l) { return JBE.ech(l.beneficiaire || l.acheteur_nom || '') + (l.acheteur_email ? '<br><span class="g-fade">' + JBE.ech(l.acheteur_email) + '</span>' : '') } },
      { titre: 'Reste', rendu: function (l) { return JBE.ech(euros(l.solde)) + (Number(l.solde) !== Number(l.montant) ? '<br><span class="g-fade">sur ' + JBE.ech(euros(l.montant)) + '</span>' : '') } },
      { titre: 'Valable', rendu: function (l) { return l.valable_jusqu ? 'jusqu\'au ' + JBE.ech(jour(l.valable_jusqu)) : '<span class="g-fade">sans limite</span>' } },
      { titre: 'Statut', rendu: function (l) {
          var c = l.statut === 'paye' ? 'g-oui' : 'g-non'
          return '<span class="' + c + '">' + JBE.ech(NOM[l.statut] || l.statut) + '</span>'
        } },
    ],

    actions: [
      { cle: 'modifier', titre: 'Modifier', faire: function (def, id, l) { JBE.editer(def, l) } },
      { cle: 'imprimer', titre: 'Imprimer le bon', quand: function (l) { return l.nature !== 'avoir' && l.statut !== 'annule' && l.statut !== 'attente_paiement' },
        faire: function (def, id, l) { imprimer(l.code) } },
      { cle: 'supprimer', titre: 'Supprimer', classe: 'g-btn-rouge', faire: function (def, id, l) { JBE.supprimer(def, id, def.nommer(l)) } },
    ],

    champs: [
      { cle: 'statut', titre: 'Statut', type: 'choix', options: STATUTS },
      { cle: 'beneficiaire', titre: 'Pour qui' },
      { cle: 'valable_jusqu', titre: 'Valable jusqu\'au', type: 'date' },
      { cle: 'message', titre: 'Le mot accompagnant le bon', type: 'texte-long', lignes: 3 },
    ],
  })
})()

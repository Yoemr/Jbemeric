// gestion-tarifs.js : l'onglet Tarifs, le calcul du prix selon le nombre d'enfants.
//
// Fiche docs/chantiers/2026-12-04-reservation-avoirs.md. Yoan, 4 décembre
// 2026 : « un calcul qu'il peut lui-même ajuster, une suggestion automatique
// qu'il valide ». JB règle ses frais et sa marge ; l'onglet montre le barème
// que le calcul propose, à côté de son barème d'avant et du dernier validé ;
// « Valider ce barème » le range dans bareme_valide. Rien d'autre ne change
// sur le site tant que la réservation ne s'en sert pas (étape suivante).
// Le calcul est dans tarifs-calcul.js, le même que celui de l'assistant.

;(function () {
  var T = window.JBE_TARIFS

  function euros(n) { return n == null || n === '' ? '·' : JBE.ech(Math.round(Number(n)) + ' €') }

  function tableau(l) {
    var b = T.bareme(l)
    var cellule = 'padding:4px 10px;text-align:right;border-bottom:1px solid var(--g-bord)'
    var tete = 'padding:4px 10px;text-align:right;font-size:13px;opacity:.65;font-weight:500'
    return '<table style="border-collapse:collapse;font-size:16px">' +
      '<tr><th style="' + tete + ';text-align:left">Enfants</th><th style="' + tete + '">Proposé</th><th style="' + tete + '">Avant</th><th style="' + tete + '">Validé</th><th style="' + tete + '">Recette</th><th style="' + tete + '">Reste à JB</th></tr>' +
      b.map(function (x) {
        var avant = l.bareme_actuel ? T.prixDans(l.bareme_actuel, x.places) : null
        var valide = l.bareme_valide ? T.prixDans(l.bareme_valide, x.places) : null
        var change = valide != null && valide !== x.prix
        return '<tr><td style="' + cellule + ';text-align:left">' + x.places + '</td>' +
          '<td style="' + cellule + ';font-weight:600;color:var(--g-accent)">' + euros(x.prix) + '</td>' +
          '<td style="' + cellule + ';opacity:.7">' + euros(avant) + '</td>' +
          '<td style="' + cellule + (change ? ';color:var(--g-rouge-texte)' : '') + '">' + euros(valide) + '</td>' +
          '<td style="' + cellule + '">' + euros(x.recette) + '</td>' +
          '<td style="' + cellule + '">' + euros(x.reste) + '</td></tr>'
      }).join('') + '</table>'
  }

  function aJour(l) {
    if (!l.bareme_valide) return false
    return JSON.stringify(T.baremeObjet(l)) === JSON.stringify(l.bareme_valide)
  }

  function valider(def, id, l) {
    JBE.formulaire({
      titre: 'Valider ce barème',
      sous: 'Ce barème remplacera le précédent pour « ' + JBE.ech(l.formules ? l.formules.libelle : 'la formule') + ' ». ' +
        'Il servira au prix des réservations et au calcul des avoirs.<br><br>' + tableau(l),
      champs: [],
      valider: 'Je valide ce barème',
      surValider: function () {
        JBE.requete('tarifs_formules?id=eq.' + id, { methode: 'PATCH',
          corps: { bareme_valide: T.baremeObjet(l), valide_le: new Date().toISOString(), maj_le: new Date().toISOString() } })
          .then(function () { JBE.fermer(); JBE.dire('Barème validé.', 'ok'); JBE.rafraichir() })
          .catch(function (e) { JBE.dire(e.message, 'err') })
      },
    })
  }

  JBE.onglet({
    cle:   'tarifs',
    titre: 'Tarifs',
    table: 'tarifs_formules',
    select: '*,formules(libelle)',
    tri:   'formule_id.asc',
    boutonNouveau: false,

    nommer: function (l) { return 'les tarifs de « ' + (l.formules ? l.formules.libelle : l.formule_id) + ' »' },
    vide: 'Aucun calcul de tarif pour l\'instant.',

    colonnes: [
      { titre: 'Formule', rendu: function (l) {
          return '<strong>' + JBE.ech(l.formules ? l.formules.libelle : '') + '</strong>' +
            '<div style="margin-top:8px;line-height:1.7;font-size:15px;opacity:.85">' +
            'Frais fixes de la journée : ' + euros(l.frais_fixes) + '<br>' +
            'Frais par enfant : ' + euros(l.frais_par_place) + '<br>' +
            'Marge par journée : ' + euros(l.marge_journee) + '<br>' +
            'Marge par enfant : ' + euros(l.marge_par_place) + '<br>' +
            'Prix maximum pour un enfant seul : ' + euros(l.plafond) + '</div>'
        } },
      { titre: 'Barème', rendu: function (l) { return tableau(l) } },
      { titre: 'État', rendu: function (l) {
          if (aJour(l)) return '<span class="g-oui">Validé le ' + JBE.ech(new Date(l.valide_le).toLocaleDateString('fr-FR')) + '</span>'
          return '<span class="g-non">' + (l.bareme_valide ? 'Réglages changés, à valider' : 'Jamais validé') + '</span>'
        } },
    ],

    champs: [
      { cle: 'frais_fixes', titre: 'Frais fixes de la journée (€)', type: 'number', pas: '1', obligatoire: true,
        aide: 'Ce que coûte la journée quel que soit le nombre d\'enfants : circuit au forfait, déplacement, assurance, votre temps.' },
      { cle: 'frais_par_place', titre: 'Frais par enfant (€)', type: 'number', pas: '1', obligatoire: true,
        aide: 'Ce que coûte chaque enfant en plus : kart, essence, équipement.' },
      { cle: 'marge_journee', titre: 'Marge par journée (€)', type: 'number', pas: '1',
        aide: 'Ce que vous voulez gagner sur la journée, partagé entre les enfants.' },
      { cle: 'marge_par_place', titre: 'Marge par enfant (€)', type: 'number', pas: '1',
        aide: 'Ce que vous voulez gagner en plus pour chaque enfant.' },
      { cle: 'plafond', titre: 'Prix maximum pour un enfant seul (€)', type: 'number', pas: '1',
        aide: 'Le prix ne dépasse jamais ce montant. Laisser vide pour ne pas en mettre.' },
      { cle: 'places_max', titre: 'Nombre maximum d\'enfants', type: 'number', pas: '1', obligatoire: true },
    ],

    actions: [
      { cle: 'modifier', titre: 'Régler', faire: function (def, id, l) { JBE.editer(def, l) } },
      { cle: 'valider', titre: 'Valider ce barème', classe: 'g-btn-or', quand: function (l) { return !aJour(l) },
        faire: function (def, id, l) { valider(def, id, l) } },
    ],
  })
})()

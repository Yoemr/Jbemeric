// gestion-circuits.js : l'onglet Circuits.
//
// Règle de Yoan, 4 décembre 2026 : tout ce que l'assistant ChatGPT de JB sait
// faire, JB doit pouvoir le faire à la main dans le tableau de bord. L'assistant
// crée des circuits depuis le 3 décembre (le Rove manquait) : voici la même
// chose à la main.
//
// Pas de bouton « Supprimer » : des dates se rattachent à un circuit, et
// l'effacer les laisserait sans lieu.

;(function () {
  JBE.onglet({
    cle:   'circuits',
    titre: 'Circuits',
    table: 'circuits',
    tri:   'nom.asc',

    nommer: function (l) { return l.nom },
    vide: 'Aucun circuit. Le bouton « Nouveau » crée le premier.',

    colonnes: [
      { cle: 'nom', titre: 'Circuit' },
      { cle: 'region', titre: 'Région' },
      { cle: 'type', titre: 'Type' },
    ],

    champs: [
      { cle: 'nom', titre: 'Nom du circuit', obligatoire: true, aide: 'Tel que les clients le connaissent, par exemple « Circuit du Rove ».' },
      { cle: 'region', titre: 'Région', aide: 'Par exemple « Bouches-du-Rhône » ou « Var (83) ».' },
      { cle: 'type', titre: 'Type', aide: 'Par exemple « karting », « karting intérieur », « circuit ».' },
      { cle: 'pays', titre: 'Pays', defaut: 'France' },
      { cle: 'photo', titre: 'Photo', type: 'image',
        aide: 'Facultatif. Elle s\'affiche sur les dates de ce circuit qui n\'ont pas leur propre photo. Vide : le site en cherche une libre de droits chaque nuit.' },
    ],

    actions: [
      { cle: 'modifier', titre: 'Modifier', faire: function (def, id, l) { JBE.editer(def, l) } },
    ],
  })
})()

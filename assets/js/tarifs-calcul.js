// tarifs-calcul.js : le prix d'une place selon le nombre de places, et l'avoir.
//
// Fiche docs/chantiers/2026-12-04-reservation-avoirs.md, « Le calcul proposé ».
// Yoan, 4 décembre 2026 : un barème fixe ne couvre pas tous les cas ; il faut
// un calcul que JB règle lui-même, une proposition automatique qu'il valide.
//
//   prix par place pour n places
//     = (frais_fixes + marge_journee) / n + frais_par_place + marge_par_place,
//   arrondi à l'euro, jamais au-dessus du plafond, jamais plus cher pour n+1
//   places que pour n.
//
// Un seul calcul pour tout le site : le tableau de bord (proposition), la
// fonction assistant (ChatGPT de JB), plus tard la réservation et les avoirs.
// Utilisable dans le navigateur (window.JBE_TARIFS) et dans Node (require).
;(function (racine) {
  function nombre(v) { var n = Number(v); return isFinite(n) ? n : 0 }

  // Le prix d'une place quand la journée compte n places.
  function prixParPlace(r, n) {
    n = Math.max(1, Math.floor(nombre(n)))
    var brut = (nombre(r.frais_fixes) + nombre(r.marge_journee)) / n + nombre(r.frais_par_place) + nombre(r.marge_par_place)
    var p = Math.round(brut)
    if (r.plafond != null && r.plafond !== '' && p > nombre(r.plafond)) p = Math.round(nombre(r.plafond))
    return Math.max(0, p)
  }

  // Le barème de 1 à places_max, avec la recette de la journée et, si les
  // frais sont réels, ce qui reste à JB une fois les frais payés.
  function bareme(r) {
    var max = Math.max(1, Math.floor(nombre(r.places_max) || 6))
    var lignes = [], precedent = Infinity
    for (var n = 1; n <= max; n++) {
      var p = Math.min(prixParPlace(r, n), precedent)
      precedent = p
      var recette = p * n
      var frais = nombre(r.frais_fixes) + nombre(r.frais_par_place) * n
      lignes.push({ places: n, prix: p, recette: recette, frais: Math.round(frais), reste: Math.round(recette - frais) })
    }
    return lignes
  }

  // Sous forme { "1": 290, "2": 240, ... }, comme bareme_valide en base.
  function baremeObjet(r) {
    var o = {}
    bareme(r).forEach(function (l) { o[String(l.places)] = l.prix })
    return o
  }

  // Le prix d'une place dans un barème rangé ({ "1": 290, ... }) : au-delà du
  // dernier nombre connu, le dernier prix.
  function prixDans(b, n) {
    if (!b) return null
    var cles = Object.keys(b).map(Number).filter(isFinite).sort(function (a, c) { return a - c })
    if (!cles.length) return null
    var k = Math.min(Math.max(1, Math.floor(nombre(n))), cles[cles.length - 1])
    while (k > cles[0] && b[String(k)] == null) k--
    return nombre(b[String(k)])
  }

  // L'avoir d'une place : ce qui a été payé pour elle, moins le prix final de
  // la journée. Jamais négatif (on ne réclame rien après coup).
  function avoir(payeParPlace, prixFinal) {
    return Math.max(0, Math.round(nombre(payeParPlace) - nombre(prixFinal)))
  }

  var api = { prixParPlace: prixParPlace, bareme: bareme, baremeObjet: baremeObjet, prixDans: prixDans, avoir: avoir }
  if (typeof module !== 'undefined' && module.exports) module.exports = api
  else racine.JBE_TARIFS = api
})(typeof window !== 'undefined' ? window : this)

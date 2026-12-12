// gestion-reseaux.js : l'onglet « Réseaux » du tableau de bord.
//
// Fiche docs/chantiers/2026-12-12-paddock-reseaux.md. JB touche « Connecter »,
// se connecte lui-même sur Facebook ou TikTok, et revient ici : ses pages,
// son Instagram et son TikTok apparaissent alors dans le Paddock. Personne ne
// recopie un mot de passe ni une clé.

;(function () {
  var BOUTONS = [
    { reseau: 'meta', titre: 'Facebook et Instagram', texte: 'Vos deux pages Facebook, et le compte Instagram relié à l\'une d\'elles.' },
    { reseau: 'tiktok', titre: 'TikTok', texte: 'Vos dernières vidéos TikTok.' },
  ]

  function rendre(zone) {
    var dit = new URLSearchParams(location.search).get('reseaux')
    zone.innerHTML =
      '<h2 style="margin:0 0 8px">Vos réseaux dans le Paddock</h2>' +
      '<p class="g-fade" style="font-size:16px;max-width:60ch">Une fois connecté, le site affiche tout seul vos dernières publications. Vous n\'avez rien d\'autre à faire.</p>' +
      (dit ? '<p class="g-carte" style="font-size:16px">' + JBE.ech(dit) + '</p>' : '') +
      BOUTONS.map(function (b) {
        return '<div class="g-carte" style="margin-top:12px"><div class="g-carte-tete"><span class="g-carte-titre">' + JBE.ech(b.titre) + '</span></div>' +
          '<p class="g-fade" style="margin:6px 0 10px">' + JBE.ech(b.texte) + '</p>' +
          '<button class="g-btn g-btn-or" data-connecter="' + b.reseau + '">Connecter</button>' +
          '<p class="g-fade" data-dit="' + b.reseau + '" role="status"></p></div>'
      }).join('') +
      '<p class="g-fade" style="margin-top:16px">LinkedIn : un lien vers votre profil est affiché ; vos publications le seront quand la page entreprise sera prête.</p>'

    zone.querySelectorAll('[data-connecter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var r = btn.dataset.connecter, dire = zone.querySelector('[data-dit="' + r + '"]')
        btn.disabled = true; dire.textContent = 'Un instant…'
        fetch('/api/reseaux/connecter/' + r, { method: 'POST', headers: { Authorization: 'Bearer ' + (JBE.jeton() || '') } })
          .then(function (x) { return x.json() })
          .then(function (d) {
            if (d.url) { location.href = d.url; return }
            dire.textContent = d.erreur || 'Impossible pour l\'instant.'; btn.disabled = false
          })
          .catch(function () { dire.textContent = 'Pas de réponse du site, réessayez.'; btn.disabled = false })
      })
    })
  }

  JBE.onglet({ cle: 'reseaux', titre: 'Réseaux', rendre: rendre })
})()

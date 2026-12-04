// tache.js : la page admin/tache.html, où l'agent ChatGPT de JB rend compte
// d'une tâche. Le lien porte le numéro (t) et son sceau (j) ; la fonction
// tache vérifie le sceau, enregistre, et prévient Yoan.
;(function () {
  var q = new URLSearchParams(location.search)
  var t = q.get('t'), j = q.get('j')
  var titre = document.getElementById('tache-titre')
  var form = document.getElementById('tache-form')
  var msg = document.getElementById('tache-message')

  function dire(texte, ok) {
    msg.textContent = texte
    msg.style.display = 'block'
    msg.style.background = ok ? 'rgba(62,207,142,.12)' : 'rgba(220,53,69,.12)'
    msg.style.border = '1px solid ' + (ok ? 'rgba(62,207,142,.4)' : 'rgba(220,53,69,.35)')
    msg.style.color = ok ? '#3ecf8e' : '#ff6b7a'
  }

  fetch('/.netlify/functions/tache?t=' + encodeURIComponent(t || '') + '&j=' + encodeURIComponent(j || ''))
    .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.erreur || 'Erreur'); return d }) })
    .then(function (d) {
      titre.textContent = 'Tâche : ' + d.titre + ' (actuellement : ' + d.statut + ')'
      if (d.statut === 'faite') return dire('Cette tâche est déjà faite. Rien à remplir.', true)
      form.style.display = 'block'
    })
    .catch(function (e) { titre.textContent = ''; dire(e.message, false) })

  form.addEventListener('submit', function (ev) {
    ev.preventDefault()
    var statut = document.getElementById('statut-bloquee').checked ? 'bloquee' : 'faite'
    var bouton = document.getElementById('tache-envoyer')
    bouton.disabled = true
    fetch('/.netlify/functions/tache', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'rendre', id: t, j: j, statut: statut, compte_rendu: document.getElementById('compte-rendu').value }),
    })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.erreur || 'Erreur'); return d }) })
      .then(function () { form.style.display = 'none'; dire('Compte rendu envoyé. Yoan est prévenu. La tâche est ' + (statut === 'faite' ? 'faite' : 'bloquée') + '.', true) })
      .catch(function (e) { bouton.disabled = false; dire(e.message, false) })
  })
})()

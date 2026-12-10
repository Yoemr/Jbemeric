// compte.js : la page « Mon compte » des familles (compte.html).
//
// Fiche docs/chantiers/2026-12-10-espace-compte-client.md, maquette validée par
// Yoan le 10 décembre 2026. Quatre écrans :
//   connexion : l'adresse mail, puis « Regardez vos mails » ;
//   question  : à la première visite, « Voulez-vous recevoir les nouvelles dates ? » ;
//   compte    : prochains stages, avoirs et bons, stages passés, famille ;
//   erreur    : un lien déjà servi ou expiré renvoie à la connexion, avec un mot.
// La connexion se fait par un lien reçu par mail (?lien=<jeton>), échangé ici
// contre une session Supabase. Les données passent par la fonction compte.

import { sb } from '/assets/js/auth.js'

var FN = '/.netlify/functions/compte'
var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
var MOIS_COURT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
var zone = document.getElementById('cpt')
var etat = { session: null, d: null, ajout: false, edition: false, message: '', type: '' }

function e(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
function date(iso) { return new Date(String(iso).slice(0, 10) + 'T12:00:00') }
function enLettres(iso) { var d = date(iso); return JOURS[d.getDay()].replace(/^./, function (c) { return c.toUpperCase() }) + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()] }
function complet(iso) { var d = date(iso); return d.getDate() + ' ' + MOIS[d.getMonth()] + ' ' + d.getFullYear() }
function euros(n) { var x = Math.round(Number(n) * 100) / 100; return (x % 1 ? x.toFixed(2).replace('.', ',') : String(x)) + ' €' }
function bande(html, large) { return '<section class="cpt-band"><div class="' + (large ? 'cpt-wrap' : 'cpt-etroit cpt-carte') + '">' + html + '</div></section>' }
function message() { return '<div class="cpt-msg ' + (etat.type || '') + '" role="status">' + e(etat.message) + '</div>' }

function appel(corps) {
  var h = { 'Content-Type': 'application/json' }
  if (etat.session) h.Authorization = 'Bearer ' + etat.session.access_token
  return fetch(FN, { method: 'POST', headers: h, body: JSON.stringify(corps) })
    .then(function (r) { return r.json().catch(function () { return {} }).then(function (j) { if (!r.ok) { var x = new Error(j.erreur || 'Erreur ' + r.status); x.statut = r.status; throw x } return j }) })
}

// ── Les écrans ─────────────────────────────────────────────────────────────
function connexion(email) {
  zone.innerHTML = bande('<h1>Mon compte</h1>' +
    '<p class="cpt-sous">Retrouvez vos stages, vos avoirs et vos bons. Pas de mot de passe : on vous envoie un lien.</p>' +
    '<form id="cpt-f-lien" novalidate><label for="cpt-email">Votre adresse mail</label>' +
    '<input id="cpt-email" type="email" autocomplete="email" inputmode="email" value="' + e(email || '') + '" required>' +
    '<div class="cpt-barre"><button class="cpt-btn" type="submit">Recevoir mon lien de connexion</button></div></form>' + message() +
    '<p class="cpt-note">Utilisez l\'adresse de vos réservations : tout ce que vous avez déjà fait avec JB apparaîtra.</p>')
}

function envoye(email) {
  zone.innerHTML = bande('<h1>Regardez vos mails</h1>' +
    '<p class="cpt-sous">Un lien vient de partir à <b>' + e(email) + '</b>. Il marche une seule fois, pendant une heure, sur cet appareil ou sur un autre.</p>' +
    '<p class="cpt-note">Pas de mail après quelques minutes ? Regardez dans les indésirables, ou <a href="/compte.html" data-cpt-recommencer>recommencez</a>.</p>')
}

function question() {
  var c = etat.d.contact
  zone.innerHTML = bande('<div class="cpt-question"><h1>Bienvenue' + (c.prenom ? ' ' + e(c.prenom) : '') + '</h1>' +
    '<p class="cpt-sous">Une seule question avant d\'entrer.</p>' +
    '<h2>Voulez-vous recevoir les nouvelles dates de JB par mail ?</h2>' +
    '<p class="cpt-petit">Une à deux fois par mois au plus. Vous pourrez changer d\'avis à tout moment, ici ou par le lien en bas de chaque mail.</p>' +
    '<div class="cpt-choix"><button class="cpt-btn" data-cpt-mails="oui">Oui, volontiers</button><button class="cpt-btn sec" data-cpt-mails="non">Non merci</button></div>' + message() + '</div>')
}

function billet(s) {
  var d = date(s.date)
  return '<article class="cpt-billet"><div class="corps"><h3>' + e(enLettres(s.date)) + '</h3><dl>' +
    '<dt>Pilote</dt><dd>' + e(s.pilote) + '</dd>' +
    (s.lieu ? '<dt>Où</dt><dd>' + e(s.lieu) + '</dd>' : '') +
    '<dt>Formule</dt><dd>' + e(s.formule || '') + '</dd>' +
    (s.resume ? '<dt>À savoir</dt><dd>' + e(s.resume) + '</dd>' : '') + '</dl></div>' +
    '<div class="cpt-souche"><span class="j">' + d.getDate() + '</span><span class="m">' + e(MOIS_COURT[d.getMonth()]) + '</span></div></article>'
}

function codes(l) {
  if (!l.length) return '<p class="cpt-petit">Aucun avoir ni bon pour l\'instant. Quand un stage se remplit, la différence vous revient ici en avoir.</p>'
  var total = l.reduce(function (s, c) { return s + c.solde }, 0)
  return l.map(function (c) {
    var nom = c.libelle || (c.nature === 'avoir' ? 'Avoir' : 'Bon')
    return '<div class="cpt-ligne"><div><b>' + e(nom) + '</b><div class="cpt-petit">' + (c.nature === 'avoir' ? 'Avoir' : 'Bon') + ', ' +
      (c.valable_jusqu ? 'valable jusqu\'au ' + e(complet(c.valable_jusqu)) : 'sans limite de temps') + ' · code ' + e(c.code) + '</div>' +
      '<div class="cpt-jauge"><i style="width:' + Math.max(4, Math.round(c.solde / c.montant * 100)) + '%"></i></div>' +
      '<div class="cpt-petit">reste ' + euros(c.solde) + ' sur ' + euros(c.montant) + '</div></div><span class="cpt-mt">' + euros(c.solde) + '</span></div>'
  }).join('') + '<div class="cpt-total"><span>Déduit tout seul à votre prochaine réservation</span><span class="cpt-mt">' + euros(total) + '</span></div>'
}

function famille(c) {
  var enfants = c.enfants || []
  var coord = etat.edition
    ? '<form id="cpt-f-coord"><label for="cpt-prenom">Votre prénom</label><input id="cpt-prenom" value="' + e(c.prenom || '') + '" autocomplete="given-name">' +
      '<label for="cpt-nom">Votre nom</label><input id="cpt-nom" value="' + e(c.nom || '') + '" autocomplete="family-name">' +
      '<label for="cpt-tel">Téléphone</label><input id="cpt-tel" type="tel" value="' + e(c.telephone || '') + '" autocomplete="tel">' +
      '<div class="cpt-barre"><button class="cpt-btn" type="submit">Enregistrer</button><button class="cpt-btn sec" type="button" data-cpt-edition="0">Annuler</button></div></form>'
    : '<div class="cpt-ligne"><span>Nom</span><span class="cpt-petit">' + e([c.prenom, c.nom].filter(Boolean).join(' ') || 'à compléter') + '</span></div>' +
      '<div class="cpt-ligne"><span>Téléphone</span><span class="cpt-petit">' + e(c.telephone || 'à compléter') + '</span></div>' +
      '<div class="cpt-barre"><button class="cpt-btn sec" data-cpt-edition="1">Modifier mes coordonnées</button></div>'
  return '<div class="cpt-famille"><div><h2>Votre famille</h2>' +
    (enfants.length ? enfants.map(function (x, i) {
      return '<div class="cpt-ligne"><b>' + e(x.prenom) + '</b><span><span class="cpt-petit">' + (x.age ? e(x.age) + ' ans' : '') + '</span> <button class="cpt-retirer" data-cpt-retirer="' + i + '" aria-label="Retirer ' + e(x.prenom) + '">Retirer</button></span></div>'
    }).join('') : '<p class="cpt-petit">Ajoutez vos enfants : la réservation les proposera directement.</p>') +
    (etat.ajout
      ? '<form id="cpt-f-enfant" class="cpt-form-enfant"><div><label for="cpt-e-prenom">Prénom</label><input id="cpt-e-prenom" required></div>' +
        '<div><label for="cpt-e-age">Âge</label><input id="cpt-e-age" type="number" min="3" max="99" inputmode="numeric"></div>' +
        '<button class="cpt-btn" type="submit">Ajouter</button></form>'
      : '<div class="cpt-barre"><button class="cpt-btn sec" data-cpt-ajout>+ Ajouter un enfant</button></div>') +
    '</div><div class="cpt-col-coord"><h2>Vos coordonnées</h2>' + coord +
    '<div class="cpt-pref"><span>Les nouvelles dates par mail</span><span class="cpt-choix">' +
      '<button class="cpt-btn sec' + (c.mails === 'oui' ? ' on' : '') + '" data-cpt-pref="oui" aria-pressed="' + (c.mails === 'oui') + '">Oui</button>' +
      '<button class="cpt-btn sec' + (c.mails === 'non' ? ' on' : '') + '" data-cpt-pref="non" aria-pressed="' + (c.mails === 'non') + '">Non</button></span></div></div></div>'
}

function compte() {
  var d = etat.d, c = d.contact
  var admin = d.admin ? '<div class="cpt-admin"><span>Vous êtes connecté comme administrateur du site.</span><a class="cpt-btn" href="' + e((window.ROUTES && window.ROUTES.gestion) || '/admin/gestion.html') + '">Ouvrir le tableau de bord</a></div>' : ''
  zone.innerHTML = bande(admin +
    '<div class="cpt-tete"><div><h1>Bonjour' + (c.prenom ? ' ' + e(c.prenom) : '') + '</h1><p class="cpt-sous">' + e(d.email) + '</p></div>' +
    '<button class="cpt-sortir" data-cpt-sortir>Se déconnecter</button></div>' + message() +
    '<div class="cpt-grille"><div class="cpt-carte cpt-carte-stage"><h2>' + (d.prochains.length > 1 ? 'Vos prochains stages' : 'Votre prochain stage') + '</h2>' +
      (d.prochains.length ? d.prochains.map(billet).join('') : '<p class="cpt-petit">Aucun stage à venir pour l\'instant.</p>') +
      '<div class="cpt-pied"><a class="cpt-btn" href="/academie.html#dates">Réserver un stage</a></div></div>' +
      '<div class="cpt-carte"><h2>Vos avoirs et bons</h2>' + codes(d.codes) + '</div>' +
    '<div class="cpt-carte cpt-large">' + famille(c) + '</div>' +
    '<div class="cpt-carte cpt-large"><h2>Vos stages passés</h2>' +
      (d.passes.length ? d.passes.map(function (s) {
        return '<div class="cpt-ligne"><div><b>' + e(s.formule || 'Stage') + '</b><div class="cpt-petit">' + e(s.pilote) + (s.lieu ? ' · ' + e(s.lieu) : '') + '</div></div><span class="cpt-petit" style="white-space:nowrap">' + e(complet(s.date)) + '</span></div>'
      }).join('') : '<p class="cpt-petit">Vos stages apparaîtront ici une fois passés.</p>') + '</div></div>', true)
}

function afficher() { if (!etat.d) return; if (!etat.d.contact.mails) question(); else compte() }
function dire(texte, type) { etat.message = texte; etat.type = type || 'ok'; afficher() }
function charger() {
  return appel({ action: 'lire' }).then(function (d) { etat.d = d; afficher() })
    .catch(function (x) {
      if (x.statut === 401) { etat.session = null; etat.message = x.message; etat.type = 'err'; return connexion() }
      zone.innerHTML = bande('<h1>Mon compte</h1><div class="cpt-msg err">' + e(x.message) + '</div>')
    })
}
function modifier(corps, texte) {
  return appel(Object.assign({ action: 'modifier' }, corps)).then(function () {
    Object.assign(etat.d.contact, corps); etat.ajout = false; etat.edition = false; dire(texte)
  }).catch(function (x) { dire(x.message, 'err') })
}

// ── Les gestes ─────────────────────────────────────────────────────────────
zone.addEventListener('submit', function (ev) {
  ev.preventDefault()
  var f = ev.target
  if (f.id === 'cpt-f-lien') {
    var email = document.getElementById('cpt-email').value.trim()
    var b = f.querySelector('button'); b.disabled = true; b.textContent = 'Envoi…'
    return appel({ action: 'lien', email: email }).then(function () { envoye(email) })
      .catch(function (x) { etat.message = x.message; etat.type = 'err'; connexion(email) })
  }
  if (f.id === 'cpt-f-enfant') {
    var p = document.getElementById('cpt-e-prenom').value.trim(), a = parseInt(document.getElementById('cpt-e-age').value, 10) || null
    if (!p) return
    var l = (etat.d.contact.enfants || []).concat([{ prenom: p, age: a }])
    return modifier({ enfants: l }, p + ' est ajouté.')
  }
  if (f.id === 'cpt-f-coord') {
    return modifier({ prenom: document.getElementById('cpt-prenom').value.trim(), nom: document.getElementById('cpt-nom').value.trim(), telephone: document.getElementById('cpt-tel').value.trim() }, 'Vos coordonnées sont enregistrées.')
  }
})

zone.addEventListener('click', function (ev) {
  var t = ev.target.closest && ev.target.closest('button, a[data-cpt-recommencer]')
  if (!t) return
  var d = t.dataset
  if ('cptRecommencer' in d) { ev.preventDefault(); etat.message = ''; return connexion() }
  if (d.cptMails) return modifier({ mails: d.cptMails }, d.cptMails === 'oui' ? 'C\'est noté : vous recevrez les nouvelles dates.' : 'C\'est noté : pas de mail d\'information.')
  if (d.cptPref) return modifier({ mails: d.cptPref }, d.cptPref === 'oui' ? 'C\'est noté : vous recevrez les nouvelles dates.' : 'C\'est noté : plus aucun mail d\'information.')
  if ('cptAjout' in d) { etat.ajout = true; etat.message = ''; afficher(); var i = document.getElementById('cpt-e-prenom'); if (i) i.focus(); return }
  if (d.cptRetirer != null) {
    var l = (etat.d.contact.enfants || []).slice(), x = l.splice(Number(d.cptRetirer), 1)[0]
    return modifier({ enfants: l }, (x ? x.prenom : 'L\'enfant') + ' est retiré.')
  }
  if (d.cptEdition) { etat.edition = d.cptEdition === '1'; etat.message = ''; return afficher() }
  if ('cptSortir' in d) return sb.auth.signOut().then(function () { location.href = '/compte.html' })
})

// ── Au chargement ──────────────────────────────────────────────────────────
// Le lien du mail porte ?lien=<jeton> : on l'échange contre une session, puis
// on l'efface de l'adresse (il ne sert qu'une fois). Dans l'adresse plutôt
// qu'après un #, parce que Brevo fait passer chaque lien par son serveur de
// suivi des clics.
async function demarrer() {
  var m = /[?&]lien=([^&#]+)/.exec(location.search)
  if (m) {
    history.replaceState(null, '', location.pathname)
    var r = await sb.auth.verifyOtp({ token_hash: decodeURIComponent(m[1]), type: 'magiclink' })
    if (r.error) { etat.message = 'Ce lien a déjà servi ou a expiré. Demandez-en un nouveau : il arrive en une minute.'; etat.type = 'err'; return connexion() }
  }
  var s = await sb.auth.getSession()
  etat.session = s && s.data ? s.data.session : null
  if (!etat.session) return connexion()
  return charger()
}
demarrer().catch(function () { connexion() })

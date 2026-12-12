// gestion-agenda.js : l'Agenda en calendrier, premier onglet de l'espace Agenda.
//
// Fiche docs/chantiers/2026-12-05-tableau-de-bord-application.md, et la
// maquette validée par Yoan le 5 décembre 2026 (« fais la maquette », puis
// « continue de t'autocritiquer, pars du principe que mon père a 65 ans ») :
//   - le mois en grand ; un jour doré porte son stage (« 4 enfants, Brignoles ») ;
//   - toucher un jour doré ouvre le stage : chiffres en grand, jauge, les
//     enfants inscrits, et de gros boutons d'action sur place ;
//   - toucher un jour libre propose les modèles : un geste, le stage existe ;
//   - toute action se défait : « Annuler » reste six secondes ;
//   - sur téléphone, le mois en petit puis la liste du mois en grosses lignes ;
//     un stage s'ouvre en plein écran avec « Retour au mois ».
// La liste détaillée (recherche, filtres, formulaire complet) reste l'onglet
// « Liste » (gestion-dates-karting.js).

;(function () {
  var V = JBE_VOCABULAIRE
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
  var ETAT = { payee: ['payé', 'ok'], confirmee: ['confirmé', 'ok'], attente_paiement: ['paiement en cours', 'att'], annulee: ['annulé', 'non'] }
  function e(v) { return JBE.ech(v) }
  function pad(n) { return String(n).padStart(2, '0') }
  function cle(a, m, j) { return a + '-' + pad(m + 1) + '-' + pad(j) }
  function local(d) { return cle(d.getFullYear(), d.getMonth(), d.getDate()) }
  function lettres(iso) { var d = new Date(iso + 'T12:00:00'); return JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()] }
  function court(iso) { var d = new Date(iso + 'T12:00:00'); return JOURS[d.getDay()].replace(/^./, function (c) { return c.toUpperCase() }) + ' ' + d.getDate() }
  function heure(h) { var m = /^(\d{1,2}):(\d{2})/.exec(String(h || '')); return m ? Number(m[1]) + ' h' + (m[2] !== '00' ? ' ' + m[2] : '') : '' }
  function enfants(n) { return n + ' enfant' + (n > 1 ? 's' : '') }
  function lieu(ev) { var c = V.PAR_CIRCUIT[ev.circuit_id]; return c ? c.nom.replace(/^Circuit (de |du |d')?/, '') : 'circuit non précisé' }
  function plein(ev) { return ev.status === 'Full' || (ev.nb_places && (ev.nb_inscrits || 0) >= ev.nb_places) }

  var etat = { a: null, m: null, choisi: null, sous: null, prix: 0, texte: '', mail: null, bilan: null }
  var dates = {}, modeles = [], inscrits = [], zone = null

  // ── Annuler ─────────────────────────────────────────────────────────────
  var defaire = null, minuteur = null
  function bandeau(texte, annuler) {
    var b = document.getElementById('g-ag-annuler')
    if (!b) {
      b = document.createElement('div'); b.id = 'g-ag-annuler'; b.className = 'g-ag-bandeau'
      b.innerHTML = '<span></span><button type="button">Annuler</button>'
      document.body.appendChild(b)
      b.querySelector('button').addEventListener('click', function () {
        var f = defaire; defaire = null; b.hidden = true
        if (f) f().then(function () { bandeau('C\'est annulé, tout est comme avant.'); charger() }).catch(function (x) { JBE.dire(x.message, 'err') })
      })
    }
    b.querySelector('span').textContent = texte
    defaire = annuler || null
    b.querySelector('button').hidden = !annuler
    b.hidden = false
    clearTimeout(minuteur); minuteur = setTimeout(function () { b.hidden = true; defaire = null }, 6000)
  }
  // Une action : la faire, recharger, proposer de la défaire.
  function agir(texte, faire, annuler) {
    return faire().then(function (r) { bandeau(texte, function () { return annuler(r) }); return charger() })
      .catch(function (x) { JBE.dire('Refusé par la base : ' + x.message, 'err') })
  }
  function maj(id, corps) { return JBE.requete('events?id=eq.' + encodeURIComponent(id), { methode: 'PATCH', corps: corps }) }

  // ── Charger le mois (avec une semaine de marge) ──────────────────────────
  function charger() {
    var debut = local(new Date(etat.a, etat.m, 1)), fin = local(new Date(etat.a, etat.m + 1, 0))
    return Promise.all([
      JBE.requete('events?formule_id=not.is.null&date_event=gte.' + debut + '&date_event=lte.' + fin +
        '&select=id,date_event,type,prix,nb_places,nb_inscrits,status,visible_site,circuit_id,formule_id,photo,resume,description,cloture_le,cloture_nb,heure_rdv&order=date_event.asc'),
      JBE.requete('modeles_dates?select=*&actif=eq.true&order=ordre.asc'),
      V.pret,
    ]).then(function (r) {
      dates = {}
      r[0].forEach(function (ev) { if (!dates[ev.date_event]) dates[ev.date_event] = ev })
      modeles = r[1]
      // Les inscrits du jour choisi.
      var ev = etat.choisi && dates[etat.choisi]
      if (!ev) { inscrits = []; return dessiner() }
      return JBE.requete('inscriptions?event_id=eq.' + ev.id + '&select=prenom,nom,age,statut,montant&order=created_at.asc')
        .then(function (l) { inscrits = l }, function () { inscrits = [] }).then(dessiner)
    })
  }

  // ── Dessiner ─────────────────────────────────────────────────────────────
  function ligneStage(iso) {
    var ev = dates[iso]
    return '<button class="g-ag-ligne" data-ag-jour="' + iso + '"><span><b>' + e(court(iso)) + ', ' + e(lieu(ev)) + '</b><small>' +
      e(enfants(ev.nb_inscrits || 0)) + (ev.nb_places ? ' sur ' + ev.nb_places : '') + (ev.visible_site ? '' : ', retiré du site') + (plein(ev) ? ', complet' : '') +
      '</small></span><span class="g-ag-fleche">›</span></button>'
  }

  function calendrier() {
    var auj = local(new Date())
    var decal = (new Date(etat.a, etat.m, 1).getDay() + 6) % 7, nb = new Date(etat.a, etat.m + 1, 0).getDate()
    var h = ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'].map(function (j) { return '<div class="g-ag-jsem">' + j + '</div>' }).join('')
    for (var i = 0; i < decal; i++) h += '<div class="g-ag-jour g-ag-vide"></div>'
    for (var j = 1; j <= nb; j++) {
      var iso = cle(etat.a, etat.m, j), ev = dates[iso]
      var stage = ev ? '<span class="g-ag-stage' + (!ev.visible_site ? ' g-ag-cache' : plein(ev) ? ' g-ag-plein' : '') + '">' +
        (ev.visible_site ? e(enfants(ev.nb_inscrits || 0)) : 'retiré') + '<br>' + e(lieu(ev)) + '</span>' : ''
      h += '<button class="g-ag-jour' + (iso < auj ? ' g-ag-passe' : '') + (iso === auj ? ' g-ag-auj' : '') + (iso === etat.choisi ? ' g-ag-choisi' : '') +
        '" data-ag-jour="' + iso + '" aria-label="' + e(lettres(iso)) + (ev ? ', stage à ' + e(lieu(ev)) + ', ' + e(enfants(ev.nb_inscrits || 0)) : '') + '">' +
        '<span class="g-ag-num">' + j + '</span>' + stage + '</button>'
    }
    var duMois = Object.keys(dates).sort()
    return '<div class="g-ag-cal">' + h + '</div>' +
      '<div class="g-ag-liste"><h3>Les stages de ' + MOIS[etat.m] + '</h3>' +
      (duMois.length ? duMois.map(ligneStage).join('') : '<p class="g-ag-calme">Aucun stage ce mois-ci. Touchez un jour pour en créer un.</p>') + '</div>'
  }

  function panneau() {
    var retour = '<button class="g-ag-retour" data-ag-retour>‹ Retour au mois</button>'
    if (!etat.choisi) return '<h2>Choisissez un jour</h2><p class="g-ag-lieu">Un jour doré a un stage : touchez-le pour le voir. Touchez un jour libre pour en créer un.</p>'
    var ev = dates[etat.choisi]
    if (!ev) {
      return retour + '<h2>' + e(lettres(etat.choisi)) + '</h2>' +
        (etat.choisi < local(new Date()) ? '<p class="g-ag-lieu">Ce jour est passé.</p>' :
        '<p class="g-ag-lieu">Pas de stage ce jour-là. Lequel voulez-vous créer ?</p>' +
        (modeles.length ? modeles.map(function (m) {
          var f = V.PAR_FORMULE[m.formule_id] || {}
          var prix = m.prix != null ? m.prix : f.prix_conseille, places = m.nb_places != null ? m.nb_places : f.places_defaut
          return '<button class="g-ag-modele" data-ag-creer="' + e(m.id) + '"><b>' + e(m.nom) + '</b><span>' + e(prix == null ? 'prix à fixer' : prix + ' € par enfant') + (places ? ', ' + e(places) + ' places' : '') + '</span></button>'
        }).join('') : '<p class="g-ag-calme">Aucun modèle. Créez-en un dans Réglages, Modèles de dates.</p>'))
    }
    var n = ev.nb_inscrits || 0
    if (etat.sous === 'prix') {
      return '<button class="g-ag-retour" data-ag-sous="">‹ Retour au stage</button><h2>Le prix</h2><p class="g-ag-lieu">' + e(lettres(etat.choisi)) + ', ' + e(lieu(ev)) + '</p>' +
        '<div class="g-ag-prix"><button data-ag-pas="-5" aria-label="5 euros de moins">−</button><b>' + e(etat.prix) + ' €</b><button data-ag-pas="5" aria-label="5 euros de plus">+</button></div>' +
        '<div class="g-ag-rassure">' + (n ? 'Les ' + e(enfants(n)) + ' déjà inscrits gardent le prix qu\'ils ont payé. Le nouveau prix vaut pour les prochains.' : 'Personne n\'est encore inscrit : le nouveau prix vaut pour tous.') + '</div>' +
        '<button class="g-ag-act g-ag-or g-ag-large" data-ag-garder-prix>Garder ' + e(etat.prix) + ' €</button>'
    }
    var payes = inscrits.filter(function (i) { return i.statut === 'payee' || i.statut === 'confirmee' })
    var retourStage = '<button class="g-ag-retour" data-ag-sous="">‹ Retour au stage</button>'
    if (etat.sous === 'ecrire') {
      return retourStage + '<h2>Écrire aux familles</h2><p class="g-ag-lieu">' + e(lettres(etat.choisi)) + ', ' + e(lieu(ev)) + '</p>' +
        '<label class="g-ag-etiquette" for="g-ag-texte">Votre message</label>' +
        '<textarea id="g-ag-texte" class="g-ag-texte" rows="7" placeholder="Par exemple : rendez-vous à 9 heures à l\'accueil du circuit. Prévoyez des vêtements chauds.">' + e(etat.texte) + '</textarea>' +
        '<p class="g-ag-calme">Inutile d\'écrire « Bonjour » ou de signer : le site le fait.</p>' +
        '<button class="g-ag-act g-ag-or g-ag-large" data-ag-voir-mail>Voir le mail avant de l\'envoyer</button>' +
        '<a class="g-ag-act g-ag-large g-ag-pont" target="_blank" rel="noopener" href="' + e(JBE.assistant('Écrivez un mail aux familles du stage du ' + lettres(etat.choisi) + ' (stage n° ' + ev.id + '). Proposez-moi un texte.')) + '">Le faire écrire par mon assistant ↗</a>'
    }
    if (etat.sous === 'mail' && etat.mail) {
      var ml = etat.mail
      return '<button class="g-ag-retour" data-ag-sous="ecrire">‹ Changer le texte</button><h2>Le mail, tel qu\'il partira</h2>' +
        '<div class="g-ag-mail"><p><small>À</small>' + e(ml.a) + '</p><p><small>Objet</small>' + e(ml.objet) + '</p><div class="g-ag-mail-texte">' + e(ml.texte).replace(/\n/g, '<br>') + '</div></div>' +
        '<div class="g-ag-rassure">Chaque famille le reçoit seule : personne ne voit l\'adresse des autres. Un mail envoyé ne se rattrape pas.</div>' +
        '<button class="g-ag-act g-ag-or g-ag-large" data-ag-envoyer-mail>Envoyer à ' + e(ml.a) + '</button>'
    }
    // La clôture (fiche 2026-12-09-bons-et-avoirs) : JB voit les avoirs avant
    // de confirmer ; rien n'est créé avant son geste, et rien ne se défait après.
    if (etat.sous === 'cloture' && etat.bilan) {
      var b = etat.bilan
      return retourStage + '<h2>Clôturer le stage</h2><p class="g-ag-lieu">' + e(lettres(etat.choisi)) + ', ' + e(lieu(ev)) + '</p>' +
        (b.raison ? '<div class="g-ag-rassure">' + e(b.raison) + '</div>' :
          '<div class="g-ag-chiffres"><div><b>' + e(b.n) + '</b><span>enfants</span></div><div><b>' + e(b.prix_final) + ' €</b><span>par enfant au barème</span></div><div><b>' + e(b.total) + ' €</b><span>d\'avoirs</span></div></div>' +
          b.lignes.map(function (l) {
            return '<div class="g-ag-inscrit"><div><b>' + e(l.nom) + '</b><small>a payé ' + e(l.paye) + ' €' + (l.avoir > 0 && l.sans_adresse ? ', pas d\'adresse mail : vous lui donnerez le code' : '') + '</small></div>' +
              '<span class="g-ag-etat g-ag-' + (l.avoir > 0 ? 'ok' : 'att') + '">' + (l.avoir > 0 ? 'avoir ' + e(l.avoir) + ' €' : 'pas d\'avoir') + '</span></div>'
          }).join('') +
          (b.alerte ? '<div class="g-ag-rassure">' + e(b.alerte) + '</div>' : '') +
          '<div class="g-ag-rassure">Vérifiez que tous les enfants sont venus et ont réglé. Chaque famille reçoit son avoir par mail, valable un an. Une clôture ne se défait pas.</div>' +
          '<button class="g-ag-act g-ag-or g-ag-large" data-ag-cloturer>Clôturer et envoyer les avoirs</button>')
    }
    var passe = etat.choisi <= local(new Date())
    var encaisse = payes.reduce(function (s, i) { return s + Number(i.montant || 0) }, 0)
    return retour + '<h2>' + e(lettres(etat.choisi)) + '</h2>' +
      '<p class="g-ag-lieu">' + e(ev.type || '') + ', ' + e(lieu(ev)) + (ev.heure_rdv ? ', rendez-vous à ' + e(heure(ev.heure_rdv)) : '') + (ev.visible_site ? '' : ' · <b class="g-ag-rouge">retiré du site</b>') + (plein(ev) ? ' · <b class="g-ag-vert">complet</b>' : '') + '</p>' +
      '<div class="g-ag-chiffres"><div><b>' + n + (ev.nb_places ? ' / ' + e(ev.nb_places) : '') + '</b><span>enfants</span></div>' +
      '<div><b>' + (ev.prix == null ? '·' : e(Math.round(ev.prix)) + ' €') + '</b><span>par enfant</span></div>' +
      '<div><b>' + e(Math.round(encaisse)) + ' €</b><span>déjà payés</span></div></div>' +
      (ev.nb_places ? '<div class="g-ag-jauge" role="img" aria-label="' + n + ' places prises sur ' + e(ev.nb_places) + '"><i style="width:' + Math.min(100, n / ev.nb_places * 100) + '%"></i></div>' : '') +
      '<div class="g-ag-actions">' +
        '<button class="g-ag-act g-ag-or" data-ag-act="dupliquer">Le même, une semaine après</button>' +
        '<button class="g-ag-act" data-ag-act="prix">Changer le prix</button>' +
        '<button class="g-ag-act" data-ag-act="complet">' + (plein(ev) ? 'Rouvrir, une place de plus' : 'Fermer les inscriptions') + '</button>' +
        '<button class="g-ag-act" data-ag-act="site">' + (ev.visible_site ? 'Retirer du site' : 'Remettre sur le site') + '</button>' +
        (payes.length ? '<button class="g-ag-act g-ag-large" data-ag-act="ecrire">Écrire aux familles</button>' : '') +
        (passe && payes.length && !ev.cloture_le ? '<button class="g-ag-act g-ag-or g-ag-large" data-ag-act="cloture">Clôturer le stage et faire les avoirs</button>' : '') +
        (ev.cloture_le ? '<p class="g-ag-calme g-ag-large">Stage clôturé avec ' + e(enfants(ev.cloture_nb || 0)) + ' : les avoirs sont partis. Ils sont dans Clients, Bons et avoirs.</p>' : '') +
        '<button class="g-ag-act g-ag-large" data-ag-act="tout">Tout modifier (photo, texte, circuit…)</button>' +
      '</div><h3>Les enfants</h3>' +
      (inscrits.length ? inscrits.map(function (i) {
        var s = ETAT[i.statut] || [i.statut || '', '']
        return '<div class="g-ag-inscrit"><div><b>' + e(i.prenom + ' ' + i.nom) + '</b>' + (i.age ? '<small>' + e(i.age) + ' ans</small>' : '') + '</div><span class="g-ag-etat g-ag-' + s[1] + '">' + e(s[0]) + '</span></div>'
      }).join('') : '<p class="g-ag-calme">Personne pour l\'instant.</p>')
  }

  function dessiner() {
    if (!zone || !document.body.contains(zone)) return
    zone.innerHTML =
      '<div class="g-ag" id="g-ag">' +
        '<div class="g-ag-haut"><h2 class="g-ag-titre">Agenda</h2>' +
          '<div class="g-ag-mois"><button data-ag-mois="-1" aria-label="Mois précédent">‹</button><span>' + MOIS[etat.m] + ' ' + etat.a + '</span><button data-ag-mois="1" aria-label="Mois suivant">›</button></div></div>' +
        '<div class="g-ag-corps"><div class="g-ag-gauche">' + calendrier() + '</div><section class="g-ag-panneau">' + panneau() + '</section></div>' +
      '</div>'
    document.getElementById('g-ag').classList.toggle('g-ag-ecran-jour', !!etat.choisi)
  }

  // ── Les gestes ───────────────────────────────────────────────────────────
  function nouvelleDepuis(m, jour) {
    var f = V.PAR_FORMULE[m.formule_id] || {}
    return { date_event: jour, formule_id: m.formule_id, circuit_id: m.circuit_id, type: f.libelle || m.nom,
      prix: m.prix != null ? m.prix : f.prix_conseille, nb_places: m.nb_places != null ? m.nb_places : f.places_defaut,
      status: m.status || 'Open', visible_site: m.visible_site !== false, photo: m.photo || null, resume: m.resume || null, description: m.description || null }
  }
  function creer(corps, texte) {
    return agir(texte, function () { return JBE.requete('events', { methode: 'POST', corps: corps, retour: true }) },
      function (r) { return JBE.requete('events?id=eq.' + encodeURIComponent(r[0].id) + '&nb_inscrits=eq.0', { methode: 'DELETE' }) })
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target.closest && ev.target.closest('button')
    if (!t || !t.closest('#g-ag')) return
    var d = t.dataset
    if (d.agMois) { etat.m += Number(d.agMois); if (etat.m < 0) { etat.m = 11; etat.a-- } if (etat.m > 11) { etat.m = 0; etat.a++ } etat.choisi = null; etat.sous = null; return charger() }
    if (d.agJour) { if (d.agJour !== etat.choisi) etat.texte = ''; etat.choisi = d.agJour; etat.sous = null; window.scrollTo(0, 0); return charger() }
    if ('agRetour' in d) { etat.choisi = null; etat.sous = null; return dessiner() }
    if ('agSous' in d) {
      var zt = document.getElementById('g-ag-texte'); if (zt) etat.texte = zt.value
      etat.sous = d.agSous || null; return dessiner()
    }
    if (d.agCreer) {
      var m = modeles.filter(function (x) { return String(x.id) === d.agCreer })[0]
      return creer(nouvelleDepuis(m, etat.choisi), 'Stage créé : ' + lettres(etat.choisi) + '.')
    }
    var evt = dates[etat.choisi]; if (!evt) return
    if (d.agPas) { etat.prix = Math.max(0, etat.prix + Number(d.agPas)); return dessiner() }
    if ('agGarderPrix' in d) {
      var avant = evt.prix, apres = etat.prix; etat.sous = null
      return agir('Prix changé : ' + apres + ' € par enfant.', function () { return maj(evt.id, { prix: apres }) }, function () { return maj(evt.id, { prix: avant }) })
    }
    var a = d.agAct
    if (a === 'prix') { etat.prix = Math.round(evt.prix || 0); etat.sous = 'prix'; return dessiner() }
    if (a === 'tout') return JBE.editer(JBE.definition('dates-karting'), evt)
    if (a === 'ecrire') { etat.sous = 'ecrire'; return dessiner() }
    if (a === 'cloture') {
      t.disabled = true
      return JBE.fonction('avoirs', { action: 'bilan', stage: evt.id })
        .then(function (r) { etat.bilan = r; etat.sous = 'cloture'; dessiner() })
        .catch(function (x) { t.disabled = false; JBE.dire(x.message, 'err') })
    }
    if ('agCloturer' in d) {
      t.disabled = true; t.textContent = 'Clôture en cours…'
      return JBE.fonction('avoirs', { action: 'cloturer', stage: evt.id })
        .then(function (r) {
          etat.sous = null; etat.bilan = null
          bandeau('Stage clôturé : ' + r.crees.length + ' avoir' + (r.crees.length > 1 ? 's' : '') + ' créé' + (r.crees.length > 1 ? 's' : '') + '.' +
            (r.sans_mail.length ? ' Sans adresse mail, à donner vous-même : ' + r.sans_mail.join(', ') + '.' : ''))
          return charger()
        })
        .catch(function (x) { t.disabled = false; t.textContent = 'Réessayer'; JBE.dire(x.message, 'err') })
    }
    if ('agVoirMail' in d) {
      etat.texte = (document.getElementById('g-ag-texte') || {}).value || ''
      t.disabled = true
      return JBE.fonction('message-repondre', { stage: evt.id, action: 'familles-apercu', texte: etat.texte })
        .then(function (r) { etat.mail = r; etat.sous = 'mail'; dessiner() })
        .catch(function (x) { t.disabled = false; JBE.dire(x.message, 'err') })
    }
    if ('agEnvoyerMail' in d) {
      t.disabled = true; t.textContent = 'Envoi en cours…'
      return JBE.fonction('message-repondre', { stage: evt.id, action: 'familles-envoyer', texte: etat.texte })
        .then(function (r) {
          etat.sous = null; etat.mail = null; etat.texte = ''
          bandeau(r.essai ? 'Site d\'essai : le mail est parti à l\'adresse d\'essai seulement.' :
            'Mail parti à ' + r.envoyes + ' famille' + (r.envoyes > 1 ? 's' : '') + '.' + (r.rates && r.rates.length ? ' Pas parti à : ' + r.rates.join(', ') + '.' : ''))
          dessiner()
        })
        .catch(function (x) { t.disabled = false; t.textContent = 'Réessayer l\'envoi'; JBE.dire(x.message, 'err') })
    }
    if (a === 'site') {
      var v = evt.visible_site
      return agir(v ? 'Le stage n\'apparaît plus sur le site.' : 'Le stage est de nouveau sur le site.',
        function () { return maj(evt.id, { visible_site: !v }) }, function () { return maj(evt.id, { visible_site: v }) })
    }
    if (a === 'complet') {
      var avantC = { status: evt.status, nb_places: evt.nb_places }
      var apresC = plein(evt) ? { status: 'Open', nb_places: (evt.nb_places || 0) + 1 } : { status: 'Full' }
      return agir(plein(evt) ? 'Une place de plus : ' + apresC.nb_places + ' en tout.' : 'Inscriptions fermées : le stage est complet sur le site.',
        function () { return maj(evt.id, apresC) }, function () { return maj(evt.id, avantC) })
    }
    if (a === 'dupliquer') {
      var x = new Date(etat.choisi + 'T12:00:00'); x.setDate(x.getDate() + 7)
      var jour = local(x)
      return JBE.requete('events?formule_id=not.is.null&date_event=eq.' + jour + '&select=id').then(function (deja) {
        if (deja.length) return bandeau('Il y a déjà un stage le ' + lettres(jour) + '.')
        var copie = {}
        ;['formule_id', 'circuit_id', 'type', 'prix', 'nb_places', 'visible_site', 'photo', 'resume', 'description', 'heure_rdv'].forEach(function (k) { copie[k] = evt[k] })
        copie.date_event = jour; copie.status = 'Open'
        return creer(copie, 'Stage créé : ' + lettres(jour) + ', ' + lieu(evt) + '.')
      })
    }
  })

  JBE.onglet({
    cle: 'calendrier', titre: 'Calendrier', espace: 'agenda',
    rendre: function (z, detail) {
      zone = z
      if (etat.a == null) { var t = new Date(); etat.a = t.getFullYear(); etat.m = t.getMonth() }
      // Une adresse précise (#calendrier/2026-12-19) ouvre ce jour-là.
      if (/^\d{4}-\d{2}-\d{2}$/.test(detail || '')) {
        etat.a = Number(detail.slice(0, 4)); etat.m = Number(detail.slice(5, 7)) - 1; etat.choisi = detail; etat.sous = null
      }
      return charger()
    },
  })
})()

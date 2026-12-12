// gestion.js : la coquille à onglets, et rien d'autre.
//
// ── Ce que Yoan a demandé, 9 août 2026 ──────────────────────────────────────
// « Cette page sera un peu comme un logiciel au bout du compte. À la limite tu
// peux faire juste une fenêtre avec plein d'onglets. Et pour l'instant on crée
// un onglet pour chaque truc qu'on manage, pour chaque fonction. Et on verra
// plus tard comment designer ça. Plus tard on aura uniquement à bouger les
// onglets comme on veut. »
//
// ── La règle qui rend ça possible ───────────────────────────────────────────
// Cette coquille ne connaît aucun onglet. Elle sait ouvrir, fermer, retenir
// lequel était ouvert, et c'est tout. Un onglet s'enregistre lui-même :
//
//     JBE.onglet({ cle:'faq', titre:'FAQ', table:'faq', ... })
//
// Ajouter une fonction se fait donc en ajoutant un fichier, sans toucher à
// celui-ci. Les déplacer se fait en changeant l'ordre des balises script.
//
// ── Le petit outillage partagé ──────────────────────────────────────────────
// Chaque onglet gère une table : lister, créer, modifier, supprimer. Écrire
// ça une fois par onglet donnerait quatre versions du même code qui
// divergeraient. Un onglet déclare donc ses colonnes et ses champs, et cette
// coquille fabrique le tableau et le formulaire.

window.JBE = (function () {
  var SB_URL = 'https://fyaybxamuabawerqzuud.supabase.co/rest/v1/'
  var SB_KEY = 'sb_publishable_9XPoYkZmVACEtI6UfPRhYg_3RAfWXFD'

  var onglets = []
  var jeton = null          // le jeton de la session, pour écrire

  // ── Échappement ───────────────────────────────────────────────────────────
  // Une valeur venue de la base ne devient jamais du code. C'est la faute qui
  // a tué les boutons du dashboard le 8 août : un UUID collé dans un onclick.
  function ech(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
  }

  // ── Parler à Supabase ─────────────────────────────────────────────────────
  function requete(chemin, options) {
    options = options || {}
    var entetes = {
      apikey: SB_KEY,
      Authorization: 'Bearer ' + (jeton || SB_KEY),
      'Content-Type': 'application/json',
    }
    if (options.retour) entetes.Prefer = 'return=representation'
    return fetch(SB_URL + chemin, {
      method: options.methode || 'GET',
      headers: entetes,
      body: options.corps ? JSON.stringify(options.corps) : undefined,
    }).then(function (r) {
      if (!r.ok) return r.text().then(function (t) { throw new Error(t || ('HTTP ' + r.status)) })
      // Une création répond 201 sans corps : lire du JSON là-dessus levait
      // « Unexpected end of JSON input » alors que la ligne était bien créée,
      // et JB recliquait, d'où des doublons (19 novembre 2026).
      return r.text().then(function (t) { return t ? JSON.parse(t) : null })
    })
  }

  // ── Le bandeau de message ─────────────────────────────────────────────────
  var minuteur = null
  function dire(texte, type) {
    var el = document.getElementById('g-message')
    if (!el) return
    el.textContent = texte
    el.className = 'g-message ' + (type || 'ok') + ' visible'
    clearTimeout(minuteur)
    minuteur = setTimeout(function () { el.className = 'g-message' }, 4200)
  }

  // ── Les champs d'un formulaire ────────────────────────────────────────────
  // Un champ se déclare, il ne s'écrit pas. Ajouter une colonne à une table
  // revient à ajouter une ligne dans la déclaration de son onglet.
  function champHtml(champ, valeur) {
    var id = 'ch-' + champ.cle
    var etiquette = '<label class="g-label" for="' + id + '">' + ech(champ.titre)
      + (champ.obligatoire ? ' <span class="g-requis">obligatoire</span>' : '') + '</label>'
    var aide = champ.aide ? '<div class="g-aide">' + ech(champ.aide) + '</div>' : ''
    var v = valeur == null ? (champ.defaut == null ? '' : champ.defaut) : valeur
    var corps

    if (champ.type === 'texte-long') {
      corps = '<textarea class="g-champ" id="' + id + '" rows="' + (champ.lignes || 6) + '">' + ech(v) + '</textarea>'
    } else if (champ.type === 'choix') {
      corps = '<select class="g-champ" id="' + id + '">'
        + champ.options.map(function (o) {
            return '<option value="' + ech(o.valeur) + '"' + (String(o.valeur) === String(v) ? ' selected' : '') + '>'
                 + ech(o.titre) + '</option>'
          }).join('')
        + '</select>'
    } else if (champ.type === 'cases') {
      var choisis = Array.isArray(v) ? v.map(String) : []
      corps = '<div class="g-cases">' + champ.options.map(function (o) {
          var coche = choisis.indexOf(String(o.valeur)) !== -1
          return '<label class="g-case' + (coche ? ' coche' : '') + '">'
               + '<input type="checkbox" value="' + ech(o.valeur) + '"' + (coche ? ' checked' : '') + '>'
               + ech(o.titre) + '</label>'
        }).join('') + '</div>'
    } else if (champ.type === 'image') {
      // Une photo : envoyée dans le stockage « media » de Supabase (comme
      // l'éditeur du site), son adresse rangée dans la colonne. Demande de
      // Yoan du 3 décembre 2026 : une photo par date.
      corps = '<div class="g-image">'
            + '<img class="g-image-apercu" src="' + ech(v) + '" alt=""' + (v ? '' : ' hidden') + '>'
            + '<input class="g-champ" id="' + id + '" type="hidden" value="' + ech(v) + '">'
            + '<label class="g-image-choisir">Choisir une photo'
            + '<input type="file" accept="image/*" data-envoi-image hidden></label>'
            + '<button type="button" class="g-image-retirer" data-retirer-image' + (v ? '' : ' hidden') + '>Retirer</button>'
            + '<span class="g-image-etat"></span>'
            + '</div>'
    } else if (champ.type === 'bascule') {
      corps = '<label class="g-bascule"><input type="checkbox" id="' + id + '"' + (v ? ' checked' : '') + '>'
            + '<span>' + ech(champ.oui || 'oui') + '</span></label>'
    } else {
      corps = '<input class="g-champ" id="' + id + '" type="' + (champ.type || 'text') + '"'
            + (champ.pas ? ' step="' + champ.pas + '"' : '')
            + ' value="' + ech(v) + '">'
    }
    return '<div class="g-groupe" data-champ="' + ech(champ.cle) + '">' + etiquette + aide + corps + '</div>'
  }

  function lireChamp(groupe, champ) {
    if (champ.type === 'cases') {
      var pris = []
      groupe.querySelectorAll('input[type=checkbox]').forEach(function (c) { if (c.checked) pris.push(c.value) })
      return pris
    }
    var el = groupe.querySelector('.g-champ, input[type=checkbox]')
    if (!el) return null
    if (champ.type === 'bascule') return el.checked
    var v = el.value
    if (champ.type === 'number') return v === '' ? null : Number(v)
    return v === '' ? null : v
  }

  // ── L'envoi d'une photo (champ « image ») ─────────────────────────────────
  // Un seul écouteur pour tous les formulaires, ceux d'aujourd'hui et ceux
  // qu'un onglet ajoutera : les champs sont fabriqués en texte.
  var STOCKAGE = 'https://fyaybxamuabawerqzuud.supabase.co/storage/v1/object/'
  // La photo est réduite avant l'envoi (11 décembre 2026, référencement
  // point 7) : une photo de téléphone de 1240 × 1753 et 274 Ko servait une
  // carte de quelques centaines de pixels, et pesait la moitié de l'accueil.
  // Côté le plus long : 1200 px au plus, en JPEG. Une image déjà petite, un
  // GIF, un SVG, ou un navigateur qui ne sait pas faire, part telle quelle.
  var PHOTO_MAX = 1200
  function reduirePhoto(f) {
    if (!/^image\/(jpeg|png|webp)$/.test(f.type) || !window.createImageBitmap) return Promise.resolve(f)
    return createImageBitmap(f).then(function (bmp) {
      var k = Math.min(1, PHOTO_MAX / Math.max(bmp.width, bmp.height))
      if (k === 1 && f.size < 300 * 1024) return f
      var c = document.createElement('canvas')
      c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k)
      var ctx = c.getContext('2d')
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height)
      ctx.drawImage(bmp, 0, 0, c.width, c.height)
      return new Promise(function (ok) {
        c.toBlob(function (b) { ok(b && b.size < f.size ? b : f) }, 'image/jpeg', 0.82)
      })
    }).catch(function () { return f })
  }
  function majImage(boite, url) {
    boite.querySelector('.g-champ').value = url || ''
    var img = boite.querySelector('.g-image-apercu')
    img.src = url || ''; img.hidden = !url
    boite.querySelector('[data-retirer-image]').hidden = !url
  }
  document.addEventListener('change', function (e) {
    var entree = e.target
    if (!entree.matches || !entree.matches('[data-envoi-image]') || !entree.files || !entree.files[0]) return
    var boite = entree.closest('.g-image'), etat = boite.querySelector('.g-image-etat')
    var f = entree.files[0]
    etat.textContent = 'Envoi en cours…'
    reduirePhoto(f).then(function (p) {
      var nom = f.name.replace(/[^a-zA-Z0-9.\-_]/g, '-')
      if (p !== f) nom = nom.replace(/\.[a-zA-Z0-9]+$/, '') + '.jpg'
      var chemin = 'evenements/' + Date.now() + '-' + nom
      return fetch(STOCKAGE + 'media/' + chemin, {
        method: 'POST',
        // Un an en cache : une photo envoyée ne change jamais, son adresse
        // porte l'heure d'envoi.
        headers: { apikey: SB_KEY, Authorization: 'Bearer ' + (jeton || SB_KEY), 'Content-Type': p.type || 'application/octet-stream', 'cache-control': 'max-age=31536000' },
        body: p,
      }).then(function (r) { return { r: r, chemin: chemin } })
    }).then(function (envoi) {
      var r = envoi.r, chemin = envoi.chemin
      if (!r.ok) return r.text().then(function (t) { throw new Error(t || ('HTTP ' + r.status)) })
      majImage(boite, STOCKAGE + 'public/media/' + chemin)
      etat.textContent = 'Photo prête. Pensez à enregistrer.'
    }).catch(function (err) {
      etat.textContent = 'La photo n\'est pas partie : ' + err.message
    })
  })
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-retirer-image]')
    if (!b) return
    var boite = b.closest('.g-image')
    majImage(boite, '')
    boite.querySelector('.g-image-etat').textContent = 'Photo retirée. Pensez à enregistrer.'
  })

  // ── Un onglet ─────────────────────────────────────────────────────────────
  function onglet(def) { onglets.push(def) }

  // ── Les espaces (5 décembre 2026) ─────────────────────────────────────────
  // Yoan : « On ne peut pas empiler les onglets comme ça. Cette partie devrait
  // ressembler à une application. » Fiche 2026-12-05-tableau-de-bord-
  // application. Quatre espaces (Aujourd'hui, Agenda, Clients, Réglages)
  // regroupent les onglets ; un onglet dit le sien (`espace`), sinon il va
  // dans Réglages. La barre des espaces est en haut sur ordinateur, en bas sur
  // téléphone ; les onglets d'un espace n'apparaissent que s'il en a plusieurs.
  var espaces = []
  var dernierDansEspace = {}   // l'onglet laissé ouvert dans chaque espace
  function espace(def) { espaces.push(def) }
  function espaceDe(o) { return o.espace || 'reglages' }

  // Les actions d'une ligne se déclarent. Elles étaient écrites en dur, ce qui
  // allait tant que tous les onglets géraient une table de la même façon. Un
  // onglet qui trie plutôt qu'il ne modifie, comme la Veille, a besoin de ses
  // propres verbes. Un onglet qui ne déclare rien garde ceux d'avant.
  var ACTIONS_PAR_DEFAUT = [
    { cle: 'modifier', titre: 'Modifier', faire: function (def, id, l) { editer(def, l) } },
    { cle: 'supprimer', titre: 'Supprimer', classe: 'g-btn-rouge',
      faire: function (def, id, l) { supprimer(def, id, def.nommer ? def.nommer(l) : id) } },
  ]

  function actionsDe(def) { return def.actions || ACTIONS_PAR_DEFAUT }

  // ── Les filtres ───────────────────────────────────────────────────────────
  // Demande de Yoan, 10 août 2026 : « des cases qu'on coche ou décoche pour
  // afficher ce qu'on veut ».
  //
  // Un filtre se déclare comme le reste : une clé, un titre, et de quoi lire
  // la valeur d'une ligne. Les cases sont construites à partir des lignes
  // reçues, pas d'une liste écrite d'avance : une valeur qui n'existe dans
  // aucune ligne n'a pas de case, et une valeur nouvelle en a une sans qu'on
  // touche au code.
  //
  // Rien de coché veut dire tout afficher. C'est le contraire d'une liste
  // vide : personne ne veut ouvrir un onglet et n'y rien voir.
  //
  // Un filtre peut arriver déjà coché, par `parDefaut`. C'est ce qui permet à
  // un onglet de s'ouvrir sur ce qui intéresse vraiment, sans que le reste
  // soit perdu : le bouton « tout afficher » le ramène.
  // Demande de Yoan, 11 août 2026 : « les tags mis en vrac c'est dégueulasse,
  // tu vas me faire des catégories et des listes déroulantes, tout sur une
  // seule ligne, et un champ de recherche. Un peu comme une mini base de
  // données. » Le fond ne bouge pas, un filtre se déclare pareil : seule la
  // façon de le montrer change, une liste dépliante par catégorie.
  var choix = {}                       // { cle du filtre : { valeur : true } }
  var defautsPoses = null              // la clé de l'onglet dont on a posé les défauts
  var recherche = ''                   // le champ de recherche, en texte libre
  var ouvert = null                    // la clé de la liste dépliée, une seule à la fois
  var filtrePanneau = {}               // { cle : ce qui est tapé dans la liste }
  var focusSur = null                  // quel champ garder sous le curseur après redessin

  // Appelée uniquement à l'ouverture d'un onglet, jamais au redessin. C'est ce
  // qui fait que « tout afficher » tient : décocher puis redessiner ne repose
  // pas les cases qu'on vient d'enlever.
  function poserDefauts(def) {
    if (defautsPoses === def.cle) return
    defautsPoses = def.cle
    choix = {}
    ;(def.filtres || []).forEach(function (f) {
      if (!f.parDefaut || !f.parDefaut.length) return
      choix[f.cle] = {}
      f.parDefaut.forEach(function (v) { choix[f.cle][v] = true })
    })
  }

  function valeursDe(f, lignes) {
    var compte = {}
    lignes.forEach(function (l) {
      var v = f.valeur(l)
      var liste = Array.isArray(v) ? v : [v]
      liste.forEach(function (x) {
        var cle = x == null || x === '' ? '' : String(x)
        compte[cle] = (compte[cle] || 0) + 1
      })
    })
    return Object.keys(compte).sort(function (a, b) {
      if (!a) return 1                 // « non renseigné » en dernier
      if (!b) return -1
      return a.localeCompare(b, 'fr')
    }).map(function (v) {
      return { valeur: v, titre: (f.nommer ? f.nommer(v) : v) || 'non renseigné', combien: compte[v] }
    })
  }

  // ── La recherche ──────────────────────────────────────────────────────────
  // Elle cherche dans tout ce que la ligne porte, y compris les objets joints
  // (`veille_sources.nom`, `circuits.nom`). Rien à déclarer : une colonne
  // nouvelle devient cherchable le jour où elle arrive. Les identifiants sont
  // écartés, ils ne veulent rien dire pour un humain et polluent les réponses.
  function sansAccent(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  }

  function texteDe(l) {
    if (l.__texte != null) return l.__texte
    var bouts = []
    function avaler(o, profond) {
      Object.keys(o).forEach(function (k) {
        if (k === 'id' || k.slice(-3) === '_id' || k.charAt(0) === '_') return
        var v = o[k]
        if (v == null || typeof v === 'boolean') return
        if (typeof v === 'object') { if (!profond) avaler(v, true); return }
        bouts.push(v)
      })
    }
    avaler(l, false)
    l.__texte = sansAccent(bouts.join(' '))
    return l.__texte
  }

  // Plusieurs mots : tous doivent s'y trouver, dans n'importe quel ordre.
  // « luc roulage » trouve la même chose que « roulage luc ».
  function passeRecherche(l) {
    if (!recherche) return true
    var t = texteDe(l)
    return sansAccent(recherche).split(/\s+/).every(function (mot) {
      return !mot || t.indexOf(mot) !== -1
    })
  }

  function garde(def, ligne) {
    if (!passeRecherche(ligne)) return false
    return (def.filtres || []).every(function (f) {
      var pris = choix[f.cle]
      if (!pris || !Object.keys(pris).length) return true      // rien de coché
      var v = f.valeur(ligne)
      var liste = Array.isArray(v) ? v : [v]
      return liste.some(function (x) {
        return pris[x == null || x === '' ? '' : String(x)]
      })
    })
  }

  function quelqueChoseEstPris() {
    return !!recherche || Object.keys(choix).some(function (k) {
      return Object.keys(choix[k] || {}).length
    })
  }

  // Une catégorie : un bouton qui porte son nom et le nombre de choix pris,
  // et un panneau de cases qu'on déplie. Au delà de sept valeurs le panneau
  // gagne son propre champ, sinon la liste des circuits est illisible.
  function listeHtml(f, lignes) {
    var valeurs = valeursDe(f, lignes)
    if (valeurs.length < 2) return ''          // un seul choix ne filtre rien
    var pris = choix[f.cle] || {}
    var n = Object.keys(pris).length
    var tape = filtrePanneau[f.cle] || ''
    var vus = tape
      ? valeurs.filter(function (v) { return sansAccent(v.titre).indexOf(sansAccent(tape)) !== -1 })
      : valeurs

    return '<div class="g-liste' + (n ? ' pris' : '') + (ouvert === f.cle ? ' ouverte' : '') + '"' +
      ' data-liste="' + ech(f.cle) + '">' +
      '<button class="g-liste-bouton" data-liste-ouvrir>' +
        '<span class="g-liste-titre">' + ech(f.titre) + '</span>' +
        (n ? '<span class="g-liste-n">' + n + '</span>' : '') +
        '<span class="g-liste-fleche" aria-hidden="true">▾</span>' +
      '</button>' +
      '<div class="g-liste-panneau">' +
        (valeurs.length > 7
          ? '<input class="g-liste-cherche" type="text" placeholder="Filtrer la liste…"' +
            ' data-liste-cherche="' + ech(f.cle) + '" value="' + ech(tape) + '">' : '') +
        '<div class="g-liste-choix">' +
          (vus.length ? vus.map(function (v) {
            return '<label class="g-opt' + (pris[v.valeur] ? ' pris' : '') + '">' +
              '<input type="checkbox" data-filtre="' + ech(f.cle) + '"' +
              ' value="' + ech(v.valeur) + '"' + (pris[v.valeur] ? ' checked' : '') + '>' +
              '<span class="g-opt-nom">' + ech(v.titre) + '</span>' +
              '<span class="g-opt-n">' + v.combien + '</span></label>'
          }).join('') : '<div class="g-liste-rien">Rien de ce nom.</div>') +
        '</div>' +
        (n ? '<button class="g-liste-effacer" data-liste-effacer="' + ech(f.cle) + '">'
           + 'Décocher ' + (n > 1 ? 'les ' + n : 'le choix') + '</button>' : '') +
      '</div>' +
    '</div>'
  }

  function barreHtml(def, lignes) {
    if (!def.filtres || !def.filtres.length) return ''
    return '<div class="g-barre">' +
      '<div class="g-cherche">' +
        '<span class="g-cherche-loupe" aria-hidden="true">⌕</span>' +
        '<input type="text" id="g-recherche" placeholder="Rechercher…" value="' + ech(recherche) + '">' +
      '</div>' +
      def.filtres.map(function (f) { return listeHtml(f, lignes) }).join('') +
      (quelqueChoseEstPris()
        ? '<button class="g-btn g-btn-mini g-barre-vider" data-filtre-vider>Tout afficher</button>' : '') +
    '</div>'
  }

  // Déplier une liste ne redessine rien : le tableau n'a pas changé. Redessiner
  // ici ferait perdre le champ de recherche à chaque ouverture.
  function basculerListe(cle) {
    ouvert = cle
    var zone = document.getElementById('g-contenu')
    if (!zone) return
    ;[].forEach.call(zone.querySelectorAll('.g-liste'), function (b) {
      b.classList.toggle('ouverte', b.dataset.liste === cle)
    })
  }

  // Le tableau est reconstruit en entier à chaque frappe. Sans ce rappel, le
  // curseur sauterait hors du champ dès la première lettre.
  //
  // Le panneau ouvert, lui, n'a besoin de rien : `listeHtml` lit `ouvert` et
  // reconstruit la classe. Un rappel avait été écrit ici en plus ; le retirer
  // ne cassait aucun parcours, ce qui prouvait qu'il ne servait à rien.
  function rendreLeFocus(zone) {
    if (!focusSur) return
    var el = focusSur === 'recherche'
      ? zone.querySelector('#g-recherche')
      : zone.querySelector('[data-liste-cherche="' + focusSur + '"]')
    focusSur = null
    if (!el) return
    el.focus()
    try { el.setSelectionRange(el.value.length, el.value.length) } catch (e) { /* pas un champ texte */ }
  }

  function dessinerBarre(actif) {
    var def = onglets.filter(function (o) { return o.cle === actif })[0]
    var esp = def ? espaceDe(def) : null
    var barreEsp = document.getElementById('g-espaces')
    if (barreEsp) barreEsp.innerHTML = espaces.map(function (e) {
      return '<button class="g-espace' + (e.cle === esp ? ' actif' : '') + '" data-espace="' + ech(e.cle) + '">'
           + '<span class="g-espace-icone" aria-hidden="true">' + ech(e.icone || '') + '</span>'
           + '<span class="g-espace-nom">' + ech(e.titre) + '</span></button>'
    }).join('')
    var dans = onglets.filter(function (o) { return !espaces.length || espaceDe(o) === esp })
    var barre = document.getElementById('g-onglets')
    barre.innerHTML = dans.length > 1 ? dans.map(function (o) {
      return '<button class="g-onglet' + (o.cle === actif ? ' actif' : '') + '" data-onglet="' + ech(o.cle) + '">'
           + ech(o.titre) + '</button>'
    }).join('') : ''
    barre.hidden = dans.length < 2
  }

  // Ouvrir un espace : l'onglet qu'on y avait laissé, sinon le premier.
  function ouvrirEspace(cle) {
    var dans = onglets.filter(function (o) { return espaceDe(o) === cle })
    if (!dans.length) return
    var voulu = dernierDansEspace[cle]
    ouvrir(dans.some(function (o) { return o.cle === voulu }) ? voulu : dans[0].cle)
  }

  // detail : ce qu'une adresse précise désigne dans l'onglet (#calendrier/2026-12-19,
  // #messages/<id>). Les liens de l'assistant ChatGPT et des mails y mènent.
  function ouvrir(cle, detail) {
    var def = onglets.filter(function (o) { return o.cle === cle })[0] || onglets[0]
    if (!def) return
    // Les filtres appartiennent a l'onglet qu'on quitte. Les garder ferait
    // ouvrir le suivant avec des cases qui ne veulent plus rien dire.
    if (courant && courant.cle !== def.cle) {
      defautsPoses = null
      recherche = ''
      filtrePanneau = {}
    }
    ouvert = null
    dernierDansEspace[espaceDe(def)] = def.cle
    poserDefauts(def)
    dessinerBarre(def.cle)
    try { localStorage.setItem('jbe-onglet', def.cle) } catch (e) { /* navigation privee */ }
    location.hash = def.cle
    lister(def, detail)
  }

  // ── La liste d'une table ──────────────────────────────────────────────────
  var courant = null
  function lister(def, detail) {
    courant = def
    var zone = document.getElementById('g-contenu')
    zone.innerHTML = '<div class="g-attente">Chargement…</div>'
    // Un écran qui n'est pas une table (Aujourd'hui, Clients) se dessine
    // lui-même. Il garde tout le reste : barre, modale, messages.
    if (def.rendre) {
      zone.__toutes = []; zone.__lignes = []
      return Promise.resolve(def.rendre(zone, detail)).catch(function (e) {
        zone.innerHTML = '<div class="g-erreur"><strong>La base n\'a pas répondu.</strong><br>' + ech(e.message) + '</div>'
      })
    }

    // restreindre : un filtre fixe, au format de Supabase, que l'onglet ne
    // montre jamais à JB. Par exemple « formule_id=not.is.null » pour ne
    // garder que les dates karting d'une table qui en contient d'autres.
    requete((def.vue || def.table) + '?select=' + (def.select || '*') + '&order=' + (def.tri || 'created_at.desc') +
            (def.restreindre ? '&' + def.restreindre : ''))
      .then(function (toutes) {
        zone.__toutes = toutes
        dessiner(def, toutes)
        if (detail && def.cible) def.cible(def, detail)
      })
      .catch(function (e) {
        zone.innerHTML = '<div class="g-erreur"><strong>La base n\'a pas répondu.</strong><br>' + ech(e.message) + '</div>'
      })
  }

  // Dessiner : appelé au chargement, puis à chaque changement de filtre. Les
  // lignes ne sont pas rechargées, elles sont déjà là.
  function dessiner(def, toutes) {
    var zone = document.getElementById('g-contenu')
    var lignes = toutes.filter(function (l) { return garde(def, l) })
    ;(function () {
        var actions = actionsDe(def)
        zone.innerHTML =
          '<div class="g-tete">' +
            '<div><h2>' + ech(def.titre) + '</h2>' +
              '<p class="g-compte">' + (def.compter ? def.compter(lignes, toutes)
                : lignes.length + ' ligne' + (lignes.length > 1 ? 's' : '')) +
                (lignes.length !== toutes.length
                  ? ' <span class="g-fade">sur ' + toutes.length + ', le reste est masqué</span>' : '') +
              '</p></div>' +
            // Une zone de réglages facultative, au même titre que le pied.
            // La Veille y met jusqu'où elle regarde.
            (def.entete ? '<div class="g-tete-reglage" id="g-tete-reglage"></div>' : '') +
            '<div class="g-tete-boutons">' +
              // voir : la page où ce contenu s'affiche. L'inverse du bouton
              // « Modifier dans le dashboard » que le live-editor pose sur la page.
              (def.voir ? '<a class="g-btn" href="' + ech(def.voir) + '" target="_blank" rel="noopener">Voir sur le site ↗</a>' : '') +
              (def.boutonsTete || []).map(function (b) {
                return '<button class="g-btn ' + ech(b.classe || '') + '" data-tete="' + ech(b.cle) + '">'
                     + ech(b.titre) + '</button>'
              }).join('') +
              (def.boutonNouveau === false ? ''
                : '<button class="g-btn g-btn-or" id="g-nouveau">+ Nouveau</button>') +
            '</div>' +
          '</div>' +
          barreHtml(def, toutes) +
          (lignes.length
            ? '<div class="g-table-cadre"><table class="g-table"><thead><tr>' +
                def.colonnes.map(function (c) { return '<th>' + ech(c.titre) + '</th>' }).join('') +
                '<th></th></tr></thead><tbody>' +
                lignes.map(function (l) {
                  return '<tr data-id="' + ech(l.id) + '">' +
                    def.colonnes.map(function (c) {
                      // data-l : le titre de la colonne, que le téléphone écrit devant la valeur.
                      return '<td data-l="' + ech(c.titre) + '">' + (c.rendu ? c.rendu(l) : ech(l[c.cle])) + '</td>'
                    }).join('') +
                    '<td class="g-actions">' +
                      actions.filter(function (a) { return !a.quand || a.quand(l) })
                        .map(function (a) {
                          // Aucun identifiant dans un onclick : c'est ce qui
                          // avait tué les boutons du dashboard le 8 août.
                          return '<button class="g-btn g-btn-mini ' + ech(a.classe || '') + '"'
                               + ' data-agir="' + ech(a.cle) + '" data-ligne="' + ech(l.id) + '">'
                               + ech(a.titre) + '</button>'
                        }).join('') +
                    '</td></tr>'
                }).join('') +
              '</tbody></table></div>'
            : '<div class="g-vide">' + (toutes.length
                ? 'Aucune ligne ne passe la recherche et les filtres. « Tout afficher » ramène les '
                  + toutes.length + '.'
                : (def.vide || 'Rien pour l\'instant. Le bouton « Nouveau » crée la première ligne.')) + '</div>') +
          // Un pied de tableau facultatif. La Veille y met les adresses
          // qu'elle lit, pour que Yoan puisse vérifier une date à la source.
          (def.pied ? '<div class="g-pied" id="g-pied"></div>' : '')

        if (def.entete) def.entete(document.getElementById('g-tete-reglage'), lignes)
        if (def.pied) def.pied(document.getElementById('g-pied'), lignes)
        zone.__lignes = lignes
        rendreLeFocus(zone)
    })()
  }

  // ── Le formulaire ─────────────────────────────────────────────────────────
  // La définition du formulaire ouvert : un écran libre (le Calendrier) peut
  // ouvrir le formulaire d'un autre onglet (les dates) sans en changer.
  var defEditee = null
  function editer(def, ligne) {
    defEditee = def
    var neuf = !ligne
    document.getElementById('g-modale').innerHTML =
      '<div class="g-modale-boite">' +
        '<div class="g-modale-tete">' +
          '<h3>' + (neuf ? 'Nouvelle entrée' : 'Modifier') + ' · ' + ech(def.titre) + '</h3>' +
          '<button class="g-fermer" data-fermer>×</button>' +
        '</div>' +
        // g-modale-defile : seul le milieu défile ; la barre des boutons reste
        // dessous, sans champ visible sous elle.
        '<div class="g-modale-defile"><div class="g-modale-corps">' +
          def.champs.map(function (c) { return champHtml(c, ligne ? ligne[c.cle] : null) }).join('') +
        '</div></div>' +
        '<div class="g-modale-pied">' +
          '<button class="g-btn" data-fermer>Annuler</button>' +
          '<button class="g-btn g-btn-or" data-enregistrer>Enregistrer</button>' +
        '</div>' +
      '</div>'
    document.getElementById('g-modale').classList.add('ouverte')
    document.getElementById('g-modale').dataset.id = ligne ? ligne.id : ''
  }

  // Un formulaire qui n'appartient à aucune table.
  //
  // `editer` sait modifier une ligne de la table de l'onglet courant. La Veille
  // a besoin d'autre chose : ses lignes sont des candidats, et le formulaire
  // qu'elle ouvre crée un événement. Deux objets différents, un seul mécanisme
  // de saisie, donc la boîte se déclare comme le reste.
  var formulaireCourant = null

  function formulaire(def) {
    formulaireCourant = def
    document.getElementById('g-modale').innerHTML =
      '<div class="g-modale-boite">' +
        '<div class="g-modale-tete">' +
          '<h3>' + ech(def.titre) + '</h3>' +
          '<button class="g-fermer" data-fermer>×</button>' +
        '</div>' +
        '<div class="g-modale-defile">' +
        (def.sous ? '<div class="g-modale-sous">' + def.sous + '</div>' : '') +
        '<div class="g-modale-corps">' +
          def.champs.map(function (c) {
            return champHtml(c, def.valeurs ? def.valeurs[c.cle] : null)
          }).join('') +
          // apres : un morceau libre sous les champs (les jours d'une
          // nouvelle date, qui se choisissent après le modèle).
          (def.apres || '') +
        '</div></div>' +
        '<div class="g-modale-pied">' +
          '<button class="g-btn" data-fermer>Annuler</button>' +
          '<button class="g-btn g-btn-or" data-enregistrer>' + ech(def.valider || 'Enregistrer') + '</button>' +
        '</div>' +
      '</div>'
    document.getElementById('g-modale').classList.add('ouverte')
    document.getElementById('g-modale').dataset.id = ''
  }

  function validerFormulaire() {
    var def = formulaireCourant
    var m = document.getElementById('g-modale')
    var valeurs = {}
    var manquants = []
    def.champs.forEach(function (c) {
      var groupe = m.querySelector('[data-champ="' + c.cle + '"]')
      if (!groupe) return
      var v = lireChamp(groupe, c)
      // propre : la protection d'écriture de texte-propre.js, champ par champ.
      if (c.propre && typeof v === 'string' && window.JBE_TEXTE) v = proprifier(c, v, m.dataset.id)
      if (c.obligatoire && (v == null || v === '' || (Array.isArray(v) && !v.length))) manquants.push(c.titre)
      valeurs[c.cle] = v
    })
    if (manquants.length) { dire('Il manque : ' + manquants.join(', '), 'err'); return }
    def.surValider(valeurs)
  }

  function fermerModale() {
    var m = document.getElementById('g-modale')
    m.classList.remove('ouverte')
    m.innerHTML = ''
    formulaireCourant = null
    defEditee = null
  }

  // Le modèle de casse d'un champ : sa valeur avant modification. Les
  // graphies (sigles, noms propres) s'apprennent dans les autres lignes de
  // la table. Voir texte-propre.js.
  function proprifier(champ, valeur, id) {
    var toutes = document.getElementById('g-contenu').__toutes || []
    var avant = toutes.filter(function (l) { return String(l.id) === String(id) })[0]
    var lexique = toutes.map(function (l) { return l[champ.cle] }).filter(function (x) { return typeof x === 'string' })
    return window.JBE_TEXTE.proteger(valeur, { modele: avant ? avant[champ.cle] : '', lexique: lexique })
  }

  function enregistrer(def) {
    var m = document.getElementById('g-modale')
    var corps = {}
    var manquants = []
    def.champs.forEach(function (c) {
      var groupe = m.querySelector('[data-champ="' + c.cle + '"]')
      if (!groupe) return
      var v = lireChamp(groupe, c)
      // propre : la protection d'écriture de texte-propre.js, champ par champ.
      if (c.propre && typeof v === 'string' && window.JBE_TEXTE) v = proprifier(c, v, m.dataset.id)
      if (c.obligatoire && (v == null || v === '' || (Array.isArray(v) && !v.length))) manquants.push(c.titre)
      corps[c.cle] = v
    })
    if (manquants.length) { dire('Il manque : ' + manquants.join(', '), 'err'); return }

    var id = m.dataset.id
    // completer : l'onglet remplit ce qui se déduit du reste avant l'envoi,
    // le nom d'une date d'après sa formule par exemple. JB n'a pas à le saisir.
    if (def.completer) corps = def.completer(corps, id) || corps
    var p = id
      ? requete(def.table + '?id=eq.' + encodeURIComponent(id), { methode: 'PATCH', corps: corps })
      : requete(def.table, { methode: 'POST', corps: corps })

    p.then(function () {
      fermerModale()
      dire(id ? 'Modifié.' : 'Créé.')
      lister(courant || def)   // l'écran ouvert, qui peut être un écran libre
    }).catch(function (e) {
      dire('Refusé par la base : ' + e.message, 'err')
    })
  }

  function supprimer(def, id, quoi) {
    if (!confirm('Supprimer « ' + quoi + ' » ? C\'est définitif.')) return
    requete(def.table + '?id=eq.' + encodeURIComponent(id), { methode: 'DELETE' })
      .then(function () { dire('Supprimé.'); lister(def) })
      .catch(function (e) { dire('Refusé par la base : ' + e.message, 'err') })
  }

  // ── Les clics, en un seul endroit ─────────────────────────────────────────
  // Un écouteur posé sur le document, jamais dans un attribut. Les tableaux
  // sont reconstruits à chaque chargement, et un gestionnaire écrit dans le
  // HTML se perdrait à la première mise à jour.
  document.addEventListener('click', function (ev) {
    var t = ev.target
    var ong = t.closest && t.closest('[data-onglet]')
    if (ong) return ouvrir(ong.dataset.onglet)
    var esp = t.closest && t.closest('[data-espace]')
    if (esp) return ouvrirEspace(esp.dataset.espace)

    if (t.closest && t.closest('[data-fermer]')) return fermerModale()
    if (t.id === 'g-modale') return fermerModale()
    if (t.closest && t.closest('[data-enregistrer]')) {
      // Un formulaire libre l'emporte : c'est lui qui est ouvert.
      return formulaireCourant ? validerFormulaire() : enregistrer(defEditee || courant)
    }
    if (t.id === 'g-nouveau') return editer(courant, null)

    // Un bouton qui mène à une chose précise (data-aller, data-detail) : une
    // ligne d'Aujourd'hui, une ligne de la fiche d'un client. La fiche ouverte
    // se ferme d'abord.
    var aller = t.closest && t.closest('[data-aller]')
    if (aller) { fermerModale(); return ouvrir(aller.dataset.aller, aller.dataset.detail || null) }

    if (t.closest && t.closest('[data-filtre-vider]')) {
      choix = {}
      recherche = ''
      filtrePanneau = {}
      ouvert = null
      return dessiner(courant, document.getElementById('g-contenu').__toutes || [])
    }

    var deplier = t.closest && t.closest('[data-liste-ouvrir]')
    if (deplier) {
      var boite = deplier.closest('.g-liste')
      return basculerListe(ouvert === boite.dataset.liste ? null : boite.dataset.liste)
    }

    var vider = t.closest && t.closest('[data-liste-effacer]')
    if (vider) {
      delete choix[vider.dataset.listeEffacer]
      return dessiner(courant, document.getElementById('g-contenu').__toutes || [])
    }

    // Un clic ailleurs referme la liste ouverte, comme n'importe quel menu.
    if (ouvert && !(t.closest && t.closest('.g-liste'))) basculerListe(null)

    var tete = t.closest && t.closest('[data-tete]')
    if (tete) {
      var bt = (courant.boutonsTete || []).filter(function (b) { return b.cle === tete.dataset.tete })[0]
      if (bt) return bt.faire(courant)
      return
    }

    var agir = t.closest && t.closest('[data-agir]')
    if (agir) {
      var acte = actionsDe(courant).filter(function (a) { return a.cle === agir.dataset.agir })[0]
      if (!acte) return
      var lignes = document.getElementById('g-contenu').__lignes || []
      var l = lignes.filter(function (x) { return String(x.id) === agir.dataset.ligne })[0] || {}
      return acte.faire(courant, agir.dataset.ligne, l)
    }

    var caseCoche = t.closest && t.closest('.g-case')
    if (caseCoche) setTimeout(function () {
      caseCoche.classList.toggle('coche', caseCoche.querySelector('input').checked)
    }, 0)
  })

  // Les cases de filtre. Un « change » et non un « click » : la case répond
  // aussi au clavier, et c'est la seule facon de connaitre son etat final.
  document.addEventListener('change', function (ev) {
    var c = ev.target
    if (!c.dataset || !c.dataset.filtre) return
    var cle = c.dataset.filtre
    choix[cle] = choix[cle] || {}
    if (c.checked) choix[cle][c.value] = true
    else delete choix[cle][c.value]
    dessiner(courant, document.getElementById('g-contenu').__toutes || [])
  })

  // La recherche, et le champ qui filtre une liste trop longue. Un « input »
  // et non un « change » : la réponse doit venir à la frappe, pas à la sortie
  // du champ.
  document.addEventListener('input', function (ev) {
    var c = ev.target
    if (!c.dataset) return
    if (c.id === 'g-recherche') {
      recherche = c.value
      focusSur = 'recherche'
    } else if (c.dataset.listeCherche) {
      filtrePanneau[c.dataset.listeCherche] = c.value
      focusSur = c.dataset.listeCherche
    } else return
    dessiner(courant, document.getElementById('g-contenu').__toutes || [])
  })

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return
    // Échap referme d'abord la liste dépliée, la modale ensuite. Sinon un menu
    // ouvert par erreur oblige à cliquer à côté pour s'en sortir.
    if (ouvert) return basculerListe(null)
    fermerModale()
  })

  // ── Démarrage ─────────────────────────────────────────────────────────────
  // La session sert à écrire : les policies n'ouvrent l'écriture qu'à un
  // administrateur, et la clé publique seule ne suffit pas.
  function demarrer(jetonSession) {
    jeton = jetonSession
    var adresse = decodeURIComponent((location.hash || '').replace('#', '')).split('/')
    var voulu = adresse[0], detail = adresse.slice(1).join('/') || null
    // Sans adresse précise, on ouvre toujours sur le premier espace
    // (Aujourd'hui) : c'est l'écran qui dit à JB ce qui l'attend.
    if (!voulu && espaces.length) {
      var premier = onglets.filter(function (o) { return espaceDe(o) === espaces[0].cle })[0]
      voulu = premier && premier.cle
    }
    if (!voulu) { try { voulu = localStorage.getItem('jbe-onglet') || '' } catch (e) { voulu = '' } }
    ouvrir(voulu || (onglets[0] && onglets[0].cle), detail)
  }

  // rafraichir : après une action, la liste doit refléter la base et non ce
  // que le navigateur croit. Un onglet qui redessinerait sa ligne lui-même
  // afficherait le résultat qu'il espère, pas celui qui a eu lieu.
  function rafraichir() { if (courant) lister(courant) }

  // Appelle une fonction du site au nom de l'administrateur (Messages,
  // Écrire aux familles). Rend sa réponse, ou une erreur avec son message.
  function fonction(nom, corps) {
    return fetch('/.netlify/functions/' + nom, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (jeton || '') },
      body: JSON.stringify(corps),
    }).then(function (r) {
      return r.json().catch(function () { return {} }).then(function (j) { if (!r.ok) throw new Error(j.erreur || ('HTTP ' + r.status)); return j })
    })
  }

  return {
    onglet: onglet, demarrer: demarrer, requete: requete, ech: ech, dire: dire,
    rafraichir: rafraichir, formulaire: formulaire, fermer: fermerModale,
    editer: editer,   // pour un onglet qui garde « Modifier » sans « Supprimer » (Circuits)
    jeton: function () { return jeton },
    fonction: fonction,   // appeler une fonction du site au nom de l'administrateur
    // Le pont vers l'assistant ChatGPT de JB : une nouvelle conversation, la
    // demande déjà écrite (fiche 2026-12-06-chatgpt-ecrans).
    assistant: function (demande) { return 'https://chatgpt.com/?q=' + encodeURIComponent(demande) },
    espace: espace, ouvrir: ouvrir, supprimer: supprimer,
    definition: function (cle) { return onglets.filter(function (o) { return o.cle === cle })[0] },       // les espaces (fiche 2026-12-05) ; ouvrir sert aussi aux cartes d'Aujourd'hui
  }
})()

// _ecran-html.js : l'écran du site de JB, affiché dans sa conversation ChatGPT.
//
// Fiche docs/chantiers/2026-12-06-chatgpt-ecrans.md. Une seule ressource
// (ui://widget/jbemeric.html, servie par mcp.js) dessine tous les écrans :
// accueil, agenda, stage, messages, et l'aperçu d'un mail. Ajouter un écran se
// fait ici, sans toucher à la liste des outils que ChatGPT garde en mémoire.
//
// Les données arrivent par window.openai.toolOutput (le résultat de l'outil),
// la navigation et les boutons passent par window.openai.callTool. Le jeton
// des gestes vient de toolResponseMetadata, que le modèle ne lit pas.
// Mêmes couleurs que le tableau de bord (menu bleu nuit, fond beige, cartes
// blanches, jaune pour les boutons), texte de 17 pixels au moins.
const PONT = require('./_pont-ecran')
module.exports = `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Outfit:wght@400;500;600;700&display=swap">
<style>
:root{--nuit:#040a1e;--beige:#E8E5DD;--carte:#fff;--txt:#0d1530;--gr:rgba(13,21,48,.64);--bord:rgba(13,21,48,.14);--or:#FFCF00;--bleu:#0A3D91;--vert:#15803d;--rouge:#b91c1c;--doux:#eef0f5}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--beige);color:var(--txt);font:17px/1.5 Outfit,system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
button{font:inherit;cursor:pointer;color:inherit}
.tete{display:flex;align-items:center;gap:8px;background:var(--nuit);color:#fff;padding:8px 10px 8px 14px;position:sticky;top:0;z-index:3}
.logo{font:22px 'Bebas Neue',sans-serif;letter-spacing:1px;margin-right:auto;white-space:nowrap}.logo em{color:var(--or);font-style:normal}
.tete button{border:1px solid rgba(255,255,255,.28);background:none;color:#fff;border-radius:9px;padding:6px 10px;font-size:14px;white-space:nowrap}
.corps{padding:16px;max-width:1000px;margin:0 auto}
h2{font:30px/1.05 'Bebas Neue',sans-serif;margin:0 0 4px;letter-spacing:.3px}
h3{margin:16px 0 6px;font-size:18px}
.sous{color:var(--gr);margin:0 0 14px}
.cartes{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}
.carte{background:var(--carte);border:1px solid var(--bord);border-radius:12px;padding:14px;box-shadow:0 1px 2px rgba(13,21,48,.06),0 3px 10px rgba(13,21,48,.07)}
.carte h3{display:flex;align-items:baseline;gap:8px;margin:0 0 6px}
.n{font:40px/1 'Bebas Neue',sans-serif;color:var(--bleu)}.n0{color:var(--gr)}
.ligne{display:block;width:100%;text-align:left;border:none;background:none;padding:8px 0;border-top:1px solid var(--bord);font-size:16px}
.ligne:hover{color:var(--bleu)}.ligne small{color:var(--gr);font-size:15px}
.calme{color:var(--gr);margin:6px 0}
.retour{border:none;background:none;color:var(--bleu);font-weight:600;font-size:18px;padding:4px 0 10px}
.chiffres{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:6px 0 10px}
.chiffres div{background:var(--carte);border:1px solid var(--bord);border-radius:12px;padding:10px}
.chiffres b{display:block;font:32px/1 'Bebas Neue',sans-serif;color:var(--bleu);white-space:nowrap}
.chiffres span{font-size:14px;color:var(--gr)}
.jauge{height:10px;border-radius:5px;background:#d9d6ce;overflow:hidden;margin-bottom:12px}.jauge i{display:block;height:100%;background:var(--or)}
.actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.act{min-height:58px;border-radius:12px;border:1px solid rgba(13,21,48,.22);background:var(--carte);font-weight:600;font-size:16px;padding:8px}
.act.or{background:var(--or);border-color:#d9af00}.large{grid-column:1/-1}
.act:disabled{opacity:.55;cursor:default}
.enfant{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-top:1px solid var(--bord)}.enfant small{display:block;color:var(--gr)}
.ok{color:var(--vert);font-weight:600}.att{color:var(--bleu);font-weight:600}
.rouge{color:var(--rouge);font-weight:600}
.mois{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
.mois span{font-size:13px;text-align:center;color:var(--gr)}
.jour{min-height:64px;background:var(--carte);border:1px solid var(--bord);border-radius:8px;padding:4px;text-align:left;font-size:15px}
.jour.vide{background:none;border:none}.jour.passe{opacity:.45;cursor:default}.jour.auj{outline:2px solid var(--txt)}
.jour i{display:block;font-style:normal;background:var(--or);border-radius:6px;padding:2px 4px;font-size:12px;font-weight:700;margin-top:3px;line-height:1.2}
.jour i.retire{background:none;border:1px dashed var(--txt)}
.nav-mois{display:flex;align-items:center;gap:10px;margin-bottom:10px}
.nav-mois button{width:48px;height:48px;border-radius:12px;border:1px solid var(--bord);background:var(--carte);font-size:22px}
.nav-mois h2{margin:0;flex:1}
.modele{display:block;width:100%;text-align:left;border:2px solid var(--or);background:var(--carte);border-radius:12px;padding:12px 14px;margin:8px 0;font-size:17px}
.modele span{display:block;color:var(--gr);font-size:15px}
.prix{display:flex;align-items:center;justify-content:center;gap:24px;margin:14px 0}
.prix button{width:68px;height:68px;border-radius:50%;border:2px solid var(--bleu);background:var(--carte);color:var(--bleu);font-size:34px}
.prix b{font:56px/1 'Bebas Neue',sans-serif}
.rassure{background:var(--doux);border-radius:12px;padding:10px 12px;color:var(--gr);font-size:15px;margin:10px 0}
.mail{background:var(--carte);border:1px solid var(--bord);border-radius:12px;padding:12px 14px;margin:8px 0}
.mail small{display:block;color:var(--gr);font-size:14px}.mail p{margin:0 0 8px}.mail .t{border-top:1px solid var(--bord);padding-top:10px;white-space:pre-line}
.bandeau{position:fixed;left:12px;right:12px;bottom:12px;display:flex;align-items:center;gap:10px;background:var(--txt);color:#fff;border-radius:12px;padding:10px 10px 10px 14px;font-weight:600;z-index:4}
.bandeau span{flex:1}.bandeau button{border:none;background:var(--or);color:#0a0e1a;border-radius:9px;padding:9px 14px;font-weight:700}
@media(max-width:520px){.actions{grid-template-columns:minmax(0,1fr)}.jour{min-height:46px}.jour i{font-size:0;width:9px;height:9px;padding:0;border-radius:50%}h2{font-size:26px}.chiffres b{font-size:26px}}
</style></head><body>
<div class="tete"><span class="logo">JB <em>EMERIC</em></span><button id="grand" hidden>Agrandir</button><button id="site">Tableau de bord ↗</button></div>
<div class="corps" id="corps"><p class="calme">Chargement…</p></div>
<script>${PONT}</script>
<script>
(function(){
  var P=window.JBE_PONT, o=window.openai||{}, corps=document.getElementById('corps')
  var d=null, vu=null, jeton=null, sous=null, prix=0, choisi=null, minuteur=null, occupe=false
  var JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'], MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre']
  function ech(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function dt(iso){return new Date(String(iso).slice(0,10)+'T12:00:00')}
  function lettres(iso){var x=dt(iso);return JOURS[x.getDay()]+' '+x.getDate()+' '+MOIS[x.getMonth()]}
  function court(iso){return new Date(iso).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})}
  function enfants(n){return n+' enfant'+(n>1?'s':'')}
  function euros(v){return v==null?'·':Math.round(v)+' €'}

  // Ce que ChatGPT donne : le résultat de l'outil, et le jeton des gestes.
  function lire(){
    o=window.openai||o
    var m=P.meta(); if(m&&m.jeton)jeton=m.jeton
    var t=P.donnees(); if(t&&t!==vu&&t.ecran){vu=t;d=t;sous=null;choisi=null}
  }
  function extraire(r){
    if(!r)return null
    var m=r._meta||r.meta; if(m&&m.jeton)jeton=m.jeton
    if(r.structuredContent)return r.structuredContent
    try{var c=(r.content||[])[0];return c?JSON.parse(c.text):null}catch(e){return null}
  }
  function retenir(){try{o.setWidgetState&&o.setWidgetState({nav:{ecran:d.ecran,stage:d.id,mois:d.mois}})}catch(e){}}

  function aller(ecran,args){
    if(occupe)return
    occupe=true
    return P.outil('ouvrir_ecran',Object.assign({ecran:ecran},args||{})).then(function(r){
      occupe=false; var x=extraire(r)
      if(x&&x.ecran){d=x;sous=null;choisi=null;retenir();dessiner();window.scrollTo(0,0)}
      else bandeau((x&&x.erreur)||'Le site n\\'a pas répondu.')
    },function(){occupe=false;bandeau('Le site n\\'a pas répondu.')})
  }
  function rafraichir(){return aller(d.ecran,{stage:d.id,mois:d.mois})}
  function geste(g,extra,texte){
    if(occupe)return
    occupe=true
    return P.outil('geste_ecran',Object.assign({geste:g,stage:d.id,jeton:jeton},extra||{})).then(function(r){
      occupe=false; var x=extraire(r)||{}
      if(x.erreur)return bandeau(x.erreur)
      if(x.a_confirmer)return bandeau('Le site demande une confirmation : faites-le par la conversation.')
      bandeau(texte,x.numero?function(){
        return P.outil('geste_ecran',{geste:'annuler',numero:x.numero,jeton:jeton}).then(function(){bandeau('C\\'est annulé, tout est comme avant.');rafraichir()})
      }:null)
      rafraichir()
    },function(){occupe=false;bandeau('Le site n\\'a pas répondu.')})
  }
  function demander(texte){P.message(texte)}

  function bandeau(texte,defaire){
    var b=document.querySelector('.bandeau'); if(b)b.remove()
    b=document.createElement('div');b.className='bandeau'
    b.innerHTML='<span></span>'+(defaire?'<button>Annuler</button>':'')
    b.querySelector('span').textContent=texte
    if(defaire)b.querySelector('button').onclick=function(){b.remove();defaire()}
    document.body.appendChild(b); clearTimeout(minuteur); minuteur=setTimeout(function(){b.remove()},6000)
  }

  // ── Les écrans ──────────────────────────────────────────────────────────
  function accueil(){
    var h=new Date().getHours()
    var m=d.messages||[], s=d.stages||[], r=d.reservations||[], t=d.taches||[], k=d.a_cloturer||[]
    return '<h2>'+(h<18?'Bonjour':'Bonsoir')+'</h2><p class="sous">'+(m.length||r.length||t.length?'Voici ce qui vous attend.':'Rien ne vous attend aujourd\\'hui.')+'</p><div class="cartes">'+
      '<div class="carte"><h3><span class="n'+(m.length?'':' n0')+'">'+m.length+'</span>message'+(m.length>1?'s':'')+' sans réponse</h3>'+
        m.map(function(x){return '<button class="ligne" data-aller="messages"><b>'+ech(x.nom)+'</b> <small>'+ech(court(x.quand))+'</small></button>'}).join('')+
        (m.length?'':'<p class="calme">Tout est répondu.</p>')+'</div>'+
      '<div class="carte"><h3><span class="n'+(s.length?'':' n0')+'">'+s.length+'</span>prochain'+(s.length>1?'s':'')+' stage'+(s.length>1?'s':'')+'</h3>'+
        s.map(function(x){return '<button class="ligne" data-stage="'+ech(x.id)+'"><b>'+ech(lettres(x.jour))+'</b>'+(x.lieu?', '+ech(x.lieu):'')+' <small>'+ech(enfants(x.inscrits))+(x.places?' sur '+ech(x.places):'')+(x.sur_site?'':', retiré du site')+'</small></button>'}).join('')+
        '<button class="ligne" data-aller="agenda"><small>Tout l\\'agenda ›</small></button></div>'+
      '<div class="carte"><h3><span class="n'+(r.length?'':' n0')+'">'+r.length+'</span>réservation'+(r.length>1?'s':'')+' cette semaine</h3>'+
        r.map(function(x){return '<button class="ligne" data-stage="'+ech(x.stage)+'"><b>'+ech(x.nom)+'</b> <small>'+(x.jour?ech(lettres(x.jour)):'')+'</small></button>'}).join('')+
        (r.length?'':'<p class="calme">Pas de nouvelle réservation.</p>')+'</div>'+
      (k.length?'<div class="carte"><h3><span class="n">'+k.length+'</span>stage'+(k.length>1?'s':'')+' à clôturer</h3>'+
        k.map(function(x){return '<p class="calme" style="color:var(--txt)"><b>'+ech(lettres(x.jour))+'</b> <small style="color:var(--gr)">'+ech(enfants(x.enfants))+'</small></p>'+
          '<button class="act or" style="width:100%" data-demander="Clôture le stage du '+ech(lettres(x.jour))+' (stage n° '+ech(x.id)+') et montre-moi les avoirs.">Clôturer et faire les avoirs</button>'}).join('')+'</div>':'')+
      (t.length?'<div class="carte"><h3><span class="n">'+t.length+'</span>tâche'+(t.length>1?'s':'')+' de Yoan</h3>'+
        t.map(function(x){return '<p class="calme" style="color:var(--txt)">'+ech(x.titre)+(x.duree?' <small style="color:var(--gr)">'+ech(x.duree)+'</small>':'')+'</p>'}).join('')+
        '<button class="act or" style="width:100%" data-demander="Montrez-moi mes tâches.">Voir mes tâches</button></div>':'')+
      '</div>'
  }
  function agenda(){
    var p=d.mois.split('-'), a=+p[0], m=+p[1]-1
    var prec=m===0?(a-1)+'-12':a+'-'+String(m).padStart(2,'0'), suiv=m===11?(a+1)+'-01':a+'-'+String(m+2).padStart(2,'0')
    if(choisi){
      return '<button class="retour" data-choisir="">‹ Retour au mois</button><h2>'+ech(lettres(choisi))+'</h2><p class="sous">Pas de stage ce jour-là. Lequel voulez-vous créer ?</p>'+
        ((d.modeles||[]).length?d.modeles.map(function(x){return '<button class="modele" data-creer="'+ech(x.id)+'"><b>'+ech(x.nom)+'</b><span>'+(x.prix==null?'prix du modèle':ech(x.prix)+' € par enfant')+(x.places?', '+ech(x.places)+' places':'')+'</span></button>'}).join(''):'<p class="calme">Aucun modèle. Ils se créent dans le tableau de bord, Réglages.</p>')
    }
    var parJour={}; (d.stages||[]).forEach(function(x){parJour[x.jour]=x})
    var premier=(new Date(a,m,1).getDay()+6)%7, n=new Date(a,m+1,0).getDate()
    var h='<div class="nav-mois"><button data-mois="'+prec+'" aria-label="Mois précédent">‹</button><h2>'+MOIS[m]+' '+a+'</h2><button data-mois="'+suiv+'" aria-label="Mois suivant">›</button></div>'+
      '<p class="sous">Touchez un stage pour l\\'ouvrir, un jour libre pour en créer un.</p><div class="mois">'+['lun','mar','mer','jeu','ven','sam','dim'].map(function(j){return '<span>'+j+'</span>'}).join('')
    for(var i=0;i<premier;i++)h+='<div class="jour vide"></div>'
    for(var j=1;j<=n;j++){
      var iso=a+'-'+String(m+1).padStart(2,'0')+'-'+String(j).padStart(2,'0'), x=parJour[iso], cl=(iso===d.aujourdhui?' auj':'')
      if(x)h+='<button class="jour'+cl+'" data-stage="'+ech(x.id)+'">'+j+'<i'+(x.sur_site?'':' class="retire"')+'>'+ech(enfants(x.inscrits))+(x.lieu?', '+ech(x.lieu):'')+'</i></button>'
      else if(iso<d.aujourdhui)h+='<div class="jour passe">'+j+'</div>'
      else h+='<button class="jour'+cl+'" data-choisir="'+iso+'">'+j+'</button>'
    }
    return h+'</div>'
  }
  function stage(){
    if(sous==='prix')return '<button class="retour" data-sous="">‹ Retour au stage</button><h2>Le prix</h2><p class="sous">'+ech(lettres(d.jour))+(d.lieu?', '+ech(d.lieu):'')+'</p>'+
      '<div class="prix"><button data-pas="-5" aria-label="5 euros de moins">−</button><b>'+prix+' €</b><button data-pas="5" aria-label="5 euros de plus">+</button></div>'+
      '<div class="rassure">'+(d.inscrits?'Les '+ech(enfants(d.inscrits))+' déjà inscrits gardent le prix qu\\'ils ont payé. Le nouveau prix vaut pour les prochains.':'Personne n\\'est encore inscrit : le nouveau prix vaut pour tous.')+'</div>'+
      '<button class="act or" style="width:100%" data-geste="prix">Garder '+prix+' €</button>'
    var e=d.enfants||[], ETAT={payee:['payé','ok'],confirmee:['confirmé','ok'],en_attente:['en attente','att'],attente:['en attente','att']}
    return '<button class="retour" data-aller="agenda" data-mois="'+ech(d.jour.slice(0,7))+'">‹ Agenda</button><h2>'+ech(lettres(d.jour))+'</h2>'+
      '<p class="sous">'+ech(d.type)+(d.lieu?', '+ech(d.lieu):'')+(d.sur_site?'':' · <span class="rouge">retiré du site</span>')+(d.complet?' · <span class="ok">complet</span>':'')+'</p>'+
      '<div class="chiffres"><div><b>'+d.inscrits+(d.places?' / '+ech(d.places):'')+'</b><span>enfants</span></div><div><b>'+euros(d.prix)+'</b><span>par enfant</span></div><div><b>'+euros(d.encaisse)+'</b><span>déjà payés</span></div></div>'+
      (d.places?'<div class="jauge"><i style="width:'+Math.min(100,Math.round(d.inscrits/d.places*100))+'%"></i></div>':'')+
      '<div class="actions"><button class="act or" data-geste="dupliquer">Le même, une semaine après</button><button class="act" data-sous="prix">Changer le prix</button>'+
      '<button class="act" data-geste="complet">'+(d.complet?'Rouvrir, une place de plus':'Fermer les inscriptions')+'</button><button class="act" data-geste="site">'+(d.sur_site?'Retirer du site':'Remettre sur le site')+'</button>'+
      (d.familles?'<button class="act large" data-demander="Écrivez un mail aux familles du stage du '+ech(lettres(d.jour))+' (stage n° '+ech(d.id)+'). Proposez-moi un texte.">Écrire aux familles</button>':'')+'</div>'+
      '<h3>Les enfants</h3>'+(e.length?e.map(function(x){var s=ETAT[x.statut]||[x.statut||'','att'];return '<div class="enfant"><div><b>'+ech(x.nom)+'</b>'+(x.age?'<small>'+ech(x.age)+' ans</small>':'')+'</div><span class="'+s[1]+'">'+ech(s[0])+'</span></div>'}).join(''):'<p class="calme">Personne pour l\\'instant.</p>')
  }
  function messages(){
    var m=d.messages||[]
    return '<button class="retour" data-aller="accueil">‹ Accueil</button><h2>Les messages</h2><p class="sous">'+(m.length?m.length+' message'+(m.length>1?'s attendent':' attend')+' une réponse.':'Aucun message n\\'attend de réponse.')+'</p>'+
      m.map(function(x){return '<div class="carte" style="margin-bottom:10px"><h3>'+ech(x.nom)+' <small style="font-weight:400;color:var(--gr)">'+ech(court(x.quand))+'</small></h3><p style="margin:0 0 10px">'+ech(x.extrait)+'</p>'+
        '<button class="act or" style="width:100%" data-demander="Aidez-moi à répondre au message de '+ech(x.nom)+' (message n° '+ech(x.id)+').">Répondre</button></div>'}).join('')
  }
  function mail(){
    if(d.envoye)return '<h2>C\\'est parti</h2><div class="rassure" style="color:var(--txt)">'+ech(d.compte_rendu||'Le mail est parti.')+'</div>'
    return '<h2>Le mail, tel qu\\'il partira</h2><div class="mail"><p><small>À</small>'+ech(d.a)+'</p><p><small>Objet</small>'+ech(d.objet)+'</p><div class="t">'+ech(d.texte)+'</div></div>'+
      '<div class="rassure">'+(d.outil==='ecrire_aux_familles'?'Chaque famille le reçoit seule : personne ne voit l\\'adresse des autres. ':'')+'Un mail envoyé ne se rattrape pas.</div>'+
      '<div class="actions"><button class="act or" data-envoyer>Envoyer</button><button class="act" data-demander="Je voudrais changer le texte de ce mail.">Changer le texte</button></div>'
  }
  function dessiner(){
    if(!d){corps.innerHTML='<p class="calme">Chargement…</p>';return}
    var f={accueil:accueil,agenda:agenda,stage:stage,messages:messages,mail:mail}[d.ecran]
    corps.innerHTML=f?f():'<p class="calme">Écran inconnu.</p>'
    document.getElementById('site').hidden=!d.lien
    var g=document.getElementById('grand'); g.hidden=false; g.textContent=P.modeActuel()==='fullscreen'?'Réduire':'Agrandir'
  }

  document.addEventListener('click',function(ev){
    var t=ev.target.closest('button'); if(!t)return; var ds=t.dataset; o=window.openai||o
    if(t.id==='grand'){P.afficher(P.modeActuel()==='fullscreen'?'inline':'fullscreen');return}
    if(t.id==='site'){if(d&&d.lien)P.lien(d.lien);return}
    if(ds.aller)return aller(ds.aller,ds.mois?{mois:ds.mois}:{})
    if(ds.mois&&d.ecran==='agenda')return aller('agenda',{mois:ds.mois})
    if(ds.stage)return aller('stage',{stage:ds.stage})
    if('choisir' in ds){choisi=ds.choisir||null;dessiner();window.scrollTo(0,0);return}
    if(ds.creer)return geste('creer',{jour:choisi,modele:ds.creer},'Stage créé : '+lettres(choisi)+'.')
    if('sous' in ds){sous=ds.sous||null;if(sous==='prix')prix=Math.round(d.prix||0);dessiner();return}
    if(ds.pas){prix=Math.max(0,prix+Number(ds.pas));dessiner();return}
    if(ds.demander)return demander(ds.demander)
    if(ds.geste==='prix'){sous=null;return geste('prix',{prix:prix},'Prix changé : '+prix+' € par enfant.')}
    if(ds.geste==='dupliquer'){var x=dt(d.jour);x.setDate(x.getDate()+7);return geste('dupliquer',null,'Stage créé : '+lettres(x.toISOString())+'.')}
    if(ds.geste==='complet')return geste('complet',null,d.complet?'Une place de plus : les inscriptions sont rouvertes.':'Inscriptions fermées : le stage est complet sur le site.')
    if(ds.geste==='site')return geste('site',null,d.sur_site?'Le stage n\\'apparaît plus sur le site.':'Le stage est de nouveau sur le site.')
    if('envoyer' in ds){
      if(occupe)return
      occupe=true;t.disabled=true;t.textContent='Envoi en cours…'
      P.outil(d.outil,Object.assign({},d.args,{code_confirmation:d.code})).then(function(r){
        occupe=false;var x=extraire(r)||{}
        if(x.ecran==='mail'&&x.envoye){d=x;dessiner()}else{t.disabled=false;t.textContent='Réessayer';bandeau(x.erreur||'Le mail n\\'est pas parti.')}
      },function(){occupe=false;t.disabled=false;t.textContent='Réessayer';bandeau('Le site n\\'a pas répondu.')})
    }
  })

  window.addEventListener('openai:set_globals',function(){lire();dessiner()})
  P.surResultat=function(){lire();dessiner()}
  P.surContexte=function(){if(d)dessiner()}
  lire(); dessiner()
  // Une conversation rouverte : l'écran revient où JB l'avait laissé, à jour.
  var w=o.widgetState; if(w&&w.nav&&w.nav.ecran&&d&&d.ecran!=='mail')aller(w.nav.ecran,{stage:w.nav.stage,mois:w.nav.mois})
})()
</script></body></html>`

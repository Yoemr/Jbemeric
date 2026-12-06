// _pont-ecran.js : le pont entre un écran du site et ChatGPT.
//
// 6 décembre 2026 : dans le ChatGPT de JB, l'écran du site restait sur
// « Cette application n'a pas répondu à temps ». La norme MCP Apps (que
// ChatGPT suit pour les ressources text/html;profile=mcp-app) demande à
// l'écran de se présenter dès son ouverture : une requête ui/initialize, puis
// la notification ui/notifications/initialized. Nos écrans ne le faisaient
// pas. Ce morceau de script, inclus dans chaque écran (taches, jbemeric), le
// fait, et offre les gestes de l'écran par la norme, avec window.openai (les
// anciens noms de ChatGPT) quand il existe.
//
// Messages JSON-RPC 2.0 par window.parent.postMessage (spécification
// SEP-1865, modelcontextprotocol/ext-apps). Exposé : window.JBE_PONT.
module.exports = `(function(){
  var n=0, attente={}
  var P={ resultat:null, mode:'inline', surResultat:null, surContexte:null }
  function oa(){ return window.openai||{} }
  function envoyer(method,params){
    return new Promise(function(ok,ko){
      var id=++n; attente[id]={ok:ok,ko:ko}
      try{ window.parent.postMessage({jsonrpc:'2.0',id:id,method:method,params:params||{}},'*') }catch(e){ delete attente[id]; return ko(e) }
      setTimeout(function(){ if(attente[id]){ delete attente[id]; ko(new Error('Pas de réponse de ChatGPT.')) } },30000)
    })
  }
  function notifier(method,params){ try{ window.parent.postMessage({jsonrpc:'2.0',method:method,params:params||{}},'*') }catch(e){} }
  window.addEventListener('message',function(ev){
    var m=ev.data; if(!m||m.jsonrpc!=='2.0')return
    if(m.id!=null&&!m.method&&attente[m.id]){ var a=attente[m.id]; delete attente[m.id]; if(m.error)a.ko(new Error(m.error.message||'Erreur')); else a.ok(m.result); return }
    if(m.method==='ui/notifications/tool-result'){ P.resultat=m.params||null; if(P.surResultat)P.surResultat(P.resultat) }
    if(m.method==='ui/notifications/host-context-changed'&&m.params&&m.params.displayMode){ P.mode=m.params.displayMode; if(P.surContexte)P.surContexte() }
    // Une requête de ChatGPT (ping, fermeture) : on répond qu'on est là.
    if(m.id!=null&&m.method){ try{ window.parent.postMessage({jsonrpc:'2.0',id:m.id,result:{}},'*') }catch(e){} }
  })
  P.pret=envoyer('ui/initialize',{ protocolVersion:'2025-06-18', appInfo:{name:'jbemeric',version:'1.0.0'},
      appCapabilities:{ availableDisplayModes:['inline','fullscreen'] } })
    .then(function(r){ if(r&&r.hostContext&&r.hostContext.displayMode)P.mode=r.hostContext.displayMode; notifier('ui/notifications/initialized',{}); if(P.surContexte)P.surContexte(); return r },
          function(){ return null })
  P.outil=function(nom,args){ return oa().callTool ? oa().callTool(nom,args) : envoyer('tools/call',{name:nom,arguments:args||{}}) }
  P.message=function(texte){ return oa().sendFollowUpMessage ? oa().sendFollowUpMessage({prompt:texte}) : envoyer('ui/message',{role:'user',content:[{type:'text',text:texte}]}) }
  P.lien=function(url){ if(oa().openExternal)return oa().openExternal({href:url}); return envoyer('ui/open-link',{url:url}).catch(function(){ window.open(url,'_blank') }) }
  P.afficher=function(mode){ if(oa().requestDisplayMode)return oa().requestDisplayMode({mode:mode}); return envoyer('ui/request-display-mode',{mode:mode}).then(function(r){ P.mode=(r&&r.mode)||P.mode; if(P.surContexte)P.surContexte() }) }
  P.modeActuel=function(){ return oa().displayMode||P.mode }
  P.donnees=function(){ var t=oa().toolOutput; if(t)return t; return P.resultat&&P.resultat.structuredContent||null }
  P.meta=function(){ var m=oa().toolResponseMetadata; if(m)return m; return P.resultat&&P.resultat._meta||null }
  window.JBE_PONT=P
})()`

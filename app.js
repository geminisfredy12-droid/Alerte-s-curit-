'use strict';
const $=document.getElementById('app'),K='as_';
const h=(t,a={},...c)=>{const e=document.createElement(t);for(const k in a){if(k.startsWith('on'))e.addEventListener(k.slice(2),a[k]);else if(k==='class')e.className=a[k];else e.setAttribute(k,a[k])}c.flat().forEach(x=>e.append(x instanceof Node?x:String(x)));return e};
const clean=(s,n=200)=>String(s).replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n);
const ph=p=>{let d=String(p).replace(/\D/g,'');if(d.length===9&&d[0]==='6')d='237'+d;return d};
let st={c:[],msg:'🚨 J\'ai besoin d\'aide ! Voici ma position.',end:0};
try{const x=JSON.parse(localStorage.getItem(K+'d'));if(x&&Array.isArray(x.c))st=Object.assign(st,x)}catch(e){}
const sv=()=>localStorage.setItem(K+'d',JSON.stringify(st));
let tab='sos',expired=false,ac=null,osc=null,si=null;
const tabs=[['sos','🆘 SOS'],['con','👥 Contacts'],['out','🧰 Outils'],['inf','ℹ️ À savoir']];
function render(){$.replaceChildren(h('div',{class:'wrap'},h('nav',{},tabs.map(([k,l])=>h('button',{class:k===tab?'on':'',onclick:()=>{tab=k;expired=false;render()}},l))),V[tab]()))}
// Envoi : l'appli prépare les messages, l'utilisateur touche pour envoyer
const getPos=o=>new Promise((r,j)=>{if(!navigator.geolocation)return j({code:0});navigator.geolocation.getCurrentPosition(r,j,o)});
async function locate(){
  try{return{pos:await getPos({enableHighAccuracy:true,timeout:8000,maximumAge:60000})}}
  catch(e){if(e.code===1)return{err:1};
    try{return{pos:await getPos({enableHighAccuracy:false,timeout:12000,maximumAge:300000})}}catch(e2){return{err:e2.code||2}}}
}
const LERR={0:'Ce navigateur ne gère pas la localisation.',1:'Localisation refusée : autorise la position pour ce site (cadenas ou ⋮ > Paramètres du site > Position), puis réessaie.',2:'Position indisponible : active le GPS et la localisation du téléphone.',3:'Délai dépassé : active le GPS ou sors à l\'extérieur, puis réessaie.'};
async function alerte(out,text,loc){
  if(!st.c.length){out.replaceChildren(h('p',{class:'msg'},'Ajoutez d\'abord un contact de confiance (onglet Contacts).'));return}
  out.replaceChildren(h('p',{},loc?'📍 Recherche de votre position…':'Préparation…'));
  navigator.vibrate&&navigator.vibrate(200);
  let pos=null,err=0;
  if(loc){const r=await locate();pos=r.pos||null;err=r.err||0}
  const m=text+(loc?(pos?'\n📍 https://maps.google.com/?q='+pos.coords.latitude.toFixed(5)+','+pos.coords.longitude.toFixed(5):'\n(Position indisponible)'):'');
  out.replaceChildren(h('p',{class:'msg'},loc?(pos?'Position obtenue. Touchez pour envoyer :':(LERR[err]||LERR[2])+' Vous pouvez quand même envoyer :'):'Touchez pour envoyer :'),
    ...st.c.map(c=>h('div',{class:'row'},c.name,h('span',{},
      h('a',{class:'btn',target:'_blank',rel:'noopener noreferrer',href:'https://wa.me/'+ph(c.phone)+'?text='+encodeURIComponent(m)},'WhatsApp'),
      h('a',{class:'btn y',href:'sms:+'+ph(c.phone)+'?body='+encodeURIComponent(m)},'SMS'),
      h('a',{class:'btn s',href:'tel:+'+ph(c.phone)},'Appeler')))));
}
const V={};
V.sos=()=>{
  const out=h('div',{});let t=null;const lt=h('p',{class:'msg'});const tl=h('button',{class:'btn y',onclick:async()=>{lt.textContent='Recherche de la position…';const r=await locate();lt.textContent=r.pos?'✅ Localisation OK, SOS prêt.':'⚠ '+(LERR[r.err]||LERR[2])}},'📍 Tester la localisation');
  const b=h('button',{class:'sos','aria-label':'Bouton SOS : maintenir 2 secondes'},'SOS',h('small',{},'Maintenir 2 secondes'));
  const stop=()=>{clearTimeout(t);b.classList.remove('on')};
  b.addEventListener('pointerdown',()=>{b.classList.add('on');t=setTimeout(()=>{b.classList.remove('on');alerte(out,st.msg,true)},2000)});
  ['pointerup','pointerleave','pointercancel'].forEach(e=>b.addEventListener(e,stop));
  b.addEventListener('contextmenu',e=>e.preventDefault());
  return h('div',{},expired?h('div',{class:'card'},h('h2',{},'⏰ Minuteur terminé'),h('p',{},'Tu n\'as pas confirmé ton arrivée. Si tout va bien, ignore ; sinon maintiens SOS.')):'',b,out,
    h('div',{class:'card'},tl,lt,h('small',{},'En danger immédiat, appelle d\'abord les secours (onglet Outils). L\'appli ne remplace pas les services d\'urgence.')));
};
V.con=()=>{
  const n=h('input',{placeholder:'Nom',maxlength:40}),p=h('input',{placeholder:'Téléphone',inputmode:'tel'}),m=h('textarea',{maxlength:200},st.msg),e=h('p',{class:'msg'});
  return h('div',{},h('div',{class:'card'},h('h2',{},'Contacts de confiance ('+st.c.length+'/5)'),
    st.c.map(c=>h('div',{class:'row'},h('div',{},c.name,h('small',{}, ' +'+ph(c.phone))),h('button',{class:'btn s',onclick:()=>{st.c=st.c.filter(x=>x!==c);sv();render()}},'×'))),
    n,p,e,h('button',{class:'btn',onclick:()=>{const d=ph(p.value);if(!clean(n.value,40)||d.length<9||d.length>15){e.textContent='Nom et numéro valides requis.';return}
      if(st.c.length>=5){e.textContent='5 contacts maximum.';return}st.c.push({name:clean(n.value,40),phone:d});sv();render()}},'Ajouter')),
    h('div',{class:'card'},h('h2',{},'Message d\'alerte'),m,h('button',{class:'btn',onclick:()=>{st.msg=clean(m.value)||st.msg;sv();render()}},'Enregistrer')));
};
function siren(on){
  if(on){ac=ac||new AudioContext();osc=ac.createOscillator();osc.type='square';const g=ac.createGain();g.gain.value=.6;osc.connect(g).connect(ac.destination);osc.start();let f=false;si=setInterval(()=>{osc.frequency.value=(f=!f)?900:600},400)}
  else{clearInterval(si);if(osc)osc.stop();osc=null}
}
V.out=()=>{
  const out=h('div',{}),sel=h('select',{},[15,30,60,120].map(x=>h('option',{value:x},x+' minutes')));
  const left=st.end>Date.now()?Math.ceil((st.end-Date.now())/60000):0;
  return h('div',{},
    h('div',{class:'card'},h('h2',{},'🚨 Sirène'),h('button',{class:'btn',onclick:e=>{const on=!osc;siren(on);e.target.textContent=on?'Arrêter la sirène':'Activer la sirène'}},osc?'Arrêter la sirène':'Activer la sirène')),
    h('div',{class:'card'},h('h2',{},'⏱ Je rentre en sécurité'),left?h('p',{},'Fin dans environ '+left+' min.'):sel,
      left?h('button',{class:'btn',onclick:()=>{st.end=0;sv();render()}},'Je suis bien arrivée ✅'):h('button',{class:'btn',onclick:()=>{st.end=Date.now()+sel.value*60000;sv();render()}},'Démarrer'),
      h('p',{},h('small',{},'Si tu ne confirmes pas à temps, l\'appli te le signale. Elle doit rester ouverte.'))),
    h('div',{class:'card'},h('h2',{},'Message rapide'),h('button',{class:'btn y',onclick:()=>alerte(out,'Je suis bien arrivée ✅',false)},'« Bien arrivée » à mes contacts'),out),
    h('div',{class:'card'},h('h2',{},'Numéros d\'urgence'),[['Police','117'],['Gendarmerie','113'],['Pompiers','118']].map(([l,n])=>h('div',{class:'row'},l+' '+n,h('a',{class:'btn',href:'tel:'+n},'Appeler'))),h('small',{},'Cameroun : vérifie ces numéros auprès des autorités locales.')));
};
V.inf=()=>h('div',{class:'card'},h('h2',{},'À savoir'),h('p',{},'• L\'appli prépare le message avec ta position ; tu dois toucher « Envoyer » dans WhatsApp ou SMS. Elle ne peut pas envoyer seule.'),
  h('p',{},'• Il faut autoriser la localisation et avoir du réseau (data ou SMS).'),h('p',{},'• Tes contacts restent sur ton téléphone ; rien n\'est envoyé à un serveur.'),
  h('p',{},'• Teste avec tes contacts avant d\'en avoir besoin, et ouvre l\'appli depuis l\'écran d\'accueil (Installer l\'application).'));
setInterval(()=>{if(st.end&&Date.now()>=st.end){st.end=0;sv();expired=true;tab='sos';navigator.vibrate&&navigator.vibrate([400,200,400]);render()}},5000);
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
render();

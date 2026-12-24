/* Home "G" per tablet e computer (da 761px): filo del tempo, episodio del capitolo, mappa, prima e dopo, parola.
   Su telefono resta la home di sempre. Per tornare indietro: togliere <script src=home-g.js> da index.html. */
(()=>{
const WIDE=matchMedia('(min-width:761px)');
const ERAS=[
  ['ori','Origini','prima dei patriarchi'],
  ['pat','Patriarchi','Abramo, Isacco, Giacobbe e Giuseppe'],
  ['esodo','Esodo','dall’Egitto ai Giudici'],
  ['reg','Regno unito','Saul, Davide e Salomone'],
  ['div','Regni divisi','Israele a nord, Giuda a sud'],
  ['esi','Esilio e ritorno','da Babilonia alla ricostruzione'],
  ['int','Tra i Testamenti','da Alessandro a Erode'],
  ['ges','Gesù e Roma','i Vangeli'],
  ['chi','Chiesa apostolica','gli Atti e le lettere']
];
/* note scritte a mano per alcuni passi: [libro, capitolo, versetto, Strong, parola, traslitterazione, significato, nota] */
const NOTE=[
  ['JHN',2,11,'G4592','σημεῖον','sēmeion','segno','Giovanni chiama «segni» i miracoli: indicano qualcosa oltre il fatto.'],
  ['JHN',2,19,'G3485','ναός','naos','santuario','Gesù parla del santuario del proprio corpo (Gv 2:21).'],
  ['JHN',3,3,'G0509','ἄνωθεν','anōthen','di nuovo, dall’alto','La parola ha due sensi: per questo Nicodemo fraintende «nato di nuovo».'],
  ['JHN',3,30,'G0837','αὐξάνω','auxanō','crescere','«Bisogna che egli cresca e che io diminuisca».'],
  ['JHN',4,10,'G5204','ὕδωρ','hydōr','acqua','Il dialogo passa dall’acqua del pozzo all’«acqua viva».']
];
const yearEra=y=>y<-1500?'pat':y<-1050?'esodo':y<-931?'reg':y<-586?'div':y<-332?'esi':y<-4?'int':y<33?'ges':'chi';

let dati=null,ctx=null,pick=null,era=null,token=0;
function carica(){
  return dati||(dati=Promise.all([
    jget('storia/data/events.json'),jget('storia/data/events_it.json').catch(()=>({t:{}})),
    jget('storia/data/books.json'),jget('mappa/data/places.json'),jget('mappa/data/base.json')
  ]).then(([ev,it,bk,pl,base])=>{
    const byBook={};
    ev.events.forEach(e=>{const m=e.r&&e.r[1]&&e.r[1].match(/^(\w{3})-(\d+)-(\d+)/);if(!m)return;
      (byBook[m[1].toUpperCase()]||=[]).push({...e,c:+m[2],v:+m[3],titolo:it.t[e.n]||e.n});});
    Object.values(byBook).forEach(a=>a.sort((x,y)=>x.c-y.c||x.v-y.v));
    return{byBook,books:new Map(bk.books.map(b=>[b.id,b])),places:new Map(pl.places.map(p=>[p.id,p])),base:geometria(base)};
  }).catch(e=>{dati=null;throw e;}));
}
/* coordinate di base.json: primo punto intero, poi differenze */
function geometria(b){
  const punti=a=>{const o=[];let x=0,y=0;for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];o.push([x/b.q,y/b.q]);}return o;};
  return{land:b.land.map(p=>p.map(punti)),lakes:b.lakes.map(p=>p.map(punti)),rivers:b.rivers.map(r=>punti(r.p))};
}
function luogo(e){
  if(!e||!e.l)return null;
  for(const n of e.l){const p=dati.v.places.get(e.lm&&e.lm[n]);if(p&&p.ll)return{p,n};}
  return null;
}
function disegna(){
  const cv=document.getElementById('gmap');if(!cv||!ctx||!ctx.luogo)return;
  const w=cv.clientWidth,hh=cv.clientHeight;if(!w||!hh)return;
  const dpr=Math.min(2,devicePixelRatio||1);cv.width=w*dpr;cv.height=hh*dpr;
  const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
  const scuro=document.documentElement.dataset.theme==='dark';
  const C=scuro?{mare:'#1f2b33',terra:'#34322d',riva:'#4d5a60',fiume:'#4f7486',ink:'#eae4d6',alone:'#34322d',punto:'#e08b6b'}
               :{mare:'#c9dce3',terra:'#f5f0e1',riva:'#9db8c2',fiume:'#7fa6b8',ink:'#3a3020',alone:'#f5f0e1',punto:'#a9492a'};
  const [lon,lat]=ctx.luogo.p.ll,kx=hh/3.2,cos=Math.cos(lat*Math.PI/180);
  const X=a=>(a-lon)*kx*cos+w/2,Y=a=>(lat-a)*kx+hh/2;
  const tratto=r=>{r.forEach(([a,b],i)=>i?g.lineTo(X(a),Y(b)):g.moveTo(X(a),Y(b)));};
  g.fillStyle=C.mare;g.fillRect(0,0,w,hh);
  const aree=(polys,fill)=>polys.forEach(p=>{g.beginPath();p.forEach(r=>{tratto(r);g.closePath();});g.fillStyle=fill;g.fill('evenodd');g.strokeStyle=C.riva;g.lineWidth=1;g.stroke();});
  aree(dati.v.base.land,C.terra);aree(dati.v.base.lakes,C.mare);
  g.strokeStyle=C.fiume;g.lineWidth=1.2;dati.v.base.rivers.forEach(r=>{g.beginPath();tratto(r);g.stroke();});
  /* nomi dei luoghi vicini piu' citati, senza sovrapposizioni */
  const usati=[{x:w/2-70,y:hh/2-30,w:140,h:60},{x:0,y:hh-60,w:200,h:60}];
  g.textBaseline='middle';g.lineJoin='round';
  [...dati.v.places.values()].filter(p=>p.ll&&p.id!==ctx.luogo.p.id&&p.t==='settlement').sort((a,b)=>b.v.length-a.v.length).some((p,i,arr)=>{
    const x=X(p.ll[0]),y=Y(p.ll[1]);if(x<6||y<10||x>w-60||y>hh-10)return false;
    g.font='500 12px Inter,system-ui,sans-serif';const q={x:x-4,y:y-9,w:g.measureText(p.n).width+14,h:18};
    if(usati.some(u=>q.x<u.x+u.w&&q.x+q.w>u.x&&q.y<u.y+u.h&&q.y+q.h>u.y))return false;
    usati.push(q);g.fillStyle=C.punto;g.beginPath();g.arc(x,y,2.5,0,7);g.fill();
    g.strokeStyle=C.alone;g.lineWidth=3;g.strokeText(p.n,x+7,y);g.fillStyle=C.ink;g.fillText(p.n,x+7,y);
    return usati.length>14;
  });
  g.strokeStyle=C.punto;g.lineWidth=4;g.beginPath();g.arc(w/2,hh/2,15,0,7);g.stroke();
  g.fillStyle=C.punto;g.beginPath();g.arc(w/2,hh/2,4,0,7);g.fill();
}

/* parola del passo: prima le note a mano, poi una parola non comune (nome o verbo) dall'interlineare */
async function parola(bid,c,v1,v2,fine){
  const n=NOTE.find(x=>x[0]===bid&&x[1]===c&&x[2]>=v1&&x[2]<=fine);
  if(n)return{s:n[3],w:n[4],tr:n[5],sig:n[6],nota:n[7],he:false,v:n[2]};
  const d=await getOr(bid),conta={};
  d.c.forEach(cap=>cap.forEach(vs=>vs.forEach(x=>{conta[x[3]]=(conta[x[3]]||0)+1;})));
  let best=null;
  for(let v=v1;v<=v2;v++)for(const x of (d.c[c-1]||[])[v-1]||[]){
    const s=x[3]||'',m=x[4]||'',he=s[0]==='H';
    const ok=he?/^H(?:[^/]*\/)*(N[cg]|V)/.test(m):(/^(N-|V-)/.test(m)&&!/^N-(PRI|LI|OI)|^N-.*-(L|P|T|LG|PG)$/.test(m));
    if(!ok||conta[s]<2)continue;
    if(!best||conta[s]<best.n)best={x,n:conta[s],v,he};
  }
  if(!best)return null;
  const x=best.x;
  return{s:x[3],w:x[0].replace(/[.,;·:!?"“”׃]/g,''),tr:x[1],en:String(x[2]).replace(/[[\]<>]/g,''),he:best.he,v:best.v,n:best.n,
    nota:'Nel libro ricorre '+best.n+' volte. Tocca per definizione e occorrenze.'};
}

const nomeRif=(c,v)=>B[ctx.last.bi].n+' '+c+(v?':'+v:'');
function blocco(cls,...kids){return h('section',{class:'g-card '+cls},...kids);}
function filo(attuale,incerto){
  const box=h('div',{class:'g-thread'});
  ERAS.forEach(([id,nome])=>box.append(h('button',{type:'button',class:'g-era'+(id===attuale?' on'+(incerto?' open':''):'')+(id===era?' sel':''),
    'aria-current':id===attuale?'true':'false',on:{click:()=>{era=era===id?null:id;dipingi();}}},h('span',{class:'g-dot','aria-hidden':'true'}),h('span',{text:nome}))));
  return box;
}
function dipingi(){
  const tok=++token,root=document.getElementById('hj');if(!root||!ctx)return;
  const bi=ctx.last.bi,bid=B[bi].id,list=dati.v.byBook[bid]||[],libro=dati.v.books.get(bid);
  const ev=pick!=null?list[pick]:ctx.ev;
  const c=ev?ev.c:ctx.last.c;
  const nCap=B[bi].v[c-1]||1;
  const v1=ev?ev.v:1;
  const dopo=ev&&list[list.indexOf(ev)+1];
  const fine=dopo&&dopo.c===c&&dopo.v>v1?dopo.v-1:nCap;
  const v2=Math.min(v1+3,fine);
  const lg=luogo(ev);ctx.luogo=lg;
  const attuale=ev?ev.e:libro&&libro.y!=null?yearEra(libro.y):null;

  /* filo del tempo */
  const sel=ERAS.find(x=>x[0]===era);
  const didascalia=h('p',{class:'g-cap'});
  if(sel){didascalia.append(sel[1]+': '+sel[2]+'. ',h('button',{type:'button',class:'g-link',text:'Apri Storia',on:{click:openStoria}}));}
  else if(ev)didascalia.textContent='Episodio datato al '+ev.d+' (cronologia di Ussher e F. N. Jones, dati Theographic).';
  else didascalia.textContent='Nessun episodio datato in questo capitolo. Il cerchio vuoto indica quando il libro ha preso forma'+(libro&&libro.d?': '+libro.d.replace(/\.$/,''):'')+'.';

  /* testo */
  const testo=h('div',{class:'g-text'},h('div',{class:'skeleton skel-line long'}),h('div',{class:'skeleton skel-line mid'}));
  getIt(bid).then(d=>{if(tok!==token)return;testo.replaceChildren();
    for(let v=v1;v<=(ev?v2:Math.min(nCap,6));v++)testo.append(h('p',{},h('sup',{text:String(v)}),plain((d.c[c-1]||[])[v-1]||'')));
  }).catch(()=>testo.replaceChildren(h('p',{text:'Testo non disponibile: scarica la versione per leggerla senza connessione.'})));
  const vai=()=>go(bi,c,ev&&(pick!=null||c!==ctx.last.c)?ev.v:(ctx.verso>1?ctx.verso:null));
  const azioni=h('div',{class:'g-actions'},h('button',{type:'button',class:'g-go',text:pick!=null?'Leggi questo episodio':ctx.hadLast?'Continua a leggere':'Inizia a leggere',on:{click:vai}}));
  if(pick!=null)azioni.append(h('button',{type:'button',class:'g-back',text:'Torna a dove eri',on:{click:()=>{pick=null;dipingi();}}}));
  const main=blocco('g-main',
    h('div',{class:'g-kicker',text:ev?(lg?lg.n+' · ':'')+ev.d:(ctx.hadLast?'Dove eri rimasto':'Per cominciare')}),
    h('h1',{text:ev?ev.titolo:B[bi].n+' '+c}),
    h('div',{class:'g-ref',text:(ev?nomeRif(c,v1)+' · ':'')+'capitolo '+c+' di '+B[bi].v.length}),
    testo,azioni);

  /* colonna destra */
  const lato=h('div',{class:'g-side'});
  if(lg){
    lato.append(h('button',{type:'button',class:'g-card g-mapbox','aria-label':'Apri '+lg.n+' sulla mappa',
      on:{click:()=>{location.href='mappa/index.html?from='+bid.toLowerCase()+'-'+c+'#p='+lg.p.id;}}},
      h('canvas',{id:'gmap','aria-hidden':'true'}),h('span',{class:'g-pill',text:lg.n})));
  }else if(libro){
    lato.append(blocco('g-book',h('h2',{text:'Il libro'}),h('p',{class:'g-big',text:libro.n}),
      h('p',{text:[libro.a,libro.d].filter(Boolean).join(' · ')}),h('p',{class:'g-dim',text:libro.alt||''})));
  }
  if(list.length&&ev){
    const i=list.indexOf(ev),da=Math.max(0,Math.min(i-2,list.length-5));
    const elenco=blocco('g-list',h('h2',{text:'Prima e dopo'}));
    list.slice(da,da+5).forEach((x,k)=>{const j=da+k;elenco.append(h('button',{type:'button',class:x===ev?'on':'','aria-current':x===ev?'true':'false',
      on:{click:()=>{pick=list[j]===ctx.ev?null:j;era=null;dipingi();}}},h('span',{text:x.titolo}),h('span',{text:abbrOf(bi)+' '+x.c+':'+x.v})));});
    lato.append(elenco);
  }else{
    const griglia=h('div',{class:'g-grid'});
    for(let i=1;i<=B[bi].v.length;i++)griglia.append(h('button',{type:'button',class:i===c?'on':'',text:String(i),'aria-label':B[bi].n+' '+i,'aria-current':i===c?'true':'false',on:{click:()=>go(bi,i,null)}}));
    lato.append(blocco('g-chapters',h('h2',{text:'Capitoli di '+B[bi].n}),griglia));
  }
  const word=h('button',{type:'button',class:'g-card g-word',hidden:''});
  lato.append(word);
  parola(bid,c,v1,ev?v2:Math.min(nCap,6),ev?fine:nCap).then(p=>{if(tok!==token||!p)return;
    const sig=h('span',{class:'g-dim',text:p.tr+' · '+sdisp(p.s)+' · '+(p.sig||p.en)});
    word.replaceChildren(h('span',{class:'g-wl',lang:p.he?'he':'el',text:p.w}),sig,h('span',{class:'g-wn',text:p.nota}));
    word.hidden=false;word.onclick=()=>openStrong(p.s);
    /* il lessico e' in inglese: si traduce come fa il Lessico, se c'e' rete */
    if(!p.sig)translateLexText(p.en).then(t=>{if(tok===token&&t)sig.textContent=p.tr+' · '+sdisp(p.s)+' · '+t;}).catch(()=>{});
  }).catch(()=>{});

  root.replaceChildren(filo(attuale,!ev),didascalia,h('div',{class:'g-cols'},main,lato));
  disegna();
}

window.homeG=function(last,hadLast){
  const root=document.getElementById('hj');
  if(!WIDE.matches){root.replaceChildren();return true;}
  const bid=B[last.bi].id;
  const verso=Math.max(1,(store.last&&store.last.id===bid&&store.last.c===last.c&&store.last.v)||1);
  const tok=++token;
  carica().then(v=>{
    dati.v=v;if(tok!==token)return;
    const nel=(v.byBook[bid]||[]).filter(e=>e.c===last.c);
    const ev=[...nel].reverse().find(e=>e.v<=verso)||nel[0]||null;
    ctx={last,hadLast,verso,ev};pick=null;era=null;
    document.body.classList.add('home-g');dipingi();
  }).catch(e=>{
    console.warn('Home: dati di Storia/Mappa non disponibili',e);
    document.body.classList.remove('home-g');root.replaceChildren();
  });
  return true;
};

/* scritta in alto, nel carattere di sistema di Apple (San Francisco) */
const marca=document.createElement('button');marca.id='gbrand';marca.type='button';marca.textContent='Bibbia';
marca.onclick=()=>{document.getElementById('home').scrollTo({top:0,behavior:'smooth'});};
document.getElementById('bar').append(marca);

const css=document.createElement('style');
css.textContent=`
#gbrand{display:none}
@media (min-width:761px){
  body.home-on #bar#bar > #gbrand#gbrand#gbrand#gbrand#gbrand{display:block!important;position:absolute;left:24px;bottom:9px;height:40px;padding:0 4px;border:0;background:none;color:var(--ink);font:600 22px/40px -apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text",system-ui,sans-serif;letter-spacing:-.02em;pointer-events:auto;cursor:pointer}
  body.home-g #home#home .hwrap{max-width:1420px!important}
  body.home-g #home .htop,body.home-g #home .hm-hero,body.home-g #home #hcont{display:none!important}
  body.home-g #home .hm-bento{grid-template-columns:minmax(0,1fr)}
  body.home-g #home #hj{display:block;margin:4px 0 24px}
  #hj .g-thread{position:relative;display:grid;grid-template-columns:repeat(9,minmax(0,1fr))}
  #hj .g-thread::before{content:"";position:absolute;left:0;right:0;top:17px;height:2px;background:var(--line)}
  #hj .g-era{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:0 6px 6px 0;border:0;background:none;color:var(--ink2);font:600 12.5px/1.25 var(--ui);text-align:left;cursor:pointer}
  #hj .g-dot{width:12px;height:12px;margin:12px 0;border-radius:50%;background:var(--ink3)}
  #hj .g-era.sel{color:var(--ink)}
  #hj .g-era.sel .g-dot{background:var(--ink)}
  #hj .g-era.on{color:var(--accent)}
  #hj .g-era.on .g-dot{width:26px;height:26px;margin:5px 0;background:var(--accent)}
  #hj .g-era.open .g-dot{box-sizing:border-box;background:var(--bg);border:4px solid var(--accent)}
  #hj .g-cap{margin:2px 0 14px;font:400 13px/1.5 var(--ui);color:var(--ink2)}
  #hj .g-link{border:0;background:none;padding:0;color:var(--accent);font:600 13px var(--ui);cursor:pointer;text-decoration:underline}
  #hj .g-cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:stretch}
  #hj .g-card{margin:0;border:0;border-radius:24px;background:var(--card);color:var(--ink);text-align:left}
  #hj .g-main{grid-column:1/-1;display:flex;flex-direction:column;align-items:flex-start;padding:34px clamp(28px,4.4vw,64px) 30px;min-width:0}
  #hj .g-kicker{font:600 14px var(--ui);color:var(--accent)}
  #hj .g-main h1{margin:8px 0 0;font:600 clamp(32px,3.4vw,46px)/1.12 var(--serif);letter-spacing:-.025em}
  #hj .g-ref{margin-top:8px;font:500 14px var(--ui);color:var(--ink2)}
  #hj .g-text{flex:1 1 0;align-self:stretch;min-height:240px;overflow:hidden;margin:22px 0 18px;font:400 clamp(20px,1.75vw,25px)/1.65 var(--serif);-webkit-mask-image:linear-gradient(#000 84%,transparent);mask-image:linear-gradient(#000 84%,transparent)}
  #hj .g-text p{margin:0 0 12px}
  #hj .g-text sup{margin-right:5px;font:700 11px var(--ui);color:var(--accent)}
  #hj .g-actions{display:flex;flex-wrap:wrap;gap:12px}
  #hj .g-go,#hj .g-back{height:52px;padding:0 28px;border:0;border-radius:999px;font:600 15px var(--ui);cursor:pointer}
  #hj .g-go{background:var(--accent);color:var(--accent-ink)}
  #hj .g-back{background:var(--gfill);color:var(--ink)}
  #hj .g-side{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-content:start}
  #hj h2{margin:0;font:600 14px var(--ui)}
  #hj .g-mapbox{position:relative;height:270px;padding:0;overflow:hidden;cursor:pointer}
  #hj .g-mapbox canvas{display:block;width:100%;height:100%}
  #hj .g-pill{position:absolute;left:14px;bottom:14px;padding:9px 15px;border-radius:999px;background:var(--ink);color:var(--card);font:600 14px var(--ui)}
  #hj .g-book{padding:22px 24px;font:400 14px/1.55 var(--ui)}
  #hj .g-book p{margin:8px 0 0}
  #hj .g-big{font:600 28px var(--serif)}
  #hj .g-dim{color:var(--ink2)}
  #hj .g-list,#hj .g-chapters{padding:14px 12px}
  #hj .g-list h2,#hj .g-chapters h2{padding:4px 12px 8px}
  #hj .g-list button{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;min-height:44px;padding:6px 12px;border:0;border-radius:12px;background:none;color:var(--ink);font:500 14px/1.3 var(--ui);text-align:left;cursor:pointer}
  #hj .g-list button span+span{flex:none;font-variant-numeric:tabular-nums}
  #hj .g-list button:hover{background:var(--accent-soft)}
  #hj .g-list button.on{background:var(--accent);color:var(--accent-ink);font-weight:600}
  #hj .g-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(40px,1fr));gap:8px;max-height:250px;overflow:auto;padding:0 8px}
  #hj .g-grid button{aspect-ratio:1;border:0;border-radius:50%;background:var(--gfill);color:var(--ink);font:600 13px var(--ui);cursor:pointer}
  #hj .g-grid button.on{background:var(--accent);color:var(--accent-ink)}
  #hj .g-word{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:baseline;align-content:center;gap:6px 14px;padding:20px 24px;font:400 14px/1.5 var(--ui);cursor:pointer}
  #hj .g-word[hidden]{display:none}
  #hj .g-wl{font:400 38px/1.2 var(--greek);color:var(--accent)}
  #hj .g-wl[lang="he"]{font-family:var(--hebrew)}
  #hj .g-wn{flex-basis:100%}
}
@media (min-width:1000px){
  #hj .g-cols{grid-template-columns:minmax(0,1.75fr) minmax(340px,1fr)}
  #hj .g-main{grid-column:1;align-self:start;height:clamp(500px,calc(100vh - 220px),860px);height:clamp(500px,calc(100dvh - 220px),860px)}
  #hj .g-side{grid-column:2;grid-template-columns:minmax(0,1fr)}
}`;
document.head.append(css);

addEventListener('resize',()=>{clearTimeout(disegna.t);disegna.t=setTimeout(disegna,120);});
new MutationObserver(()=>requestAnimationFrame(disegna)).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
WIDE.addEventListener('change',()=>{document.body.classList.remove('home-g');if(S.home)renderHome();});
/* se la home era gia' stata disegnata prima che questo file arrivasse */
if(S.home&&B.length)renderHome();
})();

/* Padri apostolici: libreria e lettura */
(()=>{
const BASE='../contenuti/commentari/padri-apostolici/',CASSA='bibbia-padri-v1';
const G=[['Insegnamenti','#b4532a',['didache','barnaba','a-diogneto']],['Roma','#2b4c9b',['1-clemente','2-clemente']],
['Ignazio','#11695f',['efesini','magnesii','tralliani','romani','filadelfiesi','smirnesi','policarpo'].map(x=>'ignazio-'+x)],
['Smirne e Asia','#8a2846',['policarpo-filippesi','martirio-policarpo','papia-frammenti']],['Erma','#96690f',['erma-visioni','erma-precetti','erma-similitudini']]];
const T={'didache':['Didaché','Dottrina dei dodici apostoli','Anonimo'],'barnaba':['Barnaba','Lettera','Pseudo-Barnaba'],'a-diogneto':['A Diogneto','Lettera','Anonimo'],
'1-clemente':['1 Clemente','Ai Corinzi','Clemente'],'2-clemente':['2 Clemente','Omelia antica','Attribuita'],'policarpo-filippesi':['Filippesi','Lettera','Policarpo'],
'martirio-policarpo':['Martirio','di Policarpo','Chiesa di Smirne'],'papia-frammenti':['Papia','Frammenti','Papia'],'erma-visioni':['Visioni','Il Pastore','Erma'],'erma-precetti':['Precetti','Il Pastore','Erma'],'erma-similitudini':['Similitudini','Il Pastore','Erma']};
const titolo=id=>T[id]||[id.slice(8).replace(/^./,c=>c.toUpperCase()).replace('Policarpo','A Policarpo'),'Lettera','Ignazio'];
const ICONA='<svg viewBox="0 0 24 24" style="width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round"><path d="M5 4v16M10.500 4v16M14.500 4.500l5 15"/></svg>';
const $=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=(c,x,f,l)=>{const b=$('button',c,x);b.type='button';b.onclick=f;if(l)b.setAttribute('aria-label',l);return b};
/* prima la copia salvata (subito, anche senza rete); intanto la si aggiorna in sottofondo */
const cassa=async()=>{try{return await caches.open(CASSA)}catch(e){return null}};
async function rete(p,c){const stop=new AbortController(),t=setTimeout(()=>stop.abort(),12000);
 try{const r=await fetch(BASE+p,{signal:stop.signal});if(!r.ok)throw Error(p);const copia=r.clone(),dati=await r.json();
  if(c)try{await c.put(BASE+p,copia)}catch(e){}return dati}finally{clearTimeout(t)}}
async function json(p){const c=await cassa(),m=c&&await c.match(BASE+p);
 if(m){rete(p,c).catch(()=>{});return m.json()}return rete(p,c)}
const percorsi=()=>['indice.json',...G.flatMap(x=>x[2]).map(id=>`opere/${id}.json`)];
async function scarica(b){const P=percorsi(),c=await cassa();let n=0,errori=0;
 if(!c){b.textContent='Questo browser non supporta l’uso offline';return}
 b.disabled=true;try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
 for(const p of P){try{if(!await c.match(BASE+p)){await rete(p,c);if(!await c.match(BASE+p))throw Error(p)}}catch(e){errori++}b.textContent=`Scarico… ${Math.round(++n/P.length*100)}%`}
 b.disabled=false;b.textContent=errori?'Padri apostolici: riprova':'✓ Padri apostolici scaricati'}
let giro=0;
const ricorda=v=>{try{localStorage.setItem('padri-pos',JSON.stringify(v))}catch(e){}};
const ultimo=()=>{try{return JSON.parse(localStorage.getItem('padri-pos'))}catch(e){return null}};
let box,indice,filtro=null;
const css=$('style');css.textContent=`
#padri{position:fixed;inset:0;z-index:1000;background:var(--bg);color:var(--ink);overflow:auto;font-family:var(--ui);padding:env(safe-area-inset-top) 0 calc(env(safe-area-inset-bottom) + 40px)}
#padri :where(button){}
:where(#padri) button{font:inherit;color:inherit;border:0;background:none;cursor:pointer}
#padri .pa-w{max-width:1100px;margin:auto;padding:0 18px}#padri .pa-top{position:sticky;top:0;background:var(--bg);display:flex;gap:8px;align-items:center;padding:12px 0;z-index:1}
#padri .pa-pl{background:var(--card);border:1px solid var(--line);border-radius:99px;min-height:40px;padding:0 14px;white-space:nowrap}
#padri .pa-pl[aria-pressed=true]{background:var(--ink);color:var(--bg)}#padri .pa-x{margin-left:auto}
#padri h1{font-size:26px;margin:8px 0 14px}#padri .pa-chips{display:flex;gap:8px;overflow-x:auto;padding-bottom:16px}
#padri .pa-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:14px}
#padri .pa-cv{aspect-ratio:2/3;border-radius:10px;color:#fff;container-type:inline-size;display:flex;flex-direction:column;text-align:left;padding:0;overflow:hidden;box-shadow:0 8px 18px -10px rgba(0,0,0,.5)}
#padri .pa-cv span{display:flex;flex-direction:column;height:100%;box-sizing:border-box;padding:9cqw}#padri .pa-cv b{font-size:13.5cqw;letter-spacing:-.04em}#padri .pa-cv em{font-style:normal;font-size:max(10px,9cqw);margin-top:4px}#padri .pa-cv small{margin-top:auto;font-size:max(9px,8cqw);line-height:1.45}
#padri article{max-width:680px;margin:auto;font-family:var(--serif)}#padri article h2{font-size:36px;margin:20px 0 2px}#padri article h3{font-size:20px}
#padri article p{font-size:19px;line-height:1.85}#padri sup{color:var(--accent);font:700 11px var(--ui);margin-right:4px}`;
css.textContent+=`
#padri .pa-bar{padding-left:10px;padding-right:10px;position:fixed;top:0;left:0;right:0;display:flex;gap:6px;align-items:center;background:var(--bg);box-sizing:border-box;}
#padri .pa-bar::after{content:"";position:absolute;top:100%;left:0;right:0;height:36px;background:linear-gradient(var(--bg),transparent);pointer-events:none}
#padri .pa-sotto{position:fixed;left:0;right:0;bottom:0;height:calc(env(safe-area-inset-bottom) + 72px);background:linear-gradient(transparent,var(--bg));pointer-events:none}
#padri .pa-nav{display:flex;align-items:center;box-sizing:border-box}#padri .pa-fr{display:grid;place-items:center;padding:0;min-width:34px}#padri .pa-fr svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2}#padri button:disabled{opacity:.35}
#padri .pa-tit{white-space:nowrap;max-width:44vw;overflow:hidden;text-overflow:ellipsis;padding:0 4px}
#padri .pa-tondo{display:grid;place-items:center;box-sizing:border-box;min-width:46px}#padri .pa-tondo svg{width:20px;height:20px}#padri .pa-bar .pa-x{margin-left:auto}
#padri .pa-w.pa-leggi{max-width:none;padding:calc(env(safe-area-inset-top) + 66px) 0 60px}#padri article{box-sizing:border-box;margin:auto}#padri article h2,#padri article h3{margin-left:0;margin-right:0}
#padri .pa-velo{position:fixed;inset:0;z-index:3;background:rgba(0,0,0,.18);display:flex;align-items:flex-end}
#padri .pa-foglio{width:100%;max-height:80%;overflow:auto;background:var(--card);border-radius:26px 26px 0 0;padding:8px 18px calc(env(safe-area-inset-bottom) + 24px);box-shadow:var(--shadow);animation:pa-su .28s ease}
#padri .pa-maniglia{width:38px;height:5px;border-radius:9px;background:var(--line);margin:0 auto 14px}#padri .pa-foglio h4{margin:0 0 12px;font-size:17px}
#padri .pa-num{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}#padri .pa-num button{aspect-ratio:1;border:1px solid var(--line);border-radius:12px}#padri .pa-num .pa-sel{background:var(--accent);color:var(--accent-ink)}
@keyframes pa-su{from{transform:translateY(100%)}}`;
css.textContent+=`
#padribtn,#padri .pa-bar .pa-tondo:not(.pa-x){display:inline-flex;align-items:center;justify-content:center;gap:7px;white-space:nowrap}
#bar #padribtn{padding:0 14px}#padri .pa-bar .pa-tondo:not(.pa-x){padding:0 14px}
#padri .pa-bar .pa-x{flex:none;min-width:0;border-radius:50%}
@media(min-width:761px){.pa-nome{display:none}#bar #padribtn,#padri .pa-bar .pa-tondo:not(.pa-x){padding:0 10px}}`;
document.head.append(css);
/* scorrimento col dito, con le stesse soglie della Bibbia */
function dito(el){let x=null,y=0,t=0;
 el.addEventListener('touchstart',e=>{x=e.touches.length===1&&!e.target.closest('.pa-bar,.pa-velo')?e.touches[0].clientX:null;if(x!=null){y=e.touches[0].clientY;t=Date.now()}},{passive:true});
 el.addEventListener('touchend',e=>{if(x==null)return;const p=e.changedTouches[0],dx=p.clientX-x,dy=p.clientY-y;x=null;
  if(salta&&Date.now()-t<600&&Math.abs(dx)>85&&Math.abs(dy)<45&&!String(getSelection()).length)salta(dx<0?1:-1)},{passive:true})}
function apri(){if(!box){box=$('div');dito(box);box.id='padri';box.setAttribute('role','dialog');box.setAttribute('aria-label','Padri apostolici');document.body.append(box)}box.hidden=false;box.style.display='';libreria()}
const chiudi=()=>{giro++;box.style.display='none'};
function pagina(){salta=null;box.textContent='';box.scrollTop=0;const w=$('div','pa-w'),top=$('div','pa-top');w.append(top);box.append(w);return [w,top]}
async function libreria(){const mio=++giro;const[w]=pagina();const top=barra();w.classList.add('pa-leggi');top.append(chiusura());box.append(top,$('div','pa-sotto'));misura(w);w.style.paddingTop=top.offsetHeight+'px';
 w.append($('h1',null,'Padri apostolici'));
 try{indice=indice||Object.fromEntries((await json('indice.json')).opere.map(o=>[o.id,o]))}catch(e){w.append($('p',null,'Non riesco a caricare i libri. Controlla la connessione e riprova.'));return}
 if(mio!==giro)return;
 const u=ultimo();if(u&&indice[u.id])top.prepend(copia('#navpill',btn('pa-pl',`Riprendi: ${titolo(u.id)[0]}`,()=>leggi(u.id,u.i)),PILLOLA));
 const chips=$('div','pa-chips'),g=$('div','pa-g');
 [['Tutti'],...G].forEach(([n])=>{const k=n==='Tutti'?null:n,b=btn('pa-pl',n,()=>{filtro=k;libreria()});b.setAttribute('aria-pressed',filtro===k);chips.append(b)});
 G.filter(x=>!filtro||x[0]===filtro).forEach(([,col,ids])=>ids.filter(id=>indice[id]).forEach(id=>{const t=titolo(id),b=btn('pa-cv','',()=>leggi(id,0)),s=$('span'),m=$('small');b.style.background=col;
  m.append(t[2],$('br'),indice[id].data||'');s.append($('b',null,t[0]),$('em',null,t[1]),m);b.append(s);g.append(b)}));
 w.append(chips,g)}
/* la lettura copia gli stili veri della Bibbia, così segue tema, font e grandezza scelti */
const q=x=>document.querySelector(x);
const TESTO=['fontFamily','fontSize','fontWeight','fontStyle','lineHeight','letterSpacing','textTransform','color','marginTop','marginBottom','textAlign'];
const PILLOLA=['backgroundColor','borderTopWidth','borderTopStyle','borderTopColor','borderRadius','boxShadow','height','paddingLeft','paddingRight','fontFamily','fontSize','fontWeight','color','backdropFilter'];
function copia(da,a,p){const e=typeof da==='string'?q(da):da;if(!e)return a;const c=getComputedStyle(e);p.forEach(k=>a.style[k]=c[k]);
 if(p.includes('borderTopWidth')){a.style.borderWidth=c.borderTopWidth;a.style.borderStyle=c.borderTopStyle;a.style.borderColor=c.borderTopColor}return a}
function freccia(id,segno,f,l){const b=btn('pa-fr','',f,l),o=q('#'+id);if(o&&o.querySelector('svg'))b.append(o.querySelector('svg').cloneNode(true));else b.textContent=segno;return copia(o,b,['width','height','color'])}
function tendina(o,i,id){const velo=$('div','pa-velo'),f=$('div','pa-foglio'),g=$('div','pa-num');velo.onclick=e=>{if(e.target===velo)velo.remove()};
 o.capitoli.forEach((c,k)=>{const b=btn(k===i?'pa-sel':'',c.n??k+1,()=>leggi(id,k));g.append(b)});
 f.append($('div','pa-maniglia'),$('h4',null,titolo(id)[0]),g);velo.append(f);box.append(velo)}
/* barra: stessi margini di quella della Bibbia, compreso il comando «Abbassa la barra» */
function barra(){const bar=$('div','pa-bar');copia('#bar',bar,['paddingTop','paddingBottom','height','boxSizing','alignItems']);return bar}
/* il testo parte dove parte in Bibbia: 66px più il margine alto di #chapter, che comprende già la tacca */
const misura=w=>{w.style.paddingTop='66px'};
function chiusura(){const x=copia('#navpill',btn('pa-tondo pa-x','✕',chiudi,'Chiudi'),PILLOLA),h=q('#navpill').style.height||getComputedStyle(q('#navpill')).height;
 x.style.width=x.style.height=parseFloat(h)?h:'40px';x.style.padding='0';return x}
const svg=(c,d)=>{const e=$('span',c);e.setAttribute('aria-hidden','true');e.innerHTML=`<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;return e};
/* fine capitolo: gli stessi pulsanti della Bibbia; dopo l'ultimo capitolo si passa all'opera seguente */
function vicino(id,i,n,d){if(i+d>=0&&i+d<n)return{id,i:i+d};const ids=G.flatMap(x=>x[2]),o=ids[ids.indexOf(id)+d];
 return o&&indice&&indice[o]?{id:o,i:d>0?0:indice[o].capitoli-1}:null}
const nome=v=>`${titolo(v.id)[0]} ${v.i+1}`;
let salta=null;
async function leggi(id,i){const mio=++giro;let o;const[w,top]=pagina();w.append($('p',null,'Caricamento…'));
 top.append(btn('pa-pl','Libreria',libreria),btn('pa-pl pa-x','Chiudi',chiudi));
 try{o=await json(`opere/${id}.json`)}catch(e){if(mio!==giro)return;w.lastChild.remove();w.append($('p',null,'Non riesco a caricare questo libro. Controlla la connessione e riprova.'));return}
 if(mio!==giro)return;
 const n=o.capitoli.length;i=Math.max(0,Math.min(n-1,i));const c=o.capitoli[i],t=titolo(id);ricorda({id,i});
 w.textContent='';w.classList.add('pa-leggi');
 const bar=barra();
 const pill=copia('#navpill',$('div','pa-nav'),PILLOLA);
 const prev=freccia('prev','‹',()=>leggi(id,i-1),'Capitolo precedente'),next=freccia('next','›',()=>leggi(id,i+1),'Capitolo successivo');prev.disabled=!i;next.disabled=i===n-1;
 const tit=copia('#titlebtn',btn('pa-tit',`${t[0]} ${c.n??i+1}`,()=>tendina(o,i,id),'Scegli il capitolo'),['fontFamily','fontSize','fontWeight','color']);
 pill.append(prev,tit,next);
 const lib=copia('#navpill',btn('pa-tondo','',libreria,'Libreria'),PILLOLA);lib.innerHTML=ICONA+'<span class="pa-nome">Libreria</span>';lib.style.padding=innerWidth<761?'0 14px':'0 12px';if(q('#padribtn'))['fontSize','fontWeight','color','letterSpacing'].forEach(k=>lib.style[k]=getComputedStyle(q('#padribtn'))[k]);
 bar.append(pill,lib,chiusura());
 const a=copia('#chapter',$('article'),['paddingLeft','paddingRight','paddingTop','maxWidth']);
 const r=q('#chapter');const metti=(el,da)=>{a.append(copia(da,el,TESTO));return el};
 metti($('div',null,'Padri apostolici'),r&&r.firstElementChild);
 metti($('h2',null,t[0]),'#chapter h1');
 metti($('div',null,`Capitolo ${c.n??i+1}`),r&&r.querySelector('h1')&&r.querySelector('h1').nextElementSibling);
 if(c.titolo)metti($('h3',null,c.titolo),'#chapter h2.sec');
 const p=metti($('p'),'#chapter .para');
 c.versetti.forEach(v=>p.append(copia('#chapter sup.vn',$('sup',null,v.n),['fontFamily','fontSize','fontWeight','color','marginRight','verticalAlign']),v.testo+' '));
 box.append(bar,$('div','pa-sotto'));w.append(a);
 /* la barra ha già il margine della tacca: lo spazio sopra il testo si misura su di lei */
 misura(w);
 const dopo=vicino(id,i,n,1),prima=vicino(id,i,n,-1),pg=$('div','pager');
 if(dopo){const b=btn('pg-next','',()=>leggi(dopo.id,dopo.i)),sp=$('span');sp.append($('small',null,'Continua con'),$('b',null,nome(dopo)));b.append(sp,svg('pg-arr','M5 12h14M13 6l6 6-6 6'));pg.append(b)}
 if(prima)pg.append(btn('pg-prev','‹\u00a0 '+nome(prima),()=>leggi(prima.id,prima.i),'Capitolo precedente: '+nome(prima)));
 w.append(pg);salta=d=>{const v=d>0?dopo:prima;if(v)leggi(v.id,v.i)}}
const tutto=document.getElementById('offall'),base=document.getElementById('offbtn');
if(base){const b=btn('btn rowbtn','Padri apostolici (circa 1 MB)',()=>scarica(b));b.id='offpadri';base.after(b);
 b.style.setProperty('--mi',getComputedStyle(base).getPropertyValue('--mi'));
 if(tutto)tutto.addEventListener('click',()=>scarica(b))}
const ver=document.getElementById('verbtn');
if(ver){const b=btn('ibtn pillb','',apri,'Padri apostolici');b.id='padribtn';
 b.innerHTML=ICONA+'<span class="pa-nome">Libreria</span>';const cerca=document.getElementById('searchbtn');
 if(cerca&&cerca.parentElement.id==='pcap')cerca.after(b);else ver.after(b);
 const o=$('style');o.textContent='#bar #padribtn{order:1;flex:none;min-width:40px;justify-content:center}@media(min-width:761px){#bar #padribtn{order:0}#pcap #padribtn{width:40px}}';document.head.append(o)}
})();

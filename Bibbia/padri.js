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
const $=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=(c,x,f,l)=>{const b=$('button',c,x);b.type='button';b.onclick=f;if(l)b.setAttribute('aria-label',l);return b};
async function json(p){let c,r;try{c=await caches.open(CASSA)}catch(e){}
 try{r=await fetch(BASE+p);if(r.ok){if(c)await c.put(BASE+p,r.clone())}else r=null}catch(e){r=null}
 r=r||(c&&await c.match(BASE+p));if(!r)throw Error(p);return r.json()}
const ricorda=v=>{try{localStorage.setItem('padri-pos',JSON.stringify(v))}catch(e){}};
const ultimo=()=>{try{return JSON.parse(localStorage.getItem('padri-pos'))}catch(e){return null}};
let box,indice,filtro=null;
const css=$('style');css.textContent=`
#padri{position:fixed;inset:0;z-index:1000;background:var(--bg);color:var(--ink);overflow:auto;font-family:var(--ui);padding:env(safe-area-inset-top) 0 calc(env(safe-area-inset-bottom) + 40px)}
#padri button{font:inherit;color:inherit;border:0;background:none;cursor:pointer}
#padri .pa-w{max-width:1100px;margin:auto;padding:0 18px}#padri .pa-top{position:sticky;top:0;background:var(--bg);display:flex;gap:8px;align-items:center;padding:12px 0;z-index:1}
#padri .pa-pl{background:var(--card);border:1px solid var(--line);border-radius:99px;min-height:40px;padding:0 14px;white-space:nowrap}
#padri .pa-pl[aria-pressed=true]{background:var(--ink);color:var(--bg)}#padri .pa-x{margin-left:auto}
#padri h1{font-size:26px;margin:8px 0 14px}#padri .pa-chips{display:flex;gap:8px;overflow-x:auto;padding-bottom:16px}
#padri .pa-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:14px}
#padri .pa-cv{aspect-ratio:2/3;border-radius:10px;color:#fff;container-type:inline-size;display:flex;flex-direction:column;text-align:left;padding:0;overflow:hidden;box-shadow:0 8px 18px -10px rgba(0,0,0,.5)}
#padri .pa-cv span{display:flex;flex-direction:column;height:100%;box-sizing:border-box;padding:9cqw}#padri .pa-cv b{font-size:13.5cqw;letter-spacing:-.04em}#padri .pa-cv em{font-style:normal;font-size:max(10px,9cqw);margin-top:4px}#padri .pa-cv small{margin-top:auto;font-size:max(9px,8cqw);line-height:1.45}
#padri article{max-width:680px;margin:auto;font-family:var(--serif)}#padri article h2{font-size:36px;margin:20px 0 2px}#padri article h3{font-size:20px}
#padri article p{font-size:19px;line-height:1.85}#padri sup{color:var(--accent);font:700 11px var(--ui);margin-right:4px}`;
document.head.append(css);
function apri(){if(!box){box=$('div');box.id='padri';box.setAttribute('role','dialog');box.setAttribute('aria-label','Padri apostolici');document.body.append(box)}box.hidden=false;box.style.display='';libreria()}
const chiudi=()=>{box.style.display='none'};
function pagina(){box.textContent='';box.scrollTop=0;const w=$('div','pa-w'),top=$('div','pa-top');w.append(top);box.append(w);return [w,top]}
async function libreria(){const[w,top]=pagina();top.append(btn('pa-pl pa-x','Chiudi',chiudi));
 w.append($('h1',null,'Padri apostolici'));
 try{indice=indice||Object.fromEntries((await json('indice.json')).opere.map(o=>[o.id,o]))}catch(e){w.append($('p',null,'Non riesco a caricare i libri. Controlla la connessione e riprova.'));return}
 const u=ultimo();if(u&&indice[u.id])top.prepend(btn('pa-pl',`Riprendi: ${titolo(u.id)[0]}`,()=>leggi(u.id,u.i)));
 const chips=$('div','pa-chips'),g=$('div','pa-g');
 [['Tutti'],...G].forEach(([n])=>{const k=n==='Tutti'?null:n,b=btn('pa-pl',n,()=>{filtro=k;libreria()});b.setAttribute('aria-pressed',filtro===k);chips.append(b)});
 G.filter(x=>!filtro||x[0]===filtro).forEach(([,col,ids])=>ids.filter(id=>indice[id]).forEach(id=>{const t=titolo(id),b=btn('pa-cv','',()=>leggi(id,0)),s=$('span'),m=$('small');b.style.background=col;
  m.append(t[2],$('br'),indice[id].data||'');s.append($('b',null,t[0]),$('em',null,t[1]),m);b.append(s);g.append(b)}));
 w.append(chips,g)}
async function leggi(id,i){let o;const[w,top]=pagina();
 try{o=await json(`opere/${id}.json`)}catch(e){top.append(btn('pa-pl','Libreria',libreria));w.append($('p',null,'Non riesco a caricare questo libro. Controlla la connessione e riprova.'));return}
 const n=o.capitoli.length;i=Math.max(0,Math.min(n-1,i));const c=o.capitoli[i],t=titolo(id);ricorda({id,i});
 const sel=$('select','pa-pl');sel.setAttribute('aria-label','Capitolo');o.capitoli.forEach((x,k)=>sel.add(new Option(`Cap. ${x.n??k+1}`,k,false,k===i)));sel.onchange=()=>leggi(id,+sel.value);
 const prev=btn('pa-pl','‹',()=>leggi(id,i-1),'Capitolo precedente'),next=btn('pa-pl','›',()=>leggi(id,i+1),'Capitolo successivo');prev.disabled=!i;next.disabled=i===n-1;
 top.append(prev,sel,next,btn('pa-pl','Libreria',libreria),btn('pa-pl pa-x','✕',chiudi,'Chiudi'));
 const a=$('article'),p=$('p');a.append($('h2',null,t[0]),$('div',null,`Capitolo ${c.n??i+1}`));if(c.titolo)a.append($('h3',null,c.titolo));
 c.versetti.forEach(v=>p.append($('sup',null,v.n),v.testo+' '));a.append(p);w.append(a)}
const ver=document.getElementById('verbtn');
if(ver){const b=btn('ibtn pillb','',apri,'Padri apostolici');b.id='padribtn';
 b.innerHTML='<svg viewBox="0 0 24 24" style="fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round"><path d="M4 4h3v16H4zM9.5 6h3v14h-3zM15 6.8l3-.8 3.2 13.2-3 .8z"/></svg>';const cerca=document.getElementById('searchbtn');
 if(cerca&&cerca.parentElement.id==='pcap')cerca.after(b);else ver.after(b);
 const o=$('style');o.textContent='#bar #padribtn{order:1;flex:none;min-width:40px;justify-content:center}@media(min-width:761px){#bar #padribtn{order:0}#pcap #padribtn{width:40px}}';document.head.append(o)}
})();

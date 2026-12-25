/* Barra in basso sul telefono: la bolla sta sempre sotto la voce aperta, e scorre dalla voce di prima a quella nuova.
   Per tornare indietro: togliere <script src=tabbar.js> dalle due pagine (e dall'elenco in sw.js). */
(()=>{
const bar=document.querySelector('#tabbar,#mbar');
if(!bar)return;
const tel=matchMedia('(max-width:760px)'),tasti=[...bar.querySelectorAll(':scope>button')];
const ALTO=50,BORDO=6,SPAZIO=2,ICONA=24;
const B='#'+bar.id+'#'+bar.id+'.tbx';
const css=document.createElement('style');
css.textContent=`@media (max-width:760px){
${B}{gap:${SPAZIO}px;padding:0 ${BORDO}px;}
#tbb{display:none}
${B}>#tbb{display:block;position:absolute;left:0;top:50%;height:${ALTO}px;margin-top:-${ALTO/2}px;width:var(--tw,0px);transform:translate3d(var(--tx,0px),0,0);border-radius:999px;background:color-mix(in srgb,var(--accent) 12%,var(--bg));pointer-events:none}
${B} button{position:relative;z-index:1;flex:none;box-sizing:border-box;justify-content:flex-start;width:var(--w);min-width:0;padding:0 0 0 var(--pl);overflow:hidden;background:transparent}
${B} button.on{justify-content:flex-start;padding:0 0 0 16px;background:transparent}
${B} button .tl{flex:none;max-width:none;margin:0 0 0 8px;opacity:0}
${B} button.on .tl{max-width:none;margin:0 0 0 8px;opacity:1}
${B},${B}>#tbb,${B} button,${B} button .tl{transition:none!important}
}`;
document.head.append(css);
const bolla=document.createElement('span');bolla.id='tbb';bolla.setAttribute('aria-hidden','true');bar.prepend(bolla);

const attiva=()=>tasti.findIndex(b=>b.classList.contains('on'));
const R=document.documentElement,calma=matchMedia('(prefers-reduced-motion:reduce)');
const KEY='bibbia:tab';
let ultima=null;
const coperta=()=>R.classList.contains('arrivo')||R.classList.contains('riprendo');
/* solo disegno: icone e schermata sono gia' al loro posto, si muove soltanto la bolla */
function scivola(da,i,w,largo){
 if(calma.matches||!bolla.animate)return;
 /* parte centrata sulla voce di prima, senza uscire dalla barra */
 const fine=BORDO+i*(w+SPAZIO),massimo=bar.clientWidth-BORDO-largo;
 const inizio=Math.max(BORDO,Math.min(massimo,BORDO+da*(w+SPAZIO)+(da>i?0:w-largo)));
 const x=v=>'translate3d('+v+'px,0,0)';
 const moti=[bolla.animate([{transform:x(inizio)},{transform:x(fine)}],{duration:460,easing:'cubic-bezier(.45,.05,.25,1)',fill:'backwards'}),
  tasti[i].querySelector('.tl').animate([{opacity:0},{opacity:1}],{duration:200,delay:240,fill:'backwards'})];
 /* si parte solo dopo che la schermata e' stata disegnata: altrimenti il movimento si perde nel caricamento */
 moti.forEach(m=>m.pause());
 requestAnimationFrame(()=>requestAnimationFrame(()=>moti.forEach(m=>m.play())));
}
function disponi(){
 if(!tel.matches){bar.classList.remove('tbx');return}
 bar.classList.add('tbx');
 const i=attiva();if(i<0)return;
 const testo=tasti.map(b=>b.querySelector('.tl').scrollWidth);
 if(!testo[i])return;
 const largo=16+ICONA+8+testo[i]+16;
 /* sugli schermi stretti le voci chiuse si stringono un poco, per non uscire dalla barra */
 const w=Math.max(40,Math.min(52,Math.floor((innerWidth-28-2*BORDO-SPAZIO*(tasti.length-1)-largo)/(tasti.length-1))));
 tasti.forEach((b,k)=>{b.style.setProperty('--w',(k===i?largo:w)+'px');b.style.setProperty('--pl',(w-ICONA)/2+'px');});
 bar.style.setProperty('--tx',BORDO+i*(w+SPAZIO)+'px');
 bar.style.setProperty('--tw',largo+'px');
 if(coperta())return;
 if(ultima!==null&&ultima!==i)scivola(ultima,i,w,largo);
 ultima=i;
}
/* arrivo da un'altra pagina: la bolla parte dalla voce di prima, appena la schermata si vede */
function arriva(){
 if(coperta())return;
 let da=null;try{da=sessionStorage.getItem(KEY);sessionStorage.removeItem(KEY)}catch(e){}
 if(da!==null)ultima=+da;
 disponi();
}
new MutationObserver(arriva).observe(R,{attributes:true,attributeFilter:['class']});
addEventListener('pagehide',()=>{const i=attiva();if(tel.matches&&i>=0)try{sessionStorage.setItem(KEY,i)}catch(e){}});
addEventListener('pagereveal',arriva);addEventListener('pageshow',arriva);
const oss=new MutationObserver(disponi);
tasti.forEach(b=>oss.observe(b,{attributes:true,attributeFilter:['class']}));
addEventListener('resize',disponi);tel.addEventListener('change',disponi);
if(document.fonts)document.fonts.ready.then(disponi);
arriva();
})();

/* Barra in basso sul telefono: la pillola sta subito sulla voce aperta, senza scorrere sulle altre.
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
${B}::before{content:"";position:absolute;left:0;top:50%;height:${ALTO}px;margin-top:-${ALTO/2}px;width:var(--tw,0px);transform:translate3d(var(--tx,0px),0,0);border-radius:999px;background:color-mix(in srgb,var(--accent) 12%,var(--bg));pointer-events:none}
${B} button{position:relative;z-index:1;flex:none;box-sizing:border-box;justify-content:flex-start;width:var(--w);min-width:0;padding:0 0 0 var(--pl);overflow:hidden;background:transparent}
${B} button.on{justify-content:flex-start;padding:0 0 0 16px;background:transparent}
${B} button .tl{flex:none;max-width:none;margin:0 0 0 8px;opacity:0}
${B} button.on .tl{max-width:none;margin:0 0 0 8px;opacity:1}
${B},${B}::before,${B} button,${B} button .tl{transition:none!important}
}`;
document.head.append(css);

const attiva=()=>tasti.findIndex(b=>b.classList.contains('on'));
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
}
addEventListener('pageshow',disponi);
const oss=new MutationObserver(disponi);
tasti.forEach(b=>oss.observe(b,{attributes:true,attributeFilter:['class']}));
addEventListener('resize',disponi);tel.addEventListener('change',disponi);
if(document.fonts)document.fonts.ready.then(disponi);
disponi();
})();

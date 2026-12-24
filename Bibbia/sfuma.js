/* Sfumatura sotto la barra in alto, come nella colonna destra della Home: il contenuto che scorre
   si dissolve invece di essere tagliato. Per tornare indietro: togliere <script src=sfuma.js> dalle due pagine. */
(()=>{
const H=36;
const storia=location.pathname.includes('/storia/');
const css=document.createElement('style');
css.textContent=`
.sfuma-m{-webkit-mask-image:linear-gradient(transparent,#000 var(--sf));mask-image:linear-gradient(transparent,#000 var(--sf))}
#sfuma{position:fixed;z-index:8;height:${H}px;pointer-events:none;opacity:0;background:linear-gradient(var(--bg),transparent)}
html.sfuma-on header{border-bottom-color:transparent}
@media print{#sfuma{display:none}}`;
document.head.append(css);
const velo=document.createElement('div');velo.id='sfuma';velo.setAttribute('aria-hidden','true');document.body.append(velo);

const scorre=e=>/auto|scroll/.test(getComputedStyle(e).overflowY);
function aggiorna(){
 const barra=document.querySelector(storia?'header':'#bar');
 const aree=storia?[document.querySelector('main')]:['reader','home'].map(id=>document.getElementById(id));
 let pagina=null;
 for(const a of aree){
  if(!a)continue;
  /* riquadro che scorre da solo (tablet e computer): si sfuma il riquadro stesso */
  const n=scorre(a)?Math.min(Math.max(a.scrollTop,0),H):0;
  a.classList.toggle('sfuma-m',n>0);a.style.setProperty('--sf',n+'px');
  /* scorre tutta la pagina (telefono, Storia): serve un velo appena sotto la barra */
  if(!scorre(a)&&a.offsetWidth)pagina=a;
 }
 const n=pagina?Math.min(Math.max(scrollY,0),H):0;
 velo.style.opacity=n/H;
 document.documentElement.classList.toggle('sfuma-on',n>0);
 if(n&&barra){const r=pagina.getBoundingClientRect();
  velo.style.top=barra.getBoundingClientRect().bottom+'px';velo.style.left=r.left+'px';velo.style.width=r.width+'px'}
}
let attesa=0;
const poi=()=>{if(!attesa)attesa=requestAnimationFrame(()=>{attesa=0;aggiorna()})};
addEventListener('scroll',poi,{capture:true,passive:true});
addEventListener('resize',poi);addEventListener('pageshow',poi);
new MutationObserver(poi).observe(document.body,{attributes:true,attributeFilter:['class','data-view']});
poi();
})();

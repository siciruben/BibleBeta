/* Mappa e 3D nella stessa pagina. 3d.html si apre in un riquadro sotto il pannello e i pulsanti della mappa:
   ricerca, filtri e itinerari valgono in entrambe le viste. Dentro Gerusalemme i suoi comandi stanno nella colonna di destra. */
'use strict';
window.creaViste = function (M) {
  const { S, byId } = M;
  const mu = lo => (lo + 180) / 360, mv = la => { const s = Math.sin(la * Math.PI / 180); return .5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); };
  const lon = u => u * 360 - 180, lat = v => Math.atan(Math.sinh(Math.PI * (1 - 2 * v))) * 180 / Math.PI;
  const largo = () => matchMedia('(min-width:820px)').matches;
  const km = z => Math.max(8, Math.min(2200, 40075 * .84 * S.W / (256 * 2 ** z)));      // ingrandimento della mappa -> distanza in 3D
  const zeta = d => Math.log2(40075 * .84 * S.W / (256 * d));
  const centro = () => { const p = M.pad(); return { x: (S.W + p.l - p.r) / 2, y: (S.H + p.t - p.b) / 2 }; };      // parte libera dal pannello

  let vista = 'mappa', tre = null, partenza = null, pannelloPrima = false, attesa = 0;

  const barra = document.createElement('div');
  barra.id = 'vsw'; barra.setAttribute('role', 'group'); barra.setAttribute('aria-label', 'Vista');
  for (const [k, n] of [['mappa', 'Mappa'], ['tre', '3D']]) {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.v = k; b.textContent = n; b.setAttribute('aria-pressed', k === vista);
    b.onclick = () => passa(k); barra.append(b);
  }
  document.getElementById('app').append(barra);

  const stile = document.createElement('style');
  stile.textContent = `.vframe{transition:opacity .35s ease}
#vsw button.carica{animation:vcarica .9s ease-in-out infinite alternate}
@keyframes vcarica{to{opacity:.55}}`;
  document.head.append(stile);


  const riquadro = (src, titolo) => { const f = document.createElement('iframe'); f.className = 'vframe'; f.title = titolo; f.src = src;
    document.getElementById('map').after(f); return f; };
  /* quando la vista nel riquadro e' pronta */
  const pronta = (f, nome, fai) => { clearInterval(attesa); attesa = setInterval(() => {
    if (!f.isConnected) return clearInterval(attesa);
    const w = f.contentWindow; if (w && w[nome]) { clearInterval(attesa); fai(w); } }, 100); };

  /* margini lasciati dal pannello e dalla barra in basso, per le scritte dentro il riquadro */
  function margini() {
    const f = tre, d = f && f.contentDocument; if (!d || !d.documentElement) return;
    const p = M.pad(), sinistra = largo() && !document.body.classList.contains('phidden') ? 420 : 12;
    const sotto = largo() ? 0 : document.getElementById('mbar').offsetHeight;
    const cs = getComputedStyle(document.body);
    for (const n of ['--accent', '--accent-ink', '--bg', '--ink', '--line']) d.documentElement.style.setProperty(n, cs.getPropertyValue(n));
    d.documentElement.style.setProperty('--sx', sinistra + 'px');
    d.documentElement.style.setProperty('--giu', sotto + 'px');
  }

  /* il nome di un luogo in 3D: 0 nascosto, 1 come sulla mappa, 2 sempre visibile (scelto o di un itinerario) */
  const mostra = id => { const p = byId.get(id); if (!p) return 1;
    if (M.forced(p)) return 2;
    return M.placeVisible(p) && M.scelto(p) ? 1 : 0; };

  /* tocco su un nome in 3D: si apre la scheda del luogo, senza muovere la vista */
  const scegli = id => { const p = byId.get(id); if (p) M.selectPlace(p, { fly: false }); };

  function vai(u, v, z, ms) {
    const s = S.sel && S.sel.ll && S.sel.c !== 'r' && Math.abs(S.sel.x - u) < 1e-7 && Math.abs(S.sel.y - v) < 1e-7;
    if (vista === 'tre') {
      const w = tre && tre.contentWindow; if (!w || !w.__tre) return;
      w.__tre.vai(u, v, s ? 45 : km(z), centro(), ms);
      partenza = null;
    }
  }

  function apriTre(u, v, d) {
    if (!tre) {
      tre = riquadro(`3d.html?dentro=45#${lon(u).toFixed(4)}_${lat(v).toFixed(4)}_${Math.round(d)}`, 'Mappa in 3D');
    } else tre.hidden = false;
    const f = tre;
    f.style.opacity = '0'; f.style.pointerEvents = 'none';          // sotto resta la mappa finche' il 3D non e' completo
    barra.querySelector('[data-v="tre"]').classList.add('carica');
    pronta(f, '__tre', w => {
      w.__tre.mostra = mostra; w.__tre.scegli = scegli; margini();
      const T3 = w.__tre, arrivo = T3.posa();                       // inclinazione e direzione a cui tornare
      partenza = null;
      /* finito quando tutto e' coperto e il dettaglio e' arrivato, o dopo un tempo massimo */
      const quando = (max, poi) => { const inizio = Date.now(); let coperto = 0; clearInterval(attesa);
        attesa = setInterval(() => {
          const n = w.__pronta3d, ora = Date.now();
          if (n && !coperto) coperto = ora;
          if (n !== 2 && !(coperto && ora - coperto > 2000) && ora - inizio < max) return;
          clearInterval(attesa); poi();
        }, 100); };
      T3.vai(u, v, d, centro(), 0);                                 // prima si scarica cio' che si vedra' alla fine
      quando(9000, () => {
        const alto = { u: S.u, v: S.v, d: T3.scala() * 40075 * .8387 / (256 * 2 ** S.z) };     // stessa inquadratura della mappa piana
        T3.posa({ pitch: 1.5, yaw: 0 }); T3.vai(alto.u, alto.v, alto.d, { x: S.W / 2, y: S.H / 2 }, 0);
        quando(4000, () => {
          f.style.opacity = ''; barra.querySelector('[data-v="tre"]').classList.remove('carica');
          attesa = setTimeout(() => {                                // finita la dissolvenza
            f.style.pointerEvents = ''; f.dataset.pronta = '1'; aspetto('tre'); w.focus();
            T3.inclina(u, v, d, centro(), arrivo, 1600);
          }, 380);
        });
      });
    });
  }
  /* classi e pulsanti della vista: per il 3D cambiano solo quando si vede davvero */
  function aspetto(k) {
    document.body.classList.toggle('vista', k !== 'mappa');
    document.body.classList.toggle('vista-tre', k === 'tre');
    bussola.hidden = k === 'mappa';          // la mappa piana ha sempre il nord in alto
    piega.hidden = k !== 'tre';
    if (k !== 'mappa') requestAnimationFrame(ago);
  }
  /* dove si sta guardando nella vista aperta */
  function qui() {
    if (vista === 'tre' && tre && tre.contentWindow.__tre) { const c = centro(), p = tre.contentWindow.__tre.sotto(c.x, c.y); return { u: p.u, v: p.v, d: tre.contentWindow.__tre.cam.dist }; }
    const c = centro(), s = 256 * 2 ** S.z; return { u: S.u + (c.x - S.W / 2) / s, v: S.v + (c.y - S.H / 2) / s, d: km(S.z) };
  }

  /* pulsanti del 3D nella colonna di destra */
  const $id = i => document.getElementById(i), tre3 = () => tre && tre.contentWindow.__tre;
  const acceso = (b, on) => b.setAttribute('aria-pressed', on);
  let video = null;
  $id('cine').onclick = () => { const T = tre3(); if (!T) return;
    T.suCinema = on => acceso($id('cine'), on);
    T.cinema($id('cine').getAttribute('aria-pressed') !== 'true'); tre.contentWindow.focus(); };
  $id('nomi').onclick = () => { const T = tre3(); if (T) acceso($id('nomi'), T.nomi()); };
  const tasto = on => { const b = $id('rec'); b.classList.toggle('on', on); acceso(b, on); b.title = on ? 'Ferma e salva' : 'Registra video'; b.setAttribute('aria-label', b.title); };
  async function salva() {
    const v = video; video = null; tasto(false);
    const nome = `mappa-${new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-')}.${v.est}`;
    const fine = v.ferma();
    let file = null;            // la finestra «Salva» va chiesta subito, mentre il tocco vale ancora
    if (window.showSaveFilePicker) try { file = await showSaveFilePicker({ suggestedName: nome, types: [{ description: 'Video', accept: { [v.tipo]: ['.' + v.est] } }] }); } catch (e) {}
    const blob = await fine;
    if (file) { const w = await file.createWritable(); await w.write(blob); await w.close(); return; }
    const f = new File([blob], nome, { type: v.tipo });
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) try { await navigator.share({ files: [f] }); return; } catch (e) {}
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  $id('rec').onclick = () => {
    if (video) return salva();
    const T = tre3(); if (!T) return;
    try { video = T.registra(); tasto(true); tre.contentWindow.focus(); } catch (e) { alert('Questo browser non riesce a registrare il video.'); }
  };

  function passa(k) {
    if (k === vista) return;
    if (video) salva();
    const da = vista, dove = qui();
    /* in 3D: il nome scelto e' tra quelli sullo schermo? */
    const inVista = da === 'tre' && !!(S.sel && tre && tre.contentWindow.__tre && tre.contentWindow.__tre.aSchermo(S.sel.id));
    clearInterval(attesa);
    if (da === 'tre' && tre && tre.contentWindow.__tre) partenza = { ...dove, mossa: tre.contentWindow.__tre.mossa() };
    M.tool('');
    vista = 'mappa';                        // mentre si cambia, flyTo muove solo la mappa
    /* la mappa segue solo se nell'altra vista ci si e' spostati */
    if (dove && da === 'tre' && partenza && partenza.mossa) M.flyTo(dove.u, dove.v, zeta(dove.d), 0);
    if (tre) tre.hidden = true;
    const qua = dove || qui();
    vista = k;
    barra.querySelector('[data-v="tre"]').classList.remove('carica');
    aspetto(k === 'tre' ? 'mappa' : k);
    for (const b of barra.children) b.setAttribute('aria-pressed', b.dataset.v === k);
    document.getElementById('layers').hidden = true; document.getElementById('lbtn').setAttribute('aria-expanded', false); document.getElementById('lbtn').setAttribute('aria-pressed', false);
    if (k === 'tre') apriTre(qua.u, qua.v, qua.d);
    if (k === 'mappa') M.draw();
  }

  /* bussola: l'ago rosso segna il nord; premendola ci si gira verso nord */
  const bussola = document.getElementById('bussola'), lancetta = document.getElementById('ago');
  const aperta = () => vista === 'tre' ? tre.contentWindow.__tre : null;
  let giro = 0;
  function ago() {
    cancelAnimationFrame(giro);
    if (vista === 'mappa') return;
    const a = aperta(); if (a && a.rotta) lancetta.setAttribute('transform', `rotate(${(-a.rotta() * 180 / Math.PI).toFixed(1)} 12 12)`);
    if (a && a.dallAlto) { const testo = a.dallAlto() ? '3D' : '2D';
      if (piega.textContent !== testo) { piega.textContent = testo; piega.title = testo === '3D' ? 'Inclina la vista' : 'Guarda dall’alto'; piega.setAttribute('aria-label', piega.title); } }
    giro = requestAnimationFrame(ago);
  }
  /* 2D / 3D: la scritta dice cosa si ottiene premendo (2D = dall'alto, 3D = inclinata), anche se si inclina con le dita */
  const piega = document.getElementById('piega');
  piega.onclick = () => { const a = aperta(); if (a && a.piega) a.piega(); };
  bussola.onclick = () => { const a = aperta(); if (a && a.nord) a.nord(); };

  /* W A S D e frecce valgono anche dopo aver usato il pannello o i pulsanti (non mentre si scrive) */
  for (const tipo of ['keydown', 'keyup']) addEventListener(tipo, e => {
    if (vista === 'mappa' || e.ctrlKey || e.metaKey || e.altKey || !/^(Key[WASD]|Arrow(Up|Down|Left|Right)|Shift(Left|Right)|Space|Key[VFE])$/.test(e.code)) return;
    if (tipo === 'keydown' && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (!inCitta && /^(Space|Key[VFE])$/.test(e.code)) return;
    const w = tre.contentWindow;
    if (!e.code.startsWith('Shift')) { e.preventDefault(); e.stopPropagation(); }
    w.dispatchEvent(new w.KeyboardEvent(tipo, { code: e.code, key: e.key, shiftKey: e.shiftKey, bubbles: true, cancelable: true }));
  }, true);

  /* + e − nella vista 3D muovono la camera */
  for (const [id, f] of [['zin', .6], ['zout', 1.7]]) {
    const b = document.getElementById(id), mappa = b.onclick;
    b.onclick = e => { if (vista === 'tre') { const w = tre.contentWindow; if (w.__tre) w.__tre.zoom(f); } else mappa.call(b, e); };
  }
  /* ---------- Gerusalemme: comandi nella colonna di destra, con lo stile della mappa ----------
     I pulsanti comandano quelli (nascosti) di 3d.html. */
  let inCitta = false;
  const svg = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const doc = () => tre && tre.contentDocument, q = s => doc() && doc().querySelector(s);
  const pop = document.createElement('div'); pop.id = 'jpop'; pop.hidden = true;
  pop.innerHTML = '<span></span><input type="range"><output></output>';
  const [nomePop, cursore, valore] = pop.children;
  let aperto = '';
  const chiudi = () => { pop.hidden = true; aperto = ''; };
  const testoOra = h => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round(h % 1 * 60)).padStart(2, '0')}`;
  const testo = () => valore.textContent = aperto === 'jora' ? testoOra(+cursore.value) : Math.round(cursore.value * 3.6) + ' km/h';
  const cursoreDi = id => q(id === 'jora' ? '#oraGiorno' : '#corsa input');
  function apri(b) {
    if (aperto === b.id) return chiudi();
    const s = cursoreDi(b.id); if (!s) return;
    aperto = b.id; nomePop.textContent = b.id === 'jora' ? 'Ora' : 'Corsa';
    for (const a of ['min', 'max', 'step', 'value']) cursore[a] = s[a];
    cursore.setAttribute('aria-label', b.title); testo(); pop.hidden = false;
    const r = b.getBoundingClientRect(), o = document.getElementById('app').getBoundingClientRect();
    pop.style.top = r.top - o.top + 'px'; pop.style.right = o.right - r.left + 8 + 'px';
  }
  cursore.oninput = () => { const s = cursoreDi(aperto); if (!s) return; s.value = cursore.value;
    s.dispatchEvent(new tre.contentWindow.Event('input', { bubbles: true })); testo(); };
  let avviso = 0;
  function cambiaVista(b) {
    const t = q('#viste button'); if (!t) return; chiudi(); t.click(); tre.contentWindow.focus();
    const nome = t.textContent.replace('↻', '').trim(); b.title = 'Visuale: ' + nome; b.setAttribute('aria-label', b.title);
    nomePop.textContent = nome; pop.classList.add('solo'); pop.hidden = false;
    const r = b.getBoundingClientRect(), o = document.getElementById('app').getBoundingClientRect();
    pop.style.top = r.top - o.top + 'px'; pop.style.right = o.right - r.left + 8 + 'px';
    clearTimeout(avviso); avviso = setTimeout(() => { pop.hidden = true; pop.classList.remove('solo'); }, 1400);
  }
  const tasti = [['jguida', 'Guida', 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v13'],
    ['jora', 'Ora del giorno', 'M12 3a9 9 0 1 0 .01 0M12 7v5l3 2'],
    ['jcorsa', 'Velocità di corsa', 'M14 4.5a1.5 1.5 0 1 0 .01 0M7 21l3-5 3 2v4M10 16l1-6 4 1 2 3h3M11 10l-3 1-1 3'],
    ['jvista', 'Cambia visuale', 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 .01 0'],
    ['jesci', 'Esci da Gerusalemme', 'M15 5l-7 7 7 7']];
  for (const [id, nome, d] of tasti) {
    const b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'cb solocitta';
    b.title = nome; b.setAttribute('aria-label', nome); b.innerHTML = svg(d);
    b.onclick = () => {
      if (id === 'jora' || id === 'jcorsa') { clearTimeout(avviso); pop.classList.remove('solo'); return apri(b); }
      if (id === 'jvista') return cambiaVista(b);
      chiudi(); const t = q(`[data-cmd=${id === 'jesci' ? 'uscita' : 'guida'}]`); if (t) t.click(); tre.contentWindow.focus();
    };
    document.getElementById(id === 'jesci' ? 'app' : 'ctl').append(b);
  }
  document.getElementById('app').append(pop);
  setInterval(() => {
    const c = vista === 'tre' && q('#comandiJerusalem'), si = !!c && !c.hidden;
    if (si === inCitta) return;
    inCitta = si; document.body.classList.toggle('citta', si); chiudi();
    if (si) document.getElementById('layers').hidden = true;
  }, 200);
  const stileCitta = document.createElement('style');
  stileCitta.textContent = `.solocitta{display:none!important}
body.citta #ctl .solocitta{display:grid!important}
body.citta #ctl :is(#bussola,#piega,#home,#lbtn,#rec){display:none!important}
body.citta #ctl #nomi{order:1}body.citta #ctl #jguida{order:2}body.citta #ctl #cine{order:3}
body.citta #ctl #jora{order:4}body.citta #ctl #jcorsa{order:5}body.citta #ctl #jvista{order:6}
body.citta #app #jesci{display:grid!important;position:absolute;z-index:6;width:42px;height:42px;left:12px;top:calc(env(safe-area-inset-top) + 68px + var(--topx,0px))}
body.citta #eraflag{display:none!important}
@media(min-width:820px){body.citta #app #jesci{left:420px;top:calc(env(safe-area-inset-top) + 23px + var(--topx,0px))}body.citta.phidden #app #jesci{left:74px}}
#jpop{position:absolute;z-index:7;box-sizing:border-box;width:min(290px,calc(100vw - 80px));height:42px;display:flex;align-items:center;gap:10px;padding:0 16px;border-radius:21px;background:var(--bg);border:1px solid var(--line);box-shadow:var(--shadow);color:var(--ink);font:600 13px Inter,system-ui,sans-serif;white-space:nowrap}
#jpop[hidden]{display:none}#jpop input{flex:1;min-width:0;accent-color:var(--accent)}
#jpop.solo{width:auto}#jpop.solo input,#jpop.solo output{display:none}`;
  stileCitta.textContent = stileCitta.textContent.replaceAll('body.citta #app ', 'body.citta #app>');
  document.head.append(stileCitta);

  addEventListener('resize', margini);
  new MutationObserver(() => setTimeout(() => { if (vista !== 'mappa') margini(); }, 380)).observe(document.body, { attributes: true, attributeFilter: ['class', 'data-sheet'] });

  return { attiva: () => vista !== 'mappa', vai, passa, ridisegna: () => { const w = vista === 'tre' && tre && tre.contentWindow; if (w && w.__tre) w.__tre.draw(); } };
};

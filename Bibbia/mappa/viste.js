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

  let vista = 'mappa', tre = null, attesa = 0;
  /* passaggio: turno annulla i passi di un cambio interrotto; visto = il 3D e' sullo schermo;
     rif = da dove e' partito il 3D (per sapere se poi ci si e' spostati); incl = come si era inclinati */
  let turno = 0, visto = false, rif = null, incl = { pitch: .55, yaw: 0 };
  const DISSOLVI = 180, INCLINA = 700;

  const barra = document.createElement('div');
  barra.id = 'vsw'; barra.setAttribute('role', 'group'); barra.setAttribute('aria-label', 'Vista');
  for (const [k, n] of [['mappa', 'Mappa'], ['tre', '3D']]) {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.v = k; b.textContent = n; b.setAttribute('aria-pressed', k === vista);
    b.onclick = () => passa(k); barra.append(b);
  }
  document.getElementById('app').append(barra);

  const cvMappa = document.getElementById('map');
  const stile = document.createElement('style');
  stile.textContent = `.vframe{transition:opacity ${DISSOLVI}ms linear}
#vsw button.carica{animation:vcarica .9s ease-in-out infinite alternate}
@keyframes vcarica{to{opacity:.55}}`;
  document.head.append(stile);


  const riquadro = (src, titolo) => { const f = document.createElement('iframe'); f.className = 'vframe'; f.title = titolo; f.src = src;
    document.getElementById('map').after(f); return f; };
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
      const d = s ? 45 : km(z);
      w.__tre.vai(u, v, d, centro(), ms);
      rif = { u, v, d: d * 1000 };
    }
  }

  const api3 = () => tre && tre.contentWindow && tre.contentWindow.__tre;
  function crea() {
    if (tre) return;
    const d = km(S.z);
    tre = riquadro(`3d.html?dentro=45#${lon(S.u).toFixed(4)}_${lat(S.v).toFixed(4)}_${Math.round(d)}`, 'Mappa in 3D');
    tre.style.opacity = '0'; tre.style.pointerEvents = 'none'; tre.tabIndex = -1;
  }
  /* ferma il disegno del 3D quando non si vede (batteria) senza perdere cio' che ha gia' caricato */
  function riposo(si) {
    const w = tre && tre.contentWindow; if (!w) return;
    w.__pausa = si; tre.style.visibility = si ? 'hidden' : '';
    if (!si && w.__tre) w.__tre.draw();
  }
  /* aspetta che il 3D abbia disegnato tutto il terreno visibile; il dettaglio si attende al massimo mezzo secondo,
     e in ogni caso dopo 'max' millisecondi si va avanti */
  function quandoCoperto(mio, max, poi) {
    const inizio = performance.now(); let coperto = 0, giri = 0;
    const passo = () => {
      if (mio !== turno) return;
      const w = tre.contentWindow, T3 = w.__tre, ora = performance.now();
      if (T3 && ++giri > 2) {
        const c = T3.vicino() || (w.__pronta3d > 0 && !w.__buchi);
        if (c && !coperto) coperto = ora;
        if ((c && (w.__pronta3d === 2 || ora - coperto > 500)) || ora - inizio > max) return poi(T3);
      } else if (!T3 && w.__pronta3d === 2) return poi(null);          // 3D non disponibile: si mostra l'avviso
      requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }
  const collega = T3 => { T3.mostra = mostra; T3.scegli = scegli; margini(); };

  /* preparazione in anticipo: a mappa ferma il 3D si carica di nascosto e scarica il terreno di quella zona */
  let ultimo = '', fermo = 0, scaldato = '';
  const risparmio = (navigator.connection && navigator.connection.saveData) || (navigator.deviceMemory || 8) <= 2;
  if (!risparmio) setTimeout(() => setInterval(() => {
    if (vista !== 'mappa' || visto || document.hidden) return;
    const ora = [S.u.toFixed(6), S.v.toFixed(6), S.z.toFixed(2), S.W, S.H].join();
    if (ora !== ultimo) { ultimo = ora; fermo = 0; return; }
    if (++fermo < 2 || scaldato === ora) return;
    crea();
    const w = tre.contentWindow, T3 = w.__tre; if (!T3) return;
    scaldato = ora; collega(T3);
    const mio = ++turno;
    w.__pausa = false; tre.style.visibility = ''; w.__pronta3d = 0;
    T3.piana(S.u, S.v, S.z);
    const inizio = performance.now();
    const fine = () => { if (mio !== turno) return;
      if (w.__pronta3d !== 2 && performance.now() - inizio < 8000) return setTimeout(fine, 250);
      riposo(true); };
    setTimeout(fine, 250);
  }, 400), 1500);

  function apriTre() {
    const mio = ++turno, gia = visto;
    const tasto3 = barra.querySelector('[data-v="tre"]');
    crea();
    clearTimeout(attesa);
    const lampeggia = setTimeout(() => tasto3.classList.add('carica'), 150);
    const entra = T3 => {
      clearTimeout(lampeggia); tasto3.classList.remove('carica');
      tre.style.opacity = '1'; visto = true;
      attesa = setTimeout(() => {                                    // finita la dissolvenza il 3D si inclina
        if (mio !== turno) return;
        tre.style.pointerEvents = ''; tre.dataset.pronta = '1'; cvMappa.style.pointerEvents = '';
        aspetto('tre'); tre.contentWindow.focus();
        if (!T3) return;
        const c = T3.camera();
        rif = { u: c.u, v: c.v, d: c.d };
        T3.transizione(incl, INCLINA, 1);
      }, gia ? 0 : DISSOLVI);
    };
    cvMappa.style.pointerEvents = 'none';        // durante il passaggio la mappa resta ferma, per combaciare
    const prepara = () => {
      if (mio !== turno) return;
      const w = tre.contentWindow;
      if (!w.__tre) {
        if (w.__pronta3d === 2) return entra(null);
        return void setTimeout(prepara, 50);
      }
      collega(w.__tre); riposo(false);
      if (gia) return entra(w.__tre);             // si e' tornati indietro a meta': si riparte da dove si e'
      w.__pronta3d = 0;
      w.__tre.piana(S.u, S.v, S.z);               // stessa inquadratura della mappa piana
      quandoCoperto(mio, 2500, entra);
    };
    prepara();
  }

  /* ritorno: il 3D si raddrizza fino a combaciare con la mappa, poi dissolve */
  function chiudiTre() {
    const mio = ++turno, T3 = api3();
    clearTimeout(attesa);
    const via = () => {
      tre.style.opacity = '0';
      attesa = setTimeout(() => { if (mio !== turno) return; visto = false; riposo(true); cvMappa.style.pointerEvents = ''; }, DISSOLVI);
    };
    tre.style.pointerEvents = 'none'; delete tre.dataset.pronta;
    if (!T3 || !visto) { visto = false; cvMappa.style.pointerEvents = ''; tre.style.opacity = '0'; if (T3) riposo(true); return; }
    const c = T3.camera();
    if (c.pitch < 1.4) incl = { pitch: c.pitch, yaw: c.yaw };
    /* la mappa segue solo se nel 3D ci si e' spostati */
    const mossa = !rif || T3.mossa() || Math.hypot(c.u - rif.u, c.v - rif.v) > 1e-7 || Math.abs(Math.log(c.d / rif.d)) > .02;
    if (mossa) M.flyTo(c.u, c.v, T3.zeta(c.d), 0, false);
    M.draw();
    cvMappa.style.pointerEvents = 'none';
    T3.transizione({ u: S.u, v: S.v, d: T3.distanza(S.z), pitch: Math.PI / 2, yaw: 2 * Math.PI * Math.round(c.yaw / (2 * Math.PI)) }, INCLINA, .02);
    attesa = setTimeout(() => { if (mio === turno) via(); }, INCLINA + 60);
  }

  /* classi e pulsanti della vista: per il 3D cambiano solo quando si vede davvero */
  function aspetto(k) {
    document.body.classList.toggle('vista', k !== 'mappa');
    document.body.classList.toggle('vista-tre', k === 'tre');
    bussola.hidden = k === 'mappa';          // la mappa piana ha sempre il nord in alto
    piega.hidden = k !== 'tre';
    if (k !== 'mappa') requestAnimationFrame(ago);
  }
  /* pulsanti del 3D nella colonna di destra */
  const $id = i => document.getElementById(i), tre3 = () => tre && tre.contentWindow.__tre;
  const acceso = (b, on) => b.setAttribute('aria-pressed', on);
  let video = null;
  $id('cine').onclick = () => { const T = tre3(); if (!T) return;
    T.suCinema = on => { acceso($id('cine'), on); document.body.classList.toggle('in-cinema', on); };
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
  /* registrazione: conto alla rovescia di 3 secondi (un altro tocco lo annulla), poi si riprende solo la scena 3D */
  let conta = 0;
  const numero = document.createElement('div'); numero.id = 'conta'; numero.hidden = true; numero.setAttribute('aria-live', 'assertive');
  document.getElementById('app').append(numero);
  const scelta = document.createElement('div'); scelta.id = 'qual'; scelta.hidden = true; scelta.setAttribute('role', 'group'); scelta.setAttribute('aria-label', 'Qualità del video');
  document.getElementById('app').append(scelta);
  const annulla = () => { clearInterval(conta); conta = 0; numero.hidden = true; scelta.hidden = true; };
  for (const [nome, massima] of [['1080p · 60 fps', false], ['Massima qualità', true]]) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = nome; b.onclick = () => parti(massima); scelta.append(b);
  }
  $id('rec').onclick = () => {
    if (video) return salva();
    if (conta || !scelta.hidden) return annulla();
    if (!tre3()) return;
    scelta.hidden = false;
    const r = $id('rec').getBoundingClientRect(), o = document.getElementById('app').getBoundingClientRect();
    scelta.style.right = o.right - r.left + 8 + 'px';
    scelta.style.top = Math.min(r.top - o.top, o.height - scelta.offsetHeight - 12) + 'px';
  };
  function parti(massima) {
    scelta.hidden = true;
    let n = 3; numero.textContent = n; numero.hidden = false; tre.contentWindow.focus();
    conta = setInterval(() => {
      if (--n) return numero.textContent = n;
      annulla(); const T = tre3(); if (!T || vista !== 'tre') return;
      try { video = T.registra(massima); tasto(true); tre.contentWindow.focus(); } catch (e) { alert('Questo browser non riesce a registrare il video.'); }
    }, 1000);
  };

  function passa(k) {
    if (k === vista) return;
    annulla();
    if (video) salva();
    M.tool('');
    vista = 'mappa';                        // mentre si cambia, flyTo muove solo la mappa
    if (k === 'mappa') chiudiTre();
    vista = k;
    barra.querySelector('[data-v="tre"]').classList.remove('carica');
    aspetto(k === 'tre' && !visto ? 'mappa' : k);
    for (const b of barra.children) b.setAttribute('aria-pressed', b.dataset.v === k);
    document.getElementById('layers').hidden = true; document.getElementById('lbtn').setAttribute('aria-expanded', false); document.getElementById('lbtn').setAttribute('aria-pressed', false);
    if (k === 'tre') apriTre();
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
    if (vista === 'mappa' || e.ctrlKey || e.metaKey || e.altKey || !/^(Key[WASD]|Arrow(Up|Down|Left|Right)|Shift(Left|Right)|Space|Key[CVFEBNM])$/.test(e.code)) return;
    if (tipo === 'keydown' && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (!inCitta && /^(Space|Key[CVFEBNM])$/.test(e.code)) return;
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
  let miniVista = true; try { miniVista = localStorage.getItem('minimappa') !== 'no'; } catch (e) {}
  const tasti = [['jmini', 'Mini mappa', 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14'],['jguida', 'Guida', 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v13'],
    ['jora', 'Ora del giorno', 'M12 3a9 9 0 1 0 .01 0M12 7v5l3 2'],
    ['jcorsa', 'Velocità di corsa', 'M14 4.5a1.5 1.5 0 1 0 .01 0M7 21l3-5 3 2v4M10 16l1-6 4 1 2 3h3M11 10l-3 1-1 3'],
    ['jvista', 'Cambia visuale', 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 .01 0']];
  for (const [id, nome, d] of tasti) {
    const b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'cb solocitta';
    b.title = nome; b.setAttribute('aria-label', nome); b.innerHTML = svg(d);
    if (id === 'jmini') { b.title = 'Mostra o nascondi la mini mappa'; b.setAttribute('aria-pressed', miniVista); }
    b.onclick = () => {
      if (id === 'jora' || id === 'jcorsa') { clearTimeout(avviso); pop.classList.remove('solo'); return apri(b); }
      if (id === 'jvista') return cambiaVista(b);
      if (id === 'jmini') { miniVista = !miniVista; b.setAttribute('aria-pressed', miniVista); try { localStorage.setItem('minimappa', miniVista ? 'si' : 'no'); } catch (e) {} return tre.contentWindow.focus(); }
      chiudi(); const t = q('[data-cmd=guida]'); if (t) t.click(); tre.contentWindow.focus();
    };
    document.getElementById('ctl').append(b);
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
body.citta #ctl :is(#bussola,#piega,#home,#lbtn){display:none!important}
body.citta #ctl #nomi{order:1}body.citta #ctl #jguida{order:2}body.citta #ctl #cine{order:3}
body.citta #ctl #jora{order:4}body.citta #ctl #jcorsa{order:5}body.citta #ctl #jvista{order:6}body.citta #ctl #rec{order:7}body.citta #ctl #jmini{order:8}
body.citta.in-cinema #ctl>:not(#cine,#rec){display:none!important}
#conta{position:absolute;z-index:20;left:50%;top:50%;transform:translate(-50%,-50%);width:120px;height:120px;border-radius:50%;display:grid;place-items:center;background:var(--accent);color:var(--accent-ink);font:700 64px Inter,system-ui,sans-serif;box-shadow:var(--shadow);pointer-events:none}
#conta[hidden]{display:none}
#qual{position:absolute;z-index:19;display:flex;flex-direction:column;gap:2px;padding:4px;border-radius:21px;background:var(--bg);border:1px solid var(--line);box-shadow:var(--shadow)}
#qual[hidden]{display:none}
#qual button{border:0;background:none;color:var(--ink);font:600 13px Inter,system-ui,sans-serif;height:36px;padding:0 16px;border-radius:18px;white-space:nowrap;cursor:pointer}
#qual button:hover,#qual button:focus-visible{background:var(--accent);color:var(--accent-ink)}
body.citta #eraflag{display:none!important}
#jpop{position:absolute;z-index:7;box-sizing:border-box;width:min(290px,calc(100vw - 80px));height:42px;display:flex;align-items:center;gap:10px;padding:0 16px;border-radius:21px;background:var(--bg);border:1px solid var(--line);box-shadow:var(--shadow);color:var(--ink);font:600 13px Inter,system-ui,sans-serif;white-space:nowrap}
#jpop[hidden]{display:none}#jpop input{flex:1;min-width:0;accent-color:var(--accent)}
#jpop.solo{width:auto}#jpop.solo input,#jpop.solo output{display:none}`;
  document.head.append(stileCitta);

  /* ---------- mini mappa di Gerusalemme (30 d.C.): in basso a destra, colori del tema.
     Disegno in metri del modello 3D (x verso est, z verso sud): la spianata coincide col modello, il resto e' indicativo. */
  const mini = document.createElement('canvas'); mini.id = 'mini'; mini.hidden = true;
  mini.setAttribute('role', 'img'); mini.setAttribute('aria-label', 'Mini mappa di Gerusalemme');
  document.getElementById('app').append(mini);
  const X0 = -870, Z0 = -220, LATO = 1490, fondo = document.createElement('canvas');
  let tema = '';
  const MURA = 'M-5 5L315 5L315 490L255 780L175 1140L80 1185L-250 1150L-520 1100L-660 900L-665 470L-590 400L-5 385Z';
  const SECONDO = 'M-520 400L-340 390L-300 190L-190 40L-5 5';
  function dipingi(lato, dpr, bg, ink) {
    fondo.width = fondo.height = Math.round(lato * dpr);
    const x = fondo.getContext('2d'), k = lato / LATO, scuro = (c => { x.fillStyle = c; x.fillRect(0, 0, 1, 1); const p = x.getImageData(0, 0, 1, 1).data; return p[0] + p[1] + p[2] < 384; })(bg);
    const acqua = scuro ? '#4f94c9' : '#5b93c7', valle = scuro ? '#3a3a40' : '#dedcd6';
    x.setTransform(dpr * k, 0, 0, dpr * k, -X0 * dpr * k, -Z0 * dpr * k);
    x.lineJoin = x.lineCap = 'round';
    const velo = a => { x.globalAlpha = a; x.fillStyle = x.strokeStyle = ink; };
    const linea = (d, colore, w, a = 1) => { x.globalAlpha = a; x.strokeStyle = colore; x.lineWidth = w; x.stroke(new Path2D(d)); };
    const rett = (px, pz, w, h, a, bordo = .5) => { velo(a); x.fillRect(px, pz, w, h); if (bordo) { x.globalAlpha = bordo; x.lineWidth = 6; x.strokeRect(px, pz, w, h); } };
    x.fillStyle = bg; x.fillRect(X0, Z0, LATO, LATO);
    // valli, curve del Monte degli Ulivi, torrente Cedron
    const cedron = 'M520 -220C400 80 440 330 380 650C340 900 240 1060 190 1200L150 1270';
    linea(cedron, valle, 120); linea('M-760 100C-800 600 -760 950 -560 1160C-380 1260 -50 1240 150 1230', valle, 100);
    for (const d of ['M590 -220C500 200 580 600 450 1270', 'M680 -220C600 300 660 700 560 1270']) linea(d, ink, 7, .14);
    linea(cedron, acqua, 18);
    // citta' e isolati
    const mura = new Path2D(MURA); velo(.08); x.fill(mura);
    x.save(); x.clip(mura); velo(.14);
    for (let j = 0, z = 20; z < 1200; z += 62, j++) for (let px = -660 + (j % 2) * 30; px < 310; px += 74) x.fillRect(px, z, 34 + (j * 7 + px & 15), 32 + (px * 3 + j & 13));
    x.restore();
    for (const d of ['M-600 470L-300 430L-5 390', 'M-20 40L-20 500L40 800L85 1100', 'M-600 640L-250 620L-20 500', 'M-480 890L-250 800L40 800', 'M-300 430L-250 1150', 'M-250 620L-200 200L-5 90']) linea(d, bg, 22);
    // spianata, portici, cortili, santuario
    rett(-5, 5, 320, 485, .16, .65); rett(30, 40, 250, 415, 0, .25);
    rett(62, 185, 190, 110, .2); rett(75, 205, 105, 70, .3); x.globalAlpha = 1; x.fillStyle = '#d8b667'; x.fillRect(88, 222, 55, 36);
    // Antonia, Erode, Asmonei, Caifa, teatro, Calvario
    rett(-45, -60, 135, 95, .42); for (const [px, pz] of [[-55, -70], [75, -70], [-55, 20], [75, 20]]) rett(px, pz, 30, 30, .65, 0);
    rett(-650, 500, 110, 270, .26); for (const pz of [405, 445, 485]) rett(-640, pz, 34, 34, .65, 0);
    rett(-270, 480, 120, 85, .26); rett(-520, 860, 85, 65, .26);
    x.beginPath(); x.arc(-140, 900, 65, Math.PI, 0); velo(.26); x.fill();
    // piscine
    for (const [px, pz, w, h] of [[150, -160, 55, 45], [150, -105, 55, 55], [215, -45, 105, 40], [80, 1095, 60, 60], [-545, 300, 65, 45], [-760, 620, 45, 190]]) {
      x.globalAlpha = 1; x.fillStyle = acqua; x.fillRect(px, pz, w, h); x.strokeStyle = ink; x.globalAlpha = .45; x.lineWidth = 6; x.strokeRect(px, pz, w, h); }
    // mura, torri, porte
    linea(MURA, ink, 17, .72); linea(SECONDO, ink, 12, .72);
    for (const [, px, pz] of MURA.matchAll(/(-?\d+) (-?\d+)/g)) rett(px - 17, pz - 17, 34, 34, .8, 0);
    x.globalAlpha = 1; x.lineWidth = 9;
    for (const [px, pz] of [[-190, 40], [-5, 150], [315, 160], [110, 489], [186, 489], [-665, 640], [-300, 390], [90, 1183]]) {
      x.beginPath(); x.arc(px, pz, 17, 0, 7); x.fillStyle = bg; x.fill(); x.strokeStyle = getComputedStyle(document.body).getPropertyValue('--accent'); x.stroke(); }
    // Getsemani e Golgota
    x.fillStyle = '#6f8f5a'; x.globalAlpha = .45; x.beginPath(); x.ellipse(525, 125, 55, 40, 0, 0, 7); x.fill();
    velo(.35); x.beginPath(); x.arc(-405, 225, 28, 0, 7); x.fill();
    // nomi, nord, scala
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.globalAlpha = 1; x.textAlign = 'center'; x.lineWidth = 2.6; x.strokeStyle = bg;
    const scrivi = (s, px, pz, colore = ink, corpo = 8) => { x.font = `600 ${corpo}px Inter,system-ui,sans-serif`; const m = x.measureText(s).width / 2 + 3, a = Math.max(m, Math.min(lato - m, px));
      x.strokeText(s, a, pz); x.fillStyle = colore; x.fillText(s, a, pz); };
    if (lato > 150) {
      const n = (s, mx, mz, c) => scrivi(s, (mx - X0) * k, (mz - Z0) * k, c);
      n('Tempio', 150, 350); n('Antonia', -110, -95); n('Betesda', 290, -150); n('Golgota', -460, 170); n('Getsemani', 480, 60);
      n('Palazzo di Erode', -560, 830); n('Caifa', -470, 980); n('Siloe', 0, 1070); n('Città di David', 60, 900); n('Città alta', -290, 720);
      n('Cedron', 470, 560, acqua); n('M. Ulivi', 500, 330); n('Hinnom', -600, 1210);
    }
    scrivi('N', 14, 24); linea('M14 14L14 5M11 9L14 5L17 9', ink, 1.4);
    const fine = lato - 12, da = fine - 200 * k; linea(`M${da} ${lato - 9}L${fine} ${lato - 9}`, ink, 1.4); if (lato > 150) scrivi('200 m', (da + fine) / 2, lato - 13, ink, 7);
    x.globalAlpha = 1;
  }
  setInterval(() => {
    const T = inCitta && tre3();
    mini.hidden = !miniVista || !(T && T.dove) || document.body.classList.contains('in-cinema'); if (mini.hidden) return;
    try {
      const cs = getComputedStyle(document.body), c = n => cs.getPropertyValue(n).trim(), bg = c('--bg'), ink = c('--ink');
      const lato = mini.clientWidth, dpr = devicePixelRatio || 1, k = lato / LATO, nuovo = [bg, ink, lato, dpr].join();
      if (tema !== nuovo) { mini.width = mini.height = Math.round(lato * dpr); dipingi(lato, dpr, bg, ink); tema = nuovo; }
      const x = mini.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(fondo, 0, 0); x.setTransform(dpr, 0, 0, dpr, 0, 0);
      const p = T.dove(), px = Math.max(6, Math.min(lato - 6, (p.x - X0) * k)), pz = Math.max(6, Math.min(lato - 6, (p.z - Z0) * k));
      const a = Math.atan2(-Math.cos(p.yaw), -Math.sin(p.yaw));
      x.fillStyle = c('--accent'); x.globalAlpha = .32; x.beginPath(); x.moveTo(px, pz); x.arc(px, pz, 28, a - .5, a + .5); x.fill(); x.globalAlpha = 1;
      x.beginPath(); x.arc(px, pz, 5, 0, 7); x.fill(); x.lineWidth = 2; x.strokeStyle = '#fff'; x.stroke();
    } catch (e) { console.warn('mini mappa', e); }
  }, 150);
  const stileMini = document.createElement('style');
  stileMini.textContent = `#mini{position:absolute;z-index:6;right:12px;bottom:16px;width:220px;height:220px;box-sizing:content-box;border-radius:20px;border:1px solid var(--line);box-shadow:var(--shadow);background:var(--bg);pointer-events:none}
#mini[hidden]{display:none}
@media(max-width:819px),(max-height:700px){#mini{width:130px;height:130px}}
@media(max-width:819px){#mini{bottom:calc(var(--bar) + 12px)}}`;
  document.head.append(stileMini);

  addEventListener('resize', margini);
  new MutationObserver(() => setTimeout(() => { if (vista !== 'mappa') margini(); }, 380)).observe(document.body, { attributes: true, attributeFilter: ['class', 'data-sheet'] });

  return { attiva: () => vista !== 'mappa', vai, passa, ridisegna: () => { const w = vista === 'tre' && tre && tre.contentWindow; if (w && w.__tre) w.__tre.draw(); } };
};

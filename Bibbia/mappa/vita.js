/* Alberi, animali, uccelli e ombre della vista a piedi. Regole di posizionamento in popola(). Modelli in vita/ (vedi CREDITI.txt). */
'use strict';
async function creaVita({ gl, prog, suolo, acqua, fb }) {
  const [idx, bin, ...foglie] = await Promise.all([
    fetch('vita/modelli.json').then(r => r.json()), fetch('vita/modelli.bin').then(r => r.arrayBuffer()),
    ...[0, 1, 2, 3].map(i => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = `vita/f${i}.png`; }))]);
  const tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 9, gl.RGBA8, 256, 256, 4);
  foglie.forEach((im, i) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, 256, 256, 1, gl.RGBA, gl.UNSIGNED_BYTE, im));
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

  const modelli = prog(`
layout(location=0) in vec3 a; layout(location=1) in vec3 an; layout(location=2) in vec3 ac; layout(location=3) in vec3 at;
layout(location=4) in vec4 I; layout(location=5) in vec3 J;
out vec3 w; out vec3 nn; out vec3 col; out vec3 uvs;
void main(){
  float c=cos(J.x), s=sin(J.x); mat3 R=mat3(c,0.,s, 0.,1.,0., -s,0.,c);
  vec3 p=R*(a*vec3(J.y,1.,J.y)*I.w);
  if(at.z>=0.) p.x+=sin(ora*1.4+I.x*.3+a.y*4.)*.012*p.y;
  w=I.xyz+p; nn=R*an; col=ac*J.z; uvs=at; gl_Position=proietta(w);
}`, `
precision highp sampler2DArray; uniform sampler2DArray Fg; uniform float limite;
in vec3 w; in vec3 nn; in vec3 col; in vec3 uvs; out vec4 o;
void main(){
  if(nz(gl_FragCoord.xy*.73) < smoothstep(limite-8.,limite+8.,length(w.xz-eye.xz))) discard;
  vec3 c=col, n=normalize(nn); if(dot(n,eye-w)<0.) n=-n;
  if(uvs.z>=0.){ vec4 t=texture(Fg,vec3(uvs.x,1.-uvs.y,uvs.z)); if(t.a<.45) discard; c*=t.rgb*1.15; }
  else c*=.8+fb(w.xz*9.+w.y*7.)*.45;
  float contro=uvs.z>=0.? pow(max(dot(normalize(w-eye),sole),0.),4.)*.9 : 0.;
  c*=vec3(.62,.72,.9)*(.6+.4*n.y)+vec3(2.1,1.55,.95)*(max((dot(n,sole)+.4)/1.4,0.)+contro);
  o=vec4(grado(aria(c,w)),1.);
}`);
  const sagome = prog(`
layout(location=4) in vec4 I; layout(location=5) in vec3 J;
out vec3 w; out vec2 uv; out float tipo; out float tinta; out float limite; out float vicino;
void main(){
  int v=gl_VertexID, k=v%6;
  uv=vec2(k==1||k==4||k==5?1.:-1., k==2||k==3||k==5?1.:0.);
  float a=float(v/6)*1.0471976+J.x;
  tipo=mod(J.y,10.); vicino=floor(J.y/10.); tinta=J.z; limite=J.x;
  float largo=I.w*(tipo<.5?.75:(tipo<1.5?.45:(tipo<2.5?.25:(tipo<3.5?.6:.42))));
  w=I.xyz+vec3(cos(a)*uv.x*largo, uv.y*I.w, sin(a)*uv.x*largo);
  gl_Position=proietta(w);
}`, `
in float vicino; in vec3 w; in vec2 uv; in float tipo; in float tinta; in float limite; out vec4 o;
void main(){
  float t=length(w.xz-eye.xz), caso=nz(gl_FragCoord.xy*.73);
  if(caso >= smoothstep(vicino-8.,vicino+8.,t) || caso < smoothstep(650.,800.,t)) discard;
  if(tipo>3.5){
    vec2 p=vec2(uv.x,(uv.y-.76)*1.7); float ang=atan(p.y,p.x), raggi=.55+.45*pow(abs(sin(ang*5.+limite*7.)),.5);
    bool fusto=abs(uv.x)<.07 && uv.y<.75;
    if(!fusto && length(p)>raggi*.95) discard;
    vec3 cp=fusto && length(p)>.2 ? vec3(.22,.16,.10) : vec3(.15,.23,.08)*(.6+fb(uv*19.));
    o=vec4(grado(aria(cp*(vec3(.62,.74,.9)+vec3(1.6,1.2,.7)*uv.y),w)),1.); return;
  }
  float cy=tipo<1.5?.62:(tipo<2.5?.55:.55);
  vec2 q=vec2(uv.x,(uv.y-cy)*(tipo>2.5?1.6:2.4));
  bool tronco=abs(uv.x)<.07 && uv.y<cy;
  float foglie=fb(uv*17.+limite*40.);
  if(!tronco && (length(q)+(fb(uv*5.+limite*9.)-.5)*.9>.85 || foglie<.34)) discard;
  vec3 c=(tipo>.5&&tipo<1.5?vec3(.17,.21,.13):vec3(.08,.13,.045))*tinta*(.6+foglie);
  if(tronco) c=vec3(.10,.07,.045);
  c*=vec3(.62,.74,.9)*(.5+uv.y*.6)+vec3(2.2,1.65,.9)*clamp(uv.y-.25,0.,1.)*.8;
  o=vec4(grado(aria(c,w)),1.);
}`);
  const ombre = prog(`
layout(location=4) in vec4 I; layout(location=5) in vec3 J; uniform float raggio; out vec2 q;
void main(){
  int v=gl_VertexID, c=v/6, k=v%6;
  q=(vec2(c%6,c/6)+vec2(k==1||k==4||k==5?1.:0., k==2||k==3||k==5?1.:0.))/3.-1.;
  vec2 dir=normalize(sole.xz), lato=vec2(-dir.y,dir.x);
  float r=I.w*raggio*J.y;
  vec2 p=I.xz - dir*r*(.7-q.x*1.5) + lato*q.y*r;
  gl_Position=proietta(vec3(p.x, alto(p,dati(p))+.06, p.y));
}`, `in vec2 q; out vec4 o; void main(){ o=vec4(.015,.02,.035,.5*(1.-smoothstep(.35,1.,length(q)))); }`);
  const uccelli = prog(`
out vec3 w;
void main(){
  float id=float(gl_InstanceID), fase=ora*.12+id*.37+nz(vec2(id,3.))*2.;
  vec2 centro=floor(eye.xz/600.)*600.+vec2(300.,250.);
  float r=45.+nz(vec2(id,9.))*60.;
  vec3 p=vec3(centro.x+cos(fase)*r, eye.y+35.+nz(vec2(id,21.))*30., centro.y+sin(fase)*r);
  int k=gl_VertexID%3; float ala=gl_VertexID<3?1.:-1.;
  vec3 avanti=vec3(-sin(fase),0.,cos(fase)), fianco=vec3(cos(fase),0.,sin(fase));
  if(k==0) p+=avanti*.3; else if(k==1) p-=avanti*.25; else p+=fianco*ala*.9+vec3(0.,sin(ora*6.+id*2.)*.35,0.)-avanti*.15;
  w=p; gl_Position=proietta(w);
}`, `in vec3 w; out vec4 o; void main(){ o=vec4(grado(aria(vec3(.05,.045,.04),w)),1.); }`);

  /* un disegno per modello: vertici fissi, istanze che cambiano */
  const dati = new Float32Array(bin), vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, dati, gl.STATIC_DRAW);
  const istanze = () => { const b = gl.createBuffer(), vao = gl.createVertexArray(); gl.bindVertexArray(vao); return { b, vao, n: 0 }; };
  const collega = b => { gl.bindBuffer(gl.ARRAY_BUFFER, b); for (const [loc, n, off] of [[4, 4, 0], [5, 3, 16]]) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 28, off); gl.vertexAttribDivisor(loc, 1); } };
  const M = {};
  for (const nome in idx) {
    const m = M[nome] = istanze();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    for (let l = 0; l < 4; l++) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 48, l * 12); }
    collega(m.b); gl.bindVertexArray(null);
  }
  const lontani = istanze(); collega(lontani.b); gl.bindVertexArray(null);
  const riempi = (m, a) => { m.n = a.length / 7; gl.bindBuffer(gl.ARRAY_BUFFER, m.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.DYNAMIC_DRAW); };

  const caso = (i, j, k) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 2147483647 - 18); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const VICINO = { quercia: 100, olivo: 140, pino: 100, cespuglio: 45, acacia: 110, palma: 180 }, TIPO = { quercia: 0, olivo: 1, pino: 2, palma: 4, acacia: 3, cespuglio: 3 };
  function popola(ex, ez, arido) {
    const vicini = Object.fromEntries(Object.keys(idx).map(n => [n, []])), far = [];
    const metti = (nome, x, z, alt, largo, tinta, rot) => {
      const d = Math.hypot(x - ex, z - ez), y = suolo(x, z) - .1, R = VICINO[nome];
      if (R === undefined) return vicini[nome].push(x, y, z, alt, rot, largo, tinta);
      if (d < R + 16) vicini[nome].push(x, y, z, alt, rot, largo, tinta);
      if (d > R - 16 && (nome !== 'cespuglio' || d < 220)) far.push(x, y, z, alt, rot, TIPO[nome] + 10 * R, tinta);
    };
    /* vegetazione: una possibile pianta ogni 9 metri */
    const P = 9;
    for (let i = Math.floor((ex - 800) / P); i <= (ex + 800) / P; i++) for (let j = Math.floor((ez - 800) / P); j <= (ez + 800) / P; j++) {
      const x = (i + caso(i, j, 1) * .8) * P, z = (j + caso(i, j, 2) * .8) * P, d = Math.hypot(x - ex, z - ez);
      if (d > 800 || d < 4) continue;
      const r = caso(i, j, 3), s = caso(i, j, 4), rot = caso(i, j, 5) * 6.28;
      const bosco = fb(x / 140, z / 140) + (fb(x / 31, z / 31) - .5) * .35;
      const uliveto = arido < .6 && fb(x / 260 + 9, z / 260) > .64;
      let dens = Math.max(0, (bosco - .47) * 3) * (1 - arido * .85) + .025 * (1 - arido) + .012;
      if (r > Math.max(dens, uliveto ? 1 : 0, .6)) continue;
      if (acqua(x, z) > .25) continue;
      const riva = [[30, 0], [-30, 0], [0, 30], [0, -30]].some(([a, b]) => acqua(x + a, z + b) > .5);
      const y = suolo(x, z), pendio = Math.abs(suolo(x + 5, z) - y) + Math.abs(suolo(x, z + 5) - y);
      if (pendio > 7) continue;
      if (riva) {                       // lungo l'acqua: canneti, oleandri, palme nelle valli calde
        if (r > .55) continue;
        if (y < 60 && fb(x / 55, z / 55) > .57 && r < .3) metti('palma', x + (s - .5) * 14, z + (r - .15) * 40, 5 + s * 7, 1, 1, rot); else metti('cespuglio', x, z, 1.2 + s * 2, 1.1, .8, rot);
      } else if (uliveto && pendio < 3.5) {   // uliveti: piante distanziate in file
        if (i % 2 || j % 2) { if (r < .04) metti('cespuglio', x, z, .5 + s, 1.3, .9, rot); continue; }
        metti('olivo', (i + s * .15) * P, (j + r * .15) * P, 3.2 + s * 1.8, 1.25, 1, rot);
      } else if (arido > .65) {
        if (r < .012) metti('acacia', x, z, 3 + s * 2.5, 1.5, 1, rot); else if (r < .04) metti('cespuglio', x, z, .4 + s * .7, 1.5, 1.2, rot);
      } else {
        const nord = suolo(x, z - 8) < y ? 1.25 : .85;    // versanti a nord piu' umidi
        if (r > dens * nord) continue;
        if (s < .38) metti('cespuglio', x, z, .7 + caso(i, j, 6) * 1.5, 1.35, 1, rot);
        else if (y > 550 && s < .65) metti('pino', x, z, 7 + caso(i, j, 6) * 6, 1, 1, rot);
        else if (s < .85) metti('quercia', x, z, 4.5 + caso(i, j, 6) * 4.5, 1.1, 1, rot);
        else metti('olivo', x, z, 3 + caso(i, j, 6) * 2, 1.2, 1, rot);
      }
    }
    /* animali: greggi sui pascoli, gazzelle nelle terre secche */
    const G = 170;
    for (let i = Math.floor((ex - 400) / G); i <= (ex + 400) / G; i++) for (let j = Math.floor((ez - 400) / G); j <= (ez + 400) / G; j++) {
      if (caso(i, j, 11) > .6) continue;
      const cx = (i + .2 + caso(i, j, 12) * .6) * G, cz = (j + .2 + caso(i, j, 13) * .6) * G;
      const selvatici = arido > .6 || caso(i, j, 14) < .2, quanti = selvatici ? 3 + caso(i, j, 15) * 4 : 10 + caso(i, j, 15) * 16;
      for (let k = 0; k < quanti; k++) {
        const a = caso(i + k, j, 16) * 6.28, r = Math.sqrt(caso(i, j + k, 17)) * (selvatici ? 22 : 13), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
        if (acqua(x, z) > .25 || Math.hypot(x - ex, z - ez) < 3) continue;
        const s = caso(i + k, j + k, 18), rot = caso(i, j, 19) * 6.28 + (s - .5) * 2.2;
        if (selvatici) metti('gazzella', x, z, .95 + s * .3, 1, 1, rot); else if (!k && caso(i, j, 20) < .6) metti('asino', x, z, 1.4, 1, .9, rot); else metti('pecora', x, z, .7 + s * .3, 1, s < .2 ? .45 : 1.05, rot);
      }
    }
    for (const n in M) riempi(M[n], vicini[n]);
    riempi(lontani, far);
  }
  let ultimo = null, chiave = null;
  return {
    programmi: [modelli, sagome, ombre, uccelli],
    disegna(pos, arido, zona, vuoto) {
      if (!ultimo || chiave !== zona || Math.hypot(pos[0] - ultimo[0], pos[1] - ultimo[1]) > 12) { popola(pos[0], pos[1], arido); ultimo = [...pos]; chiave = zona; }
      const loc = (p, n) => gl.getUniformLocation(p, n);
      gl.useProgram(ombre); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      for (const [n, m] of Object.entries(M)) { if (!m.n) continue; gl.uniform1f(loc(ombre, 'raggio'), { pecora: .8, asino: .7, gazzella: .55, palma: .3 }[n] || .65); gl.bindVertexArray(m.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, 216, m.n); }
      gl.disable(gl.BLEND); gl.depthMask(true);
      gl.useProgram(modelli); gl.uniform1i(loc(modelli, 'Fg'), 3);
      for (const [n, m] of Object.entries(M)) { if (!m.n) continue; gl.uniform1f(loc(modelli, 'limite'), VICINO[n] || 1e5); gl.bindVertexArray(m.vao); gl.drawArraysInstanced(gl.TRIANGLES, idx[n][0], idx[n][1], m.n); }
      gl.useProgram(sagome); gl.bindVertexArray(lontani.vao);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 18, lontani.n);
      gl.useProgram(uccelli); gl.bindVertexArray(vuoto); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, 18);
    }
  };
}

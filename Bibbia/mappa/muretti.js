/* Muretti a secco dei terrazzamenti, solo negli uliveti (tipo 'o' in vita.js).
   RICOSTRUZIONE ILLUSTRATIVA: seguono le curve di livello del rilievo di oggi, non sono resti rilevati. */
'use strict';
function creaMuretti({ gl, prog, suolo, acqua, geo, zona, telefono }) {
  const RAGGIO = telefono ? 42 : 70, C = 1.5, DISLIVELLO = 2.6;
  /* una pietra: icosaedro schiacciato e irregolare, 20 facce */
  const t = 1.618, P = [[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]];
  const F = [0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];
  const forma = new Float32Array(F.flatMap(i => P[i].map(x => x / 1.9)));
  const p = prog(`
layout(location=0) in vec3 a; layout(location=1) in vec4 I; layout(location=2) in vec3 J;   // I: posizione, direzione  J: lunghezza, altezza, caso
out vec3 w; out float caso; out float giu;
void main(){
  float k=1.+(nz(a.xy*7.+a.z*13.+J.z*97.)-.5)*1.25;
  vec3 q=sign(a)*pow(abs(a),vec3(.82))*k*vec3(J.x,J.y,J.x*.8);          // blocchi squadrati alla buona
  float c=cos(I.w), s=sin(I.w);
  w=I.xyz+vec3(q.x*c-q.z*s, q.y, q.x*s+q.z*c); caso=J.z; giu=a.y;
  gl_Position=proietta(w);
}`, `
in vec3 w; in float caso; in float giu; uniform float raggio; out vec4 o;
void main(){
  if(nz(gl_FragCoord.xy*.73)<smoothstep(raggio-14.,raggio-3.,length(w.xz-eye.xz))) discard;
  vec3 cr=cross(dFdx(w),dFdy(w)); vec3 n=dot(cr,cr)>1e-14?normalize(cr):vec3(0.,1.,0.); if(dot(n,eye-w)<0.) n=-n;
  float g=fb(w.xz*7.+w.y*9.), g2=fb(w.xz*31.+w.y*23.);
  vec3 c=mix(vec3(.14,.12,.09),vec3(.40,.34,.25),caso)*(.45+g*.6+g2*.6);        // calcare
  c=mix(c,vec3(.20,.21,.14),smoothstep(.62,.8,fb(w.xz*3.3+w.y*5.+caso*9.))*.6);   // licheni
  c*=.62+.38*smoothstep(-.6,.5,giu);
  c*=vec3(.50,.52,.66)*(.65+.35*n.y)+vec3(2.9,1.75,.75)*max((dot(n,sole)+.25)/1.25,0.)*visibile(w);
  o=vec4(grado(aria(c,w)),1.);
}`);
  const vao = gl.createVertexArray(), istanze = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, forma, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, istanze);
  for (const [l, n, off] of [[1, 4, 0], [2, 3, 16]]) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 28, off); gl.vertexAttribDivisor(l, 1); }
  gl.bindVertexArray(null);

  const caso = (i, j, k) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  let quante = 0, chiave = '';
  /* curve di livello col metodo dei quadrati, su una griglia fissa nel mondo: le pietre non si spostano camminando.
     Ogni blocco di 24 m si calcola una volta sola, pochi per fotogramma, per non fare scatti. */
  const LATO = 16 * C, N = 17, blocchi = new Map();
  const liscio = (x, z) => (suolo(x + 2, z) + suolo(x - 2, z) + suolo(x, z + 2) + suolo(x, z - 2)) / 4;
  function blocco(bi, bj) {
    const out = [], i0 = bi * 16, j0 = bj * 16, h = new Float32Array(N * N);
    for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) h[b * N + a] = liscio((i0 + a) * C, (j0 + b) * C);
    for (let b = 0; b < N - 1; b++) for (let a = 0; a < N - 1; a++) {
      const i = i0 + a, j = j0 + b, x = i * C, z = j * C;
      const q = [h[b * N + a], h[b * N + a + 1], h[(b + 1) * N + a + 1], h[(b + 1) * N + a]];
      const min = Math.min(...q), max = Math.max(...q), liv = Math.ceil(min / DISLIVELLO) * DISLIVELLO;
      if (liv > max) continue;
      const pendio = (max - min) / C;
      if (pendio < .05 || pendio > .6) continue;                  // in piano o su roccia ripida niente terrazze
      if (zona(...geo(x, z)).o < .3 || acqua(x, z) > .1) continue;
      const V = [[x, z], [x + C, z], [x + C, z + C], [x, z + C]], tagli = [];
      for (let e = 0; e < 4; e++) { const A = q[e], B = q[(e + 1) % 4];
        if ((A < liv) !== (B < liv)) { const k = (liv - A) / (B - A), s = V[e], f = V[(e + 1) % 4]; tagli.push([s[0] + (f[0] - s[0]) * k, s[1] + (f[1] - s[1]) * k]); } }
      for (let s = 0; s + 1 < tagli.length; s += 2) {
        const [A, B] = [tagli[s], tagli[s + 1]], dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz), dir = Math.atan2(dz, dx);
        const n = Math.max(1, Math.round(L / .33));
        for (let k = 0; k < n; k++) {
          const u = (k + .5) / n, px = A[0] + dx * u, pz = A[1] + dz * u;
          const si = Math.round(px * 7), sj = Math.round(pz * 7);
          const crollo = caso(Math.floor(px / 3.5), Math.floor(pz / 3.5), 5);     // tratti caduti
          const file = crollo < .18 ? 0 : crollo < .42 ? 1 : crollo < .7 ? 2 : 3;
          const y = suolo(px, pz);
          for (let f = 0; f < file; f++) {
            const r = caso(si, sj, f), r2 = caso(si, sj, f + 9), alto = .13 + r2 * r2 * .2 - f * .012, sfalsa = (f % 2) * .16;
            out.push(px + Math.cos(dir) * sfalsa + (r - .5) * .2, y + .02 + f * .17 + (r2 - .5) * .09, pz + Math.sin(dir) * sfalsa + (r2 - .5) * .2, dir + (r - .5) * 1.1,
              .2 + r * r * .42, alto, caso(si, sj, f + 17));
          }
          if (crollo < .3 && caso(si, sj, 31) < .5) {       // pietre rotolate a valle
            const r = caso(si, sj, 32), sx = px + (r - .5) * 1.6, sz = pz + (caso(si, sj, 33) - .5) * 1.6;
            out.push(sx, suolo(sx, sz) + .03, sz, r * 6.28, .2 + r * .2, .14, caso(si, sj, 34));
          }
        }
      }
    }
    return out;
  }
  function aggiorna(ex, ez) {
    const serve = [], k = [];
    for (let bi = Math.floor((ex - RAGGIO) / LATO); bi <= (ex + RAGGIO) / LATO; bi++) for (let bj = Math.floor((ez - RAGGIO) / LATO); bj <= (ez + RAGGIO) / LATO; bj++) {
      const d = Math.hypot((bi + .5) * LATO - ex, (bj + .5) * LATO - ez);
      if (d < RAGGIO + LATO * .7) serve.push([d, bi, bj]);
    }
    serve.sort((a, b) => a[0] - b[0]);                      // prima i vicini
    let nuovi = blocchi.size ? 2 : 1e9;
    for (const [, bi, bj] of serve) { const n = bi + '_' + bj;
      if (!blocchi.has(n)) { if (nuovi <= 0) continue; nuovi--; blocchi.set(n, blocco(bi, bj)); }
      k.push(n); }
    const nuova = k.slice().sort().join();
    if (nuova === chiave) return;
    chiave = nuova;
    const out = k.flatMap(n => blocchi.get(n)); quante = out.length / 7;
    gl.bindBuffer(gl.ARRAY_BUFFER, istanze); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out), gl.DYNAMIC_DRAW);
    if (blocchi.size > 400) for (const n of blocchi.keys()) { if (blocchi.size <= 300) break; if (!k.includes(n)) blocchi.delete(n); }
  }
  return {
    programma: p,
    disegna(pos) {
      aggiorna(pos[0], pos[1]);
      if (!quante) return;
      gl.useProgram(p); gl.uniform1f(gl.getUniformLocation(p, 'raggio'), RAGGIO);
      gl.bindVertexArray(vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, 60, quante); gl.bindVertexArray(null);
    }
  };
}

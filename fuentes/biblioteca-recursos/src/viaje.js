import { THREE, C, $, $$, esc, ATRAS, poner, rotulo, vibra, escena, suelo, malla, mezcla, tope, suave, azar, CALMA } from './comun.js';
import DATOS from './viaje.json';

/* ── Escena: siete muñecas, una dentro de otra. La de fuera eres tú hoy. La última, el peque que fuiste ── */
const E = escena({ fov: 27, luz: 1.12 }), { sc, cam, mira, sol } = E; suelo(sc, 0, 0.36);
const COL = ['#4f7259', '#d08770', '#8faf9a', '#e0a04e', '#6d8f9c', '#b9725d', '#f0c98a'], ESC = 0.8, N = 7;
const PER = [[0, 0], [0.5, 0], [0.62, 0.03], [0.74, 0.2], [0.83, 0.5], [0.85, 0.82], [0.8, 1.12], [0.7, 1.36], [0.585, 1.56], [0.53, 1.7], [0.545, 1.86], [0.565, 2.02], [0.53, 2.22], [0.41, 2.4], [0.22, 2.5], [0.0001, 2.53]];
const curva = new THREE.SplineCurve(PER.slice(2).map((p) => new THREE.Vector2(...p))), PTS = [new THREE.Vector2(0.0001, 0), new THREE.Vector2(0.5, 0), new THREE.Vector2(0.58, 0.008), ...curva.getPoints(72)], CORTE = 0.98;
function dibuja(i) { // lienzo 2048×1024: u = vuelta, v = altura. La cara queda en el centro
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d'), Y = (y) => 1024 - y / 2.53 * 1024, base = COL[i], ult = i === N - 1;
  g.fillStyle = base; g.fillRect(0, 0, 2048, 1024);
  const osc = new THREE.Color(base).multiplyScalar(0.62).getStyle(), cla = new THREE.Color(base).lerp(new THREE.Color('#fff6e8'), 0.62).getStyle();
  g.fillStyle = osc; g.fillRect(0, Y(0.2), 2048, 200); // zócalo
  g.fillStyle = cla; for (let k = 0; k < 28; k++) { g.beginPath(); g.ellipse(36.5 + k * 73.1, Y(0.31), 9, 11, 0, 0, 7); g.fill(); }
  // motivo del cuerpo, distinto en cada una
  g.fillStyle = cla; g.strokeStyle = cla; g.lineWidth = 9; g.lineCap = 'round';
  for (let k = 0; k < 12; k++) { const x = k * 170.6 + 85.3; g.save(); g.translate(x, Y(0.7)); const s = 1;
    if (i % 4 === 0) { for (let j = 0; j < 5; j++) { g.save(); g.rotate((j - 2) * 0.5); g.beginPath(); g.ellipse(0, -36, 12, 34, 0, 0, 7); g.fill(); g.restore(); } }
    else if (i % 4 === 1) { for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(0, 14, 20 + j * 21, Math.PI, 0); g.stroke(); } }
    else if (i % 4 === 2) { g.beginPath(); g.moveTo(0, 40); g.lineTo(0, -48); g.stroke(); for (let j = 0; j < 3; j++) [-1, 1].forEach((q) => { g.save(); g.translate(q * 19, 14 - j * 28); g.rotate(q * 0.75); g.beginPath(); g.ellipse(0, 0, 9, 20, 0, 0, 7); g.fill(); g.restore(); }); }
    else { for (let j = 0; j < 8; j++) { g.save(); g.rotate(j * Math.PI / 4); g.beginPath(); g.ellipse(0, -29, 8, 18, 0, 0, 7); g.fill(); g.restore(); } g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); }
    g.restore(); }
  // pañuelo y cara
  const sx = 1.16, cy = Y(2.03); g.fillStyle = osc; g.beginPath(); g.moveTo(0, Y(1.66)); g.lineTo(2048, Y(1.66)); g.lineTo(2048, Y(1.735)); g.lineTo(0, Y(1.735)); g.fill();
  g.fillStyle = cla; g.beginPath(); g.ellipse(1024, cy, 262 * sx, 146, 0, 0, 7); g.fill();
  g.fillStyle = '#f6e3d0'; g.beginPath(); g.ellipse(1024, cy, 240 * sx, 131, 0, 0, 7); g.fill();
  // pelo: dos ondas que caen a los lados, recortadas en la cara
  g.save(); g.beginPath(); g.ellipse(1024, cy, 240 * sx, 131, 0, 0, 7); g.clip(); g.fillStyle = ['#4a342b', '#5b3f31', '#6b4a37', '#4a342b', '#7a5640', '#5b3f31', '#8a6145'][i];
  g.beginPath(); g.moveTo(1024, cy - 86); [-1, 1].forEach((q) => { g.moveTo(1024, cy - 92); g.bezierCurveTo(1024 + q * 120, cy - 70, 1024 + q * 210, cy - 30, 1024 + q * 262, cy + 50); g.lineTo(1024 + q * 330, cy - 160); g.lineTo(1024, cy - 160); }); g.fill(); g.restore();
  g.fillStyle = 'rgba(208,110,85,.36)'; [-1, 1].forEach((q) => { g.beginPath(); g.ellipse(1024 + q * 142, cy + 48, 42, 22, 0, 0, 7); g.fill(); });
  g.strokeStyle = '#3a2c26'; g.lineCap = 'round'; g.lineWidth = 9; [-1, 1].forEach((q) => { g.beginPath(); if (ult) { g.fillStyle = '#3a2c26'; g.ellipse(1024 + q * 84, cy + 8, 17, 16, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(1024 + q * 84 + 6, cy + 2, 5.5, 5, 0, 0, 7); g.fill(); } else { g.ellipse(1024 + q * 88, cy + 2, 32, 15, 0, 0.12 * Math.PI, 0.88 * Math.PI); g.stroke(); } });
  g.lineWidth = 8; g.beginPath(); g.ellipse(1024, cy + 50, 34, 16, 0, 0.14 * Math.PI, 0.86 * Math.PI); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function mitad(a, b, mat, dentro) {
  const g = new THREE.Group(), p = PTS.filter((q) => q.y >= a && q.y <= b), geo = new THREE.LatheGeometry(p, 96, -Math.PI, Math.PI * 2), u = geo.attributes.uv, y = geo.attributes.position; for (let i = 0; i < u.count; i++) u.setY(i, y.getY(i) / 2.53); malla(geo, mat, g);
  const f = malla(new THREE.LatheGeometry(p.filter((q) => q.x > 0.05).map((q) => new THREE.Vector2(q.x * 0.93, q.y)), 64), dentro, g); f.castShadow = false;
  const br = a === 0 ? p[p.length - 1] : p[0], an = malla(new THREE.TorusGeometry(br.x * 0.965, 0.026, 10, 96), dentro, g); an.rotation.x = Math.PI / 2; an.position.y = br.y; an.scale.z = 0.5; return g;
}
const madera = new THREE.MeshStandardMaterial({ color: 0xe3bf92, roughness: 0.8, side: THREE.DoubleSide }), M = [];
for (let i = 0; i < N; i++) {
  const mat = new THREE.MeshPhysicalMaterial({ map: dibuja(i), roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.32 }), g = new THREE.Group(), aba = mitad(0, CORTE, mat, madera), arr = mitad(CORTE - 0.02, 3, mat, madera), e = ESC ** i; g.scale.setScalar(e); g.add(aba, arr); sc.add(g); g.visible = i === 0;
  M.push({ g, aba, arr, e, ab: 0, mat, hop: 0 });
}
const halo = new THREE.PointLight(0xffd9a0, 0, 6, 1.6); sc.add(halo);
let nivel = 0, zoom = 0, fin = 0, finObj = 0, salto = 0; // nivel = muñeca que se ve delante. ab 0→1: se abre, se aparta y se cierra detrás
const sitio = (i) => { const l = i % 2 ? 1 : -1, k = Math.floor(i / 2); return [l * (1.15 + k * 0.62) * (1 - i * 0.05), -1.5 - (2 - k) * 0.55]; };
const filaX = [-1.62, 1.66, -0.98, 1.12, -0.52, 0.66, 0.06], filaZ = [-1.5, -1.25, -0.45, -0.25, 0.35, 0.5, 1.15];
E.cada((t, dt) => {
  zoom += (nivel - zoom) * (1 - Math.exp(-dt * 2.2)); fin += (finObj - fin) * (1 - Math.exp(-dt * 1.7)); salto = Math.max(0, salto - dt * 2.2);
  M.forEach((m, i) => {
    const obj = i < nivel ? 1 : 0; m.ab += Math.sign(obj - m.ab) * Math.min(Math.abs(obj - m.ab), dt / 2.8); const a = m.ab;
    const sube = suave(a / 0.3), va = suave((a - 0.44) / 0.24), cae = suave((a - 0.72) / 0.28), lado = i % 2 ? 1 : -1, an0 = M[i - 1], b0 = an0 ? an0.ab : 1, [sx, sz] = sitio(i), f = suave(fin);
    m.arr.position.y = (sube - cae) * 1.15; m.arr.rotation.z = -lado * (sube - cae) * 0.5; m.arr.position.x = lado * suave((a - 0.08) / 0.26) * (1 - cae) * 1.75;
    m.g.position.x = mezcla(va * sx, filaX[i], f); m.g.position.z = mezcla(va * sz, filaZ[i], f); m.g.position.y = an0 ? (suave((b0 - 0.24) / 0.2) - suave((b0 - 0.68) / 0.18)) * 1.04 * an0.e : 0;
    m.g.visible = i <= nivel || a > 0; if (i === nivel) { const b = CALMA ? 0 : Math.sin(t * 1.4) * 0.006; m.g.scale.set(m.e * (1 - b - salto * 0.03 * Math.sin(salto * 9)), m.e * (1 + b + salto * 0.05 * Math.sin(salto * 9)), m.e * (1 - b)); m.g.rotation.y = mira.giro + mira.x * 0.35 + (CALMA ? 0 : Math.sin(t * 0.6) * 0.07) + salto * 0.25 * Math.sin(salto * 7); } else { m.g.rotation.y = mezcla(m.g.rotation.y, i % 2 ? -0.32 : 0.32, 1 - Math.exp(-dt * 2)); }
  });
  const e = ESC ** zoom, an = cam.aspect, ang = mezcla(1, 1.18, tope(1.3 - an)), alto = 2.53 * e, d = mezcla(6.9 * ang * (e * 0.86 + 0.14), an > 1 ? 7.9 : 7.9 / Math.max(an, 0.5), suave(fin)), my = mezcla(alto * 0.5, 0.98, suave(fin));
  cam.position.set(0, my + d * 0.13, d); cam.lookAt(0, my, 0); const u = nivel === N - 1 ? 1 : 0; halo.intensity += (u * 2.4 - halo.intensity) * dt; halo.position.set(0, 0.8, mezcla(1.1, 2.2, fin));
});

/* ── Preguntas ── */
const P = DATOS.p, B = DATOS.b; let resp = B.map((b) => b.q.map(() => null));
function inicio() {
  resp = B.map((b) => b.q.map(() => null)); nivel = 0; finObj = 0; rotulo('');
  poner('<h1>Dentro de ti sigue el peque que fuiste</h1><p class="sub">Seis capas y cuatro preguntas en cada una. Al llegar al centro verás qué aprendiste entonces y cómo aparece hoy con tu peque.</p><button class="boton" id="ir">Empezar el viaje</button><p class="sub" style="font-size:15px;text-align:center">Unos 6 minutos. Tus respuestas no se guardan.</p>'); $('#ir').onclick = () => capa(0);
}
function capa(b) {
  nivel = b; const h = poner('<button class="volver">' + ATRAS + 'Volver</button><span class="capa">Capa ' + (b + 1) + ' de 6</span><h1>' + esc(B[b].t) + '</h1><p class="sub">' + esc(B[b].d) + '</p><button class="boton">Empezar</button>'); rotulo('');
  $('.volver', h).onclick = () => (b ? pregunta(b - 1, 3) : inicio()); $('.boton', h).onclick = () => pregunta(b, 0);
}
function pregunta(b, q) {
  const x = B[b].q[q]; nivel = b; rotulo('');
  const h = poner('<button class="volver">' + ATRAS + 'Volver</button><span class="capa">Capa ' + (b + 1) + ' de 6</span><div class="puntos" role="img" aria-label="Pregunta ' + (q + 1) + ' de 4">' + [0, 1, 2, 3].map((i) => '<i class="' + (i < q ? 'si' : i === q ? 'ya' : '') + '"></i>').join('') + '</div><h1 class="preg">' + esc(x.p) + '</h1><div class="opciones">' + x.o.map((o, i) => '<button class="op" data-i="' + i + '" aria-pressed="' + (resp[b][q] === i) + '"><b>' + esc(o[0]) + '</b></button>').join('') + '</div>', 'alta');
  $('.volver', h).onclick = () => (q ? pregunta(b, q - 1) : capa(b)); let ya = false;
  $$('.op', h).forEach((o) => { o.onclick = () => { if (ya) return; ya = true; resp[b][q] = +o.dataset.i; $$('.op', h).forEach((p) => p.setAttribute('aria-pressed', p === o)); salto = 1; vibra(10); setTimeout(() => { if (q < 3) pregunta(b, q + 1); else if (b < 5) { vibra([15, 60, 25]); capa(b + 1); } else llega(); }, 380); }; });
}
function llega() {
  nivel = 6; rotulo(''); vibra([15, 60, 25]);
  poner('<h1>Aquí está</h1><p class="sub">El peque que fuiste. Hizo lo que pudo con lo que tenía, y lo que aprendió le sirvió para sentirse a salvo.</p><button class="boton" id="ver">Ver qué aprendió</button>'); $('#ver').onclick = resultado;
}
function calcula() {
  const s = { perfecto: 0, complacer: 0, controlar: 0, auto: 0, vinculo: 0 };
  B.forEach((b, i) => b.q.forEach((q, j) => { const o = q.o[resp[i][j]]; if (!o) return; o[2].split('+').forEach((p) => { if (p in s) s[p] += o[1]; }); }));
  const r = Object.entries(s).sort((a, b) => b[1] - a[1]); return { p: r[0][0], s: r[1][1] >= r[0][1] * 0.7 && r[0][1] > 0 ? r[1][0] : null, cero: r[0][1] === 0 };
}
function resultado() {
  const r = calcula(), p = P[r.p]; finObj = 1; const li = (a) => '<ul class="lista">' + a.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>';
  if (r.cero) { rotulo(''); poner('<h1>Creciste con una base segura</h1><p class="sub">Ninguna de las cinco tendencias destaca en tus respuestas. Esa seguridad es justo lo que puedes darle hoy a tu peque.</p><div class="pie"><button class="texto" id="rep">Repetir el viaje</button></div>'); $('#rep').onclick = inicio; return; }
  const h = poner('<h1>' + esc(p.titulo) + '</h1><p class="sub">Las experiencias de tu infancia han dado forma a tu manera de relacionarte con las emociones, los límites y el vínculo. No es una etiqueta, es una tendencia aprendida. Y todo lo que se aprende puede transformarse.</p>'
    + '<div class="bloque"><h2>Lo que aprendiste</h2><p>' + esc(p.aprendiste) + '</p></div><div class="frase"><small>El miedo de fondo</small>' + esc(p.miedo) + '</div>'
    + '<div class="bloque"><h2>Cómo puede aparecer hoy en tu crianza</h2>' + li(p.hoy) + '</div><div class="bloque"><h2>Qué puedes empezar a hacer desde hoy</h2>' + li(p.acciones) + '</div><div class="bloque"><h2>Tus fortalezas</h2>' + li(p.fortalezas) + '</div><div class="bloque"><h2>Posibles riesgos si no se hace consciente</h2>' + li(p.riesgos) + '</div>'
    + (r.s ? '<div class="bloque"><h2>También hay algo de esto</h2><p>Además de tu tendencia principal, ' + P[r.s].sec + '. En algunas situaciones puedes activar patrones de ambas, especialmente bajo estrés.</p></div>' : '')
    + '<div class="bloque"><h2><label for="ref">¿Qué te llevas de este viaje?</label></h2><p class="sub" style="margin-top:4px">Escribe solo para ti. No se guarda ni se envía.</p><textarea id="ref" rows="4"></textarea></div><div class="pie"><button class="texto" id="rep">Repetir el viaje</button></div>', 'alta');
  rotulo(''); $('#rep').onclick = inicio;
}
inicio();
if (location.hostname === '127.0.0.1') window.__v = { va: (n) => { nivel = n; }, llena: () => { resp = B.map((b) => b.q.map(() => 3)); llega(); }, resultado, calcula, pon: (r) => { resp = r; } };

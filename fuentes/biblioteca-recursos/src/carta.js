import { THREE, C, $, $$, esc, ATRAS, poner, rotulo, vibra, escena, suelo, malla, barro, acerca, mezcla, tope, suave, azar, CALMA, cierre, activaCierre } from './comun.js';
import CARTAS from './carta.json';
import PREG from './preguntas.json';

/* ── Escena: una hoja que se va escribiendo con cada respuesta, se dobla y entra en su sobre ── */
const E = escena({ fov: 27, luz: 1.16 }), { sc, cam, mira } = E;
const pared = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.32 })); pared.position.z = -0.75; pared.receiveShadow = true; sc.add(pared);
const mundo = new THREE.Group(); sc.add(mundo);
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return [t, g, c]; }
const fibra = (g, w, h, col, n = 2600) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? 'rgba(120,95,65,.05)' : 'rgba(255,255,255,.16)'; g.fillRect(azar(i) * w, azar(i + 0.5) * h, 1 + azar(i + 2) * 5, 1 + azar(i + 3) * 2); } };
// Hoja: 3 paneles que se doblan. Mide 1.7 × 2.3
const HW = 1.72, HH = 2.4, P3 = HH / 3, geoH = new THREE.PlaneGeometry(HW, HH, 12, 60), orig = geoH.attributes.position.array.slice();
const [txH, gH, cH] = lienzo(1024, 1429, (g, w, h) => fibra(g, w, h, '#fbf5ea'));
const hoja = malla(geoH, new THREE.MeshStandardMaterial({ map: txH, roughness: 0.9, side: THREE.DoubleSide }), mundo);
const reng = []; for (let i = 0; i < 17; i++) reng.push({ y: 250 + i * 60 + (i > 5 ? 26 : 0) + (i > 11 ? 26 : 0), l: [5, 11].includes(i) ? 0.42 : i === 16 ? 0.62 : 0.86 + azar(i + 4) * 0.14 });
let escrito = 0, meta = 0, pint = -1;
function tinta(x) { // escritura cursiva simulada, renglón a renglón
  if (Math.abs(x - pint) < 0.002) return; pint = x; fibra(gH, 1024, 1429, '#fbf5ea', 700); gH.strokeStyle = '#41574b'; gH.lineWidth = 4.6; gH.lineCap = gH.lineJoin = 'round';
  const tot = x * reng.length; reng.forEach((r, i) => { const f = tope(tot - i); if (!f) return; const x1 = 112 + (800 * r.l) * f; let px = 112, k = i * 57; gH.beginPath(); let hueco = 0;
    while (px < x1) { if (hueco <= 0) { gH.moveTo(px, r.y); hueco = 5 + Math.floor(azar(k) * 8); } const a = azar(k + 0.3), alto = a > 0.82 ? 34 : a < 0.1 ? -20 : 15 + a * 6, w = 11 + azar(k + 0.7) * 6; gH.bezierCurveTo(px + w * 0.2, r.y - alto, px + w * 0.95, r.y - alto, px + w * 0.55, r.y - 2); gH.quadraticCurveTo(px + w * 0.7, r.y + 3, px + w, r.y); px += w; hueco--; k++; if (hueco <= 0) px += 15; } gH.stroke(); });
  txH.needsUpdate = true;
}
function dobla(f, viento, t) {
  const a = geoH.attributes.position, s = orig, th = f * Math.PI * 0.985;
  for (let i = 0; i < s.length; i += 3) {
    let y = s[i + 1], z = 0; const m = P3 / 2;
    if (y > m) { const d = y - m, h = suave(f * 1.7 - 0.7) * Math.PI * 0.965; y = m + Math.cos(h) * d; z = Math.sin(h) * d + 0.02 * f; } else if (y < -m) { const d = -m - y, h = suave(f * 1.7) * Math.PI * 0.985; y = -m - Math.cos(h) * d; z = Math.sin(h) * d + 0.008 * f; }
    z += (1 - f) * viento * (0.05 * Math.sin(s[i] * 1.6 + t * 1.1) + 0.06 * Math.sin(s[i + 1] * 1.3 + t * 0.9) + s[i] * s[i] * 0.05);
    a.array[i + 1] = y; a.array[i + 2] = z;
  } a.needsUpdate = true; geoH.computeVertexNormals();
}
// Sobre
const SW = 1.95, SH = 1.24, sobre = new THREE.Group(); mundo.add(sobre);
const [txS] = lienzo(1024, 650, (g, w, h) => fibra(g, w, h, '#a9c1b0', 3000)), mS = new THREE.MeshStandardMaterial({ map: txS, roughness: 0.88, side: THREE.DoubleSide });
const forma = (pts, r = 0.05) => { const s = new THREE.Shape(); pts.forEach((p, i) => { const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length], v = (q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) / d * r, p[1] + (q[1] - p[1]) / d * r]; }, e = v(a), o = v(b); i ? s.lineTo(...e) : s.moveTo(...e); s.quadraticCurveTo(p[0], p[1], ...o); }); s.closePath(); return s; };
const pieza = (pts, z, r, mat = mS, padre = sobre) => { const g = new THREE.ExtrudeGeometry(forma(pts, r), { depth: 0.012, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 10 }); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / SW + 0.5, u.getY(i) / SW * 1.57 + 0.5); const m = malla(g, mat, padre); m.position.z = z; return m; };
const w2 = SW / 2, h2 = SH / 2, mD = mS.clone(); mD.color.set(0xd9e6dc);
pieza([[-w2, -h2], [w2, -h2], [w2, h2], [-w2, h2]], -0.05, 0.04, mD);
pieza([[-w2, -h2], [-w2, h2], [0.05, -0.06]], 0.075, 0.03); pieza([[w2, -h2], [w2, h2], [-0.05, -0.06]], 0.075, 0.03); pieza([[-w2, -h2], [w2, -h2], [0, 0.13]], 0.098, 0.05);
const gozne = new THREE.Group(); gozne.position.set(0, h2 - 0.012, 0.02); sobre.add(gozne); const solapa = pieza([[-w2, 0], [w2, 0], [0, -0.86]], 0, 0.06, mS, gozne);
// Sello de lacre con la S del logo
const sello = new THREE.Group(); sobre.add(sello); sello.position.set(0, -0.2, 0.16);
const gl = new THREE.CylinderGeometry(0.2, 0.215, 0.055, 64, 1); { const a = gl.attributes.position; for (let i = 0; i < a.count; i++) { const an = Math.atan2(a.getZ(i), a.getX(i)), k = 1 + 0.035 * Math.sin(an * 5 + 1) + 0.025 * Math.sin(an * 8 + 2); a.setX(i, a.getX(i) * k); a.setZ(i, a.getZ(i) * k); } } gl.rotateX(Math.PI / 2); gl.computeVertexNormals();
const mL = new THREE.MeshPhysicalMaterial({ color: 0xb8573f, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.25 }); malla(gl, mL, sello); const ari = malla(new THREE.TorusGeometry(0.148, 0.013, 12, 64), mL, sello); ari.position.z = 0.03;
class ese extends THREE.Curve { getPoint(t, o = new THREE.Vector3()) { const y = 0.085 - t * 0.17; return o.set(0.055 * Math.sin((t * 2 - 1) * Math.PI) * 1.0, y, 0.032); } } malla(new THREE.TubeGeometry(new ese(), 48, 0.014, 10), mL, sello);
sello.name = 'sello';
const S = { dob: 0, dentro: 0, sob: 0, sol: 0, sel: 0, abre: 0 }, D = { ...S }; let lado = 0, fase = 'escribe';
E.cada((t, dt) => {
  escrito += Math.sign(meta - escrito) * Math.min(Math.abs(meta - escrito), dt * 0.16); tinta(escrito); for (const k in S) acerca(S, k, D[k], dt, k === 'sel' ? 9 : 2.6);
  dobla(S.dob, CALMA ? 0 : 1, t); const v = CALMA ? 0 : 1;
  hoja.scale.setScalar(mezcla(1, 0.97, S.dob)); hoja.position.set(0, mezcla(mezcla(0, 1.25, S.dob), -0.04, S.dentro), mezcla(0.02, 0.018, S.dentro)); hoja.rotation.z = mezcla(-0.05, 0, S.dob); hoja.renderOrder = 1; hoja.scale.z = mezcla(1, 0.4, S.dob);
  sobre.position.y = mezcla(-3.4, 0, S.sob) - S.abre * 0.45; gozne.rotation.x = mezcla(-Math.PI * 0.94, 0, S.sol); gozne.position.z = mezcla(-0.03, 0.122, S.sol); sello.scale.setScalar(Math.max(0.0001, S.sel)); sello.position.z = 0.158 + (1 - S.sel) * 0.7; sello.visible = S.sel > 0.02;
  const lat = S.dob > 0.5 ? 0.13 : 0.2; mundo.rotation.y = mira.x * lat + mira.giro * 0.5 + v * Math.sin(t * 0.5) * 0.09; mundo.rotation.x = mira.y * 0.07 + v * Math.sin(t * 0.7) * 0.03 - 0.03; mundo.position.y = v * Math.sin(t * 0.9) * 0.03;
  const an = cam.aspect, d = Math.max(mezcla(6.3, 4.7, S.sob * (1 - S.abre)), 4.6 / Math.max(an, 0.4) * mezcla(1, 1, S.sob)); cam.position.set(0, 0.05, d); cam.lookAt(0, mezcla(-0.12, -0.08, S.sob), 0);
});

/* ── Preguntas ── */
const P = { ...CARTAS.c }, V = CARTAS.v; let resp = [];
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
function inicio() {
  resp = []; meta = 0.06; Object.assign(D, { dob: 0, dentro: 0, sob: 0, sol: 0, sel: 0, abre: 0 }); fase = 'escribe'; rotulo('');
  poner('<h1>Hay una carta que nadie te escribió</h1><p class="sub">Habla de lo que te pasa en la crianza y de cómo te sientes. Contesta cuatro preguntas y se irá escribiendo.</p><button class="boton" id="ir">Empezar mi carta</button>'); $('#ir').onclick = () => pregunta(0);
}
function pregunta(i) {
  const q = PREG[i]; meta = 0.06 + i * 0.235; rotulo('');
  const h = poner('<button class="volver">' + ATRAS + 'Volver</button><div class="puntos" role="img" aria-label="Pregunta ' + (i + 1) + ' de 4">' + [0, 1, 2, 3].map((k) => '<i class="' + (k < i ? 'si' : k === i ? 'ya' : '') + '"></i>').join('') + '</div><h1 class="preg">' + esc(q.t) + '</h1><p class="sub">' + esc(q.s) + '</p><div class="opciones">' + q.o.map((o) => '<button class="op" data-v="' + esc(o[0]) + '" aria-pressed="' + (resp[i] === o[0]) + '"><b>' + esc(o[1]) + '</b><small>' + esc(o[2]) + '</small></button>').join('') + '</div>', 'alta');
  $('.volver', h).onclick = () => (i ? pregunta(i - 1) : inicio()); let ya = false;
  $$('.op', h).forEach((o) => { o.onclick = () => { if (ya) return; ya = true; resp[i] = o.dataset.v; $$('.op', h).forEach((p) => p.setAttribute('aria-pressed', p === o)); vibra(10); meta = 0.06 + (i + 1) * 0.235; setTimeout(() => (i < 3 ? pregunta(i + 1) : cierra()), 420); }; });
}
export function perfil(r) { const s = { desbordado: 0, duda: 0, patron: 0, conflicto: 0, exigente: 0 }; r.forEach((x) => { if (V[x]) s[V[x]]++; }); return Object.keys(s).reduce((a, b) => (s[b] > s[a] ? b : a)); }
async function cierra() {
  const p = perfil(resp); fase = 'cierra'; meta = 1; const h = poner('<h1>Tu carta ya está escrita</h1><p class="sub" id="es" aria-live="polite">Un momento, la estoy cerrando.</p><button class="boton" id="abre" hidden>Romper el sello</button>', 'plena');
  await espera(1500); D.dob = 1; await espera(1300); D.sob = 1; await espera(900); D.dentro = 1; await espera(1000); D.sol = 1; await espera(1000); D.sel = 1; vibra(35); await espera(500); if (!$('#abre')) return; fase = 'cerrada';
  $('#es').textContent = 'Léela con calma, en un sitio donde nadie te necesite durante dos minutos.'; $('#abre').hidden = false; const ab = () => { if (fase === 'cerrada') abre(p); }; $('#abre').onclick = ab; E.toca(() => (fase === 'cerrada' ? [sobre] : []), ab);
}
async function abre(p) { fase = 'abre'; vibra([20, 40, 60]); D.sel = 0; $('#abre').hidden = true; $('#es').textContent = ' '; await espera(350); D.sol = 0; await espera(800); D.dentro = 0; D.abre = 1; await espera(700); D.dob = 0; await espera(500); D.sob = 0; await espera(700); carta(p); }
const FECHA = () => new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
function carta(k) {
  const c = P[k]; meta = 1; escrito = Math.max(escrito, 0.99); fase = 'lee'; Object.assign(D, { dob: 0, dentro: 0, sob: 0, sol: 0, sel: 0, abre: 0 });
  const h = poner('<article class="papel"><p class="fecha">' + FECHA() + '</p><h1 class="para">Querido/a,</h1>' + c.texto.map((t) => '<p>' + t.replace(/"([^"]*)"/g, '«$1»') + '</p>').join('') + '<p class="firma">Con cariño y sin juicio,<b>Paloma</b></p></article><button class="boton" id="pdf">Guardar mi carta</button><p class="sub" id="av" role="status" style="text-align:center"></p>' + cierre('Lo que sientes también se trabaja', 'Ponerle palabras es el primer paso. El siguiente es saber qué hacer mañana, cuando vuelva a ocurrir.') + '<div class="pie"><button class="texto" id="rep">Responder otra vez</button></div>', 'alta'); activaCierre(h); rotulo('');
  const ps = $$('.papel p', h); if (!CALMA && 'IntersectionObserver' in window) { const o = new IntersectionObserver((e) => e.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('ve'); o.unobserve(x.target); } }), { threshold: 0.2, rootMargin: '0px 0px -7% 0px' }); ps.forEach((p) => { p.classList.add('es'); o.observe(p); }); }
  $('#pdf').onclick = () => guarda(c); $('#rep').onclick = inicio;
}
/* PDF de una página A4, dibujado aquí mismo (sin librerías) */
async function guarda(c) {
  const b = $('#pdf'); b.disabled = true; try {
    try { await Promise.all(['400 40px "DM Sans"', '700 40px "DM Sans"'].map((f) => document.fonts.load(f))); } catch (e) {}
    const W = 1654, H = 2339, k = document.createElement('canvas'); k.width = W; k.height = H; const g = k.getContext('2d'); fibra(g, W, H, '#fbf5ea', 5000); g.textBaseline = 'alphabetic'; const X = 210, A = W - 420;
    let tam = 39, lineas; const parte = () => { g.font = '400 ' + tam + 'px "DM Sans", sans-serif'; lineas = []; c.texto.forEach((t) => { let l = ''; t.replace(/"([^"]*)"/g, '«$1»').split(' ').forEach((w) => { if (g.measureText(l + w).width > A) { lineas.push(l.trim()); l = ''; } l += w + ' '; }); lineas.push(l.trim(), null); }); return lineas.reduce((s, l) => s + (l === null ? tam * 0.75 : tam * 1.52), 0); }; while (parte() > 1500 && tam > 26) tam--;
    g.fillStyle = '#66625d'; g.font = '500 30px "DM Sans", sans-serif'; g.fillText(FECHA(), X, 230); g.fillStyle = '#3A3A3A'; g.font = '700 62px "DM Sans", sans-serif'; g.fillText('Querido/a,', X, 350); g.font = '400 ' + tam + 'px "DM Sans", sans-serif'; let y = 455; lineas.forEach((l) => { if (l === null) y += tam * 0.75; else { g.fillText(l, X, y); y += tam * 1.52; } });
    g.fillStyle = '#4f7259'; g.font = '500 36px "DM Sans", sans-serif'; g.fillText('Con cariño y sin juicio,', X, y + 50); g.font = '700 50px "DM Sans", sans-serif'; g.fillText('Paloma', X, y + 116); g.fillStyle = '#66625d'; g.font = '500 26px "DM Sans", sans-serif'; g.fillText('Método Synesis', X, H - 130);
    const bin = atob(k.toDataURL('image/jpeg', 0.9).split(',')[1]), img = Uint8Array.from(bin, (z) => z.charCodeAt(0)), enc = new TextEncoder(), tro = [], pos = []; let n = 0; const mete = (d) => { const u = typeof d === 'string' ? enc.encode(d) : d; tro.push(u); n += u.length; }, ob = (i, d) => { pos[i] = n; mete(i + ' 0 obj\n' + d); };
    const co = 'q 595.28 0 0 841.89 0 0 cm /I Do Q'; mete('%PDF-1.4\n'); ob(1, '<</Type/Catalog/Pages 2 0 R>>\nendobj\n'); ob(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>\nendobj\n'); ob(3, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>\nendobj\n'); ob(4, '<</Type/XObject/Subtype/Image/Width ' + W + '/Height ' + H + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + img.length + '>>stream\n'); mete(img); mete('\nendstream\nendobj\n'); ob(5, '<</Length ' + co.length + '>>stream\n' + co + '\nendstream\nendobj\n'); const x = n; mete('xref\n0 6\n0000000000 65535 f \n' + [1, 2, 3, 4, 5].map((i) => String(pos[i]).padStart(10, '0') + ' 00000 n \n').join('') + 'trailer<</Size 6/Root 1 0 R>>\nstartxref\n' + x + '\n%%EOF');
    const f = new File(tro, 'Mi carta - Synesis.pdf', { type: 'application/pdf' }); if (location.hostname === '127.0.0.1') window.__pdf = f;
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60e3); $('#av').textContent = 'Carta guardada en tus descargas.';
  } catch (e) { $('#av').textContent = 'No se ha podido guardar. Haz una captura de pantalla de la carta.'; } finally { b.disabled = false; }
}
const directa = new URLSearchParams(location.search).get('carta'); if (P[directa]) carta(directa); else inicio();
if (location.hostname === '127.0.0.1') window.__c = { cierra, resp: (r) => { resp = r; }, carta, perfil };

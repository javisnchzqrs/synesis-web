import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
export { THREE };
export const CALMA = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const C = { noche: 0x25302b, beige: 0xf3ede4, salvia: 0x8faf9a, salviaD: 0x4f7259, terra: 0xd08770, rojo: 0xc4553d, ambar: 0xe0a04e, verde: 0x86b594, apagado: 0x46534d };
export const $ = (s, d) => (d || document).querySelector(s);
export const $$ = (s, d) => [...(d || document).querySelectorAll(s)];
export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const ATRAS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
export const mezcla = (a, b, t) => a + (b - a) * t;
export const tope = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const suave = (x) => { x = tope(x); return x * x * (3 - 2 * x); };
export const azar = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export function poner(html, clase) {
  const h = $('#hoja'); if (__MUESTRA__) avisa('cierre', { ve: false }); h.innerHTML = '<div class="sube">' + html + '</div>'; document.body.className = clase || '';
  scrollTo(0, 0); const t = $('h1', h); if (t) { t.tabIndex = -1; t.style.outline = 'none'; t.focus({ preventScroll: true }); }
  return h.firstChild;
}
export function rotulo(t) { const r = $('#rotulo'); if (!r) return; if (!t) { r.style.opacity = 0; return; } r.textContent = t; r.style.opacity = 1; }
export function vibra(p) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} }

/* Escena común: misma luz, mismo material y mismo fondo en todos los recursos. Si no hay WebGL, el recurso sigue funcionando sin dibujo. */
export function escena(op = {}) {
  const cv = $('#escena canvas'), sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(op.fov || 30, 1, 0.1, 80);
  sc.background = new THREE.Color(C.noche);
  let r; try { r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return { sc, cam, THREE, cada() {}, mira: { x: 0, y: 0 }, toca() {}, sin: true }; }
  r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = op.luz || 1.08;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const pm = new THREE.PMREMGenerator(r); sc.environment = pm.fromScene(new RoomEnvironment(), 0.05).texture; sc.environmentIntensity = op.ambiente ?? 0.42;
  const sol = new THREE.DirectionalLight(0xfff0de, 2.3); sol.position.set(3.5, 6, 5); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.radius = 7; sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.03;
  Object.assign(sol.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 20 }); sc.add(sol);
  const contra = new THREE.DirectionalLight(0x9fc7b0, 1.1); contra.position.set(-4, 2.5, -4); sc.add(contra);
  const mira = { x: 0, y: 0, tx: 0, ty: 0, giro: 0, vel: 0 }, fns = []; let W = 0, H = 0;
  function talla() { const b = cv.parentNode.getBoundingClientRect(); if (Math.abs(b.width - W) < 1 && Math.abs(b.height - H) < 1) return; W = b.width; H = b.height; r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
  talla(); new ResizeObserver(() => { talla(); r.render(sc, cam); }).observe(cv.parentNode);
  let bajo = null;
  cv.addEventListener('pointerdown', (e) => { bajo = { x: e.clientX, y: e.clientY, u: e.clientX }; });
  addEventListener('pointermove', (e) => { mira.tx = e.clientX / innerWidth * 2 - 1; mira.ty = e.clientY / innerHeight * 2 - 1; if (bajo) { mira.vel = (e.clientX - bajo.u) * 0.011; mira.giro += mira.vel; bajo.u = e.clientX; } });
  const ray = new THREE.Raycaster(); let tocar = null;
  addEventListener('pointerup', (e) => { if (bajo && tocar && Math.hypot(e.clientX - bajo.x, e.clientY - bajo.y) < 8) { const b = cv.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); const h = ray.intersectObjects(tocar.objs(), true)[0]; if (h) tocar.fn(h.object, h); } bajo = null; });
  addEventListener('pointercancel', () => { bajo = null; });
  let ant = performance.now(), t = 0, visible = true, pr = r.getPixelRatio(), cn = 0, cs = 0, saltar = 30, previo = 0, previoPr = pr, listo = false; new IntersectionObserver((x) => { visible = x[0].isIntersecting; }).observe(cv);
  function cuadro(ms) {
    requestAnimationFrame(cuadro); const real = ms - ant, dt = Math.min(0.05, real / 1000); ant = ms; if (document.hidden || !visible || (innerWidth < 900 && scrollY > H && !document.body.classList.contains('fija'))) return; t += dt;
    // Si el móvil va justo, baja la nitidez. Si bajarla no lo hace más fluido, recupera la calidad y no insiste
    if (saltar > 0) saltar--; else if (!listo && real < 200) {
      cs += real; if (++cn === 45) {
        const m = cs / cn, pon = (v) => { pr = v; r.setPixelRatio(v); r.setSize(W, H, false); };
        if (previo && m > previo * 0.88) { pon(previoPr); listo = true; } else if (m > 21 && pr > 1) { previo = m; previoPr = pr; pon(Math.max(1, pr - 0.5)); } else { previo = 0; if (pr <= 1) listo = true; }
        cn = cs = 0; saltar = 10;
      }
    }
    const k = 1 - Math.exp(-dt * 4); mira.x += (mira.tx - mira.x) * k; mira.y += (mira.ty - mira.y) * k; if (!bajo) { mira.giro += mira.vel; mira.vel *= 0.93; }
    fns.forEach((f) => f(t, dt)); r.render(sc, cam);
  }
  requestAnimationFrame(cuadro);
  return { sc, cam, r, sol, mira, cada: (f) => fns.push(f), toca: (objs, fn) => { tocar = { objs, fn }; } };
}
// Suelo invisible que solo recoge la sombra
export function suelo(sc, y, op = 0.34) { const m = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: op })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; sc.add(m); return m; }
export const barro = (color, mas) => new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0, ...mas });
// Piedra: esfera achatada con ondulación suave
export function piedra(rx, ry, rz, semilla = 1, onda = 0.05, det = 28) {
  const g = new THREE.IcosahedronGeometry(1, det), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const n = 1 + onda * (Math.sin(v.x * 2.3 + semilla) * Math.cos(v.y * 2.1 + semilla * 1.7) + 0.6 * Math.sin(v.z * 3.1 + semilla * 2.3)); p.setXYZ(i, v.x * rx * n, v.y * ry * n, v.z * rz * n); }
  g.computeVertexNormals(); return g;
}
export function malla(g, m, padre) { const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = true; if (padre) padre.add(x); return x; }
export const acerca = (o, k, v, dt, vel = 4) => { o[k] += (v - o[k]) * (1 - Math.exp(-dt * vel)); };

// Acordeón: uno abierto cada vez. avisa(i | -1) mueve la escena
export function acordeon(caja, avisa) {
  const bs = [...caja.querySelectorAll('.ac>button')];
  bs.forEach((b, i) => { b.setAttribute('aria-expanded', 'false'); b.nextElementSibling.hidden = true; b.onclick = () => { const ab = b.getAttribute('aria-expanded') !== 'true'; bs.forEach((c) => { const si = c === b && ab; c.setAttribute('aria-expanded', si); c.nextElementSibling.hidden = !si; }); vibra(8); if (avisa) avisa(ab ? i : -1); if (ab) aVista(b); }; });
}
// Baja hasta un elemento dejando sitio a la escena fija y a las pestañas
export function aVista(el) { const fija = innerWidth < 900 && document.body.classList.contains('fija'), t = document.querySelector('.tabs'), m = (fija ? document.querySelector('#escena').offsetHeight : 0) + (t ? t.offsetHeight + 28 : 14); scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + scrollY - m), behavior: CALMA ? 'auto' : 'smooth' }); }

/* ── Modo muestra (biblioteca gratuita) ──
   __MUESTRA__ lo fija build.js. La biblioteca pasa ?p=problema, s=o (lo siguiente es la propuesta), h=0 (7 años o más: sin ofertas) */
export const MUESTRA = __MUESTRA__;
const Q = new URLSearchParams(location.search), DENTRO = window.parent !== window;
export const PROBLEMA = Q.get('p') || 'otro', OFRECE = Q.get('h') !== '0';
const LLAMADA = 'https://app.metodosynesis.com/reserva/?utm_source=instagram&utm_medium=organic&utm_campaign=biblioteca';
export function avisa(que, extra) { if (DENTRO) parent.postMessage(Object.assign({ synesis: que }, extra), location.origin); else if (que === 'seguir') location.href = '../index.html'; else if (que === 'hablar') location.href = LLAMADA; }
export const CANDADO = '<svg class="cand" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="En el acompañamiento"><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
export function cierre(titulo, texto) {
  if (!MUESTRA) return '';
  return '<section class="cierre"><h2>' + titulo + '</h2><p>' + texto + '</p><button class="boton" data-cierre>' + (Q.get('s') === 's' || !OFRECE ? 'Seguir mi camino' : 'Ver qué haría Paloma') + '</button></section>';
}
export function activaCierre(h) {
  const b = h.querySelector('[data-cierre]'); if (!b) return; b.onclick = () => avisa('seguir');
  if ('IntersectionObserver' in window) { const o = new IntersectionObserver((e) => { if (!b.isConnected) { o.disconnect(); return; } avisa('cierre', { ve: e[0].isIntersecting }); }); o.observe(b); }
}
export function cerrado(titulo, texto, lista) { // pantalla de lo que está dentro del acompañamiento
  return '<div class="cerrado"><p class="llave">' + CANDADO + 'Está en el acompañamiento</p><h1 class="h">' + titulo + '</h1><p class="sub">' + texto + '</p><ul class="lista">' + lista.map((x) => '<li>' + x + '</li>').join('') + '</ul><button class="boton oferta" data-hablar>Hablarlo con Paloma</button><p class="nota">Por videollamada, sin compromiso.</p></div>';
}
export const activaHablar = (h) => h.querySelectorAll('[data-hablar]').forEach((b) => { b.onclick = () => avisa('hablar'); });

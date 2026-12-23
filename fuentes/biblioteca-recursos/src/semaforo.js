import { THREE, C, $, $$, esc, ATRAS, poner, rotulo, vibra, escena, suelo, barro, piedra, malla, acerca, mezcla, tope, suave, azar, CALMA } from './comun.js';
import DATOS from './semaforo.json';

/* ── Escena: tres piedras. La de arriba (razón) está hecha de cuentas sueltas: está en obras ── */
const E = escena({ fov: 27 }), { sc, cam, mira } = E;
const torre = new THREE.Group(); sc.add(torre); suelo(sc, -1.62);
const grano = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 5200; i++) { const v = Math.floor(95 + azar(i) * 66); g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',.5)'; g.beginPath(); g.arc(azar(i + 0.2) * 512, azar(i + 0.6) * 512, 0.7 + azar(i + 0.9) * 2.6, 0, 7); g.fill(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); return t; })();
const mR = barro(C.rojo, { emissive: C.rojo, emissiveIntensity: 0, bumpMap: grano, bumpScale: 1.4, roughness: 0.78 }), mE = barro(C.ambar, { emissive: C.ambar, emissiveIntensity: 0, bumpMap: grano, bumpScale: 1.4, roughness: 0.78 }), mV = barro(0xffffff, { emissive: C.verde, emissiveIntensity: 0 });
const pR = malla(piedra(1.3, 0.6, 1.12, 2), mR, torre); pR.position.y = -1.03; pR.name = 'reptiliano';
const pE = malla(piedra(1.0, 0.52, 0.9, 5), mE, torre); pE.position.y = 0.02; pE.name = 'emocional';
const N = 340, cuentas = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.088, 3), mV, N); cuentas.castShadow = true; cuentas.receiveShadow = true; cuentas.name = 'racional'; cuentas.frustumCulled = false;
const alto = new THREE.Group(); alto.position.y = 0.93; torre.add(alto); alto.add(cuentas);
const base = [], lejos = [], col = new THREE.Color();
for (let i = 0; i < N; i++) {
  const y = 1 - (i + 0.5) / N * 2, a = i * 2.39996, r = Math.sqrt(1 - y * y), capa = i % 4 === 0 ? 0.72 : 1;
  base.push(new THREE.Vector3(Math.cos(a) * r * 0.74 * capa, y * 0.44 * capa, Math.sin(a) * r * 0.68 * capa));
  const q = azar(i), w = azar(i + 99) * Math.PI * 2, d = 0.85 + azar(i + 7) * 1.15; lejos.push(new THREE.Vector3(Math.cos(w) * d, -0.12 + q * 0.7, Math.sin(w) * d * 0.75));
  cuentas.setColorAt(i, col.set(azar(i + 3) > 0.86 ? C.beige : C.verde).offsetHSL(0, 0, (azar(i + 5) - 0.5) * 0.07));
}
const est = { orden: 0.55, rojo: 0.35, ambar: 0.35, verde: 0.35, tiembla: 0, zoom: 0 }, meta = { ...est };
const o3 = new THREE.Object3D(), gris = new THREE.Color(C.apagado), cR = new THREE.Color(C.rojo), cE = new THREE.Color(C.ambar), blanco = new THREE.Color(0xffffff);
E.cada((t, dt) => {
  for (const k in est) acerca(est, k, meta[k], dt, 3);
  const s = CALMA ? 0 : est.tiembla, pul = 0.5 + 0.5 * Math.sin(t * mezcla(1.6, 6, est.tiembla));
  mR.color.copy(gris).lerp(cR, tope(0.22 + est.rojo)); mR.emissiveIntensity = Math.max(0, est.rojo - 0.4) * (0.14 + 0.3 * pul);
  mE.color.copy(gris).lerp(cE, tope(0.22 + est.ambar)); mE.emissiveIntensity = Math.max(0, est.ambar - 0.4) * (0.1 + 0.2 * pul);
  mV.color.copy(gris).lerp(blanco, tope(0.3 + est.verde)); mV.emissiveIntensity = Math.max(0, est.verde - 0.5) * 0.28;
  pR.position.x = Math.sin(t * 31) * 0.022 * s; pR.rotation.z = Math.sin(t * 23) * 0.012 * s; pE.position.x = Math.sin(t * 27 + 1) * 0.03 * s; pE.rotation.z = Math.sin(t * 19) * 0.03 * s + Math.sin(t * 0.8) * 0.012;
  const o = suave(est.orden); alto.position.y = 0.9 + (1 - o) * 0.2;
  for (let i = 0; i < N; i++) { const b = base[i], l = lejos[i], f = (1 - o) * (0.45 + 0.55 * azar(i + 31)), g = t * 0.5 + i; o3.position.set(mezcla(b.x, l.x, f) + Math.sin(g) * 0.05 * f, mezcla(b.y, l.y, f) + Math.cos(g * 1.3) * 0.07 * f, mezcla(b.z, l.z, f)); o3.scale.setScalar(mezcla(1, 0.55 + azar(i + 12) * 0.5, f)); o3.updateMatrix(); cuentas.setMatrixAt(i, o3.matrix); }
  cuentas.instanceMatrix.needsUpdate = true;
  torre.rotation.y = mira.giro + mira.x * 0.25 + Math.sin(t * 0.25) * 0.14; const d = mezcla(10.6, 10.2, est.zoom); cam.position.set(0, 1.2 - mira.y * 0.25, d); cam.lookAt(0, 0.2, 0);
});
const luz = (o) => Object.assign(meta, o);

/* ── Textos ── */
const CEREBRO = {
  racional: ['La razón', 'Razona, empatiza y toma decisiones. Entre los 2 y los 6 años está en obras: por eso la ves a medio montar.'],
  emocional: ['La emoción', 'Siente con intensidad y distingue lo agradable de lo desagradable. En la infancia lleva la voz cantante.'],
  reptiliano: ['El instinto', 'Es el más antiguo: supervivencia y reacción inmediata. Se activa ante cualquier amenaza o frustración.']
};
const CATS = { desbordamiento: ['Se ha desbordado', 'Rabieta, llanto, gritos, pega o muerde'], resistencia: ['No quiere', 'Recoger, ducharse, apagar la tele, dormir, comer'], transicion: ['Le cuesta cambiar', 'Irse del parque, dejar de jugar, entrar al cole'], independencia: ['Quiere hacerlo solo', 'Se frustra si le ayudas, aunque no pueda'], conducta: ['No le entiendo', 'No me escucha, me ignora, hace lo contrario'] };
const ACTIVO = { reptiliano: ['Manda el instinto', { rojo: 1, ambar: 0.35, verde: 0, orden: 0, tiembla: 1, zoom: 1 }], emocional: ['Manda la emoción', { rojo: 0.1, ambar: 1, verde: 0.05, orden: 0.12, tiembla: 0.35, zoom: 1 }] };

function inicio(sel) {
  luz({ rojo: 0.4, ambar: 0.4, verde: 0.5, orden: 0.62, tiembla: 0, zoom: 0 }); rotulo('');
  const h = poner('<h1>¿Quién manda ahora en su cabeza?</h1><p class="sub">No lo hace a propósito. Toca cada piedra y verás quién lleva el mando.</p><div class="seg" role="group">' + ['reptiliano', 'emocional', 'racional'].map((k) => '<button type="button" data-k="' + k + '" aria-pressed="false">' + CEREBRO[k][0] + '</button>').join('') + '</div><p class="sub" id="que" aria-live="polite" style="min-height:78px;color:var(--antracita)">Tres partes de su cerebro, una encima de otra.</p><button class="boton" id="ir">¿Qué está pasando ahora?</button>');
  const pon = (k) => { $$('[data-k]', h).forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k)); $('#que').textContent = CEREBRO[k][1]; luz({ rojo: k === 'reptiliano' ? 1 : 0.1, ambar: k === 'emocional' ? 1 : 0.1, verde: k === 'racional' ? 0.95 : 0.1, orden: k === 'racional' ? 0.72 : 0.5 }); vibra(8); };
  $$('[data-k]', h).forEach((b) => { b.onclick = () => pon(b.dataset.k); }); E.toca(() => [pR, pE, cuentas], (o) => { if ($('#que')) pon(o.name); });
  $('#ir').onclick = categorias; if (sel) pon(sel);
}
function categorias() {
  luz({ rojo: 0.4, ambar: 0.4, verde: 0.4, orden: 0.5, tiembla: 0, zoom: 0 }); rotulo('');
  const h = poner('<button class="volver">' + ATRAS + 'Volver</button><h1>¿Qué está pasando ahora?</h1><div class="opciones">' + DATOS.map((g) => '<button class="op" data-c="' + g.c + '"><b>' + CATS[g.c][0] + '</b><small>' + CATS[g.c][1] + '</small></button>').join('') + '</div>', 'alta');
  $('.volver', h).onclick = () => inicio(); $$('.op', h).forEach((b) => { b.onclick = () => lista(b.dataset.c); });
}
function lista(c) {
  const g = DATOS.find((x) => x.c === c); rotulo('');
  const h = poner('<button class="volver">' + ATRAS + 'Volver</button><h1>' + CATS[c][0] + '</h1><p class="sub">¿Cuál se parece más?</p><div class="opciones">' + g.l.map((s) => '<button class="op" data-s="' + s.k + '"><b>' + esc(s.sit) + '</b></button>').join('') + '</div>', 'alta');
  $('.volver', h).onclick = categorias; $$('.op', h).forEach((b) => { b.onclick = () => caso(c, g.l.find((s) => s.k === b.dataset.s)); });
}
function caso(c, s) {
  const [quien, ini] = ACTIVO[s.activo], hechas = new Set(); luz(ini); rotulo(quien); vibra(s.activo === 'reptiliano' ? [30, 40, 30] : 15);
  const h = poner('<button class="volver">' + ATRAS + 'Volver</button><h1>' + esc(s.sit) + '</h1><div class="seg" role="tablist"><button role="tab" data-t="nec">Qué necesita</button><button role="tab" data-t="evi">Qué evitar</button><button role="tab" data-t="por">Por qué pasa</button></div><div id="tab" aria-live="polite"></div><div class="pie"><button class="texto" id="otra">Mirar otra situación</button></div>', 'alta');
  $('.volver', h).onclick = () => lista(c); $('#otra').onclick = categorias;
  const n = s.necesita.length;
  function avance() {
    const x = hechas.size / n, i = ini; if (!$('#tab')) return;
    luz({ rojo: mezcla(i.rojo, 0, suave(x * 1.6)), ambar: x < 0.5 ? mezcla(i.ambar, 1, x * 2) : mezcla(1, 0.12, (x - 0.5) * 2), verde: suave((x - 0.35) / 0.65), orden: mezcla(i.orden, 0.93, x), tiembla: i.tiembla * (1 - suave(x * 1.5)) });
    rotulo(x >= 1 ? 'Ahora sí puede escucharte' : x >= 0.5 ? 'Va bajando' : quien);
    const f = $('#fin'); if (f) f.hidden = x < 1; if (x >= 1) { vibra([12, 50, 12]); setTimeout(() => f && f.scrollIntoView({ behavior: 'smooth', block: 'center' }), 500); }
  }
  function tab(k) {
    $$('[data-t]', h).forEach((b) => b.setAttribute('aria-selected', b.dataset.t === k)); const d = $('#tab');
    if (k === 'nec') {
      d.innerHTML = '<p class="sub" style="margin-top:16px">Toca lo que puedas hacer y mira cómo cambia su cabeza.</p><div class="opciones nec" style="margin-top:14px">' + s.necesita.map((t, i) => '<button class="op chk" data-i="' + i + '" aria-pressed="' + hechas.has(i) + '"><i></i><span>' + esc(t) + '</span></button>').join('') + '</div><div id="fin" hidden><p class="frase">' + esc(s.frase) + '</p><div class="bloque"><h2>Lo que estás construyendo</h2><p>' + esc(s.conexion) + '</p></div></div>';
      $$('.chk', d).forEach((b) => { b.onclick = () => { const i = +b.dataset.i; hechas.has(i) ? hechas.delete(i) : hechas.add(i); b.setAttribute('aria-pressed', hechas.has(i)); vibra(10); avance(); }; }); avance();
    } else if (k === 'evi') { d.innerHTML = '<p class="sub" style="margin-top:16px">Con esto se enciende más.</p><ul class="lista no">' + s.evitar.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul>'; luz(ini); rotulo(quien); }
    else { d.innerHTML = '<div class="bloque" style="margin-top:20px"><h2>' + quien + '</h2><p>' + esc(s.que_pasa) + '</p></div>'; luz(ini); rotulo(quien); }
  }
  $$('[data-t]', h).forEach((b) => { b.onclick = () => tab(b.dataset.t); }); tab('nec');
}
inicio();

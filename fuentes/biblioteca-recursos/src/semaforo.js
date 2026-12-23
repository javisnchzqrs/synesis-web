import { THREE, C, $, $$, esc, ATRAS, poner, vibra, escena, suelo, barro, piedra, malla, acerca, mezcla, tope, suave, azar, CALMA, acordeon, aVista, MUESTRA, PROBLEMA, OFRECE, CANDADO, cierre, activaCierre, cerrado, activaHablar } from './comun.js';
import DATOS from './semaforo.json';

/* ── Escena: tres piedras. La de arriba (razón) está hecha de cuentas sueltas: está en obras ── */
const E = escena({ fov: 27 }), { sc, cam, mira } = E;
const torre = new THREE.Group(); sc.add(torre); torre.position.x = -0.85; suelo(sc, -1.62);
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
let dist = 10.8; const o3 = new THREE.Object3D(), gris = new THREE.Color(C.apagado), cR = new THREE.Color(C.rojo), cE = new THREE.Color(C.ambar), blanco = new THREE.Color(0xffffff);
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
  torre.rotation.y = mira.giro + mira.x * 0.25 + Math.sin(t * 0.25) * 0.14; const fj = document.body.classList.contains('fija') && innerWidth < 900; dist += ((fj ? 8.5 : 10.8) - dist) * (1 - Math.exp(-dt * 5)); const d = dist; cam.position.set(0, 1.2 - mira.y * 0.25, d); cam.lookAt(0, 0.2, 0);
});
const luz = (o) => Object.assign(meta, o);

/* ── Textos ── */
const CEREBRO = {
  racional: ['Cerebro racional', 'Razona, empatiza, toma decisiones. El más moderno. Entre los 2 y los 6 años está en construcción.', 'Razona'],
  emocional: ['Cerebro emocional', 'Siente con intensidad. Distingue lo agradable de lo desagradable. En la infancia, lleva la voz cantante.', 'Siente'],
  reptiliano: ['Cerebro reptiliano', 'El más antiguo. Supervivencia, instinto, reacción inmediata. Se activa ante cualquier amenaza o frustración.', 'Reacciona']
}, ORDEN = ['racional', 'emocional', 'reptiliano'];
const CATS = { desbordamiento: ['Se ha desbordado', 'Rabieta, llanto, gritos, pega o muerde'], resistencia: ['No quiere', 'Recoger, ducharse, apagar la tele, dormir, comer'], transicion: ['Le cuesta cambiar', 'Irse del parque, dejar de jugar, entrar al cole'], independencia: ['Quiere hacerlo por su cuenta', 'Se frustra si le ayudas, aunque no pueda'], conducta: ['No le entiendo', 'No me escucha, me ignora, hace lo contrario'] };
const ACTIVO = {
  reptiliano: ['El instinto ha tomado el control. Está en modo supervivencia y razonar ahora no funciona.', { rojo: 1, ambar: 0.35, verde: 0, orden: 0, tiembla: 1, zoom: 1 }],
  emocional: ['La emoción lleva la voz cantante. Lo que siente es intenso y es real.', { rojo: 0.1, ambar: 1, verde: 0.05, orden: 0.12, tiembla: 0.35, zoom: 1 }]
};
const REPOSO = { rojo: 0.5, ambar: 0.5, verde: 0.55, orden: 0.62, tiembla: 0, zoom: 0 };
/* Etiquetas junto a cada piedra */
const ets = ORDEN.map((k) => { const d = document.createElement('div'); d.className = 'et et-' + k; $('#escena').appendChild(d); return d; }), pu = new THREE.Vector3();
const etiqueta = (f, cual) => ets.forEach((d, i) => { const k = ORDEN[i]; d.innerHTML = '<b>' + CEREBRO[k][0].replace('Cerebro ', '').replace(/^./, (c) => c.toUpperCase()) + '</b><span>' + f(k) + '</span>'; d.classList.toggle('on', k === cual); });
E.cada(() => { const p = $('#escena').getBoundingClientRect(); ets.forEach((d, i) => { pu.set(torre.position.x + 1.5, [1.06, 0.05, -0.98][i], 0).project(cam); d.style.transform = 'translate(' + ((pu.x + 1) / 2 * p.width + 10).toFixed(1) + 'px,' + ((1 - pu.y) / 2 * p.height).toFixed(1) + 'px) translateY(-50%)'; }); });

const MIA = { rabietas: 'rabieta', pega: 'pega', no_obedece: 'noescucha', limites: 'tele' }[PROBLEMA] || 'rabieta';
const busca = (k) => { for (const g of DATOS) for (const s of g.l) if (s.k === k) return [g.c, s]; };
function candado(c, s) {
  sal(); luz(REPOSO); etiqueta((k) => CEREBRO[k][2]);
  const h = poner(tabs('sit') + '<button class="volver">' + ATRAS + 'Otras situaciones</button>' + cerrado(esc(s.sit), 'Las 30 situaciones están en el acompañamiento con Paloma. En cada una tienes:', ['Qué parte de su cerebro manda en ese momento', 'Qué necesita de ti, paso a paso', 'Qué es mejor evitar']), 'fija'); enlaza(h); activaHablar(h); $('.volver', h).onclick = () => categorias(c);
}
let suelta = null; const sal = () => { if (suelta) { suelta(); suelta = null; } };
function tabs(k) { return MUESTRA && !OFRECE ? '' : '<nav class="tabs" role="tablist"><button role="tab" data-ir="sit" aria-selected="' + (k === 'sit') + '">Qué está pasando</button><button role="tab" data-ir="cer" aria-selected="' + (k === 'cer') + '">Cómo es su cerebro</button></nav>'; }
const enlaza = (h) => $$('[data-ir]', h).forEach((b) => { b.onclick = () => ({ sit: categorias, cer: cerebro })[b.dataset.ir](); });
function inicio() {
  sal(); luz(REPOSO); etiqueta((k) => (k === 'racional' ? 'Razona. En obras' : CEREBRO[k][2]));
  const h = poner('<h1>No lo hace a propósito</h1><p class="sub">Su cerebro reacciona como toca a su edad. Elige qué está pasando y verás qué parte manda, qué necesita de ti y qué es mejor evitar.</p><div class="opciones">' + (MUESTRA ? '<button class="op puerta verde" id="mia"><span><b>' + esc(busca(MIA)[1].sit) + '</b><small>Abierta entera para ti</small></span></button>' : '') + (MUESTRA && !OFRECE ? '' : '<button class="op puerta" data-ir="sit"><span><b>' + (MUESTRA ? 'Ver las 30 situaciones' : 'Está pasando algo ahora') + '</b><small>' + (MUESTRA ? 'Rabietas, golpes, rutinas, «no quiero»' : '30 situaciones y qué hacer') + '</small></span></button>') + '<button class="op puerta" data-ir="cer"><span><b>Quiero entender su cerebro</b><small>Las tres partes, en un minuto</small></span></button></div>'); enlaza(h); if (MUESTRA) $('#mia').onclick = () => caso(...busca(MIA));
  E.toca(() => ($('.puerta') ? [pR, pE, cuentas] : []), () => cerebro());
}
function cerebro(cual) {
  sal(); luz(REPOSO); etiqueta((k) => CEREBRO[k][2]);
  const h = poner(tabs('cer') + '<h1 class="h">Tres partes, una encima de otra</h1><p class="sub">Toca cada una y mira cuál se enciende.</p><div class="opciones">' + ORDEN.map((k) => '<button class="op parte" data-k="' + k + '" aria-pressed="false"><i class="p-' + k + '"></i><span><b>' + CEREBRO[k][0] + '</b><small>' + CEREBRO[k][1] + '</small></span></button>').join('') + '</div><div class="frase"><small>El racional está en obras</small>No puede razonar en plena emoción. Primero hay que calmar. El razonamiento viene después.</div>' + (MUESTRA ? '<button class="boton" id="mia">Ver qué hacer: ' + esc(busca(MIA)[1].sit).toLowerCase() + '</button>' : '<button class="boton" data-ir="sit">Ver qué hacer en cada situación</button>'), 'fija'); enlaza(h); if (MUESTRA) $('#mia').onclick = () => caso(...busca(MIA));
  const pon = (k) => { $$('[data-k]', h).forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k)); etiqueta((q) => CEREBRO[q][2], k); luz({ rojo: k === 'reptiliano' ? 1 : 0.1, ambar: k === 'emocional' ? 1 : 0.1, verde: k === 'racional' ? 0.95 : 0.1, orden: k === 'racional' ? 0.72 : 0.5 }); vibra(8); };
  $$('[data-k]', h).forEach((b) => { b.onclick = () => pon(b.dataset.k); }); E.toca(() => ($('.parte') ? [pR, pE, cuentas] : []), (o) => pon(o.name));
}
function categorias(abre) {
  sal(); luz(REPOSO); etiqueta((k) => CEREBRO[k][2]);
  const h = poner(tabs('sit') + '<h1 class="h">¿Qué está pasando ahora?</h1><div id="ac" style="margin-top:14px">' + DATOS.map((g) => '<div class="ac" data-c="' + g.c + '"><button><span>' + CATS[g.c][0] + '<small>' + CATS[g.c][1] + '</small></span></button><div class="sits">' + g.l.map((s) => '<button data-s="' + s.k + '">' + esc(s.sit) + (MUESTRA && s.k !== MIA ? CANDADO : '') + '</button>').join('') + '</div></div>').join('') + '</div>', 'fija'); enlaza(h);
  acordeon($('#ac')); $$('[data-s]', h).forEach((b) => { b.onclick = () => { const c = b.closest('.ac').dataset.c; const s = DATOS.find((x) => x.c === c).l.find((s) => s.k === b.dataset.s); MUESTRA && s.k !== MIA ? candado(c, s) : caso(c, s); }; });
  if (typeof abre === 'string') $('[data-c=' + abre + ']>button', h).click();
}
function caso(c, s) {
  sal(); const [desc, ini] = ACTIVO[s.activo], hechas = new Set(), n = s.necesita.length; luz(ini); vibra(s.activo === 'reptiliano' ? [30, 40, 30] : 15);
  const li = (a) => a.map((t) => '<li>' + esc(t) + '</li>').join('');
  const h = poner('<nav class="tabs" aria-label="En esta página"><button data-t="nec" aria-selected="true">Qué necesita</button><button data-t="evi">Qué evitar</button><button data-t="por">Por qué pasa</button></nav><button class="volver">' + ATRAS + (MUESTRA && !OFRECE ? 'Volver' : 'Otras situaciones') + '</button><h1 class="h">' + esc(s.sit) + '</h1><p class="manda"><i class="p-' + s.activo + '"></i><span><b>Manda el ' + CEREBRO[s.activo][0].toLowerCase() + '.</b> ' + desc + '</span></p>'
    + '<section id="nec" class="bloque"><h2>Qué necesita de ti ahora</h2><p class="sub" style="margin-top:3px">Marca lo que vayas haciendo y mira cómo se calma.</p><div class="opciones" style="margin-top:12px">' + s.necesita.map((t, i) => '<button class="op chk" data-i="' + i + '" aria-pressed="false"><i></i><span>' + esc(t) + '</span></button>').join('') + '</div></section>'
    + '<section id="evi" class="bloque"><h2>Qué evitar en este momento</h2><ul class="lista no">' + li(s.evitar) + '</ul></section><section id="por" class="bloque"><h2>Qué está pasando en su cerebro</h2><p>' + esc(s.que_pasa) + '</p></section><section class="bloque"><h2>Lo que estás construyendo</h2><p>' + esc(s.conexion) + '</p><p class="frase">' + esc(s.frase) + '</p></section>' + (MUESTRA ? cierre('Ya sabes qué hacer en esta', OFRECE ? 'Las otras 29 están en el acompañamiento. Y ahí Paloma te ayuda a que te salga también cuando estás al límite, que es cuando más cuesta.' : 'Guárdala para la próxima vez que ocurra.') : '<button class="boton" id="otra">Mirar otra situación</button>'), 'fija'); activaCierre(h);
  $('.volver', h).onclick = () => (MUESTRA && !OFRECE ? inicio() : categorias(c)); if ($('#otra')) $('#otra').onclick = () => categorias();
  const pinta = () => {
    const x = hechas.size / n, i = ini; luz({ rojo: mezcla(i.rojo, 0, suave(x * 1.6)), ambar: x < 0.5 ? mezcla(i.ambar, 1, x * 2) : mezcla(1, 0.12, (x - 0.5) * 2), verde: suave((x - 0.35) / 0.65), orden: mezcla(i.orden, 0.93, x), tiembla: i.tiembla * (1 - suave(x * 1.5)) });
    const m = x >= 1 ? 'racional' : x >= 0.5 ? 'emocional' : s.activo; etiqueta((k) => (k === 'racional' ? (x >= 1 ? 'Ya puede escucharte' : x >= 0.5 ? 'Empieza a volver' : 'Ahora no llega') : k === m ? (x >= 0.5 ? 'Va bajando' : 'Manda ahora') : x >= 0.5 ? 'En calma' : k === 'emocional' ? 'Desbordado' : 'En alerta'), m); if (x >= 1) vibra([12, 50, 12]);
  }; pinta();
  $$('.chk', h).forEach((b) => { b.onclick = () => { const i = +b.dataset.i; hechas.has(i) ? hechas.delete(i) : hechas.add(i); b.setAttribute('aria-pressed', hechas.has(i)); vibra(10); pinta(); }; });
  const ts = $$('[data-t]', h); ts.forEach((b) => { b.onclick = () => aVista($('#' + b.dataset.t)); });
  const espia = () => { const lim = $('.tabs', h).getBoundingClientRect().bottom + 60, fin = innerHeight + scrollY >= document.documentElement.scrollHeight - 4; let y = 'nec'; ['nec', 'evi', 'por'].forEach((k) => { if ($('#' + k).getBoundingClientRect().top < lim) y = k; }); if (fin && scrollY > 0) y = 'por'; ts.forEach((b) => b.setAttribute('aria-selected', b.dataset.t === y)); };
  addEventListener('scroll', espia, { passive: true }); suelta = () => removeEventListener('scroll', espia);
}
inicio();

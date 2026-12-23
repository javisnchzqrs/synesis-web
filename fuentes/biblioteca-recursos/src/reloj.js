import { THREE, C, $, $$, esc, ATRAS, poner, rotulo, vibra, escena, suelo, barro, malla, acerca, mezcla, tope, suave, CALMA } from './comun.js';
import { FRASES, SITUACIONES, HERRAMIENTAS, CAMBIOS } from './reloj.textos.js';

/* ── Escena: dos relojes. El tuyo es firme. El suyo es blando y se derrite cuando le hablas en minutos ── */
const E = escena({ fov: 27 }), { sc, cam, mira } = E; suelo(sc, -1.42);
function reloj(aro, esfera) {
  const g = new THREE.Group(), piezas = []; sc.add(g);
  const pon = (geo, mat, blando = true) => { const m = malla(geo, mat, g); if (blando) piezas.push({ m, o: geo.attributes.position.array.slice() }); return m; };
  const perfil = [[0, 0.1], [0.3, 0.1], [0.6, 0.1], [0.86, 0.1], [0.9, 0.12]].map((p) => new THREE.Vector2(p[0], p[1]));
  const disco = new THREE.RingGeometry(0.0001, 0.9, 96, 18); disco.translate(0, 0, 0.1); pon(disco, barro(esfera, { roughness: 0.75, side: THREE.DoubleSide }));
  const canto = new THREE.LatheGeometry([[0.88, 0.1], [0.9, 0.17], [0.96, 0.205], [1.03, 0.19], [1.08, 0.12], [1.09, 0], [1.05, -0.12], [0.95, -0.17], [0.6, -0.18], [0.0001, -0.18]].flatMap((p, i, a) => i ? [0.5, 1].map((t) => new THREE.Vector2(mezcla(a[i - 1][0], p[0], t), mezcla(a[i - 1][1], p[1], t))) : [new THREE.Vector2(...p)]), 128); canto.rotateX(Math.PI / 2); pon(canto, barro(aro, { roughness: 0.45, side: THREE.DoubleSide }));
  for (let i = 0; i < 12; i++) { const c = new THREE.CapsuleGeometry(i % 3 ? 0.021 : 0.034, i % 3 ? 0.05 : 0.1, 4, 10); c.translate(0, i % 3 ? 0.77 : 0.74, 0.115); c.rotateZ(-i * Math.PI / 6); pon(c, barro(C.noche)); }
  const aguja = (l, w, z, color) => { const c = new THREE.CapsuleGeometry(w, l, 6, 12, 14); c.translate(0, l / 2 - 0.02, z); const m = pon(c, barro(color, { roughness: 0.4 })); return piezas.find((p) => p.m === m); };
  const hora = aguja(0.4, 0.042, 0.16, C.noche), minuto = aguja(0.6, 0.03, 0.2, C.noche); const eje = new THREE.SphereGeometry(0.07, 20, 14); eje.translate(0, 0, 0.2); pon(eje, barro(aro));
  const o = { g, d: 0, dd: 0, ang: [0, 0], piezas, hora, minuto, vivo: 0 };
  o.pinta = (t) => {
    const m = o.d, on = o.vivo;
    for (const p of piezas) {
      const a = p.m.geometry.attributes.position, s = p.o, r = p === hora ? o.ang[0] : p === minuto ? o.ang[1] : 0, co = Math.cos(r), se = Math.sin(r);
      for (let i = 0; i < s.length; i += 3) {
        let x = s[i] * co - s[i + 1] * se, y = s[i] * se + s[i + 1] * co, z = s[i + 2];
        if (m > 0.001) {
          const ab = tope((0.35 - y) / 1.45), gota = 0.5 + 0.5 * Math.sin(x * 5.2 + 0.9), w = on * 0.03;
          const nx = x * (1 + 0.16 * m * (1 - ab)) + m * (0.13 * Math.sin(y * 2.7 + 0.5) + w * Math.sin(y * 4 + t * 1.6));
          const ny = y - m * (0.2 * x + 0.16 * Math.sin(x * 2.4 + 1.1) + ab * ab * (0.12 + 0.58 * gota) + w * Math.sin(x * 5 + t * 1.3)) + 0.17 * m;
          z += m * ab * ab * 0.32 * (0.4 + gota * 0.6) + m * 0.05 * Math.sin(x * 4 + t); x = nx; y = ny;
        }
        a.array[i] = x; a.array[i + 1] = y; a.array[i + 2] = z;
      }
      a.needsUpdate = true; p.m.geometry.computeVertexNormals();
    }
  }; return o;
}
const tuyo = reloj(C.salviaD, C.beige), suyo = reloj(C.ambar, 0xfbf6ee);
// Temporizador: un sector de color que se va vaciando
const sector = malla(new THREE.CircleGeometry(0.68, 4), new THREE.MeshStandardMaterial({ color: C.rojo, roughness: 0.6, side: THREE.DoubleSide })); sector.position.z = 0.108; sector.castShadow = false; tuyo.g.add(sector); sector.visible = false;
const modo = { solo: 0, s: 0, quien: 'suyo', blando: 0.75, tiempo: null };
let mAnt = -1;
E.cada((t, dt) => {
  acerca(modo, 's', modo.solo, dt, 3.2); acerca(suyo, 'd', modo.blando, dt, modo.blando > suyo.d ? 1.7 : 3); suyo.vivo = CALMA ? 0 : 1; const s = modo.s, q = modo.quien === 'suyo';
  tuyo.g.position.set(mezcla(-1.16, q ? -3.6 : 0, s), 0, 0); suyo.g.position.set(mezcla(1.16, q ? 0 : 3.6, s), 0.06, 0);
  tuyo.g.scale.setScalar(mezcla(0.98, 1.2, q ? 0 : s)); suyo.g.scale.setScalar(mezcla(0.98, 1.14, q ? s : 0));
  const T = modo.tiempo; if (T) { tuyo.ang = [0, -T.resta() / T.total * Math.PI * 2]; } else { const n = new Date(), mi = n.getMinutes() + n.getSeconds() / 60, tic = Math.floor(t) + suave((t % 1) * 5); tuyo.ang = [-(n.getHours() % 12 + mi / 60) * Math.PI / 6, -tic * Math.PI / 30 - mi * Math.PI / 30]; }
  const loco = suave(suyo.d); suyo.ang = [-0.9 - Math.sin(t * 0.5) * 1.6 * loco, -Math.sin(t * 0.33 + 1) * 5 * loco + 1.05]; if (T && modo.quien === 'tuyo') { const a = Math.max(0.0001, T.resta() / T.total) * Math.PI * 2; if (Math.abs(a - mAnt) > 0.004) { sector.geometry.dispose(); sector.geometry = new THREE.CircleGeometry(0.68, 120, Math.PI / 2 - a, a); mAnt = a; } }
  sector.visible = !!T; tuyo.hora.m.visible = !T;
  if (tuyo.g.position.x > -3.2) tuyo.pinta(t); if (suyo.g.position.x < 3.2) suyo.pinta(t);
  [tuyo, suyo].forEach((r, i) => { r.g.rotation.y = mira.x * 0.22 + mira.giro * 0.5 + (i ? -0.12 : 0.12) * (1 - s); r.g.rotation.x = -0.06 + mira.y * 0.08; });
  const an = cam.aspect; cam.position.set(0, 0.1, mezcla(an > 1.2 ? 9.2 : 9.2 * 1.2 / an, an > 1 ? 9.4 : 8, s)); cam.lookAt(0, s > 0.5 ? mezcla(-0.02, -0.26 * (an > 1 ? 1 : 0.2), s * 2 - 1) : -0.02, 0);
});
const ver = (o) => { Object.assign(modo, { tiempo: null }, o); };
const doble = (si) => { const r = $('#rotulo'); if (si) { r.className = 'dos'; r.innerHTML = '<span>Tu reloj</span><span>El suyo</span>'; r.style.opacity = 1; } else { r.className = ''; rotulo(''); } };

/* ── Pantallas ── */
function inicio() {
  ver({ solo: 0, blando: 0.35 }); doble(true); setTimeout(() => { if (modo.solo === 0) modo.blando = 0.85; }, 900);
  poner('<h1>Tu peque no vive el tiempo como tú</h1><p class="sub">Para su cerebro, cinco minutos puede ser una eternidad o un instante. Entenderlo cambia cómo le hablas, cómo le avisas y cómo salís del parque.</p><button class="boton" id="ir">Mira qué escucha</button><div class="pie"><button class="texto" id="menu">Ir a lo práctico</button></div>');
  $('#ir').onclick = () => frase(0); $('#menu').onclick = menu;
}
function frase(i) {
  const f = FRASES[i]; ver({ solo: 0, blando: 0 }); doble(true);
  const h = poner('<button class="volver">' + ATRAS + 'Volver</button><p class="sub" style="margin-top:0">Tú dices</p><h1>' + f[0] + '</h1><div id="oye"><button class="boton">¿Qué escucha?</button></div>');
  $('.volver', h).onclick = () => (i ? frase(i - 1) : inicio());
  $('#oye button').onclick = () => { ver({ solo: 1, quien: 'suyo', blando: 1 }); doble(false); vibra(20); $('#oye').innerHTML = '<div class="sube"><p class="frase">' + f[1] + '</p><button class="boton">' + (i < FRASES.length - 1 ? 'Otra frase' : '¿Y qué hago?') + '</button></div>'; $('#oye button').onclick = () => (i < FRASES.length - 1 ? frase(i + 1) : menu()); };
}
function menu() {
  ver({ solo: 0, blando: 0.6 }); doble(true);
  const h = poner('<button class="volver">' + ATRAS + 'Volver</button><h1>¿Qué te ayuda ahora?</h1><div class="opciones"><button class="op" data-v="tra"><b>Traducir lo que digo</b><small>De minutos a algo que pueda ver</small></button><button class="op" data-v="tem"><b>Poner un temporizador</b><small>Un reloj de color para enseñárselo a tu peque</small></button><button class="op" data-v="sit"><b>Situaciones del día a día</b><small>Parque, tele, «luego», juego y prisas</small></button><button class="op" data-v="her"><b>Cinco herramientas</b><small>Para avisar, cerrar y cambiar sin guerra</small></button></div>', 'alta');
  $('.volver', h).onclick = inicio; const V = { tra: () => traduce(0), tem: temporizador, sit: situaciones, her: () => herramienta(0) }; $$('.op', h).forEach((b) => { b.onclick = V[b.dataset.v]; });
}
function traduce(i) {
  const c = CAMBIOS[i]; ver({ solo: 1, quien: 'suyo', blando: 0.95 }); doble(false); rotulo('Así le llega');
  const h = poner('<button class="volver">' + ATRAS + 'Volver</button><p class="sub" style="margin-top:0">En lugar de</p><h1 id="fr">' + c[0] + '</h1><div id="tr"><button class="boton">Traducir</button></div>');
  $('.volver', h).onclick = menu;
  $('#tr button').onclick = () => { modo.blando = 0; rotulo('Ahora lo entiende'); vibra([12, 40, 12]); $('#fr').classList.add('tacha'); $('#tr').innerHTML = '<div class="sube"><p class="frase grande">' + c[1] + '</p><button class="boton">' + (i < CAMBIOS.length - 1 ? 'Siguiente frase' : 'Volver al inicio') + '</button></div>'; $('#tr button').onclick = () => (i < CAMBIOS.length - 1 ? traduce(i + 1) : menu()); };
}
function situaciones() {
  ver({ solo: 1, quien: 'suyo', blando: 0.6 }); doble(false);
  const h = poner('<button class="volver">' + ATRAS + 'Volver</button><h1>¿Cuál os pasa?</h1><div class="opciones">' + SITUACIONES.map((s, i) => '<button class="op" data-i="' + i + '"><b>' + s.t + '</b></button>').join('') + '</div>', 'alta');
  $('.volver', h).onclick = menu; $$('.op', h).forEach((b) => { b.onclick = () => situacion(+b.dataset.i, 0); });
}
const PASOS = [['suele', 'Lo que suele pasar', 'Lo que vive tu peque'], ['vive', 'Lo que vive tu peque', 'Cómo gestionarlo'], ['haz', 'Cómo gestionarlo', 'Otra situación']];
function situacion(i, k) {
  const s = SITUACIONES[i], p = PASOS[k]; doble(k === 0); ver(k === 0 ? { solo: 0, blando: 0.3 } : { solo: 1, quien: 'suyo', blando: k === 1 ? 1 : 0 }); if (k === 1) rotulo('Su reloj ahora'); if (k === 2) rotulo('Con algo que puede ver');
  const h = poner('<button class="volver">' + ATRAS + 'Volver</button><h1>' + s.t + '</h1><div class="bloque" style="margin-top:18px"><h2>' + p[1] + '</h2>' + (k === 2 ? '<p class="frase" style="margin-top:12px">' + s[p[0]] + '</p>' : '<p>' + s[p[0]] + '</p>') + '</div><button class="boton">' + p[2] + '</button>');
  $('.volver', h).onclick = () => (k ? situacion(i, k - 1) : situaciones()); $('.boton', h).onclick = () => (k < 2 ? situacion(i, k + 1) : situaciones());
}
function herramienta(i) {
  const x = HERRAMIENTAS[i]; ver({ solo: 1, quien: 'suyo', blando: Math.max(0, 0.8 - i * 0.2) }); doble(false);
  const h = poner('<button class="volver">' + ATRAS + 'Volver</button><p class="sub" style="margin-top:0">' + (i + 1) + ' de ' + HERRAMIENTAS.length + '</p><h1>' + x.t + '</h1><p class="sub" style="color:var(--antracita)">' + x.d + '</p><div class="frase"><small>' + x.r + '</small>' + x.e.map((e) => '<p>' + e + '</p>').join('') + '</div><button class="boton">' + (i < HERRAMIENTAS.length - 1 ? 'Siguiente herramienta' : 'Terminar') + '</button>' + (x.tem ? '<div class="pie"><button class="texto" id="tem">Probar el temporizador</button></div>' : ''), 'alta');
  $('.volver', h).onclick = () => (i ? herramienta(i - 1) : menu()); $('.boton', h).onclick = () => (i < HERRAMIENTAS.length - 1 ? herramienta(i + 1) : menu()); if (x.tem) $('#tem').onclick = temporizador;
}
/* Temporizador visual de verdad */
let AC, candado;
function campana() { try { [523.25, 659.25, 783.99].forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(), a = AC.currentTime + i * 0.28; o.frequency.value = f; o.connect(g); g.connect(AC.destination); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(0.22, a + 0.02); g.gain.exponentialRampToValueAtTime(0.001, a + 1.9); o.start(a); o.stop(a + 2); }); } catch (e) {} }
function temporizador() {
  let min = 5, fin = 0, id = 0, pausa = 0; const T = { total: 5 * 60e3, resta: () => (fin ? Math.max(0, fin - Date.now()) : pausa || T.total) }; ver({ solo: 1, quien: 'tuyo', tiempo: T }); doble(false); rotulo('');
  const h = poner('<button class="volver">' + ATRAS + 'Volver</button><h1 id="tit">¿Cuánto queda?</h1><p class="sub" id="sub">Dile: «Cuando el rojo desaparezca del todo, recogemos».</p><div class="seg" id="mins">' + [2, 5, 10, 15].map((m) => '<button type="button" data-m="' + m + '" aria-pressed="' + (m === 5) + '">' + m + ' min</button>').join('') + '</div><button class="boton" id="go">Empezar</button>');
  const quita = () => { clearInterval(id); if (candado) { candado.release().catch(() => {}); candado = null; } }; $('.volver', h).onclick = () => { quita(); menu(); };
  $$('[data-m]', h).forEach((b) => { b.onclick = () => { min = +b.dataset.m; T.total = min * 60e3; pausa = 0; $$('[data-m]', h).forEach((c) => c.setAttribute('aria-pressed', c === b)); }; });
  $('#go').onclick = async () => {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume();
    if (fin) { pausa = T.resta(); fin = 0; quita(); $('#go').textContent = 'Seguir'; $('#mins').hidden = false; return; }
    fin = Date.now() + T.resta(); pausa = 0; $('#mins').hidden = true; $('#go').textContent = 'Parar'; $('#tit').textContent = 'Mirad cómo se va el rojo'; document.body.className = 'plena'; scrollTo(0, 0); try { candado = await navigator.wakeLock.request('screen'); } catch (e) {}
    id = setInterval(() => { if (T.resta() <= 0) { quita(); fin = 0; pausa = 1; campana(); vibra([80, 60, 80]); if ($('#tit')) { $('#tit').textContent = 'Ya no queda rojo'; $('#sub').textContent = 'Ahora, el cierre: despedíos juntos de lo que estabais haciendo.'; $('#go').textContent = 'Otra vez'; $('#go').onclick = temporizador; } } }, 200);
  };
}
inicio();

import { THREE, C, $, $$, poner, rotulo, vibra, escena, suelo, barro, malla, acerca, mezcla, tope, suave, CALMA, acordeon, MUESTRA, PROBLEMA, OFRECE, CANDADO, cierre, activaCierre, cerrado, activaHablar } from './comun.js';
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
  tuyo.g.position.set(mezcla(-1.16, q ? -7 : 0, s), 0, 0); suyo.g.position.set(mezcla(1.16, q ? 0 : 7, s), 0.06, 0);
  tuyo.g.scale.setScalar(mezcla(0.98, 1.2, q ? 0 : s)); suyo.g.scale.setScalar(mezcla(0.98, 1.14, q ? s : 0));
  const T = modo.tiempo; if (T) { tuyo.ang = [0, -T.resta() / T.total * Math.PI * 2]; } else { const n = new Date(), mi = n.getMinutes() + n.getSeconds() / 60, tic = Math.floor(t) + suave((t % 1) * 5); tuyo.ang = [-(n.getHours() % 12 + mi / 60) * Math.PI / 6, -tic * Math.PI / 30 - mi * Math.PI / 30]; }
  const loco = suave(suyo.d); suyo.ang = [-0.9 - Math.sin(t * 0.5) * 1.6 * loco, -Math.sin(t * 0.33 + 1) * 5 * loco + 1.05]; if (T && modo.quien === 'tuyo') { const a = Math.max(0.0001, T.resta() / T.total) * Math.PI * 2; if (Math.abs(a - mAnt) > 0.004) { sector.geometry.dispose(); sector.geometry = new THREE.CircleGeometry(0.68, 120, Math.PI / 2 - a, a); mAnt = a; } }
  sector.visible = !!T; tuyo.hora.m.visible = !T;
  if (tuyo.g.position.x > -5) tuyo.pinta(t); if (suyo.g.position.x < 5) suyo.pinta(t);
  [tuyo, suyo].forEach((r, i) => { r.g.rotation.y = mira.x * 0.22 + mira.giro * 0.5 + (i ? -0.12 : 0.12) * (1 - s); r.g.rotation.x = -0.06 + mira.y * 0.08; });
  const an = cam.aspect; cam.position.set(0, 0.1, mezcla(an > 1.2 ? 9.2 : 9.2 * 1.2 / an, an > 1 ? (modo.quien === 'suyo' ? 10.4 : 8.6) : 8, s)); cam.lookAt(0, s > 0.5 ? mezcla(-0.02, (modo.quien === 'suyo' ? 0.02 : -0.05) * (an > 1 ? 1 : 0.2), s * 2 - 1) : -0.02, 0);
});
const ver = (o) => { Object.assign(modo, { tiempo: null }, o); };
const doble = (si) => { const r = $('#rotulo'); if (si) { r.className = 'dos'; r.innerHTML = '<span>Tu reloj</span><span>El suyo</span>'; r.style.opacity = 1; } else { r.className = ''; rotulo(''); } };

/* ── Pantallas ── */
const MIA = { no_obedece: 3, limites: 1, nervios: 4 }[PROBLEMA] || 0, CERR = MUESTRA ? ['dec', 'tem'] : [];
let limpia = null; const TABS = [['sit', 'Situaciones'], ['dec', 'Qué decir'], ['tem', 'Temporizador'], ['ent', 'Por qué']].filter((t) => OFRECE || !CERR.includes(t[0]));
function ir(k) { if (limpia) { limpia(); limpia = null; } ({ ini: inicio, ent: entender, sit: situaciones, dec: MUESTRA ? () => dentro('dec') : decir, tem: MUESTRA ? () => dentro('tem') : temporizador })[k](); }
function pagina(k, html) {
  const h = poner('<nav class="tabs" role="tablist" aria-label="Secciones">' + TABS.map((t) => '<button role="tab" data-ir="' + t[0] + '" aria-selected="' + (t[0] === k) + '">' + t[1] + (CERR.includes(t[0]) ? CANDADO : '') + '</button>').join('') + '</nav>' + html, 'fija');
  $$('[data-ir]', h).forEach((b) => { b.onclick = () => ir(b.dataset.ir); }); const n = $('.tabs', h), y = $('[aria-selected=true]', h); n.scrollLeft = y.offsetLeft - 40; return h;
}
function dentro(k) {
  ver(k === 'tem' ? { solo: 1, quien: 'tuyo', tiempo: { total: 1, resta: () => 0.7 } } : { solo: 1, quien: 'suyo', blando: 0 }); doble(false);
  const h = pagina(k, k === 'tem' ? cerrado('El temporizador que tu peque sí entiende', 'Ve cómo desaparece el rojo, sin saber leer la hora.', ['De 2 a 15 minutos, en tu móvil', 'Con aviso suave al terminar', 'Y qué decirle para que no acabe en pelea']) : cerrado('Qué decir en lugar de «cinco minutos»', 'Las palabras que su cerebro sí puede ver, para cada momento.', ['5 frases de todos los días, traducidas', '5 herramientas para avisar y cerrar sin guerra', 'Con ejemplos para usar tal cual'])); activaHablar(h);
}
function inicio() {
  ver({ solo: 0, blando: 0.35 }); doble(true); setTimeout(() => { if (modo.solo === 0) modo.blando = 0.85; }, 900);
  const P = [MUESTRA ? ['sit', SITUACIONES[MIA].t, 'Abierta entera para ti'] : ['sit', 'Tengo una situación concreta', 'Parque, tele, «luego», juego o prisas'], ['dec', 'Quiero saber qué decirle', 'Frases que sí entiende y 5 herramientas'], ['tem', 'Necesito un temporizador ya', 'Un reloj de color para enseñárselo'], ['ent', 'Quiero entender por qué', 'Cómo vive el tiempo entre los 2 y los 6 años']].filter((p) => OFRECE || !CERR.includes(p[0])).sort((a, b) => CERR.includes(a[0]) - CERR.includes(b[0]));
  const h = poner('<h1>Tu peque no mide el tiempo, lo siente</h1><p class="sub">Por eso «cinco minutos» no le dice nada. Aquí ves qué le llega cuando le avisas y qué puedes decirle para que lo entienda.</p><div class="opciones">' + P.map((p) => '<button class="op puerta' + (CERR.includes(p[0]) ? ' con' : MUESTRA && p[0] === 'sit' ? ' verde' : '') + '" data-ir="' + p[0] + '"><span><b>' + p[1] + '</b><small>' + p[2] + '</small></span>' + (CERR.includes(p[0]) ? CANDADO : '') + '</button>').join('') + '</div>', 'alta');
  $$('[data-ir]', h).forEach((b) => { b.onclick = () => ir(b.dataset.ir); });
}
function entender() {
  ver({ solo: 0, blando: 0.8 }); doble(true);
  const h = pagina('ent', '<div class="par"><p>Preciso y medible. Puedes calcular cuánto falta.</p><p>Difuso y emocional. El tiempo se siente, no se mide.</p></div><h1 class="h">Dos cerebros, dos relojes</h1><p style="margin-top:10px">Tú sabes cuánto duran cinco minutos, entiendes «luego» y puedes esperar, porque tu cerebro racional anticipa, planifica y mide.</p><p style="margin-top:12px">Tu peque vive en el <b>aquí y el ahora</b>. El pasado y el futuro son ideas abstractas que su cerebro todavía no maneja bien. Solo existe lo que está viviendo ahora mismo.</p><div class="bloque"><h2>Tú dices… ¿y qué le llega?</h2><p class="sub" style="margin:4px 0 12px">Toca una frase y mira su reloj.</p><div id="ac">' + FRASES.map((f) => '<div class="ac"><button>' + f[0] + '</button><div><p class="frase">' + f[1] + '</p></div></div>').join('') + '</div></div>' + (MUESTRA ? '<button class="boton" data-ir="sit">Ver qué puedes hacer</button>' : '<button class="boton" data-ir="dec">Qué decirle en su lugar</button>'));
  acordeon($('#ac'), (i) => { ver(i < 0 ? { solo: 0, blando: 0.8 } : { solo: 1, quien: 'suyo', blando: 1 }); doble(i < 0); if (i >= 0) rotulo('Así le llega'); }); $('.boton', h).onclick = () => ir(MUESTRA ? 'sit' : 'dec');
}
function situaciones() {
  ver({ solo: 1, quien: 'suyo', blando: 0.6 }); doble(false);
  const h = pagina('sit', '<h1 class="h">¿Cuál os pasa?</h1><p class="sub">Abre la tuya: qué está viviendo tu peque y qué puedes hacer.</p><div id="ac" style="margin-top:16px">' + (MUESTRA ? [SITUACIONES[MIA], ...SITUACIONES.filter((s, i) => OFRECE && i !== MIA)] : SITUACIONES).map((s) => (MUESTRA && s !== SITUACIONES[MIA]) ? '<button class="fila" data-c><span>' + s.t + '</span>' + CANDADO + '</button>' : '<div class="ac"><button>' + s.t + '</button><div><h3>Lo que suele pasar</h3><p>' + s.suele + '</p><h3>Lo que vive tu peque</h3><p>' + s.vive + '</p><div class="frase"><small>Cómo gestionarlo</small>' + s.haz + '</div></div></div>').join('') + '</div>' + cierre('Esta ya la tienes', OFRECE ? 'Las otras situaciones, las frases y el temporizador están en el acompañamiento. Ahí Paloma los ajusta a cómo son los días en tu casa.' : 'Pruébala hoy y mira qué cambia.')); activaCierre(h);
  $$('[data-c]', h).forEach((b) => { b.onclick = () => { ver({ solo: 1, quien: 'suyo', blando: 0.6 }); if (limpia) limpia(); limpia = null; const k = pagina('sit', cerrado($('span', b).textContent, 'Está en el acompañamiento con Paloma. Tienes:', ['Lo que suele pasar', 'Lo que vive tu peque en ese momento', 'Qué hacer y qué decirle'])); activaHablar(k); }; });
  let act = null; const mira2 = () => { if (!act) return; const y = $('.frase', act).getBoundingClientRect().top, bien = y < innerHeight * 0.72; modo.blando = bien ? 0 : 1; rotulo(bien ? 'Con algo que puede ver' : 'Su reloj ahora'); };
  acordeon($('#ac'), (i) => { act = i < 0 ? null : $$('.ac', h)[i]; if (!act) { modo.blando = 0.6; rotulo(''); } else { modo.blando = 1; rotulo('Su reloj ahora'); } }); addEventListener('scroll', mira2, { passive: true }); limpia = () => removeEventListener('scroll', mira2);
  if (MUESTRA) $('.ac>button', h).click();
}
function decir() {
  ver({ solo: 1, quien: 'suyo', blando: 0 }); doble(false); rotulo('Con algo que puede ver');
  const h = pagina('dec', '<h1 class="h">Cambia minutos por algo que pueda ver</h1><div class="cambios">' + CAMBIOS.map((c) => '<div><p><span class="vo">En lugar de </span>' + c[0] + '</p><b><span class="vo">di </span>' + c[1] + '</b></div>').join('') + '</div><div class="bloque"><h2>5 herramientas para avisar sin guerra</h2><div id="ac" style="margin-top:12px">' + HERRAMIENTAS.map((x) => '<div class="ac"><button>' + x.t + '</button><div><p>' + x.d + '</p><div class="frase"><small>' + x.r + '</small>' + x.e.map((e) => '<p>' + e + '</p>').join('') + '</div>' + (x.tem ? '<button class="boton" data-ir="tem">Abrir el temporizador</button>' : '') + '</div></div>').join('') + '</div></div>');
  acordeon($('#ac')); $$('.boton', h).forEach((b) => { b.onclick = () => ir('tem'); });
}
/* Temporizador visual de verdad */
let AC, candado;
function campana() { try { [523.25, 659.25, 783.99].forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(), a = AC.currentTime + i * 0.28; o.frequency.value = f; o.connect(g); g.connect(AC.destination); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(0.22, a + 0.02); g.gain.exponentialRampToValueAtTime(0.001, a + 1.9); o.start(a); o.stop(a + 2); }); } catch (e) {} }
function temporizador() {
  let min = 5, fin = 0, id = 0, pausa = 0; const T = { total: 5 * 60e3, resta: () => (fin ? Math.max(0, fin - Date.now()) : pausa || T.total) }; ver({ solo: 1, quien: 'tuyo', tiempo: T }); doble(false); rotulo('');
  const h = pagina('tem', '<h1 id="tit" class="h">¿Cuánto tiempo le das?</h1><p class="sub" id="sub">Dile: «Cuando el rojo desaparezca del todo, recogemos».</p><div class="seg" id="mins">' + [2, 5, 10, 15].map((m) => '<button type="button" data-m="' + m + '" aria-pressed="' + (m === 5) + '">' + m + ' min</button>').join('') + '</div><button class="boton" id="go">Empezar</button>'); document.body.className = 'fija tempo';
  const quita = () => { clearInterval(id); if (candado) { candado.release().catch(() => {}); candado = null; } fin = 0; }; limpia = quita;
  $$('[data-m]', h).forEach((b) => { b.onclick = () => { min = +b.dataset.m; T.total = min * 60e3; pausa = 0; $$('[data-m]', h).forEach((c) => c.setAttribute('aria-pressed', c === b)); }; });
  $('#go').onclick = async () => {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume();
    if (fin) { pausa = T.resta(); quita(); document.body.className = 'fija tempo'; $('#go').textContent = 'Seguir'; $('#mins').hidden = false; return; }
    fin = Date.now() + T.resta(); pausa = 0; $('#mins').hidden = true; $('#go').textContent = 'Parar'; $('#tit').textContent = 'Mirad cómo se va el rojo'; document.body.className = 'fija tempo corre'; scrollTo(0, 0); try { candado = await navigator.wakeLock.request('screen'); } catch (e) {}
    id = setInterval(() => { if (T.resta() <= 0) { quita(); fin = 0; pausa = 1; campana(); vibra([80, 60, 80]); if ($('#tit')) { $('#tit').textContent = 'Ya no queda rojo'; $('#sub').textContent = 'Ahora, el cierre: despedíos juntos de lo que estabais haciendo.'; $('#go').textContent = 'Otra vez'; $('#go').onclick = temporizador; } } }, 200);
  };
}
inicio();

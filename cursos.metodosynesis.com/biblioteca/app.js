/* Biblioteca gratuita de Método Synesis (embudo orgánico)
   Enlace por reel: /biblioteca/?v=<palabra clave>  (tabla bib_entradas)
   Recorrido: registro > edad > problema > vídeo 1 > dónde está la clave > vídeo 2 > cuánto afecta > interactivo > oferta > libre
   Acceso propio, sin contraseña: un token por dispositivo. Todo pasa por las funciones bib_* de Supabase.
   En /_prueba/ los registros van marcados como prueba y nunca crean leads. */
(function () {
  'use strict';
  var RPC = 'https://oggfczwarbznrtzloivk.supabase.co/rest/v1/rpc/';
  var KEY = 'sb_publishable_LSk6Pp0nj-xM-tZ-DJaJOw_GKGknq2p';
  var PRUEBA = location.pathname.indexOf('/_prueba/') === 0;
  var GUARDA = PRUEBA ? 'synesis_bib_prueba' : 'synesis_bib';
  var MEDIA = 'https://app.metodosynesis.com/media/';
  var RESERVA = 'https://app.metodosynesis.com/reserva/';
  var LANDING = 'https://app.metodosynesis.com/taller/';
  var FOTO = MEDIA + 'fotos/paloma-recurso.jpg';
  var app = document.getElementById('app');
  var q = new URLSearchParams(location.search);
  var E = null, token = null, parar = null, memoria = {};

  /* ── Qué se recomienda ── (el primero disponible de cada lista que no haya salido ya) */
  var V1 = { rabietas: ['c10_1'], pega: ['c11_1'], no_obedece: ['vsl_no', 'c5'], limites: ['c12'], nervios: ['c3'], otro: ['c4'] };
  var V2 = {
    peque: { base: ['c4', 'c5', 'c7'] },
    yo: { base: ['c3', 'c2', 'c1'], nervios: ['c2', 'c1'], limites: ['c2', 'c3'] },
    ambos: { base: ['c7', 'c4', 'c1'] }
  };
  var CARRIL = {
    ya: ['c12', 'momento', 'reloj', 'semaforo', 'c3', 'c5'],
    cerebro: ['c4', 'c5', 'c10_1', 'c11_1', 'vsl_no', 'semaforo'],
    mio: ['c1', 'c2', 'c3', 'viaje', 'carta', 'momento'],
    juntos: ['c7']
  };
  function interactivoPara(u, ruta) {
    if (u.foco === 'yo') return ruta.indexOf('c2') > -1 ? ['viaje', 'momento', 'carta'] : ['momento', 'viaje', 'carta'];
    if (u.problema === 'nervios') return ['carta', 'momento'];
    return u.problema === 'no_obedece' ? ['reloj', 'semaforo'] : ['semaforo', 'reloj'];
  }
  var TALLER = {
    rabietas: { h1: 'Ya sabes qué le pasa cuando explota. Te falta qué hacer tú en ese momento.', kit: 'Kit de rabietas para el móvil', sub: 'Es justo lo que viene en el taller. Ya llevas el primer vídeo.' },
    pega: { h1: 'Ya sabes qué hay detrás del golpe. Te falta cómo pararlo sin gritar.', kit: 'Kit Pega y muerde para el móvil', sub: 'Es justo lo que viene en el taller. Ya llevas el primer vídeo.' }
  };
  var POSTER = {
    rabietas: 'https://embed-ssl.wistia.com/deliveries/b4f2405f5aec263af038c766e7214b8fcb48c907.jpg?image_crop_resized=960x540',
    pega: 'https://embed-ssl.wistia.com/deliveries/2a3fcb243782633b1da1c86a9272b0637dc7f3fe.jpg?image_crop_resized=960x540',
    base: 'https://embed-ssl.wistia.com/deliveries/ceeab0807708d4f901e8d530aa7e8b439d5176e4.jpg?image_crop_resized=960x540'
  };

  /* ── Utilidades ── */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, d) { return (d || app).querySelector(s); }
  function svg(d, extra) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || '') + '>' + d + '</svg>'; }
  var I = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.8v14.4a1 1 0 0 0 1.5.87l12-7.2a1 1 0 0 0 0-1.74l-12-7.2A1 1 0 0 0 7 4.8z"/></svg>',
    ok: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', ' style="stroke-width:3.2"'),
    atras: svg('<path d="M15 5l-7 7 7 7"/>'), fl: '<svg class="fl" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    semaforo: svg('<rect x="7" y="2" width="10" height="20" rx="5"/><circle cx="12" cy="7" r="1.6"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="17" r="1.6"/>'),
    reloj: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>'),
    momento: svg('<circle cx="12" cy="12" r="3" fill="currentColor"/><circle cx="12" cy="12" r="6.2"/><circle cx="12" cy="12" r="9.6"/>'),
    viaje: svg('<path d="M4 20c0-5 4-4 6-7s-2-5 1-8c2-2 6-2 9 0"/><circle cx="4" cy="20" r="1.4"/><circle cx="20" cy="5" r="1.4"/>'),
    carta: svg('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/>'),
    hablar: svg('<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>'), duda: svg('<path d="M9 9a3 3 0 1 1 4.2 2.8c-.8.4-1.2 1-1.2 2.2"/><path d="M12 17.5h.01"/>')
  };
  function leerToken() { try { return localStorage.getItem(GUARDA); } catch (e) { return memoria.t || null; } }
  function ponerToken(t) { memoria.t = t; token = t; try { t ? localStorage.setItem(GUARDA, t) : localStorage.removeItem(GUARDA); } catch (e) {} }
  function rpc(fn, datos, salida) {
    return fetch(RPC + fn, { method: 'POST', keepalive: !!salida, headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify(datos) })
      .then(function (r) { if (!r.ok) throw new Error(fn + ' ' + r.status); return r.status === 204 ? null : r.json(); });
  }
  function evento(tipo, datos) {
    try { window.dataLayer = window.dataLayer || []; window.dataLayer.push({ event: 'synesis_bib_' + tipo }); } catch (e) {}
    rpc('bib_evento', { p_token: token, p_tipo: tipo, p_datos: datos || null }, true).catch(function () {});
  }
  function guardar(o) {
    Object.keys(o).forEach(function (k) { if (k === 'saltar') { if (E.usuario.saltadas.indexOf(o[k]) < 0) E.usuario.saltadas.push(o[k]); } else E.usuario[k] = o[k]; });
    return rpc('bib_guardar', { p_token: token, p: o }, true).catch(function () {});
  }
  function pieza(id) { return E.piezas.filter(function (p) { return p.id === id; })[0]; }
  function prog(id) { return E.progreso[id] || (E.progreso[id] = { pct: 0, bloques: [], segundos: 0, hecho: false }); }
  function hecha(id) { return !!(E.progreso[id] && E.progreso[id].hecho); }
  function terminar(id) {
    if (hecha(id)) return;
    prog(id).hecho = true;
    rpc('bib_avance', { p_token: token, p_pieza: id, p_bloques: [], p_duracion: null, p_hecho: true }, true).catch(function () {});
  }
  function elegir(lista, usadas) { return (lista || []).filter(function (id) { return pieza(id) && usadas.indexOf(id) < 0; })[0]; }
  function minutos(p) { return p.duracion_seg ? Math.round(p.duracion_seg / 60) + ' min' : (p.tipo === 'video' ? 'Vídeo' : 'Para usar en el móvil'); }
  function primerNombre() { return (E.usuario.nombre || '').trim().split(/\s+/)[0]; }
  function contestada(k) { return E.usuario[k] != null || E.usuario.saltadas.indexOf(k) > -1; }

  /* ── El recorrido ── */
  function prepararRuta() {
    var u = E.usuario, r = u.ruta.slice(), cambio = false;
    if (!contestada('problema')) return;
    if (!r.length) {
      var e0 = E.entrada && E.entrada.pieza_inicial;
      if (e0 && pieza(e0)) r.push(e0);
      r.push(elegir(V1[u.problema || 'otro'], r) || elegir(['c4', 'c10_1', 'c11_1', 'c1'], r));
      cambio = true;
    }
    if (contestada('foco') && r.length <= nBase(r)) {
      var t = V2[u.foco || 'peque'];
      r.push(elegir((t[u.problema] || []).concat(t.base, ['c4', 'c1', 'c10_1']), r));
      if (!r.some(function (id) { return pieza(id) && pieza(id).tipo === 'interactivo'; })) r.push(elegir(interactivoPara(u, r), r));
      cambio = true;
    }
    if (cambio) guardar({ ruta: r.filter(Boolean) });
  }
  function nBase(r) { var e0 = E.entrada && E.entrada.pieza_inicial; return e0 && r[0] === e0 ? 2 : 1; }
  function hayOferta() { return E.usuario.edad_rango !== '7_mas'; }
  function pasos() {
    prepararRuta();
    var r = E.usuario.ruta, n = r.length ? nBase(r) : 1, l = [{ q: 'edad_rango' }, { q: 'problema' }];
    r.slice(0, n).forEach(function (id) { l.push({ p: id }); });
    l.push({ q: 'foco' });
    if (r.length > n) { l.push({ p: r[n] }, { q: 'afecta' }); if (r[n + 1]) l.push({ p: r[n + 1] }); } else l.push({ p: null }, { q: 'afecta' });
    if (hayOferta()) l.push({ o: 1 });
    return l;
  }
  function hecho(s) { return s.q ? contestada(s.q) : s.o ? E.oferta_vista : (s.p ? hecha(s.p) : false); }
  function actual(l) { return (l || pasos()).filter(function (s) { return !hecho(s); })[0] || null; }
  function seguir() {
    var s = actual();
    if (!s) return ir('#/');
    if (s.q) return vistaPregunta(s.q);
    if (s.o) return ir('#/oferta');
    ir('#/ver/' + s.p);
  }
  function ir(h) { if (location.hash === h) pintar(); else location.hash = h; }

  /* ── Piezas de pantalla ── */
  function mini(p) {
    if (!p) return '<span class="mini">' + I.duda + '</span>';
    if (p.tipo === 'interactivo') return '<span class="mini">' + (I[p.id] || I.semaforo) + '</span>';
    return '<span class="mini">' + (p.poster ? '<img src="' + esc(p.poster) + '?image_crop_resized=480x270" alt="" loading="lazy">' : '<img class="centro" src="' + FOTO + '" alt="" loading="lazy">') + '</span>';
  }
  function cab(volver, dcha) {
    return '<header class="cab">' + (volver ? '<a class="volver" href="' + volver[0] + '">' + I.atras + esc(volver[1]) + '</a>' : '<img src="' + MEDIA + 'fotos/logo-principal.svg" alt="Método Synesis">') + (dcha || '') + '</header>';
  }
  var AL_CAMINO = ['#/', 'Tu camino'];
  function legal() {
    return '<p class="pie-legal"><a href="https://metodosynesis.com/politica-de-privacidad" target="_blank" rel="noopener">Privacidad</a><a href="https://metodosynesis.com/aviso-legal" target="_blank" rel="noopener">Aviso legal</a>' + (E ? '<button type="button" data-salir>Salir</button>' : '') + '</p>';
  }
  // La curva de la S, en horizontal, con lo que llevas andado
  function trazo() {
    var l = pasos(), x = l.filter(hecho).length / l.length;
    var d = 'M2 13C40 -9 66 -9 100 13S160 35 198 13';
    return '<svg class="trazo" viewBox="0 0 200 26" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + '" fill="none" stroke="rgba(143,175,154,.35)" stroke-width="4" stroke-linecap="round" vector-effect="non-scaling-stroke"/>' +
      (x ? '<path d="' + d + '" pathLength="100" fill="none" stroke="#4f7259" stroke-width="4" stroke-linecap="round" vector-effect="non-scaling-stroke" clip-path="inset(-20 ' + (100 - x * 100) + '% -20 0)"/>' : '') + '</svg>';
  }
  function poner(html, clase) {
    app.innerHTML = html; document.body.className = clase || ''; window.scrollTo(0, 0);
    var t = $('h1'); if (t) { t.tabIndex = -1; t.style.outline = 'none'; try { t.focus({ preventScroll: true }); } catch (e) {} }
  }

  /* ── Entrada y registro ── */
  function vistaEntrada(ent, volver) {
    var h1 = volver ? 'Entra en tu biblioteca' : (ent ? ent.titular : 'Vídeos cortos para los días difíciles con tu peque');
    var sub = volver ? 'Con el mismo email y WhatsApp con los que te registraste.' : (ent ? 'Tengo un vídeo para ti sobre esto. Dime quién eres y lo ves ahora, gratis.' : 'Me cuentas qué os pasa y te voy poniendo el vídeo que toca. Gratis.');
    poner('<main class="sala entrada"><div class="escena"><img class="marca" src="' + MEDIA + 'fotos/logo-principal.svg" alt="Método Synesis"><img src="' + (POSTER[ent && ent.problema] || POSTER.base) + '" alt="Paloma Robles, educadora infantil">' +
      (volver ? '' : '<button type="button" class="play" aria-label="Ver el vídeo">' + I.play + '</button>') + '</div>' +
      '<section class="hoja"><h1>' + esc(h1) + '</h1><p class="sub">' + esc(sub) + '</p><form class="campos" novalidate>' +
      (volver ? '' : '<div class="campo"><label for="n">Tu nombre</label><input id="n" autocomplete="given-name" maxlength="80"></div>') +
      '<div class="campo"><label for="t">Tu WhatsApp</label><div class="tel"><input id="pre" value="+34" inputmode="tel" maxlength="5" aria-label="Prefijo"><input id="t" type="tel" inputmode="tel" autocomplete="tel-national" maxlength="20"></div></div>' +
      '<div class="campo"><label for="m">Tu email</label><input id="m" type="email" inputmode="email" autocomplete="email" maxlength="120"></div>' +
      (volver ? '' : '<label class="acepto"><input type="checkbox" id="ok"><span>Acepto la <a href="https://metodosynesis.com/politica-de-privacidad" target="_blank" rel="noopener">política de privacidad</a> y que Paloma me escriba.</span></label>') +
      '<p class="error" role="alert"></p><button class="boton" type="submit">' + (volver ? 'Entrar' : 'Ver mi vídeo') + '</button></form>' +
      '<div class="centrado"><button type="button" class="texto" data-alterna>' + (volver ? 'Es mi primera vez' : 'Ya tengo mi biblioteca') + '</button></div></section></main>', '');
    $('[data-alterna]').onclick = function () { vistaEntrada(ent, !volver); };
    if (!volver) $('.play').onclick = function () { $('#n').scrollIntoView({ behavior: 'smooth', block: 'center' }); $('#n').focus({ preventScroll: true }); };
    var f = $('form'), er = $('.error');
    f.onsubmit = function (ev) {
      ev.preventDefault();
      var falla = function (t, id) { er.textContent = t; if (id) $(id).focus(); };
      var nombre = volver ? null : $('#n').value.trim(), pre = $('#pre').value.replace(/[^\d+]/g, '') || '+34', tel = $('#t').value.replace(/\D/g, ''), email = $('#m').value.trim().toLowerCase();
      if (!volver && !nombre) return falla('Escribe tu nombre.', '#n');
      if (tel.length < 9) return falla('Al WhatsApp le faltan números.', '#t');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return falla('Revisa el email, no está completo.', '#m');
      if (!volver && !$('#ok').checked) return falla('Marca la casilla de privacidad para seguir.', '#ok');
      er.textContent = '';
      var b = $('.boton'); b.disabled = true; b.textContent = 'Un momento';
      rpc('bib_registrar', { p: { nombre: nombre, telefono: (pre.charAt(0) === '+' ? pre : '+' + pre) + tel, email: email, entrada: ent && ent.clave, entrar: !!volver, prueba: PRUEBA,
        utm: { utm_source: q.get('utm_source') || 'instagram', utm_medium: q.get('utm_medium') || 'organic', utm_campaign: q.get('utm_campaign') || 'biblioteca', utm_content: q.get('utm_content') || (ent && ent.clave) || 'directo' } } })
        .then(function (r) {
          if (!r.ok) {
            b.disabled = false; b.textContent = volver ? 'Entrar' : 'Ver mi vídeo';
            return falla({ no_coincide: volver ? 'No encuentro una biblioteca con esos datos. Revisa el email y el WhatsApp.' : 'Ese email ya tiene biblioteca, con otro WhatsApp. Usa el mismo número con el que te registraste.',
              espera: 'Demasiados intentos. Prueba otra vez en un rato.', email: 'Revisa el email, no está completo.', telefono: 'Al WhatsApp le faltan números.', nombre: 'Escribe tu nombre.' }[r.motivo] || 'No se ha podido entrar. Vuelve a probar.');
          }
          ponerToken(r.token); E = r; try { window.dataLayer = window.dataLayer || []; window.dataLayer.push({ event: 'synesis_bib_registro' }); } catch (e) {}
          var s = actual(); if (volver && s && !s.q) ir('#/'); else seguir();
        }).catch(function () { b.disabled = false; b.textContent = volver ? 'Entrar' : 'Ver mi vídeo'; falla('No hay conexión. Vuelve a probar.'); });
    };
  }

  /* ── Preguntas ── */
  var PROBLEMAS = [['rabietas', 'Las rabietas', 'Explota y no sé cómo pararlo'], ['pega', 'Pega o muerde', 'En casa, en el parque o en la escuela'], ['no_obedece', 'No me hace caso', 'Tengo que repetirlo todo'],
    ['limites', 'No sé poner límites', 'O cedo o acabo en castigo'], ['nervios', 'Pierdo los nervios', 'Grito y luego me siento fatal'], ['otro', 'Otra cosa', 'O un poco de todo']];
  function pregunta(k) {
    if (k === 'edad_rango') return { t: '¿Qué edad tiene tu peque?', s: 'Si tienes más de uno, piensa en el que más te cuesta ahora.', dos: 1, ops: [['menos_2', 'Menos de 2'], ['2_3', '2 o 3 años'], ['4_5', '4 o 5 años'], ['6', '6 años'], ['7_mas', '7 años o más']] };
    if (k === 'problema') {
      var v = E.entrada && E.entrada.problema;
      return { t: v ? '¿Es esto lo que más te pesa ahora?' : '¿Qué es lo que más te pesa ahora?', s: v ? 'He marcado lo del vídeo que has visto. Si es otra cosa, cámbialo.' : 'Con esto elijo tu primer vídeo.', previa: v,
        ops: PROBLEMAS.slice().sort(function (a, b) { return (b[0] === v) - (a[0] === v); }) };
    }
    if (k === 'foco') return { t: '¿Dónde crees que está la clave para que esto cambie?', s: 'No hay respuesta mala. Con esto elijo tu siguiente vídeo.',
      ops: [['peque', 'En mi peque', 'Tiene que aprender a manejar lo que siente'], ['yo', 'En mí', 'Sé lo que debería hacer, pero no me sale'], ['ambos', 'En los dos', 'En cómo nos llevamos en esos momentos']] };
    return { t: 'Del 0 al 10, ¿cuánto os está afectando esto en casa?', escala: 1 };
  }
  function htmlPregunta(k, tag) {
    var p = pregunta(k), h = '<' + tag + '>' + esc(p.t) + '</' + tag + '>' + (p.s ? '<p class="sub">' + esc(p.s) + '</p>' : '');
    if (p.escala) {
      h += '<div class="escala">'; for (var i = 0; i <= 10; i++) h += '<button type="button" data-r="' + i + '">' + i + '</button>';
      h += '</div><div class="extremos"><span>0, casi nada</span><span>10, muchísimo</span></div>';
    } else h += '<div class="opciones' + (p.dos ? ' dos' : '') + '">' + p.ops.map(function (o) { return '<button type="button" class="op' + (o[0] === p.previa ? ' previa' : '') + '" data-r="' + o[0] + '"><span><b>' + esc(o[1]) + '</b>' + (o[2] ? '<small>' + esc(o[2]) + '</small>' : '') + '</span></button>'; }).join('') + '</div>';
    return h + '<div class="centrado"><button type="button" class="texto" data-r="">Prefiero no contestar</button></div>';
  }
  function activarPregunta(caja, k, luego) {
    var ya = false;
    caja.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-r]'); if (!b || ya) return; ya = true;
      b.setAttribute('aria-pressed', 'true');
      var v = b.dataset.r, o = {};
      if (v === '') o.saltar = k; else o[k] = k === 'afecta' ? Number(v) : v;
      if (luego) luego();
      guardar(o); setTimeout(seguir, 260);
    });
  }
  function vistaPregunta(k) {
    if (parar) { parar(); parar = null; }
    poner(cab(null) + trazo() + '<main class="pregunta">' + htmlPregunta(k, 'h1') + '</main>');
    activarPregunta($('.pregunta'), k);
  }

  /* ── Vídeo e interactivo ── */
  function porque(p) {
    var u = E.usuario, r = u.ruta, i = r.indexOf(p.id);
    if (i === nBase(r) && u.foco) return { peque: 'Me has dicho que la clave está en tu peque. ', yo: 'Me has dicho que la clave está en ti. ', ambos: 'Me has dicho que la clave está en los dos. ' }[u.foco] + (p.gancho || '');
    return p.gancho || '';
  }
  function siguienteDe(id) {
    var l = pasos(), i = -1; l.forEach(function (s, n) { if (s.p === id) i = n; });
    var a = actual(l);
    if (i > -1 && (!a || l.indexOf(a) >= i || a.p === id)) { for (var n = i + 1; n < l.length; n++) if (!hecho(l[n])) return l[n]; }
    if (a && a.p !== id) return a;
    return { libre: 1 };
  }
  function vistaVideo(p) {
    var g = prog(p.id);
    poner('<main class="sala pieza">' + cab(AL_CAMINO) + '<div class="escena">' + (p.wistia_id ? '<wistia-player media-id="' + esc(p.wistia_id) + '" aspect="1.7777777777777777"></wistia-player>' : '<div class="falta"><b>Falta subir este vídeo</b>Solo se ve así en la prueba.</div>') + '</div>' +
      '<section class="hoja"><div><h1>' + esc(p.titulo) + '</h1><p class="porque">' + esc(porque(p)) + '</p>' +
      (p.wistia_id ? '<div class="avance"><div><i style="width:' + Math.round(g.pct * 100) + '%"></i></div><span>' + minutos(p) + '</span></div>' : '') + '</div><div class="despues"></div></section></main>');
    if (p.wistia_id) {
      if (!document.querySelector('script[data-w="' + p.wistia_id + '"]')) { var s = document.createElement('script'); s.src = 'https://fast.wistia.com/embed/' + p.wistia_id + '.js'; s.type = 'module'; s.async = true; s.dataset.w = p.wistia_id; document.head.appendChild(s); }
      parar = seguirVideo(p);
    }
    pintarDespues(p, hecha(p.id) || g.pct >= 0.5 || !p.wistia_id);
  }
  function pintarDespues(p, abierto, entra) {
    var c = $('.despues'); if (!c) return;
    var n = c.cloneNode(false); c.parentNode.replaceChild(n, c); c = n;
    var s = siguienteDe(p.id), sp = s.p && pieza(s.p);
    c.classList.toggle('entra', !!entra);
    if (!abierto) {
      c.innerHTML = '<div class="espera"><b>' + (s.q ? 'Después te hago una pregunta y te elijo el siguiente.' : s.o ? 'Después te cuento qué haría yo en tu caso.' : sp ? 'Después viene «' + esc(sp.titulo) + '».' : 'Después eliges tú cómo seguir.') + '</b></div><button type="button" class="texto">Ya lo he visto, seguir</button>';
      $('.texto', c).onclick = function () { terminar(p.id); pintarDespues(p, true, true); $('.despues').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
      return;
    }
    if (s.q) { c.innerHTML = htmlPregunta(s.q, 'h2'); return activarPregunta(c, s.q, function () { terminar(p.id); }); }
    if (sp) c.innerHTML = '<div class="siguiente">' + mini(sp) + '<div><h2>' + esc(sp.titulo) + '</h2><p>' + esc(sp.gancho || '') + '</p></div></div><button type="button" class="boton">' + (sp.tipo === 'video' ? 'Ver el siguiente' : 'Abrir la herramienta') + '</button>';
    else if (s.o) c.innerHTML = '<h2>' + (primerNombre() ? esc(primerNombre()) + ', ya' : 'Ya') + ' sé bastante de lo que os pasa.</h2><p class="sub">Te cuento qué haría yo ahora si estuviera en tu casa.</p><button type="button" class="boton" style="margin-top:18px">Ver qué haría Paloma</button>';
    else { c.innerHTML = htmlElegir('h2'); return activarElegir(c, function () { terminar(p.id); }); }
    $('.boton', c).onclick = function () { terminar(p.id); s.o ? ir('#/oferta') : ir('#/ver/' + s.p); };
  }
  function vistaUso(p) {
    var t0 = Date.now(); prog(p.id);
    rpc('bib_avance', { p_token: token, p_pieza: p.id, p_bloques: [], p_duracion: null, p_hecho: false }).catch(function () {});
    var s = siguienteDe(p.id);
    poner('<main class="uso">' + cab(AL_CAMINO, '<span>' + esc(p.titulo) + '</span>') + '<iframe src="' + esc((PRUEBA ? '/_prueba' : '') + p.url + '?p=' + (E.usuario.problema || 'otro') + '&s=' + (s.o || (s.libre && hayOferta()) ? 'o' : 's') + '&h=' + (hayOferta() ? 1 : 0)) + '" title="' + esc(p.titulo) + '" allow="fullscreen; clipboard-write"></iframe><div class="pie"><button type="button" class="boton">' + (s.o ? 'Terminado, ver qué haría Paloma' : 'Terminado, seguir') + '</button></div></main>');
    function sigue() { terminar(p.id); s = siguienteDe(p.id); if (s.q) return vistaPregunta(s.q); ir(s.o ? '#/oferta' : s.p ? '#/ver/' + s.p : '#/'); }
    $('.pie .boton').onclick = sigue;
    function oye(ev) { // el recurso avisa: ha llegado a su cierre, quiere seguir o quiere hablar con Paloma
      var m = ev.data, f = $('.uso iframe'); if (ev.origin !== location.origin || !m || !f || ev.source !== f.contentWindow) return;
      if (m.synesis === 'cierre') $('.uso .pie').hidden = !!m.ve;
      else if (m.synesis === 'seguir') { if (siguienteDe(p.id).libre && hayOferta()) { terminar(p.id); ir('#/oferta'); } else sigue(); }
      else if (m.synesis === 'hablar' && hayOferta()) { evento('cta_llamada', { desde: p.id }); window.open(utm(RESERVA, { nombre: E.usuario.nombre, email: E.usuario.email }).toString(), '_top'); }
    }
    window.addEventListener('message', oye);
    parar = function () { window.removeEventListener('message', oye); if (Date.now() - t0 > 60000) terminar(p.id); };
  }
  // Cuenta tramos de 5 s reproducidos de verdad (saltar no cuenta) y los guarda cada 15 s y al salir
  function seguirVideo(p) {
    var g = prog(p.id), mios = {}, nuevos = {}, hay = false, ant = null, dur = p.duracion_seg || 0, abierto = hecha(p.id) || g.pct >= 0.5, fin = false;
    g.bloques.forEach(function (b) { mios[b] = 1; });
    function enviar() {
      if (!hay || !dur) return;
      var l = Object.keys(nuevos).map(Number); nuevos = {}; hay = false;
      rpc('bib_avance', { p_token: token, p_pieza: p.id, p_bloques: l, p_duracion: Math.round(dur), p_hecho: false }, true).catch(function () { l.forEach(function (b) { nuevos[b] = 1; }); hay = true; });
    }
    var t1 = setInterval(function () {
      var w = document.querySelector('wistia-player'); if (!w) return;
      var t = Number(w.currentTime) || 0, d = Number(w.duration) || 0; if (d > 0) dur = d;
      if (ant !== null && t > ant && t - ant <= 2.5) { var b = Math.floor(t / 5); if (!mios[b]) { mios[b] = nuevos[b] = 1; hay = true; } }
      ant = t; if (!dur) return;
      g.bloques = Object.keys(mios).map(Number); g.segundos = g.bloques.length * 5; g.pct = Math.min(1, g.segundos / dur);
      if (g.pct >= 0.85) g.hecho = true;
      var i = $('.avance i'); if (i) i.style.width = Math.round(g.pct * 100) + '%';
      if (!abierto && g.pct >= 0.5) { abierto = true; pintarDespues(p, true, true); }
      if (!fin && d > 0 && t >= d - 1.2) { fin = true; if (!abierto) { abierto = true; pintarDespues(p, true, true); } if (!document.fullscreenElement) $('.despues').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    }, 1000);
    var t2 = setInterval(enviar, 15000), oculto = function () { if (document.visibilityState === 'hidden') enviar(); };
    document.addEventListener('visibilitychange', oculto); window.addEventListener('pagehide', enviar);
    return function () { enviar(); clearInterval(t1); clearInterval(t2); document.removeEventListener('visibilitychange', oculto); window.removeEventListener('pagehide', enviar); };
  }

  /* ── Elegir lo siguiente (cuando el recorrido ya está hecho) ── */
  function libre(c) { return CARRIL[c].filter(function (id) { return pieza(id) && !hecha(id) && (PRUEBA || pieza(id).tipo === 'interactivo' || pieza(id).wistia_id); })[0]; }
  function htmlElegir(tag) {
    var o = [['ya', 'Algo para usar ya', 'Que me sirva mañana mismo'], ['cerebro', 'Entender a mi peque', 'Qué le pasa por dentro'], ['mio', 'Mirar lo mío', 'Por qué reacciono así'], ['juntos', 'Estar mejor juntos', 'Cómo nos llevamos']].filter(function (x) { return libre(x[0]); });
    if (!o.length) return '<' + tag + '>Lo has visto todo.</' + tag + '><p class="sub">Puedes volver a cualquier vídeo cuando te haga falta.</p><a class="boton" style="margin-top:18px" href="#/biblioteca">Ver la biblioteca completa</a>';
    return '<' + tag + '>¿Qué prefieres ahora?</' + tag + '><div class="opciones">' + o.map(function (x) { return '<button type="button" class="op" data-c="' + x[0] + '"><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span></button>'; }).join('') + '</div>';
  }
  function activarElegir(caja, luego) {
    caja.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-c]'); if (!b) return;
      b.setAttribute('aria-pressed', 'true'); if (luego) luego();
      var id = libre(b.dataset.c); evento('elige', { carril: b.dataset.c, pieza: id }); setTimeout(function () { ir(id ? '#/ver/' + id : '#/'); }, 220);
    });
  }

  /* ── Tu camino ── */
  function vistaCamino() {
    var l = pasos(), a = actual(l), seg = Object.keys(E.progreso).reduce(function (s, k) { return s + (E.progreso[k].segundos || 0); }, 0), min = Math.round(seg / 60);
    var ap = a && a.q ? l[l.indexOf(a) + 1] : a, n = 0;
    var li = l.filter(function (s) { return !s.q; }).map(function (s) {
      var p = s.p && pieza(s.p), ok = hecho(s), ahora = s === ap; n++;
      var tit = s.o ? 'Lo que haría yo en tu caso' : p ? p.titulo : 'Tu segundo vídeo';
      var sub = s.o ? 'Con todo lo que me has contado' : ok ? 'Visto' : p ? (ahora ? p.gancho : minutos(p)) : 'Lo elijo según lo que me respondas';
      var cont = '<h2>' + esc(tit) + '</h2><p>' + esc(sub) + '</p>', enlace = ok ? (s.o ? '#/oferta' : '#/ver/' + s.p) : ahora ? '#/seguir' : null;
      var nodo = '<span class="nodo">' + (s.o ? '<span class="mini"><img class="centro" src="' + FOTO + '" alt=""></span>' : mini(p)) + (ok ? '<span class="ok">' + I.ok + '</span>' : '') + '</span>';
      return '<li class="' + (ok ? 'hecho' : ahora ? 'ahora' : 'luego') + '">' + nodo + '<div>' + (enlace ? '<a class="toca" href="' + enlace + '">' + cont + '</a>' : cont) + '</div></li>';
    }).join('');
    var g = a && a.p && prog(a.p).pct > 0.03;
    poner(cab(null, '<a class="texto" href="#/biblioteca">Biblioteca completa</a>') + '<main class="camino"><h1>Hola' + (primerNombre() ? ', ' + esc(primerNombre()) : '') + '</h1>' +
      '<p class="sub">' + (min > 1 ? 'Llevas ' + min + ' minutos conmigo. ' : '') + (a ? 'Este es tu camino. Un paso cada vez.' : 'Tu camino está hecho. Ahora eliges tú.') + '</p><ol class="s"><svg aria-hidden="true"><path class="base"/><path class="andado"/></svg>' + li + '</ol>' +
      (a ? '<a class="boton" href="#/seguir">' + (a.q ? 'Seguir' : a.o ? 'Ver qué haría Paloma' : (g ? 'Seguir donde lo dejaste' : pieza(a.p).tipo === 'video' ? 'Ver el vídeo' : 'Abrir la herramienta')) + '</a>' : '<section class="bloque" id="elige">' + htmlElegir('h2') + '</section>' + (hayOferta() ? '<div class="centrado"><a class="texto" href="#/oferta">Volver a lo que haría Paloma en tu caso</a></div>' : '')) + legal() + '</main>');
    if (!a) activarElegir($('#elige'));
    dibujarS(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(dibujarS);
  }
  function dibujarS() {
    var ol = $('.s'); if (!ol) return;
    var c = ol.getBoundingClientRect(), pts = [], hechos = 0;
    ol.querySelectorAll('li').forEach(function (li) { var b = $('.nodo', li).getBoundingClientRect(); pts.push([b.left - c.left + b.width / 2, b.top - c.top + b.height / 2]); if (!li.classList.contains('luego')) hechos++; });
    function curva(p) { return p.map(function (x, i) { if (!i) return 'M' + x; var a = p[i - 1], m = (x[1] - a[1]) * 0.55; return 'C' + a[0] + ' ' + (a[1] + m) + ' ' + x[0] + ' ' + (x[1] - m) + ' ' + x; }).join(''); }
    $('.base', ol).setAttribute('d', curva(pts)); $('.andado', ol).setAttribute('d', hechos > 1 ? curva(pts.slice(0, hechos)) : '');
  }
  window.addEventListener('resize', dibujarS);

  /* ── Oferta ── */
  function utm(url, extra) {
    var u = new URL(url), o = E.usuario.utm || {};
    [['utm_source', 'instagram'], ['utm_medium', 'organic'], ['utm_campaign', 'biblioteca'], ['utm_content', E.usuario.entrada || 'directo']].forEach(function (k) { u.searchParams.set(k[0], o[k[0]] || k[1]); });
    Object.keys(extra || {}).forEach(function (k) { if (extra[k]) u.searchParams.set(k, extra[k]); });
    return u;
  }
  function trozo(v, n) { return String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9_-]+/g, '-').replace(/_+/g, '_').slice(0, n).replace(/^[-_]+|[-_]+$/g, ''); }
  function pago(t) { // mismo formato de origen que la landing del taller (lo separa el flujo de n8n del pago)
    var o = E.usuario.utm || {}, u = new URL(t.pago);
    u.searchParams.set('client_reference_id', ['o', 's-' + trozo(o.utm_source || 'instagram', 20), 'm-' + trozo(o.utm_medium || 'organic', 20), 'c-' + trozo(o.utm_campaign || 'biblioteca', 60), 'n-' + trozo(o.utm_content || E.usuario.entrada || 'directo', 40)].join('__'));
    u.searchParams.set('prefilled_email', E.usuario.email); return u.toString();
  }
  function salidaTaller(id) {
    var t = E.talleres[id], visto = id === 'rabietas' ? 'c10_1' : 'c11_1';
    return '<section class="salida taller"><h2>Por tu cuenta, desde esta noche</h2><p>' + esc(t.nombre) + '</p><ul class="lista">' + t.videos.map(function (v, i) {
      var ok = i === 0 && hecha(visto);
      return '<li class="' + (ok ? 'visto' : '') + '"><span class="pto">' + (ok ? I.ok : '') + '</span><b>' + esc(v.titulo) + '</b><span>' + (ok ? 'Ya visto' : v.seg ? Math.round(v.seg / 60) + ' min' : '') + '</span></li>';
    }).join('') + '<li><span class="pto"></span><b>' + TALLER[id].kit + '</b><span>Incluido</span></li></ul>' +
      '<a class="boton oferta" data-ev="cta_taller" href="' + esc(pago(t)) + '">Seguir con el taller, ' + Number(t.precio).toLocaleString('es-ES') + ' €</a><p class="nota">Un solo pago. Lo tienes al momento.</p>' +
      '<div class="centrado"><a class="texto" data-ev="cta_taller_info" href="' + esc(utm(LANDING, { m: id, o: 'bib' }).toString() + '#e=' + encodeURIComponent(E.usuario.email)) + '">Ver todo lo que incluye</a></div></section>';
  }
  function salidaHablar(sola) {
    return '<section class="salida hablar"><div class="quien"><img src="' + FOTO + '" alt=""><h2>' + (sola ? 'Hablemos de tu caso' : 'Cuéntame un día difícil') + '</h2></div><p>' + (sola ? 'Eliges día y hora, y hablamos por videollamada. Me cuentas cómo es un día difícil en tu casa y vemos por dónde empezar.' : 'Has dicho que esto también va contigo, y ahí un vídeo se queda corto. Me cuentas qué pasa, qué haces tú y cómo acaba, y te digo por dónde empezaría yo.') + '</p>' +
      '<a class="boton oferta" data-ev="cta_llamada" href="' + esc(utm(RESERVA, { nombre: E.usuario.nombre, email: E.usuario.email }).toString()) + '">Elegir día y hora</a><p class="nota">Por videollamada, sin compromiso.</p></section>';
  }
  function vistaOferta() {
    if (!hayOferta()) return ir('#/');
    if (!E.oferta_vista) { E.oferta_vista = true; evento('oferta_vista'); }
    var u = E.usuario, t = E.talleres[u.problema] && TALLER[u.problema] ? u.problema : null, consciente = u.foco === 'yo' || u.foco === 'ambos', h1, sub, s;
    if (t && !consciente) { h1 = TALLER[t].h1; sub = TALLER[t].sub; s = salidaTaller(t); }
    else if (t) {
      h1 = 'Yo haría una de estas dos cosas.';
      sub = (u.afecta >= 7 ? 'Me has puesto un ' + u.afecta + ' de 10 y no lo dejaría para más adelante. ' : 'Las dos te sirven. ') + 'Elige según cuánta compañía quieras.';
      s = '<div class="salidas dos">' + (u.afecta >= 7 ? salidaHablar() + salidaTaller(t) : salidaTaller(t) + salidaHablar()) + '</div>';
    } else {
      h1 = 'Yo lo hablaría contigo.';
      sub = (u.afecta >= 7 ? 'Me has puesto un ' + u.afecta + ' de 10. ' : '') + ({ no_obedece: 'Que no te haga caso puede venir de sitios muy distintos. ', limites: 'Los límites que funcionan en otra casa no siempre sirven en la tuya. ', nervios: 'Saber qué hacer y que te salga en el momento son dos cosas distintas. ' }[u.problema] || 'Cada casa es distinta. ') + 'Lo que más ayuda ahora es mirar juntos lo que pasa en vuestra casa.';
      s = salidaHablar(true);
    }
    var v = u.edad_rango === '4_5' || u.edad_rango === '6' ? ['paula', 'Paula, con un peque de 4 años'] : ['laura', 'Laura, con un peque de 3 años'];
    poner(cab(AL_CAMINO) + '<main class="of"><h1>' + esc(h1) + '</h1><p class="sub">' + esc(sub) + '</p>' + s +
      (t && !consciente ? '<div class="centrado" style="margin-top:18px"><a class="texto" data-ev="cta_llamada" href="' + esc(utm(RESERVA, { nombre: u.nombre, email: u.email }).toString()) + '">Prefiero hablarlo con Paloma</a></div>' : '') +
      '<section class="voces"><h2>Estaba donde estás tú</h2><figure><video src="' + MEDIA + 'videos/testimonio-' + v[0] + '.mp4#t=0.5" controls playsinline preload="metadata"></video><figcaption>' + v[1] + '. Hizo el acompañamiento conmigo.</figcaption></figure></section>' +
      '<div class="centrado" style="margin-top:30px"><a class="texto" href="#/">Ahora no, seguir viendo vídeos</a></div>' + legal() + '</main>');
    $('.voces video').addEventListener('play', function () { evento('testimonio', { quien: v[0] }); }, { once: true });
  }

  /* ── Biblioteca completa ── */
  function vistaTodo() {
    evento('ver_biblioteca');
    var B = [['situacion', 'Para lo que os pasa'], ['peque', 'Entender a tu peque'], ['yo', 'Mirar lo tuyo'], ['juntos', 'Estar mejor juntos']];
    poner(cab(AL_CAMINO) + '<main class="todo"><h1>Biblioteca completa</h1>' + B.map(function (b) {
      var l = E.piezas.filter(function (p) { return p.bloque === b[0]; }); if (!l.length) return '';
      return '<section><h2>' + b[1] + '</h2><ul class="filas">' + l.map(function (p) {
        var falta = p.tipo === 'video' && !p.wistia_id;
        return '<li><a href="#/ver/' + p.id + '">' + mini(p) + '<span><b>' + esc(p.titulo) + '</b><small>' + esc(p.gancho || '') + '</small><small class="' + (falta ? 'pendiente' : hecha(p.id) ? 'hecha' : '') + '">' + (falta ? 'Falta subir el vídeo' : hecha(p.id) ? 'Visto' : minutos(p)) + '</small></span>' + I.fl + '</a></li>';
      }).join('') + '</ul></section>';
    }).join('') + legal() + '</main>');
  }

  /* ── Rutas ── */
  function pintar() {
    if (parar) { parar(); parar = null; }
    if (!E) return;
    var r = (location.hash || '#/').slice(2).split('/');
    if (!contestada('edad_rango') || !contestada('problema')) return seguir();
    if (r[0] === 'seguir') { history.replaceState(null, '', location.pathname + location.search + '#/'); return seguir(); }
    if (r[0] === 'ver') { var p = pieza(r[1]); if (!p) return ir('#/'); return p.tipo === 'video' ? vistaVideo(p) : vistaUso(p); }
    if (r[0] === 'oferta') return vistaOferta();
    if (r[0] === 'biblioteca') return vistaTodo();
    vistaCamino();
  }
  app.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-ev]'); if (a) evento(a.dataset.ev);
    if (ev.target.closest('[data-salir]')) { if (parar) { parar(); parar = null; } ponerToken(null); E = null; history.replaceState(null, '', location.pathname + location.search); arrancar(); }
  });
  window.addEventListener('hashchange', function () { if (!deEmail()) pintar(); });

  /* ── Enlaces de los emails: #/k/<código>/<destino> entra sin contraseña · #/baja/<código> deja de recibir emails ── */
  function deEmail() {
    var m = /^#\/(k|baja)\/([a-f0-9]{32})(?:\/([a-z0-9_-]+))?$/.exec(location.hash); if (!m) return false;
    if (parar) { parar(); parar = null; }
    history.replaceState(null, '', location.pathname + location.search);
    if (m[1] === 'baja') { vistaBaja(m[2]); return true; }
    rpc('bib_entrar_codigo', { p_codigo: m[2] }).then(function (r) {
      if (!r.ok) return arrancar();
      ponerToken(r.token); E = r; history.replaceState(null, '', location.pathname + location.search + '#/' + (m[3] || '').replace(/^ver-/, 'ver/')); pintar();
    }).catch(arrancar);
    return true;
  }
  function vistaBaja(c) {
    poner(cab(null) + '<main class="pregunta"><h1>¿Dejo de escribirte?</h1><p class="sub">No te llegarán más emails de la biblioteca. Podrás seguir entrando cuando quieras.</p><p class="error" role="alert" style="margin-top:16px"></p><button class="boton" style="margin-top:22px">No recibir más emails</button><div class="centrado"><a class="texto" href="' + location.pathname + '">Seguir recibiéndolos</a></div></main>');
    $('.boton').onclick = function () {
      var b = this; b.disabled = true;
      rpc('bib_baja', { p_codigo: c }).then(function (ok) { if (!ok) throw 0; $('.pregunta').innerHTML = '<h1>Hecho.</h1><p class="sub">No te escribiré más. Tu biblioteca sigue abierta.</p><a class="boton" style="margin-top:22px" href="' + location.pathname + '">Ir a la biblioteca</a>'; })
        .catch(function () { b.disabled = false; $('.error').textContent = 'No se ha podido guardar. Vuelve a probar.'; });
    };
  }

  // Conteo propio de visitas, sin cookies (como comun/visita.js). Solo la puerta de entrada en producción
  function visita(c) {
    if (PRUEBA || navigator.webdriver || visita.ya) return; visita.ya = true;
    rpc('registrar_visita', { p_pagina: 'biblioteca', p_ua: navigator.userAgent, p_utm: { utm_source: q.get('utm_source') || 'instagram', utm_medium: q.get('utm_medium') || 'organic', utm_campaign: q.get('utm_campaign') || 'biblioteca', utm_content: q.get('utm_content') || c || 'directo' } }, true).catch(function () {});
  }
  function entrada() {
    var c = (q.get('v') || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40); visita(c);
    if (!c) return vistaEntrada(null);
    rpc('bib_entrada', { p_clave: c }).catch(function () { return null; }).then(function (e) { vistaEntrada(e); });
  }
  function arrancar() {
    token = leerToken();
    if (!token) return entrada();
    rpc('bib_estado', { p_token: token }).then(function (r) { if (!r.ok) { ponerToken(null); return entrada(); } E = r; pintar(); })
      .catch(function () { poner('<main class="pregunta"><h1>No ha cargado</h1><p class="sub">Revisa tu conexión y vuelve a probar.</p><button class="boton" style="margin-top:20px" onclick="location.reload()">Volver a cargar</button></main>'); });
  }
  if (!deEmail()) arrancar();
})();

/* Método Synesis · área del programa (mi.metodosynesis.com)
   Familia: login con email y contraseña (Supabase Auth, proyecto synesis-panel). Cada adulto ve lo suyo:
   su gráfica, sus cuestionarios, las sesiones y los planes publicados de su familia. Solo usa funciones prog_*.
   Equipo (login del panel): vista de Paloma con familias, respuestas, gráficas, fichas previas y planes.
   Rutas con # para que funcione igual en mi.metodosynesis.com y en app.metodosynesis.com/_prueba/mi/. */
(function () {
  'use strict';
  var SB_URL = 'https://oggfczwarbznrtzloivk.supabase.co';
  var SB_KEY = 'sb_publishable_LSk6Pp0nj-xM-tZ-DJaJOw_GKGknq2p';
  var N8N = 'https://n8n.metodosynesis.com/webhook/';
  var LOGO = 'https://app.metodosynesis.com/media/fotos/logo-principal.svg';
  var FOTO = 'https://app.metodosynesis.com/media/fotos/paloma-recurso.jpg';
  var WA = '34644623164';
  var TOTAL = 6;
  var LEGAL = '<p class="legal"><a href="https://metodosynesis.com/politica-de-privacidad" target="_blank" rel="noopener">Privacidad</a><a href="https://metodosynesis.com/aviso-legal" target="_blank" rel="noopener">Aviso legal</a></p>';
  var P = window.PROG_PREGUNTAS;
  var app = document.getElementById('app');
  var E = {};
  var sb = null;

  /* ---------- utilidades ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s) { return app.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(app.querySelectorAll(s)); }
  function ir(h) { location.hash = h; }
  function arriba() { window.scrollTo(0, 0); }
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  function fechaSesion(d) { var x = new Date(d); return DIAS[x.getDay()] + ' ' + x.getDate() + ', ' + x.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }); }
  function fechaLarga(d) { return new Date(d).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' }); }
  function primerNombre(s) { var p = String(s || '').trim().split(/\s+/)[0] || ''; return p ? p.charAt(0).toUpperCase() + p.slice(1) : ''; }
  function nombrePeque(s) { var m = String(s || '').trim().match(/^[^\s,0-9(]+/); return m ? m[0].charAt(0).toUpperCase() + m[0].slice(1) : ''; }
  var ICO = {
    flecha: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    atras: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
    ruta: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M12 19h4.5a3.5 3.5 0 0 0 0-7h-8a3.5 3.5 0 0 1 0-7H12"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4.5" width="19" height="15" rx="3"/><path d="M10 9.2v5.6l4.6-2.8z" fill="currentColor"/></svg>',
    externo: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>',
    wa: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21"/><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    cal: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>',
    luna: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>'
  };

  /* ---------- datos ---------- */
  function rpc(fn, args) { return sb.rpc(fn, args || {}).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function post(ruta, cuerpo) {
    return fetch(N8N + ruta, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || j.ok === false) throw new Error(j.error || 'fallo'); return j; }); });
  }
  function cargar() { return rpc('prog_mi_programa').then(function (d) { E.d = d; TOTAL = d.total_sesiones || 6; return d; }); }

  /* ---------- lógica del programa ---------- */
  function cuestionario(tipo, sesion) { return (E.d.cuestionarios || []).filter(function (c) { return c.tipo === tipo && c.sesion === sesion; })[0]; }
  function inicial() { return (E.d.cuestionarios || []).filter(function (c) { return c.tipo === 'inicial'; })[0]; }
  function inicialHecho() { var c = inicial(); return !!(c && c.completado_at); }
  function enPareja() { var c = inicial(); return !!(c && P.enPareja(c.respuestas || {})); }
  function sesiones() {
    var ahora = Date.now();
    return (E.d.sesiones || []).map(function (s, i) { return { n: i + 1, inicio: s.inicio, fin: s.fin, url: s.url, hecha: new Date(s.fin || s.inicio).getTime() < ahora }; });
  }
  function estadoSesiones() {
    var ss = sesiones(), hechas = ss.filter(function (s) { return s.hecha; }).length;
    var proxima = ss.filter(function (s) { return !s.hecha; })[0] || null;
    return { lista: ss, hechas: hechas, proxima: proxima, siguienteN: Math.min(TOTAL, hechas + 1), quedan: Math.max(0, TOTAL - hechas) };
  }
  function previoPendiente(st) {
    var p = st.proxima;
    if (!p || p.n < 2) return null;
    if (new Date(p.inicio).getTime() - Date.now() > 3 * 864e5) return null;
    var tipo = (p.n === 4 || p.n === 6) ? 'balance' : 'previo';
    var c = cuestionario(tipo, p.n);
    if (c && c.completado_at) return null;
    return { tipo: tipo, sesion: p.n, empezado: !!(c && c.paso > 0) };
  }
  function urlReserva(n) {
    var base = (E.d.config && E.d.config.cal_url) || 'https://cal.com/metodo-synesis/sesion-1-a-1';
    var a = E.d.adulto || {};
    return base + '?name=' + encodeURIComponent(a.nombre || '') + '&email=' + encodeURIComponent(a.email || '') + '&notes=' + encodeURIComponent('Sesión ' + n + ' del programa');
  }
  function puntosControl() { return (E.d.notas || []).filter(function (n) { return n.control != null; }); }

  /* ---------- piezas visuales ---------- */
  function barra(atras) {
    return '<header class="barra">' + (atras ? '<a class="atras" href="#/">' + ICO.atras + ' ' + esc(atras) + '</a>' : '<img class="logo" src="' + LOGO + '" alt="Método Synesis">') +
      (atras ? '' : '<button class="salir" id="salir" type="button">Salir</button>') + '</header>';
  }
  function linea(puntos, ancho, alto, color) {
    if (!puntos.length) return '';
    var max = 10, pad = 4, w = ancho - pad * 2, h = alto - pad * 2;
    var xs = puntos.length === 1 ? [ancho / 2] : puntos.map(function (_, i) { return pad + (w * i) / (puntos.length - 1); });
    var ys = puntos.map(function (v) { return pad + h - (h * v) / max; });
    var d = xs.map(function (x, i) { return (i ? 'L' : 'M') + x.toFixed(1) + ',' + ys[i].toFixed(1); }).join(' ');
    var u = xs.length - 1;
    return '<svg viewBox="0 0 ' + ancho + ' ' + alto + '" width="' + ancho + '" height="' + alto + '" aria-hidden="true"><path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="' + xs[u].toFixed(1) + '" cy="' + ys[u].toFixed(1) + '" r="4" fill="' + color + '"/></svg>';
  }
  function grafica(series, etiquetas) {
    // Gráfica 0-10 con varias líneas. series: [{nombre, color, valores}]
    var W = 360, H = 170, pl = 24, pr = 10, pt = 10, pb = 24, w = W - pl - pr, h = H - pt - pb, n = etiquetas.length;
    var x = function (i) { return pl + (n < 2 ? w / 2 : (w * i) / (n - 1)); }, y = function (v) { return pt + h - (h * v) / 10; };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Evolución de 0 a 10">';
    [0, 5, 10].forEach(function (v) { s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="rgba(58,58,58,.1)"/><text x="' + (pl - 8) + '" y="' + (y(v) + 4) + '" font-size="11" text-anchor="end" fill="rgba(58,58,58,.55)">' + v + '</text>'; });
    etiquetas.forEach(function (t, i) { s += '<text x="' + x(i) + '" y="' + (H - 6) + '" font-size="11" text-anchor="middle" fill="rgba(58,58,58,.55)">' + esc(t) + '</text>'; });
    series.forEach(function (se) {
      var pts = se.valores.map(function (v, i) { return v == null ? null : [x(i), y(v)]; }).filter(Boolean);
      if (!pts.length) return;
      s += '<path d="' + pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '" fill="none" stroke="' + se.color + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>';
      pts.forEach(function (p) { s += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4.5" fill="' + se.color + '"/>'; });
    });
    return s + '</svg>';
  }
  function etiquetaPunto(n) { return n.sesion === 1 && n.termometro == null ? 'Inicio' : 'S' + n.sesion; }

  /* ---------- acceso ---------- */
  function vistaEntrar(msg) {
    app.innerHTML = '<main class="acceso"><img class="logo" src="' + LOGO + '" alt="Método Synesis"><h1>Tu programa</h1><p class="sub">Entra con tu email y tu contraseña.</p>' +
      '<form id="f" novalidate><label class="campo"><span>Email</span><input name="email" type="email" autocomplete="email" required></label>' +
      '<label class="campo"><span>Contraseña</span><input name="clave" type="password" autocomplete="current-password" required></label>' +
      '<div id="m">' + (msg || '') + '</div><button class="boton" type="submit">Entrar</button></form>' +
      '<p class="pie"><button class="enlace" id="olvido" type="button">¿Primera vez o no recuerdas tu contraseña?</button></p>' + LEGAL + '</main>';
    $('#f').onsubmit = function (e) {
      e.preventDefault();
      var b = this.querySelector('button'); b.disabled = true;
      sb.auth.signInWithPassword({ email: this.email.value.trim().toLowerCase(), password: this.clave.value }).then(function (r) {
        if (r.error) throw r.error;
        return arrancar();
      }).catch(function () { b.disabled = false; $('#m').innerHTML = '<p class="aviso error">El email o la contraseña no coinciden.</p>'; });
    };
    $('#olvido').onclick = vistaOlvido;
  }
  function vistaOlvido() {
    app.innerHTML = '<main class="acceso"><img class="logo" src="' + LOGO + '" alt="Método Synesis"><h1>Te mando un enlace</h1><p class="sub">Escribe el email con el que te diste de alta y te llega un enlace para crear tu contraseña.</p>' +
      '<form id="f" novalidate><label class="campo"><span>Email</span><input name="email" type="email" autocomplete="email" required></label><div id="m"></div><button class="boton" type="submit">Enviarme el enlace</button></form>' +
      '<p class="pie"><button class="enlace" id="volver" type="button">Volver</button></p></main>';
    $('#volver').onclick = function () { vistaEntrar(); };
    $('#f').onsubmit = function (e) {
      e.preventDefault();
      var b = this.querySelector('button'), email = this.email.value.trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(email)) { $('#m').innerHTML = '<p class="aviso error">Revisa el email.</p>'; return; }
      b.disabled = true;
      post('prog-enlace', { email: email }).catch(function () {}).then(function () {
        $('#m').innerHTML = '<p class="aviso">Si ese email está en el programa, te llega el enlace en unos minutos. Mira también en promociones o spam.</p>';
      });
    };
  }
  function vistaActivar(token) {
    app.innerHTML = '<main class="acceso"><img class="logo" src="' + LOGO + '" alt="Método Synesis"><h1>Te doy la bienvenida 🌱</h1><p class="sub">Crea tu contraseña para entrar en tu página del programa. La usarás siempre para entrar.</p>' +
      '<form id="f" novalidate><label class="campo"><span>Tu contraseña</span><input name="clave" type="password" autocomplete="new-password" minlength="8" required></label>' +
      '<p class="ayuda">Al menos 8 caracteres.</p><div id="m"></div><button class="boton" type="submit">Crear contraseña y entrar</button></form>' + LEGAL + '</main>';
    $('#f').onsubmit = function (e) {
      e.preventDefault();
      var b = this.querySelector('button'), clave = this.clave.value;
      if (clave.length < 8) { $('#m').innerHTML = '<p class="aviso error">Necesita al menos 8 caracteres.</p>'; return; }
      b.disabled = true;
      post('prog-activar', { token: token, clave: clave }).then(function (j) {
        return sb.auth.signInWithPassword({ email: j.email, password: clave });
      }).then(function (r) {
        if (r.error) throw r.error;
        history.replaceState(null, '', location.pathname + '#/');
        return arrancar();
      }).catch(function () {
        b.disabled = false;
        $('#m').innerHTML = '<p class="aviso error">Este enlace ya no vale. Pide uno nuevo en «¿Primera vez o no recuerdas tu contraseña?» o escríbele a Paloma.</p><p class="pie"><button class="enlace" type="button" id="nuevo">Pedir un enlace nuevo</button></p>';
        $('#nuevo').onclick = vistaOlvido;
      });
    };
  }

  function vistaUnirse(codigo) {
    app.innerHTML = '<main class="acceso"><img class="logo" src="' + LOGO + '" alt="Método Synesis"><h1>Te doy la bienvenida 🌱</h1><p class="sub">Crea tu acceso a vuestra página del programa. Cada uno entra con su propio email.</p>' +
      '<form id="f" novalidate><label class="campo"><span>Tu nombre</span><input name="nombre" autocomplete="given-name" required></label>' +
      '<label class="campo"><span>Tu email</span><input name="email" type="email" autocomplete="email" required></label>' +
      '<label class="campo"><span>Crea tu contraseña</span><input name="clave" type="password" autocomplete="new-password" minlength="8" required></label>' +
      '<p class="ayuda">Al menos 8 caracteres. La usarás siempre para entrar.</p><div id="m"></div><button class="boton" type="submit">Crear mi acceso</button></form>' +
      '<p class="pie"><button class="enlace" id="ya" type="button">Ya tengo acceso</button></p>' + LEGAL + '</main>';
    $('#ya').onclick = function () { history.replaceState(null, '', location.pathname + '#/'); vistaEntrar(); };
    var ERR = {
      ya_existe: 'Ya tienes acceso con ese email. Entra con tu contraseña desde «Ya tengo acceso».',
      otra_familia: 'Ese email ya está en el programa con otra familia. Escríbele a Paloma.',
      completa: 'Esta familia ya tiene sus accesos. Si es un error, escríbele a Paloma.',
      enlace: 'Este enlace no es válido. Pídele a Paloma el enlace de vuestra familia.'
    };
    $('#f').onsubmit = function (e) {
      e.preventDefault();
      var b = this.querySelector('button'), nombre = this.nombre.value.trim(), email = this.email.value.trim().toLowerCase(), clave = this.clave.value;
      if (!nombre) { $('#m').innerHTML = '<p class="aviso error">Escribe tu nombre.</p>'; return; }
      if (!/^\S+@\S+\.\S+$/.test(email)) { $('#m').innerHTML = '<p class="aviso error">Revisa el email.</p>'; return; }
      if (clave.length < 8) { $('#m').innerHTML = '<p class="aviso error">La contraseña necesita al menos 8 caracteres.</p>'; return; }
      b.disabled = true; $('#m').innerHTML = '';
      fetch(N8N + 'prog-unirse', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ codigo: codigo, nombre: nombre, email: email }) })
        .then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (j) {
          if (!j.ok) { var err = new Error(j.error || 'fallo'); err.codigo = j.error; throw err; }
          return post('prog-activar', { token: j.token, clave: clave });
        })
        .then(function (j) { return sb.auth.signInWithPassword({ email: j.email, password: clave }); })
        .then(function (r) { if (r.error) throw r.error; history.replaceState(null, '', location.pathname + '#/'); return arrancar(); })
        .catch(function (err) { b.disabled = false; $('#m').innerHTML = '<p class="aviso error">' + esc(ERR[err && err.codigo] || 'No se ha podido crear el acceso. Prueba otra vez o escríbele a Paloma.') + '</p>'; });
    };
  }

  /* ---------- inicio de la familia ---------- */
  function tarjetaMetrica() {
    var pts = puntosControl();
    if (!pts.length) {
      return '<a class="metrica vacia" href="#/evolucion"><span>Tu evolución aparecerá aquí cuando completes tu cuestionario</span></a>';
    }
    var a = pts[0].control, b = pts[pts.length - 1].control;
    var txt = pts.length === 1 ? '<b>' + a + '</b><span class="de10">/10</span>' : '<b>' + a + ' <i>→</i> ' + b + '</b>';
    return '<a class="metrica" href="#/evolucion" aria-label="Ver tu evolución"><div><small>' + (pts.length === 1 ? 'Tu control · punto de partida' : 'Tu control') + '</small><p>' + txt + '</p></div>' +
      (pts.length > 1 ? linea(pts.map(function (p) { return p.control; }), 120, 40, '#6d9278') : '<span class="pista">Lo verás crecer aquí</span>') + '</a>';
  }
  function tarjetaPlan(st) {
    var planes = E.d.planes || [];
    if (planes.length) {
      var p = planes[planes.length - 1], nuevo = !p.visto_at;
      var c2 = p.contenido || {};
      if (c2.v === 2 && c2.foco) return '<a class="tarjeta-plan" href="#/plan/' + p.sesion + '"><span class="ico">' + ICO.ruta + '</span><div><b>Tu plan' + (nuevo ? ' <em>Nuevo</em>' : '') + '</b><small>' + esc(c2.foco) + '</small></div><span class="flecha">' + ICO.flecha + '</span></a>';
      var pasos = (c2.secciones || []).filter(function (s) { return s.tipo === 'pasos'; })[0];
      var n = pasos ? (pasos.items || []).filter(Boolean).length : 0;
      return '<a class="tarjeta-plan" href="#/plan/' + p.sesion + '"><span class="ico">' + ICO.ruta + '</span><div><b>Tu plan' + (nuevo ? ' <em>Nuevo</em>' : '') + '</b><small>' +
        (n ? n + (n === 1 ? ' paso' : ' pasos') + ' hasta la próxima sesión' : 'Después de la sesión ' + p.sesion) + '</small></div><span class="flecha">' + ICO.flecha + '</span></a>';
    }
    if (st.hechas > 0) return '<div class="tarjeta-plan espera"><span class="ico">' + ICO.ruta + '</span><div><b>Tu plan está en camino</b><small>Te llega aquí en 24-48 h después de la sesión.</small></div></div>';
    return '';
  }
  function puntosSesiones(st) {
    var h = '';
    for (var i = 1; i <= TOTAL; i++) h += '<i class="' + (i <= st.hechas ? 'hecha' : (i === st.hechas + 1 ? 'sig' : '')) + '"></i>';
    return '<div class="puntos" aria-label="' + st.hechas + ' de ' + TOTAL + ' sesiones hechas">' + h + '</div>';
  }
  function tarjetaSesiones(st) {
    var titulo, sub, accion = '', nota = '', p = st.proxima, pre = previoPendiente(st);
    var c0 = inicial();
    if (!inicialHecho()) {
      if (p) { titulo = 'Sesión ' + p.n + ' · ' + fechaSesion(p.inicio); sub = 'Reservada. Antes, tu cuestionario (15 min)'; }
      else { titulo = 'Sesión 1 · Tu diagnóstico'; sub = 'Primero, tu cuestionario (15 min)'; }
      accion = '<a class="boton" href="#/cuestionario/inicial">' + (c0 && c0.paso > 0 ? 'Seguir con el cuestionario' : 'Empezar cuestionario') + '</a>';
      nota = p ? '' : 'Al terminarlo podrás reservar';
    } else if (st.hechas >= TOTAL) {
      titulo = 'Programa completado'; sub = 'Has hecho las ' + TOTAL + ' sesiones. Tu plan final está arriba.';
    } else if (p) {
      titulo = 'Sesión ' + p.n + ' · ' + fechaSesion(p.inicio);
      var ini = new Date(p.inicio).getTime(), abierta = Date.now() >= ini - 15 * 60e3;
      if (pre) {
        sub = 'Reservada. Antes, tu cuestionario (' + definicion(pre.tipo, pre.sesion).duracion + ')';
        accion = '<a class="boton" href="#/cuestionario/' + pre.tipo + '/' + pre.sesion + '">' + (pre.empezado ? 'Seguir con el cuestionario' : 'Rellenar cuestionario') + '</a>';
        if (abierta && p.url) accion += '<a class="boton linea" href="' + esc(p.url) + '" target="_blank" rel="noopener">Entrar a la sesión</a>';
      } else if (abierta && p.url) {
        sub = 'Empieza ahora'; accion = '<a class="boton" href="' + esc(p.url) + '" target="_blank" rel="noopener">Entrar a la sesión</a>';
      } else {
        sub = 'Reservada';
        accion = '<span class="boton apagado" aria-disabled="true">Entrar a la sesión</span>';
        nota = p.url ? 'El botón se activa 15 min antes' : 'El enlace de la videollamada te llega por email';
      }
    } else {
      titulo = 'Sesión ' + st.siguienteN + (st.siguienteN === 1 ? ' · Tu diagnóstico' : '');
      sub = 'Por reservar';
      accion = '<a class="boton" href="' + esc(urlReserva(st.siguienteN)) + '" target="_blank" rel="noopener">' + ICO.cal + ' Reservar sesión ' + st.siguienteN + '</a>';
      if (st.siguienteN === 1) nota = 'Elige un día a partir de pasado mañana';
    }
    return '<section class="tarjeta sesiones"><div class="cab"><h2>Sesiones</h2><span>' + (st.quedan === TOTAL ? 'Tienes ' + TOTAL : (st.quedan ? 'Te quedan ' + st.quedan : '¡Hechas!')) + '</span></div>' + puntosSesiones(st) +
      '<p class="prox">' + esc(titulo) + '</p><p class="sub">' + esc(sub) + '</p>' + (accion ? '<div class="acciones">' + accion + '</div>' : '') + (nota ? '<p class="nota">' + esc(nota) + '</p>' : '') + '</section>';
  }
  function tarjetaCierre(st) {
    if (st.hechas < 2 || st.hechas >= TOTAL || E.d.cierre_hoy) return '';
    return '<a class="enlace-fila" href="#/cierre"><span class="ico">' + ICO.luna + '</span><div><b>Cierre del día</b><small>Opcional · 20 segundos</small></div><span class="flecha">' + ICO.flecha + '</span></a>';
  }
  function vistaInicio() {
    var st = estadoSesiones(), a = E.d.adulto || {};
    var skool = (E.d.config && E.d.config.skool_url) || 'https://www.skool.com/';
    app.innerHTML = barra() + '<main class="pagina inicio">' +
      '<p class="hola">Hola' + (a.nombre ? ', ' + esc(primerNombre(a.nombre)) : '') + '</p><h1 class="titulo">Tu programa</h1>' +
      tarjetaMetrica() + tarjetaPlan(st) + tarjetaSesiones(st) + tarjetaCierre(st) +
      '<a class="enlace-fila" href="' + esc(skool) + '" target="_blank" rel="noopener"><span class="ico">' + ICO.play + '</span><div><b>Formación y recursos</b><small>Vídeos y recursos del programa</small></div><span class="flecha">' + ICO.externo + '</span></a>' +
      '<p class="wa"><a href="https://wa.me/' + WA + '" target="_blank" rel="noopener">' + ICO.wa + ' Escribir a Paloma</a></p>' + LEGAL + '</main>';
    $('#salir').onclick = function () { sb.auth.signOut().then(function () { location.hash = '#/'; vistaEntrar(); }); };
  }

  /* ---------- evolución ---------- */
  function vistaEvolucion() {
    var notas = E.d.notas || [];
    var h = barra('Tu programa') + '<main class="pagina"><h1 class="titulo">Tu evolución</h1>';
    if (!notas.length) {
      h += '<p class="sub">Cuando completes tu cuestionario, aquí verás tu punto de partida. Y después de cada sesión, cómo va cambiando.</p>';
    } else {
      var et = notas.map(etiquetaPunto);
      h += '<p class="sub">Del 0 al 10. Solo lo ves tú y Paloma.</p><section class="tarjeta"><h2>Tu control</h2><p class="sub">En los momentos difíciles, cuánto control sientes sobre cómo reaccionas.</p><div class="grafico">' +
        grafica([{ color: '#6d9278', valores: notas.map(function (n) { return n.control; }) }], et) + '</div></section>';
      var term = notas.filter(function (n) { return n.termometro != null; });
      if (term.length) {
        h += '<section class="tarjeta"><h2>Cómo han ido los días</h2><div class="grafico">' + grafica([{ color: '#D08770', valores: notas.map(function (n) { return n.termometro; }) }], et) + '</div></section>';
      }
      var conNotas = notas.filter(function (n) { return n.notas && Object.keys(n.notas).length; });
      var pri = (conNotas[0] || {}).notas || {}, ult = (conNotas[conNotas.length - 1] || {}).notas || {};
      var filas = P.notas.filter(function (q) { return pri[q.id] != null || ult[q.id] != null; }).map(function (q) {
        var a = pri[q.id], b = ult[q.id], dif = (a != null && b != null) ? b - a : 0;
        return '<li><span>' + esc(q.corto) + '</span><div class="barras"><i style="width:' + ((a || 0) * 10) + '%"></i>' + (conNotas.length > 1 ? '<i class="hoy" style="width:' + ((b || 0) * 10) + '%"></i>' : '') + '</div><b>' + (conNotas.length > 1 ? (a != null ? a : '–') + ' → ' + (b != null ? b : '–') : a) + (dif > 0 ? ' <em>+' + dif + '</em>' : '') + '</b></li>';
      }).join('');
      if (filas) h += '<section class="tarjeta"><h2>Tus notas</h2><p class="sub">' + (conNotas.length > 1 ? 'Tu inicio y tu balance final.' : 'Tu punto de partida. Las vuelves a medir antes de la última sesión.') + '</p><ul class="notas">' + filas + '</ul></section>';
    }
    app.innerHTML = h + '</main>';
  }

  /* ---------- plan ---------- */
  function seccionPlan(s) {
    if (!s || (!s.texto && !(s.items || []).filter(Boolean).length)) return '';
    var h = '<section class="plan-sec"><h2>' + esc(s.titulo) + '</h2>';
    if (s.texto) h += String(s.texto).split(/\n+/).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
    var items = (s.items || []).filter(Boolean);
    if (s.tipo === 'pasos' && items.length) h += '<ol class="pasos">' + items.map(function (t, i) { return '<li><span>' + (i + 1) + '</span><p>' + esc(t) + '</p></li>'; }).join('') + '</ol>';
    else if (s.tipo === 'frases' && items.length) h += '<ul class="frases">' + items.map(function (t) { return '<li>«' + esc(String(t).replace(/^[«"]|[»"]$/g, '')) + '»</li>'; }).join('') + '</ul>';
    else if (items.length) h += '<ul class="lista">' + items.map(function (t) {
      var m = String(t).match(/^(.*?)\s*\|\s*(https?:\/\/\S+)\s*$/);
      return '<li>' + (m ? '<a href="' + esc(m[2]) + '" target="_blank" rel="noopener">' + esc(m[1]) + '</a>' : esc(t)) + '</li>';
    }).join('') + '</ul>';
    return h + '</section>';
  }
  function vistaPlan(n) {
    var planes = E.d.planes || [], p = planes.filter(function (x) { return x.sesion === n; })[0];
    if (!p) { ir('#/'); return; }
    var c = p.contenido || {};
    if (c.v === 2) { vistaPlanV2(n, p, c, planes); }
    else {
      var h = barra('Tu programa') + '<main class="pagina plan"><p class="eti">Después de la sesión ' + n + ' · ' + fechaLarga(p.publicado_at) + '</p><h1 class="titulo">Tu plan</h1>' +
        (c.secciones || []).map(seccionPlan).join('') + (c.firma ? '<p class="firma">' + esc(c.firma) + '</p>' : '') + otrosPlanes(planes, n);
      app.innerHTML = h + '</main>';
    }
    if (!p.visto_at) rpc('prog_marcar_plan_visto', { p_sesion: n }).then(function () { p.visto_at = new Date().toISOString(); }).catch(function () {});
  }
  function otrosPlanes(planes, n) {
    var otros = planes.filter(function (x) { return x.sesion !== n; });
    return otros.length ? '<section class="otros"><h2>Planes anteriores</h2>' + otros.slice().reverse().map(function (x) { return '<a class="enlace-fila" href="#/plan/' + x.sesion + '"><div><b>Plan de la sesión ' + x.sesion + '</b><small>' + fechaLarga(x.publicado_at) + '</small></div><span class="flecha">' + ICO.flecha + '</span></a>'; }).join('') + '</section>' : '';
  }
  function diaISO(d) { var x = new Date(d); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
  function vistaPlanV2(n, p, c, planes) {
    var FOTO = 'https://app.metodosynesis.com/media/fotos/paloma-recurso.jpg';
    var ss = sesiones(), ses = ss[n - 1] || null, prox = ss[n] || null;
    var actual = planes[planes.length - 1] && planes[planes.length - 1].sesion === n;
    var a = E.d.adulto || {}, nom = primerNombre(a.nombre);
    var base = ses ? new Date(ses.inicio) : new Date(p.publicado_at); base.setHours(0, 0, 0, 0);
    var hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    var fin = prox && !prox.hecha ? new Date(prox.inicio) : null;
    var dias = Math.max(0, Math.round((hoy - base) / 864e5)), semana = Math.floor(dias / 7);
    var marcas = {}; (E.d.marcas || []).forEach(function (m) { if (m.sesion === n) marcas[m.paso + '|' + m.fecha] = true; });
    var bib = {}; (E.d.biblioteca || []).forEach(function (b) { bib[b.id] = b; });
    var pasos = c.pasos || [], frases = c.frases || [], metas = c.metas || [], ver = (c.para_ver || []).filter(function (x) { return bib[x.id]; });
    var palabras = [c.foco, c.lo_que_vimos, c.observar, c.bien].concat(pasos.map(function (x) { return x.accion + ' ' + x.porque; })).join(' ').split(/\s+/).length;
    var fp = frases.filter(function (f) { return f.para !== 'ti'; })[0] || frases[0];
    var hastaTxt = fin ? (Math.round((new Date(fin).setHours(0, 0, 0, 0) - hoy) / 864e5) <= 6 ? 'hasta el ' + new Date(fin).toLocaleDateString('es-ES', { weekday: 'long' }) : 'hasta el ' + fechaLarga(fin)) : 'hasta la próxima sesión';
    var h = barra('Tu programa') + '<main class="pagina plan v2"><section class="hero"><div class="meta"><span class="pill">Sesión ' + n + '</span><span>' + fechaLarga(ses ? ses.inicio : p.publicado_at) + '</span><span>·</span><span>Lectura de ' + Math.max(1, Math.round(palabras / 200)) + ' min</span></div>' +
      '<h1>Tu plan' + (nom ? ', ' + esc(nom) : '') + '</h1>' +
      (c.foco ? '<div class="foco"><small>Tu foco ' + esc(hastaTxt) + '</small><p>' + esc(c.foco) + '</p><div class="por"><img src="' + FOTO + '" alt="">Preparado por Paloma después de vuestra sesión</div></div>' : '') + '</section>';
    if (pasos.length) h += '<section class="sec"><div class="sec-cab"><h2>' + (pasos.length === 1 ? 'Tu paso' : 'Tus ' + pasos.length + ' pasos') + '</h2><span>' + (actual ? 'Márcalos cada día' : 'Plan anterior') + '</span></div><div id="pasos"></div></section>';
    if (frases.length) h += '<section class="sec"><div class="frases-c"><small>Para el momento difícil</small><div class="carrusel" id="carrusel">' + frases.map(function (f) { return '<div class="frase"><q>' + esc(f.frase) + '</q><p>' + esc((f.para === 'ti' ? 'Para ti' : 'Para tu peque') + (f.nota ? '. ' + f.nota : '')) + '</p></div>'; }).join('') + '</div>' +
      (frases.length > 1 ? '<div class="puntos-c" id="puntosC">' + frases.map(function (_, i) { return '<i class="' + (i ? '' : 'on') + '"></i>'; }).join('') + '</div>' : '') + '<button class="btn-sos" id="abrirSos" type="button">Estoy en un momento difícil</button></div></section>';
    if (c.lo_que_vimos) {
      var ps = String(c.lo_que_vimos).split(/\n+/).filter(Boolean);
      h += '<section class="sec"><div class="sec-cab"><h2>' + (c.tipo === 'cierre' ? 'Lo que has conseguido' : 'Lo que vimos') + '</h2></div><div class="leer' + (ps.length > 1 ? ' cerrado' : '') + '" id="leer"><p>' + esc(ps[0]) + '</p>' +
        (ps.length > 1 ? '<div class="resto">' + ps.slice(1).map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '</div><button class="mas" id="mas" type="button">Seguir leyendo</button>' : '') + '</div></section>';
    }
    if (metas.length) {
      var ia = metas.map(function (m) { return m.estado; }).indexOf('activa');
      h += '<section class="sec"><div class="sec-cab"><h2>Tu camino</h2>' + (ia >= 0 ? '<span>Meta ' + (ia + 1) + ' de ' + metas.length + '</span>' : '') + '</div><div class="camino">' + (c.objetivo ? '<p class="obj">Tu objetivo: <b>' + esc(c.objetivo) + '</b></p>' : '') +
        '<ol class="metas">' + metas.map(function (m, i) { return '<li class="' + (m.estado === 'activa' ? 'activa' : m.estado === 'hecha' ? 'hecha' : 'bloq') + '"><span class="bola">' + (m.estado === 'hecha' ? '✓' : i + 1) + '</span><div><b>' + esc(m.titulo) + '</b><small>' + esc(m.nota || (m.estado === 'activa' ? 'En ello ahora' : m.estado === 'hecha' ? 'Conseguida' : 'Más adelante')) + '</small></div></li>'; }).join('') + '</ol></div></section>';
    }
    if (ver.length) h += '<section class="sec"><div class="sec-cab"><h2>Para ver ' + (actual ? 'esta semana' : '') + '</h2><span>En Skool</span></div><div class="medios">' + ver.map(function (x) {
      var b = bib[x.id], v = b.tipo !== 'recurso';
      return '<a class="medio" href="' + esc(b.url) + '" target="_blank" rel="noopener"><div class="miniatura ' + (v ? 'v' : 'r') + '">' + (v ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/></svg>') + '</div>' +
        '<div><span class="tipo">' + (v ? 'Vídeo' : 'Recurso') + (x.primero && ver.length > 1 ? ' · Primero este' : '') + '</span><b>' + esc(b.titulo) + '</b>' + (x.porque ? '<small>' + esc(x.porque) + '</small>' : '') + '</div></a>';
    }).join('') + '</div></section>';
    if (c.observar) h += '<section class="sec"><div class="sec-cab"><h2>' + (actual ? 'Esta semana, observa' : 'Para observar') + '</h2></div><div class="observa"><p>' + esc(c.observar) + '</p>' +
      (actual ? '<textarea id="obs" placeholder="Apúntalo aquí cuando pase. Paloma lo leerá antes de vuestra próxima sesión.">' + esc((E.d.observaciones || {})[String(n)] || '') + '</textarea><div class="guardado" id="obsOk"></div>' : ((E.d.observaciones || {})[String(n)] ? '<p class="tuyo">Tú apuntaste: «' + esc(E.d.observaciones[String(n)]) + '»</p>' : '')) + '</div></section>';
    if (c.bien) h += '<section class="sec"><div class="bien"><span class="ic">🌱</span><div><h2>Algo que ya haces bien</h2><p>' + esc(c.bien) + '</p></div></div></section>';
    if (actual && fin) {
      var f = new Date(fin);
      h += '<section class="sec"><div class="sec-cab"><h2>Próxima sesión</h2></div><div class="proxima"><div class="cal"><small>' + f.toLocaleDateString('es-ES', { weekday: 'short' }).replace('.', '') + '</small><b>' + f.getDate() + '</b></div><div><h3>' + esc((function (x) { var t = x.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }); return t.charAt(0).toUpperCase() + t.slice(1) + ', ' + x.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }); })(f)) + '</h3><p>Dos días antes te llega un cuestionario de 2 minutos.</p><a href="#" id="ics">Añadir a mi calendario</a></div></div></section>';
    }
    h += '<div class="firma-f"><img src="' + FOTO + '" alt=""><p>' + esc(c.firma || 'Lo estás haciendo mejor de lo que crees.') + '<small>Paloma</small></p></div>' + otrosPlanes(planes, n) + '</main>';
    if (fp) h += '<div class="flotante"><button id="abrirSos2" type="button"><span class="dot"></span>Momento difícil</button></div>' +
      '<div class="sos" id="sos" role="dialog" aria-modal="true" aria-label="Momento difícil"><button class="cerrar" id="cerrarSos" type="button" aria-label="Cerrar">✕</button>' +
      '<div id="sosPaso1" class="sos-paso"><span class="eti2">Primero tú</span><div class="circulo" id="circulo"><span id="circTxt">Respira</span></div><h2 id="sosTit">Tres respiraciones. Nada más.</h2><p>No te está retando: está desbordado.</p></div>' +
      '<div id="sosPaso2" class="sos-paso" style="display:none"><span class="eti2">' + (fp.para === 'ti' ? 'Ahora, dítelo' : 'Ahora, a su altura') + '</span><p class="frase-sos">«' + esc(fp.frase) + '»</p><p>' + esc(fp.nota || 'Pocas palabras. Voz baja. No hace falta arreglar nada ahora.') + '</p><button class="listo" id="listo" type="button">Ya ha pasado</button></div></div>';
    h += '<div class="toast" id="toast"></div>';
    app.innerHTML = h; document.body.style.overflow = '';
    function toast(t) { var el = $('#toast'); if (!el) return; el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove('on'); }, 1900); }

    // Pasos con registro diario: la semana en curso desde el día de la sesión
    function pintarPasos() {
      var cont = $('#pasos'); if (!cont) return;
      var ini = new Date(base); ini.setDate(ini.getDate() + 7 * semana);
      cont.innerHTML = pasos.map(function (x, i) {
        var hechos = 0, celdas = '';
        for (var d = 0; d < 7; d++) {
          var f = new Date(ini); f.setDate(f.getDate() + d);
          var k = i + '|' + diaISO(f), hecho = !!marcas[k], futuro = f > hoy || (fin && f >= new Date(new Date(fin).setHours(0, 0, 0, 0)));
          if (hecho) hechos++;
          celdas += '<button type="button" class="' + (hecho ? 'hecho ' : '') + (+f === +hoy ? 'hoy ' : '') + (futuro || !actual ? 'futuro' : '') + '" data-p="' + i + '" data-f="' + diaISO(f) + '" aria-pressed="' + hecho + '" aria-label="' + (hecho ? 'Hecho' : 'Marcar') + ' el ' + f.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric' }) + '"><i>' + (hecho ? '✓' : '') + '</i><span>' + 'LMXJVSD'.charAt((f.getDay() + 6) % 7) + '</span></button>';
        }
        var det = [x.cuando ? '⏰ ' + x.cuando : '', x.donde ? '📍 ' + x.donde : ''].filter(Boolean);
        return '<article class="paso-c"><div class="top"><span class="num">' + (i + 1) + '</span><div><h3>' + esc(x.accion) + '</h3>' + (det.length ? '<div class="detalle">' + det.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' : '') + (x.porque ? '<p class="porque">' + esc(x.porque) + '</p>' : '') + '</div></div>' +
          '<div class="semana">' + celdas + '</div><div class="racha">' + (hechos ? (hechos === 1 ? '1 día hecho' + (semana === 0 ? '. ¡Buen comienzo!' : ' esta semana') : hechos + ' días hechos esta semana') : (semana > 0 ? 'Semana ' + (semana + 1) : '')) + '</div></article>';
      }).join('');
      cont.querySelectorAll('.semana button').forEach(function (b) {
        b.onclick = function () {
          var i = +b.dataset.p, f = b.dataset.f, k = i + '|' + f, nuevo = !marcas[k];
          if (nuevo) marcas[k] = true; else delete marcas[k];
          pintarPasos();
          if (nuevo) { if (navigator.vibrate) navigator.vibrate(12); toast(f === diaISO(hoy) ? '¡Hecho hoy! Paloma lo verá' : 'Apuntado'); }
          rpc('prog_marcar_paso', { p_sesion: n, p_paso: i, p_fecha: f, p_hecho: nuevo }).then(function () {
            E.d.marcas = (E.d.marcas || []).filter(function (m) { return !(m.sesion === n && m.paso === i && m.fecha === f); });
            if (nuevo) E.d.marcas.push({ sesion: n, paso: i, fecha: f });
          }).catch(function () { if (nuevo) delete marcas[k]; else marcas[k] = true; pintarPasos(); toast('No se ha guardado. Prueba otra vez.'); });
        };
      });
    }
    pintarPasos();
    var car = $('#carrusel');
    if (car && $('#puntosC')) car.addEventListener('scroll', function () { var i = Math.round(car.scrollLeft / car.clientWidth); app.querySelectorAll('#puntosC i').forEach(function (x, k) { x.classList.toggle('on', k === i); }); });
    if ($('#mas')) $('#mas').onclick = function () { var l = $('#leer'); l.classList.toggle('cerrado'); this.textContent = l.classList.contains('cerrado') ? 'Seguir leyendo' : 'Leer menos'; };
    var obs = $('#obs'), tObs;
    if (obs) obs.addEventListener('input', function () {
      clearTimeout(tObs); var v = obs.value; $('#obsOk').textContent = '';
      tObs = setTimeout(function () { rpc('prog_guardar_observacion', { p_sesion: n, p_texto: v }).then(function () { (E.d.observaciones = E.d.observaciones || {})[String(n)] = v; $('#obsOk').textContent = '✓ Guardado. Paloma lo leerá antes de la sesión'; }).catch(function () { $('#obsOk').textContent = 'No se ha guardado. Revisa tu conexión.'; }); }, 800);
    });
    if ($('#ics')) $('#ics').onclick = function (e) {
      e.preventDefault();
      var z = function (d) { return new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
      var ini = prox.inicio, fi = prox.fin || new Date(new Date(ini).getTime() + 36e5);
      var ics = 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Metodo Synesis//ES\r\nBEGIN:VEVENT\r\nUID:synesis-s' + (n + 1) + '-' + z(ini) + '\r\nDTSTAMP:' + z(Date.now()) + '\r\nDTSTART:' + z(ini) + '\r\nDTEND:' + z(fi) + '\r\nSUMMARY:Sesión ' + (n + 1) + ' con Paloma · Método Synesis\r\n' + (prox.url ? 'LOCATION:' + prox.url + '\r\n' : '') + 'DESCRIPTION:Dos días antes te llega un cuestionario de 2 minutos.\r\nEND:VEVENT\r\nEND:VCALENDAR';
      var l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); l.download = 'sesion-' + (n + 1) + '-synesis.ics'; document.body.appendChild(l); l.click(); l.remove();
    };
    var flo = app.querySelector('.flotante'), b1 = $('#abrirSos');
    if (flo && b1 && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { flo.classList.toggle('oculto', es[0].isIntersecting); }).observe(b1);
    var tiempos = [];
    function limpiar() { tiempos.forEach(clearTimeout); tiempos = []; }
    function abrirSos() {
      limpiar(); var sos = $('#sos'); if (!sos) return;
      sos.classList.add('on'); document.body.style.overflow = 'hidden';
      $('#sosPaso1').style.display = 'flex'; $('#sosPaso2').style.display = 'none';
      var ci = $('#circulo'), tx = $('#circTxt'), t = 400; ci.className = 'circulo'; tx.textContent = 'Respira'; $('#sosTit').textContent = 'Tres respiraciones. Nada más.';
      for (var r = 0; r < 3; r++) (function (k) {
        tiempos.push(setTimeout(function () { ci.className = 'circulo inhala'; tx.textContent = 'Inhala'; $('#sosTit').textContent = 'Respiración ' + (k + 1) + ' de 3'; }, t));
        tiempos.push(setTimeout(function () { ci.className = 'circulo sosten'; tx.textContent = 'Sostén'; }, t + 4000));
        tiempos.push(setTimeout(function () { ci.className = 'circulo suelta'; tx.textContent = 'Suelta'; }, t + 5500));
        t += 11500;
      })(r);
      tiempos.push(setTimeout(function () { $('#sosPaso1').style.display = 'none'; $('#sosPaso2').style.display = 'flex'; }, t));
    }
    function cerrarSos() { limpiar(); var sos = $('#sos'); if (sos) sos.classList.remove('on'); document.body.style.overflow = ''; }
    if (b1) b1.onclick = abrirSos;
    if ($('#abrirSos2')) $('#abrirSos2').onclick = abrirSos;
    if ($('#cerrarSos')) $('#cerrarSos').onclick = cerrarSos;
    if ($('#listo')) $('#listo').onclick = function () { cerrarSos(); toast('Lo has sostenido. Eso cuenta.'); };
    window.addEventListener('hashchange', cerrarSos, { once: true });
  }

  /* ---------- cierre del día ---------- */
  function vistaCierre() {
    var r = {};
    function pinta() {
      var h = barra('Tu programa') + '<main class="pagina"><h1 class="titulo">Cierre del día</h1><p class="sub">20 segundos. Es opcional.</p><section class="tarjeta">' +
        '<div class="pregunta"><b>¿Ha habido hoy algún momento difícil con tu peque?</b><div class="chips" data-k="hubo">' + ['Sí', 'No'].map(function (o) { return '<button type="button" aria-pressed="' + (r.hubo === o) + '">' + o + '</button>'; }).join('') + '</div></div>';
      if (r.hubo === 'No') h += '<div class="aviso">Hoy ha sido un día tranquilo. Guárdalo.</div><label class="campo"><span>¿Qué crees que ha ayudado? (opcional)</span><textarea id="ayudo" rows="3"></textarea></label>';
      if (r.hubo === 'Sí') {
        h += '<div class="pregunta"><b>¿Cuántos?</b><div class="chips" data-k="cuantos">' + ['1', '2', '3 o más'].map(function (o) { return '<button type="button" aria-pressed="' + (r.cuantos === o) + '">' + o + '</button>'; }).join('') + '</div></div>' +
          '<div class="pregunta"><b>¿Cuánto duró el más largo?</b><div class="chips" data-k="duracion">' + ['Menos de 5 min', '5-15 min', '15-30 min', 'Más de 30 min'].map(function (o) { return '<button type="button" aria-pressed="' + (r.duracion === o) + '">' + o + '</button>'; }).join('') + '</div></div>' +
          '<div class="pregunta"><b>En el más difícil, ¿cuánto control sentiste sobre cómo reaccionaste?</b>' + escala('control', r.control) + '<div class="extremos"><span>Exploté</span><span>Reaccioné como quería</span></div></div>';
      }
      h += '<div id="m"></div>' + (r.hubo ? '<button class="boton bloque" id="guardar" type="button">Guardar</button>' : '') + '</section></main>';
      app.innerHTML = h;
      $$('.chips[data-k] button').forEach(function (b) { b.onclick = function () { r[b.parentNode.dataset.k] = b.textContent; pinta(); }; });
      $$('.escala[data-k] button').forEach(function (b) { b.onclick = function () { r.control = Number(b.textContent); pinta(); }; });
      var g = $('#guardar');
      if (g) g.onclick = function () {
        if (r.hubo === 'Sí' && (!r.cuantos || !r.duracion || r.control == null)) { $('#m').innerHTML = '<p class="aviso error">Te falta alguna respuesta.</p>'; return; }
        g.disabled = true;
        rpc('prog_guardar_cierre', { p_hubo: r.hubo === 'Sí', p_cuantos: r.cuantos || null, p_duracion: r.duracion || null, p_control: r.control == null ? null : r.control, p_que_ayudo: ($('#ayudo') || {}).value || null })
          .then(function () { E.d.cierre_hoy = true; ir('#/'); }).catch(function () { g.disabled = false; $('#m').innerHTML = '<p class="aviso error">No se ha podido guardar. Prueba otra vez.</p>'; });
      };
    }
    pinta();
  }
  function escala(k, v) {
    var h = '<div class="escala" data-k="' + k + '">';
    for (var i = 0; i <= 10; i++) h += '<button type="button" aria-pressed="' + (v === i) + '">' + i + '</button>';
    return h + '</div>';
  }

  /* ---------- cuestionarios ---------- */
  function definicion(tipo, sesion) { return tipo === 'inicial' ? P.inicial : P.previo(sesion, enPareja()); }
  function visibles(pant, r) { return pant.preguntas.filter(function (q) { return !q.si || q.si(r); }); }
  function pantallasVisibles(def, r) { return def.pantallas.filter(function (p) { return visibles(p, r).length; }); }
  function vistaCuestionario(tipo, sesion) {
    sesion = sesion || 1;
    var def = definicion(tipo, sesion);
    var prev = cuestionario(def.tipo, sesion);
    if (prev && prev.completado_at) { ir('#/'); return; }
    var r = JSON.parse(JSON.stringify((prev && prev.respuestas) || {}));
    if (def.tipo === 'inicial' && !r.nombre && E.d.adulto && E.d.adulto.nombre) r.nombre = primerNombre(E.d.adulto.nombre);
    var paso = prev ? prev.paso : 0; // 0 = portada; 1..n = pantallas
    var guardando = false;

    function total() { return pantallasVisibles(def, r).length; }
    function guardar(completar) {
      return rpc('prog_guardar_cuestionario', { p_tipo: def.tipo, p_sesion: sesion, p_respuestas: r, p_paso: paso, p_completar: !!completar });
    }
    function portada() {
      var a = E.d.adulto || {};
      app.innerHTML = barra('Tu programa') + '<main class="pagina cuest"><p class="eti">' + esc(def.duracion) + '</p><h1 class="titulo">' + esc('Hola' + (a.nombre ? ', ' + primerNombre(a.nombre) : '') + ' 🌱') + '</h1>' +
        '<div class="carta">' + def.inicio.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '<p class="firma-c"><img src="' + FOTO + '" alt=""> ' + esc(def.firma) + '</p></div>' +
        '<button class="boton bloque" id="ya" type="button">' + (paso > 0 ? 'Seguir donde lo dejé' : 'Empezar') + '</button></main>';
      $('#ya').onclick = function () { paso = Math.max(1, paso); pantalla(); };
      arriba();
    }
    function campoPregunta(q) {
      var v = r[q.id], h = '<div class="pregunta" data-id="' + q.id + '"><b>' + esc(q.label) + (q.ob ? '' : ' <span class="op">(opcional)</span>') + '</b>' + (q.ayuda ? '<span class="ayuda">' + esc(q.ayuda) + '</span>' : '');
      if (q.tipo === 'corta') h += '<input class="txt" data-q="' + q.id + '" type="text" maxlength="300" value="' + esc(v || '') + '">';
      else if (q.tipo === 'larga') {
        var pref = q.prefiero && r[q.id + '_prefiero'];
        h += '<textarea class="txt" data-q="' + q.id + '" rows="4" maxlength="4000"' + (pref ? ' disabled' : '') + '>' + esc(v || '') + '</textarea>';
        if (q.prefiero) h += '<label class="casilla"><input type="checkbox" data-pref="' + q.id + '"' + (pref ? ' checked' : '') + '> Prefiero hablarlo en la sesión</label>';
      } else if (q.tipo === 'deslizador') {
        h += '<div class="escala" data-q="' + q.id + '">';
        for (var i = 0; i <= 10; i++) h += '<button type="button" aria-pressed="' + (Number(v) === i && v !== undefined && v !== '') + '">' + i + '</button>';
        h += '</div><div class="extremos"><span>0 · ' + esc(q.extremos[0]) + '</span><span>10 · ' + esc(q.extremos[1]) + '</span></div>';
      } else {
        var multi = q.tipo === 'multiple', sel = multi ? (v || []) : v;
        var ops = q.opciones.map(function (o, i) { return { t: o, v: q.valores ? q.valores[i] : o }; });
        if (q.otra) ops.push({ t: 'Otra', v: 'Otra' });
        if (multi) h += '<span class="ayuda">Puedes marcar varias.</span>';
        h += '<div class="opciones' + (multi ? ' multi' : '') + '" data-q="' + q.id + '">' + ops.map(function (o) {
          var on = multi ? sel.indexOf(o.v) > -1 : sel === o.v;
          return '<button type="button" data-v="' + esc(o.v) + '" aria-pressed="' + on + '">' + (multi ? '<i class="caja">' + ICO.check + '</i>' : '<i class="radio"></i>') + '<span>' + esc(o.t) + '</span></button>';
        }).join('') + '</div>';
        var conOtra = multi ? sel.indexOf('Otra') > -1 : sel === 'Otra';
        if (q.otra && conOtra) h += '<input class="txt otra" data-q="' + q.id + '_otra" type="text" maxlength="300" placeholder="Cuéntame cuál" value="' + esc(r[q.id + '_otra'] || '') + '">';
        if (q.cuentame) h += '<textarea class="txt" data-q="' + q.id + '_cuentame" rows="2" maxlength="2000" placeholder="' + esc(q.cuentame) + '">' + esc(r[q.id + '_cuentame'] || '') + '</textarea>';
      }
      return h + '<p class="falta" hidden>Te falta esta respuesta.</p></div>';
    }
    function leerTextos() { $$('[data-q].txt').forEach(function (el) { r[el.dataset.q] = el.value; }); }
    function falta(q) {
      if (!q.ob) return false;
      if (q.tipo === 'larga' && q.prefiero && r[q.id + '_prefiero']) return false;
      var v = r[q.id];
      if (q.tipo === 'multiple') return !v || !v.length || (v.indexOf('Otra') > -1 && v.length === 1 && !String(r[q.id + '_otra'] || '').trim());
      if (q.tipo === 'deslizador') return v === undefined || v === null || v === '';
      if (v === 'Otra' && q.otra) return !String(r[q.id + '_otra'] || '').trim();
      return !String(v || '').trim();
    }
    function pantalla() {
      var ps = pantallasVisibles(def, r), n = ps.length;
      if (paso > n) paso = n;
      var p = ps[paso - 1], qs = visibles(p, r);
      app.innerHTML = '<header class="barra"><button class="atras" id="atras" type="button">' + ICO.atras + ' ' + (paso === 1 ? 'Salir' : 'Atrás') + '</button><span class="paso">Paso ' + paso + ' de ' + n + '</span></header>' +
        '<div class="progreso"><i style="width:' + Math.round((paso / n) * 100) + '%"></i></div>' +
        '<main class="pagina cuest"><h1 class="titulo">' + esc(p.titulo) + '</h1>' + (p.entrada ? '<p class="sub">' + esc(p.entrada) + '</p>' : '') +
        qs.map(campoPregunta).join('') + '<div id="m"></div><button class="boton bloque" id="sig" type="button">' + (paso === n ? 'Enviar' : 'Siguiente') + '</button>' +
        '<p class="guardado">Se guarda solo. Puedes seguir otro rato.</p></main>';
      $$('.opciones button').forEach(function (b) {
        b.onclick = function () {
          leerTextos();
          var id = b.parentNode.dataset.q, q = qs.filter(function (x) { return x.id === id; })[0], v = b.dataset.v;
          if (q.tipo === 'multiple') {
            var a = (r[id] || []).slice(), i = a.indexOf(v);
            var exclusivas = ['Nadie más, solo mi peque y yo', 'Ninguno', 'Esta semana no lo veo', 'Todavía no lo noto', 'Nadie'];
            if (i > -1) a.splice(i, 1); else {
              if (exclusivas.indexOf(v) > -1) a = []; else a = a.filter(function (x) { return exclusivas.indexOf(x) < 0; });
              a.push(v);
            }
            r[id] = a;
          } else r[id] = v;
          var y = window.scrollY; pantalla(); window.scrollTo(0, y);
        };
      });
      $$('.escala[data-q] button').forEach(function (b) {
        b.onclick = function () { leerTextos(); r[b.parentNode.dataset.q] = Number(b.textContent); $$('.escala[data-q="' + b.parentNode.dataset.q + '"] button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); var f = b.closest('.pregunta').querySelector('.falta'); if (f) f.hidden = true; };
      });
      $$('[data-pref]').forEach(function (c) { c.onchange = function () { leerTextos(); r[c.dataset.pref + '_prefiero'] = c.checked; var y = window.scrollY; pantalla(); window.scrollTo(0, y); }; });
      $('#atras').onclick = function () {
        leerTextos();
        if (paso === 1) { guardar(false).catch(function () {}).then(function () { ir('#/'); }); return; }
        paso--; pantalla(); arriba();
      };
      $('#sig').onclick = function () {
        if (guardando) return;
        leerTextos();
        var faltan = qs.filter(falta);
        $$('.falta').forEach(function (f) { f.hidden = true; });
        if (faltan.length) {
          faltan.forEach(function (q) { var el = app.querySelector('.pregunta[data-id="' + q.id + '"] .falta'); if (el) el.hidden = false; });
          var pr = app.querySelector('.pregunta[data-id="' + faltan[0].id + '"]'); if (pr) pr.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
        // Las respuestas de preguntas que ya no se muestran se quitan
        def.pantallas.forEach(function (pp) { pp.preguntas.forEach(function (q) { if (q.si && !q.si(r)) delete r[q.id]; }); });
        var ultimo = paso === n, b = this;
        guardando = true; b.disabled = true;
        if (!ultimo) paso++;
        guardar(ultimo).then(function () {
          guardando = false;
          if (ultimo) return cargar().then(cierre);
          pantalla(); arriba();
        }).catch(function () {
          guardando = false; b.disabled = false; if (!ultimo) paso--;
          $('#m').innerHTML = '<p class="aviso error">No se ha podido guardar. Revisa tu conexión y vuelve a probar.</p>';
        });
      };
    }
    function cierre() {
      var st = estadoSesiones(), h = barra('Tu programa') + '<main class="pagina cuest"><div class="hecho-grande">' + ICO.check + '</div><h1 class="titulo">' + esc(def.cierre[0]) + '</h1>' +
        def.cierre.slice(1).map(function (t) { return '<p class="sub">' + esc(t) + '</p>'; }).join('');
      var pts = puntosControl();
      if (def.tipo !== 'inicial' && pts.length > 1) {
        var notas = E.d.notas || [], pri = notas[0].notas || {}, ult = notas[notas.length - 1].notas || {}, mejor = null;
        P.notas.forEach(function (q) { if (pri[q.id] != null && ult[q.id] != null && ult[q.id] - pri[q.id] > 0 && (!mejor || ult[q.id] - pri[q.id] > mejor.d)) mejor = { q: q, a: pri[q.id], b: ult[q.id], d: ult[q.id] - pri[q.id] }; });
        var cd = pts[pts.length - 1].control - pts[0].control;
        h += '<section class="tarjeta"><div class="grafico">' + grafica([{ color: '#6d9278', valores: notas.map(function (n) { return n.control; }) }], notas.map(etiquetaPunto)) + '</div><p class="animo">' +
          (cd > 0 ? 'Mira cómo vas: tu control ha pasado de ' + pts[0].control + ' a ' + pts[pts.length - 1].control + ' desde que empezamos.' : mejor ? 'Mira cómo vas: tu ' + esc(mejor.q.corto.toLowerCase()) + ' ha pasado de ' + mejor.a + ' a ' + mejor.b + ' desde que empezamos.' : 'Las semanas difíciles también son parte del camino. Lo vemos en la sesión.') + '</p></section>';
      }
      if (def.tipo === 'inicial' && !st.proxima && st.hechas === 0) {
        h += '<p class="sub fuerte">Ahora puedes reservar tu primera sesión.</p><a class="boton bloque" href="' + esc(urlReserva(1)) + '" target="_blank" rel="noopener">' + ICO.cal + ' Reservar mi sesión</a><p class="nota">Elige un día a partir de pasado mañana. Así me da tiempo a preparar bien tu caso.</p>';
      }
      h += '<a class="boton linea bloque" href="#/">Ir a mi página</a></main>';
      app.innerHTML = h; arriba();
    }
    if (paso === 0) portada(); else pantalla();
  }

  /* =================== VISTA DEL EQUIPO (Paloma) =================== */
  var A = {};
  function q(t) { return sb.from(t); }
  function cargarAdmin() {
    return Promise.all([
      q('clientes').select('lead_id,programa,inicio,etapa').eq('programa', 'Synesis 12'),
      q('prog_adultos').select('id,lead_id,email,nombre,telefono,rol,token,acceso_enviado_at,activo_at,ultima_actividad_at,created_at').order('created_at'),
      q('prog_cuestionarios').select('id,adulto_id,lead_id,tipo,sesion,paso,completado_at,updated_at'),
      q('prog_planes').select('lead_id,sesion,estado,publicado_at,visto_at'),
      q('prog_fichas').select('lead_id,sesion,generada_at'),
      q('prog_config').select('clave,valor'),
      q('prog_familias').select('lead_id,codigo,enviado_at,sesiones_total')
    ]).then(function (r) {
      r.forEach(function (x) { if (x.error) throw x.error; });
      A.clientes = r[0].data; A.adultos = r[1].data; A.cuest = r[2].data; A.planes = r[3].data; A.fichas = r[4].data;
      A.config = {}; r[5].data.forEach(function (c) { A.config[c.clave] = c.valor; }); A.familias = r[6].data;
      var ids = {}; A.clientes.forEach(function (c) { ids[c.lead_id] = 1; }); A.adultos.forEach(function (a) { ids[a.lead_id] = 1; });
      var lista = Object.keys(ids);
      if (!lista.length) { A.leads = []; A.sesiones = []; return; }
      return Promise.all([q('leads').select('id,nombre,email,telefono,hijo').in('id', lista), q('sesiones').select('lead_id,inicio,fin,url_reunion,estado,tipo').in('lead_id', lista).eq('tipo', 'incluida').not('estado', 'in', '(cancelada,no_asistio)').order('inicio')])
        .then(function (rr) { rr.forEach(function (x) { if (x.error) throw x.error; }); A.leads = rr[0].data; A.sesiones = rr[1].data; });
    });
  }
  function familiaAdmin(id) {
    var l = A.leads.filter(function (x) { return x.id === id; })[0] || {};
    var ad = A.adultos.filter(function (a) { return a.lead_id === id; });
    var ses = A.sesiones.filter(function (s) { return s.lead_id === id; }).map(function (s, i) { return Object.assign({ n: i + 1, hecha: new Date(s.fin || s.inicio).getTime() < Date.now() }, s); });
    var hechas = ses.filter(function (s) { return s.hecha; }).length, prox = ses.filter(function (s) { return !s.hecha; })[0];
    var planes = A.planes.filter(function (p) { return p.lead_id === id; });
    var ini = function (a) { return A.cuest.filter(function (c) { return c.adulto_id === a.id && c.tipo === 'inicial'; })[0]; };
    var estado, tono = '';
    var sinAcceso = ad.filter(function (a) { return !a.activo_at; }).length, sinCuest = ad.filter(function (a) { var c = ini(a); return !(c && c.completado_at); }).length;
    var planPend = hechas > 0 && !planes.filter(function (p) { return p.sesion === hechas && p.estado === 'publicado'; }).length;
    var fam = (A.familias || []).filter(function (x) { return x.lead_id === id; })[0];
    var total = (fam && fam.sesiones_total) || 6;
    if (!ad.length) { estado = fam && fam.enviado_at ? 'Enlace enviado · nadie dado de alta' : 'Enlace por enviar'; tono = 'aviso'; }
    else if (planPend) { estado = 'Plan de S' + hechas + ' por publicar'; tono = 'aviso'; }
    else if (hechas >= total) estado = 'Programa terminado';
    else if (prox) estado = 'S' + prox.n + ' · ' + fechaSesion(prox.inicio);
    else if (sinCuest === ad.length) estado = sinAcceso === ad.length ? 'Sin entrar todavía' : 'Cuestionario pendiente';
    else { estado = 'S' + (hechas + 1) + ' por reservar'; tono = 'aviso'; }
    return { lead: l, adultos: ad, sesiones: ses, hechas: hechas, proxima: prox, planes: planes, estado: estado, tono: tono, ini: ini, total: total };
  }
  function barraAdmin(atras) {
    return '<header class="barra"><' + (atras ? 'a class="atras" href="#/admin">' + ICO.atras + ' Familias</a' : 'img class="logo" src="' + LOGO + '" alt="Método Synesis"') + '><span class="admin-eti">Vista de Paloma</span></header>';
  }
  function vistaAdmin() {
    var ids = {}; A.clientes.forEach(function (c) { ids[c.lead_id] = 1; }); A.adultos.forEach(function (a) { ids[a.lead_id] = 1; });
    var fams = Object.keys(ids).map(familiaAdmin);
    var h = barraAdmin() + '<main class="pagina admin"><h1 class="titulo">Familias del programa</h1><p class="sub">' + fams.length + (fams.length === 1 ? ' familia' : ' familias') + '. Las respuestas privadas de cada adulto solo se ven aquí.</p>';
    if (!fams.length) h += '<div class="aviso">Todavía no hay familias. Aparecen al registrar en el panel una venta de Synesis 12.</div>';
    h += '<div class="familias">' + fams.map(function (f) {
      return '<a class="familia" href="#/admin/f/' + f.lead.id + '"><div><b>' + esc(f.lead.nombre || f.lead.email || 'Familia') + '</b><small>' + f.adultos.map(function (a) { return esc(primerNombre(a.nombre) || a.email) + (a.rol ? ' (' + a.rol + ')' : ''); }).join(' · ') + '</small></div>' +
        '<div class="der"><span class="chip ' + f.tono + '">' + esc(f.estado) + '</span><small>' + f.hechas + '/' + f.total + ' sesiones</small></div></a>';
    }).join('') + '</div>' +
      '<section class="tarjeta bloque"><h2>Enlace de formación (Skool)</h2><p class="sub">El botón «Formación y recursos» de las familias lleva aquí.</p><label class="campo"><input id="skool" type="url" placeholder="https://www.skool.com/tu-comunidad" value="' + esc(A.config.skool_url || '') + '"></label><div id="m"></div><button class="boton linea bloque" id="g-skool" type="button">Guardar enlace</button></section>' +
      '<p class="pie"><button class="enlace" id="salir2" type="button">Salir</button></p></main>';
    app.innerHTML = h;
    $('#g-skool').onclick = function () {
      var v = $('#skool').value.trim();
      q('prog_config').update({ valor: v || null }).eq('clave', 'skool_url').then(function (r) { $('#m').innerHTML = r.error ? '<p class="aviso error">No se ha guardado.</p>' : '<p class="aviso">Guardado.</p>'; A.config.skool_url = v; });
    };
    $('#salir2').onclick = function () { sb.auth.signOut().then(function () { location.hash = '#/'; vistaEntrar(); }); };
  }
  function textoWhatsappFamilia(enlace) {
    return '¡Te doy la bienvenida a Synesis! 🌱\nVuestra página: ' + enlace + '\nEntra, crea tu acceso con tu email y haz tu cuestionario (unos 10 min). Cuanto más me cuentes, más a tu medida podré preparar nuestra primera sesión.\nSi tu pareja también participa, pásale este mismo enlace: se da de alta con su email y queda dentro de vuestra familia.\nCuando termines el cuestionario, podrás reservar tu primera sesión.';
  }
  function linkWhatsappFamilia(enlace, lead) {
    var t = String(lead.telefono || '').replace(/\D/g, ''); if (t && t.length === 9) t = '34' + t;
    return 'https://wa.me/' + t + '?text=' + encodeURIComponent(textoWhatsappFamilia(enlace));
  }
  function md(t) {
    var out = [], lista = false, tabla = false;
    String(t || '').split('\n').forEach(function (l) {
      var x = esc(l).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>');
      if (/^\s*\|/.test(l)) {
        if (/^\s*\|[\s:|-]+\|\s*$/.test(l)) return;
        if (!tabla) { if (lista) { out.push('</ul>'); lista = false; } out.push('<table class="tabla">'); tabla = true; }
        out.push('<tr>' + x.trim().replace(/^\||\|$/g, '').split('|').map(function (c) { return '<td>' + c.trim() + '</td>'; }).join('') + '</tr>');
        return;
      }
      if (tabla) { out.push('</table>'); tabla = false; }
      if (/^\s*[-•]\s+/.test(l)) { if (!lista) { out.push('<ul>'); lista = true; } out.push('<li>' + x.replace(/^\s*[-•]\s+/, '') + '</li>'); return; }
      if (lista) { out.push('</ul>'); lista = false; }
      if (/^\s*-{3,}\s*$/.test(l)) out.push('<hr>');
      else if (/^&gt;\s?/.test(x)) out.push('<blockquote>' + x.replace(/^&gt;\s?/, '') + '</blockquote>');
      else if (/^###\s/.test(l)) out.push('<h4>' + x.replace(/^###\s/, '') + '</h4>');
      else if (/^##\s/.test(l)) out.push('<h3>' + x.replace(/^##\s/, '') + '</h3>');
      else if (/^#\s/.test(l)) out.push('<h2>' + x.replace(/^#\s/, '') + '</h2>');
      else if (l.trim()) out.push('<p>' + x + '</p>');
    });
    if (lista) out.push('</ul>');
    if (tabla) out.push('</table>');
    return out.join('');
  }
  function plantillaPlan(n) {
    var s = n === 1
      ? [['Bienvenida a tu página', 'texto', 'Aquí tienes, después de cada sesión, tu plan: lo que hemos hablado, tus pasos y las frases que te pueden ayudar. También tu gráfica y los recursos que te recomiende. Y entre sesión y sesión, me tienes por WhatsApp de lunes a viernes (respondo como mucho en 24 h laborables).'],
        ['Lo que vimos', 'texto'], ['Tu objetivo y tus metas', 'texto'], ['Tus pasos hasta la próxima sesión', 'pasos'], ['Frases para tus momentos difíciles', 'frases'],
        ['Para ver', 'lista'], ['Qué observar', 'texto'], ['Próxima sesión', 'texto', 'Dos días antes te llega un cuestionario corto, de 3 minutos.'], ['Algo que ya haces bien', 'texto']]
      : [['Lo que vimos hoy', 'texto'], ['Dónde estás', 'texto'], ['Tus pasos hasta la próxima sesión', 'pasos'], ['Herramienta nueva y frases', 'frases'], ['Para ver', 'lista'], ['Qué observar', 'texto'],
        ['Próxima sesión', 'texto', 'Dos días antes te llega el cuestionario, como siempre.'], ['Algo que ya haces bien', 'texto']];
    return { secciones: s.map(function (x) { return { titulo: x[0], tipo: x[1], texto: x[1] === 'texto' ? (x[2] || '') : '', items: [] }; }), firma: 'Lo estás haciendo mejor de lo que crees. — Paloma' };
  }
  function vistaAdminFamilia(id) {
    var f = familiaAdmin(id);
    if (!f.lead.id && !f.adultos.length) { ir('#/admin'); return; }
    var peque = f.lead.hijo || '';
    var h = barraAdmin(true) + '<main class="pagina admin"><h1 class="titulo">' + esc(f.lead.nombre || 'Familia') + '</h1><p class="sub">' + esc(f.estado) + (peque ? ' · ' + esc(peque) : '') + '</p>';
    // Enlace de la familia y adultos
    var fam = (A.familias || []).filter(function (x) { return x.lead_id === id; })[0];
    var enlaceFam = fam ? (A.config.area_url || 'https://mi.metodosynesis.com/') + '#/unirse/' + fam.codigo : '';
    h += '<section class="tarjeta"><h2>Enlace de la familia</h2><p class="sub">Cada adulto se da de alta con su email y queda dentro de esta familia. Uno solo para los dos.</p>' +
      (fam ? '<div class="botones bloque"><button class="mini" id="env-fam" type="button">' + (fam.enviado_at ? 'Reenviar por email' : 'Enviar por email') + '</button>' +
        (f.lead.telefono ? '<a class="mini" href="' + esc(linkWhatsappFamilia(enlaceFam, f.lead)) + '" target="_blank" rel="noopener">' + ICO.wa + ' WhatsApp</a>' : '') +
        '<button class="mini" id="copiar-fam" type="button">Copiar enlace</button></div>' + (fam.enviado_at ? '<p class="nota" style="text-align:left">Email enviado el ' + fechaLarga(fam.enviado_at) + '.</p>' : '') : '<p class="sub">Sin enlace todavía.</p>') +
      '<div id="m-ad"></div><h2 class="bloque">Adultos</h2>' + (f.adultos.length ? '<div class="adultos">' + f.adultos.map(function (a) {
      var c = f.ini(a), est = a.activo_at ? (c && c.completado_at ? 'Cuestionario hecho' : (c && c.paso ? 'Cuestionario a medias (paso ' + c.paso + ')' : 'Ha entrado · cuestionario pendiente')) : 'Sin entrar todavía';
      return '<div class="adulto"><div><b>' + esc(a.nombre || a.email) + (a.rol ? ' · ' + a.rol : '') + '</b><small>' + esc(a.email) + '</small><small>' + esc(est) + '</small></div>' +
        (c && (c.completado_at || c.paso) ? '<div class="botones"><a class="mini" href="#/admin/f/' + id + '/r/' + a.id + '">Respuestas</a></div>' : '') + '</div>';
    }).join('') + '</div>' : '<p class="sub">Aún no se ha dado de alta nadie.</p>') + '</section>';
    // Gráficas
    h += '<section class="tarjeta"><h2>Control de cada adulto</h2><div id="graficas"><p class="sub">Cargando…</p></div></section>';
    // Sesiones
    h += '<section class="tarjeta"><h2>Sesiones (' + f.hechas + '/' + f.total + ')</h2>' + (f.sesiones.length ? '<ul class="lista-ses">' + f.sesiones.map(function (s) {
      var pl = f.planes.filter(function (p) { return p.sesion === s.n; })[0];
      return '<li><b>S' + s.n + '</b><span>' + fechaSesion(s.inicio) + '</span><span class="chip ' + (s.hecha && !(pl && pl.estado === 'publicado') ? 'aviso' : '') + '">' + (s.hecha ? (pl ? (pl.estado === 'publicado' ? 'Plan publicado' + (pl.visto_at ? ' · visto' : '') : 'Plan en borrador') : 'Plan sin hacer') : 'Reservada') + '</span></li>';
    }).join('') + '</ul>' : '<p class="sub">Sin sesiones reservadas todavía.</p>') + '</section>';
    // Fichas y planes
    var fichas = A.fichas.filter(function (x) { return x.lead_id === id; });
    h += '<section class="tarjeta"><h2>Fichas previas</h2>' + (fichas.length ? fichas.map(function (x) { return '<a class="enlace-fila" href="#/admin/f/' + id + '/ficha/' + x.sesion + '"><div><b>Ficha previa de S' + x.sesion + '</b><small>' + fechaLarga(x.generada_at) + '</small></div><span class="flecha">' + ICO.flecha + '</span></a>'; }).join('') : '<p class="sub">Se genera sola en unos minutos cuando un adulto termina el cuestionario.</p>') + '</section>';
    var maxPlan = Math.min(f.total, Math.max(1, f.hechas + (f.proxima ? 0 : 0)));
    var botonesPlan = ''; for (var n = 1; n <= Math.max(maxPlan, f.planes.length ? Math.max.apply(null, f.planes.map(function (p) { return p.sesion; })) : 1); n++) {
      var pl = f.planes.filter(function (p) { return p.sesion === n; })[0];
      botonesPlan += '<a class="enlace-fila" href="#/admin/f/' + id + '/plan/' + n + '"><div><b>Plan de S' + n + '</b><small>' + (pl ? (pl.estado === 'publicado' ? 'Publicado el ' + fechaLarga(pl.publicado_at) : 'Borrador') : 'Sin empezar') + '</small></div><span class="flecha">' + ICO.flecha + '</span></a>';
    }
    h += '<section class="tarjeta"><h2>Planes</h2>' + botonesPlan + '</section></main>';
    app.innerHTML = h;
    var bEnv = $('#env-fam');
    if (bEnv) bEnv.onclick = function () {
      bEnv.disabled = true; bEnv.textContent = 'Enviando…';
      sb.auth.getSession().then(function (ss) { return post('prog-acceso', { lead_id: id, t: ss.data.session.access_token }); })
        .then(function () { return cargarAdmin(); }).then(function () { vistaAdminFamilia(id); $('#m-ad').innerHTML = '<p class="aviso">Enlace enviado por email a ' + esc(f.lead.email || '') + '.</p>'; })
        .catch(function () { bEnv.disabled = false; bEnv.textContent = 'Enviar por email'; $('#m-ad').innerHTML = '<p class="aviso error">No se ha podido enviar. Copia el enlace y mándalo por WhatsApp.</p>'; });
    };
    var bCop = $('#copiar-fam');
    if (bCop) bCop.onclick = function () {
      (navigator.clipboard ? navigator.clipboard.writeText(enlaceFam) : Promise.reject()).then(function () { bCop.textContent = 'Copiado'; }).catch(function () { window.prompt('Copia el enlace', enlaceFam); });
    };
    // Gráficas: notas de todos los adultos (solo equipo)
    q('prog_notas').select('adulto_id,fecha,sesion,control,termometro,notas').eq('lead_id', id).order('fecha').then(function (r) {
      var g = $('#graficas'); if (!g) return;
      if (r.error || !r.data.length) { g.innerHTML = '<p class="sub">Aún no hay datos.</p>'; return; }
      var colores = ['#6d9278', '#D08770'];
      g.innerHTML = f.adultos.map(function (a, i) {
        var ns = r.data.filter(function (n) { return n.adulto_id === a.id; });
        if (!ns.length) return '<p class="sub">' + esc(primerNombre(a.nombre) || a.email) + ': sin datos todavía.</p>';
        return '<p class="leyenda"><i style="background:' + colores[i % 2] + '"></i>' + esc(primerNombre(a.nombre) || a.email) + ' · control ' + ns.map(function (n) { return n.control; }).join(' → ') + '</p><div class="grafico">' + grafica([{ color: colores[i % 2], valores: ns.map(function (n) { return n.control; }) }], ns.map(etiquetaPunto)) + '</div>';
      }).join('');
    });
  }
  function vistaAdminRespuestas(id, adultoId) {
    var a = A.adultos.filter(function (x) { return x.id === adultoId; })[0];
    app.innerHTML = barraAdmin(true) + '<main class="pagina admin"><p class="sub">Cargando…</p></main>';
    q('prog_cuestionarios').select('tipo,sesion,respuestas,completado_at,paso').eq('adulto_id', adultoId).order('created_at').then(function (r) {
      if (r.error) throw r.error;
      var h = barraAdmin(true) + '<main class="pagina admin"><p class="eti"><a href="#/admin/f/' + id + '">← Volver a la familia</a></p><h1 class="titulo">' + esc(a ? (a.nombre || a.email) : 'Respuestas') + '</h1><p class="sub">Privado. Nunca se muestra a la familia ni a la pareja.</p>';
      r.data.forEach(function (c) {
        var def = c.tipo === 'inicial' ? P.inicial : P.previo(c.sesion, true), res = c.respuestas || {};
        h += '<section class="tarjeta"><h2>' + (c.tipo === 'inicial' ? 'Cuestionario inicial' : (c.tipo === 'balance' ? 'Balance antes de S' : 'Previo a S') + c.sesion) + '</h2><p class="sub">' + (c.completado_at ? 'Enviado el ' + fechaLarga(c.completado_at) : 'A medias (paso ' + c.paso + ')') + '</p>';
        def.pantallas.forEach(function (p) {
          var filas = p.preguntas.filter(function (qq) { return res[qq.id] != null && res[qq.id] !== '' || res[qq.id + '_prefiero']; }).map(function (qq) {
            var v = res[qq.id]; if (Array.isArray(v)) v = v.join(' · ');
            if (res[qq.id + '_otra']) v += ' (' + res[qq.id + '_otra'] + ')';
            if (res[qq.id + '_prefiero']) v = 'Prefiere hablarlo en la sesión';
            if (res[qq.id + '_cuentame']) v += ' — ' + res[qq.id + '_cuentame'];
            return '<div class="resp"><small>' + esc(qq.label) + '</small><p>' + esc(v) + '</p></div>';
          }).join('');
          if (filas) h += '<h3 class="bloque-t">' + esc(p.titulo) + '</h3>' + filas;
        });
        h += '</section>';
      });
      app.innerHTML = h + '</main>';
    }).catch(function () { app.innerHTML = barraAdmin(true) + '<main class="pagina"><p class="aviso error">No se han podido cargar.</p></main>'; });
  }
  function vistaAdminFicha(id, n) {
    app.innerHTML = barraAdmin(true) + '<main class="pagina admin"><p class="sub">Cargando…</p></main>';
    q('prog_fichas').select('contenido,generada_at').eq('lead_id', id).eq('sesion', n).maybeSingle().then(function (r) {
      var f = r.data;
      app.innerHTML = barraAdmin(true) + '<main class="pagina admin"><p class="eti"><a href="#/admin/f/' + id + '">← Volver a la familia</a></p><h1 class="titulo">Ficha previa de S' + n + '</h1>' +
        (f ? '<p class="sub">Generada el ' + fechaLarga(f.generada_at) + '. Las hipótesis son a confirmar en sesión.</p><article class="tarjeta ficha">' + md(f.contenido) + '</article>' : '<p class="sub">Todavía no hay ficha.</p>') + '</main>';
    });
  }
  function vistaAdminPlan(id, n) {
    app.innerHTML = barraAdmin(true) + '<main class="pagina admin"><p class="sub">Cargando…</p></main>';
    q('prog_planes').select('contenido,estado,publicado_at').eq('lead_id', id).eq('sesion', n).maybeSingle().then(function (r) {
      var p = r.data, c = (p && p.contenido && p.contenido.secciones) ? p.contenido : plantillaPlan(n);
      if (!p || !(p.contenido && p.contenido.secciones)) { app.innerHTML = barraAdmin(true) + '<main class="pagina admin"><p class="eti"><a href="#/admin/f/' + id + '">← Volver a la familia</a></p><h1 class="titulo">Plan de S' + n + '</h1><p class="sub">Los planes se preparan y se envían desde el panel, en Clientes.</p><a class="boton" href="https://panel.metodosynesis.com/#/clientes/familia/' + id + '/plan/' + n + '">Abrir en el panel</a></main>'; return; }
      var h = barraAdmin(true) + '<main class="pagina admin"><p class="eti"><a href="#/admin/f/' + id + '">← Volver a la familia</a></p><h1 class="titulo">Plan de S' + n + '</h1>' +
        '<p class="sub">' + (p ? (p.estado === 'publicado' ? 'Publicado. Si lo cambias, la familia ve la versión nueva.' : 'Borrador: la familia todavía no lo ve.') : 'Plantilla vacía. Las secciones vacías no se muestran.') + ' En pasos, frases y «Para ver», una línea por elemento. Para enlazar: Título | https://…</p><form id="f-plan">';
      c.secciones.forEach(function (s, i) {
        var val = s.tipo === 'texto' ? (s.texto || '') : (s.items || []).join('\n');
        h += '<div class="sec-ed"><input class="tit" data-i="' + i + '" value="' + esc(s.titulo) + '" aria-label="Título de la sección"><span class="tipo">' + ({ texto: 'Texto', pasos: 'Pasos (máx. 2)', frases: 'Frases', lista: 'Lista' }[s.tipo] || '') + '</span><textarea data-i="' + i + '" rows="' + (s.tipo === 'texto' ? 4 : 3) + '">' + esc(val) + '</textarea></div>';
      });
      h += '<label class="campo"><span>Firma</span><input id="firma" value="' + esc(c.firma || '') + '"></label><div id="m"></div>' +
        '<div class="acciones"><button class="boton linea" type="button" id="borrador">Guardar borrador</button><button class="boton" type="submit">' + (p && p.estado === 'publicado' ? 'Guardar y publicar' : 'Publicar para la familia') + '</button></div></form></main>';
      app.innerHTML = h;
      function leer() {
        $$('.sec-ed textarea').forEach(function (t) { var s = c.secciones[t.dataset.i], v = t.value; if (s.tipo === 'texto') s.texto = v.trim(); else s.items = v.split('\n').map(function (x) { return x.trim(); }).filter(Boolean); });
        $$('.sec-ed .tit').forEach(function (t) { c.secciones[t.dataset.i].titulo = t.value.trim(); });
        c.firma = $('#firma').value.trim();
      }
      function guardar(publicar) {
        leer();
        var fila = { lead_id: id, sesion: n, contenido: c, updated_at: new Date().toISOString() };
        if (publicar) { fila.estado = 'publicado'; fila.publicado_at = new Date().toISOString(); }
        return q('prog_planes').upsert(fila, { onConflict: 'lead_id,sesion' }).then(function (rr) {
          if (rr.error) throw rr.error;
          return cargarAdmin();
        });
      }
      $('#borrador').onclick = function () { guardar(false).then(function () { $('#m').innerHTML = '<p class="aviso">Borrador guardado.</p>'; }).catch(function () { $('#m').innerHTML = '<p class="aviso error">No se ha guardado.</p>'; }); };
      $('#f-plan').onsubmit = function (e) {
        e.preventDefault();
        if (!window.confirm('La familia verá este plan en su página. ¿Publicar?')) return;
        guardar(true).then(function () { ir('#/admin/f/' + id); }).catch(function () { $('#m').innerHTML = '<p class="aviso error">No se ha publicado.</p>'; });
      };
    });
  }

  /* ---------- arranque y rutas ---------- */
  function cargando() { app.innerHTML = '<div class="cargando"><span class="punto"></span></div>'; }
  function rutaFamilia() {
    var h = location.hash.replace(/^#/, '') || '/', m;
    if ((m = h.match(/^\/cuestionario\/(inicial|previo|balance)(?:\/(\d))?/))) return vistaCuestionario(m[1], m[2] ? Number(m[2]) : 1);
    if ((m = h.match(/^\/plan\/(\d)/))) return vistaPlan(Number(m[1]));
    if (h === '/evolucion') return vistaEvolucion();
    if (h === '/cierre') return vistaCierre();
    vistaInicio(); arriba();
  }
  function rutaAdmin() {
    var h = location.hash.replace(/^#/, '') || '/', m;
    if ((m = h.match(/^\/admin\/f\/([0-9a-f-]{36})\/r\/([0-9a-f-]{36})/))) return vistaAdminRespuestas(m[1], m[2]);
    if ((m = h.match(/^\/admin\/f\/([0-9a-f-]{36})\/ficha\/(\d)/))) return vistaAdminFicha(m[1], Number(m[2]));
    if ((m = h.match(/^\/admin\/f\/([0-9a-f-]{36})\/plan\/(\d)/))) return vistaAdminPlan(m[1], Number(m[2]));
    if ((m = h.match(/^\/admin\/f\/([0-9a-f-]{36})/))) { vistaAdminFamilia(m[1]); arriba(); return; }
    if (h !== '/admin') { history.replaceState(null, '', location.pathname + '#/admin'); }
    vistaAdmin(); arriba();
  }
  function arrancar() {
    cargando();
    return sb.auth.getSession().then(function (r) {
      var s = r.data.session;
      if (!s) { vistaEntrar(); return; }
      return rpc('es_equipo').then(function (eq) {
        E.equipo = eq === true;
        if (E.equipo) return cargarAdmin().then(rutaAdmin);
        return cargar().then(rutaFamilia);
      });
    }).catch(function (err) {
      var sinPrograma = err && /sin acceso/i.test(err.message || '');
      app.innerHTML = '<main class="acceso"><img class="logo" src="' + LOGO + '" alt="Método Synesis"><h1>' + (sinPrograma ? 'Esta cuenta no tiene programa' : 'No se ha podido cargar') + '</h1><p class="sub">' + (sinPrograma ? 'Entra con el email con el que te diste de alta en el programa. Si tienes dudas, escríbele a Paloma.' : 'Revisa tu conexión y vuelve a intentarlo. Si sigue igual, escríbele a Paloma.') + '</p><button class="boton" id="otra" type="button">Reintentar</button><p class="pie"><button class="enlace" id="fuera" type="button">Salir</button></p></main>';
      $('#otra').onclick = arrancar;
      $('#fuera').onclick = function () { sb.auth.signOut().then(function () { vistaEntrar(); }); };
    });
  }
  function alCambiarRuta() {
    var h = location.hash;
    var m = h.match(/^#\/activar\/([0-9a-f-]{36})/), u = h.match(/^#\/unirse\/([0-9a-f-]{36})/);
    if (m) { sb.auth.signOut({ scope: 'local' }).catch(function () {}).then(function () { vistaActivar(m[1]); }); return; }
    if (u) { sb.auth.signOut({ scope: 'local' }).catch(function () {}).then(function () { vistaUnirse(u[1]); }); return; }
    if (!E.d && !E.equipo) return arrancar();
    if (E.equipo) { if (/^#\/admin\/f\/[^/]+$/.test(h) || h === '#/admin') return cargarAdmin().then(rutaAdmin); return rutaAdmin(); }
    if (h === '#/' || h === '' || h === '#') return cargar().then(rutaFamilia).catch(function () { rutaFamilia(); });
    rutaFamilia();
  }
  function iniciar() {
    sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'synesis-programa' } });
    window.addEventListener('hashchange', alCambiarRuta);
    var m = location.hash.match(/^#\/activar\/([0-9a-f-]{36})/), u = location.hash.match(/^#\/unirse\/([0-9a-f-]{36})/);
    if (m) { sb.auth.signOut({ scope: 'local' }).catch(function () {}).then(function () { vistaActivar(m[1]); }); return; }
    if (u) { sb.auth.signOut({ scope: 'local' }).catch(function () {}).then(function () { vistaUnirse(u[1]); }); return; }
    arrancar();
  }
  if (window.supabase) iniciar(); else window.addEventListener('load', iniciar);
})();

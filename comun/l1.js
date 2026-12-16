/* Método Synesis · medición del formulario de la L1 (MED, paso 0 · 16/12/2026)
   Cuenta cuántas abren el formulario, empiezan a rellenarlo, intentan enviarlo, en qué falla la validación y cuántas lo envían.
   Sin datos personales ni identificadores: solo ángulo, evento, motivo del error y si es móvil. Cada evento una vez por carga de página.
   En /_prueba/ las filas se marcan como prueba (no cuentan y se borran).
   Uso: <script src="https://app.metodosynesis.com/comun/l1.js"></script> y window.synesisL1(angulo, evento, motivo) */
(function () {
  'use strict';
  var URL_RPC = 'https://oggfczwarbznrtzloivk.supabase.co/rest/v1/rpc/registrar_l1';
  var CLAVE = 'sb_publishable_LSk6Pp0nj-xM-tZ-DJaJOw_GKGknq2p';
  var prueba = location.pathname.indexOf('/_prueba/') === 0;
  var hechos = {};
  window.synesisL1Prueba = prueba;
  window.synesisL1 = function (angulo, evento, motivo) {
    try {
      if (navigator.webdriver) return;
      var k = evento + (motivo ? ':' + motivo : '');
      if (hechos[k]) return;
      hechos[k] = 1;
      fetch(URL_RPC, {
        method: 'POST', keepalive: true,
        headers: { 'Content-Type': 'application/json', apikey: CLAVE },
        body: JSON.stringify({ p_angulo: angulo, p_evento: evento, p_motivo: motivo || null, p_ua: navigator.userAgent, p_prueba: prueba })
      }).catch(function () { /* no es crítico */ });
    } catch (e) { /* un fallo de medición nunca bloquea el formulario */ }
  };
})();

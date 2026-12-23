var QM = new URLSearchParams(location.search), DENTRO = window.parent !== window;
function avisa(que, ve) { if (DENTRO) parent.postMessage({ synesis: que, ve: ve }, location.origin); else if (que === 'seguir') location.href = '../index.html'; }
var CIERRE = '<section class="cierre"><h2>Esto te sirve para hoy</h2><p>Para que ocurra menos, hay que mirar qué lo enciende y qué haces tú justo antes.</p><button class="boton" data-cierre>' + (QM.get('s') === 's' || QM.get('h') === '0' ? 'Seguir mi camino' : 'Ver qué haría Paloma') + '</button></section>';
function activaCierre() {
  var b = document.querySelector('[data-cierre]'); b.onclick = function () { avisa('seguir'); };
  if ('IntersectionObserver' in window) { var o = new IntersectionObserver(function (e) { if (!b.isConnected) { o.disconnect(); avisa('cierre', false); return; } avisa('cierre', e[0].isIntersecting); }); o.observe(b); }
}

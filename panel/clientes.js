// ── Clientes · Synesis 12 ──────────────────────────────────────
// Lista de familias del programa con «lo que toca ahora» y la página de cada familia
// (Resumen, Sesiones, Plan, Evolución, Cuestionarios, Datos). Sustituye a la vista de Paloma de mi.metodosynesis.com.
const AREA = 'https://mi.metodosynesis.com/';
const N8N = 'https://n8n.metodosynesis.com/webhook/';
const ZONA = 'Europe/Madrid';
const PROGRAMAS = [['Synesis 12', 'synesis-12'], ['Esencial', 'esencial'], ['Impulso', 'impulso']];
const PESTANAS = [['resumen', 'Resumen'], ['sesiones', 'Sesiones'], ['plan', 'Plan'], ['evolucion', 'Evolución'], ['cuestionarios', 'Cuestionarios'], ['datos', 'Datos']];
const NOTAS = { control: 'Control', n1: 'Día a día', n2: 'Capacidad', n3: 'Calma', n4: 'Conexión', n5: 'Energía', n6: 'Tiempo para ti', n7: 'Acuerdo en pareja' };

// ── Utilidades ──
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (o) => new Intl.DateTimeFormat('es-ES', { timeZone: ZONA, ...o });
const fDiaHora = fmt({ weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const fDia = fmt({ weekday: 'short', day: 'numeric', month: 'short' });
const fCorta = fmt({ day: 'numeric', month: 'short' });
const euros = (n) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(Number(n || 0));
const dias = (d) => Math.floor((Date.now() - new Date(d)) / 864e5);
const hace = (d) => { const n = dias(d); return n <= 0 ? 'hoy' : n === 1 ? 'ayer' : `hace ${n} días`; };
const primerNombre = (n) => String(n || '').trim().split(/\s+/)[0] || '';
const telWa = (t) => { let n = String(t || '').replace(/[^0-9]/g, ''); if (n.startsWith('00')) n = n.slice(2); if (n.length === 9) n = '34' + n; return n; };
const wa = (tel, txt) => `https://wa.me/${tel || ''}?text=${encodeURIComponent(txt)}`;
const ICO_WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.2.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.4-.2z"/></svg>';

// Preguntas del área (para poner el texto de cada pregunta en las respuestas)
let P = window.PROG_PREGUNTAS || null;
function cargarPreguntas() {
  if (P) return Promise.resolve(P);
  return new Promise((ok) => {
    const s = document.createElement('script');
    s.src = AREA + 'preguntas.js?v=3';
    s.onload = () => { P = window.PROG_PREGUNTAS || null; ok(P); };
    s.onerror = () => ok(null);
    document.head.appendChild(s);
    setTimeout(() => ok(P), 4000);
  });
}

function estilos() {
  if ($('#estilos-clientes')) return;
  const st = document.createElement('style');
  st.id = 'estilos-clientes';
  st.textContent = `
.pestanas { overflow-x: auto; }
.pestana { white-space: nowrap; }
.pestana .chip { margin-left: 4px; }
.vista-plan h3 { font-size: 15px; margin: 16px 0 6px; }
.vista-plan p, .vista-plan li { font-size: 14px; }
.fam-lista { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 14px; }
.fam-tarjeta { display: block; background: var(--blanco); border: 1px solid var(--linea); border-radius: var(--radio); padding: 16px 18px; text-decoration: none; color: inherit; box-shadow: var(--sombra); }
.fam-tarjeta:hover { border-color: var(--salvia); }
.fam-tarjeta .fila { display: flex; justify-content: space-between; gap: 10px; align-items: baseline; }
.fam-tarjeta b { font-size: 16px; font-weight: 600; }
.fam-tarjeta small { color: var(--tinta-suave); }
.toca { margin-top: 12px; padding: 10px 12px; border-radius: 10px; background: var(--beige); font-weight: 500; font-size: 14px; display: flex; gap: 8px; align-items: center; }
.toca.urgente { background: var(--terracota-clara); color: var(--terracota-osc); }
.toca.aviso { background: #F3EBD9; color: #6b5420; }
.toca.ok { background: var(--salvia-clara); color: var(--salvia-osc); }
.puntos-ses { display: flex; gap: 5px; margin-top: 10px; }
.puntos-ses i { width: 22px; height: 6px; border-radius: 3px; background: var(--linea); }
.puntos-ses i.hecha { background: var(--salvia-osc); }
.puntos-ses i.res { background: var(--salvia); opacity: .45; }
.fam-cab { display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; align-items: flex-start; margin-bottom: 18px; }
.fam-cab h1 { font-size: 28px; margin: 0; font-weight: 600; letter-spacing: -.01em; }
.fam-cab .datos { color: var(--tinta-suave); margin-top: 6px; display: flex; flex-wrap: wrap; gap: 4px 14px; }
.fam-cab .acciones { display: flex; gap: 8px; flex-wrap: wrap; }
.fam-grid { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: 20px; align-items: start; max-width: 1180px; }
.toca-grande { padding: 18px 20px; border-radius: var(--radio); border: 1px solid var(--linea); background: var(--blanco); margin-bottom: 18px; }
.toca-grande.urgente { border-color: var(--terracota); background: linear-gradient(180deg, var(--terracota-clara), var(--blanco) 75%); }
.toca-grande.aviso { border-color: #E2CF9F; background: linear-gradient(180deg, #F7F0DE, var(--blanco) 75%); }
.toca-grande.ok { border-color: var(--salvia); background: linear-gradient(180deg, var(--salvia-clara), var(--blanco) 75%); }
.toca-grande .eti { font-size: 12px; text-transform: uppercase; letter-spacing: .06em; color: var(--tinta-suave); font-weight: 600; }
.toca-grande h2 { font-size: 20px; margin: 4px 0 6px; font-weight: 600; }
.toca-grande p { margin: 0 0 12px; color: var(--tinta-suave); }
.toca-grande .botones { display: flex; gap: 8px; flex-wrap: wrap; }
.ses-tarjeta { background: var(--blanco); border: 1px solid var(--linea); border-radius: var(--radio); padding: 16px 18px; margin-bottom: 12px; }
.ses-tarjeta.futura { border-style: dashed; background: transparent; }
.ses-tarjeta .cab { display: flex; justify-content: space-between; gap: 10px; align-items: center; flex-wrap: wrap; }
.ses-tarjeta h3 { margin: 0; font-size: 16px; font-weight: 600; }
.ses-filas { display: grid; gap: 8px; margin-top: 12px; }
.ses-fila { display: grid; grid-template-columns: 130px 1fr auto; gap: 10px; align-items: center; padding-top: 8px; border-top: 1px solid var(--linea); font-size: 14px; }
.ses-fila > span:first-child { color: var(--tinta-suave); }
.ses-fila .botones { display: flex; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
.plan-ed .sec { border-top: 1px solid var(--linea); padding-top: 12px; margin-top: 12px; }
.plan-ed .sec input { font-weight: 600; }
.plan-ed .tipo { font-size: 12px; color: var(--tinta-suave); margin-left: 6px; font-weight: 400; }
.nota-ia { background: #F3EBD9; border-radius: 10px; padding: 10px 14px; margin-bottom: 14px; font-size: 14px; }
.selector-ses { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 14px; }
.selector-ses a { padding: 6px 12px; border: 1px solid var(--linea); border-radius: 999px; text-decoration: none; color: var(--tinta); font-size: 14px; background: var(--blanco); }
.selector-ses a.activa { background: var(--tinta); color: var(--blanco); border-color: var(--tinta); }
.selector-ses a.borrador { border-color: var(--terracota); }
.md h2, .md h3 { font-size: 16px; margin: 18px 0 6px; }
.md p, .md li { font-size: 14px; }
.md blockquote { margin: 8px 0; padding: 6px 12px; border-left: 3px solid var(--salvia); color: var(--tinta-suave); }
.md table { border-collapse: collapse; font-size: 13px; margin: 8px 0; }
.md td, .md th { border: 1px solid var(--linea); padding: 4px 8px; text-align: left; }
.ventana .md { max-height: 65vh; overflow: auto; }
.resp dt { font-weight: 600; font-size: 14px; margin-top: 12px; }
.resp dd { margin: 2px 0 0; font-size: 14px; color: var(--tinta-suave); white-space: pre-wrap; }
.grafica { width: 100%; height: auto; display: block; }
.notas-tabla { width: 100%; border-collapse: collapse; font-size: 14px; }
.notas-tabla td, .notas-tabla th { padding: 6px 8px; border-top: 1px solid var(--linea); text-align: left; }
.notas-tabla th { color: var(--tinta-suave); font-weight: 500; }
.adultos li small { color: var(--tinta-suave); }
.novedades { list-style: none; margin: 0; padding: 0; font-size: 14px; }
.novedades li { display: grid; grid-template-columns: 92px 1fr; gap: 10px; padding: 6px 0; border-top: 1px solid var(--linea); }
.novedades li:first-child { border-top: 0; }
.novedades time { color: var(--tinta-suave); }
@media (max-width: 860px) { .fam-grid { grid-template-columns: minmax(0, 1fr); } .ses-fila { grid-template-columns: 1fr; } .ses-fila .botones { justify-content: flex-start; } }
`;
  document.head.appendChild(st);
}

// ── Lógica de sesiones y de «lo que toca» ──
function sesionesDe(f) {
  const ss = f.sesiones.filter((s) => s.tipo === 'incluida' && !['cancelada', 'no_asistio'].includes(s.estado))
    .sort((a, b) => new Date(a.inicio) - new Date(b.inicio))
    .map((s, i) => ({ ...s, n: i + 1, hecha: s.estado === 'hecha' || new Date(s.fin || s.inicio) < Date.now() }));
  return ss;
}
function resumenFamilia(f) {
  const ss = sesionesDe(f);
  const hechas = ss.filter((s) => s.hecha).length;
  const proxima = ss.find((s) => !s.hecha) || null;
  const total = f.familia.sesiones_total || 6;
  const s1 = ss[0];
  const semana = s1 ? Math.min(Math.floor(dias(s1.inicio) / 7) + 1, 16) : 0;
  return { ss, hechas, proxima, total, semana };
}
function inicialHecho(f, a) { return f.cuests.some((c) => c.adulto_id === a.id && c.tipo === 'inicial' && c.completado_at); }
function previoHecho(f, a, n) { return f.cuests.some((c) => c.adulto_id === a.id && c.tipo !== 'inicial' && c.sesion === n && c.completado_at); }
function planDe(f, n) { return f.planes.find((p) => p.sesion === n) || null; }
function grabacionDe(f, s) { return f.grabs.find((g) => g.sesion_id === s.id) || null; }

function queToca(f) {
  const r = resumenFamilia(f);
  const nom = primerNombre(f.lead.nombre);
  const fam = `#/clientes/familia/${f.lead.id}`;
  const activos = f.adultos.filter((a) => a.activo_at);
  // 1. Plan esperando a Paloma
  const borr = f.planes.filter((p) => p.estado === 'borrador').sort((a, b) => b.sesion - a.sesion)[0];
  if (borr) return { tono: 'urgente', titulo: `Revisar el plan de S${borr.sesion}`, texto: borr.origen === 'ia' ? 'La IA ha preparado el borrador con la grabación de la sesión. La familia aún no lo ve.' : 'Hay un borrador sin enviar. La familia aún no lo ve.', boton: { txt: 'Revisar el plan', href: `${fam}/plan/${borr.sesion}` } };
  // 2. Sesión hecha sin plan
  const sinPlan = r.ss.filter((s) => s.hecha && !planDe(f, s.n)).pop();
  if (sinPlan) {
    const g = grabacionDe(f, sinPlan);
    if (g) return { tono: 'aviso', titulo: `Preparando el plan de S${sinPlan.n}`, texto: 'La grabación ya ha llegado. En unos minutos tendrás el borrador para revisar.', boton: { txt: 'Escribirlo a mano', href: `${fam}/plan/${sinPlan.n}` } };
    const horas = (Date.now() - new Date(sinPlan.fin || sinPlan.inicio)) / 36e5;
    return horas < 3
      ? { tono: 'aviso', titulo: `Esperando la grabación de S${sinPlan.n}`, texto: 'Fireflies tarda un rato en procesarla. Después la IA escribe el borrador del plan.', boton: { txt: 'Escribirlo a mano', href: `${fam}/plan/${sinPlan.n}` } }
      : { tono: 'urgente', titulo: `S${sinPlan.n} sin plan`, texto: 'No ha llegado la grabación de esta sesión. Escribe el plan a mano o revisa Fireflies.', boton: { txt: 'Escribir el plan', href: `${fam}/plan/${sinPlan.n}` } };
  }
  // 3. Nadie dado de alta
  if (!f.adultos.length) return { tono: 'aviso', titulo: f.familia.enviado_at ? 'Esperando a que se den de alta' : 'Enviar el enlace del área', texto: f.familia.enviado_at ? `Enlace enviado ${hace(f.familia.enviado_at)}. Si tarda, recuérdaselo por WhatsApp.` : 'Es el primer paso: con el enlace cada adulto crea su acceso y hace su cuestionario.', boton: { txt: 'Ver enlace', href: fam }, wa: wa(telWa(f.lead.telefono), `Hola ${nom} 🌱 Te dejo de nuevo el enlace de tu página del programa: ${AREA}#/unirse/${f.familia.codigo}\nAhí vas a tener todo el programa: tus sesiones, el plan que te preparo después de cada una y cómo vas avanzando.\nEntra, crea tu acceso y haz tu cuestionario (unos 10 min).`) };
  // 4. Cuestionario inicial pendiente
  const sinIni = f.adultos.filter((a) => !inicialHecho(f, a));
  if (r.hechas === 0 && sinIni.length) return { tono: 'aviso', titulo: 'Cuestionario inicial pendiente', texto: sinIni.map((a) => a.nombre || a.email).join(' y ') + (sinIni.length > 1 ? ' aún no lo han terminado.' : ' aún no lo ha terminado.') + ' Sin él no hay ficha previa de la S1.', boton: { txt: 'Ver adultos', href: fam }, wa: wa(telWa(f.lead.telefono), `Hola ${nom} 🌱 ¿Qué tal? Te recuerdo que tienes pendiente tu cuestionario inicial (unos 10 min) en tu página: ${AREA}\nCon él preparo nuestra primera sesión a tu medida.`) };
  // 5. Programa terminado
  if (r.hechas >= r.total) return { tono: 'ok', titulo: 'Programa terminado', texto: `Ha hecho las ${r.total} sesiones.`, boton: { txt: 'Ver evolución', href: `${fam}/evolucion` } };
  // 6. Próxima sesión
  if (r.proxima) {
    const n = r.proxima.n;
    const faltan = (new Date(r.proxima.inicio) - Date.now()) / 864e5;
    const sinPrev = n >= 2 ? activos.filter((a) => !previoHecho(f, a, n)) : [];
    if (n >= 2 && faltan <= 3 && sinPrev.length) return { tono: 'aviso', titulo: `Falta el cuestionario previo de S${n}`, texto: `${sinPrev.map((a) => a.nombre || a.email).join(' y ')} · sesión ${fDiaHora.format(new Date(r.proxima.inicio))}.`, boton: { txt: 'Ver sesión', href: `${fam}/sesiones` }, wa: wa(telWa(f.lead.telefono), `Hola ${nom} 🌱 Antes de nuestra sesión del ${fDiaHora.format(new Date(r.proxima.inicio))} tienes en tu página un cuestionario corto (unos ${n === 6 ? 6 : n === 4 ? 4 : 2} min): ${AREA}\nCuanto más me cuentes, mejor llego a la sesión.`) };
    const ficha = f.fichas.find((x) => x.sesion === n);
    return { tono: 'ok', titulo: `S${n} · ${fDiaHora.format(new Date(r.proxima.inicio))}`, texto: ficha ? 'La ficha previa ya está lista.' : (n === 1 ? 'La ficha previa llega en cuanto terminen el cuestionario.' : 'La ficha previa llega cuando hagan el cuestionario previo.'), boton: ficha ? { txt: 'Ver ficha previa', ficha: n } : { txt: 'Ver sesiones', href: `${fam}/sesiones` } };
  }
  return { tono: 'aviso', titulo: `S${r.hechas + 1} por reservar`, texto: r.hechas ? `La última sesión fue ${hace(r.ss[r.ss.length - 1].inicio)}.` : 'Ya pueden reservar la primera sesión desde su página.', boton: { txt: 'Ver sesiones', href: `${fam}/sesiones` }, wa: wa(telWa(f.lead.telefono), `Hola ${nom} 🌱 Ya puedes reservar nuestra próxima sesión desde tu página: ${AREA}`) };
}
const RANGO = { urgente: 0, aviso: 1, ok: 2 };

// ── Carga de datos ──
async function cargar(sb, soloId) {
  let qf = sb.from('prog_familias').select('lead_id, codigo, enviado_at, sesiones_total, created_at');
  if (soloId) qf = qf.eq('lead_id', soloId);
  const fams = await qf;
  if (fams.error) throw fams.error;
  const ids = fams.data.map((x) => x.lead_id);
  if (!ids.length) return [];
  const det = !!soloId;
  const [leads, ad, cu, se, pl, fi, gr] = await Promise.all([
    sb.from('leads').select(det ? '*' : 'id, nombre, telefono, hijo, email').in('id', ids),
    sb.from('prog_adultos').select('id, lead_id, email, nombre, rol, activo_at, ultima_actividad_at, created_at').in('lead_id', ids).order('created_at'),
    sb.from('prog_cuestionarios').select(det ? 'id, adulto_id, lead_id, tipo, sesion, paso, completado_at, respuestas' : 'adulto_id, lead_id, tipo, sesion, paso, completado_at').in('lead_id', ids),
    sb.from('sesiones').select('id, lead_id, tipo, estado, inicio, fin, url_reunion').in('lead_id', ids).order('inicio'),
    sb.from('prog_planes').select(det ? 'id, lead_id, sesion, estado, origen, contenido, publicado_at, visto_at, generado_at, updated_at' : 'lead_id, sesion, estado, origen, publicado_at').in('lead_id', ids),
    sb.from('prog_fichas').select(det ? 'lead_id, sesion, contenido, generada_at' : 'lead_id, sesion, generada_at').in('lead_id', ids),
    sb.from('grabaciones').select(det ? 'fireflies_id, lead_id, sesion_id, fecha, duracion_min, url, resumen, resumen_corto, puntos, transcripcion' : 'fireflies_id, lead_id, sesion_id, fecha').in('lead_id', ids)
  ]);
  for (const r of [leads, ad, cu, se, pl, fi, gr]) if (r.error) throw r.error;
  return fams.data.map((fam) => ({
    familia: fam,
    lead: leads.data.find((l) => l.id === fam.lead_id) || { id: fam.lead_id, nombre: 'Familia' },
    adultos: ad.data.filter((x) => x.lead_id === fam.lead_id),
    cuests: cu.data.filter((x) => x.lead_id === fam.lead_id),
    sesiones: se.data.filter((x) => x.lead_id === fam.lead_id),
    planes: pl.data.filter((x) => x.lead_id === fam.lead_id),
    fichas: fi.data.filter((x) => x.lead_id === fam.lead_id),
    grabs: gr.data.filter((x) => x.lead_id === fam.lead_id)
  }));
}

// ── Vista: lista de familias ──
let D = null; // datos de la vista en pantalla
function pestanasProgramas() {
  return `<nav class="pestanas" aria-label="Programas">${PROGRAMAS.map(([t, s]) => `<a href="#/clientes/${s}" class="pestana ${s === 'synesis-12' ? 'activa' : ''}">${t}</a>`).join('')}<a href="#/clientes/minicursos" class="pestana">Minicursos</a></nav>`;
}
function puntos(r) {
  let h = '';
  for (let i = 1; i <= r.total; i++) h += `<i class="${i <= r.hechas ? 'hecha' : (r.ss[i - 1] ? 'res' : '')}"></i>`;
  return `<div class="puntos-ses" title="${r.hechas} de ${r.total} sesiones hechas">${h}</div>`;
}
async function vistaLista(sb) {
  const fams = await cargar(sb);
  D = { tipo: 'lista', fams };
  const filas = fams.map((f) => ({ f, r: resumenFamilia(f), t: queToca(f) })).sort((a, b) => RANGO[a.t.tono] - RANGO[b.t.tono]);
  const pendientes = filas.filter((x) => x.t.tono !== 'ok').length;
  const tarjeta = ({ f, r, t }) => `<a class="fam-tarjeta" href="#/clientes/familia/${f.lead.id}">
      <div class="fila"><b>${esc(f.lead.nombre)}</b><small>${r.semana ? `Semana ${r.semana} de 12` : 'Sin empezar'}</small></div>
      <small>${esc(f.lead.hijo || '')}${f.adultos.length ? ` · ${f.adultos.length} adulto${f.adultos.length > 1 ? 's' : ''}` : ''} · ${r.hechas}/${r.total} sesiones</small>
      ${puntos(r)}
      <div class="toca ${t.tono}">${esc(t.titulo)}</div></a>`;
  return `<div class="cabecera"><div><h1>Clientes</h1><p>Synesis 12 · ${fams.length} familia${fams.length === 1 ? '' : 's'}${pendientes ? ` · ${pendientes} con algo pendiente` : ' · todo al día'}</p></div></div>
    ${pestanasProgramas()}
    ${fams.length ? `<div class="fam-lista">${filas.map(tarjeta).join('')}</div>` : '<div class="vacio">Aún no hay familias en Synesis 12. Aparecen aquí solas al registrar la venta.</div>'}`;
}

// ── Vista: página de la familia ──
async function vistaFamilia(sb, id, pestana, extra) {
  const [fams, acts, ventas, tareas] = await Promise.all([
    cargar(sb, id),
    sb.from('actividades').select('created_at, tipo, resultado, datos').eq('lead_id', id).in('tipo', ['programa', 'sesion', 'grabacion', 'pago', 'cliente_etapa']).order('created_at', { ascending: false }).limit(12),
    sb.from('ventas').select('*, pagos(*)').eq('lead_id', id).order('created_at', { ascending: false }),
    sb.from('tareas_lead').select('id, titulo, vence_at, con_hora').eq('lead_id', id).eq('estado', 'pendiente').order('vence_at')
  ]);
  const f = fams[0];
  if (!f) return `<a class="volver" href="#/clientes">Volver</a><div class="vacio">Esta familia no está en Synesis 12.</div>`;
  const notas = await sb.from('prog_notas').select('adulto_id, sesion, fecha, control, termometro, notas').eq('lead_id', id).order('fecha');
  f.notas = notas.data || [];
  if (pestana === 'plan') { const bb = await sb.from('prog_biblioteca').select('id, titulo, tipo, tema, activo').order('orden'); f.bib = bb.data || []; }
  f.acts = acts.data || []; f.ventas = ventas.data || []; f.tareas = tareas.data || [];
  await cargarPreguntas();
  pestana = PESTANAS.some(([k]) => k === pestana) ? pestana : 'resumen';
  const r = resumenFamilia(f);
  D = { tipo: 'familia', f, r, pestana, extra };
  const tel = telWa(f.lead.telefono);
  const cab = `<div class="fam-cab"><div><h1>${esc(f.lead.nombre)}</h1>
      <div class="datos"><span>${esc(f.lead.hijo || '')}</span><span>${r.semana ? `Semana ${r.semana} de 12` : 'Sin empezar'}</span><span>${r.hechas} de ${r.total} sesiones${r.total > 6 ? ` (${r.total - 6} extra)` : ''}</span>${r.proxima ? `<span>Próxima: S${r.proxima.n}, ${esc(fDiaHora.format(new Date(r.proxima.inicio)))}</span>` : ''}</div></div>
      <div class="acciones">${tel ? `<a class="btn" href="https://wa.me/${tel}" target="_blank" rel="noopener">${ICO_WA}WhatsApp</a>` : ''}<button class="btn btn-principal" id="cf-reservar">Reservar sesión</button><button class="btn" id="cf-mas1">+1 sesión</button></div></div>`;
  const tabs = `<nav class="pestanas" aria-label="Secciones de la familia">${PESTANAS.map(([k, t]) => {
    const borr = k === 'plan' && f.planes.some((p) => p.estado === 'borrador');
    return `<a href="#/clientes/familia/${f.lead.id}/${k}" class="pestana ${k === pestana ? 'activa' : ''}">${t}${borr ? ' <span class="chip alerta">1</span>' : ''}</a>`;
  }).join('')}</nav>`;
  const cuerpo = { resumen: tabResumen, sesiones: tabSesiones, plan: tabPlan, evolucion: tabEvolucion, cuestionarios: tabCuestionarios, datos: tabDatos }[pestana](f, r, extra);
  return `<a class="volver" href="#/clientes">Volver a clientes</a>${cab}${tabs}${cuerpo}`;
}

function bloqueToca(t) {
  const b = t.boton;
  const boton = b ? (b.ficha ? `<button class="btn btn-principal" data-ficha="${b.ficha}">${esc(b.txt)}</button>` : `<a class="btn btn-principal" href="${esc(b.href)}">${esc(b.txt)}</a>`) : '';
  return `<div class="toca-grande ${t.tono}"><div class="eti">Lo que toca ahora</div><h2>${esc(t.titulo)}</h2><p>${esc(t.texto)}</p>
    <div class="botones">${boton}${t.wa ? `<a class="btn" href="${esc(t.wa)}" target="_blank" rel="noopener">${ICO_WA}Recordárselo por WhatsApp</a>` : ''}</div></div>`;
}
function estadoAdulto(f, a) {
  const c = f.cuests.find((x) => x.adulto_id === a.id && x.tipo === 'inicial');
  if (c?.completado_at) return 'Cuestionario inicial hecho';
  if (a.activo_at) return c?.paso ? `Cuestionario a medias (paso ${c.paso})` : 'Ha entrado · cuestionario pendiente';
  return 'Sin entrar todavía';
}
function bloqueEnlace(f) {
  const enlace = `${AREA}#/unirse/${f.familia.codigo}`;
  const tel = telWa(f.lead.telefono);
  const txt = `¡Te doy la bienvenida a Synesis! 🌱\nVuestra página: ${enlace}\nEn esta página vas a tener todo el programa: tus sesiones, el plan que te preparo después de cada una y cómo vas avanzando.\nEntra, crea tu acceso con tu email y haz tu cuestionario (unos 10 min). Cuanto más me cuentes, más a tu medida podré preparar nuestra primera sesión.\nSi tu pareja también participa, pásale este mismo enlace: se da de alta con su email y queda dentro de vuestra familia.\nCuando termines el cuestionario, podrás reservar tu primera sesión.`;
  return `<div class="bloque"><h2>Adultos y enlace de la familia</h2>
    ${f.adultos.length ? `<ul class="pendientes adultos">${f.adultos.map((a) => `<li><span><b>${esc(a.nombre || a.email)}${a.rol ? ' · ' + esc(a.rol) : ''}</b><br><small>${esc(estadoAdulto(f, a))}${a.ultima_actividad_at ? ` · entró ${hace(a.ultima_actividad_at)}` : ''}</small></span></li>`).join('')}</ul>` : '<p style="margin:0 0 10px;color:var(--tinta-suave)">Aún no se ha dado de alta nadie.</p>'}
    <p style="margin:12px 0 8px;color:var(--tinta-suave);font-size:13px">Un enlace para toda la familia: cada adulto se da de alta con su email.${f.familia.enviado_at ? ` Email enviado ${hace(f.familia.enviado_at)}.` : ''}</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-chico" id="cf-env">${f.familia.enviado_at ? 'Reenviar por email' : 'Enviar por email'}</button>
      <a class="btn btn-chico" href="${esc(wa(tel, txt))}" target="_blank" rel="noopener"${tel ? '' : ' title="Esta familia no tiene teléfono guardado: elige el chat en WhatsApp"'}>${ICO_WA}WhatsApp</a>
      <button class="btn btn-chico" data-copiar="${esc(enlace)}">Copiar enlace</button></div></div>`;
}
const EVENTOS = { ficha_previa: (d) => `Ficha previa de S${d.sesion} lista`, plan_borrador_ia: (d) => `Borrador del plan de S${d.sesion} (IA)` };
function novedades(f) {
  const xs = f.acts.map((a) => {
    let t = a.tipo;
    if (a.tipo === 'programa') t = EVENTOS[a.datos?.evento]?.(a.datos || {}) || 'Programa';
    else if (a.tipo === 'sesion') t = `Sesión del ${a.datos?.inicio ? fCorta.format(new Date(a.datos.inicio)) : ''}: ${({ hecha: 'hecha', no_asistio: 'no vino', cancelada: 'cancelada', reservada: 'reservada' })[a.resultado] || 'reservada'}`;
    else if (a.tipo === 'grabacion') t = `Llamada grabada${a.datos?.duracion_min ? ' · ' + a.datos.duracion_min + ' min' : ''}`;
    else if (a.tipo === 'pago') t = `Pago${a.datos?.importe ? ' · ' + euros(a.datos.importe) : ''}`;
    else if (a.tipo === 'cliente_etapa') t = 'Cambio de etapa';
    return `<li><time>${esc(fCorta.format(new Date(a.created_at)))}</time><span>${esc(t)}</span></li>`;
  });
  return `<div class="bloque"><h2>Últimas novedades</h2>${xs.length ? `<ul class="novedades">${xs.join('')}</ul>` : '<p style="margin:0;color:var(--tinta-suave)">Nada todavía.</p>'}</div>`;
}
function tabResumen(f, r) {
  const t = queToca(f);
  const graf = f.adultos.filter((a) => f.notas.some((n) => n.adulto_id === a.id)).map((a) => `<div style="margin-bottom:10px"><small style="color:var(--tinta-suave)">${esc(a.nombre || a.email)}</small>${grafica(f.notas.filter((n) => n.adulto_id === a.id), 'control', 'mini')}</div>`).join('');
  return `<div class="fam-grid"><div>${bloqueToca(t)}
      <div class="bloque"><h2>Control (0-10)</h2>${graf || '<p style="margin:0;color:var(--tinta-suave)">Aparece cuando hagan el cuestionario inicial.</p>'}<a class="btn btn-chico" href="#/clientes/familia/${f.lead.id}/evolucion" style="margin-top:6px">Ver evolución</a></div>
      ${novedades(f)}</div>
    <div>${bloqueEnlace(f)}
      <div class="bloque"><h2>Sesiones</h2>${puntos(r)}<p style="margin:10px 0 0;color:var(--tinta-suave)">${r.hechas} de ${r.total} hechas${r.proxima ? ` · próxima S${r.proxima.n}, ${esc(fDiaHora.format(new Date(r.proxima.inicio)))}` : ''}</p><a class="btn btn-chico" href="#/clientes/familia/${f.lead.id}/sesiones" style="margin-top:10px">Ver sesiones</a></div></div></div>`;
}

// Sesiones: una tarjeta por sesión, con todo lo que tiene
function tabSesiones(f, r) {
  const activos = f.adultos.filter((a) => a.activo_at);
  const tarjetas = [];
  for (let n = 1; n <= Math.max(r.total, r.ss.length); n++) {
    const s = r.ss[n - 1];
    const etiq = n === 4 || n === 6 ? ' · balance' : n >= 7 ? ' · seguimiento' : n === 1 ? ' · diagnóstico' : '';
    if (!s) { tarjetas.push(`<div class="ses-tarjeta futura"><div class="cab"><h3>Sesión ${n}<span style="font-weight:400;color:var(--tinta-suave)">${etiq}</span></h3><span class="chip">Por reservar</span></div></div>`); continue; }
    const futura = !s.hecha;
    const estado = s.estado === 'hecha' ? '<span class="chip ok">Hecha</span>' : futura ? '<span class="chip">Reservada</span>' : '<span class="chip alerta">¿Se hizo?</span>';
    const cuest = n === 1
      ? f.adultos.map((a) => `${esc(primerNombre(a.nombre) || a.email)} ${inicialHecho(f, a) ? '✓' : '· pendiente'}`).join(' · ')
      : activos.map((a) => `${esc(primerNombre(a.nombre) || a.email)} ${previoHecho(f, a, n) ? '✓' : '· pendiente'}`).join(' · ');
    const tieneCuest = f.cuests.some((c) => (n === 1 ? c.tipo === 'inicial' : c.sesion === n && c.tipo !== 'inicial') && c.completado_at);
    const ficha = f.fichas.find((x) => x.sesion === n);
    const g = grabacionDe(f, s);
    const pl = planDe(f, n);
    const plEstado = pl ? (pl.estado === 'publicado' ? `<span class="chip ok">Enviado ${esc(fCorta.format(new Date(pl.publicado_at)))}${pl.visto_at ? ' · visto' : ''}</span>` : `<span class="chip alerta">Borrador${pl.origen === 'ia' ? ' de la IA' : ''}</span>`) : '<span class="chip">Sin plan</span>';
    tarjetas.push(`<div class="ses-tarjeta"><div class="cab"><h3>Sesión ${n}<span style="font-weight:400;color:var(--tinta-suave)">${etiq} · ${esc(fDiaHora.format(new Date(s.inicio)))}</span></h3>${estado}</div>
      <div class="ses-filas">
        ${s.estado !== 'hecha' && !futura ? `<div class="ses-fila"><span>¿Cómo fue?</span><span>Marca si se hizo para que cuente.</span><span class="botones"><button class="btn btn-chico" data-ses="${s.id}" data-ses-estado="hecha">Hecha</button><button class="btn btn-chico" data-ses="${s.id}" data-ses-estado="no_asistio">No vino</button></span></div>` : ''}
        ${futura && s.url_reunion ? `<div class="ses-fila"><span>Videollamada</span><span>${esc(fDiaHora.format(new Date(s.inicio)))}</span><span class="botones"><a class="btn btn-chico btn-principal" href="${esc(s.url_reunion)}" target="_blank" rel="noopener">Entrar</a></span></div>` : ''}
        <div class="ses-fila"><span>${n === 1 ? 'Cuestionario inicial' : 'Cuestionario previo'}</span><span>${cuest || '—'}</span><span class="botones">${tieneCuest ? `<a class="btn btn-chico" href="#/clientes/familia/${f.lead.id}/cuestionarios">Ver respuestas</a>` : ''}</span></div>
        <div class="ses-fila"><span>Ficha previa</span><span>${ficha ? `Lista ${hace(ficha.generada_at)}` : 'Llega al terminar el cuestionario'}</span><span class="botones">${ficha ? `${guionDe(ficha.contenido) ? `<button class="btn btn-chico btn-principal" data-guion="${n}">Modo sesión</button>` : ''}<button class="btn btn-chico" data-ficha="${n}">Ver ficha</button>` : ''}</span></div>
        ${!futura ? `<div class="ses-fila"><span>Grabación</span><span>${g ? `${g.duracion_min ? Math.round(g.duracion_min) + ' min' : 'Grabada'}${g.resumen_corto || g.resumen ? ' · ' + esc(String(g.resumen_corto || g.resumen).slice(0, 110)) + '…' : ''}` : 'No ha llegado'}</span><span class="botones">${g ? `<button class="btn btn-chico" data-grab="${esc(g.fireflies_id)}">Ver resumen</button>` : ''}</span></div>` : ''}
        ${!futura || pl ? `<div class="ses-fila"><span>Plan</span><span>${plEstado}</span><span class="botones"><a class="btn btn-chico${pl && pl.estado === 'borrador' ? ' btn-principal' : ''}" href="#/clientes/familia/${f.lead.id}/plan/${n}">${pl ? (pl.estado === 'borrador' ? 'Revisar y enviar' : 'Ver o editar') : 'Escribir'}</a></span></div>` : ''}
      </div></div>`);
  }
  return `<div style="max-width:900px">${tarjetas.join('')}
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-chico" id="cf-ses-mano">Añadir sesión a mano</button><button class="btn btn-chico" id="cf-mas1b">+1 sesión al programa</button></div>
    <p style="color:var(--tinta-suave);font-size:13px">Las reservas de Cal.com aparecen solas. Una sesión que no se marca como «No vino» cuenta como hecha cuando pasa su hora.</p></div>`;
}

// Plan: selector de sesión y editor
const PLANTILLA = {
  1: [['Bienvenida a tu página', 'texto', 'Aquí tienes, después de cada sesión, tu plan: lo que hemos hablado, tus pasos y las frases que te pueden ayudar. También tu gráfica y los recursos que te recomiende. Y entre sesión y sesión, me tienes por WhatsApp de lunes a viernes (respondo como mucho en 24 h laborables).'],
    ['Lo que vimos', 'texto'], ['Tu objetivo y tus metas', 'texto'], ['Tus pasos hasta la próxima sesión', 'pasos'], ['Frases para tus momentos difíciles', 'frases'],
    ['Para ver', 'lista'], ['Qué observar', 'texto'], ['Próxima sesión', 'texto', 'Dos días antes te llega un cuestionario corto, de unos 2 minutos.'], ['Algo que ya haces bien', 'texto']],
  n: [['Lo que vimos hoy', 'texto'], ['Dónde estás', 'texto'], ['Tus pasos hasta la próxima sesión', 'pasos'], ['Herramienta nueva y frases', 'frases'], ['Para ver', 'lista'], ['Qué observar', 'texto'],
    ['Próxima sesión', 'texto', 'Dos días antes te llega el cuestionario, como siempre.'], ['Algo que ya haces bien', 'texto']],
  6: [['Lo que has conseguido', 'texto'], ['Tu manual', 'lista'], ['Tu foco para el mes que viene', 'pasos'], ['Frases que te llevas', 'frases'], ['Para ver', 'lista'], ['Algo que ya haces bien', 'texto']],
  7: [['Lo que vimos hoy', 'texto'], ['Cómo sigues', 'texto'], ['Tu foco a partir de ahora', 'pasos'], ['Frases que te llevas', 'frases'], ['Para ver', 'lista'], ['Algo que ya haces bien', 'texto']]
};
function plantilla(n) {
  const s = PLANTILLA[n === 1 ? 1 : n === 6 ? 6 : n >= 7 ? 7 : 'n'];
  return { secciones: s.map(([titulo, tipo, texto]) => ({ titulo, tipo, texto: tipo === 'texto' ? (texto || '') : '', items: [] })), firma: 'Lo estás haciendo mejor de lo que crees. — Paloma' };
}
function plantillaV2(n) {
  return { v: 2, tipo: n === 1 ? 'inicio' : n === 6 ? 'cierre' : n >= 7 ? 'seguimiento' : 'medio', foco: '', lo_que_vimos: '', objetivo: '', metas: [{ titulo: '', estado: 'activa', nota: '' }], pasos: [{ accion: '', cuando: '', donde: '', porque: '' }], frases: [{ frase: '', para: 'peque', nota: '' }], para_ver: [], observar: '', bien: '', firma: 'Lo estás haciendo mejor de lo que crees.' };
}
function editorV2(c, bib) {
  const campo = (id, label, val, tipo, ayuda) => `<div class="campo"><label for="${id}">${label}${ayuda ? ` <span class="tipo">${ayuda}</span>` : ''}</label>${tipo === 'area' ? `<textarea id="${id}" data-v2="${id.slice(3)}" rows="${Math.min(10, Math.max(3, Math.ceil(String(val || '').length / 90) + 1))}">${esc(val || '')}</textarea>` : `<input id="${id}" data-v2="${id.slice(3)}" value="${esc(val || '')}">`}</div>`;
  const quitar = (lista, i) => `<button type="button" class="btn btn-chico btn-peligro" data-quitar="${lista}" data-i="${i}" title="Quitar">✕</button>`;
  const fila = (html) => `<div class="fila-v2" style="display:grid;gap:6px;padding:10px;border:1px solid var(--linea);border-radius:10px;margin-bottom:8px">${html}</div>`;
  const sel = (attr, ops, v) => `<select ${attr}>${ops.map(([k, t]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
  const metas = (c.metas || []).map((m, i) => fila(`<div style="display:grid;grid-template-columns:1fr 130px auto;gap:6px"><input placeholder="Meta (máx. 8 palabras)" data-l="metas" data-i="${i}" data-k="titulo" value="${esc(m.titulo)}">${sel(`data-l="metas" data-i="${i}" data-k="estado"`, [['activa', 'Activa'], ['siguiente', 'Siguiente'], ['hecha', 'Conseguida']], m.estado)}${quitar('metas', i)}</div><input placeholder="Nota corta (opcional)" data-l="metas" data-i="${i}" data-k="nota" value="${esc(m.nota)}">`)).join('');
  const pasos = (c.pasos || []).map((p, i) => fila(`<div style="display:grid;grid-template-columns:1fr auto;gap:6px"><input placeholder="Paso ${i + 1}: qué hacer (empieza con verbo)" data-l="pasos" data-i="${i}" data-k="accion" value="${esc(p.accion)}">${quitar('pasos', i)}</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px"><input placeholder="⏰ Cuándo" data-l="pasos" data-i="${i}" data-k="cuando" value="${esc(p.cuando)}"><input placeholder="📍 Dónde" data-l="pasos" data-i="${i}" data-k="donde" value="${esc(p.donde)}"></div><textarea rows="2" placeholder="Por qué le ayuda, en su caso" data-l="pasos" data-i="${i}" data-k="porque">${esc(p.porque)}</textarea>`)).join('');
  const frases = (c.frases || []).map((p, i) => fila(`<div style="display:grid;grid-template-columns:1fr 130px auto;gap:6px"><input placeholder="La frase, tal cual se dice" data-l="frases" data-i="${i}" data-k="frase" value="${esc(p.frase)}">${sel(`data-l="frases" data-i="${i}" data-k="para"`, [['peque', 'Para su peque'], ['ti', 'Para el adulto']], p.para)}${quitar('frases', i)}</div><input placeholder="Cómo o cuándo decirla (opcional)" data-l="frases" data-i="${i}" data-k="nota" value="${esc(p.nota)}">`)).join('');
  const opsBib = (bib || []).filter((b) => b.tipo !== 'bienvenida').map((b) => [b.id, (b.activo ? '' : '(sin vídeo) ') + b.titulo + (b.tipo === 'recurso' ? ' · recurso' : '')]);
  const ver = (c.para_ver || []).map((p, i) => fila(`<div style="display:grid;grid-template-columns:1fr auto auto;gap:6px;align-items:center">${sel(`data-l="para_ver" data-i="${i}" data-k="id"`, [['', 'Elige un vídeo o recurso…'], ...opsBib], p.id)}<label style="font-size:13px;display:flex;gap:4px;align-items:center"><input type="checkbox" data-l="para_ver" data-i="${i}" data-k="primero" ${p.primero ? 'checked' : ''}> Primero</label>${quitar('para_ver', i)}</div><input placeholder="Por qué se lo recomiendas, en su caso" data-l="para_ver" data-i="${i}" data-k="porque" value="${esc(p.porque)}">`)).join('');
  const bloque = (t, h, lista, txt) => `<div class="sec"><h3 style="font-size:14px;margin:0 0 8px">${t}</h3>${h}${lista ? `<button type="button" class="btn btn-chico" data-anadir="${lista}">+ ${txt}</button>` : ''}</div>`;
  return campo('v2-foco', 'Foco hasta la próxima sesión', c.foco, 'input', 'una frase, máx. 15 palabras · es lo primero que ven') +
    campo('v2-lo_que_vimos', c.tipo === 'cierre' ? 'Lo que has conseguido' : 'Lo que vimos', c.lo_que_vimos, 'area') +
    campo('v2-objetivo', 'Objetivo del programa', c.objetivo, 'input') +
    bloque('Metas', metas, 'metas', 'Añadir meta') + bloque('Pasos (máx. 2-3) · la familia los marca cada día', pasos, (c.pasos || []).length < 3 ? 'pasos' : '', 'Añadir paso') +
    bloque('Frases · la primera sale en «Momento difícil»', frases, 'frases', 'Añadir frase') + bloque('Para ver (de la formación de Skool)', ver, (c.para_ver || []).length < 3 ? 'para_ver' : '', 'Añadir vídeo o recurso') +
    `<div class="sec">${campo('v2-observar', 'Esta semana, observa', c.observar, 'area')}${campo('v2-bien', 'Algo que ya haces bien', c.bien, 'area')}${campo('v2-firma', 'Firma', c.firma, 'input')}</div>`;
}
const TIPO_TXT = { texto: 'texto', pasos: 'pasos · uno por línea', frases: 'frases · una por línea', lista: 'una por línea · «Título | enlace» para vídeos' };
function tabPlan(f, r, nSel) {
  const hechasN = r.ss.filter((s) => s.hecha).map((s) => s.n);
  const conPlan = f.planes.map((p) => p.sesion);
  const opciones = [...new Set([...hechasN, ...conPlan])].sort((a, b) => a - b);
  let n = Number(nSel) || 0;
  if (!n) n = (f.planes.filter((p) => p.estado === 'borrador').sort((a, b) => b.sesion - a.sesion)[0] || {}).sesion || opciones[opciones.length - 1] || 1;
  if (!opciones.includes(n)) opciones.push(n);
  const pl = planDe(f, n);
  const c = pl?.contenido && (pl.contenido.v === 2 || pl.contenido.secciones) ? JSON.parse(JSON.stringify(pl.contenido)) : plantillaV2(n);
  D.plan = { n, pl, c };
  const sel = `<div class="selector-ses">${opciones.sort((a, b) => a - b).map((k) => { const p = planDe(f, k); return `<a href="#/clientes/familia/${f.lead.id}/plan/${k}" class="${k === n ? 'activa' : ''} ${p?.estado === 'borrador' ? 'borrador' : ''}">S${k}${p ? (p.estado === 'borrador' ? ' · borrador' : ' · enviado') : ''}</a>`; }).join('')}</div>`;
  const estado = pl ? (pl.estado === 'publicado' ? `Enviado el ${esc(fDia.format(new Date(pl.publicado_at)))}${pl.visto_at ? ` · la familia lo vio ${hace(pl.visto_at)}` : ' · la familia aún no lo ha abierto'}. Si lo cambias, ve la versión nueva al momento.` : `Borrador${pl.origen === 'ia' ? ' escrito por la IA con la grabación de la sesión' : ''}. La familia todavía no lo ve.`) : 'Aún no hay plan de esta sesión. Empiezas desde la plantilla: las secciones vacías no se muestran a la familia.';
  const secs = (c.secciones || []).map((s, i) => `<div class="sec"><div class="campo" style="margin-bottom:6px"><label for="ps-t${i}">Sección <span class="tipo">${esc(TIPO_TXT[s.tipo] || s.tipo)}</span></label><input id="ps-t${i}" data-tit="${i}" value="${esc(s.titulo)}"></div>
      <div class="campo"><textarea data-sec="${i}" rows="${s.tipo === 'texto' ? Math.min(10, Math.max(3, Math.ceil(String(s.texto || '').length / 90) + 1)) : Math.max(3, (s.items || []).length + 1)}">${esc(s.tipo === 'texto' ? s.texto || '' : (s.items || []).join('\n'))}</textarea></div></div>`).join('');
  return `<div style="max-width:860px">${sel}<div class="bloque plan-ed"><h2>Plan de la sesión ${n}</h2><p style="margin:0 0 12px;color:var(--tinta-suave)">${estado}</p>
      ${c.nota_ia ? `<div class="nota-ia"><b>Para revisar (nota de la IA):</b> ${esc(c.nota_ia)}</div>` : ''}
      ${c.v === 2 ? `<div id="ed-v2">${editorV2(c, f.bib)}</div>` : `${secs}
      <div class="sec"><div class="campo"><label for="ps-firma">Firma</label><input id="ps-firma" value="${esc(c.firma || '')}"></div></div>`}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><button class="btn" id="ps-guardar">${pl?.estado === 'publicado' ? 'Guardar cambios' : 'Guardar borrador'}</button>
        ${pl?.estado === 'publicado' ? '' : '<button class="btn btn-principal" id="ps-enviar">Enviar a la familia</button>'}
        <button class="btn" id="ps-ver">Ver cómo lo verá la familia</button></div>
      ${pl?.estado === 'publicado' ? '' : '<p style="margin:10px 0 0;color:var(--tinta-suave);font-size:13px">Al enviarlo, la familia lo ve en su página y recibe un email con el enlace (en unos minutos).</p>'}</div></div>`;
}

// Evolución: gráfica del control de cada adulto y notas de inicio frente a final
function grafica(serie, campo, modo) {
  const pts = serie.filter((x) => x[campo] != null);
  if (!pts.length) return '<p style="margin:4px 0;color:var(--tinta-suave);font-size:13px">Sin datos todavía.</p>';
  const W = modo === 'mini' ? 320 : 640, H = modo === 'mini' ? 90 : 200, pad = 24;
  const x = (i) => pad + (pts.length === 1 ? (W - 2 * pad) / 2 : i * (W - 2 * pad) / (pts.length - 1));
  const y = (v) => H - pad - (v / 10) * (H - 2 * pad);
  const linea = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p[campo]).toFixed(1)}`).join(' ');
  const eti = (p) => (p.sesion === 1 && p.termometro == null ? 'Inicio' : 'S' + p.sesion);
  return `<svg class="grafica" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolución de 0 a 10">
    ${[0, 5, 10].map((v) => `<line x1="${pad}" x2="${W - pad}" y1="${y(v)}" y2="${y(v)}" stroke="#E6DDD0" stroke-width="1"/><text x="4" y="${y(v) + 4}" font-size="10" fill="#6E6862">${v}</text>`).join('')}
    <path d="${linea}" fill="none" stroke="#4F7559" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p[campo])}" r="4" fill="#4F7559"/><text x="${x(i)}" y="${y(p[campo]) - 9}" font-size="11" text-anchor="middle" fill="#3A3A3A" font-weight="600">${p[campo]}</text>${modo === 'mini' ? '' : `<text x="${x(i)}" y="${H - 6}" font-size="11" text-anchor="middle" fill="#6E6862">${eti(p)}</text>`}`).join('')}
  </svg>`;
}
function tabEvolucion(f) {
  if (!f.adultos.length) return '<div class="vacio">Aún no hay adultos dados de alta.</div>';
  return `<div style="max-width:900px">${f.adultos.map((a) => {
    const ns = f.notas.filter((n) => n.adulto_id === a.id);
    const ini = ns.find((n) => n.notas && Object.keys(n.notas).length);
    const fin = [...ns].reverse().find((n) => n !== ini && n.notas && Object.keys(n.notas).length);
    const control0 = ns[0]?.control, controlN = ns[ns.length - 1]?.control;
    const dif = control0 != null && controlN != null && ns.length > 1 ? controlN - control0 : null;
    const filas = ini ? Object.keys(NOTAS).filter((k) => k !== 'control' && ini.notas[k] != null).map((k) => `<tr><td>${NOTAS[k]}</td><td class="num">${ini.notas[k]}</td><td class="num">${fin ? (fin.notas[k] ?? '–') : '–'}</td></tr>`).join('') : '';
    return `<div class="bloque"><h2>${esc(a.nombre || a.email)}${a.rol ? ' · ' + esc(a.rol) : ''}${dif != null ? ` <span class="chip ${dif >= 3 ? 'ok' : dif < 0 ? 'alerta' : ''}">${dif > 0 ? '+' : ''}${dif} en control</span>` : ''}</h2>
      <p style="margin:0 0 6px;color:var(--tinta-suave);font-size:13px">Control sobre cómo reacciona en los momentos difíciles (0-10). Objetivo: +3 en 12 semanas.</p>
      ${grafica(ns, 'control')}
      ${ns.some((n) => n.termometro != null) ? `<p style="margin:14px 0 6px;color:var(--tinta-suave);font-size:13px">Cómo han ido los días (0-10), antes de cada sesión</p>${grafica(ns.filter((n) => n.termometro != null), 'termometro')}` : ''}
      ${filas ? `<p style="margin:14px 0 6px;color:var(--tinta-suave);font-size:13px">Notas del inicio${fin ? ' y del balance final' : ' (se vuelven a medir antes de la S6)'}</p><table class="notas-tabla"><tr><th></th><th>Inicio</th><th>Final</th></tr>${filas}</table>` : ''}</div>`;
  }).join('')}</div>`;
}

// Cuestionarios: cada uno con su adulto y fecha
function etiquetas(c, pareja) {
  const m = {};
  try {
    const def = c.tipo === 'inicial' ? P?.inicial : P?.previo?.(c.sesion, pareja);
    (def?.pantallas || []).forEach((p) => p.preguntas.forEach((q) => { if (q.id) m[q.id] = q.label; }));
  } catch (e) { /* sin preguntas: se usan los códigos */ }
  return m;
}
function valorResp(r, k) {
  let v = r[k];
  if (Array.isArray(v)) v = v.join(', ');
  if (r[k + '_otra']) v = (v ? v + ' · ' : '') + r[k + '_otra'];
  if (r[k + '_cuentame']) v = (v ? v + '\n' : '') + '«' + r[k + '_cuentame'] + '»';
  if (r[k + '_prefiero']) v = 'Prefiere hablarlo en la sesión';
  return v;
}
function tabCuestionarios(f) {
  const cs = f.cuests.filter((c) => c.completado_at || c.paso).sort((a, b) => (a.tipo === 'inicial' ? 0 : a.sesion) - (b.tipo === 'inicial' ? 0 : b.sesion));
  if (!cs.length) return '<div class="vacio">Aún no hay cuestionarios.</div>';
  return `<div style="max-width:860px">${cs.map((c) => {
    const a = f.adultos.find((x) => x.id === c.adulto_id) || {};
    const titulo = c.tipo === 'inicial' ? 'Cuestionario inicial' : c.tipo === 'balance' ? `Balance antes de S${c.sesion}` : `Previo a S${c.sesion}`;
    return `<details class="bloque"><summary><b>${titulo} · ${esc(a.nombre || a.email || 'Adulto')}</b> <span style="color:var(--tinta-suave)">${c.completado_at ? esc(fDia.format(new Date(c.completado_at))) : `a medias (paso ${c.paso})`}</span></summary>${respuestasHtml(f, c)}</details>`;
  }).join('')}</div>`;
}
function respuestasHtml(f, c) {
  const r = c.respuestas || {};
  const ini = f.cuests.find((x) => x.adulto_id === c.adulto_id && x.tipo === 'inicial');
  const pareja = !!(P?.enPareja && ini && P.enPareja(ini.respuestas || {}));
  const et = etiquetas(c, pareja);
  const claves = Object.keys(r).filter((k) => !/_(otra|cuentame|prefiero)$/.test(k));
  const orden = Object.keys(et);
  claves.sort((a, b) => (orden.indexOf(a) + 1 || 999) - (orden.indexOf(b) + 1 || 999));
  return `<dl class="resp">${claves.map((k) => `<dt>${esc(et[k] || NOTAS[k] || k)}</dt><dd>${esc(valorResp(r, k) ?? '')}</dd>`).join('')}</dl>`;
}

// Datos: contacto, venta y pagos, tareas, y acceso a la ficha completa del lead
function tabDatos(f) {
  const l = f.lead;
  const venta = f.ventas.map((v) => `<div style="margin-bottom:10px"><b>${euros(v.importe_total)}</b> · ${v.modalidad === 'fraccionado' ? `${v.num_plazos} plazos` : 'pago único'}<ul class="pendientes">${(v.pagos || []).sort((a, b) => a.numero - b.numero).map((p) => `<li><span>Plazo ${p.numero} · ${euros(p.importe)}</span><span class="chip ${p.cobrado_at ? 'ok' : new Date(p.vence) < Date.now() ? 'alerta' : ''}">${p.cobrado_at ? 'Cobrado' : 'Vence ' + esc(fCorta.format(new Date(p.vence)))}</span></li>`).join('')}</ul></div>`).join('');
  return `<div class="fam-grid"><div>
      <div class="bloque"><h2>Contacto</h2><dl class="dl"><dt>Nombre</dt><dd>${esc(l.nombre)}</dd><dt>Teléfono</dt><dd class="num">${esc(l.telefono || '—')}</dd><dt>Email</dt><dd>${esc(l.email || '—')}</dd><dt>Peque</dt><dd>${esc(l.hijo || '—')}</dd></dl></div>
      <div class="bloque"><h2>Venta y pagos</h2>${venta || '<p style="margin:0;color:var(--tinta-suave)">Sin venta registrada.</p>'}<p style="margin:8px 0 0;color:var(--tinta-suave);font-size:13px">Los cobros se marcan en la ficha completa.</p></div></div>
    <div><div class="bloque"><h2>Tareas pendientes</h2>${f.tareas.length ? `<ul class="pendientes">${f.tareas.map((t) => `<li><span><b>${esc(t.titulo)}</b><br><small class="num">${esc(fCorta.format(new Date(t.vence_at)))}</small></span></li>`).join('')}</ul>` : '<p style="margin:0;color:var(--tinta-suave)">Nada pendiente.</p>'}</div>
      <div class="bloque"><h2>Ficha completa</h2><p style="margin:0 0 10px;color:var(--tinta-suave)">Llamada de venta, auditoría, notas, historial y pagos.</p><a class="btn" href="#/lead/${l.id}">Abrir ficha del lead</a></div></div></div>`;
}

// Guion de la sesión: el apartado «Guion de la sesión» de la ficha previa, para tenerlo abierto en la llamada
function guionDe(t) {
  const ls = String(t || '').split('\n');
  const i = ls.findIndex((l) => /^#{1,2}\s.*guion/i.test(l.trim()));
  if (i < 0) return '';
  let j = ls.findIndex((l, k) => k > i && /^#{1,2}\s/.test(l.trim()));
  if (j < 0) j = ls.length;
  return ls.slice(i + 1, j).join('\n').trim();
}
function modoSesion(fi, familia) {
  const g = guionDe(fi.contenido);
  if (!g) return false;
  const inl = (x) => esc(x).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*]+)\*/g, '$1<i>$2</i>');
  const clave = `guion-${fi.lead_id || familia}-${fi.sesion}`;
  let n = 0, cuerpo = '';
  for (const raw of g.split('\n')) {
    const x = raw.trim(); let m;
    if (!x) continue;
    if ((m = x.match(/^#{3,}\s+(.*)/))) cuerpo += `<h2>${inl(m[1])}</h2>`;
    else if ((m = x.match(/^(?:[-*•]|\d+[.)])\s+(.*)/))) cuerpo += `<label class="it"><input type="checkbox" data-k="${n++}"><span>${inl(m[1])}</span></label>`;
    else cuerpo += `<p>${inl(x)}</p>`;
  }
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Guion S${fi.sesion} · ${esc(familia)}</title>
<style>body{font-family:'DM Sans',system-ui,sans-serif;background:#F3EDE4;color:#3A3A3A;margin:0;padding:20px 22px 60px;font-size:19px;line-height:1.45}
header{display:flex;justify-content:space-between;align-items:baseline;gap:10px;position:sticky;top:0;background:#F3EDE4;padding:6px 0 10px;border-bottom:1px solid rgba(58,58,58,.12)}
header b{font-size:22px}header small{color:#7a7a7a;font-size:14px}header button{border:0;background:none;color:#4f7a5c;font:inherit;font-size:14px;cursor:pointer}
h2{font-size:15px;text-transform:uppercase;letter-spacing:.06em;color:#4f7a5c;margin:26px 0 8px}
.it{display:grid;grid-template-columns:26px 1fr;gap:10px;align-items:start;padding:9px 10px;margin:0 -10px;border-radius:12px;cursor:pointer}
.it:hover{background:rgba(255,255,255,.6)}.it input{width:20px;height:20px;margin-top:4px;accent-color:#4f7a5c}
.it:has(input:checked) span{opacity:.45;text-decoration:line-through}p{margin:8px 0;color:#555}</style></head>
<body><header><div><b>S${fi.sesion} · ${esc(familia)}</b><br><small>Guion de la sesión · solo para ti</small></div><button id="borrar">Desmarcar todo</button></header>${cuerpo}
<script>(function(){var K=${JSON.stringify(clave)},st={};try{st=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
document.querySelectorAll('input[data-k]').forEach(function(c){c.checked=!!st[c.dataset.k];c.onchange=function(){st[c.dataset.k]=c.checked;try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}}});
document.getElementById('borrar').onclick=function(){st={};try{localStorage.removeItem(K)}catch(e){}document.querySelectorAll('input[data-k]').forEach(function(c){c.checked=false})};})();<\/script></body></html>`;
  const w = window.open('', `guion-${fi.sesion}`, 'width=520,height=860');
  if (!w) return null;
  w.document.open(); w.document.write(html); w.document.close(); w.focus();
  return true;
}

// Markdown sencillo para la ficha previa
function md(t) {
  const inl = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*]+)\*/g, '$1<i>$2</i>');
  const out = []; let lista = null, tabla = null;
  const cerrar = () => { if (lista) { out.push(`<${lista.t}>${lista.items.join('')}</${lista.t}>`); lista = null; } if (tabla) { out.push(`<table>${tabla.join('')}</table>`); tabla = null; } };
  for (const raw of String(t || '').split('\n')) {
    const s = raw.trim();
    if (/^\|.*\|$/.test(s)) { if (lista) cerrar(); if (/^\|[\s:|-]+\|$/.test(s)) continue; tabla ||= []; tabla.push('<tr>' + s.slice(1, -1).split('|').map((c) => `<td>${inl(c.trim())}</td>`).join('') + '</tr>'); continue; }
    if (tabla) cerrar();
    let m;
    if ((m = s.match(/^[-*•]\s+(.*)/))) { if (lista?.t !== 'ul') { cerrar(); lista = { t: 'ul', items: [] }; } lista.items.push(`<li>${inl(m[1])}</li>`); continue; }
    if ((m = s.match(/^\d+[.)]\s+(.*)/))) { if (lista?.t !== 'ol') { cerrar(); lista = { t: 'ol', items: [] }; } lista.items.push(`<li>${inl(m[1])}</li>`); continue; }
    cerrar();
    if (!s) continue;
    if ((m = s.match(/^#{1,2}\s+(.*)/))) out.push(`<h2>${inl(m[1])}</h2>`);
    else if ((m = s.match(/^#{3,}\s+(.*)/))) out.push(`<h3>${inl(m[1])}</h3>`);
    else if ((m = s.match(/^>\s?(.*)/))) out.push(`<blockquote>${inl(m[1])}</blockquote>`);
    else if (/^-{3,}$/.test(s)) out.push('<hr>');
    else out.push(`<p>${inl(s)}</p>`);
  }
  cerrar();
  return out.join('');
}

// ── Exportadas ──
export async function vista(sb, partes) {
  estilos();
  const [a, id, pestana, extra] = partes || [];
  if (a === 'familia' && id) return vistaFamilia(sb, id, pestana, extra);
  return vistaLista(sb);
}

export function enlazar(sb, ctx) {
  if (!D || D.tipo !== 'familia') return;
  const { f } = D;
  const n8n = async (ruta, cuerpo) => {
    const { data: s } = await sb.auth.getSession();
    const r = await fetch(N8N + ruta, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...cuerpo, t: s.session.access_token }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.ok === false) throw new Error(j.error || 'no enviado');
    return j;
  };
  $$('[data-copiar]').forEach((b) => (b.onclick = async () => {
    try { await navigator.clipboard.writeText(b.dataset.copiar); ctx.avisar('Enlace copiado'); } catch (e) { window.prompt('Copia el enlace:', b.dataset.copiar); }
  }));
  const env = $('#cf-env');
  if (env) env.onclick = async () => {
    env.disabled = true;
    try { await n8n('prog-acceso', { lead_id: f.lead.id }); ctx.avisar('Enlace enviado por email'); ctx.repintar(); }
    catch (e) { env.disabled = false; ctx.avisar('No se ha podido enviar. Copia el enlace y mándalo por WhatsApp.'); }
  };
  const mas1 = async () => {
    const total = (f.familia.sesiones_total || 6) + 1;
    ctx.ventana(`<h2>Añadir una sesión</h2><p>${esc(f.lead.nombre)} pasa a tener <b>${total} sesiones</b>. ${total === 7 ? 'La 7.ª es de seguimiento (mes 4): lleva el cuestionario corto y su plan se centra en mantener lo conseguido.' : 'La familia la verá en su página para reservarla.'}</p>
      <div class="pie-ventana"><button class="btn" data-cerrar>Cancelar</button><button class="btn btn-principal" id="m1-ok">Añadir</button></div>`, (el, cerrar) => {
      el.querySelector('#m1-ok').onclick = async () => {
        const { error } = await sb.from('prog_familias').update({ sesiones_total: total }).eq('lead_id', f.lead.id);
        if (error) return ctx.fallo(error);
        cerrar(); ctx.avisar(`Ahora tiene ${total} sesiones`); ctx.repintar();
      };
    });
  };
  $('#cf-mas1') && ($('#cf-mas1').onclick = mas1);
  // Reservar una sesión desde el panel (cuando la reserva Paloma y no la familia)
  const reservar = () => {
    const vivas = r.ss.filter((s) => s.estado !== 'cancelada' && s.estado !== 'no_asistio').length;
    const n = Math.min(vivas + 1, r.total);
    const cal = `https://cal.com/metodo-synesis/sesion-1-a-1?name=${encodeURIComponent(f.lead.nombre || '')}&email=${encodeURIComponent(f.lead.email || '')}`;
    const hoy = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    ctx.ventana(`<h2>Reservar la S${n} de ${esc(f.lead.nombre)}</h2>
      <div class="sec"><h3 style="font-size:15px;margin:0 0 4px">Opción 1 · Desde Cal.com (recomendada)</h3>
        <p style="margin:0 0 10px;color:var(--tinta-suave);font-size:14px">Se abre la agenda del programa con sus datos ya puestos. Cal.com crea el Meet, les manda la invitación y la sesión aparece aquí sola en un minuto.</p>
        <a class="btn btn-principal" href="${esc(cal)}" target="_blank" rel="noopener">Abrir la agenda del programa</a></div>
      <div class="sec" style="margin-top:18px"><h3 style="font-size:15px;margin:0 0 4px">Opción 2 · Ya la habéis acordado por otro lado</h3>
        <p style="margin:0 0 10px;color:var(--tinta-suave);font-size:14px">Solo la apunta aquí, para que cuente, salga en su página y se enganchen la ficha y la grabación. No manda invitación.</p>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">
          <div class="campo"><label for="rs-dia">Día</label><input id="rs-dia" type="date" value="${hoy}"></div>
          <div class="campo"><label for="rs-hora">Hora</label><input id="rs-hora" type="time" step="300"></div>
          <div class="campo"><label for="rs-dur">Duración</label><select id="rs-dur"><option value="45">45 min</option><option value="60" selected>60 min</option><option value="75">75 min</option><option value="90">90 min</option></select></div></div>
        <div class="campo"><label for="rs-url">Enlace de la videollamada (opcional)</label><input id="rs-url" type="url" placeholder="https://meet.google.com/…"></div></div>
      <div class="pie-ventana"><button class="btn" data-cerrar>Cancelar</button><button class="btn btn-principal" id="rs-ok">Apuntar la sesión</button></div>`, (el, cerrar) => {
      el.querySelector('#rs-ok').onclick = async () => {
        const dia = el.querySelector('#rs-dia').value, hora = el.querySelector('#rs-hora').value;
        if (!dia || !hora) return ctx.avisar('Pon el día y la hora');
        const ini = new Date(`${dia}T${hora}`);
        const fin = new Date(ini.getTime() + Number(el.querySelector('#rs-dur').value) * 6e4);
        const url = el.querySelector('#rs-url').value.trim() || null;
        const { error } = await sb.from('sesiones').insert({ lead_id: f.lead.id, tipo: 'incluida', estado: 'reservada', inicio: ini.toISOString(), fin: fin.toISOString(), url_reunion: url });
        if (error) return ctx.fallo(error);
        cerrar(); ctx.avisar(`S${n} apuntada: ${fDiaHora.format(ini)}`); ctx.repintar();
      };
    });
  };
  $('#cf-reservar') && ($('#cf-reservar').onclick = reservar);
  $('#cf-mas1b') && ($('#cf-mas1b').onclick = mas1);
  $$('[data-ficha]').forEach((b) => (b.onclick = () => {
    const fi = f.fichas.find((x) => x.sesion === Number(b.dataset.ficha));
    if (!fi) return;
    ctx.ventana(`<h2>Ficha previa · S${fi.sesion}</h2><p style="color:var(--tinta-suave);margin-top:-6px">Solo para ti. Generada ${esc(hace(fi.generada_at))}.</p><div class="md">${md(fi.contenido)}</div><div class="pie-ventana">${guionDe(fi.contenido) ? `<button class="btn btn-principal" data-guion="${fi.sesion}">Modo sesión</button>` : ''}<button class="btn" data-cerrar>Cerrar</button></div>`, (el) => {
      const bg = el.querySelector('[data-guion]');
      if (bg) bg.onclick = () => { if (modoSesion(fi, f.lead.nombre) === null) ctx.avisar('Permite las ventanas emergentes para abrir el guion'); };
    });
  }));
  $$('[data-guion]').forEach((b) => (b.onclick = () => {
    const fi = f.fichas.find((x) => x.sesion === Number(b.dataset.guion));
    if (fi && modoSesion(fi, f.lead.nombre) === null) ctx.avisar('Permite las ventanas emergentes para abrir el guion');
  }));
  $$('[data-grab]').forEach((b) => (b.onclick = () => {
    const g = f.grabs.find((x) => x.fireflies_id === b.dataset.grab);
    if (!g) return;
    const pts = String(g.puntos || '').split('\n').map((x) => x.replace(/^[\s*•\-–]+/, '').trim()).filter(Boolean);
    const fr = Array.isArray(g.transcripcion) ? g.transcripcion : [];
    ctx.ventana(`<h2>Grabación · ${esc(fDiaHora.format(new Date(g.fecha)))}</h2><div class="md">
      ${g.resumen || g.resumen_corto ? `<p>${esc(g.resumen || g.resumen_corto)}</p>` : '<p>Fireflies aún no ha generado el resumen.</p>'}
      ${pts.length ? `<h3>Puntos</h3><ul>${pts.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${fr.length ? `<details><summary>Transcripción (${fr.length} intervenciones)</summary>${fr.map((x) => `<p><b>${esc(x.q || x.s || '—')}</b> ${esc(x.t)}</p>`).join('')}</details>` : ''}</div>
      <div class="pie-ventana">${g.url ? `<a class="btn" href="${esc(g.url)}" target="_blank" rel="noopener">Escuchar en Fireflies</a>` : ''}<button class="btn" data-cerrar>Cerrar</button></div>`);
  }));
  $$('[data-ses]').forEach((b) => (b.onclick = async () => {
    b.disabled = true;
    const { error } = await sb.from('sesiones').update({ estado: b.dataset.sesEstado }).eq('id', b.dataset.ses);
    if (error) { b.disabled = false; return ctx.fallo(error); }
    ctx.avisar(b.dataset.sesEstado === 'hecha' ? 'Sesión hecha' : 'Marcada: no vino'); ctx.repintar();
  }));
  const sm = $('#cf-ses-mano');
  if (sm) sm.onclick = () => ctx.ventana(`<h2>Añadir sesión</h2><p>Para sesiones acordadas fuera de Cal.com.</p>
      <div class="fila-campos"><div class="campo"><label for="ss-fe">Día</label><input id="ss-fe" type="date" value="${new Date().toISOString().slice(0, 10)}"></div><div class="campo"><label for="ss-ho">Hora</label><input id="ss-ho" type="time" value="17:00"></div></div>
      <div class="campo"><label for="ss-url">Enlace de la videollamada (opcional)</label><input id="ss-url" type="url" placeholder="https://…"></div>
      <div class="pie-ventana"><button class="btn" data-cerrar>Cancelar</button><button class="btn btn-principal" id="ss-ok">Añadir sesión</button></div>`, (el, cerrar) => {
    el.querySelector('#ss-ok').onclick = async () => {
      const inicio = new Date(`${el.querySelector('#ss-fe').value}T${el.querySelector('#ss-ho').value || '17:00'}:00`);
      if (isNaN(inicio)) return ctx.avisar('Revisa el día y la hora');
      const { error } = await sb.from('sesiones').insert({ lead_id: f.lead.id, tipo: 'incluida', inicio: inicio.toISOString(), fin: new Date(inicio.getTime() + 3600e3).toISOString(), url_reunion: el.querySelector('#ss-url').value.trim() || null });
      if (error) return ctx.fallo(error);
      cerrar(); ctx.avisar('Sesión añadida'); ctx.repintar();
    };
  });
  // Editor del plan
  if (D.pestana === 'plan' && D.plan) {
    const { n, pl, c } = D.plan;
    const leerV2 = () => {
      $$('[data-v2]').forEach((el) => { c[el.dataset.v2] = el.value.trim(); });
      $$('[data-l]').forEach((el) => { const it = c[el.dataset.l][+el.dataset.i]; if (it) it[el.dataset.k] = el.type === 'checkbox' ? el.checked : el.value.trim(); });
      c.metas = (c.metas || []).filter((m) => m.titulo); c.pasos = (c.pasos || []).filter((p) => p.accion); c.frases = (c.frases || []).filter((p) => p.frase); c.para_ver = (c.para_ver || []).filter((p) => p.id);
      return c;
    };
    const NUEVO = { metas: { titulo: '', estado: 'siguiente', nota: '' }, pasos: { accion: '', cuando: '', donde: '', porque: '' }, frases: { frase: '', para: 'peque', nota: '' }, para_ver: { id: '', porque: '', primero: false } };
    const atarV2 = () => {
      $$('[data-anadir]').forEach((b) => (b.onclick = () => { $$('[data-v2]').forEach((el) => { c[el.dataset.v2] = el.value; }); $$('[data-l]').forEach((el) => { const it = c[el.dataset.l][+el.dataset.i]; if (it) it[el.dataset.k] = el.type === 'checkbox' ? el.checked : el.value; }); (c[b.dataset.anadir] ||= []).push({ ...NUEVO[b.dataset.anadir] }); $('#ed-v2').innerHTML = editorV2(c, f.bib); atarV2(); }));
      $$('[data-quitar]').forEach((b) => (b.onclick = () => { $$('[data-v2]').forEach((el) => { c[el.dataset.v2] = el.value; }); $$('[data-l]').forEach((el) => { const it = c[el.dataset.l][+el.dataset.i]; if (it) it[el.dataset.k] = el.type === 'checkbox' ? el.checked : el.value; }); c[b.dataset.quitar].splice(+b.dataset.i, 1); $('#ed-v2').innerHTML = editorV2(c, f.bib); atarV2(); }));
    };
    if (c.v === 2) atarV2();
    const leer = () => {
      if (c.v === 2) return leerV2();
      $$('[data-sec]').forEach((t) => { const s = c.secciones[t.dataset.sec]; const v = t.value; if (s.tipo === 'texto') { s.texto = v.trim(); s.items = []; } else { s.items = v.split('\n').map((x) => x.trim()).filter(Boolean); s.texto = ''; } });
      $$('[data-tit]').forEach((t) => { c.secciones[t.dataset.tit].titulo = t.value.trim(); });
      c.firma = $('#ps-firma').value.trim();
      return c;
    };
    const guardar = async (enviar) => {
      const fila = { lead_id: f.lead.id, sesion: n, contenido: leer() };
      if (enviar) { fila.estado = 'publicado'; fila.publicado_at = new Date().toISOString(); fila.aviso_familia_at = null; }
      else if (!pl) fila.estado = 'borrador';
      const q = pl ? sb.from('prog_planes').update(fila).eq('id', pl.id) : sb.from('prog_planes').insert(fila);
      const { error } = await q;
      if (error) throw error;
    };
    const bv = $('#ps-ver');
    if (bv) bv.onclick = () => {
      const x = leer();
      if (x.v === 2) {
        const bibN = (id) => (f.bib || []).find((b) => b.id === id) || {};
        const h = `<p style="font-size:18px;font-weight:600">${esc(x.foco)}</p>
          ${(x.pasos || []).map((p, i) => `<h3>Paso ${i + 1}: ${esc(p.accion)}</h3><p>⏰ ${esc(p.cuando)} · 📍 ${esc(p.donde)}</p><p>${esc(p.porque)}</p>`).join('')}
          ${(x.frases || []).length ? `<h3>Frases</h3><ul>${x.frases.map((p) => `<li>«${esc(p.frase)}» <i>(${p.para === 'ti' ? 'para ti' : 'para su peque'}${p.nota ? ' · ' + esc(p.nota) : ''})</i></li>`).join('')}</ul>` : ''}
          ${x.lo_que_vimos ? `<h3>${x.tipo === 'cierre' ? 'Lo que has conseguido' : 'Lo que vimos'}</h3>${x.lo_que_vimos.split(/\n+/).map((p) => `<p>${esc(p)}</p>`).join('')}` : ''}
          ${(x.metas || []).length ? `<h3>Tu camino</h3><p>${esc(x.objetivo)}</p><ol>${x.metas.map((m) => `<li>${esc(m.titulo)} · ${m.estado === 'activa' ? 'en ello' : m.estado === 'hecha' ? 'conseguida' : 'siguiente'}</li>`).join('')}</ol>` : ''}
          ${(x.para_ver || []).length ? `<h3>Para ver</h3><ul>${x.para_ver.map((p) => `<li><a href="${esc(bibN(p.id).url || '#')}" target="_blank" rel="noopener">${esc(bibN(p.id).titulo || p.id)}</a>${p.primero ? ' (primero)' : ''}: ${esc(p.porque)}</li>`).join('')}</ul>` : ''}
          ${x.observar ? `<h3>Esta semana, observa</h3><p>${esc(x.observar)}</p>` : ''}${x.bien ? `<h3>Algo que ya haces bien</h3><p>${esc(x.bien)}</p>` : ''}<p><i>${esc(x.firma)}</i></p>`;
        return ctx.ventana(`<h2>Tu plan · sesión ${n}</h2><p style="color:var(--tinta-suave);margin-top:-6px">Contenido, no diseño: la familia lo ve con el diseño de su página.</p><div class="md vista-plan">${h}</div><div class="pie-ventana"><button class="btn" data-cerrar>Cerrar</button></div>`);
      }
      const sec = (s) => {
        const items = (s.items || []).filter(Boolean);
        if (!s.texto && !items.length) return '';
        let h = `<h3>${esc(s.titulo)}</h3>`;
        if (s.texto) h += String(s.texto).split(/\n+/).map((p) => `<p>${esc(p)}</p>`).join('');
        if (items.length) h += `<${s.tipo === 'pasos' ? 'ol' : 'ul'}>${items.map((t) => { const m = String(t).match(/^(.*?)\s*\|\s*(https?:\/\/\S+)\s*$/); return `<li>${m ? `<a href="${esc(m[2])}" target="_blank" rel="noopener">${esc(m[1])}</a>` : esc(s.tipo === 'frases' ? '«' + String(t).replace(/^[«"]|[»"]$/g, '') + '»' : t)}</li>`; }).join('')}</${s.tipo === 'pasos' ? 'ol' : 'ul'}>`;
        return h;
      };
      ctx.ventana(`<h2>Tu plan · sesión ${n}</h2><div class="md vista-plan">${x.secciones.map(sec).join('')}${x.firma ? `<p><i>${esc(x.firma)}</i></p>` : ''}</div><div class="pie-ventana"><button class="btn" data-cerrar>Cerrar</button></div>`);
    };
    const bg = $('#ps-guardar');
    if (bg) bg.onclick = async () => { bg.disabled = true; try { await guardar(false); ctx.avisar('Guardado'); ctx.repintar(); } catch (e) { bg.disabled = false; ctx.fallo(e); } };
    const be = $('#ps-enviar');
    if (be) be.onclick = () => ctx.ventana(`<h2>Enviar el plan de S${n}</h2><p>La familia lo verá en su página y recibirá un email con el enlace en unos minutos.</p>
        <div class="pie-ventana"><button class="btn" data-cerrar>Cancelar</button><button class="btn btn-principal" id="pe-ok">Enviar</button></div>`, (el, cerrar) => {
      el.querySelector('#pe-ok').onclick = async () => {
        try { await guardar(true); cerrar(); ctx.avisar('Plan enviado a la familia'); location.hash = `#/clientes/familia/${f.lead.id}/resumen`; } catch (e) { ctx.fallo(e); }
      };
    });
  }
}

/* Método Synesis · cuestionarios del programa (mi.metodosynesis.com)
   Fuente: fichas aprobadas por Paloma en Notion (cuestionario inicial 19/11/2026, previo y balance 21/11/2026)
   + pregunta de control 0-10 (OK de Paloma, 18/12/2026).
   Tipos: corta, larga, unica, multiple, deslizador. "otra" abre un campo de texto. "si" = condición. */
(function () {
  'use strict';
  function enPareja(r) { return r.situacion === 'Criamos en pareja' || r.situacion === 'Tengo pareja, pero la crianza la llevo sobre todo yo'; }
  function separados(r) { return r.situacion === 'Estamos separados y criamos en dos casas'; }
  function sinPareja(r) { return r.situacion === 'Crío sin pareja'; }
  var CONTROL = { id: 'control', tipo: 'deslizador', ob: true, label: 'En los momentos difíciles con tu peque, ¿cuánto control sientes sobre cómo reaccionas tú?', extremos: ['Exploto, no me reconozco', 'Reacciono como quiero'] };
  var NOTAS = [
    { id: 'n1', tipo: 'deslizador', ob: true, label: '¿Cómo es el día a día en casa con tu peque?', extremos: ['Mucha tensión, todo cuesta', 'Tranquilo, hay buen ambiente'], corto: 'Día a día' },
    { id: 'n2', tipo: 'deslizador', ob: true, label: '¿Cómo de capaz te sientes de manejar las situaciones difíciles?', extremos: ['Me siento sin recursos', 'Sé qué hacer y lo hago'], corto: 'Capacidad' },
    { id: 'n3', tipo: 'deslizador', ob: true, label: 'Cuando hay un momento difícil, ¿cuántas veces consigues mantener la calma?', extremos: ['Casi nunca', 'Casi siempre'], corto: 'Calma' },
    { id: 'n4', tipo: 'deslizador', ob: true, label: '¿Cómo de conectado/a te sientes con tu peque?', extremos: ['Muy distante', 'Muy unidos'], corto: 'Conexión' },
    { id: 'n5', tipo: 'deslizador', ob: true, label: '¿Con cuánta energía llegas a final del día?', extremos: ['Sin nada de energía', 'Con energía de sobra'], corto: 'Energía' },
    { id: 'n6', tipo: 'deslizador', ob: true, label: '¿Tienes el tiempo para ti que necesitas?', extremos: ['Nada de tiempo', 'Todo el que necesito'], corto: 'Tiempo para ti' },
    { id: 'n7', tipo: 'deslizador', ob: true, label: '¿Cómo de acuerdo estáis en cómo educar?', extremos: ['Nada de acuerdo', 'Totalmente de acuerdo'], corto: 'Acuerdo en pareja', pareja: true }
  ];
  var SIENTE = ['Enfado', 'Impotencia', 'Agobio', 'Cansancio', 'Tristeza', 'Culpa', 'Miedo', 'Vergüenza', 'Calma', 'Seguridad', 'Confianza', 'Paciencia'];
  var HACE = ['Alzo la voz o grito', 'Amenazo o castigo', 'Cedo para que pare', 'Me voy o lo ignoro', 'Le explico mucho', 'Aguanto pero acabo explotando', 'Me paro y respiro antes de actuar', 'Me acerco y le acompaño', 'Pongo el límite con calma'];
  var DESPUES = ['Con culpa', 'Sin energía', 'Con el enfado todavía', 'Con alivio', 'En paz', 'Con la sensación de haberlo hecho bien'];
  var MALESTAR = ['Se me pasa enseguida', 'Me dura unas horas', 'Me condiciona el resto del día', 'Me dura días y me cuesta conectar con mi peque'];
  var ESCENA_AYUDA = 'Qué pasó justo antes · qué hizo tu peque · qué hiciste tú · cómo acabó.';

  var INICIAL = {
    tipo: 'inicial',
    titulo: 'Tu cuestionario inicial',
    inicio: ['Antes de nuestra primera sesión, quiero conocerte.', 'Te llevará unos 15 minutos. Busca un rato tranquilo, solo para ti.', 'No hay respuestas buenas ni malas. Lo que escribas solo lo leo yo.', 'Cuanto más me cuentes, más a tu medida podré preparar nuestra primera sesión. No hace falta escribir bonito: cuéntamelo como me lo contarías hablando.', 'Las preguntas opcionales puedes dejarlas en blanco o hablarlas conmigo en la sesión.', 'Si tu pareja también participa, le llegará su propio cuestionario.'],
    firma: '— Paloma',
    duracion: '15 min',
    pantallas: [
      { titulo: 'Vuestra familia', preguntas: [
        { id: 'rol', tipo: 'unica', ob: true, label: '¿Quién eres en la familia?', opciones: ['Madre', 'Padre', 'Otra figura de crianza'], valores: ['madre', 'padre', 'otra'] },
        { id: 'nombre', tipo: 'corta', ob: true, label: '¿Cómo te llamas?' },
        { id: 'peque', tipo: 'corta', ob: true, label: '¿Cómo se llama tu peque y cuántos años tiene?', ayuda: 'Si tienes más de un peque, escribe todos.' },
        { id: 'vive', tipo: 'multiple', ob: true, label: '¿Quién más vive en casa?', opciones: ['Tu pareja', 'Hermanos o hermanas de tu peque', 'Abuelos', 'Otras personas', 'Nadie más, solo mi peque y yo'] },
        { id: 'situacion', tipo: 'unica', ob: true, label: '¿Cuál es vuestra situación familiar?', opciones: ['Criamos en pareja', 'Tengo pareja, pero la crianza la llevo sobre todo yo', 'Estamos separados y criamos en dos casas', 'Crío sin pareja'], otra: true },
        { id: 'pareja_participa', tipo: 'unica', ob: true, label: '¿Tu pareja va a participar en el programa?', opciones: ['Sí, también vendrá a las sesiones', 'No vendrá, pero le contaré lo que trabajemos', 'No quiere o no puede implicarse'], si: enPareja },
        { id: 'escuela', tipo: 'unica', ob: true, label: '¿Va a la escuela infantil o al cole?', opciones: ['Sí', 'No'] },
        { id: 'extraescolares', tipo: 'unica', ob: true, label: '¿Cuántos días a la semana tiene actividades extraescolares?', opciones: ['Ninguno', '1', '2', '3 o más'] },
        { id: 'mas_tiempo', tipo: 'unica', ob: true, label: 'En el día a día, ¿quién pasa más tiempo con tu peque?', opciones: ['Yo', 'Mi pareja', 'Los dos por igual', 'Abuelos u otra persona'] }
      ] },
      { titulo: 'Qué os trae', preguntas: [
        { id: 'situaciones', tipo: 'multiple', ob: true, label: '¿Qué situaciones con tu peque te están costando ahora mismo?', opciones: ['Rabietas', 'No hace caso', 'Poner límites', 'Pega o muerde', 'El sueño', 'Las comidas', 'Las pantallas', 'Celos', 'Miedos', 'Le cuesta separarse de ti'], otra: true },
        { id: 'preocupa', tipo: 'corta', ob: true, label: 'De las que has marcado, ¿cuál te preocupa más?' },
        { id: 'desde', tipo: 'unica', ob: true, label: '¿Desde cuándo pasa?', opciones: ['Menos de 1 mes', '1-6 meses', '6-12 meses', 'Más de un año'] },
        { id: 'frecuencia', tipo: 'unica', ob: true, label: '¿Cada cuánto pasa?', opciones: ['Varias veces al día', 'A diario', 'Varias veces por semana', 'Menos'] },
        { id: 'momentos', tipo: 'multiple', ob: true, label: '¿En qué momentos suele pasar?', opciones: ['Por la mañana antes de salir', 'Al recogerle', 'Las comidas', 'El baño', 'La hora de dormir', 'El parque', 'Las tiendas', 'Con otros niños', 'Con la familia', 'Con pantallas'], otra: true },
        { id: 'ultima_vez', tipo: 'larga', ob: true, label: 'Cuéntame la última vez que pasó.', ayuda: ESCENA_AYUDA },
        { id: 'probado', tipo: 'larga', ob: true, label: '¿Qué has probado ya? ¿Qué ha funcionado y qué no?', ayuda: 'Por ejemplo: hablarle con calma, quitarle algo, ignorarlo, un cuento…' },
        { id: 'por_que_ahora', tipo: 'larga', ob: false, label: '¿Qué te ha hecho buscar ayuda justo ahora?', ayuda: 'Por ejemplo: algo que pasó, que estás al límite, que lo ves crecer y quieres hacerlo distinto…' }
      ] },
      { titulo: 'Cómo reaccionas tú', entrada: 'Aquí no hay respuestas buenas ni malas. Cuanto más sincera o sincero seas, mejor podré acompañarte.', preguntas: [
        { id: 'siente', tipo: 'multiple', ob: true, label: 'Cuando pasa, ¿qué sientes?', opciones: SIENTE, otra: true },
        { id: 'cuerpo', tipo: 'multiple', ob: true, label: '¿Dónde lo notas en el cuerpo?', opciones: ['Mandíbula apretada', 'Nudo en el estómago', 'Calor', 'Tensión en hombros o cuello', 'Ganas de gritar', 'Ganas de irme', 'Respiro y me aflojo', 'No lo noto'], otra: true },
        { id: 'hace', tipo: 'multiple', ob: true, label: '¿Qué sueles hacer en ese momento?', opciones: HACE, otra: true },
        { id: 'frase', tipo: 'corta', ob: true, label: 'En ese momento, ¿qué frase te viene a la cabeza?', ayuda: 'Por ejemplo: «¿por qué me hace esto?», «no sé hacerlo», «otra vez no»…' },
        { id: 'despues', tipo: 'multiple', ob: true, label: 'Cuando ya ha pasado, ¿cómo te quedas?', opciones: DESPUES, otra: true },
        { id: 'malestar', tipo: 'unica', ob: true, label: 'Después de un momento difícil, ¿cuánto te dura el malestar?', opciones: MALESTAR },
        { id: 'repara', tipo: 'unica', ob: true, label: 'Cuando ya ha pasado, ¿haces algo con tu peque?', opciones: ['Le doy un abrazo', 'Lo hablamos', 'Le pido perdón', 'Pasamos página sin más'], otra: true },
        { id: 'distinto', tipo: 'larga', ob: true, label: 'Si pudieras verte desde fuera, ¿qué te gustaría hacer distinto?' }
      ] },
      { titulo: 'Tú como adulto', entrada: 'Para acompañar a tu peque, primero necesito conocerte a ti.', preguntas: [
        { id: 'trabajo', tipo: 'unica', ob: true, label: '¿Cómo es tu trabajo ahora mismo?', opciones: ['Jornada completa', 'Media jornada', 'Por turnos', 'Desde casa', 'Ahora no trabajo fuera'], otra: true },
        { id: 'apoyo', tipo: 'multiple', ob: true, label: '¿Con quién cuentas cuando necesitas ayuda o desahogarte?', opciones: ['Mi pareja', 'Mi familia', 'Amistades', 'Otras familias', 'Nadie'], otra: true },
        { id: 'pesa', tipo: 'larga', ob: false, label: '¿Hay algo más en tu vida que te esté pesando ahora?', ayuda: 'Por ejemplo: el trabajo, una mudanza, una pérdida…' },
        { id: 'infancia_no', tipo: 'larga', ob: false, prefiero: true, label: 'Piensa en cuando eras pequeño o pequeña. ¿Hay algo de cómo te trataban que no quieres repetir con tu peque?', ayuda: 'Por ejemplo: cómo reaccionaban cuando llorabas o te enfadabas, si te sentías escuchado o escuchada…' },
        { id: 'infancia_si', tipo: 'larga', ob: false, prefiero: true, label: '¿Y algo que sí te gustaría repetir?' },
        { id: 'recuerdo', tipo: 'larga', ob: true, label: 'Cuando tu peque sea mayor, ¿cómo te gustaría que recordara su infancia contigo?' }
      ] },
      { titulo: 'Tu peque', preguntas: [
        { id: 'como_es', tipo: 'larga', ob: true, label: 'Cuéntame brevemente cómo es tu peque.', ayuda: 'Si no sabes por dónde empezar, prueba con tres palabras y luego cuéntame un poco más.' },
        { id: 'gusta', tipo: 'larga', ob: true, label: '¿Qué es lo que más te gusta de tu peque?' },
        { id: 'caracter', tipo: 'multiple', ob: true, label: '¿Cómo es su carácter?', opciones: ['Con mucha energía', 'Tranquilo/a', 'Sensible', 'Intenso/a', 'Tímido/a', 'Sociable', 'Le cuestan los cambios'], otra: true },
        { id: 'duerme', tipo: 'unica', ob: true, label: '¿Cómo duerme?', opciones: ['Duerme bien', 'Le cuesta dormirse', 'Se despierta por la noche', 'Duerme poco'], otra: true },
        { id: 'rutinas', tipo: 'unica', ob: true, label: '¿Tiene rutinas estables (comidas, baño, hora de dormir)?', opciones: ['Casi siempre', 'A veces', 'Casi nunca'] },
        { id: 'pantallas', tipo: 'unica', ob: true, label: '¿Cuánto tiempo al día pasa con pantallas?', opciones: ['Nada', 'Menos de 30 min', 'Entre 30 min y 1 h', '1-2 h', 'Más de 2 h'] },
        { id: 'cambios', tipo: 'multiple', ob: true, label: 'En el último año, ¿ha habido algún cambio importante en su vida?', opciones: ['Nacimiento de un hermano o hermana', 'Mudanza', 'Cambio de escuela', 'Separación de sus padres', 'Pérdida de alguien cercano', 'Cambios de trabajo de algún adulto de casa', 'Ninguno'], otra: true },
        { id: 'cole_compara', tipo: 'unica', ob: true, label: 'En la escuela o el cole, ¿cómo se comporta comparado con casa?', opciones: ['Igual que en casa', 'Mejor que en casa', 'Peor que en casa', 'No lo sé'], si: function (r) { return r.escuela === 'Sí'; } }
      ] },
      { titulo: 'Pareja y entorno', entrada: 'Lo que respondas aquí solo lo leerá Paloma. No se comparte con nadie, tampoco con tu pareja.', preguntas: [
        { id: 'a1', tipo: 'unica', ob: true, label: '¿A quién le hace más caso tu peque?', opciones: ['A los dos por igual', 'Más a mí', 'Más a mi pareja', 'A ninguno de los dos'], si: enPareja },
        { id: 'a2', tipo: 'unica', ob: true, label: '¿Te sientes visto/a y apoyado/a por tu pareja en la crianza?', opciones: ['Casi siempre', 'A veces', 'Casi nunca'], si: enPareja },
        { id: 'a3', tipo: 'unica', ob: true, label: '¿Cómo te sientes de conectado/a con tu pareja en esta etapa?', opciones: ['Muy conectados', 'Bien', 'Algo distanciados', 'Muy distanciados'], si: enPareja },
        { id: 'a4', tipo: 'unica', ob: true, label: 'Cuando no estáis de acuerdo y tu peque está delante, ¿qué suele pasar?', opciones: ['Lo hablamos después a solas', 'Uno de los dos cede', 'Discutimos delante', 'No solemos tener desacuerdos'], otra: true, si: enPareja },
        { id: 'a5', tipo: 'unica', ob: true, label: '¿Cómo os repartís la crianza en el día a día?', opciones: ['Bastante equilibrado', 'Lo llevo más yo', 'Lo lleva más mi pareja'], si: enPareja },
        { id: 'b1', tipo: 'unica', ob: true, label: '¿Cómo es la comunicación con el padre o la madre de tu peque?', opciones: ['Buena', 'Correcta', 'Difícil', 'Casi no hay'], si: separados },
        { id: 'b2', tipo: 'unica', ob: true, label: '¿Las normas son parecidas en las dos casas?', opciones: ['Muy parecidas', 'En lo básico sí', 'Bastante distintas', 'No lo sé'], si: separados },
        { id: 'b3', tipo: 'unica', ob: true, label: '¿Cómo vive tu peque los cambios de casa?', opciones: ['Con normalidad', 'Le cuesta al principio', 'Le cuesta mucho'], otra: true, si: separados },
        { id: 'c1', tipo: 'unica', ob: true, label: '¿Te sientes acompañado/a en la crianza?', opciones: ['Casi siempre', 'A veces', 'Casi nunca'], si: sinPareja },
        { id: 'c2', tipo: 'larga', ob: false, label: '¿Qué es lo que más te pesa de criar sin pareja?', ayuda: 'Por ejemplo: no tener relevo, decidirlo todo sola o solo, el cansancio…', si: sinPareja },
        { id: 'd1', tipo: 'unica', ob: true, label: '¿La familia cercana (abuelos, tíos…) opina o interviene en cómo educas?', opciones: ['No', 'A veces, y me ayuda', 'A veces, y me genera tensión', 'Mucho, y me genera tensión'] },
        { id: 'd2', tipo: 'unica', ob: true, label: '¿Te sientes juzgado/a por cómo crías a tu peque?', opciones: ['Nunca', 'A veces', 'A menudo'] }
      ] },
      { titulo: 'Tu punto de partida', entrada: 'Piensa en las últimas dos semanas y marca un número del 0 al 10. No hay respuesta correcta: es solo tu punto de partida.', preguntas: [CONTROL].concat(NOTAS.map(function (n) { return n.pareja ? Object.assign({}, n, { si: enPareja }) : n; })) },
      { titulo: 'Tu objetivo', preguntas: [
        { id: 'objetivo', tipo: 'larga', ob: true, label: 'Dentro de 3 meses, cuando terminemos, ¿qué te gustaría que hubiera cambiado?', ayuda: 'Por ejemplo: gritar menos, que las mañanas sean más tranquilas, entenderle mejor…' },
        { id: 'dia_ideal', tipo: 'larga', ob: true, label: '¿Cómo sería para ti un día ideal en casa con tu peque?', ayuda: 'Cuéntalo como si me lo describieras: cómo empieza la mañana, cómo es la tarde, cómo os vais a dormir…' },
        { id: 'senal', tipo: 'corta', ob: true, label: '¿Qué cosa pequeña te haría pensar «esto está funcionando»?', ayuda: 'Por ejemplo: un día sin gritos, una rabieta que dura menos…' },
        { id: 'dificultad', tipo: 'multiple', ob: true, label: '¿Qué crees que te puede poner difícil seguir el programa?', opciones: ['Falta de tiempo', 'El cansancio', 'Ser constante', 'Que mi pareja no se implique', 'La familia', 'No saber si lo hago bien'], otra: true },
        { id: 'tiempo_semana', tipo: 'unica', ob: true, label: 'Fuera de las sesiones, ¿cuánto tiempo a la semana puedes dedicar a esto?', ayuda: 'Ver vídeos, usar los recursos, practicar en casa.', opciones: ['Menos de 30 min', '30 min-1 h', '1-2 h', 'Más de 2 h'] }
      ] }
    ],
    cierre: ['¡Gracias! Ya lo tengo. 🌱', 'Rellenarlo ya es un primer paso. Lo voy a leer con calma antes de vernos.']
  };

  // Previo a cada sesión (S2, S3, S5) y balance (S4, S6)
  function notasPrevio(pareja) { return [CONTROL].concat(NOTAS.filter(function (n) { return !n.pareja || pareja; })); }
  function previo(sesion, pareja) {
    var corto = [
      { titulo: 'Estos días', preguntas: [
        { id: 'termometro', tipo: 'deslizador', ob: true, label: 'Del 0 al 10, ¿cómo han ido estos días?', extremos: ['Muy difíciles', 'Muy bien'] },
        { id: 'pasos', tipo: 'unica', ob: true, label: '¿Qué tal te ha ido con los pasos que propusimos en la última sesión?', ayuda: 'Los tienes en tu plan, en tu página.', opciones: ['Los he podido hacer', 'Los he hecho a medias', 'Todavía no he podido'] },
        { id: 'al_intentarlo', tipo: 'multiple', ob: true, label: '¿Qué ha pasado al intentarlo?', opciones: ['Ha funcionado mejor de lo que esperaba', 'Ha funcionado algunas veces', 'Me ha costado acordarme en el momento', 'Lo he intentado pero no ha funcionado', 'No he tenido ocasión', 'No he tenido tiempo o energía'], otra: true, cuentame: 'Si quieres, cuéntame cómo fue.' },
        { id: 'bien', tipo: 'multiple', ob: true, label: '¿Qué ha salido bien estos días, aunque sea algo pequeño?', opciones: ['He mantenido la calma alguna vez', 'He puesto un límite sin gritar', 'Hemos tenido un buen rato juntos', 'Mi peque se ha calmado antes', 'He reparado después de un mal momento', 'He tenido un rato para mí', 'Esta semana no lo veo'], otra: true, cuentame: 'Cuéntame un poco más.' }
      ] },
      { titulo: 'Tus notas', entrada: 'Piensa en estos últimos días y marca un número del 0 al 10.', preguntas: notasPrevio(pareja) },
      { titulo: 'La sesión', preguntas: [
        { id: 'trabajar', tipo: 'unica', ob: true, label: '¿Hay algo que quieras trabajar en la sesión?', opciones: ['Sigo con lo que estamos', 'El momento difícil de siempre', 'Algo nuevo que ha pasado', 'Algo mío, de cómo me siento'], otra: true, cuentame: 'Cuéntamelo.' }
      ] }
    ];
    var balance = sesion === 4 || sesion === 6;
    if (balance) {
      corto.splice(2, 0,
        { titulo: 'Cómo reaccionas ahora', entrada: 'Ahora piensa en los momentos difíciles de estas últimas semanas.', preguntas: [
          { id: 'siente', tipo: 'multiple', ob: true, label: 'Cuando hay un momento difícil, ¿qué sientes?', opciones: SIENTE, otra: true },
          { id: 'hace', tipo: 'multiple', ob: true, label: '¿Qué sueles hacer en ese momento?', opciones: HACE, otra: true },
          { id: 'despues', tipo: 'multiple', ob: true, label: 'Cuando ya ha pasado, ¿cómo te quedas?', opciones: DESPUES, otra: true },
          { id: 'malestar', tipo: 'unica', ob: true, label: 'Después de un momento difícil, ¿cuánto te dura el malestar?', opciones: MALESTAR },
          { id: 'ultima_vez', tipo: 'larga', ob: true, label: 'Cuéntame la última vez que hubo un momento difícil.', ayuda: ESCENA_AYUDA }
        ] });
      corto.push({ titulo: 'Lo que has conseguido', entrada: 'Y ahora, lo que has conseguido.', preguntas: [
        { id: 'ahora_hago', tipo: 'multiple', ob: true, label: '¿Qué haces ahora que antes no hacías?', opciones: ['Me paro antes de reaccionar', 'Pongo límites sin gritar', 'Entiendo mejor qué le pasa a mi peque', 'Reparo después de un mal momento', 'Me cuido más', 'Nos organizamos mejor en casa'], otra: true, cuentame: 'Cuéntame un poco más.' },
        { id: 'cambio_peque', tipo: 'multiple', ob: true, label: '¿Has notado algún cambio en tu peque?', opciones: ['Se calma antes', 'Los momentos difíciles duran menos', 'Coopera más', 'Me busca más, estamos más conectados', 'Me cuenta más lo que le pasa', 'Todavía no lo noto'], otra: true, cuentame: 'Cuéntame un poco más.' },
        { id: 'momento_bien', tipo: 'larga', ob: false, label: 'Piensa en algún momento de estas semanas en el que te hayas sentido bien con cómo actuaste. ¿Qué pasó?', ayuda: 'Puede ser algo pequeño: una frase que te salió, un día que no gritaste, un abrazo a tiempo…' },
        { id: 'cambiado', tipo: 'larga', ob: true, label: 'Piensa en cómo actuabas antes de empezar. ¿Qué ha cambiado o mejorado? ¿Y qué te gustaría seguir cambiando?' }
      ] });
    }
    return {
      tipo: balance ? 'balance' : 'previo',
      sesion: sesion,
      titulo: balance ? 'Cuestionario de balance' : 'Antes de nuestra sesión',
      inicio: balance
        ? ['Esta vez el cuestionario es un poco más largo, unos 10 minutos.', 'Vamos a ver cuánto has avanzado desde que empezamos.', 'Cuanto más me cuentes, más en contexto llegaré y mejor podré ayudarte.']
        : ['Antes de nuestra próxima sesión, cuéntame cómo han ido estos días.', 'Son unos 3 minutos.', 'Cuanto más me cuentes, más en contexto llegaré y mejor podré ayudarte.'],
      firma: '— Paloma',
      duracion: balance ? '10 min' : '3 min',
      pantallas: corto,
      cierre: ['¡Gracias! Ya lo tengo. Lo leo antes de nuestra sesión.']
    };
  }

  window.PROG_PREGUNTAS = { inicial: INICIAL, previo: previo, notas: NOTAS, control: CONTROL, enPareja: enPareja };
})();

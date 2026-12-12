/* Lecciones: pasos, validaciones, pistas y soluciones */
(function () {
  const { parseAddr, parseRange, rangeAddr, colName } = F;
  const ROWS = DATA.ROWS;

  /* ---------- selectores para "Mostrame dónde" ---------- */
  const S = {
    tab: t => `.xl-tabs [data-tab="${t}"]`,
    cmd: (c, t) => t ? `.rpanel[data-panel="${t}"] [data-cmd="${c}"]` : `.xl [data-cmd="${c}"]`,
    mi: c => `.xmenus [data-cmd="${c}"]`,
    fbtn: L => `.fbtn[data-fcol="${F.colNum(L)}"]`,
    fkey: k => `.fmenu [data-key="${k}"]`,
    fall: '.fmenu [data-all]', fok: '.fmenu [data-f="ok"]',
    dlg: s => `.xl-dlg ${s}`, dok: '.xl-dlg [data-dlg="ok"]',
    namebox: '.xl .namebox', fbar: '.xl .fbar', fill: '.xl .fillh', status: '.xl .st-agg', stf: '.xl .st-filter',
    ch: L => `.grid th.ch[data-c="${F.colNum(L)}"]`, rh: n => `.grid th.rh[data-r="${n - 1}"]`
  };

  /* ---------- ayudas para validar ---------- */
  const low = s => String(s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
  const near = (a, b) => typeof a === 'number' && Math.abs(a - b) < 1e-6;
  const sigData = r => [r[1], r[2], r[4], r[6]].join('|').toLowerCase();
  const ORIG = ROWS.map(sigData);
  function sigModel(m, r) { return [m.text(r, 1), m.text(r, 2), m.value(r, 4), m.text(r, 7)].join('|').toLowerCase(); }
  function rowsIntact(m) {
    const pool = ORIG.slice();
    for (let r = 1; r <= 20; r++) { const i = pool.indexOf(sigModel(m, r)); if (i < 0) return false; pool.splice(i, 1); }
    return true;
  }
  function sortedBy(m, keys, r1 = 1, r2 = 20) {
    for (let r = r1; r < r2; r++) {
      for (const k of keys) {
        let x = Model.sortCmp(m.value(r, k.c), m.value(r + 1, k.c)); if (k.desc) x = -x;
        if (x < 0) break;
        if (x > 0) return false;
      }
    }
    return true;
  }
  const isRange = (o, s) => { const g = parseRange(s); return o && o.r1 === g.r1 && o.c1 === g.c1 && o.r2 === g.r2 && o.c2 === g.c2; };
  const totalsOk = m => { for (let r = 1; r <= 20; r++) { if (!m.isFormula(r, 6)) return false; if (!near(m.value(r, 6), m.value(r, 4) * m.value(r, 5))) return false; } return true; };
  const hasFn = (raw, names) => names.some(n => new RegExp('\\b' + n.replace('.', '\\.') + '\\s*\\(', 'i').test(raw));
  const header = (m, c) => m.text(0, c) || colName(c);
  const cheers = ['¡Genial!', '¡Excelente!', '¡Bien ahí!', '¡Sos una genia!', '¡Perfecto!', '¡Lo lograste!', '¡Impecable!', '¡Así se hace!', '¡Qué crack!'];

  /* paso estándar: escribir una función en una celda */
  function fnStep(o) {
    return {
      type: 'do', title: o.title, text: o.text, tip: o.tip, hints: o.hints, cell: o.cell, targets: [o.cell], show: o.show,
      check: c => {
        const raw = c.raw(o.cell), v = c.v(o.cell);
        const good = c.f(o.cell) && hasFn(raw, o.fn) && (typeof o.expect === 'function' ? o.expect(v, c) : (typeof o.expect === 'string' ? low(v) === low(o.expect) : near(v, o.expect)));
        if (good && (!o.extra || o.extra(c) === true)) return true;
        if (good && o.extra) { const r = o.extra(c); if (c.editedAt(o.cell) || c.a.type === 'fill') return r; return false; }
        if (!c.editedAt(o.cell)) return false;
        if (o.wrongFns) for (const [fn, msg] of Object.entries(o.wrongFns)) if (hasFn(raw, [fn])) return msg;
        if (!c.f(o.cell)) {
          if (raw && near(F.parseLiteral(raw), o.expect)) return 'Escribiste el resultado a mano. La idea es que lo calcule Excel con una fórmula que empiece con <b>=</b>.';
          if (/^[A-Za-z]/.test(raw) && hasFn('=' + raw, o.fn)) return 'Te faltó el signo <b>=</b> al principio. Sin él, Excel lo toma como texto.';
          return 'En ' + o.cell + ' tiene que ir una fórmula que empiece con <b>=</b>.';
        }
        if (v instanceof F.XErr) return null;
        if (!hasFn(raw, o.fn)) return `Da ${c.t(o.cell)}, pero para este paso usá la función <b>${o.fn[0]}</b>.`;
        return o.wrongValue ? o.wrongValue(c) : `Da ${c.t(o.cell)} y no es lo esperado. Revisá el rango: ${o.rangeHint || 'tiene que ir de la fila 2 a la 21'}.`;
      },
      solve: async d => { await d.enter(o.cell, o.solution); }
    };
  }

  /* ---------- LECCIONES ---------- */
  const L = [];

  /* 1 */
  L.push({
    id: 'hola', mod: 0, title: '¡Hola, Excel!', desc: 'Conocé la pantalla: celdas, filas, columnas, rangos y la barra de estado.', mins: 6,
    setup: () => DATA.build({ total: 'value' }),
    learned: ['Las columnas tienen letras y las filas números.', 'Cada celda tiene una dirección, como <code>C4</code>.', 'Un rango se escribe con dos puntos: <code>A1:D5</code>.', 'El Cuadro de nombres te lleva a cualquier celda.', 'La barra de estado suma lo que seleccionás, sin fórmulas.'],
    steps: [
      { type: 'info', title: 'Esta es tu planilla', say: '¡Hola! Soy Celi, tu celda amiga.',
        text: '<p>Sos la <b>tesorera de 4°B</b> y el curso está juntando plata para el viaje de egresadas vendiendo pulseras, brownies, stickers y más. Todas las ventas están en esta planilla.</p><p>Una hoja de cálculo es una gran tabla: las <b>columnas</b> tienen letras (A, B, C...) y las <b>filas</b> tienen números (1, 2, 3...). Cada cuadradito es una <b>celda</b>.</p>',
        tip: 'Lo que ves acá está copiado de Excel real: misma cinta de opciones arriba, mismas pestañas y mismos botones. Todo lo que aprendas lo vas a poder hacer igual en tu compu.',
        show: ['.grid thead tr', '.grid tbody tr:first-child th'] },
      { type: 'do', title: 'Hacé clic en la celda C4', cell: 'C4', targets: [],
        text: '<p>Cada celda tiene una <b>dirección</b>: primero la letra de la columna y después el número de la fila.</p><p>Hacé clic en la celda <b>C4</b> (columna C, fila 4).</p>',
        tip: 'En Excel real, el <b>Cuadro de nombres</b> (arriba a la izquierda) siempre muestra la dirección de la celda donde estás.',
        hints: ['La columna C es la tercera letra de arriba: A, B, C.', 'Bajá por la columna C hasta la fila que tiene el número 4 a la izquierda.', 'Mirá el Cuadro de nombres: cuando diga C4, ¡llegaste!'],
        show: [S.ch('C'), S.rh(4), S.namebox], showTargets: ['C4'],
        check: c => c.at('C4') ? true : (c.a.type === 'select' && c.single() ? `Esa es la celda <b>${c.activeAddr()}</b>. Buscá la columna C arriba y bajá hasta la fila 4.` : false),
        solve: async d => { await d.cell('C4'); } },
      { type: 'quiz', title: '¿Qué hay en C4?', text: '<p>Mirá la celda que seleccionaste. ¿Qué producto dice?</p>',
        options: ['Stickers', 'Velas', 'Brownies'], answer: 0,
        why: 'C4 está en la columna <b>Producto</b>, fila 4: <b>Stickers</b>. ¡Así se lee una dirección!',
        hints: ['Hacé clic en C4 y mirá también la barra de fórmulas (la caja larga de arriba): muestra lo que tiene la celda.'] },
      { type: 'do', title: 'Seleccioná toda una columna',
        text: '<p>Para seleccionar una columna entera, hacé clic en su <b>letra</b> (en la fila gris de arriba).</p><p>Seleccioná toda la columna <b>B</b> (Vendedora).</p>',
        hints: ['La letra B está en la franja gris de arriba de todo, encima de "Vendedora".'],
        show: [S.ch('B')],
        check: c => { const g = c.sel; if (g.r1 === 0 && g.r2 === c.m.R - 1 && g.c1 === 1 && g.c2 === 1) return true; if (c.a.type !== 'select') return false; if (g.r1 === 0 && g.r2 === c.m.R - 1) return `Seleccionaste la columna ${colName(g.c1)}. Hacé clic en la letra <b>B</b>.`; return 'Hacé clic justo en la <b>letra B</b> de arriba (el encabezado gris), no en una celda.'; },
        solve: async d => { await d.col('B'); } },
      { type: 'do', title: 'Seleccioná toda una fila',
        text: '<p>Con las filas es igual: hacé clic en el <b>número</b> de la izquierda.</p><p>Seleccioná toda la fila <b>3</b>.</p>',
        hints: ['Los números de fila están en la columna gris de la izquierda.'],
        show: [S.rh(3)],
        check: c => { const g = c.sel; if (g.c1 === 0 && g.c2 === c.m.C - 1 && g.r1 === 2 && g.r2 === 2) return true; if (c.a.type !== 'select') return false; if (g.c1 === 0 && g.c2 === c.m.C - 1) return `Esa es la fila ${g.r1 + 1}. Buscá el número <b>3</b>.`; return 'Hacé clic en el <b>número 3</b> de la izquierda, no en una celda.'; },
        solve: async d => { await d.row(3); } },
      { type: 'do', title: 'Seleccioná un rango',
        text: '<p>Un <b>rango</b> es un grupo de celdas. Se escribe con dos puntos: <code>A1:D5</code> quiere decir "desde A1 hasta D5".</p><p>Hacé clic en <b>A1</b> y, <b>sin soltar el botón</b>, arrastrá hasta <b>D5</b>.</p>',
        tip: 'Mientras arrastrás, el Cuadro de nombres muestra cuántas filas (F) y columnas (C) llevás: <b>5F x 4C</b>. Otra forma: clic en A1 y después <kbd>Mayús</kbd> + clic en D5.',
        hints: ['Apretá el botón del mouse en A1, mantenelo apretado, movete hasta D5 y recién ahí soltá.', 'Si te cuesta arrastrar: clic en A1, mantené apretada la tecla Mayús (⇧) y hacé clic en D5.'],
        showTargets: ['A1:D5'],
        check: c => c.selIs('A1:D5') ? true : (c.a.type === 'select' && !c.single() ? `Seleccionaste <b>${rangeAddr(c.sel)}</b>. Tiene que ir de A1 hasta D5: 5 filas y 4 columnas.` : false),
        solve: async d => { await d.range('A1', 'D5'); } },
      { type: 'do', title: 'Viajá con el Cuadro de nombres',
        text: '<p>Hacé clic en el <b>Cuadro de nombres</b> (arriba a la izquierda), escribí <code>H21</code> y apretá <kbd>Enter</kbd>. Excel te lleva directo a esa celda.</p>',
        tip: 'Es re útil cuando la planilla tiene miles de filas: escribís la dirección y llegás al toque.',
        hints: ['El Cuadro de nombres es la cajita blanca de arriba a la izquierda que ahora dice una dirección.', 'Hacé clic adentro, borrá lo que tiene, escribí H21 y apretá Enter.'],
        show: [S.namebox],
        check: c => c.at('H21') ? true : (c.a.type === 'namebox' ? `Fuiste a ${c.a.addr}. Escribí <b>H21</b>.` : false),
        solve: async d => { await d.namebox('H21'); } },
      { type: 'do', title: 'Seleccioná los totales de la semana 1',
        text: '<p>Seleccioná el rango <b>G2:G6</b> (los totales de las primeras 5 ventas) y mirá la <b>barra de estado</b>, abajo de todo a la derecha.</p>',
        hints: ['Clic en G2 y arrastrá hasta G6.'],
        showTargets: ['G2:G6'], show: [S.status],
        check: c => c.selIs('G2:G6') ? true : (c.a.type === 'select' && !c.single() ? `Seleccionaste ${rangeAddr(c.sel)}. Tiene que ser de G2 a G6.` : false),
        solve: async d => { await d.range('G2', 'G6'); } },
      { type: 'quiz', title: 'La barra de estado', text: '<p>Mirá la barra de estado (abajo a la derecha). ¿Cuánto da la <b>Suma</b>?</p>',
        options: ['$ 43.000', '$ 12.000', '$ 8.600'], answer: 0, show: [S.status],
        why: 'Excel suma lo que seleccionás y te lo muestra abajo, sin escribir ninguna fórmula. También muestra el <b>Promedio</b> ($ 8.600) y el <b>Recuento</b> (5 celdas).',
        hints: ['Si no ves nada abajo, volvé a seleccionar G2:G6.'] }
    ]
  });

  /* 2 */
  L.push({
    id: 'escribir', mod: 0, title: 'Escribir y editar', desc: 'Cargá una venta nueva, corregí datos, borrá y usá deshacer.', mins: 7,
    setup: () => { const m = DATA.build({ total: 'value' }); m.setRaw(0, 9, 'borrame'); m.setStyle(0, 9, { color: '#C00000', i: true }); return m; },
    learned: ['<kbd>Enter</kbd> confirma y baja; <kbd>Tab</kbd> confirma y va a la derecha.', 'Escribir encima de una celda reemplaza todo.', 'Doble clic o <kbd>F2</kbd> editan sin borrar.', 'La barra de fórmulas muestra el contenido real de la celda.', '<kbd>Supr</kbd> borra; <kbd>Ctrl</kbd>+<kbd>Z</kbd> deshace y <kbd>Ctrl</kbd>+<kbd>Y</kbd> rehace.'],
    steps: [
      { type: 'do', title: 'Una venta nueva', cell: 'A22', say: '¡Llegó una venta nueva!',
        text: '<p>Cami vendió pulseras. Vamos a cargarla en la fila 22. Hacé clic en <b>A22</b>, escribí <b>4</b> (la semana) y apretá <kbd>Enter</kbd>.</p>',
        tip: 'En Excel real es igual: escribís directamente en la celda y <kbd>Enter</kbd> confirma y baja a la celda de abajo.',
        hints: ['A22 está justo debajo de la última venta, en la columna Semana.', 'No hace falta hacer doble clic: seleccioná la celda y empezá a escribir.'],
        showTargets: ['A22'],
        check: c => c.v('A22') === 4 ? true : (c.editedAt('A22') ? 'En A22 tiene que ir el número <b>4</b>.' : false),
        solve: async d => { await d.enter('A22', '4'); } },
      { type: 'do', title: 'Usá Tab para ir a la derecha', cell: 'B22',
        text: '<p>Hacé clic en <b>B22</b>, escribí <b>Cami</b> y apretá <kbd>Tab</kbd> (la tecla con flechitas, arriba de Bloq Mayús). Vas a saltar a C22.</p>',
        hints: ['La tecla Tab está a la izquierda de la Q.'], showTargets: ['B22'],
        check: c => low(c.v('B22')) === 'cami' ? true : (c.editedAt('B22') ? 'En B22 tiene que decir <b>Cami</b>.' : false),
        solve: async d => { await d.cell('B22'); await d.type('Cami'); await d.key('Tab'); } },
      { type: 'do', title: 'Completá la fila',
        text: '<p>Seguí usando <kbd>Tab</kbd> para completar:</p><ul><li>C22: <b>Pulseras</b></li><li>D22: <b>Accesorios</b></li><li>E22: <b>3</b></li><li>F22: <b>1500</b></li></ul>',
        hints: ['Escribí cada dato y apretá Tab para pasar a la siguiente celda.', 'Los números se escriben sin puntos ni signo $: 1500.'],
        showTargets: ['C22:F22'],
        check: c => {
          const exp = { C22: 'pulseras', D22: 'accesorios', E22: 3, F22: 1500 };
          const ok = Object.entries(exp).every(([a, v]) => typeof v === 'number' ? c.v(a) === v : low(c.v(a)) === v);
          if (ok) return true;
          if (c.a.type === 'edit' && exp[c.a.addr] !== undefined) { const v = exp[c.a.addr]; const good = typeof v === 'number' ? c.v(c.a.addr) === v : low(c.v(c.a.addr)) === v; if (!good) return `Revisá ${c.a.addr}: tiene que decir <b>${typeof v === 'number' ? v : v[0].toUpperCase() + v.slice(1)}</b>.`; }
          return false;
        },
        solve: async d => { await d.cell('C22'); for (const t of ['Pulseras', 'Accesorios', '3']) { await d.type(t); await d.key('Tab'); } await d.type('1500'); await d.key('Enter'); } },
      { type: 'do', title: 'Corregí un dato', cell: 'E22',
        text: '<p>¡Ups! Cami vendió <b>5</b> pulseras, no 3. Seleccioná <b>E22</b> y escribí <b>5</b> encima. Lo nuevo reemplaza a lo viejo.</p>',
        hints: ['No hace falta borrar antes: seleccioná E22, escribí 5 y Enter.'], showTargets: ['E22'],
        check: c => c.v('E22') === 5 ? true : (c.editedAt('E22') ? 'E22 tiene que quedar en <b>5</b>.' : false),
        solve: async d => { await d.enter('E22', '5'); } },
      { type: 'do', title: 'Editá sin borrar todo', cell: 'B22',
        text: '<p>Queremos que B22 diga <b>Cami R.</b> (hay dos Camis en el curso).</p><p>Hacé <b>doble clic</b> en B22 (o seleccionala y apretá <kbd>F2</kbd>). Aparece el cursor al final del texto: agregá <b> R.</b> y apretá <kbd>Enter</kbd>.</p>',
        tip: 'En Excel real, <kbd>F2</kbd> es el atajo para editar una celda. En algunas notebooks es <kbd>Fn</kbd> + <kbd>F2</kbd>.',
        hints: ['Doble clic rápido sobre B22: vas a ver el cursor titilando adentro de la celda.', 'Escribí un espacio, la R y un punto: " R."'],
        showTargets: ['B22'],
        check: c => { const v = low(c.v('B22')); if (v === 'cami r.' || v === 'cami r') return true; if (!c.editedAt('B22')) return false; if (v === 'r.' || v === 'r') return 'Se borró "Cami": cuando escribís encima sin doble clic, reemplazás todo. Probá con doble clic o <kbd>F2</kbd>.'; return 'B22 tiene que quedar exactamente <b>Cami R.</b> (con espacio, la R y el punto).'; },
        solve: async d => { await d.dbl('B22'); await d.type(' R.'); await d.key('Enter'); } },
      { type: 'do', title: 'Usá la barra de fórmulas', cell: 'H22',
        text: '<p>Seleccioná <b>H22</b> y después hacé clic en la <b>barra de fórmulas</b> (la caja larga de arriba, al lado de <i>fx</i>). Escribí <b>Efectivo</b> y apretá <kbd>Enter</kbd>.</p>',
        tip: 'La barra de fórmulas muestra el contenido real de la celda. Cuando hay una fórmula, en la celda ves el resultado y en la barra ves la fórmula.',
        hints: ['Primero clic en H22. Después clic en la caja larga que está arriba de las letras de las columnas.'],
        show: [S.fbar], showTargets: ['H22'],
        check: c => low(c.v('H22')) === 'efectivo' ? true : (c.editedAt('H22') ? 'H22 tiene que decir <b>Efectivo</b>.' : false),
        solve: async d => { await d.cell('H22'); await d.fbarType('Efectivo'); await d.key('Enter'); } },
      { type: 'do', title: 'Borrá una celda',
        text: '<p>En <b>J1</b> quedó un texto que no va ("borrame"). Seleccioná J1 y apretá <kbd>Supr</kbd> (o <kbd>Delete</kbd>).</p>',
        hints: ['La tecla Supr suele estar arriba de las flechas. En Mac es fn + borrar.'], showTargets: ['J1'],
        check: c => c.m.isEmpty(0, 9) ? true : false,
        solve: async d => { await d.cell('J1'); await d.key('Delete'); } },
      { type: 'do', title: 'Deshacer',
        text: '<p>¿Y si te arrepentís? Apretá <kbd>Ctrl</kbd> + <kbd>Z</kbd> o el botón de la flechita <b>↶</b> (arriba a la izquierda) para <b>deshacer</b>. Vas a ver que "borrame" vuelve.</p>',
        tip: 'Deshacer es el mejor amigo de cualquiera que usa Excel. Podés apretarlo varias veces para volver más atrás.',
        hints: ['Mantené apretada la tecla Ctrl y tocá la Z.'], show: [S.cmd('undo')],
        check: c => (c.a.type === 'undo' && !c.m.isEmpty(0, 9)) ? true : false,
        solve: async d => { await d.key('z', { ctrl: true }); } },
      { type: 'do', title: 'Rehacer',
        text: '<p>Ahora apretá <kbd>Ctrl</kbd> + <kbd>Y</kbd> (o la flechita <b>↷</b>) para <b>rehacer</b>: "borrame" se vuelve a borrar.</p>',
        hints: ['Ctrl + Y es lo contrario de Ctrl + Z.'], show: [S.cmd('redo')],
        check: c => (c.a.type === 'redo' && c.m.isEmpty(0, 9)) ? true : false,
        solve: async d => { await d.key('y', { ctrl: true }); } }
    ]
  });

  /* 3 */
  L.push({
    id: 'formato', mod: 0, title: 'Dale estilo', desc: 'Negrita, colores, moneda, ancho de columnas y bordes.', mins: 7,
    setup: () => { const m = DATA.build({ total: 'value', styled: false, money: false }); m.colW[3] = 44; return m; },
    learned: ['Negrita (<b>N</b>), color de relleno y centrado están en <b>Inicio</b>.', 'El botón <b>$</b> da formato de moneda; también podés sacar decimales.', 'Doble clic en el borde de una columna la ajusta sola.', 'Bordes → Todos los bordes deja la tabla prolija.'],
    steps: [
      { type: 'do', title: 'Negrita a los títulos', say: 'Hagamos que se vea linda',
        text: '<p>Seleccioná los encabezados <b>A1:H1</b> y hacé clic en <b>N</b> (Negrita) en la pestaña <b>Inicio</b>.</p>',
        tip: 'En Excel en español la negrita es la <b>N</b> y el atajo es <kbd>Ctrl</kbd>+<kbd>N</kbd>. En inglés es la <b>B</b> y <kbd>Ctrl</kbd>+<kbd>B</kbd>. Acá funciona <kbd>Ctrl</kbd>+<kbd>B</kbd>.',
        hints: ['Arrastrá de A1 a H1 para seleccionar toda la fila de títulos.', 'El botón N está en el grupo "Fuente" de la pestaña Inicio.'],
        show: [S.tab('inicio'), S.cmd('bold', 'inicio')], showTargets: ['A1:H1'],
        check: c => { if (c.all('A1:H1', (r, cc) => c.m.style(r, cc).b)) return true; if (c.a.type === 'format' && c.a.what === 'bold') { if (c.any('A1:H1', (r, cc) => c.m.style(r, cc).b)) return 'Te faltan algunas celdas: tienen que estar todas de A1 a H1.'; return `Le pusiste negrita a ${c.a.range}. Tiene que ser A1:H1.`; } return false; },
        solve: async d => { await d.range('A1', 'H1'); await d.cmd('bold', 'inicio'); } },
      { type: 'do', title: 'Color de relleno',
        text: '<p>Con A1:H1 seleccionado, usá el <b>balde</b> (Color de relleno). La flechita de al lado abre más colores: elegí el que más te guste.</p>',
        hints: ['El balde está en el grupo Fuente, al lado del botón de bordes.', 'Si tocás el balde directo, usa el último color. Con la flechita ▾ elegís otro.'],
        show: [S.cmd('fillApply', 'inicio'), S.cmd('ddFill', 'inicio')], showTargets: ['A1:H1'],
        check: c => c.all('A1:H1', (r, cc) => !!c.m.style(r, cc).fill) ? true : (c.a.type === 'format' && c.a.what === 'fill' ? 'Faltan celdas por pintar: seleccioná A1:H1 completo y volvé a usar el balde.' : false),
        solve: async d => { if (!d.xl.range || rangeAddr(d.xl.range) !== 'A1:H1') await d.range('A1', 'H1'); await d.menu('ddFill', 'fill:c:F8BBD0'); } },
      { type: 'do', title: 'Centrá los títulos',
        text: '<p>Todavía con A1:H1 seleccionado, tocá <b>Centrar</b> (grupo Alineación).</p>',
        hints: ['Es el botón con rayitas centradas, en el grupo Alineación.'],
        show: [S.cmd('alignC', 'inicio')],
        check: c => c.all('A1:H1', (r, cc) => c.m.style(r, cc).align === 'center') ? true : (c.a.type === 'format' && c.a.what === 'align' ? 'Revisá que estén seleccionadas todas de A1 a H1 y que uses "Centrar" (el del medio).' : false),
        solve: async d => { await d.range('A1', 'H1'); await d.cmd('alignC', 'inicio'); } },
      { type: 'do', title: 'Formato moneda',
        text: '<p>Seleccioná <b>F2:G21</b> (las columnas Precio y Total) y hacé clic en <b>$</b> (Formato de moneda). Excel agrega el signo y separa los miles.</p>',
        tip: 'También podés elegir "Moneda" en la lista desplegable del grupo Número. Si aparecen <b>####</b> es que la columna quedó angosta: ensanchala.',
        hints: ['Clic en F2 y arrastrá hasta G21 (dos columnas, hasta la última venta).', 'El botón $ está en el grupo Número.'],
        show: [S.cmd('fmtCurrency', 'inicio')], showTargets: ['F2:G21'],
        check: c => c.all('F2:G21', (r, cc) => c.m.style(r, cc).fmt === 'currency') ? true : (c.a.type === 'format' && c.a.what === 'numfmt' ? (c.a.fmt !== 'currency' ? 'Ese no es el formato de moneda. Usá el botón <b>$</b>.' : `Lo aplicaste en ${c.a.range}. Tiene que ser F2:G21 entero.`) : false),
        solve: async d => { await d.range('F2', 'G21'); await d.cmd('fmtCurrency', 'inicio'); } },
      { type: 'do', title: 'Sacale los decimales',
        text: '<p>Los precios no tienen centavos. Con <b>F2:G21</b> seleccionado, tocá <b>Disminuir decimales</b> dos veces hasta que desaparezca el ",00".</p>',
        hints: ['Es el botón con ",00 →,0" en el grupo Número.', 'Tocalo una vez y fijate: ",0". Tocalo otra vez y desaparece.'],
        show: [S.cmd('decDec', 'inicio')], showTargets: ['F2:G21'],
        check: c => c.all('F2:G21', (r, cc) => c.m.style(r, cc).fmt === 'currency' && c.m.style(r, cc).dec === 0) ? true : false,
        solve: async d => { await d.range('F2', 'G21'); const st = d.xl.m.style(1, 5); const n = st.dec === undefined ? 2 : st.dec; for (let i = 0; i < n; i++) await d.cmd('decDec', 'inicio'); } },
      { type: 'do', title: 'Ajustá el ancho de una columna',
        text: '<p>La columna <b>D</b> está tan angosta que no se lee la categoría. Llevá el mouse al borde entre las letras <b>D</b> y <b>E</b> (el cursor cambia a ↔) y hacé <b>doble clic</b>: la columna se ajusta sola.</p><p>También podés arrastrar ese borde.</p>',
        hints: ['El borde es la rayita vertical que separa la D de la E, arriba de todo.', 'Si no te sale el doble clic, arrastrá el borde hacia la derecha hasta que se lea "Accesorios".'],
        show: [`${S.ch('D')} .rsz`],
        check: c => c.m.colW[3] >= 70 ? true : (c.a.type === 'colwidth' && c.a.c === 3 ? 'Un poco más ancha: tiene que leerse "Accesorios" entero.' : false),
        solve: async d => { await d.autofit('D'); } },
      { type: 'do', title: 'Bordes',
        text: '<p>Seleccioná toda la tabla <b>A1:H21</b>, abrí la flechita de <b>Bordes</b> y elegí <b>Todos los bordes</b>.</p>',
        tip: 'Las líneas grises de la grilla no se imprimen. Si querés que tu tabla tenga líneas en papel, ponele bordes.',
        hints: ['Arrastrá de A1 hasta H21.', 'El botón de bordes es un cuadradito con líneas punteadas, en el grupo Fuente. Tocá su flechita ▾.'],
        show: [S.cmd('ddBorders', 'inicio'), S.mi('bd:all')], showTargets: ['A1:H21'],
        check: c => { const all = c.all('A1:H21', (r, cc) => { const b = c.m.style(r, cc).bd || {}; return b.t && b.b && b.l && b.r; }); if (all) return true; if (c.a.type === 'format' && c.a.what === 'borders') return c.a.kind !== 'all' ? 'Elegí la opción <b>Todos los bordes</b>.' : 'Faltan bordes en algunas celdas: seleccioná A1:H21 completo.'; return false; },
        solve: async d => { await d.range('A1', 'H21'); await d.menu('ddBorders', 'bd:all'); } },
      { type: 'quiz', hints: ['Pensá con qué letra empieza la palabra <b>negrita</b>.'], title: 'Atajos', text: '<p>¿Qué atajo pone negrita en Excel en español?</p>',
        options: ['Ctrl + N', 'Ctrl + G', 'Ctrl + P'], answer: 0,
        why: '<b>N</b> de Negrita. (<kbd>Ctrl</kbd>+<kbd>G</kbd> es Guardar y <kbd>Ctrl</kbd>+<kbd>P</kbd> es Imprimir.)' }
    ]
  });

  /* 4 */
  L.push({
    id: 'formulas', mod: 1, title: 'Tus primeras fórmulas', desc: 'Sumar, restar, multiplicar y dividir usando celdas.', mins: 7,
    setup: () => { const m = DATA.build({ total: 'empty' }); m.setRaw(0, 9, 'Calculadora'); m.setStyle(0, 9, { b: true, fill: '#FCE4EC' }); m.colW[9] = 96; return m; },
    learned: ['Toda fórmula empieza con <code>=</code>.', 'Signos: <code>+</code> <code>-</code> <code>*</code> <code>/</code>.', 'Usando celdas (<code>=E2*F2</code>) el resultado se actualiza solo.', 'Podés armar fórmulas haciendo clic en las celdas.', 'Los paréntesis cambian el orden de las cuentas.'],
    steps: [
      { type: 'info', title: 'Toda fórmula empieza con =', say: 'Ahora viene lo más poderoso',
        text: '<p>Una <b>fórmula</b> es una cuenta que hace Excel por vos. Siempre empieza con el signo <code>=</code>.</p><p>Los signos son: <code>+</code> sumar, <code>-</code> restar, <code>*</code> multiplicar y <code>/</code> dividir.</p>',
        tip: 'En Excel real se usan exactamente los mismos signos. El asterisco <code>*</code> es la multiplicación (no la x).' },
      { type: 'do', title: 'Tu primera cuenta', cell: 'J2',
        text: '<p>En la celda <b>J2</b> escribí <code>=5+3</code> y apretá <kbd>Enter</kbd>.</p>',
        hints: ['El = está en la tecla del 0, con Mayús.'], showTargets: ['J2'],
        check: c => { if (c.f('J2') && c.v('J2') === 8) return true; if (!c.editedAt('J2')) return false; const raw = c.raw('J2'); if (/^\s*5\s*\+\s*3\s*$/.test(raw)) return 'Te faltó el <b>=</b> al principio. Sin él, Excel lo toma como texto.'; if (c.v('J2') === 8) return 'Escribiste el resultado. Queremos que lo calcule Excel: escribí <code>=5+3</code>.'; return `Da ${c.t('J2')}. Tiene que ser <code>=5+3</code>.`; },
        solve: async d => { await d.enter('J2', '=5+3'); } },
      { type: 'do', title: 'Calculá el Total con celdas', cell: 'G2',
        text: '<p>La gracia es usar <b>direcciones de celdas</b>. En <b>G2</b> escribí <code>=E2*F2</code> (Cantidad × Precio) y apretá <kbd>Enter</kbd>.</p>',
        tip: 'Así funciona en Excel real: la fórmula queda guardada y en la celda ves el resultado. Si hacés clic en G2, la barra de fórmulas muestra <code>=E2*F2</code>.',
        hints: ['El asterisco * es multiplicar. Está en el teclado numérico o con Mayús + la tecla del +.', 'Truco: escribí =, hacé clic en E2, escribí *, hacé clic en F2 y Enter.'],
        showTargets: ['G2'],
        check: c => {
          const raw = c.raw('G2').toUpperCase().replace(/\$/g, '');
          if (c.f('G2') && /E2/.test(raw) && /F2/.test(raw) && c.v('G2') === 6000) return true;
          if (!c.editedAt('G2')) return false;
          if (!c.f('G2')) { if (c.v('G2') === 6000) return 'Pusiste el número a mano. Si cambia la cantidad, no se actualiza. Escribí <code>=E2*F2</code>.'; if (/E2\s*\*\s*F2/.test(raw)) return 'Te faltó el <b>=</b> al principio.'; return 'Tiene que ser una fórmula que empiece con <b>=</b>: <code>=E2*F2</code>.'; }
          if (c.v('G2') === 6000) return 'El resultado está bien, pero usá las celdas (<b>E2</b> y <b>F2</b>) en vez de los números: así, si cambia un dato, el total se recalcula solo.';
          if (/X/.test(raw)) return 'Para multiplicar se usa el asterisco <code>*</code>, no la x.';
          return `Da ${c.t('G2')}. Tiene que ser la cantidad (E2) por el precio (F2): <code>=E2*F2</code>.`;
        },
        solve: async d => { await d.enter('G2', '=E2*F2'); } },
      { type: 'do', title: 'Mirá la magia', cell: 'E2',
        text: '<p>Cambiá la cantidad de <b>E2</b> por <b>10</b>. Mirá G2: ¡se recalcula sola!</p>',
        hints: ['Seleccioná E2, escribí 10 y Enter.'], showTargets: ['E2', 'G2'],
        check: c => { if (c.v('E2') === 10 && c.v('G2') === 15000) return true; if (c.v('E2') === 10) return 'G2 no cambió porque no tiene fórmula. Volvé a G2 y escribí <code>=E2*F2</code>.'; return c.editedAt('E2') ? 'E2 tiene que quedar en <b>10</b>.' : false; },
        ok: '¡Viste! Cambiaste un dato y el total se actualizó solo: <b>$ 15.000</b>. Por eso las fórmulas usan celdas.',
        solve: async d => { await d.enter('E2', '10'); } },
      { type: 'do', title: 'Fórmulas con clics', cell: 'G3',
        text: '<p>En <b>G3</b> armá la fórmula sin escribir direcciones:</p><ol><li>Escribí <code>=</code></li><li>Hacé <b>clic en E3</b></li><li>Escribí <code>*</code></li><li>Hacé <b>clic en F3</b></li><li>Apretá <kbd>Enter</kbd></li></ol>',
        tip: 'Mientras escribís, Excel pinta de colores las celdas que usa la fórmula. ¡Así controlás que estén bien!',
        hints: ['Primero seleccioná G3 y escribí el =. Recién ahí hacé clic en E3: vas a ver que aparece "E3" en la fórmula.'],
        showTargets: ['G3', 'E3', 'F3'],
        check: c => { const raw = c.raw('G3').toUpperCase().replace(/\$/g, ''); if (c.f('G3') && /E3/.test(raw) && /F3/.test(raw) && c.v('G3') === 12000) return true; if (!c.editedAt('G3')) return false; if (c.f('G3')) return `Da ${c.t('G3')}. Tiene que quedar <code>=E3*F3</code>.`; return 'Empezá con <b>=</b> y después hacé clic en E3.'; },
        solve: async d => { await d.cell('G3'); await d.type('='); await d.cell('E3'); await d.type('*'); await d.cell('F3'); await d.key('Enter'); } },
      { type: 'quiz', hints: ['Es la barra inclinada, la misma que usás para escribir una fecha como 5 de marzo en números.'], title: 'Signos', text: '<p>¿Qué signo se usa para <b>dividir</b> en Excel?</p>',
        options: ['/', '÷', ':'], answer: 0,
        why: 'En Excel: <code>+</code> suma, <code>-</code> resta, <code>*</code> multiplica, <code>/</code> divide y <code>^</code> es potencia.' },
      { type: 'do', title: 'Paréntesis primero', cell: 'J3',
        text: '<p>Excel hace primero las multiplicaciones y divisiones. Si querés sumar antes, usá <b>paréntesis</b>.</p><p>En <b>J3</b> calculá el precio promedio de pulseras, stickers y brownies: <code>=(1500+500+1200)/3</code></p>',
        hints: ['Abrí el paréntesis después del =, escribí la suma, cerralo y después dividí por 3.'], showTargets: ['J3'],
        check: c => { const v = c.v('J3'); if (c.f('J3') && near(Math.round(v * 1000) / 1000, 1066.667)) return true; if (!c.editedAt('J3')) return false; if (v === 2400) return 'Da 2400 porque Excel dividió solo el 1200. Poné la suma <b>entre paréntesis</b>: <code>=(1500+500+1200)/3</code>.'; return `Da ${c.t('J3')}. Revisá que sea <code>=(1500+500+1200)/3</code>.`; },
        solve: async d => { await d.enter('J3', '=(1500+500+1200)/3'); } },
      { type: 'do', title: '¿Cuánto falta para la meta?', cell: 'J4',
        text: '<p>La meta del viaje es <b>$ 200.000</b> y llevan juntados <b>$ 156.500</b>. En <b>J4</b> calculá cuánto falta con una resta: <code>=200000-156500</code></p>',
        hints: ['Los números van sin puntos ni signo $.'], showTargets: ['J4'],
        check: c => c.f('J4') && c.v('J4') === 43500 ? true : (c.editedAt('J4') ? (c.v('J4') === 43500 ? 'Usá una fórmula (con =) así Excel hace la resta.' : `Da ${c.t('J4')}. Tiene que ser <code>=200000-156500</code>.`) : false),
        ok: '¡Faltan $ 43.500! Ya casi llegan al viaje.',
        solve: async d => { await d.enter('J4', '=200000-156500'); } }
    ]
  });

  /* 5 */
  L.push({
    id: 'relleno', mod: 1, title: 'Copiar fórmulas', desc: 'El controlador de relleno, series y copiar y pegar.', mins: 6,
    setup: () => DATA.build({ total: 'first' }),
    learned: ['El <b>controlador de relleno</b> (cuadradito verde) copia hacia abajo o al costado.', 'Al copiar, las referencias se ajustan solas: <code>=E2*F2</code> pasa a <code>=E3*F3</code>.', 'Excel continúa series como "Semana 1, 2, 3" o 1, 2, 3...', '<kbd>Ctrl</kbd>+<kbd>C</kbd> copia y <kbd>Ctrl</kbd>+<kbd>V</kbd> pega.'],
    steps: [
      { type: 'info', title: 'El controlador de relleno', say: '¿20 fórmulas a mano? ¡Ni loca!',
        text: '<p>En G2 ya está la fórmula <code>=E2*F2</code>. ¿Hay que escribirla 20 veces? ¡No!</p><p>Seleccioná una celda y mirá la esquina de abajo a la derecha: hay un <b>cuadradito verde</b>. Se llama <b>controlador de relleno</b> y sirve para copiar hacia abajo o hacia el costado.</p>',
        enter: c => c.xl.select(1, 6), show: [S.fill] },
      { type: 'do', title: 'Arrastrá la fórmula',
        text: '<p>Seleccioná <b>G2</b>, agarrá el cuadradito verde y arrastralo hasta <b>G21</b>. Soltá y mirá la magia.</p>',
        tip: 'Truco pro (también en Excel real): hacé <b>doble clic</b> en el cuadradito y Excel rellena solo hasta el final de los datos.',
        hints: ['Pasá el mouse por la esquina inferior derecha de G2: el cursor se vuelve una cruz finita +.', 'Apretá ahí, arrastrá hacia abajo hasta la fila 21 y soltá.', 'Si arrastrar te cuesta, hacé doble clic en el cuadradito.'],
        show: [S.fill], showTargets: ['G2:G21'],
        check: c => { if (totalsOk(c.m)) return true; if (c.a.type === 'fill') { const to = c.a.to.split(':').pop(); return `Llegaste hasta <b>${to}</b>. Tenés que llegar hasta G21 (la última venta).`; } return false; },
        solve: async d => { await d.cell('G2'); await d.fill('G21'); } },
      { type: 'quiz', title: 'Referencias relativas', text: '<p>Hacé clic en <b>G5</b> y mirá la barra de fórmulas. ¿Qué fórmula tiene?</p>',
        options: ['=E5*F5', '=E2*F2', '=G4*1'], answer: 0, show: [S.fbar],
        why: 'Excel ajusta las direcciones al copiar: en la fila 5 usa E5 y F5. Se llaman <b>referencias relativas</b>.' },
      { type: 'do', title: 'Series de texto', cell: 'J1',
        text: '<p>En <b>J1</b> escribí <code>Semana 1</code> y apretá <kbd>Enter</kbd>. Después seleccioná J1 y arrastrá el controlador hasta <b>J4</b>.</p>',
        hints: ['Primero escribí "Semana 1" en J1. Después volvé a hacer clic en J1 para ver el cuadradito.'], showTargets: ['J1:J4'],
        check: c => { const ok = [1, 2, 3, 4].every(i => low(c.v('J' + i)) === 'semana ' + i); if (ok) return true; if (c.editedAt('J1') && low(c.v('J1')) !== 'semana 1') return 'J1 tiene que decir <b>Semana 1</b>.'; if (c.a.type === 'fill') return 'Arrastrá desde J1 hasta J4 (cuatro celdas en total).'; return false; },
        solve: async d => { await d.enter('J1', 'Semana 1'); await d.cell('J1'); await d.fill('J4'); } },
      { type: 'do', title: 'Series de números',
        text: '<p>En <b>K1</b> escribí <b>1</b> y en <b>K2</b> escribí <b>2</b>. Seleccioná las dos (<b>K1:K2</b>) y arrastrá el controlador hasta <b>K10</b>.</p><p>Excel entiende el patrón y sigue: 3, 4, 5...</p>',
        hints: ['Con dos números seleccionados, Excel calcula de a cuánto sube.', 'Arrastrá desde el cuadradito que aparece abajo de K2.'], showTargets: ['K1:K10'],
        check: c => { const ok = Array.from({ length: 10 }, (_, i) => i + 1).every(i => c.v('K' + i) === i); if (ok) return true; if (c.a.type === 'fill' && c.v('K3') === 1) return 'Salieron todos 1 porque arrastraste una sola celda. Seleccioná K1 <b>y</b> K2 juntas (así Excel ve el patrón) y arrastrá de nuevo.'; if (c.a.type === 'fill') return 'Casi: tiene que llegar hasta K10 con los números del 1 al 10.'; return false; },
        solve: async d => { await d.enter('K1', '1'); await d.enter('K2', '2'); await d.range('K1', 'K2'); await d.fill('K10'); } },
      { type: 'do', title: 'Copiar y pegar',
        text: '<p>Seleccioná los encabezados <b>A1:H1</b>, apretá <kbd>Ctrl</kbd>+<kbd>C</kbd> (aparece un borde que titila), hacé clic en <b>A24</b> y apretá <kbd>Ctrl</kbd>+<kbd>V</kbd>.</p>',
        tip: 'En Excel real también están los botones <b>Copiar</b> y <b>Pegar</b> en Inicio. Para mover (cortar) es <kbd>Ctrl</kbd>+<kbd>X</kbd>.',
        hints: ['Ctrl + C copia. Ctrl + V pega donde estés parada.', 'Si no te funciona el teclado, usá los botones Copiar y Pegar de la izquierda de Inicio.'],
        show: [S.cmd('copy', 'inicio'), S.cmd('paste', 'inicio')], showTargets: ['A24:H24'],
        check: c => DATA.HEAD.every((h, i) => low(c.m.text(23, i)) === low(h)) ? true : (c.a.type === 'paste' ? `Lo pegaste en ${c.a.to}. Tiene que empezar en A24.` : false),
        solve: async d => { await d.range('A1', 'H1'); await d.key('c', { ctrl: true }); await d.cell('A24'); await d.key('v', { ctrl: true }); } }
    ]
  });

  /* 6 */
  const sumWrong = { 'SUMA': 'Esa es la función SUMA. Para este paso usá otra función.' };
  L.push({
    id: 'funciones', mod: 1, title: 'Funciones básicas', desc: 'SUMA, Autosuma, PROMEDIO, MAX, MIN y CONTAR.', mins: 8,
    setup: () => {
      const m = DATA.build({ total: 'formula' });
      m.colW[5] = 112; m.colW[3] = 96;
      [['Total vendido', 22], ['Promedio', 23], ['Venta más alta', 24], ['Venta más baja', 25], ['N° de ventas', 26]].forEach(([t, r]) => { m.setRaw(r, 5, t); m.setStyle(r, 5, { b: true, align: 'right' }); m.setStyle(r, 6, r < 26 ? { fmt: 'currency', dec: 0, fill: '#FFF8E1' } : { fill: '#FFF8E1' }); });
      m.setRaw(22, 3, 'Unidades:'); m.setStyle(22, 3, { b: true, align: 'right' }); m.setStyle(22, 4, { fill: '#FFF8E1' });
      return m;
    },
    learned: ['<code>=SUMA(G2:G21)</code> suma un rango entero.', 'El botón <b>Σ Autosuma</b> arma la suma por vos (<kbd>Alt</kbd>+<kbd>=</kbd>).', '<code>PROMEDIO</code>, <code>MAX</code>, <code>MIN</code> y <code>CONTAR</code> se usan igual.', 'Mientras escribís, Excel te sugiere funciones y te muestra cómo se usan.'],
    steps: [
      { type: 'info', title: 'Funciones: fórmulas que ya vienen hechas', say: 'Esto te va a ahorrar un montón',
        text: '<p>Una <b>función</b> tiene un nombre y, entre paréntesis, las celdas que usa. Por ejemplo:</p><p><code>=SUMA(G2:G21)</code> suma todo de G2 a G21. ¡Una sola fórmula en vez de 20 sumas!</p>',
        tip: 'En Excel en español las funciones tienen nombres en español (SUMA, PROMEDIO). En inglés se llaman SUM, AVERAGE. Acá funcionan las dos.' },
      fnStep({ title: 'SUMA', cell: 'G23', fn: ['SUMA', 'SUM'], expect: 156500, solution: '=SUMA(G2:G21)',
        text: '<p>En <b>G23</b> escribí <code>=SUMA(G2:G21)</code> y apretá <kbd>Enter</kbd>. Es el total juntado para el viaje.</p>',
        tip: 'Mientras escribís "=SU..." aparece una lista con funciones: podés elegir con las flechas y <kbd>Tab</kbd>. Excel real hace lo mismo.',
        hints: ['Se escribe así: =SUMA(G2:G21). Los dos puntos quieren decir "hasta".', 'Truco: escribí =SUMA( y después seleccioná con el mouse de G2 a G21. Cerrá el paréntesis y Enter.'] }),
      { type: 'do', title: 'El botón Autosuma', cell: 'E23',
        text: '<p>Hay un botón que lo hace por vos. Seleccioná <b>E23</b> y tocá <b>Σ Autosuma</b> (Inicio, a la derecha). Excel propone el rango: revisalo y apretá <kbd>Enter</kbd>.</p>',
        tip: 'Atajo de Autosuma en Excel real: <kbd>Alt</kbd> + <kbd>=</kbd>.',
        hints: ['Primero clic en E23 (al lado de "Unidades:").', 'El botón Σ Autosuma está en el grupo Edición, a la derecha de Inicio.', 'Cuando aparece =SUMA(E2:E22), solo apretá Enter.'],
        show: [S.tab('inicio'), S.cmd('autosum', 'inicio')], showTargets: ['E23'],
        check: c => (c.f('E23') && hasFn(c.raw('E23'), ['SUMA', 'SUM']) && c.v('E23') === 148) ? true : (c.editedAt('E23') ? `Da ${c.t('E23')}. Tiene que sumar todas las cantidades (de E2 a E21): 148.` : false),
        ok: '¡Vendieron 148 productos en total!',
        solve: async d => { await d.cell('E23'); await d.cmd('autosum', 'inicio'); await d.key('Enter'); } },
      fnStep({ title: 'PROMEDIO', cell: 'G24', fn: ['PROMEDIO', 'AVERAGE'], expect: 7825, solution: '=PROMEDIO(G2:G21)', wrongFns: { 'SUMA': 'Usaste SUMA. Para el promedio la función es <code>PROMEDIO</code>.' },
        text: '<p>¿Cuánto se vendió en promedio por venta? En <b>G24</b> escribí <code>=PROMEDIO(G2:G21)</code>.</p>',
        hints: ['Es igual que SUMA, pero con la palabra PROMEDIO.', 'Ojo: el rango es G2:G21, sin incluir G23 (el total).'],
        wrongValue: c => c.raw('G24').toUpperCase().includes('G23') ? 'Incluiste G23 (el total) en el promedio. El rango tiene que ser G2:G21.' : `Da ${c.t('G24')}. Revisá que el rango sea G2:G21.` }),
      fnStep({ title: 'La venta más alta', cell: 'G25', fn: ['MAX'], expect: 16000, solution: '=MAX(G2:G21)', wrongFns: { 'MIN': 'MIN da la más chica. Para la más alta, <code>MAX</code>.' },
        text: '<p>En <b>G25</b> buscá la venta más grande: <code>=MAX(G2:G21)</code>.</p>',
        hints: ['MAX viene de "máximo".'],
        wrongValue: c => /G2[3-5]/i.test(c.raw('G25')) ? 'Incluiste las celdas de resumen en el rango. Usá solo G2:G21.' : `Da ${c.t('G25')}. Revisá el rango G2:G21.` }),
      fnStep({ title: 'La venta más baja', cell: 'G26', fn: ['MIN'], expect: 3500, solution: '=MIN(G2:G21)', wrongFns: { 'MAX': 'MAX es la más alta. Ahora necesitás <code>MIN</code>.' },
        text: '<p>En <b>G26</b>, la venta más chica: <code>=MIN(G2:G21)</code>.</p>', hints: ['MIN viene de "mínimo".'] }),
      fnStep({ title: 'Contar ventas', cell: 'G27', fn: ['CONTAR', 'COUNT', 'CONTARA', 'COUNTA'], expect: 20, solution: '=CONTAR(G2:G21)', wrongFns: { 'SUMA': 'SUMA suma los valores. Para saber <b>cuántas</b> celdas tienen números, usá <code>CONTAR</code>.' },
        text: '<p>En <b>G27</b> contá cuántas ventas hubo: <code>=CONTAR(G2:G21)</code>.</p>',
        tip: '<code>CONTAR</code> cuenta celdas con números. Para contar celdas con texto (como nombres) se usa <code>CONTARA</code>.',
        hints: ['CONTAR no suma: cuenta cuántas celdas tienen un número.'] }),
      { type: 'quiz', hints: ['La palabra viene de <b>mínimo</b>.'], title: '¿Qué función?', text: '<p>¿Qué función usarías para saber cuál fue la venta <b>más chica</b>?</p>',
        options: ['MIN', 'MAX', 'PROMEDIO'], answer: 0, why: '<code>MIN</code> devuelve el número más chico de un rango.' }
    ]
  });

  /* 7 */
  L.push({
    id: 'absolutas', mod: 1, title: 'Referencias fijas con $', desc: 'Porcentajes del total y cómo "congelar" una celda al copiar.', mins: 7,
    setup: () => {
      const m = DATA.build({ total: 'formula' });
      m.setRaw(22, 5, 'TOTAL'); m.setStyle(22, 5, { b: true, align: 'right' });
      m.setRaw(22, 6, '=SUMA(G2:G21)'); m.setStyle(22, 6, { b: true, fmt: 'currency', dec: 0, fill: '#FFF8E1' });
      m.setRaw(0, 8, '% del total'); m.setStyle(0, 8, { b: true, fill: '#C6E8D3', align: 'center' }); m.colW[8] = 100;
      return m;
    },
    learned: ['Al copiar, las referencias normales se mueven (relativas).', 'Con <code>$</code> una referencia queda fija: <code>$G$23</code>.', '<kbd>F4</kbd> agrega los <code>$</code> automáticamente.', '<b>%</b> muestra un número como porcentaje.'],
    steps: [
      { type: 'info', title: '¿Qué parte del total es cada venta?', say: 'Este truco es de nivel pro',
        text: '<p>Queremos saber qué porcentaje del total aportó cada venta. La cuenta es:</p><p><b>Total de la venta ÷ Total general</b></p><p>El total general ya está calculado en <b>G23</b>.</p>', showTargets: ['G23'] },
      { type: 'do', title: 'La primera división', cell: 'I2',
        text: '<p>En <b>I2</b> escribí <code>=G2/G23</code> y apretá <kbd>Enter</kbd>.</p>', hints: ['La barra / es dividir.'], showTargets: ['I2'],
        check: c => { if (c.f('I2') && near(c.v('I2'), 6000 / 156500) && /G2\b/i.test(c.raw('I2').replace(/\$/g, '')) && /G\$?23/i.test(c.raw('I2'))) return true; return c.editedAt('I2') ? `Da ${c.t('I2')}. Tiene que ser <code>=G2/G23</code>.` : false; },
        solve: async d => { await d.enter('I2', '=G2/G23'); } },
      { type: 'do', title: 'Copiala hacia abajo', cell: 'I2',
        text: '<p>Arrastrá el controlador de relleno de <b>I2</b> hasta <b>I21</b>. ¿Qué pasa?</p>',
        hints: ['Seleccioná I2 y arrastrá el cuadradito verde hasta la fila 21 (o hacé doble clic en él).'], show: [S.fill],
        check: c => (!c.m.isEmpty(20, 8) && c.f('I21')) ? true : false,
        ok: c => c.v('I3') instanceof F.XErr ? '¡Ups! Aparecieron errores <b>#¡DIV/0!</b>. Hacé clic en I3 y mirá la barra de fórmulas: dice <code>=G3/G24</code>. El total "se corrió" a G24, que está vacía, y dividir por una celda vacía es dividir por cero.' : 'Copiaste la fórmula. Como ya usaste $, el total quedó fijo. ¡Te adelantaste!',
        solve: async d => { await d.cell('I2'); await d.fill('I21'); } },
      { type: 'do', title: 'Fijá el total con $', cell: 'I2',
        text: '<p>Para que <b>G23</b> no se mueva al copiar, se le ponen signos <code>$</code>: <code>$G$23</code>.</p><p>Seleccioná <b>I2</b>, escribí <code>=G2/$G$23</code> y apretá <kbd>Enter</kbd>.</p>',
        tip: 'Atajo genial (igual en Excel real): mientras escribís la fórmula, dejá el cursor sobre G23 y apretá <kbd>F4</kbd>. Excel agrega los $ solo. En algunas notebooks es <kbd>Fn</kbd>+<kbd>F4</kbd>.',
        hints: ['El $ se escribe con Mayús + 4.', 'Va un $ antes de la letra y otro antes del número: $G$23.'], showTargets: ['I2'],
        check: c => { const raw = c.raw('I2').toUpperCase(); if (c.f('I2') && /(\$G\$23|G\$23)/.test(raw) && near(c.v('I2'), 6000 / 156500)) return true; if (!c.editedAt('I2')) return false; if (/\$G23/.test(raw)) return 'Casi: con <code>$G23</code> se fija la columna pero no la fila. Al copiar hacia abajo cambia la fila, así que necesitás <code>$G$23</code>.'; if (/G23/.test(raw)) return 'Te faltaron los <b>$</b>. Tiene que quedar <code>=G2/$G$23</code>.'; return `Revisá la fórmula: tiene que ser <code>=G2/$G$23</code>.`; },
        solve: async d => { await d.enter('I2', '=G2/$G$23'); } },
      { type: 'do', title: 'Volvé a copiar',
        text: '<p>Ahora arrastrá de nuevo <b>I2</b> hasta <b>I21</b>. ¡Chau errores!</p>',
        hints: ['Seleccioná I2 y arrastrá el cuadradito (o doble clic).'], show: [S.fill],
        check: c => { let ok = true; for (let r = 1; r <= 20; r++) { const v = c.m.value(r, 8); if (!c.m.isFormula(r, 8) || !near(v, c.m.value(r, 6) / 156500)) { ok = false; break; } } if (ok) return true; return c.a.type === 'fill' ? 'Todavía hay errores. ¿Arreglaste I2 con $G$23 antes de arrastrar? Arrastrá desde I2 hasta I21.' : false; },
        solve: async d => { await d.cell('I2'); await d.fill('I21'); } },
      { type: 'do', title: 'Formato porcentaje',
        text: '<p>Seleccioná <b>I2:I21</b> y tocá <b>%</b> (Estilo porcentual). Si querés más precisión, sumá un decimal con "Aumentar decimales".</p>',
        hints: ['El botón % está en el grupo Número de Inicio.'], show: [S.cmd('fmtPercent', 'inicio')], showTargets: ['I2:I21'],
        check: c => c.all('I2:I21', (r, cc) => c.m.style(r, cc).fmt === 'percent') ? true : (c.a.type === 'format' && c.a.what === 'numfmt' ? 'Aplicalo a todo I2:I21 con el botón <b>%</b>.' : false),
        ok: 'Ahora se lee clarito: la venta de Cami de cookies fue más del 10% de todo lo juntado.',
        solve: async d => { await d.range('I2', 'I21'); await d.cmd('fmtPercent', 'inicio'); } },
      { type: 'quiz', hints: ['Mirá cada parte por separado: G5 no tiene $, así que baja una fila. $G$23 está fijada con $.'], title: '¿Qué se mueve y qué no?', text: '<p>Si copio <code>=G5/$G$23</code> una fila más abajo, ¿qué fórmula queda?</p>',
        options: ['=G6/$G$23', '=G6/$G$24', '=G5/$G$23'], answer: 0,
        why: 'Lo que tiene <code>$</code> queda fijo; lo que no tiene, se mueve con la fila.' }
    ]
  });

  /* 8 */
  const sortCheck = (keys, extra) => c => {
    const m = c.m;
    if (rowsIntact(m) && sortedBy(m, keys)) return true;
    if (c.a.type !== 'sort') return false;
    if (!rowsIntact(m)) return 'Se mezclaron los datos: ordenaste solo una columna y ahora las vendedoras no coinciden con sus ventas. Apretá <kbd>Ctrl</kbd>+<kbd>Z</kbd> para deshacer y probá de nuevo: seleccioná <b>una sola celda</b> (no la columna entera) o elegí <b>Ampliar la selección</b>.';
    return extra ? extra(c) : 'No quedó como se pedía. Revisá la columna y el orden.';
  };
  L.push({
    id: 'ordenar', mod: 2, title: 'Ordenar datos', desc: 'De la A a la Z, de mayor a menor y con varios niveles.', mins: 7,
    setup: () => DATA.build({ total: 'value' }),
    learned: ['Para ordenar alcanza con hacer clic en <b>una celda</b> de la columna.', '<b>Datos → A→Z / Z→A</b>; en números, Z→A es de mayor a menor.', 'El botón <b>Ordenar</b> permite varios niveles.', 'Si seleccionás solo una columna, Excel avisa para que no se mezclen las filas.'],
    steps: [
      { type: 'info', title: 'Ordenar', say: 'Pongamos orden',
        text: '<p>Ordenar es acomodar las filas según una columna: de la A a la Z, o de mayor a menor.</p><p>Excel mueve <b>la fila entera</b>, así cada vendedora sigue con su producto y su total.</p>' },
      { type: 'do', title: 'Por vendedora, de A a Z',
        text: '<p>Hacé clic en <b>una sola celda</b> de la columna Vendedora (por ejemplo <b>B2</b>). Andá a la pestaña <b>Datos</b> y tocá <b>Ordenar de A a Z</b>.</p>',
        tip: 'En Excel real está en <b>Datos → Ordenar y filtrar</b> y también en <b>Inicio → Ordenar y filtrar</b>.',
        hints: ['Clic en B2 (no hace falta seleccionar toda la columna).', 'Pestaña Datos, botón con "A Z" y una flecha hacia abajo.'],
        show: [S.tab('datos'), S.cmd('sortAZ', 'datos')], showTargets: ['B2'],
        check: sortCheck([{ c: 1 }], c => { const k = c.a.keys && c.a.keys[0]; if (k && k.c !== 1) return `Ordenaste por <b>${header(c.m, k.c)}</b>. Tiene que ser por Vendedora: hacé clic primero en una celda de la columna B.`; if (k && k.desc) return 'Quedó de la Z a la A. Usá el botón <b>A→Z</b>.'; return 'No quedó ordenado por Vendedora de A a Z.'; }),
        solve: async d => { await d.cell('B2'); await d.cmd('sortAZ', 'datos'); } },
      { type: 'do', title: 'Los totales, de mayor a menor',
        text: '<p>Ahora queremos las ventas más grandes arriba. Hacé clic en una celda de la columna <b>Total</b> (G) y tocá <b>Ordenar de Z a A</b>.</p><p>En números, Z→A quiere decir de mayor a menor.</p>',
        hints: ['Clic en G2.', 'Pestaña Datos, botón "Z A" con flecha.'], show: [S.tab('datos'), S.cmd('sortZA', 'datos')], showTargets: ['G2'],
        check: sortCheck([{ c: 6, desc: true }], c => { const k = c.a.keys && c.a.keys[0]; if (k && k.c !== 6) return `Ordenaste por <b>${header(c.m, k.c)}</b>. Hacé clic en una celda de la columna Total (G) antes de ordenar.`; if (k && !k.desc) return 'Quedó de menor a mayor. Usá <b>Z→A</b> para que las más grandes queden arriba.'; return 'No quedó de mayor a menor.'; }),
        solve: async d => { await d.cell('G2'); await d.cmd('sortZA', 'datos'); } },
      { type: 'quiz', hints: ['La tabla quedó ordenada de mayor a menor: mirá la fila 2, columna Vendedora.'], title: '¿Quién ganó?', text: '<p>Mirá la primera fila. ¿Qué vendedora hizo la venta más grande?</p>',
        options: ['Cami', 'Martina', 'Valen'], answer: 0, why: 'Cami vendió 20 cookies: <b>$ 16.000</b>. ¡Primera en la lista!' },
      { type: 'do', title: 'Orden con dos niveles',
        text: '<p>Queremos agrupar por <b>Categoría</b> y, dentro de cada una, los totales de mayor a menor. Tocá el botón grande <b>Ordenar</b> (Datos). En la ventana:</p><ol><li>Ordenar por: <b>Categoría</b>, A a Z.</li><li>Tocá <b>+ Agregar nivel</b>.</li><li>Luego por: <b>Total</b>, De mayor a menor.</li><li><b>Aceptar</b>.</li></ol>',
        hints: ['Primero hacé clic en una celda de la tabla. Después Datos → Ordenar (el botón grande).', 'En la primera fila de la ventana elegí la columna Categoría. Después "+ Agregar nivel" y en la nueva fila elegí Total y "De mayor a menor".'],
        show: [S.tab('datos'), S.cmd('sortDlg', 'datos'), S.dlg('[data-sd="add"]'), S.dlg('.lvl-col'), S.dlg('.lvl-ord'), S.dok],
        check: sortCheck([{ c: 3 }, { c: 6, desc: true }], c => { if (sortedBy(c.m, [{ c: 3 }])) return 'Bien la Categoría, pero dentro de cada una los totales no van de mayor a menor. Falta el segundo nivel: <b>Luego por Total, De mayor a menor</b>.'; return 'Revisá el primer nivel: Ordenar por <b>Categoría</b>, A a Z.'; }),
        solve: async d => { await d.cell('D2'); await d.cmd('sortDlg', 'datos'); await d.dlgSet('.lvl-col[data-i="0"]', '3'); await d.dlgSet('.lvl-ord[data-i="0"]', 'asc'); await d.click('.xl-dlg [data-sd="add"]'); await d.dlgSet('.lvl-col[data-i="1"]', '6'); await d.dlgSet('.lvl-ord[data-i="1"]', 'desc'); await d.dlgOk(); } },
      { type: 'do', title: 'Ordená desde Inicio',
        text: '<p>El mismo botón está en <b>Inicio → Ordenar y filtrar</b> (a la derecha). Ordená por <b>Producto</b> de A a Z desde ahí.</p>',
        hints: ['Clic en una celda de la columna Producto (C).', 'Inicio → Ordenar y filtrar → Ordenar de A a Z.'],
        show: [S.tab('inicio'), S.cmd('ddSort', 'inicio'), S.mi('sortAZ')],
        check: sortCheck([{ c: 2 }], c => { const k = c.a.keys && c.a.keys[0]; if (k && k.c !== 2) return `Ordenaste por <b>${header(c.m, k.c)}</b>. Primero hacé clic en una celda de Producto.`; return 'Tiene que quedar por Producto de A a Z.'; }),
        solve: async d => { await d.cell('C2'); await d.menu('ddSort', 'sortAZ'); } }
    ]
  });

  /* 9 */
  const cap = s => s.split(',').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(', ');
  const fvals = (c, col) => { const f = c.m.filter; const cr = f && f.crit[col]; return cr && cr.vals ? cr.vals.slice().sort().join(',') : null; };
  L.push({
    id: 'filtros', mod: 2, title: 'Filtros', desc: 'Mostrá solo lo que te interesa: por texto, por varios valores y por números.', mins: 9,
    setup: () => DATA.build({ total: 'value' }),
    learned: ['<b>Datos → Filtro</b> agrega flechitas ▼ a los encabezados (<kbd>Ctrl</kbd>+<kbd>Mayús</kbd>+<kbd>L</kbd>).', 'Filtrar <b>esconde</b> filas, no las borra.', 'Se pueden combinar filtros en varias columnas.', '<b>Filtros de número</b> permite "mayor que", "entre", etc.', 'La barra de estado dice cuántos registros se encontraron.'],
    steps: [
      { type: 'info', title: 'Filtrar', say: 'Esto es de mis favoritos',
        text: '<p>Filtrar es mostrar solo las filas que te interesan. Las otras se <b>esconden</b>, no se borran.</p><p>Te vas a dar cuenta porque los números de fila quedan salteados y en azul.</p>' },
      { type: 'do', title: 'Activá el filtro',
        text: '<p>Hacé clic en cualquier celda de la tabla y tocá <b>Datos → Filtro</b> (el embudo). Van a aparecer flechitas ▼ en los encabezados.</p>',
        tip: 'Atajo en Excel real: <kbd>Ctrl</kbd> + <kbd>Mayús</kbd> + <kbd>L</kbd>.',
        hints: ['Clic en cualquier celda con datos, por ejemplo A2.', 'Pestaña Datos → botón Filtro.'], show: [S.tab('datos'), S.cmd('filter', 'datos')],
        check: c => { const f = c.m.filter; if (f && f.r1 === 0 && f.c1 === 0 && f.c2 === 7 && f.r2 === 20) return true; if (f && c.a.type === 'filter') return `El filtro quedó en ${rangeAddr(f)}. Desactivalo (Datos → Filtro) y probá con una sola celda de la tabla seleccionada.`; return false; },
        solve: async d => { await d.cell('A2'); await d.cmd('filter', 'datos'); } },
      { type: 'do', title: 'Solo las ventas de Sofi',
        text: '<p>Tocá la flechita ▼ de <b>Vendedora</b>. Destildá <b>(Seleccionar todo)</b>, tildá solo <b>Sofi</b> y tocá <b>Aceptar</b>.</p>',
        hints: ['La flechita está en la celda B1, a la derecha de "Vendedora".', 'Primero destildá "(Seleccionar todo)" para que se destilden todas. Después tildá Sofi.'],
        show: [S.fbtn('B'), S.fall, S.fkey('sofi'), S.fok],
        check: c => { const v = fvals(c, 1); if (v === 'sofi') return true; if (c.a.type === 'filter' && c.a.col === 1 && v) return `Quedaron tildadas: ${cap(v)}. Tiene que quedar solo <b>Sofi</b>.`; if (c.a.type === 'filter' && c.a.col !== undefined && c.a.col !== 1) return `Filtraste la columna ${header(c.m, c.a.col)}. Usá la flechita de <b>Vendedora</b>.`; return false; },
        solve: async d => { await d.filterBtn('B'); await d.filterPick(['sofi']); } },
      { type: 'quiz', title: 'Contá', text: '<p>¿Cuántas ventas hizo Sofi?</p>', options: ['4', '3', '5'], answer: 0, show: [S.stf],
        why: 'Lo dice la barra de estado: <b>"Se encontraron 4 de 20 registros"</b>.' },
      { type: 'do', title: 'Borrá ese filtro',
        text: '<p>Tocá el embudo de <b>Vendedora</b> y elegí <b>Borrar filtro de "Vendedora"</b>.</p>',
        hints: ['Ahora la flechita de Vendedora es un embudito: tocalo.'], show: [S.fbtn('B'), S.mi('f:clear')],
        check: c => { const f = c.m.filter; return f && !f.crit[1] ? true : false; },
        solve: async d => { await d.filterBtn('B'); await d.click('.fmenu [data-cmd="f:clear"]'); } },
      { type: 'do', title: 'Dos productos a la vez',
        text: '<p>En <b>Producto</b> dejá tildados solo <b>Brownies</b> y <b>Cookies</b>.</p>',
        hints: ['Flechita de Producto → destildá (Seleccionar todo) → tildá Brownies y Cookies → Aceptar.'],
        show: [S.fbtn('C'), S.fall, S.fkey('brownies'), S.fkey('cookies'), S.fok],
        check: c => { const v = fvals(c, 2); if (v === 'brownies,cookies') return true; if (c.a.type === 'filter' && c.a.col === 2) return 'Tienen que quedar tildados <b>Brownies</b> y <b>Cookies</b>, y nada más.'; return false; },
        solve: async d => { await d.filterBtn('C'); await d.filterPick(['brownies', 'cookies']); } },
      { type: 'do', title: 'Sumá otro filtro',
        text: '<p>Sin borrar el anterior, en <b>Pago</b> dejá solo <b>Efectivo</b>. Los filtros se combinan: vas a ver brownies y cookies pagados en efectivo.</p>',
        hints: ['Usá la flechita de la columna Pago (H1).'], show: [S.fbtn('H'), S.fall, S.fkey('efectivo'), S.fok],
        check: c => { const p = fvals(c, 2), q = fvals(c, 7); if (p === 'brownies,cookies' && q === 'efectivo') return true; if (c.a.type === 'filter') { if (p !== 'brownies,cookies') return 'Se perdió el filtro de Producto. Volvé a dejar Brownies y Cookies.'; if (c.a.col === 7) return 'En Pago tiene que quedar solo <b>Efectivo</b>.'; } return false; },
        solve: async d => { await d.filterBtn('H'); await d.filterPick(['efectivo']); } },
      { type: 'quiz', title: 'Filtros combinados', text: '<p>¿Cuántas filas quedaron visibles?</p>', options: ['5', '7', '3'], answer: 0, show: [S.stf],
        why: 'Brownies o Cookies <b>y además</b> Efectivo: 5 ventas.' },
      { type: 'do', title: 'Borrá todos los filtros',
        text: '<p>Para sacar todos los filtros de una: <b>Datos → Borrar</b> (el embudo con la X roja).</p>',
        hints: ['Está en la pestaña Datos, a la derecha del botón Filtro.'], show: [S.tab('datos'), S.cmd('filterClear', 'datos')],
        check: c => { const f = c.m.filter; return f && !Object.keys(f.crit).length ? true : (!f && c.a.type === 'filter' ? 'Apagaste el filtro entero. Está bien, pero para este paso volvé a encenderlo (Datos → Filtro) y probá el botón <b>Borrar</b>.' : false); },
        solve: async d => { await d.cmd('filterClear', 'datos'); } },
      { type: 'do', title: 'Filtro de número',
        text: '<p>Mostrá las ventas de más de $10.000: flechita de <b>Total</b> → <b>Filtros de número</b> → <b>Mayor que...</b> → escribí <b>10000</b> → Aceptar.</p>',
        hints: ['La flechita está en G1.', 'En el menú, pasá por "Filtros de número" y elegí "Mayor que...".', 'Escribí 10000 sin signo $ ni puntos.'],
        show: [S.fbtn('G'), S.mi('f:sub'), S.mi('f:op:gt'), S.dlg('.cf-v1'), S.dok],
        check: c => { const f = c.m.filter; const cr = f && f.crit[6]; if (cr && cr.kind === 'num' && (cr.op === 'gt' || cr.op === 'gte') && +cr.v1 === 10000) return true; if (c.a.type === 'filter' && c.a.col === 6 && cr) { if (cr.vals) return 'Usá <b>Filtros de número → Mayor que...</b> en vez de tildar valores.'; if (+cr.v1 !== 10000) return `Escribiste ${cr.v1}. Tiene que ser 10000.`; return 'Elegí la condición <b>es mayor que</b>.'; } return false; },
        solve: async d => { await d.filterBtn('G'); await d.click('.fmenu [data-cmd="f:sub"]'); await d.click('.fmenu [data-cmd="f:op:gt"]'); await d.dlgSet('.cf-v1', '10000'); await d.dlgOk(); } },
      { type: 'quiz', title: 'Ventas grandes', text: '<p>¿Cuántas ventas superaron los $10.000?</p>', options: ['5', '4', '6'], answer: 0, show: [S.stf],
        why: '¡5 ventas de más de $10.000! Dos de cookies, dos de brownies y una de velas.' },
      { type: 'do', title: 'Apagá los filtros',
        text: '<p>Tocá de nuevo <b>Datos → Filtro</b> para sacar las flechitas. Todas las filas vuelven a aparecer.</p>',
        hints: ['Es el mismo botón que usaste para activarlo.'], show: [S.tab('datos'), S.cmd('filter', 'datos')],
        check: c => !c.m.filter ? true : false,
        solve: async d => { await d.cmd('filter', 'datos'); } }
    ]
  });

  /* 10 */
  const cfRule = (c, type, range) => c.m.cf.find(x => x.type === type && isRange(x, range));
  const lastCf = c => c.m.cf[c.m.cf.length - 1];
  function cfStep(o) {
    return {
      type: 'do', title: o.title, text: o.text, tip: o.tip, hints: o.hints, showTargets: [o.range],
      show: [S.tab('inicio'), S.cmd('ddCf', 'inicio'), S.mi(o.menu), S.mi('cf:' + o.type), S.dlg('.cf-v1'), S.dlg('.cf-st'), S.dok],
      check: c => {
        const r = c.m.cf.find(x => x.type === o.type && isRange(x, o.range) && o.val(x) && (!o.st || x.st === o.st));
        if (r) return true;
        if (c.a.type !== 'cf' || c.a.clear) return false;
        const x = lastCf(c); if (!x) return false;
        if (x.type !== o.type) return `Esa regla no es "${o.label}". Deshacé con <kbd>Ctrl</kbd>+<kbd>Z</kbd> y elegí <b>${o.label}</b>.`;
        if (!isRange(x, o.range)) return `La regla quedó en ${rangeAddr(x)}. Tiene que ser <b>${o.range}</b>. Deshacé con <kbd>Ctrl</kbd>+<kbd>Z</kbd>, seleccioná bien y repetí.`;
        if (!o.val(x)) return o.valMsg(x);
        if (o.st && x.st !== o.st) return `Casi: elegí el formato <b>${Model.CF_STYLES[o.st].label}</b>. Deshacé con <kbd>Ctrl</kbd>+<kbd>Z</kbd> y probá de nuevo.`;
        return false;
      },
      solve: o.solve
    };
  }
  L.push({
    id: 'condicional', mod: 2, title: 'Formato condicional', desc: 'Que Excel pinte solo las celdas que cumplen una regla.', mins: 8,
    setup: () => DATA.build({ total: 'value' }),
    learned: ['<b>Inicio → Formato condicional</b> pinta celdas según reglas.', 'Reglas: mayor que, menor que, texto que contiene, duplicados...', '<b>Barras de datos</b> dibujan mini gráficos adentro de las celdas.', 'Si los datos cambian, los colores se actualizan solos.', 'Las reglas se borran desde <b>Borrar reglas</b>.'],
    steps: [
      { type: 'info', title: 'Pintar automáticamente', say: 'Colores que se ponen solos',
        text: '<p>El <b>formato condicional</b> pinta celdas automáticamente según una regla. Por ejemplo: "pintá de verde los totales mayores a 10.000".</p><p>Lo mejor: si un dato cambia, el color se actualiza solo.</p>' },
      cfStep({ title: 'Totales grandes en verde', type: 'gt', label: 'Es mayor que', range: 'G2:G21', menu: 'cfm:hl', st: 'green',
        text: '<p>Seleccioná <b>G2:G21</b>. Andá a <b>Inicio → Formato condicional → Resaltar reglas de celdas → Es mayor que...</b></p><p>Escribí <b>10000</b>, elegí <b>Relleno verde con texto verde oscuro</b> y Aceptar.</p>',
        tip: 'En Excel real el menú es idéntico. Cuando escribís el valor, Excel ya te muestra cómo va a quedar.',
        hints: ['Primero seleccioná de G2 a G21 (solo los totales, sin el título).', 'Formato condicional está en Inicio, grupo Estilos. Pasá el mouse por "Resaltar reglas de celdas".', 'En la ventana: 10000 en la cajita y en "con" elegí el verde.'],
        val: x => +x.v1 === 10000, valMsg: x => `Pusiste ${x.v1}. Tiene que ser 10000. Deshacé con <kbd>Ctrl</kbd>+<kbd>Z</kbd> y repetí.`,
        solve: async d => { await d.range('G2', 'G21'); await d.menu('ddCf', 'cfm:hl', 'cf:gt'); await d.dlgSet('.cf-v1', '10000'); await d.dlgSet('.cf-st', 'green'); await d.dlgOk(); } }),
      cfStep({ title: 'Cantidades chicas en rojo', type: 'lt', label: 'Es menor que', range: 'E2:E21', menu: 'cfm:hl', st: 'red',
        text: '<p>Seleccioná <b>E2:E21</b> (Cantidad) y usá <b>Resaltar reglas de celdas → Es menor que...</b> con <b>3</b> y <b>Relleno rojo claro con texto rojo oscuro</b>.</p>',
        hints: ['Es como el paso anterior pero con "Es menor que".', 'El formato rojo es el primero de la lista.'],
        val: x => +x.v1 === 3, valMsg: x => `Pusiste ${x.v1}. Tiene que ser 3.`,
        solve: async d => { await d.range('E2', 'E21'); await d.menu('ddCf', 'cfm:hl', 'cf:lt'); await d.dlgSet('.cf-v1', '3'); await d.dlgSet('.cf-st', 'red'); await d.dlgOk(); } }),
      cfStep({ title: 'Texto que contiene', type: 'text', label: 'Texto que contiene', range: 'H2:H21', menu: 'cfm:hl', st: 'yellow',
        text: '<p>En <b>H2:H21</b> (Pago) resaltá las celdas que contienen <b>Transferencia</b> con <b>Relleno amarillo con texto amarillo oscuro</b>.</p>',
        hints: ['Resaltar reglas de celdas → Texto que contiene...', 'Escribí Transferencia y elegí el amarillo.'],
        val: x => low(x.v1) === 'transferencia', valMsg: x => `Escribiste "${x.v1}". Tiene que ser <b>Transferencia</b>.`,
        solve: async d => { await d.range('H2', 'H21'); await d.menu('ddCf', 'cfm:hl', 'cf:text'); await d.dlgSet('.cf-v1', 'Transferencia'); await d.dlgSet('.cf-st', 'yellow'); await d.dlgOk(); } }),
      { type: 'do', title: 'Barras de datos',
        text: '<p>Seleccioná <b>E2:E21</b> y elegí <b>Formato condicional → Barras de datos</b> con el color que quieras. ¡Cada celda tiene su mini gráfico!</p>',
        hints: ['Formato condicional → Barras de datos → elegí un color.'], showTargets: ['E2:E21'],
        show: [S.tab('inicio'), S.cmd('ddCf', 'inicio'), S.mi('cfm:bar')],
        check: c => cfRule(c, 'bar', 'E2:E21') ? true : (c.a.type === 'cf' && c.a.rule === 'bar' ? `Las barras quedaron en ${c.a.range}. Tienen que ir en E2:E21.` : false),
        solve: async d => { await d.range('E2', 'E21'); await d.menu('ddCf', 'cfm:bar', 'cf:bar:#F28BB5'); } },
      { type: 'do', title: 'Es automático', cell: 'E10',
        text: '<p>Valen vendió 1 vela (celda <b>E10</b>, en rojo). En realidad fueron <b>5</b>: cambiá E10 por 5. ¿Ves? Deja de estar en rojo sola.</p>',
        hints: ['Seleccioná E10, escribí 5 y Enter.'], showTargets: ['E10'],
        check: c => c.v('E10') === 5 ? true : (c.editedAt('E10') ? 'E10 tiene que quedar en <b>5</b>.' : false),
        ok: '¡Viste! La regla se fija sola cada vez que cambian los datos. No hay que volver a pintar nada.',
        solve: async d => { await d.enter('E10', '5'); } },
      { type: 'do', title: 'Borrar reglas',
        text: '<p>Seleccioná <b>H2:H21</b> y andá a <b>Formato condicional → Borrar reglas → Borrar reglas de las celdas seleccionadas</b>.</p>',
        hints: ['Primero seleccioná H2:H21 (la columna Pago).', 'Es la última opción del menú de Formato condicional.'], showTargets: ['H2:H21'],
        show: [S.tab('inicio'), S.cmd('ddCf', 'inicio'), S.mi('cfm:clear'), S.mi('cf:clearSel')],
        check: c => { const g = parseRange('H2:H21'); const left = c.m.cf.some(x => !(x.r2 < g.r1 || x.r1 > g.r2 || x.c2 < g.c1 || x.c1 > g.c2)); if (!left && c.m.cf.length) return true; if (c.a.type === 'cf' && c.a.clear === 'all') return 'Borraste las reglas de <b>toda</b> la hoja. Apretá <kbd>Ctrl</kbd>+<kbd>Z</kbd> y elegí la opción de las <b>celdas seleccionadas</b>.'; if (c.a.type === 'cf' && c.a.clear === 'sel' && left) return 'Seguís teniendo reglas en H2:H21. ¿Seleccionaste ese rango antes de borrar?'; return false; },
        solve: async d => { await d.range('H2', 'H21'); await d.menu('ddCf', 'cfm:clear', 'cf:clearSel'); } },
      { type: 'quiz', hints: ['Acordate de la regla que creaste: todo lo que sea mayor que 10000. ¿20000 la cumple?'], title: 'Pensalo', text: '<p>Si un total cambia a <b>20000</b>, ¿qué pasa con su color?</p>',
        options: ['Se pinta de verde solo', 'Hay que pintarlo a mano', 'Se pinta de rojo'], answer: 0,
        why: 'La regla "mayor que 10000" se revisa siempre. Por eso es mucho mejor que pintar a mano.' }
    ]
  });

  /* 11 */
  const COUNTS = [4, 4, 3, 3, 3, 3], SUMS = [31100, 29800, 23900, 26500, 24500, 20700];
  L.push({
    id: 'condiciones', mod: 3, title: 'Funciones con condiciones', desc: 'SI, CONTAR.SI y SUMAR.SI para armar un resumen por vendedora.', mins: 10,
    setup: () => {
      const m = DATA.build({ total: 'formula' });
      const hs = { b: true, fill: '#C6E8D3', align: 'center' };
      m.setRaw(0, 8, '¿Gran venta?'); m.setStyle(0, 8, hs); m.colW[8] = 104;
      [['Vendedora', 10], ['Ventas', 11], ['Total $', 12]].forEach(([t, c]) => { m.setRaw(0, c, t); m.setStyle(0, c, { b: true, fill: '#F8BBD0', align: 'center' }); });
      DATA.NAMES.forEach((n, i) => { m.setRaw(i + 1, 10, n); m.setStyle(i + 1, 12, { fmt: 'currency', dec: 0 }); });
      m.setRaw(8, 10, 'Ventas > $10.000'); m.setStyle(8, 10, { b: true });
      m.colW[10] = 122; m.colW[12] = 96;
      return m;
    },
    learned: ['<code>=SI(prueba;"sí";"no")</code> elige qué mostrar.', 'Los textos dentro de fórmulas van <b>entre comillas</b>.', '<code>CONTAR.SI(rango;criterio)</code> cuenta con condición.', '<code>SUMAR.SI(rango;criterio;rango_suma)</code> suma con condición.', 'Usá <code>$</code> en los rangos para copiar la fórmula hacia abajo.'],
    steps: [
      { type: 'info', title: 'La función SI', say: 'Excel también sabe decidir',
        text: '<p><code>=SI(prueba; valor_si_verdadero; valor_si_falso)</code></p><p>Excel hace una pregunta (por ejemplo: ¿G2 es mayor o igual a 8000?) y según la respuesta muestra una cosa u otra.</p><p>En Excel en español las partes se separan con <b>punto y coma ;</b></p>',
        tip: 'Si tu Excel está en inglés o con configuración de EE.UU., el separador es la coma: <code>=IF(G2>=8000,"Gran venta","Normal")</code>. Acá funcionan los dos.' },
      { type: 'do', title: '¿Gran venta o normal?', cell: 'I2',
        text: '<p>En <b>I2</b> escribí:</p><p><code>=SI(G2>=8000;"Gran venta";"Normal")</code></p><p>Si el total es de 8000 o más dice "Gran venta"; si no, "Normal".</p>',
        hints: ['>= quiere decir "mayor o igual".', 'Los textos van entre comillas dobles: "Gran venta".', 'Mientras escribís, abajo de la celda aparece una ayudita con las partes de la función.'],
        showTargets: ['I2'],
        check: c => { const exp = c.v('G2') >= 8000 ? 'gran venta' : 'normal'; if (c.f('I2') && hasFn(c.raw('I2'), ['SI', 'IF']) && low(c.v('I2')) === exp) return true; if (!c.editedAt('I2')) return false; if (c.a.type === 'formulaError') return 'Excel no entendió la fórmula. Lo más común: los textos van <b>entre comillas</b>, así: <code>"Gran venta"</code> y <code>"Normal"</code>.'; const v = c.v('I2'); if (v instanceof F.XErr && v.code === F.ERR.NAME) return 'Los textos dentro de una fórmula van <b>entre comillas</b>: <code>"Gran venta"</code> y <code>"Normal"</code>.'; if (low(v) === 'gran venta') return 'Salió al revés: 6000 no llega a 8000, entonces tiene que decir Normal. Revisá el orden: primero va lo que se muestra si la prueba es verdadera.'; return 'Revisá la fórmula: <code>=SI(G2>=8000;"Gran venta";"Normal")</code>.'; },
        solve: async d => { await d.enter('I2', '=SI(G2>=8000;"Gran venta";"Normal")'); } },
      { type: 'do', title: 'Copiala a todas las filas',
        text: '<p>Copiá <b>I2</b> hasta <b>I21</b> con el controlador de relleno. Probá hacer <b>doble clic</b> en el cuadradito: se rellena solo hasta el final.</p>',
        hints: ['Seleccioná I2 y hacé doble clic en el cuadradito verde de la esquina.'], show: [S.fill],
        check: c => { for (let r = 1; r <= 20; r++) { const exp = c.m.value(r, 6) >= 8000 ? 'gran venta' : 'normal'; if (low(c.m.value(r, 8)) !== exp) return c.a.type === 'fill' ? 'Faltan filas o algo no da. Tiene que llegar hasta I21.' : false; } return true; },
        ok: '¡Listo! Ahora se ve de un vistazo cuáles fueron grandes ventas.',
        solve: async d => { await d.cell('I2'); await d.dblFill(); } },
      { type: 'do', title: 'CONTAR.SI', cell: 'L2',
        text: '<p>Armemos un resumen por vendedora. En <b>L2</b> contá cuántas ventas hizo Sofi:</p><p><code>=CONTAR.SI(B2:B21;K2)</code></p><p>K2 es la celda que dice "Sofi".</p>',
        hints: ['Primero va el rango donde buscar (B2:B21) y después qué buscar (K2).'], showTargets: ['L2', 'K2'],
        check: c => (c.f('L2') && hasFn(c.raw('L2'), ['CONTAR.SI', 'COUNTIF']) && c.v('L2') === 4) ? true : (c.editedAt('L2') ? (c.f('L2') ? `Da ${c.t('L2')}. Tiene que ser <code>=CONTAR.SI(B2:B21;K2)</code>.` : 'Usá la fórmula <code>=CONTAR.SI(B2:B21;K2)</code>.') : false),
        solve: async d => { await d.enter('L2', '=CONTAR.SI(B2:B21;K2)'); } },
      { type: 'do', title: 'Copiala con el rango fijo', cell: 'L2',
        text: '<p>Si arrastrás L2 así como está, el rango B2:B21 se va a correr (B3:B22, B4:B23...).</p><p>Cambiá <b>L2</b> por <code>=CONTAR.SI($B$2:$B$21;K2)</code> y arrastrala hasta <b>L7</b>.</p>',
        tip: 'Tip: mientras escribís, poné el cursor en B2:B21 y apretá <kbd>F4</kbd> para agregar los $.',
        hints: ['Los $ van en el rango, no en K2 (K2 sí tiene que moverse: K3, K4...).', 'Después de corregir L2, arrastrá el cuadradito hasta L7.'], showTargets: ['L2:L7'],
        check: c => { const ok = COUNTS.every((n, i) => c.m.value(1 + i, 11) === n && c.m.isFormula(1 + i, 11)); const abs = /\$B\$2:\$B\$21|B\$2:B\$21/i.test(c.raw('L2')); if (ok && abs) return true; if (ok && !abs && (c.a.type === 'fill' || c.editedAt('L7'))) return 'Los números dan bien de casualidad, pero el rango se corrió (mirá L7: dice B7:B26). Corregí L2 con <code>$B$2:$B$21</code> y volvé a arrastrar.'; if (c.a.type === 'fill' && !ok) return 'Algunos números no dan. Revisá L2 y arrastrá hasta L7.'; if (c.editedAt('L2') && !abs) return 'Te faltan los $ en el rango: <code>$B$2:$B$21</code>.'; return false; },
        solve: async d => { await d.enter('L2', '=CONTAR.SI($B$2:$B$21;K2)'); await d.cell('L2'); await d.fill('L7'); } },
      { type: 'do', title: 'SUMAR.SI', cell: 'M2',
        text: '<p>¿Cuánta plata juntó cada una? En <b>M2</b> escribí:</p><p><code>=SUMAR.SI($B$2:$B$21;K2;$G$2:$G$21)</code></p><p>y arrastrala hasta <b>M7</b>.</p>',
        hints: ['Tiene tres partes: dónde buscar ($B$2:$B$21), qué buscar (K2) y qué sumar ($G$2:$G$21).'], showTargets: ['M2:M7'],
        check: c => { const ok = SUMS.every((n, i) => c.m.value(1 + i, 12) === n && c.m.isFormula(1 + i, 12)); const abs = /\$/.test(c.raw('M2')); if (ok && abs) return true; if (ok && !abs && c.a.type === 'fill') return 'Dan bien, pero usá <code>$</code> en los rangos para que no se corran: <code>$B$2:$B$21</code> y <code>$G$2:$G$21</code>.'; if (c.editedAt('M2') && c.v('M2') !== 31100) return `Da ${c.t('M2')}. Revisá las tres partes de la fórmula.`; if (c.a.type === 'fill' && !ok) return 'Algunos totales no dan. Revisá M2 y arrastrá hasta M7.'; return false; },
        solve: async d => { await d.enter('M2', '=SUMAR.SI($B$2:$B$21;K2;$G$2:$G$21)'); await d.cell('M2'); await d.fill('M7'); } },
      { type: 'quiz', hints: ['Mirá la columna de plata de tu resumen, no la de cantidad de ventas, y buscá el número más alto.'], title: 'La reina de las ventas', text: '<p>Mirá tu resumen. ¿Qué vendedora juntó más plata?</p>',
        options: ['Sofi', 'Martina', 'Cami'], answer: 0, why: '<b>Sofi</b> juntó $ 31.100. ¡Bien ahí, Sofi!' },
      { type: 'do', title: 'Contar con un número', cell: 'L9',
        text: '<p>En <b>L9</b> contá cuántas ventas superaron los $10.000:</p><p><code>=CONTAR.SI(G2:G21;">10000")</code></p><p>Ojo: cuando la condición tiene un signo, va <b>entre comillas</b>.</p>',
        hints: ['Las comillas envuelven todo: el signo y el número, así: ">10000".'], showTargets: ['L9'],
        check: c => { if (c.a.type === 'formulaError' && c.a.addr === 'L9') return 'Cuando la condición tiene un signo (como &gt;), va entre comillas: <code>"&gt;10000"</code>.'; return (c.f('L9') && hasFn(c.raw('L9'), ['CONTAR.SI', 'COUNTIF']) && c.v('L9') === 5) ? true : (c.editedAt('L9') ? `Da ${c.t('L9')}. Revisá: <code>=CONTAR.SI(G2:G21;">10000")</code>.` : false); },
        solve: async d => { await d.enter('L9', '=CONTAR.SI(G2:G21;">10000")'); } }
    ]
  });

  /* 12 */
  L.push({
    id: 'graficos', mod: 3, title: 'Gráficos', desc: 'Convertí tu resumen en un gráfico de columnas y uno circular.', mins: 6,
    setup: () => {
      const m = DATA.build({ total: 'value' });
      m.setRaw(0, 9, 'Vendedora'); m.setRaw(0, 10, 'Total $');
      m.setStyle(0, 9, { b: true, fill: '#F8BBD0', align: 'center' }); m.setStyle(0, 10, { b: true, fill: '#F8BBD0', align: 'center' });
      DATA.NAMES.forEach((n, i) => { m.setRaw(i + 1, 9, n); m.setRaw(i + 1, 10, String(SUMS[i])); m.setStyle(i + 1, 10, { fmt: 'currency', dec: 0 }); });
      m.colW[9] = 92; m.colW[10] = 92;
      return m;
    },
    learned: ['Seleccioná los datos (con títulos) y usá <b>Insertar → Gráficos</b>.', 'Columnas o barras sirven para comparar.', 'Circular sirve para mostrar partes de un total.', 'El gráfico se actualiza solo si cambian los datos.'],
    steps: [
      { type: 'info', title: 'Un dibujo vale más que mil celdas', say: 'Hora de hacerlo visual',
        text: '<p>En <b>J1:K7</b> tenés el total que juntó cada vendedora. Con un gráfico se entiende al toque quién vendió más.</p>', showTargets: ['J1:K7'] },
      { type: 'do', title: 'Seleccioná los datos',
        text: '<p>Seleccioná <b>J1:K7</b>, incluyendo los títulos "Vendedora" y "Total $".</p>',
        hints: ['Clic en J1 y arrastrá hasta K7.'], showTargets: ['J1:K7'],
        check: c => c.selIs('J1:K7') ? true : (c.a.type === 'select' && !c.single() ? `Seleccionaste ${rangeAddr(c.sel)}. Tiene que ser de J1 a K7.` : false),
        solve: async d => { await d.range('J1', 'K7'); } },
      { type: 'do', title: 'Gráfico de columnas',
        text: '<p>Andá a la pestaña <b>Insertar</b> y tocá <b>Columnas</b>.</p>',
        tip: 'En Excel real está en <b>Insertar → Gráficos</b>. También existe "Gráficos recomendados", que te sugiere uno según tus datos.',
        hints: ['La pestaña Insertar está al lado de Inicio.'], show: [S.tab('insertar'), S.cmd('chart:column', 'insertar')],
        check: c => { const ch = c.m.charts.find(x => x.type === 'column' && x.c1 === 9 && x.c2 === 10 && x.r2 === 6 && x.r1 <= 1); if (ch) return true; const last = c.m.charts[c.m.charts.length - 1]; if (c.a.type === 'chart' && last) return last.type !== 'column' ? 'Ese no es el de columnas. Borralo con la ✕ de su esquina y elegí <b>Columnas</b>.' : `El gráfico usa ${rangeAddr(last)}. Borralo (✕) y probá de nuevo con J1:K7 seleccionado.`; return false; },
        solve: async d => { await d.range('J1', 'K7'); await d.cmd('chart:column', 'insertar'); } },
      { type: 'do', title: 'Cambiá el título',
        text: '<p>Hacé clic en el título del gráfico ("Total $"), borralo y escribí <b>Ventas por vendedora</b>. Apretá <kbd>Enter</kbd>.</p>',
        hints: ['El título está arriba del gráfico. Un clic y ya podés escribir.'], show: ['.xl [data-chtitle]'],
        check: c => c.m.charts.some(x => low(x.title).length > 2 && low(x.title) !== 'total $' && low(x.title) !== 'título del gráfico') ? true : false,
        solve: async d => { await d.chartTitle('Ventas por vendedora'); } },
      { type: 'do', title: 'Se actualiza solo', cell: 'K7',
        text: '<p>Juli vendió un montón el fin de semana. Cambiá su total (<b>K7</b>) a <b>40000</b> y mirá cómo crece su columna.</p>',
        hints: ['Seleccioná K7, escribí 40000 y Enter. Si el gráfico tapa la celda, movelo arrastrándolo desde su barra de arriba.'], showTargets: ['K7'],
        check: c => c.v('K7') === 40000 ? true : (c.editedAt('K7') ? 'K7 tiene que quedar en <b>40000</b>.' : false),
        ok: '¡Ahora Juli es la que más vendió! El gráfico siempre muestra los datos actuales.',
        solve: async d => { await d.enter('K7', '40000'); } },
      { type: 'do', title: 'Gráfico circular',
        text: '<p>Seleccioná otra vez <b>J1:K7</b> e insertá un gráfico <b>Circular</b>. Muestra qué parte del total aportó cada una.</p><p>Si se superponen, arrastrá un gráfico desde su barra de arriba.</p>',
        hints: ['Insertar → Circular.'], show: [S.tab('insertar'), S.cmd('chart:pie', 'insertar')],
        check: c => c.m.charts.some(x => x.type === 'pie') ? true : false,
        solve: async d => { await d.range('J1', 'K7'); await d.cmd('chart:pie', 'insertar'); } },
      { type: 'quiz', hints: ['Imaginá una torta cortada en porciones: cada porción es una parte del total.'], title: '¿Cuál conviene?', text: '<p>¿Qué gráfico conviene para mostrar <b>partes de un total</b> (por ejemplo, qué porcentaje aportó cada vendedora)?</p>',
        options: ['Circular', 'Líneas', 'Ninguno'], answer: 0,
        why: 'El circular (o de torta) muestra porciones de un total. Líneas sirve para ver cómo algo cambia en el tiempo, y columnas o barras para comparar.' }
    ]
  });

  /* 13 */
  L.push({
    id: 'desafio', mod: 3, title: 'Desafío final', desc: 'Usá todo lo que aprendiste para dejar la planilla perfecta.', mins: 10, final: true,
    setup: () => {
      const m = DATA.build({ total: 'empty', styled: false });
      m.setRaw(22, 5, 'TOTAL'); m.setStyle(22, 5, { b: true, align: 'right' }); m.setStyle(22, 6, { fmt: 'currency', dec: 0, fill: '#FFF8E1', b: true });
      m.setRaw(24, 5, 'Comida'); m.setStyle(24, 5, { b: true, align: 'right' }); m.setStyle(24, 6, { fmt: 'currency', dec: 0, fill: '#FFF8E1' });
      return m;
    },
    learned: ['Fórmulas y controlador de relleno.', 'Funciones SUMA y SUMAR.SI.', 'Formato de encabezados.', 'Ordenar, filtrar y formato condicional.'],
    steps: [
      { type: 'info', title: '¡Último desafío!', say: 'Confío en vos',
        text: '<p>Es hora de mostrar todo lo que aprendiste. Esta vez las instrucciones son cortitas y no te digo dónde está cada botón.</p><p>Si te trabás, las pistas siguen ahí.</p>' },
      { type: 'do', title: 'Totales de cada venta',
        text: '<p>Calculá el <b>Total</b> de cada venta (G2:G21 = Cantidad × Precio) con una fórmula y el controlador de relleno.</p>',
        hints: ['En G2: =E2*F2', 'Después arrastrá el cuadradito de G2 hasta G21 (o doble clic).'], showTargets: ['G2:G21'],
        check: c => totalsOk(c.m) ? true : (c.a.type === 'fill' ? 'Faltan filas: tiene que llegar hasta G21.' : (c.editedAt('G2') && !(c.f('G2') && c.v('G2') === 6000) ? 'En G2 va <code>=E2*F2</code>.' : false)),
        solve: async d => { await d.enter('G2', '=E2*F2'); await d.cell('G2'); await d.fill('G21'); } },
      fnStep({ title: 'Total general', cell: 'G23', fn: ['SUMA', 'SUM'], expect: 156500, solution: '=SUMA(G2:G21)',
        text: '<p>En <b>G23</b> calculá con una función cuánto se juntó en total.</p>', hints: ['Es la función de sumar.', '=SUMA(G2:G21)'] }),
      { type: 'do', title: 'Encabezados lindos',
        text: '<p>Poné los encabezados <b>A1:H1</b> en negrita y con color de relleno.</p>',
        hints: ['Seleccioná A1:H1. Negrita es la N y el relleno es el balde (Inicio).'], showTargets: ['A1:H1'],
        check: c => c.all('A1:H1', (r, cc) => c.m.style(r, cc).b && c.m.style(r, cc).fill) ? true : false,
        solve: async d => { await d.range('A1', 'H1'); await d.cmd('bold', 'inicio'); await d.cmd('fillApply', 'inicio'); } },
      { type: 'do', title: 'Ordená',
        text: '<p>Ordená la tabla por <b>Total</b>, de mayor a menor.</p>',
        hints: ['Hacé clic en una celda de la columna Total.', 'Datos → Z→A.'],
        check: sortCheck([{ c: 6, desc: true }], c => 'Tiene que quedar por <b>Total</b> de mayor a menor (Z→A).'),
        solve: async d => { await d.cell('G2'); await d.cmd('sortZA', 'datos'); } },
      { type: 'do', title: 'Resaltá',
        text: '<p>Con formato condicional, resaltá (del color que quieras) los totales <b>mayores a 8000</b>.</p>',
        hints: ['Seleccioná G2:G21.', 'Inicio → Formato condicional → Resaltar reglas de celdas → Es mayor que...'], showTargets: ['G2:G21'],
        check: c => { const r = c.m.cf.find(x => x.type === 'gt' && +x.v1 === 8000 && x.c1 <= 6 && x.c2 >= 6 && x.r1 <= 1 && x.r2 >= 20); if (r) return true; const x = lastCf(c); if (c.a.type === 'cf' && x && !c.a.clear) { if (x.type !== 'gt') return 'Usá la regla <b>Es mayor que...</b>.'; if (+x.v1 !== 8000) return `Pusiste ${x.v1}. Tiene que ser 8000.`; return `La regla quedó en ${rangeAddr(x)}. Tiene que cubrir G2:G21.`; } return false; },
        solve: async d => { await d.range('G2', 'G21'); await d.menu('ddCf', 'cfm:hl', 'cf:gt'); await d.dlgSet('.cf-v1', '8000'); await d.dlgOk(); } },
      { type: 'do', title: 'Filtrá',
        text: '<p>Filtrá la tabla para ver solo la categoría <b>Comida</b>.</p>',
        hints: ['Datos → Filtro.', 'Flechita de Categoría → dejá solo Comida.'],
        check: c => { const v = fvals(c, 3); if (v === 'comida') return true; if (c.a.type === 'filter' && c.a.col === 3) return 'En Categoría tiene que quedar solo <b>Comida</b>.'; return false; },
        solve: async d => { if (!d.xl.m.filter) { await d.cell('A2'); await d.cmd('filter', 'datos'); } await d.filterBtn('D'); await d.filterPick(['comida']); } },
      fnStep({ title: 'Total de comida', cell: 'G25', fn: ['SUMAR.SI', 'SUMIF'], expect: 76000, solution: '=SUMAR.SI(D2:D21;"Comida";G2:G21)', wrongFns: { 'SUMA': 'SUMA suma todo, incluso lo que está escondido por el filtro. Usá <code>SUMAR.SI</code> con la condición "Comida".' },
        text: '<p>En <b>G25</b> calculá con <b>SUMAR.SI</b> cuánto vendió la categoría Comida.</p>',
        hints: ['=SUMAR.SI(dónde buscar; qué buscar; qué sumar)', '=SUMAR.SI(D2:D21;"Comida";G2:G21)'],
        wrongValue: c => `Da ${c.t('G25')}. Revisá: buscá en D2:D21, el criterio es "Comida" y se suma G2:G21.` })
    ]
  });

  /* ---------- práctica libre ---------- */
  const RETOS = [
    { t: 'Ordená la tabla por Producto de A a Z.', ok: m => rowsIntact(m) && sortedBy(m, [{ c: 2 }]) },
    { t: 'Filtrá para ver solo los pagos con Transferencia.', ok: m => { const cr = m.filter && m.filter.crit[7]; return !!(cr && cr.vals && cr.vals.join() === 'transferencia'); } },
    { t: 'En E23 calculá el promedio de Cantidad con una función.', ok: m => m.isFormula(22, 4) && hasFn(m.raw(22, 4), ['PROMEDIO', 'AVERAGE']) && near(m.value(22, 4), 7.4) },
    { t: 'Resaltá los valores duplicados de la columna Vendedora.', ok: m => m.cf.some(x => x.type === 'dup' && x.c1 <= 1 && x.c2 >= 1) },
    { t: 'Insertá un gráfico (del tipo que quieras).', ok: m => m.charts.length > 0 },
    { t: 'En G24 contá con CONTAR.SI cuántas ventas fueron de la Semana 2.', ok: m => m.isFormula(23, 6) && hasFn(m.raw(23, 6), ['CONTAR.SI', 'COUNTIF']) && m.value(23, 6) === 5 },
    { t: 'En I2 usá SI para que diga "Mucho" si la cantidad es mayor a 10 y "Poco" si no.', ok: m => m.isFormula(1, 8) && hasFn(m.raw(1, 8), ['SI', 'IF']) && low(m.value(1, 8)) === (m.value(1, 4) > 10 ? 'mucho' : 'poco') },
    { t: 'Poné todos los bordes a la tabla A1:H21.', ok: m => { for (let r = 0; r <= 20; r++) for (let c = 0; c <= 7; c++) { const b = m.style(r, c).bd || {}; if (!(b.t && b.b && b.l && b.r)) return false; } return true; } }
  ];

  const MODULES = [
    { name: 'Primeros pasos', tag: 'Nivel 1', color: '#1E7B4C', bg: '#E7F4EC', desc: 'Conocé la pantalla, cargá datos y dale estilo a tu planilla.' },
    { name: 'Fórmulas y funciones', tag: 'Nivel 2', color: '#C92E66', bg: '#FFE6EF', desc: 'Hacé que Excel calcule por vos: fórmulas, relleno, SUMA, PROMEDIO y referencias fijas.' },
    { name: 'Organizar datos', tag: 'Nivel 3', color: '#5B3FD0', bg: '#F0ECFF', desc: 'Ordená, filtrá y pintá automáticamente para encontrar lo importante.' },
    { name: 'Nivel pro', tag: 'Nivel 4', color: '#A86A00', bg: '#FFF4D6', desc: 'Funciones con condiciones, gráficos y el desafío final.' }
  ];

  window.LESSONS = L; window.MODULES = MODULES; window.RETOS = RETOS;
  window.LX = { S, low, near, rowsIntact, sortedBy, cheers, hasFn };
})();

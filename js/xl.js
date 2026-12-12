/* Simulador de Excel: grilla, cinta de opciones, menús, diálogos y gráficos */
(function () {
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const { addr, colName, rangeAddr } = F;
  const HH = 24, RW = 44;

  /* ---------- íconos ---------- */
  const sv = (p, extra = '') => `<svg viewBox="0 0 20 20" aria-hidden="true" ${extra}>${p}</svg>`;
  const I = {
    undo: sv('<path d="M7 5 3 9l4 4M3.5 9H12a5 5 0 0 1 0 10h-2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'),
    redo: sv('<path d="m13 5 4 4-4 4M16.5 9H8a5 5 0 0 0 0 10h2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'),
    save: sv('<path d="M4 3h10l3 3v11H4z M7 3v4h6V3 M7 17v-5h7v5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>'),
    paste: sv('<rect x="4" y="4" width="10" height="13" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="7" y="2.5" width="4" height="3" rx="1" fill="currentColor"/><rect x="9" y="9" width="8" height="9" rx="1" fill="#fff" stroke="currentColor" stroke-width="1.5"/>'),
    cut: sv('<circle cx="6" cy="15" r="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="14" cy="15" r="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M7.5 13 14 3M12.5 13 6 3" stroke="currentColor" stroke-width="1.5"/>'),
    copy: sv('<rect x="7" y="6" width="9" height="11" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5 13H4V3h8v1" fill="none" stroke="currentColor" stroke-width="1.5"/>'),
    fill: sv('<path d="M4 10 9.5 4.5l5 5L9 15z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M15.5 12s1.5 1.8 1.5 2.8a1.5 1.5 0 0 1-3 0c0-1 1.5-2.8 1.5-2.8z" fill="currentColor"/>'),
    font: sv('<path d="M5 15 10 3l5 12M7 11h6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>'),
    borders: sv('<rect x="3" y="3" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 3v14M3 10h14" stroke="currentColor" stroke-width="1" stroke-dasharray="1.5 1.5"/>'),
    alignL: sv('<path d="M3 5h14M3 9h9M3 13h14M3 17h9" stroke="currentColor" stroke-width="1.6"/>'),
    alignC: sv('<path d="M3 5h14M5.5 9h9M3 13h14M5.5 17h9" stroke="currentColor" stroke-width="1.6"/>'),
    alignR: sv('<path d="M3 5h14M8 9h9M3 13h14M8 17h9" stroke="currentColor" stroke-width="1.6"/>'),
    decInc: sv('<text x="1" y="9" font-size="7" font-family="Segoe UI,Arial" fill="currentColor">←,0</text><text x="1" y="18" font-size="7" font-family="Segoe UI,Arial" fill="currentColor">,00</text>'),
    decDec: sv('<text x="1" y="9" font-size="7" font-family="Segoe UI,Arial" fill="currentColor">,00</text><text x="1" y="18" font-size="7" font-family="Segoe UI,Arial" fill="currentColor">→,0</text>'),
    cf: sv('<rect x="2" y="3" width="16" height="14" rx="1" fill="#fff" stroke="currentColor" stroke-width="1.2"/><rect x="3.5" y="5" width="6" height="3" fill="#F8696B"/><rect x="3.5" y="9" width="9" height="3" fill="#FFEB84"/><rect x="3.5" y="13" width="12" height="2.5" fill="#63BE7B"/>'),
    sigma: sv('<path d="M15 4H5l5 6-5 6h10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>'),
    sortAZ: sv('<text x="1" y="8.5" font-size="8" font-weight="700" font-family="Segoe UI,Arial" fill="#1F6FEB">A</text><text x="1" y="18" font-size="8" font-weight="700" font-family="Segoe UI,Arial" fill="currentColor">Z</text><path d="M14 3v13m-3-3 3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6"/>'),
    sortZA: sv('<text x="1" y="8.5" font-size="8" font-weight="700" font-family="Segoe UI,Arial" fill="currentColor">Z</text><text x="1" y="18" font-size="8" font-weight="700" font-family="Segoe UI,Arial" fill="#1F6FEB">A</text><path d="M14 3v13m-3-3 3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6"/>'),
    sort: sv('<rect x="2" y="3" width="10" height="14" fill="#fff" stroke="currentColor" stroke-width="1.2"/><path d="M2 7h10M2 11h10M2 15h10" stroke="currentColor" stroke-width=".8"/><text x="12.5" y="9" font-size="6.5" font-weight="700" font-family="Segoe UI,Arial" fill="#1F6FEB">A</text><text x="12.5" y="17" font-size="6.5" font-weight="700" font-family="Segoe UI,Arial" fill="currentColor">Z</text>'),
    filter: sv('<path d="M3 4h14l-5.5 6.5V16l-3 1.5v-7z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>'),
    filterX: sv('<path d="M2 4h12l-4.5 5.5V15l-3 1.5v-7z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="m13 12 4 4m0-4-4 4" stroke="#C00000" stroke-width="1.6"/>'),
    colChart: sv('<path d="M3 17h15" stroke="currentColor" stroke-width="1.4"/><rect x="4" y="9" width="3" height="8" fill="#E75A9B"/><rect x="8.5" y="4" width="3" height="13" fill="#2BA36B"/><rect x="13" y="11" width="3" height="6" fill="#7E6BD6"/>'),
    barChart: sv('<path d="M3 2v16" stroke="currentColor" stroke-width="1.4"/><rect x="3" y="4" width="9" height="3" fill="#E75A9B"/><rect x="3" y="8.5" width="14" height="3" fill="#2BA36B"/><rect x="3" y="13" width="6" height="3" fill="#7E6BD6"/>'),
    lineChart: sv('<path d="M3 17h15M3 2v15" stroke="currentColor" stroke-width="1.2"/><path d="m4 14 4-5 4 3 5-7" fill="none" stroke="#E75A9B" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>'),
    pieChart: sv('<circle cx="10" cy="10" r="7" fill="#2BA36B"/><path d="M10 10V3a7 7 0 0 1 6.6 9.3z" fill="#E75A9B"/><path d="M10 10l6.6 2.3A7 7 0 0 1 8 16.7z" fill="#7E6BD6"/>'),
    fx: '<i class="fxi">fx</i>',
    eraser: sv('<path d="m4 13 7-8 5 5-6 6H7z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M3 17h14" stroke="currentColor" stroke-width="1.4"/>'),
    book: sv('<path d="M3 4c2.5-1 5-1 7 1 2-2 4.5-2 7-1v12c-2.5-1-5-1-7 1-2-2-4.5-2-7-1z M10 5v12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>'),
    logic: sv('<path d="M3 10h4l3-5h7M10 5l0 0M7 10l3 5h7" fill="none" stroke="currentColor" stroke-width="1.5"/>'),
    text: sv('<path d="M4 5h12M10 5v11" stroke="currentColor" stroke-width="2"/>'),
    math: sv('<path d="M3 6h6M6 3v6M11 6h6M4 14l4 4m0-4-4 4M11 15h6M14 12.5v.1M14 17.5v.1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>'),
    stat: sv('<path d="M3 17h14" stroke="currentColor" stroke-width="1.4"/><path d="M5 16V9M9 16V5M13 16v-5M17 16V8" stroke="currentColor" stroke-width="2.2"/>'),
    caret: '<svg class="car" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 4l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>'
  };

  const FILLS = ['#FFF2CC', '#FCE4EC', '#F8BBD0', '#E8DDF7', '#C6EFCE', '#A9D08E', '#DDEBF7', '#BDD7EE', '#FCE4D6', '#EDEDED', '#217346', '#D6337A'];
  const FCOLORS = ['#000000', '#C00000', '#D6337A', '#7030A0', '#2F5597', '#217346', '#ED7D31', '#FFFFFF'];
  const CHART_COLORS = ['#E75A9B', '#2BA36B', '#7E6BD6', '#F2A93B', '#3BA7D8', '#E8684A', '#9AA83A', '#B5651D'];

  const FUNCS = [
    { n: 'SUMA', cat: 'Matemáticas', syn: 'SUMA(número1; [número2]; ...)', d: 'Suma todos los números de un rango.', ex: '=SUMA(G2:G21)' },
    { n: 'SUMAR.SI', cat: 'Matemáticas', syn: 'SUMAR.SI(rango; criterio; [rango_suma])', d: 'Suma solo las celdas que cumplen una condición.', ex: '=SUMAR.SI(B2:B21;"Sofi";G2:G21)' },
    { n: 'SUMAR.SI.CONJUNTO', cat: 'Matemáticas', syn: 'SUMAR.SI.CONJUNTO(rango_suma; rango1; criterio1; ...)', d: 'Suma las celdas que cumplen varias condiciones.', ex: '=SUMAR.SI.CONJUNTO(G2:G21;B2:B21;"Sofi";H2:H21;"Efectivo")' },
    { n: 'REDONDEAR', cat: 'Matemáticas', syn: 'REDONDEAR(número; núm_decimales)', d: 'Redondea un número a la cantidad de decimales que digas.', ex: '=REDONDEAR(G24;0)' },
    { n: 'ABS', cat: 'Matemáticas', syn: 'ABS(número)', d: 'Devuelve el número sin signo.', ex: '=ABS(-5)' },
    { n: 'PROMEDIO', cat: 'Estadísticas', syn: 'PROMEDIO(número1; [número2]; ...)', d: 'Calcula el promedio (la media) de los números.', ex: '=PROMEDIO(G2:G21)' },
    { n: 'MAX', cat: 'Estadísticas', syn: 'MAX(número1; [número2]; ...)', d: 'Devuelve el número más grande.', ex: '=MAX(G2:G21)' },
    { n: 'MIN', cat: 'Estadísticas', syn: 'MIN(número1; [número2]; ...)', d: 'Devuelve el número más chico.', ex: '=MIN(G2:G21)' },
    { n: 'CONTAR', cat: 'Estadísticas', syn: 'CONTAR(valor1; [valor2]; ...)', d: 'Cuenta cuántas celdas tienen números.', ex: '=CONTAR(G2:G21)' },
    { n: 'CONTARA', cat: 'Estadísticas', syn: 'CONTARA(valor1; [valor2]; ...)', d: 'Cuenta cuántas celdas no están vacías (números o texto).', ex: '=CONTARA(B2:B21)' },
    { n: 'CONTAR.SI', cat: 'Estadísticas', syn: 'CONTAR.SI(rango; criterio)', d: 'Cuenta las celdas que cumplen una condición.', ex: '=CONTAR.SI(B2:B21;"Sofi")' },
    { n: 'CONTAR.SI.CONJUNTO', cat: 'Estadísticas', syn: 'CONTAR.SI.CONJUNTO(rango1; criterio1; ...)', d: 'Cuenta las celdas que cumplen varias condiciones.', ex: '=CONTAR.SI.CONJUNTO(B2:B21;"Sofi";H2:H21;"Efectivo")' },
    { n: 'PROMEDIO.SI', cat: 'Estadísticas', syn: 'PROMEDIO.SI(rango; criterio; [rango_promedio])', d: 'Promedia solo las celdas que cumplen una condición.', ex: '=PROMEDIO.SI(D2:D21;"Comida";G2:G21)' },
    { n: 'SI', cat: 'Lógicas', syn: 'SI(prueba_lógica; valor_si_verdadero; [valor_si_falso])', d: 'Hace una pregunta y devuelve una cosa si es verdad y otra si no.', ex: '=SI(G2>=8000;"Gran venta";"Normal")' },
    { n: 'Y', cat: 'Lógicas', syn: 'Y(valor_lógico1; [valor_lógico2]; ...)', d: 'Es VERDADERO solo si se cumplen todas las condiciones.', ex: '=Y(E2>5;H2="Efectivo")' },
    { n: 'O', cat: 'Lógicas', syn: 'O(valor_lógico1; [valor_lógico2]; ...)', d: 'Es VERDADERO si se cumple al menos una condición.', ex: '=O(C2="Cookies";C2="Brownies")' },
    { n: 'SI.ERROR', cat: 'Lógicas', syn: 'SI.ERROR(valor; valor_si_error)', d: 'Si la fórmula da error, muestra otra cosa.', ex: '=SI.ERROR(G2/E2;0)' },
    { n: 'CONCATENAR', cat: 'Texto', syn: 'CONCATENAR(texto1; [texto2]; ...)', d: 'Une varios textos en uno.', ex: '=CONCATENAR(B2;" vendió ";C2)' },
    { n: 'MAYUSC', cat: 'Texto', syn: 'MAYUSC(texto)', d: 'Pasa el texto a MAYÚSCULAS.', ex: '=MAYUSC(B2)' },
    { n: 'MINUSC', cat: 'Texto', syn: 'MINUSC(texto)', d: 'Pasa el texto a minúsculas.', ex: '=MINUSC(B2)' },
    { n: 'LARGO', cat: 'Texto', syn: 'LARGO(texto)', d: 'Cuenta cuántas letras tiene un texto.', ex: '=LARGO(B2)' }
  ];
  const SYN = {}; FUNCS.forEach(f => { SYN[f.n] = f.syn; });
  Object.assign(SYN, { SUM: SYN.SUMA, AVERAGE: SYN.PROMEDIO, COUNT: SYN.CONTAR, COUNTA: SYN.CONTARA, COUNTIF: SYN['CONTAR.SI'], SUMIF: SYN['SUMAR.SI'], IF: SYN.SI, AND: SYN.Y, OR: SYN.O, ROUND: SYN.REDONDEAR, IFERROR: SYN['SI.ERROR'], CONCAT: SYN.CONCATENAR });

  /* ---------- menús ---------- */
  const fnItems = names => names.map(n => ({ cmd: 'fn:' + n, label: n }));
  const MENUS = {
    borders: [{ cmd: 'bd:all', label: 'Todos los bordes' }, { cmd: 'bd:out', label: 'Bordes externos' }, { cmd: 'bd:thickOut', label: 'Borde de cuadro grueso' }, { cmd: 'bd:none', label: 'Sin borde' }],
    autosum: [{ cmd: 'as:SUMA', label: 'Suma' }, { cmd: 'as:PROMEDIO', label: 'Promedio' }, { cmd: 'as:CONTAR', label: 'Contar números' }, { cmd: 'as:MAX', label: 'Máx' }, { cmd: 'as:MIN', label: 'Mín' }],
    sortMenu: [{ cmd: 'sortAZ', label: 'Ordenar de A a Z', icon: I.sortAZ }, { cmd: 'sortZA', label: 'Ordenar de Z a A', icon: I.sortZA }, { cmd: 'sortDlg', label: 'Orden personalizado...', icon: I.sort }, '-', { cmd: 'filter', label: 'Filtro', icon: I.filter }, { cmd: 'filterClear', label: 'Borrar', icon: I.filterX }],
    clearMenu: [{ cmd: 'clr:all', label: 'Borrar todo' }, { cmd: 'clr:fmt', label: 'Borrar formatos' }, { cmd: 'clr:content', label: 'Borrar contenido' }],
    cf: [
      { cmd: 'cfm:hl', label: 'Resaltar reglas de celdas', sub: [{ cmd: 'cf:gt', label: 'Es mayor que...' }, { cmd: 'cf:lt', label: 'Es menor que...' }, { cmd: 'cf:between', label: 'Entre...' }, { cmd: 'cf:eq', label: 'Es igual a...' }, { cmd: 'cf:text', label: 'Texto que contiene...' }, { cmd: 'cf:dup', label: 'Valores duplicados...' }] },
      { cmd: 'cfm:top', label: 'Reglas superiores e inferiores', sub: [{ cmd: 'cf:top', label: '10 superiores...' }, { cmd: 'cf:bottom', label: '10 inferiores...' }, { cmd: 'cf:avg', label: 'Por encima del promedio...' }] },
      { cmd: 'cfm:bar', label: 'Barras de datos', sub: [{ cmd: 'cf:bar:#5B9BD5', label: 'Barra azul' }, { cmd: 'cf:bar:#63BE7B', label: 'Barra verde' }, { cmd: 'cf:bar:#F28BB5', label: 'Barra rosa' }, { cmd: 'cf:bar:#FFB628', label: 'Barra naranja' }] },
      { cmd: 'cfm:scale', label: 'Escalas de color', sub: [{ cmd: 'cf:scale:gyr', label: 'Verde - Amarillo - Rojo' }, { cmd: 'cf:scale:ryg', label: 'Rojo - Amarillo - Verde' }] },
      '-',
      { cmd: 'cfm:clear', label: 'Borrar reglas', sub: [{ cmd: 'cf:clearSel', label: 'Borrar reglas de las celdas seleccionadas' }, { cmd: 'cf:clearAll', label: 'Borrar reglas de toda la hoja' }] }
    ],
    fnLogic: fnItems(['SI', 'Y', 'O', 'SI.ERROR']),
    fnText: fnItems(['CONCATENAR', 'MAYUSC', 'MINUSC', 'LARGO']),
    fnMath: fnItems(['SUMA', 'SUMAR.SI', 'SUMAR.SI.CONJUNTO', 'REDONDEAR', 'ABS']),
    fnStat: fnItems(['PROMEDIO', 'PROMEDIO.SI', 'CONTAR', 'CONTARA', 'CONTAR.SI', 'CONTAR.SI.CONJUNTO', 'MAX', 'MIN']),
    file: [{ cmd: 'file:home', label: 'Volver al mapa de lecciones' }, { cmd: 'file:restart', label: 'Reiniciar esta lección' }, { cmd: 'file:cheat', label: 'Ver la chuleta de Excel' }]
  };

  const sb = (cmd, title, icon, cls = '') => `<button class="rb s ${cls}" data-cmd="${cmd}" title="${esc(title)}">${icon}</button>`;
  const bb = (cmd, label, icon, dd) => `<button class="rb big" data-cmd="${cmd}" ${dd ? `data-dd="${dd}"` : ''}>${icon}<span>${label}${dd ? I.caret : ''}</span></button>`;
  const grp = (name, inner) => `<div class="rg"><div class="rg-in">${inner}</div><div class="rg-n">${name}</div></div>`;

  const RIBBON = {
    inicio:
      grp('Portapapeles', bb('paste', 'Pegar', I.paste) + `<div class="col">${sb('cut', 'Cortar (Ctrl+X)', I.cut)}${sb('copy', 'Copiar (Ctrl+C)', I.copy)}</div>`) +
      grp('Fuente', `<div class="col"><div class="row"><span class="fake-sel">Aptos Narrow</span><span class="fake-sel sm">11</span></div><div class="row">
        ${sb('bold', 'Negrita (Ctrl+N)', '<b class="ti">N</b>')}${sb('italic', 'Cursiva (Ctrl+K)', '<i class="ti">K</i>')}${sb('underline', 'Subrayado (Ctrl+S)', '<u class="ti">S</u>')}
        <button class="rb s dd" data-cmd="ddBorders" data-dd="borders" title="Bordes">${I.borders}${I.caret}</button>
        <span class="split"><button class="rb s" data-cmd="fillApply" title="Color de relleno">${I.fill}<i class="sw" data-sw="fill"></i></button><button class="rb s ar" data-cmd="ddFill" data-dd="fillPal" title="Más colores de relleno">${I.caret}</button></span>
        <span class="split"><button class="rb s" data-cmd="fontApply" title="Color de fuente">${I.font}<i class="sw" data-sw="font"></i></button><button class="rb s ar" data-cmd="ddFont" data-dd="fontPal" title="Más colores de fuente">${I.caret}</button></span>
      </div></div>`) +
      grp('Alineación', `<div class="row">${sb('alignL', 'Alinear a la izquierda', I.alignL)}${sb('alignC', 'Centrar', I.alignC)}${sb('alignR', 'Alinear a la derecha', I.alignR)}</div>`) +
      grp('Número', `<div class="col"><div class="row"><select class="numfmt" data-cmd="numFmt" title="Formato de número"><option value="general">General</option><option value="number">Número</option><option value="currency">Moneda</option><option value="percent">Porcentaje</option></select></div><div class="row">
        ${sb('fmtCurrency', 'Formato de moneda ($)', '<b class="ti">$</b>')}${sb('fmtPercent', 'Estilo porcentual (%)', '<b class="ti">%</b>')}${sb('fmtThousands', 'Separador de miles (000)', '<b class="ti sm">000</b>')}${sb('decInc', 'Aumentar decimales', I.decInc)}${sb('decDec', 'Disminuir decimales', I.decDec)}</div></div>`) +
      grp('Estilos', bb('ddCf', 'Formato condicional', I.cf, 'cf')) +
      grp('Edición', `<div class="col"><span class="split"><button class="rb s wide" data-cmd="autosum" title="Autosuma (Alt+=)">${I.sigma}<span>Autosuma</span></button><button class="rb s ar" data-cmd="ddAutosum" data-dd="autosum" title="Más funciones">${I.caret}</button></span>
        <button class="rb s wide dd" data-cmd="ddClear" data-dd="clearMenu">${I.eraser}<span>Borrar</span>${I.caret}</button></div>` + bb('ddSort', 'Ordenar y filtrar', I.sort, 'sortMenu')),
    insertar:
      grp('Gráficos', bb('chart:column', 'Columnas', I.colChart) + bb('chart:bar', 'Barras', I.barChart) + bb('chart:line', 'Líneas', I.lineChart) + bb('chart:pie', 'Circular', I.pieChart)),
    formulas:
      grp('Biblioteca de funciones', bb('insertFn', 'Insertar función', I.fx) + `<span class="split vbig"><button class="rb big" data-cmd="autosum">${I.sigma}<span>Autosuma</span></button><button class="rb s ar" data-cmd="ddAutosum2" data-dd="autosum">${I.caret}</button></span>` +
        bb('ddLogic', 'Lógicas', I.logic, 'fnLogic') + bb('ddText', 'Texto', I.text, 'fnText') + bb('ddMath', 'Matemáticas', I.math, 'fnMath') + bb('ddStat', 'Estadísticas', I.stat, 'fnStat')),
    datos:
      grp('Ordenar y filtrar', `<div class="col">${sb('sortAZ', 'Ordenar de A a Z', I.sortAZ)}${sb('sortZA', 'Ordenar de Z a A', I.sortZA)}</div>` + bb('sortDlg', 'Ordenar', I.sort) + bb('filter', 'Filtro', I.filter) + `<div class="col"><button class="rb s wide" data-cmd="filterClear" title="Borrar todos los filtros">${I.filterX}<span>Borrar</span></button></div>`)
  };

  class XL {
    constructor(root, opts = {}) {
      this.root = root; this.opts = opts;
      this.m = new Model();
      this.sel = { ar: 0, ac: 0, fr: 0, fc: 0 };
      this.editing = null; this.undoS = []; this.redoS = []; this.clip = null;
      this.listeners = []; this.drag = null; this.active = false;
      this.lastFill = '#FFF2CC'; this.lastFont = '#C00000';
      this.measure = document.createElement('canvas').getContext('2d');
      this.build();
    }
    on(f) { this.listeners.push(f); }
    emit(a) { a.sel = this.range; for (const f of this.listeners) { try { f(a); } catch (e) { console.error(e); } } }

    /* ---------- construcción ---------- */
    build() {
      const R = this.root;
      R.classList.add('xl');
      R.innerHTML = `
      <div class="xl-top"><div class="qat">${sb('save', 'Guardar', I.save)}${sb('undo', 'Deshacer (Ctrl+Z)', I.undo)}${sb('redo', 'Rehacer (Ctrl+Y)', I.redo)}</div><div class="xl-file">Viaje de egresadas 4°B.xlsx</div><div class="xl-brand">Excel <small>simulador</small></div></div>
      <div class="xl-tabs" role="tablist">
        <button class="tab file" data-tab="archivo" data-dd="file">Archivo</button>
        <button class="tab on" data-tab="inicio">Inicio</button><button class="tab" data-tab="insertar">Insertar</button><button class="tab" data-tab="formulas">Fórmulas</button><button class="tab" data-tab="datos">Datos</button>
      </div>
      <div class="xl-ribbon">${Object.keys(RIBBON).map(k => `<div class="rpanel${k === 'inicio' ? ' on' : ''}" data-panel="${k}">${RIBBON[k]}</div>`).join('')}</div>
      <div class="xl-fbar"><input class="namebox" aria-label="Cuadro de nombres" spellcheck="false" autocomplete="off"><div class="fbtns"><span class="fb-x" title="Cancelar">✕</span><span class="fb-ok" title="Introducir">✓</span><button class="fb-fx" data-cmd="insertFn" title="Insertar función">fx</button></div><input class="fbar" aria-label="Barra de fórmulas" spellcheck="false" autocomplete="off"></div>
      <div class="xl-wrap"><div class="xl-in"><table class="grid"></table><div class="refs"></div><div class="selbox"><div class="fillh" title="Controlador de relleno"></div></div><div class="fillprev"></div><div class="copybox"></div><div class="targets"></div><input class="ced" spellcheck="false" autocomplete="off" aria-label="Editor de celda"><div class="ac-list"></div><div class="syntip"></div><div class="charts"></div></div></div>
      <div class="xl-sheets"><span class="nav">◀ ▶</span><button class="sheet on">Ventas</button><span class="plus" title="Nueva hoja">+</span></div>
      <div class="xl-status"><span class="st-mode">Listo</span><span class="st-filter"></span><span class="st-agg"></span></div>
      <div class="xl-dlg" hidden></div><div class="xl-toast"></div>`;
      const q = s => R.querySelector(s);
      Object.assign(this, {
        wrap: q('.xl-wrap'), gin: q('.xl-in'), table: q('.grid'), selbox: q('.selbox'), fillprev: q('.fillprev'), copybox: q('.copybox'), refsEl: q('.refs'),
        ced: q('.ced'), fbar: q('.fbar'), namebox: q('.namebox'), chartsEl: q('.charts'), stMode: q('.st-mode'), stFilter: q('.st-filter'), stAgg: q('.st-agg'),
        dlgEl: q('.xl-dlg'), toastEl: q('.xl-toast'), acList: q('.ac-list'), synTip: q('.syntip'), targetsEl: q('.targets')
      });
      this.bind();
    }
    buildGrid() {
      const m = this.m;
      let h = '<colgroup><col style="width:' + RW + 'px">';
      for (let c = 0; c < m.C; c++) h += `<col data-c="${c}">`;
      h += '</colgroup><thead><tr><th class="corner" title="Seleccionar todo"></th>';
      for (let c = 0; c < m.C; c++) h += `<th class="ch" data-c="${c}">${colName(c)}<i class="rsz" data-c="${c}"></i></th>`;
      h += '</tr></thead><tbody>';
      for (let r = 0; r < m.R; r++) {
        h += `<tr data-r="${r}"><th class="rh" data-r="${r}">${r + 1}</th>`;
        for (let c = 0; c < m.C; c++) h += `<td class="c" data-r="${r}" data-c="${c}"><div class="v"></div></td>`;
        h += '</tr>';
      }
      this.table.innerHTML = h + '</tbody>';
      this.tds = []; this.trs = [];
      this.table.querySelectorAll('tbody tr').forEach((tr, r) => { this.trs[r] = tr; this.tds[r] = [...tr.querySelectorAll('td')]; });
      this.cols = [...this.table.querySelectorAll('col[data-c]')];
      this.chs = [...this.table.querySelectorAll('th.ch')];
      this.rhs = [...this.table.querySelectorAll('th.rh')];
    }
    load(model) {
      this.closeMenus(); this.closeDialog(true);
      this.m = model; F.MAXR = model.R;
      this.undoS = []; this.redoS = []; this.clip = null; this.editing = null;
      this.ced.classList.remove('on'); this.ced.value = '';
      this.buildGrid();
      this.sel = { ar: 0, ac: 0, fr: 0, fc: 0 };
      this.setTab('inicio');
      this.wrap.scrollTop = 0; this.wrap.scrollLeft = 0;
      this.render();
      this.focus();
    }
    td(r, c) { return this.tds && this.tds[r] && this.tds[r][c]; }
    get range() { const s = this.sel; return { r1: Math.min(s.ar, s.fr), r2: Math.max(s.ar, s.fr), c1: Math.min(s.ac, s.fc), c2: Math.max(s.ac, s.fc), ar: s.ar, ac: s.ac }; }
    isSingle() { const g = this.range; return g.r1 === g.r2 && g.c1 === g.c2; }
    focus() { if (document.activeElement !== this.fbar || !this.editing) this.ced.focus({ preventScroll: true }); }
    setTab(name) {
      this.root.querySelectorAll('.tab[data-tab]').forEach(t => t.classList.toggle('on', t.dataset.tab === name));
      this.root.querySelectorAll('.rpanel').forEach(p => p.classList.toggle('on', p.dataset.panel === name));
      this.tab = name;
      this.emit({ type: 'tab', tab: name });
    }

    /* ---------- render ---------- */
    render() {
      const m = this.m;
      const cfm = m.cfMap();
      const hid = m.hiddenRows();
      for (let c = 0; c < m.C; c++) this.cols[c].style.width = m.colW[c] + 'px';
      const ctx = this.measure;
      const fr = m.filter;
      for (let r = 0; r < m.R; r++) {
        const isH = hid.has(r);
        this.trs[r].style.display = isH ? 'none' : '';
        this.rhs[r].classList.toggle('flt', !!(fr && Object.keys(fr.crit).length && r > fr.r1 && r <= fr.r2));
        for (let c = 0; c < m.C; c++) {
          const td = this.tds[r][c];
          const d = m.display(r, c); const s = m.style(r, c);
          const cf = cfm.get(Model.K(r, c));
          let css = '';
          if (s.b) css += 'font-weight:700;';
          if (s.i) css += 'font-style:italic;';
          if (s.u) css += 'text-decoration:underline;';
          const fill = (cf && cf.fill) || s.fill, color = (cf && cf.color) || s.color;
          if (fill) css += `background-color:${fill};`;
          if (color) css += `color:${color};`;
          if (cf && cf.bar) css += `background-image:linear-gradient(90deg,${cf.barColor},${cf.barColor}66);background-size:calc(${(cf.bar * 100).toFixed(1)}% - 4px) 70%;background-position:2px center;background-repeat:no-repeat;`;
          const al = s.align || (d.kind === 'num' ? 'right' : (d.kind === 'bool' || d.kind === 'err') ? 'center' : 'left');
          css += `text-align:${al};`;
          const bd = s.bd || {}; const right = m.style(r, c + 1).bd || {}; const below = m.style(r + 1, c).bd || {};
          if (bd.r || right.l) css += `border-right-color:#222;` + ((bd.r === 2 || right.l === 2) ? 'border-right-width:2px;' : '');
          if (bd.b || below.t) css += `border-bottom-color:#222;` + ((bd.b === 2 || below.t === 2) ? 'border-bottom-width:2px;' : '');
          const sh = [];
          if (bd.t && (r === 0 || !(m.style(r - 1, c).bd || {}).b)) sh.push(`inset 0 ${bd.t === 2 ? 2 : 1}px #222`);
          if (bd.l && (c === 0 || !(m.style(r, c - 1).bd || {}).r)) sh.push(`inset ${bd.l === 2 ? 2 : 1}px 0 #222`);
          if (sh.length) css += `box-shadow:${sh.join(',')};`;
          td.style.cssText = css;
          let text = d.text;
          if (d.kind === 'num' && text) {
            ctx.font = (s.b ? '700 ' : '') + '13px "Segoe UI", Calibri, Arial, sans-serif';
            if (ctx.measureText(text).width > m.colW[c] - 6) text = '#'.repeat(Math.max(1, Math.floor((m.colW[c] - 6) / 7)));
          }
          const v = td.firstChild;
          if (v.textContent !== text) v.textContent = text;
          td.classList.toggle('ov', d.kind === 'text' && al === 'left' && c + 1 < m.C && m.isEmpty(r, c + 1));
        }
      }
      this.renderFilterBtns();
      this.renderCharts();
      this.renderSel();
      this.updateUndoBtns();
    }
    renderFilterBtns() {
      this.gin.querySelectorAll('.fbtn').forEach(b => b.remove());
      this.gin.querySelectorAll('td.fh').forEach(t => t.classList.remove('fh'));
      const f = this.m.filter; if (!f) return;
      for (let c = f.c1; c <= f.c2; c++) {
        const td = this.td(f.r1, c); if (!td) continue;
        td.classList.add('fh');
        const b = document.createElement('button');
        b.className = 'fbtn' + (f.crit[c] ? ' on' : ''); b.dataset.fcol = c; b.title = f.crit[c] ? 'Filtro aplicado' : 'Filtrar';
        b.innerHTML = f.crit[c] ? I.filter : '<svg viewBox="0 0 10 10"><path d="M2 3.5h6L5 7z" fill="currentColor"/></svg>';
        td.appendChild(b);
      }
    }
    cellRect(r, c) { const td = this.td(r, c); return { x: td.offsetLeft, y: td.offsetTop, w: td.offsetWidth, h: td.offsetHeight }; }
    rangeRect(g) {
      const hid = this.m.hiddenRows();
      let a = -1, b = -1;
      for (let r = g.r1; r <= g.r2; r++) if (!hid.has(r)) { a = r; break; }
      for (let r = g.r2; r >= g.r1; r--) if (!hid.has(r)) { b = r; break; }
      if (a < 0 || !this.td(a, g.c1) || !this.td(b, g.c2)) return null;
      const p = this.cellRect(a, g.c1), q = this.cellRect(b, g.c2);
      return { x: p.x, y: p.y, w: q.x + q.w - p.x, h: q.y + q.h - p.y };
    }
    placeBox(el, g, pad = 0) {
      const rc = g && this.rangeRect(g);
      if (!rc) { el.style.display = 'none'; return; }
      el.style.display = 'block';
      el.style.left = (rc.x - 1 - pad) + 'px'; el.style.top = (rc.y - 1 - pad) + 'px';
      el.style.width = (rc.w + 1 + pad * 2) + 'px'; el.style.height = (rc.h + 1 + pad * 2) + 'px';
    }
    renderSel() {
      const g = this.range;
      this.placeBox(this.selbox, g);
      this.selbox.classList.toggle('multi', !this.isSingle());
      this.chs.forEach((th, c) => th.classList.toggle('hl', c >= g.c1 && c <= g.c2));
      this.rhs.forEach((th, r) => th.classList.toggle('hl', r >= g.r1 && r <= g.r2));
      const fullCol = g.r1 === 0 && g.r2 === this.m.R - 1;
      this.chs.forEach((th, c) => th.classList.toggle('full', fullCol && c >= g.c1 && c <= g.c2));
      if (!this.drag || this.drag.type !== 'sel') this.namebox.value = addr(this.sel.ar, this.sel.ac);
      if (!this.editing) {
        this.fbar.value = this.m.raw(this.sel.ar, this.sel.ac);
        const rc = this.cellRect(this.sel.ar, this.sel.ac);
        this.ced.style.left = rc.x + 'px'; this.ced.style.top = rc.y + 'px';
      }
      if (this.clip) this.placeBox(this.copybox, this.clip.g); else this.copybox.style.display = 'none';
      this.renderStatus();
    }
    renderStatus() {
      const g = this.range, m = this.m; const hid = m.hiddenRows();
      let cnt = 0, nums = [], firstFmt = null;
      const rmax = Math.min(g.r2, m.R - 1);
      if (!(g.r1 === g.r2 && g.c1 === g.c2)) {
        for (let r = g.r1; r <= rmax; r++) {
          if (hid.has(r)) continue;
          for (let c = g.c1; c <= g.c2; c++) {
            const v = m.value(r, c);
            if (v === null || v === '') continue;
            cnt++;
            if (typeof v === 'number') { nums.push(v); if (!firstFmt) firstFmt = m.style(r, c); }
          }
        }
      }
      let t = '';
      if (cnt >= 2) {
        if (nums.length) {
          const sum = nums.reduce((a, b) => a + b, 0);
          const f = v => Model.fmt(v, firstFmt && firstFmt.fmt ? firstFmt : { fmt: 'number', dec: Number.isInteger(v) ? 0 : 2 });
          t += `<span>Promedio: <b>${esc(f(sum / nums.length))}</b></span>`;
        }
        t += `<span>Recuento: <b>${cnt}</b></span>`;
        if (nums.length) { const sum = nums.reduce((a, b) => a + b, 0); t += `<span class="st-sum">Suma: <b>${esc(Model.fmt(sum, firstFmt && firstFmt.fmt ? firstFmt : { fmt: 'number', dec: Number.isInteger(sum) ? 0 : 2 }))}</b></span>`; }
      }
      this.stAgg.innerHTML = t;
      const f = m.filter;
      if (f && Object.keys(f.crit).length) {
        const total = f.r2 - f.r1; const shown = total - m.hiddenRows().size;
        this.stFilter.textContent = `Se encontraron ${shown} de ${total} registros`;
      } else this.stFilter.textContent = '';
      this.stMode.textContent = this.editing ? (this.editing.mode === 'edit' ? 'Modificar' : 'Introducir') : (this.clip ? 'Seleccioná el destino y apretá Ctrl+V' : 'Listo');
    }
    updateUndoBtns() {
      const u = this.root.querySelector('[data-cmd=undo]'), r = this.root.querySelector('[data-cmd=redo]');
      if (u) u.disabled = !this.undoS.length; if (r) r.disabled = !this.redoS.length;
    }
    renderRefs() {
      this.refsEl.innerHTML = '';
      if (!this.editing) return;
      const v = this.edInput().value;
      if (!v.startsWith('=')) return;
      const cols = ['#1F6FEB', '#D6337A', '#7E57C2', '#2E7D32', '#E65100', '#00838F'];
      F.refSpans(v).forEach((sp, i) => {
        if (sp.r1 >= this.m.R || sp.c1 >= this.m.C) return;
        const g = { r1: sp.r1, c1: sp.c1, r2: Math.min(sp.r2, this.m.R - 1), c2: Math.min(sp.c2, this.m.C - 1) };
        const d = document.createElement('div'); d.className = 'refbox';
        d.style.borderColor = cols[i % cols.length]; d.style.background = cols[i % cols.length] + '14';
        this.refsEl.appendChild(d); this.placeBox(d, g);
      });
    }
    showTargets(list) {
      this.targetsEl.innerHTML = '';
      (list || []).forEach(s => {
        const g = F.parseRange(s); if (!g) return;
        const d = document.createElement('div'); d.className = 'tbox';
        this.targetsEl.appendChild(d); this.placeBox(d, g, 2);
      });
    }

    /* ---------- selección ---------- */
    select(r, c, r2 = r, c2 = c, silent) {
      const m = this.m;
      r = Math.max(0, Math.min(m.R - 1, r)); c = Math.max(0, Math.min(m.C - 1, c));
      r2 = Math.max(0, Math.min(m.R - 1, r2)); c2 = Math.max(0, Math.min(m.C - 1, c2));
      this.sel = { ar: r, ac: c, fr: r2, fc: c2 };
      this.renderSel();
      this.scrollTo(r2, c2);
      if (!silent) this.emit({ type: 'select' });
    }
    scrollTo(r, c) {
      const w = this.wrap; const td = this.td(r, c);
      if (!td || this.trs[r].style.display === 'none') return;
      const rc = this.cellRect(r, c);
      if (rc.y - HH < w.scrollTop) w.scrollTop = rc.y - HH;
      else if (rc.y + rc.h > w.scrollTop + w.clientHeight) w.scrollTop = rc.y + rc.h - w.clientHeight + 2;
      if (rc.x - RW < w.scrollLeft) w.scrollLeft = rc.x - RW;
      else if (rc.x + rc.w > w.scrollLeft + w.clientWidth) w.scrollLeft = rc.x + rc.w - w.clientWidth + 2;
    }
    nextVisible(r, dir) {
      const hid = this.m.hiddenRows();
      let n = r + dir;
      while (n >= 0 && n < this.m.R && hid.has(n)) n += dir;
      return (n < 0 || n >= this.m.R) ? r : n;
    }
    move(dr, dc, extend, jump) {
      const s = this.sel;
      let r = extend ? s.fr : s.ar, c = extend ? s.fc : s.ac;
      if (jump) { [r, c] = this.jump(r, c, dr, dc); }
      else { if (dr) r = this.nextVisible(r, dr); c = Math.max(0, Math.min(this.m.C - 1, c + dc)); }
      if (extend) this.select(s.ar, s.ac, r, c); else this.select(r, c);
    }
    jump(r, c, dr, dc) {
      const m = this.m; const has = (rr, cc) => rr >= 0 && cc >= 0 && rr < m.R && cc < m.C && !m.isEmpty(rr, cc);
      const inb = (rr, cc) => rr >= 0 && cc >= 0 && rr < m.R && cc < m.C;
      if (has(r, c) && has(r + dr, c + dc)) { while (has(r + dr, c + dc)) { r += dr; c += dc; } return [r, c]; }
      r += dr; c += dc;
      while (inb(r, c) && !has(r, c)) { if (!inb(r + dr, c + dc)) break; r += dr; c += dc; }
      return [Math.max(0, Math.min(m.R - 1, r)), Math.max(0, Math.min(m.C - 1, c))];
    }

    /* ---------- acciones con deshacer ---------- */
    act(type, fn, info = {}) {
      const snap = this.m.snapshot();
      const res = fn();
      if (res === false) return false;
      this.undoS.push(snap); if (this.undoS.length > 150) this.undoS.shift();
      this.redoS = [];
      this.m.dirty();
      this.render();
      this.emit(Object.assign({ type }, info));
      return true;
    }
    undo() {
      if (this.editing) this.cancelEdit();
      if (!this.undoS.length) { this.toast('No hay nada para deshacer'); return; }
      this.redoS.push(this.m.snapshot()); this.m.restore(this.undoS.pop());
      this.render(); this.emit({ type: 'undo' });
    }
    redo() {
      if (!this.redoS.length) { this.toast('No hay nada para rehacer'); return; }
      this.undoS.push(this.m.snapshot()); this.m.restore(this.redoS.pop());
      this.render(); this.emit({ type: 'redo' });
    }

    /* ---------- edición ---------- */
    edInput() { return this.editing && this.editing.src === 'fbar' ? this.fbar : this.ced; }
    beginEdit(mode, initial, src = 'cell') {
      if (this.clip && !this.clip.keep) { this.clip = null; this.copybox.style.display = 'none'; }
      const r = this.sel.ar, c = this.sel.ac;
      this.select(r, c, r, c, true);
      this.editing = { r, c, mode, src, point: null };
      const val = initial !== undefined ? initial : this.m.raw(r, c);
      this.ced.value = val; this.fbar.value = val;
      const rc = this.cellRect(r, c);
      Object.assign(this.ced.style, { left: rc.x + 'px', top: rc.y + 'px', height: rc.h + 'px', minWidth: rc.w + 'px' });
      this.ced.classList.add('on');
      this.sizeEditor();
      const inp = this.edInput();
      if (src === 'cell') { this.ced.focus({ preventScroll: true }); }
      const L = inp.value.length; try { inp.setSelectionRange(L, L); } catch (e) { /* */ }
      this.renderRefs(); this.renderStatus(); this.updateAssist();
      this.emit({ type: 'editStart', addr: addr(r, c) });
    }
    sizeEditor() {
      const ctx = this.measure; ctx.font = '13px "Segoe UI", Calibri, Arial, sans-serif';
      const w = ctx.measureText(this.ced.value).width + 16;
      this.ced.style.width = Math.max(parseFloat(this.ced.style.minWidth) || 60, w) + 'px';
    }
    syncFrom(src) {
      if (!this.editing) return;
      if (src === 'cell') this.fbar.value = this.ced.value; else this.ced.value = this.fbar.value;
      this.sizeEditor(); this.renderRefs(); this.updateAssist();
    }
    cancelEdit() {
      if (!this.editing) return;
      this.editing = null;
      this.ced.classList.remove('on'); this.ced.value = '';
      this.refsEl.innerHTML = ''; this.hideAssist();
      this.renderSel(); this.focus();
    }
    commitEdit(move) {
      const e = this.editing; if (!e) return true;
      let raw = this.edInput().value;
      const a = addr(e.r, e.c);
      if (raw.length > 1 && raw[0] === '=') {
        const chk = F.check(raw);
        if (!chk.ok) {
          this.hideAssist();
          this.formulaErrorDialog(raw, chk.kind);
          this.emit({ type: 'formulaError', raw, addr: a, kind: chk.kind });
          return false;
        }
        raw = chk.raw;
      }
      if ((raw === '+' || raw === '-') === false && /^[+-]\s*[A-Za-z$]/.test(raw)) raw = '=' + raw;
      this.editing = null;
      this.ced.classList.remove('on'); this.ced.value = '';
      this.refsEl.innerHTML = ''; this.hideAssist();
      const old = this.m.raw(e.r, e.c);
      const pct = /^-?\d+([.,]\d+)?\s?%$/.test(raw.trim());
      const cur = /^\$\s?-?[\d.,]+$/.test(raw.trim());
      if (old !== raw || pct || cur) {
        this.act('edit', () => {
          this.m.setRaw(e.r, e.c, raw);
          if (pct && !this.m.style(e.r, e.c).fmt) this.m.setStyle(e.r, e.c, { fmt: 'percent' });
          if (cur && !this.m.style(e.r, e.c).fmt) this.m.setStyle(e.r, e.c, { fmt: 'currency', dec: 0 });
        }, { addr: a, r: e.r, c: e.c, raw, old, src: e.src });
      } else this.renderSel();
      if (move) {
        const dr = move === 'down' ? 1 : move === 'up' ? -1 : 0, dc = move === 'right' ? 1 : move === 'left' ? -1 : 0;
        // como en Excel: después de cargar una fila con Tab, Enter vuelve a la columna donde empezaste
        const ta = this.tabAnchor && this.tabAnchor.r === e.r ? this.tabAnchor.c : null;
        if (dc) this.tabAnchor = { r: e.r, c: ta ?? e.c }; else this.tabAnchor = null;
        if (dr) this.select(this.nextVisible(e.r, dr), move === 'down' && ta !== null ? ta : e.c); else if (dc) this.select(e.r, Math.max(0, Math.min(this.m.C - 1, e.c + dc)));
      }
      this.focus();
      return true;
    }
    isPointable() {
      if (!this.editing) return false;
      const inp = this.edInput(); const v = inp.value;
      if (!v.startsWith('=')) return false;
      const pos = inp.selectionStart ?? v.length;
      const p = this.editing.point;
      if (p && p.end === pos) return true;
      const ch = v.slice(0, pos).trimEnd().slice(-1);
      return '=(+-*/^&;,<>:'.includes(ch);
    }
    insertRef(g) {
      const inp = this.edInput(); const v = inp.value;
      const pos = inp.selectionStart ?? v.length;
      const p = this.editing.point;
      let start = pos, end = pos;
      if (p && p.end === pos) { start = p.start; end = p.end; }
      const text = rangeAddr(g);
      inp.value = v.slice(0, start) + text + v.slice(end);
      this.editing.point = { start, end: start + text.length };
      try { inp.setSelectionRange(start + text.length, start + text.length); } catch (e) { /* */ }
      this.syncFrom(inp === this.fbar ? 'fbar' : 'cell');
      inp.focus({ preventScroll: true });
    }
    insertText(t) {
      // inserta texto (ej. nombre de función) en la edición actual, o empieza una nueva
      if (!this.editing) { this.beginEdit('edit', t); return; }
      const inp = this.edInput(); const v = inp.value; const pos = inp.selectionStart ?? v.length;
      let ins = t;
      if (v.length === 0 || (pos === v.length && v === '')) ins = t;
      else if (t.startsWith('=')) ins = v.startsWith('=') ? t.slice(1) : t;
      inp.value = v.slice(0, pos) + ins + v.slice(pos);
      const np = pos + ins.length; try { inp.setSelectionRange(np, np); } catch (e) { /* */ }
      this.syncFrom(inp === this.fbar ? 'fbar' : 'cell'); inp.focus({ preventScroll: true });
    }
    /* autocompletar funciones y tooltip de sintaxis */
    updateAssist() {
      if (!this.editing) return this.hideAssist();
      const inp = this.edInput(); const v = inp.value; const pos = inp.selectionStart ?? v.length;
      if (!v.startsWith('=')) return this.hideAssist();
      const before = v.slice(0, pos);
      const rc = this.cellRect(this.editing.r, this.editing.c);
      // autocompletar
      const m = /(^|[=(;,+\-*/^&<> ])([A-Za-zÁÉÍÓÚáéíóú][A-Za-z.ÁÉÍÓÚáéíóú]*)$/.exec(before);
      let list = [];
      if (m && !/\d/.test(m[2])) {
        const pre = m[2].toUpperCase();
        list = FUNCS.map(f => f.n).filter(n => n.startsWith(pre)).slice(0, 7);
      }
      if (list.length) {
        this.acItems = list; this.acIdx = this.acIdx && this.acIdx < list.length ? this.acIdx : 0; this.acPrefix = m[2];
        this.acList.innerHTML = list.map((n, i) => `<div class="ac-it${i === this.acIdx ? ' on' : ''}" data-ac="${n}"><b>${n}</b><small>${esc((FUNCS.find(f => f.n === n) || {}).d || '')}</small></div>`).join('');
        Object.assign(this.acList.style, { display: 'block', left: rc.x + 'px', top: (rc.y + rc.h + 2) + 'px' });
      } else { this.acList.style.display = 'none'; this.acItems = null; }
      // sintaxis
      let depth = 0, fname = null, argi = 0;
      const stack = [];
      for (let i = 0; i < before.length; i++) {
        const ch = before[i];
        if (ch === '"') { const j = before.indexOf('"', i + 1); if (j < 0) break; i = j; continue; }
        if (ch === '(') { const nm = /([A-Za-z][A-Za-z0-9.]*)$/.exec(before.slice(0, i)); stack.push({ n: nm ? nm[1].toUpperCase() : null, a: 0 }); depth++; }
        else if (ch === ')') { stack.pop(); depth--; }
        else if ((ch === ';' || ch === ',') && stack.length) stack[stack.length - 1].a++;
      }
      const top = stack[stack.length - 1];
      if (top && top.n && SYN[top.n] && !list.length) {
        fname = top.n; argi = top.a;
        const syn = SYN[fname]; const inner = syn.slice(syn.indexOf('(') + 1, syn.lastIndexOf(')'));
        const parts = inner.split(';').map(s => s.trim());
        const html = esc(syn.slice(0, syn.indexOf('('))) + '(' + parts.map((p, i) => i === Math.min(argi, parts.length - 1) ? `<b>${esc(p)}</b>` : esc(p)).join('; ') + ')';
        this.synTip.innerHTML = html;
        Object.assign(this.synTip.style, { display: 'block', left: rc.x + 'px', top: (rc.y + rc.h + 2) + 'px' });
      } else this.synTip.style.display = 'none';
    }
    hideAssist() { this.acList.style.display = 'none'; this.synTip.style.display = 'none'; this.acItems = null; }
    acceptAc(name) {
      const inp = this.edInput(); const v = inp.value; const pos = inp.selectionStart ?? v.length;
      const pre = this.acPrefix || '';
      const start = pos - pre.length;
      inp.value = v.slice(0, start) + name + '(' + v.slice(pos);
      const np = start + name.length + 1; try { inp.setSelectionRange(np, np); } catch (e) { /* */ }
      this.acItems = null;
      this.syncFrom(inp === this.fbar ? 'fbar' : 'cell');
      inp.focus({ preventScroll: true });
    }

    /* ---------- eventos ---------- */
    bind() {
      const R = this.root;
      // pestañas
      R.querySelector('.xl-tabs').addEventListener('mousedown', e => e.preventDefault());
      R.querySelector('.xl-tabs').addEventListener('click', e => {
        const t = e.target.closest('.tab'); if (!t) return;
        if (t.dataset.dd) { this.openMenu(t.dataset.dd, t); return; }
        if (this.editing) this.commitEdit();
        this.setTab(t.dataset.tab);
      });
      // botones de cinta y menús (comandos)
      R.querySelector('.xl-ribbon').addEventListener('mousedown', e => { if (!e.target.closest('select,input')) e.preventDefault(); });
      R.querySelector('.qat').addEventListener('mousedown', e => e.preventDefault());
      R.addEventListener('click', e => {
        const b = e.target.closest('[data-cmd]');
        if (!b || !R.contains(b) || b.tagName === 'SELECT' || b.tagName === 'INPUT') return;
        if (b.dataset.dd) { this.openMenu(b.dataset.dd, b); return; }
        this.exec(b.dataset.cmd, b);
      });
      R.querySelector('.numfmt').addEventListener('change', e => { this.exec('fmt:' + e.target.value); this.focus(); });
      this.menuHost = document.createElement('div'); this.menuHost.className = 'xmenus'; document.body.appendChild(this.menuHost);
      this.menuHost.addEventListener('mousedown', e => { if (!e.target.closest('input,select,label')) e.preventDefault(); });
      this.menuHost.addEventListener('click', e => {
        if (e.target.closest('.fmenu')) return;
        const it = e.target.closest('[data-cmd]'); if (!it) return;
        const li = it.closest('.mi');
        if (li && li.querySelector('.menu')) { li.parentElement.querySelectorAll(':scope > .mi.open').forEach(o => o !== li && o.classList.remove('open')); li.classList.toggle('open'); return; }
        const cmd = it.dataset.cmd;
        if (cmd.startsWith('f:')) return; // gestionado por menú de filtro
        this.closeMenus();
        this.exec(cmd, it);
      });
      document.addEventListener('mousedown', e => {
        if (!this.menuHost.contains(e.target) && !e.target.closest('[data-dd]')) this.closeMenus();
      }, true);

      // grilla
      this.gin.addEventListener('mousedown', e => this.onGridDown(e));
      this.gin.addEventListener('dblclick', e => this.onGridDbl(e));
      this.gin.addEventListener('click', e => this.onGridClick(e));
      document.addEventListener('mousemove', e => this.onMove(e));
      document.addEventListener('mouseup', e => this.onUp(e));
      this.acList.addEventListener('mousedown', e => { e.preventDefault(); const it = e.target.closest('[data-ac]'); if (it) this.acceptAc(it.dataset.ac); });

      // editor
      this.ced.addEventListener('input', () => {
        if (!this.editing) { const v = this.ced.value; this.beginEdit('enter', v); return; }
        this.editing.point = null;
        this.syncFrom('cell');
      });
      this.ced.addEventListener('keyup', () => this.editing && this.updateAssist());
      this.ced.addEventListener('click', () => this.editing && this.updateAssist());
      this.fbar.addEventListener('focus', () => { if (!this.editing) { /* empieza al escribir */ } });
      this.fbar.addEventListener('input', () => {
        if (!this.editing) { const v = this.fbar.value; this.beginEdit('edit', v, 'fbar'); this.fbar.value = v; this.ced.value = v; this.sizeEditor(); this.fbar.focus(); return; }
        this.editing.point = null;
        this.syncFrom('fbar');
      });
      this.fbar.addEventListener('mousedown', () => { if (!this.editing) { setTimeout(() => { if (document.activeElement === this.fbar && !this.editing) { this.beginEdit('edit', undefined, 'fbar'); this.fbar.focus(); } }, 0); } });
      R.querySelector('.fb-x').addEventListener('mousedown', e => { e.preventDefault(); this.cancelEdit(); });
      R.querySelector('.fb-ok').addEventListener('mousedown', e => { e.preventDefault(); this.commitEdit(); });
      // cuadro de nombres
      this.namebox.addEventListener('focus', () => { if (this.editing) this.commitEdit(); setTimeout(() => this.namebox.select(), 0); });
      this.namebox.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const g = F.parseRange(this.namebox.value.replace(/\s/g, ''));
          if (!g || g.r2 >= this.m.R || g.c2 >= this.m.C) { this.namebox.classList.add('shake'); setTimeout(() => this.namebox.classList.remove('shake'), 400); this.toast('Esa dirección no existe en esta hoja. Probá algo como C4 o A1:D5'); return; }
          this.select(g.r1, g.c1, g.r2, g.c2, true);
          this.emit({ type: 'namebox', addr: rangeAddr(g) });
          this.focus();
        } else if (e.key === 'Escape') { this.renderSel(); this.focus(); }
      });
      document.addEventListener('keydown', e => this.onKey(e));
      // gráficos: edición de título
      this.chartsEl.addEventListener('keydown', e => {
        if (e.target.matches('[data-chtitle]') && e.key === 'Enter') { e.preventDefault(); e.target.blur(); }
      });
      this.chartsEl.addEventListener('focusout', e => {
        const t = e.target; if (!t.matches('[data-chtitle]')) return;
        t.contentEditable = 'false';
        const id = t.closest('.chart').dataset.id; const ch = this.m.charts.find(x => x.id === id);
        const title = t.textContent.trim();
        if (ch && title !== ch.title) this.act('chartTitle', () => { ch.title = title || ch.title; }, { id, title });
        else this.renderCharts();
      });
      // pegar desde el portapapeles del sistema
      this.ced.addEventListener('paste', e => {
        if (this.editing) return;
        e.preventDefault();
        const text = (e.clipboardData || window.clipboardData).getData('text');
        if (this.clip && this.clip.text === text) { this.paste(); return; }
        if (text) this.pasteText(text);
      });
      window.addEventListener('resize', () => { if (!this.tds) return; this.renderSel(); this.renderRefs(); });
    }
    isMine(el) { return el && (el === document.body || this.root.contains(el)); }
    onGridDown(e) {
      if (e.button !== 0) return;
      this.tabAnchor = null;
      const t = e.target;
      this.closeMenus();
      const fb = t.closest('.fbtn');
      if (fb) { e.preventDefault(); if (this.editing && !this.commitEdit()) return; this.openFilterMenu(+fb.dataset.fcol, fb); return; }
      if (t.closest('.fillh')) { e.preventDefault(); e.stopPropagation(); if (this.editing && !this.commitEdit()) return; this.drag = { type: 'fill', src: this.range, dir: null, n: 0 }; this.lastPt = { x: e.clientX, y: e.clientY }; this.startAuto(); return; }
      const chart = t.closest('.chart');
      if (chart) {
        if (t.closest('[data-chx]')) return;
        if (t.matches('[data-chtitle]') && t.isContentEditable) return;
        if (t.closest('.ch-bar') || t.closest('svg')) {
          e.preventDefault();
          const ch = this.m.charts.find(x => x.id === chart.dataset.id);
          this.drag = { type: 'chart', ch, el: chart, x0: e.clientX, y0: e.clientY, ox: ch.x, oy: ch.y };
        }
        return;
      }
      if (t.classList.contains('rsz')) { e.preventDefault(); const c = +t.dataset.c; this.drag = { type: 'resize', c, x0: e.clientX, w0: this.m.colW[c] }; return; }
      if (t === this.ced) return;
      const th = t.closest('th');
      if (th) {
        e.preventDefault();
        if (this.editing && !this.commitEdit()) return;
        const R = this.m.R, C = this.m.C;
        if (th.classList.contains('ch')) { const c = +th.dataset.c; if (e.shiftKey) this.select(0, this.sel.ac, R - 1, c, true); else this.select(0, c, R - 1, c, true); this.drag = { type: 'cols', c0: e.shiftKey ? this.sel.ac : c }; }
        else if (th.classList.contains('rh')) { const r = +th.dataset.r; if (e.shiftKey) this.select(this.sel.ar, 0, r, C - 1, true); else this.select(r, 0, r, C - 1, true); this.drag = { type: 'rows', r0: e.shiftKey ? this.sel.ar : r }; }
        else { this.select(0, 0, R - 1, C - 1, true); this.emit({ type: 'select' }); }
        this.lastPt = { x: e.clientX, y: e.clientY }; this.startAuto();
        return;
      }
      const td = t.closest('td.c');
      if (!td) return;
      const r = +td.dataset.r, c = +td.dataset.c;
      if (this.editing && this.isPointable()) {
        e.preventDefault();
        this.insertRef({ r1: r, c1: c, r2: r, c2: c });
        this.drag = { type: 'point', r0: r, c0: c };
        this.lastPt = { x: e.clientX, y: e.clientY }; this.startAuto();
        return;
      }
      e.preventDefault();
      if (this.editing && !this.commitEdit()) return;
      if (e.shiftKey) this.select(this.sel.ar, this.sel.ac, r, c, true);
      else this.select(r, c, r, c, true);
      this.drag = { type: 'sel' };
      this.lastPt = { x: e.clientX, y: e.clientY }; this.startAuto();
      this.focus();
    }
    onGridClick(e) {
      const x = e.target.closest('[data-chx]');
      if (x) { const id = x.closest('.chart').dataset.id; this.act('chartDel', () => { this.m.charts = this.m.charts.filter(c => c.id !== id); }, { id }); return; }
      const t = e.target.closest('[data-chtitle]');
      if (t && !t.isContentEditable) {
        t.contentEditable = 'true'; t.focus();
        const rg = document.createRange(); rg.selectNodeContents(t); const s = getSelection(); s.removeAllRanges(); s.addRange(rg);
      }
    }
    onGridDbl(e) {
      const t = e.target;
      if (t.closest('.fillh')) { this.fillDouble(); return; }
      if (t.classList.contains('rsz')) { this.autofit(+t.dataset.c); return; }
      const td = t.closest('td.c');
      if (td && !this.editing) { e.preventDefault(); this.beginEdit('edit'); }
    }
    cellFromPoint(x, y) {
      const wr = this.wrap.getBoundingClientRect();
      x = Math.max(wr.left + RW + 2, Math.min(wr.right - 4, x));
      y = Math.max(wr.top + HH + 2, Math.min(wr.bottom - 4, y));
      const els = document.elementsFromPoint(x, y);
      for (const el of els) { const td = el.closest && el.closest('td.c'); if (td) return { r: +td.dataset.r, c: +td.dataset.c }; }
      return null;
    }
    colFromPoint(x) {
      const wr = this.wrap.getBoundingClientRect(); x = Math.max(wr.left + RW + 2, Math.min(wr.right - 4, x));
      for (const th of this.chs) { const b = th.getBoundingClientRect(); if (x >= b.left && x < b.right) return +th.dataset.c; }
      return null;
    }
    rowFromPoint(y) {
      const wr = this.wrap.getBoundingClientRect(); y = Math.max(wr.top + HH + 2, Math.min(wr.bottom - 4, y));
      for (const th of this.rhs) { const b = th.getBoundingClientRect(); if (b.height && y >= b.top && y < b.bottom) return +th.dataset.r; }
      return null;
    }
    startAuto() {
      cancelAnimationFrame(this.autoRaf);
      const step = () => {
        if (!this.drag || !['sel', 'fill', 'point', 'cols', 'rows'].includes(this.drag.type)) return;
        const wr = this.wrap.getBoundingClientRect(); const p = this.lastPt; let moved = false;
        if (p) {
          if (p.y > wr.bottom - 6) { this.wrap.scrollTop += 14; moved = true; } else if (p.y < wr.top + HH) { this.wrap.scrollTop -= 14; moved = true; }
          if (p.x > wr.right - 6) { this.wrap.scrollLeft += 14; moved = true; } else if (p.x < wr.left + RW) { this.wrap.scrollLeft -= 14; moved = true; }
          if (moved) this.dragUpdate(p.x, p.y);
        }
        this.autoRaf = requestAnimationFrame(step);
      };
      this.autoRaf = requestAnimationFrame(step);
    }
    onMove(e) {
      if (!this.drag) return;
      this.lastPt = { x: e.clientX, y: e.clientY };
      this.dragUpdate(e.clientX, e.clientY);
    }
    dragUpdate(x, y) {
      const d = this.drag; if (!d) return;
      if (d.type === 'resize') { this.m.colW[d.c] = Math.max(16, Math.round(d.w0 + x - d.x0)); this.cols[d.c].style.width = this.m.colW[d.c] + 'px'; this.renderSel(); this.renderCharts(); return; }
      if (d.type === 'chart') { d.ch.x = Math.max(0, d.ox + x - d.x0); d.ch.y = Math.max(HH, d.oy + y - d.y0); d.el.style.left = d.ch.x + 'px'; d.el.style.top = d.ch.y + 'px'; return; }
      if (d.type === 'cols') { const c = this.colFromPoint(x); if (c !== null) this.select(0, d.c0, this.m.R - 1, c, true); return; }
      if (d.type === 'rows') { const r = this.rowFromPoint(y); if (r !== null) this.select(d.r0, 0, r, this.m.C - 1, true); return; }
      const cell = this.cellFromPoint(x, y); if (!cell) return;
      if (d.type === 'sel') {
        if (cell.r !== this.sel.fr || cell.c !== this.sel.fc) {
          this.select(this.sel.ar, this.sel.ac, cell.r, cell.c, true);
          const g = this.range; this.namebox.value = (g.r2 - g.r1 + 1) + 'F x ' + (g.c2 - g.c1 + 1) + 'C';
        }
      } else if (d.type === 'point') {
        this.insertRef({ r1: Math.min(d.r0, cell.r), c1: Math.min(d.c0, cell.c), r2: Math.max(d.r0, cell.r), c2: Math.max(d.c0, cell.c) });
      } else if (d.type === 'fill') {
        const s = d.src; let dir = null, n = 0;
        const dn = cell.r - s.r2, up = s.r1 - cell.r, rt = cell.c - s.c2, lf = s.c1 - cell.c;
        const best = Math.max(dn, up, rt, lf);
        if (best > 0) {
          if (best === dn) { dir = 'down'; n = dn; } else if (best === up) { dir = 'up'; n = up; } else if (best === rt) { dir = 'right'; n = rt; } else { dir = 'left'; n = lf; }
        }
        d.dir = dir; d.n = n;
        if (dir) {
          const g = { ...s };
          if (dir === 'down') g.r2 = s.r2 + n; if (dir === 'up') g.r1 = s.r1 - n; if (dir === 'right') g.c2 = s.c2 + n; if (dir === 'left') g.c1 = s.c1 - n;
          this.placeBox(this.fillprev, g);
          const last = dir === 'down' ? addr(g.r2, s.c1) : dir === 'right' ? addr(s.r1, g.c2) : dir === 'up' ? addr(g.r1, s.c1) : addr(s.r1, g.c1);
          this.namebox.value = last;
        } else this.fillprev.style.display = 'none';
      }
    }
    onUp() {
      const d = this.drag; if (!d) return;
      this.drag = null; cancelAnimationFrame(this.autoRaf);
      if (d.type === 'sel' || d.type === 'cols' || d.type === 'rows') { this.renderSel(); this.emit({ type: 'select' }); this.focus(); }
      else if (d.type === 'point') { this.edInput().focus({ preventScroll: true }); }
      else if (d.type === 'resize') { this.act('colwidth', () => true, { c: d.c, w: this.m.colW[d.c] }); this.focus(); }
      else if (d.type === 'fill') {
        this.fillprev.style.display = 'none';
        if (d.dir && d.n > 0) this.doFill(d.src, d.dir, d.n);
        else this.renderSel();
        this.focus();
      }
      else if (d.type === 'chart') { this.focus(); }
    }
    doFill(s, dir, n) {
      const g = { ...s };
      if (dir === 'down') g.r2 = Math.min(this.m.R - 1, s.r2 + n); if (dir === 'up') g.r1 = Math.max(0, s.r1 - n);
      if (dir === 'right') g.c2 = Math.min(this.m.C - 1, s.c2 + n); if (dir === 'left') g.c1 = Math.max(0, s.c1 - n);
      this.act('fill', () => this.m.fill(s, dir, n), { src: rangeAddr(s), dir, n, to: rangeAddr(g) });
      this.sel = { ar: g.r1, ac: g.c1, fr: g.r2, fc: g.c2 };
      if (dir === 'down' || dir === 'right') this.sel = { ar: s.r1, ac: s.c1, fr: g.r2, fc: g.c2 };
      this.renderSel();
    }
    fillDouble() {
      const s = this.range, m = this.m;
      let col = s.c1 - 1;
      if (col < 0 || m.isEmpty(s.r2 + 1, col)) col = s.c2 + 1;
      if (col >= m.C || m.isEmpty(s.r2 + 1, col)) { this.toast('No hay datos al lado para saber hasta dónde rellenar'); return; }
      let end = s.r2 + 1; while (end + 1 < m.R && !m.isEmpty(end + 1, col)) end++;
      this.doFill(s, 'down', end - s.r2);
    }
    autofit(c) {
      const ctx = this.measure; let w = 30;
      for (let r = 0; r < this.m.R; r++) {
        const t = this.m.text(r, c); if (!t) continue;
        const s = this.m.style(r, c);
        ctx.font = (s.b ? '700 ' : '') + '13px "Segoe UI", Calibri, Arial, sans-serif';
        w = Math.max(w, ctx.measureText(t).width + 14 + (this.m.filter && r === this.m.filter.r1 ? 18 : 0));
      }
      this.act('colwidth', () => { this.m.colW[c] = Math.ceil(w); }, { c, w: Math.ceil(w), auto: true });
    }

    /* ---------- teclado ---------- */
    onKey(e) {
      if (!this.active) return;
      if (!this.dlgEl.hidden) {
        if (e.key === 'Escape') { e.preventDefault(); this.closeDialog(); }
        else if (e.key === 'Enter' && !e.target.matches('textarea,button')) { e.preventDefault(); this.dlgOk(); }
        return;
      }
      if (this.menuHost.firstChild) {
        if (e.key === 'Escape') { e.preventDefault(); this.closeMenus(); this.focus(); return; }
        if (this.menuHost.contains(e.target)) return;
      }
      const t = e.target;
      if (t === this.namebox) return;
      if (t !== this.ced && t !== this.fbar && !(t === document.body || (this.root.contains(t) && !t.matches('input,select,textarea,[contenteditable=true]')))) return;
      const k = e.key, ctrl = e.ctrlKey || e.metaKey;
      if (this.editing) {
        if (this.acItems && this.acItems.length) {
          if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); this.acIdx = (this.acIdx + (k === 'ArrowDown' ? 1 : this.acItems.length - 1)) % this.acItems.length; this.updateAssist(); return; }
          if (k === 'Tab') { e.preventDefault(); this.acceptAc(this.acItems[this.acIdx || 0]); return; }
        }
        if (k === 'Enter') { e.preventDefault(); this.commitEdit(e.shiftKey ? 'up' : 'down'); return; }
        if (k === 'Tab') { e.preventDefault(); this.commitEdit(e.shiftKey ? 'left' : 'right'); return; }
        if (k === 'Escape') { e.preventDefault(); this.cancelEdit(); return; }
        if (k === 'F4') {
          e.preventDefault();
          const inp = this.edInput(); const res = F.toggleAbs(inp.value, inp.selectionStart ?? inp.value.length);
          if (res) { inp.value = res.text; try { inp.setSelectionRange(res.caret, res.caret); } catch (er) { /* */ } this.editing.point = null; this.syncFrom(inp === this.fbar ? 'fbar' : 'cell'); this.emit({ type: 'f4' }); }
          return;
        }
        if (k.startsWith('Arrow') && this.editing.mode === 'enter' && !this.edInput().value.startsWith('=') && t !== this.fbar) {
          e.preventDefault();
          this.commitEdit({ ArrowDown: 'down', ArrowUp: 'up', ArrowLeft: 'left', ArrowRight: 'right' }[k]);
          return;
        }
        if (ctrl && (k === 'z' || k === 'Z')) { e.preventDefault(); this.cancelEdit(); this.undo(); return; }
        return;
      }
      if (t === this.fbar) return;
      if (ctrl) {
        const kl = k.toLowerCase();
        if (kl === 'z') { e.preventDefault(); this.undo(); return; }
        if (kl === 'y') { e.preventDefault(); this.redo(); return; }
        if (kl === 'c') { e.preventDefault(); this.copy(false); return; }
        if (kl === 'x') { e.preventDefault(); this.copy(true); return; }
        if (kl === 'v') { if (this.clip) { e.preventDefault(); this.paste(); } return; }
        if (kl === 'b' || kl === 'n') { e.preventDefault(); this.exec('bold'); return; }
        if (kl === 'i' || kl === 'k') { e.preventDefault(); this.exec('italic'); return; }
        if (kl === 'u') { e.preventDefault(); this.exec('underline'); return; }
        if (kl === 's' || kl === 'g') { e.preventDefault(); this.toast('¡Guardado! En Excel real guardás con Ctrl+G (en español) o Ctrl+S (en inglés).'); return; }
        if (kl === 'a') { e.preventDefault(); this.select(0, 0, this.m.R - 1, this.m.C - 1); return; }
        if (kl === 'l' && e.shiftKey) { e.preventDefault(); this.exec('filter'); return; }
        if (k === 'Home') { e.preventDefault(); this.select(0, 0); return; }
        if (k.startsWith('Arrow')) { e.preventDefault(); const dir = { ArrowDown: [1, 0], ArrowUp: [-1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[k]; this.move(dir[0], dir[1], e.shiftKey, true); return; }
        return;
      }
      if (e.altKey && (k === '=' || e.code === 'Equal' || e.code === 'Digit0')) { e.preventDefault(); this.exec('autosum'); return; }
      switch (k) {
        case 'ArrowDown': e.preventDefault(); this.move(1, 0, e.shiftKey); return;
        case 'ArrowUp': e.preventDefault(); this.move(-1, 0, e.shiftKey); return;
        case 'ArrowLeft': e.preventDefault(); this.move(0, -1, e.shiftKey); return;
        case 'ArrowRight': e.preventDefault(); this.move(0, 1, e.shiftKey); return;
        case 'Enter': e.preventDefault(); this.move(e.shiftKey ? -1 : 1, 0); return;
        case 'Tab': e.preventDefault(); this.move(0, e.shiftKey ? -1 : 1); return;
        case 'Delete': case 'Backspace': e.preventDefault(); this.clearContents(); return;
        case 'F2': e.preventDefault(); this.beginEdit('edit'); return;
        case 'Escape': if (this.clip) { this.clip = null; this.renderSel(); } return;
        case 'Home': e.preventDefault(); this.select(this.sel.ar, 0); return;
      }
      if (t !== this.ced && k.length === 1 && !e.altKey) { this.ced.focus({ preventScroll: true }); }
    }

    /* ---------- portapapeles ---------- */
    copy(cut) {
      const g = this.range; const cells = [];
      const rmax = Math.min(g.r2, this.m.usedBounds().r2 < 0 ? g.r1 : Math.max(g.r1, Math.min(g.r2, this.m.R - 1)));
      for (let r = g.r1; r <= g.r2; r++) { const row = []; for (let c = g.c1; c <= g.c2; c++) { const x = this.m.cell(r, c); row.push(x ? JSON.parse(JSON.stringify(x)) : null); } cells.push(row); }
      const text = cells.map((row, i) => row.map((x, j) => this.m.text(g.r1 + i, g.c1 + j)).join('\t')).join('\n');
      this.clip = { g: { r1: g.r1, c1: g.c1, r2: g.r2, c2: g.c2 }, cells, cut, text };
      void rmax;
      try { navigator.clipboard && navigator.clipboard.writeText(text).catch(() => {}); } catch (e) { /* */ }
      this.renderSel();
      this.emit({ type: cut ? 'cut' : 'copy', range: rangeAddr(g) });
    }
    paste() {
      const cl = this.clip; if (!cl) return;
      const r0 = this.sel.ar, c0 = this.sel.ac;
      const h = cl.cells.length, w = cl.cells[0].length;
      const tgt = { r1: r0, c1: c0, r2: Math.min(this.m.R - 1, r0 + h - 1), c2: Math.min(this.m.C - 1, c0 + w - 1) };
      this.act('paste', () => {
        if (cl.cut) for (let r = cl.g.r1; r <= cl.g.r2; r++) for (let c = cl.g.c1; c <= cl.g.c2; c++) { delete this.m.cells[Model.K(r, c)]; }
        for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) {
          const r = r0 + i, c = c0 + j; if (r >= this.m.R || c >= this.m.C) continue;
          const x = cl.cells[i][j];
          if (!x) { delete this.m.cells[Model.K(r, c)]; continue; }
          const nx = JSON.parse(JSON.stringify(x));
          if (!cl.cut && nx.raw[0] === '=') nx.raw = F.shiftFormula(nx.raw, r - (cl.g.r1 + i), c - (cl.g.c1 + j));
          this.m.cells[Model.K(r, c)] = nx;
        }
        this.m.dirty();
      }, { from: rangeAddr(cl.g), to: rangeAddr(tgt), cut: cl.cut });
      if (cl.cut) this.clip = null;
      this.sel = { ar: tgt.r1, ac: tgt.c1, fr: tgt.r2, fc: tgt.c2 }; this.renderSel();
    }
    pasteText(text) {
      const rows = text.replace(/\r/g, '').replace(/\n$/, '').split('\n').map(l => l.split('\t'));
      const r0 = this.sel.ar, c0 = this.sel.ac;
      this.act('paste', () => { rows.forEach((row, i) => row.forEach((v, j) => { if (r0 + i < this.m.R && c0 + j < this.m.C) this.m.setRaw(r0 + i, c0 + j, v); })); }, { text: true });
    }
    clearContents() {
      const g = this.range;
      let any = false;
      for (let r = g.r1; r <= g.r2; r++) for (let c = g.c1; c <= g.c2; c++) if (!this.m.isEmpty(r, c)) any = true;
      if (!any) { this.emit({ type: 'clear', range: rangeAddr(g), empty: true }); return; }
      this.act('clear', () => { for (let r = g.r1; r <= g.r2; r++) for (let c = g.c1; c <= g.c2; c++) this.m.setRaw(r, c, ''); }, { range: rangeAddr(g) });
    }

    /* ---------- comandos ---------- */
    applyStyle(patch, type = 'format', info = {}) {
      const g = this.range; const rmax = g.r2;
      this.act(type, () => { for (let r = g.r1; r <= rmax; r++) for (let c = g.c1; c <= g.c2; c++) this.m.setStyle(r, c, typeof patch === 'function' ? patch(r, c) : patch); }, Object.assign({ range: rangeAddr(g), patch: typeof patch === 'function' ? null : patch }, info));
    }
    exec(cmd, el) {
      const m = this.m; const g = this.range; const s0 = m.style(this.sel.ar, this.sel.ac);
      const keepEdit = cmd.startsWith('fn:') || cmd === 'insertFn';
      if (this.editing && !keepEdit && !['undo', 'redo', 'save'].includes(cmd)) { if (!this.commitEdit()) return; }
      const [base, arg, arg2] = cmd.split(':');
      switch (base) {
        case 'undo': this.undo(); break;
        case 'redo': this.redo(); break;
        case 'save': this.toast('¡Listo, guardado! En Excel real: Ctrl+G (español) o Ctrl+S (inglés).'); break;
        case 'copy': this.copy(false); break;
        case 'cut': this.copy(true); break;
        case 'paste': if (this.clip) this.paste(); else this.toast('Primero copiá algo con Copiar (Ctrl+C)'); break;
        case 'bold': this.applyStyle({ b: s0.b ? undefined : true }, 'format', { what: 'bold' }); break;
        case 'italic': this.applyStyle({ i: s0.i ? undefined : true }, 'format', { what: 'italic' }); break;
        case 'underline': this.applyStyle({ u: s0.u ? undefined : true }, 'format', { what: 'underline' }); break;
        case 'alignL': this.applyStyle({ align: s0.align === 'left' ? undefined : 'left' }, 'format', { what: 'align' }); break;
        case 'alignC': this.applyStyle({ align: s0.align === 'center' ? undefined : 'center' }, 'format', { what: 'align' }); break;
        case 'alignR': this.applyStyle({ align: s0.align === 'right' ? undefined : 'right' }, 'format', { what: 'align' }); break;
        case 'fillApply': this.applyStyle({ fill: this.lastFill }, 'format', { what: 'fill' }); break;
        case 'fontApply': this.applyStyle({ color: this.lastFont }, 'format', { what: 'color' }); break;
        case 'fill': { const col = arg === 'none' ? undefined : '#' + arg2; if (col) this.lastFill = col; this.updateSwatches(); this.applyStyle({ fill: col }, 'format', { what: 'fill' }); break; }
        case 'fcolor': { const col = '#' + arg2; this.lastFont = col; this.updateSwatches(); this.applyStyle({ color: col }, 'format', { what: 'color' }); break; }
        case 'bd': this.applyBorders(arg); break;
        case 'fmt': this.applyStyle({ fmt: arg === 'general' ? undefined : arg, dec: undefined }, 'format', { what: 'numfmt', fmt: arg }); break;
        case 'fmtCurrency': this.applyStyle({ fmt: 'currency', dec: undefined }, 'format', { what: 'numfmt', fmt: 'currency' }); break;
        case 'fmtPercent': this.applyStyle({ fmt: 'percent', dec: undefined }, 'format', { what: 'numfmt', fmt: 'percent' }); break;
        case 'fmtThousands': this.applyStyle({ fmt: 'number', dec: undefined }, 'format', { what: 'numfmt', fmt: 'number' }); break;
        case 'decInc': case 'decDec': {
          const d = base === 'decInc' ? 1 : -1;
          this.applyStyle((r, c) => {
            const st = m.style(r, c); const v = m.value(r, c);
            let cur = st.dec;
            if (cur === undefined) { const f = st.fmt; cur = f === 'currency' || f === 'number' ? 2 : f === 'percent' ? 0 : (typeof v === 'number' ? ((F.formatGeneral(v).split(',')[1] || '').length) : 0); }
            return { dec: Math.max(0, Math.min(10, cur + d)) };
          }, 'format', { what: 'decimals' });
          break;
        }
        case 'clr':
          if (arg === 'content') this.clearContents();
          else this.act(arg === 'fmt' ? 'format' : 'clear', () => { for (let r = g.r1; r <= g.r2; r++) for (let c = g.c1; c <= g.c2; c++) { if (arg === 'all') m.setRaw(r, c, ''); m.clearStyle(r, c); } if (arg === 'all') m.cf = m.cf.filter(x => !inter(x, g)); }, { range: rangeAddr(g), what: 'clear-' + arg });
          break;
        case 'autosum': this.autoSum('SUMA'); break;
        case 'as': this.autoSum(arg); break;
        case 'sortAZ': this.sortQuick(false); break;
        case 'sortZA': this.sortQuick(true); break;
        case 'sortDlg': this.sortDialog(); break;
        case 'filter': this.toggleFilter(); break;
        case 'filterClear': this.clearFilters(); break;
        case 'cf': this.cfCommand(arg, arg2); break;
        case 'chart': this.insertChart(arg); break;
        case 'insertFn': this.insertFnDialog(); break;
        case 'fn': this.insertText(this.editing ? arg + '(' : '=' + arg + '('); this.emit({ type: 'fnInsert', fn: arg }); break;
        case 'file': this.emit({ type: 'file', cmd: arg }); if (this.opts.onFile) this.opts.onFile(arg); break;
        default: break;
      }
      if (!keepEdit && !this.editing && this.dlgEl.hidden) this.focus();
    }
    updateSwatches() {
      const a = this.root.querySelector('[data-sw=fill]'), b = this.root.querySelector('[data-sw=font]');
      if (a) a.style.background = this.lastFill; if (b) b.style.background = this.lastFont;
    }
    applyBorders(kind) {
      const g = this.range;
      this.applyStyle((r, c) => {
        if (kind === 'none') return { bd: undefined };
        if (kind === 'all') return { bd: { t: 1, b: 1, l: 1, r: 1 } };
        const w = kind === 'thickOut' ? 2 : 1;
        const cur = Object.assign({}, this.m.style(r, c).bd || {});
        if (r === g.r1) cur.t = w; if (r === g.r2) cur.b = w; if (c === g.c1) cur.l = w; if (c === g.c2) cur.r = w;
        return { bd: cur };
      }, 'format', { what: 'borders', kind });
    }
    autoSum(fn) {
      const m = this.m; const g = this.range;
      const isNum = (r, c) => typeof m.value(r, c) === 'number';
      if (this.isSingle()) {
        const r = g.r1, c = g.c1;
        let rng = null;
        let k = r - 1; while (k >= 0 && m.isEmpty(k, c)) k--;
        if (k >= 0 && isNum(k, c)) { let top = k; while (top - 1 >= 0 && isNum(top - 1, c)) top--; rng = { r1: top, c1: c, r2: r - 1, c2: c }; }
        if (!rng) { let j = c - 1; while (j >= 0 && m.isEmpty(r, j)) j--; if (j >= 0 && isNum(r, j)) { let lf = j; while (lf - 1 >= 0 && isNum(r, lf - 1)) lf--; rng = { r1: r, c1: lf, r2: r, c2: c - 1 }; } }
        const text = '=' + fn + '(' + (rng ? rangeAddr(rng) : '') + ')';
        this.beginEdit('edit', text);
        const inp = this.edInput(); const p = text.length - 1;
        if (rng) { const st = text.indexOf('(') + 1; try { inp.setSelectionRange(st, p); } catch (e) { /* */ } this.editing.point = null; }
        else try { inp.setSelectionRange(p, p); } catch (e) { /* */ }
        this.emit({ type: 'autosum', fn, proposal: text });
        return;
      }
      // rango: pone el resultado debajo de cada columna
      const tr = g.r2 + 1; if (tr >= m.R) return;
      this.act('edit', () => { for (let c = g.c1; c <= g.c2; c++) m.setRaw(tr, c, '=' + fn + '(' + rangeAddr({ r1: g.r1, c1: c, r2: g.r2, c2: c }) + ')'); }, { addr: addr(tr, g.c1), r: tr, c: g.c1, raw: m.raw(tr, g.c1), autosum: true });
    }

    /* ---------- ordenar ---------- */
    regionForData() {
      const g = this.range, m = this.m;
      const reg = m.currentRegion(this.sel.ar, this.sel.ac);
      if (reg.r1 === reg.r2 && reg.c1 === reg.c2 && m.isEmpty(reg.r1, reg.c1)) return null;
      return reg;
    }
    sortQuick(desc) {
      const m = this.m; const g = this.range; const single = this.isSingle();
      const keyC = this.sel.ac;
      const go = reg => {
        if (!reg) { this.toast('Hacé clic en una celda dentro de la tabla antes de ordenar'); return; }
        const header = m.detectHeader(reg);
        this.act('sort', () => m.sortRegion(reg, [{ c: keyC, desc }], header), { reg: rangeAddr(reg), keys: [{ c: keyC, desc }], header, quick: true });
      };
      if (single) return go(this.regionForData());
      const reg0 = m.currentRegion(this.sel.ar, this.sel.ac);
      const sg = { r1: g.r1, c1: g.c1, r2: Math.min(g.r2, Math.max(reg0.r2, g.r1)), c2: g.c2 };
      if (reg0.c1 < g.c1 || reg0.c2 > g.c2) {
        this.dialog({
          title: 'Advertencia antes de ordenar', cls: 'warn',
          body: `<p>Excel encontró datos junto a tu selección. Si ordenás solo esta columna, <b>las filas se van a mezclar</b> (por ejemplo, una vendedora quedaría con el producto de otra).</p><p>¿Qué querés hacer?</p>
            <label class="radio"><input type="radio" name="sw" value="expand" checked> Ampliar la selección</label>
            <label class="radio"><input type="radio" name="sw" value="cur"> Continuar con la selección actual</label>`,
          okLabel: 'Ordenar',
          ok: root => {
            const v = root.querySelector('input[name=sw]:checked').value;
            if (v === 'expand') go({ r1: reg0.r1, c1: reg0.c1, r2: reg0.r2, c2: reg0.c2 });
            else { const header = m.detectHeader(sg); this.act('sort', () => m.sortRegion(sg, [{ c: keyC, desc }], header), { reg: rangeAddr(sg), keys: [{ c: keyC, desc }], header, quick: true, narrow: true }); }
          }
        });
        return;
      }
      go({ r1: g.r1, c1: g.c1, r2: sg.r2, c2: g.c2 });
    }
    sortDialog() {
      const m = this.m;
      const reg = this.isSingle() ? this.regionForData() : { ...this.range, r2: Math.min(this.range.r2, m.currentRegion(this.sel.ar, this.sel.ac).r2) };
      if (!reg) { this.toast('Hacé clic en una celda dentro de la tabla antes de ordenar'); return; }
      let header = m.detectHeader(reg);
      let levels = [{ c: Math.max(reg.c1, Math.min(reg.c2, this.sel.ac)), desc: false }];
      const colLabel = c => header ? m.text(reg.r1, c) : 'Columna ' + colName(c);
      const draw = root => {
        const rows = levels.map((L, i) => {
          const numeric = m.colIsNumeric(reg, L.c, header);
          const opts = []; for (let c = reg.c1; c <= reg.c2; c++) opts.push(`<option value="${c}" ${c === L.c ? 'selected' : ''}>${esc(colLabel(c))}</option>`);
          return `<div class="lvl" data-i="${i}"><span class="lvl-n">${i === 0 ? 'Ordenar por' : 'Luego por'}</span>
            <select class="lvl-col" data-i="${i}" aria-label="Columna">${opts.join('')}</select>
            <span class="lvl-fake">Valores de celda</span>
            <select class="lvl-ord" data-i="${i}" aria-label="Orden"><option value="asc" ${!L.desc ? 'selected' : ''}>${numeric ? 'De menor a mayor' : 'A a Z'}</option><option value="desc" ${L.desc ? 'selected' : ''}>${numeric ? 'De mayor a menor' : 'Z a A'}</option></select></div>`;
        }).join('');
        root.querySelector('.lvls').innerHTML = rows;
        root.querySelector('.hdr').checked = header;
      };
      const root = this.dialog({
        title: 'Ordenar', cls: 'sortdlg', wide: true,
        body: `<div class="sd-top"><button class="btn sm" data-sd="add">+ Agregar nivel</button><button class="btn sm" data-sd="del">✕ Eliminar nivel</button><label class="chk"><input type="checkbox" class="hdr"> Mis datos tienen encabezados</label></div>
          <div class="lvl head"><span class="lvl-n"></span><span>Columna</span><span>Ordenar según</span><span>Criterio de ordenación</span></div><div class="lvls"></div>
          <p class="note">Rango que se va a ordenar: <b>${rangeAddr(reg)}</b></p>`,
        okLabel: 'Aceptar',
        ok: () => {
          const keys = levels.map(L => ({ c: L.c, desc: L.desc }));
          this.act('sort', () => m.sortRegion(reg, keys, header), { reg: rangeAddr(reg), keys, header, dlg: true });
        }
      });
      draw(root);
      root.addEventListener('change', e => {
        const t = e.target;
        if (t.classList.contains('hdr')) { header = t.checked; draw(root); }
        if (t.classList.contains('lvl-col')) { levels[+t.dataset.i].c = +t.value; draw(root); }
        if (t.classList.contains('lvl-ord')) { levels[+t.dataset.i].desc = t.value === 'desc'; }
      });
      root.addEventListener('click', e => {
        const b = e.target.closest('[data-sd]'); if (!b) return;
        if (b.dataset.sd === 'add') { const used = new Set(levels.map(l => l.c)); let c = reg.c1; while (used.has(c) && c < reg.c2) c++; levels.push({ c, desc: false }); }
        else if (levels.length > 1) levels.pop();
        draw(root);
      });
    }

    /* ---------- filtros ---------- */
    toggleFilter() {
      const m = this.m;
      if (m.filter) { this.act('filter', () => { m.filter = null; }, { on: false }); return; }
      const reg = this.isSingle() ? this.regionForData() : this.range;
      if (!reg) { this.toast('Hacé clic en una celda dentro de la tabla para activar el filtro'); return; }
      if (reg.r2 >= m.R) reg.r2 = m.R - 1;
      const g = { r1: reg.r1, c1: reg.c1, r2: reg.r2, c2: reg.c2 };
      if (!this.isSingle()) { const cr = m.currentRegion(reg.r1, reg.c1); g.r2 = Math.min(reg.r2, cr.r2); }
      this.act('filter', () => {
        m.filter = { ...g, crit: {} };
        // como amigable: ensanchamos un poco las columnas cuyo encabezado quedaría tapado por la flechita
        const ctx = (this._mc = this._mc || document.createElement('canvas').getContext('2d'));
        ctx.font = '700 13px "Segoe UI", Calibri, Arial, sans-serif';
        for (let c = g.c1; c <= g.c2; c++) {
          const need = Math.ceil(ctx.measureText(m.display(g.r1, c).text || '').width) + 30;
          if (m.colW[c] < need) m.colW[c] = need;
        }
      }, { on: true, reg: rangeAddr(g) });
    }
    clearFilters() {
      const m = this.m;
      if (!m.filter) { this.toast('No hay filtros activos'); return; }
      this.act('filter', () => { m.filter.crit = {}; }, { clear: 'all' });
    }
    setCrit(c, crit, extra = {}) {
      const m = this.m;
      this.act('filter', () => { if (crit) m.filter.crit[c] = crit; else delete m.filter.crit[c]; }, Object.assign({ col: c, colAddr: colName(c), crit }, extra));
    }
    openFilterMenu(c, btn) {
      const m = this.m, f = m.filter; if (!f) return;
      this.closeMenus();
      const items = m.filterItems(c);
      const cr = f.crit[c];
      const numeric = m.colIsNumeric(f, c, true);
      const hdr = m.display(f.r1, c).text;
      const checked = it => !cr ? true : cr.vals ? cr.vals.includes(it.key) : true;
      const subs = numeric
        ? [['eq', 'Es igual a...'], ['neq', 'No es igual a...'], ['gt', 'Mayor que...'], ['gte', 'Mayor o igual que...'], ['lt', 'Menor que...'], ['lte', 'Menor o igual que...'], ['between', 'Entre...']]
        : [['eq', 'Es igual a...'], ['neq', 'No es igual a...'], ['begins', 'Comienza por...'], ['ends', 'Termina con...'], ['contains', 'Contiene...'], ['notcontains', 'No contiene...']];
      const el = document.createElement('div');
      el.className = 'menu fmenu';
      el.innerHTML = `
        <div class="mi" data-cmd="f:asc">${I.sortAZ}<span>${numeric ? 'Ordenar de menor a mayor' : 'Ordenar de A a Z'}</span></div>
        <div class="mi" data-cmd="f:desc">${I.sortZA}<span>${numeric ? 'Ordenar de mayor a menor' : 'Ordenar de Z a A'}</span></div>
        <div class="sep"></div>
        <div class="mi ${cr ? '' : 'dis'}" data-cmd="f:clear">${I.filterX}<span>Borrar filtro de "${esc(hdr)}"</span></div>
        <div class="mi has-sub" data-cmd="f:sub"><span class="ic"></span><span>${numeric ? 'Filtros de número' : 'Filtros de texto'}</span><i class="arr">›</i>
          <div class="menu">${subs.map(([op, l]) => `<div class="mi" data-cmd="f:op:${op}"><span>${l}</span></div>`).join('')}</div></div>
        <div class="fsearch"><input type="text" placeholder="Buscar" aria-label="Buscar valores"></div>
        <div class="flist">
          <label class="fall"><input type="checkbox" data-all> (Seleccionar todo)</label>
          ${items.map(it => `<label><input type="checkbox" data-key="${esc(it.key)}" ${checked(it) ? 'checked' : ''}> ${esc(it.label)}</label>`).join('')}
        </div>
        <div class="fbtns2"><button class="btn primary" data-f="ok">Aceptar</button><button class="btn" data-f="cancel">Cancelar</button></div>`;
      this.menuHost.appendChild(el);
      this.positionMenu(el, btn);
      const all = el.querySelector('[data-all]');
      const boxes = () => [...el.querySelectorAll('[data-key]')].filter(b => b.closest('label').style.display !== 'none');
      const syncAll = () => { const bs = boxes(); const n = bs.filter(b => b.checked).length; all.checked = n === bs.length; all.indeterminate = n > 0 && n < bs.length; };
      syncAll();
      el.addEventListener('change', e => {
        if (e.target === all) boxes().forEach(b => { b.checked = all.checked; });
        syncAll();
      });
      el.querySelector('.fsearch input').addEventListener('input', e => {
        const q = e.target.value.toLowerCase();
        el.querySelectorAll('[data-key]').forEach(b => { const show = !q || b.dataset.key.includes(q); b.closest('label').style.display = show ? '' : 'none'; if (q) b.checked = show; });
        syncAll();
      });
      el.addEventListener('click', e => {
        const t = e.target.closest('[data-cmd],[data-f]'); if (!t) return;
        const cmd = t.dataset.cmd || ('f:' + t.dataset.f);
        if (cmd === 'f:sub') { t.classList.toggle('open'); return; }
        if (cmd === 'f:asc' || cmd === 'f:desc') {
          this.closeMenus();
          const reg = { r1: f.r1, c1: f.c1, r2: f.r2, c2: f.c2 };
          this.act('sort', () => m.sortRegion(reg, [{ c, desc: cmd === 'f:desc' }], true), { reg: rangeAddr(reg), keys: [{ c, desc: cmd === 'f:desc' }], header: true, fromFilter: true });
          return;
        }
        if (cmd === 'f:clear') { if (!cr) return; this.closeMenus(); this.setCrit(c, null, { cleared: true }); return; }
        if (cmd.startsWith('f:op:')) { this.closeMenus(); this.customFilterDialog(c, cmd.slice(5), numeric, hdr); return; }
        if (cmd === 'f:cancel') { this.closeMenus(); this.focus(); return; }
        if (cmd === 'f:ok') {
          const allB = [...el.querySelectorAll('[data-key]')];
          const vis = boxes();
          const keys = vis.filter(b => b.checked).map(b => b.dataset.key);
          if (!keys.length) { this.toast('Tenés que dejar tildada al menos una opción'); return; }
          this.closeMenus();
          const isAll = keys.length === allB.length && !items.some(it => !keys.includes(it.key));
          if (isAll && !cr) { this.focus(); return; }
          // incluye valores ocultos por otras columnas que antes estaban permitidos
          this.setCrit(c, isAll ? null : { vals: keys }, { vals: keys });
          this.focus();
        }
      });
      this.emit({ type: 'filterMenu', col: c });
    }
    customFilterDialog(c, op, numeric, hdr) {
      const ops = numeric
        ? [['eq', 'es igual a'], ['neq', 'no es igual a'], ['gt', 'es mayor que'], ['gte', 'es mayor o igual que'], ['lt', 'es menor que'], ['lte', 'es menor o igual que'], ['between', 'está entre']]
        : [['eq', 'es igual a'], ['neq', 'no es igual a'], ['begins', 'comienza por'], ['ends', 'termina con'], ['contains', 'contiene'], ['notcontains', 'no contiene']];
      this.dialog({
        title: 'Autofiltro personalizado',
        body: `<p>Mostrar las filas en las cuales: <b>${esc(hdr)}</b></p>
          <div class="frow"><select class="cf-op" aria-label="Condición">${ops.map(([k, l]) => `<option value="${k}" ${k === op ? 'selected' : ''}>${l}</option>`).join('')}</select>
          <input class="cf-v1" type="text" aria-label="Valor" placeholder="${numeric ? 'ej. 10000' : 'ej. Sofi'}"></div>
          <div class="frow v2row" ${op === 'between' ? '' : 'hidden'}><span>y</span><input class="cf-v2" type="text" aria-label="Segundo valor"></div>`,
        okLabel: 'Aceptar',
        ok: root => {
          const o = root.querySelector('.cf-op').value;
          let v1 = root.querySelector('.cf-v1').value.trim(), v2 = root.querySelector('.cf-v2').value.trim();
          if (!v1) { this.toast('Escribí un valor'); return false; }
          if (numeric) { const a = F.numLike(v1.replace(/^\$\s?/, '')); const b = F.numLike(v2.replace(/^\$\s?/, '')); if (a === null || (o === 'between' && b === null)) { this.toast('Escribí un número (sin letras)'); return false; } v1 = a; v2 = b; }
          this.setCrit(c, { kind: numeric ? 'num' : 'text', op: o, v1, v2 }, { custom: true });
        },
        init: root => root.querySelector('.cf-op').addEventListener('change', e => { root.querySelector('.v2row').hidden = e.target.value !== 'between'; })
      });
    }

    /* ---------- formato condicional ---------- */
    cfCommand(kind, arg) {
      const m = this.m; const g0 = this.range;
      const g = { r1: g0.r1, c1: g0.c1, r2: g0.r2, c2: g0.c2 };
      if (g.r1 === 0 && g.r2 === m.R - 1) { const ub = m.usedBounds(); g.r2 = Math.max(0, ub.r2); }
      const label = rangeAddr(g);
      if (kind === 'clearSel') { const before = m.cf.length; this.act('cf', () => { m.cf = m.cf.filter(x => !inter(x, g)); }, { clear: 'sel', range: label, removed: before - m.cf.length }); return; }
      if (kind === 'clearAll') { this.act('cf', () => { m.cf = []; }, { clear: 'all' }); return; }
      if (kind === 'bar') { this.act('cf', () => { m.cf.push({ ...g, type: 'bar', color: '#' + (arg || '').replace('#', '') }); }, { rule: 'bar', range: label }); return; }
      if (kind === 'scale') { this.act('cf', () => { m.cf.push({ ...g, type: 'scale', scheme: arg }); }, { rule: 'scale', range: label }); return; }
      const titles = { gt: 'Es mayor que', lt: 'Es menor que', between: 'Entre', eq: 'Es igual a', text: 'Texto que contiene', dup: 'Valores duplicados', top: '10 superiores', bottom: '10 inferiores', avg: 'Por encima del promedio' };
      const prompts = { gt: 'Aplicar formato a las celdas que son MAYORES QUE:', lt: 'Aplicar formato a las celdas que son MENORES QUE:', between: 'Aplicar formato a las celdas que están ENTRE:', eq: 'Aplicar formato a las celdas que son IGUALES A:', text: 'Aplicar formato a las celdas que contienen el texto:', dup: 'Aplicar formato a las celdas que contienen valores duplicados.', top: 'Aplicar formato a las celdas que se encuentran en el grupo SUPERIOR:', bottom: 'Aplicar formato a las celdas que se encuentran en el grupo INFERIOR:', avg: 'Aplicar formato a las celdas que están POR ENCIMA DEL PROMEDIO.' };
      const hasV = !['dup', 'avg'].includes(kind);
      const styleSel = `<select class="cf-st" aria-label="Formato">${Object.entries(Model.CF_STYLES).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('')}</select>`;
      this.dialog({
        title: titles[kind] || 'Formato condicional',
        body: `<p>${prompts[kind]}</p>
          <div class="frow">${hasV ? `<input class="cf-v1" type="text" aria-label="Valor" ${kind === 'top' || kind === 'bottom' ? 'value="10"' : ''}>` : ''}${kind === 'between' ? '<span>y</span><input class="cf-v2" type="text" aria-label="Segundo valor">' : ''}<span>con</span>${styleSel}</div>
          <div class="cf-prev">Vista previa: <span class="cf-sample">$ 12.000</span></div>
          <p class="note">Se va a aplicar a: <b>${label}</b></p>`,
        okLabel: 'Aceptar',
        init: root => {
          const upd = () => { const st = Model.CF_STYLES[root.querySelector('.cf-st').value]; const s = root.querySelector('.cf-sample'); s.style.background = st.fill || '#fff'; s.style.color = st.color || '#000'; };
          root.querySelector('.cf-st').addEventListener('change', upd); upd();
        },
        ok: root => {
          let v1 = hasV ? root.querySelector('.cf-v1').value.trim() : null;
          let v2 = kind === 'between' ? root.querySelector('.cf-v2').value.trim() : null;
          const st = root.querySelector('.cf-st').value;
          if (hasV && v1 === '') { this.toast('Escribí un valor en la casilla'); return false; }
          if (['gt', 'lt', 'between', 'top', 'bottom'].includes(kind)) {
            const a = F.numLike(String(v1).replace(/^\$\s?/, '')); if (a === null) { this.toast('Para esta regla escribí un número, sin letras ni puntos de más'); return false; } v1 = a;
            if (kind === 'between') { const b = F.numLike(String(v2).replace(/^\$\s?/, '')); if (b === null) { this.toast('Completá el segundo número'); return false; } v2 = b; }
          }
          if (kind === 'eq') { const n = F.numLike(v1); if (n !== null) v1 = n; }
          this.act('cf', () => { m.cf.push({ ...g, type: kind, v1, v2, st }); }, { rule: kind, range: label, v1, v2, st });
        }
      });
    }

    /* ---------- gráficos ---------- */
    insertChart(type) {
      const m = this.m;
      let g = this.isSingle() ? this.regionForData() : { ...this.range };
      if (g && g.r1 === 0 && g.r2 === m.R - 1) g.r2 = Math.max(0, m.usedBounds().r2);
      if (!g) { this.toast('Primero seleccioná los datos que querés graficar'); return; }
      const d = m.chartData(g);
      if (!d) { this.toast('Para un gráfico necesitás al menos una columna con números. Seleccioná nombres + números.'); return; }
      const c2 = Math.min(m.C - 1, g.c2 + 2);
      const rc = this.cellRect(Math.max(0, g.r1), c2);
      const id = 'ch' + Date.now().toString(36) + Math.floor(Math.random() * 99);
      const title = d.series.length === 1 ? d.series[0].name : 'Título del gráfico';
      const names = { column: 'columnas', bar: 'barras', line: 'líneas', pie: 'circular' };
      // que el gráfico aparezca siempre dentro de lo que se ve (si no, la alumna no lo encuentra)
      const W = this.wrap, cw = 420, chh = 270;
      const vr = W.scrollLeft + W.clientWidth - 24, vb = W.scrollTop + W.clientHeight - 24;
      const gb = this.rangeRect ? this.rangeRect(g) : null;
      let x = rc.x + 10, y = rc.y + 4;
      if (x + cw > vr && gb && gb.y + gb.h + 14 + chh <= vb) { x = gb.x; y = gb.y + gb.h + 14; } // no entra a la derecha: debajo de los datos
      else if (x + cw > vr && gb && gb.x - cw - 16 >= W.scrollLeft + 50) { x = gb.x - cw - 16; y = gb.y + 4; } // o a la izquierda
      const nOv = m.charts.filter(o => Math.abs(o.x - x) < 30 && Math.abs(o.y - y) < 30).length; x += nOv * 28; y += nOv * 28;
      x = Math.max(Math.min(x, vr - cw), W.scrollLeft + 50);
      y = Math.max(Math.min(y, vb - chh), W.scrollTop + 28);
      this.act('chart', () => { m.charts.push({ id, type, r1: g.r1, c1: g.c1, r2: g.r2, c2: g.c2, title, x, y, w: cw, h: chh }); }, { chartType: type, range: rangeAddr(g), id });
      this.toast('Gráfico de ' + names[type] + ' insertado. Podés moverlo arrastrándolo.');
    }
    renderCharts() {
      const m = this.m;
      this.chartsEl.innerHTML = m.charts.map(ch => {
        const d = m.chartData(ch);
        const W = ch.w, H = ch.h - 58;
        const svg = d ? chartSVG(ch.type, d, W, H) : '<p class="ch-empty">Sin datos numéricos</p>';
        return `<div class="chart" data-id="${ch.id}" data-type="${ch.type}" style="left:${ch.x}px;top:${ch.y}px;width:${W}px;height:${ch.h}px">
          <div class="ch-bar"><span class="ch-grip">Gráfico · arrastrá para mover</span><button class="ch-x" data-chx title="Eliminar gráfico">✕</button></div>
          <div class="ch-title" data-chtitle title="Hacé clic para cambiar el título">${esc(ch.title)}</div>${svg}</div>`;
      }).join('');
    }

    /* ---------- insertar función ---------- */
    insertFnDialog() {
      const cats = ['Todas', 'Matemáticas', 'Estadísticas', 'Lógicas', 'Texto'];
      let pick = FUNCS[0].n;
      const root = this.dialog({
        title: 'Insertar función', wide: true,
        body: `<div class="frow"><label>Categoría: <select class="if-cat">${cats.map(c => `<option>${c}</option>`).join('')}</select></label></div>
          <div class="if-list" role="listbox"></div><div class="if-desc"></div>`,
        okLabel: 'Aceptar',
        ok: () => { this.insertText(this.editing ? pick + '(' : '=' + pick + '('); this.emit({ type: 'fnInsert', fn: pick }); }
      });
      const draw = () => {
        const cat = root.querySelector('.if-cat').value;
        const list = FUNCS.filter(f => cat === 'Todas' || f.cat === cat);
        if (!list.some(f => f.n === pick)) pick = list[0].n;
        root.querySelector('.if-list').innerHTML = list.map(f => `<div class="if-it${f.n === pick ? ' on' : ''}" data-fn="${f.n}">${f.n}</div>`).join('');
        const f = FUNCS.find(x => x.n === pick);
        root.querySelector('.if-desc').innerHTML = `<b>${esc(f.syn)}</b><p>${esc(f.d)}</p><p class="ex">Ejemplo: <code>${esc(f.ex)}</code></p>`;
      };
      root.querySelector('.if-cat').addEventListener('change', draw);
      root.querySelector('.if-list').addEventListener('click', e => { const it = e.target.closest('[data-fn]'); if (it) { pick = it.dataset.fn; draw(); } });
      root.querySelector('.if-list').addEventListener('dblclick', e => { if (e.target.closest('[data-fn]')) this.dlgOk(); });
      draw();
    }

    /* ---------- menús ---------- */
    openMenu(name, btn) {
      const wasOpen = this.menuHost.querySelector(`[data-menu="${name}"]`);
      this.closeMenus();
      if (wasOpen) { this.focus(); return; }
      const el = document.createElement('div'); el.className = 'menu'; el.dataset.menu = name;
      if (name === 'fillPal' || name === 'fontPal') {
        const cols = name === 'fillPal' ? FILLS : FCOLORS;
        el.classList.add('pal');
        el.innerHTML = `<div class="pal-t">${name === 'fillPal' ? 'Color de relleno' : 'Color de fuente'}</div><div class="pal-g">${cols.map(c => `<button class="swb" data-cmd="${name === 'fillPal' ? 'fill' : 'fcolor'}:c:${c.slice(1)}" title="${c}" style="background:${c}"></button>`).join('')}</div>${name === 'fillPal' ? '<div class="mi" data-cmd="fill:none"><span>Sin relleno</span></div>' : ''}`;
      } else {
        const build = items => items.map(it => it === '-' ? '<div class="sep"></div>' :
          `<div class="mi${it.sub ? ' has-sub' : ''}" data-cmd="${it.cmd}">${it.icon || '<span class="ic"></span>'}<span>${esc(it.label)}</span>${it.sub ? '<i class="arr">›</i><div class="menu">' + build(it.sub) + '</div>' : ''}</div>`).join('');
        el.innerHTML = build(MENUS[name] || []);
      }
      this.menuHost.appendChild(el);
      this.positionMenu(el, btn);
      btn.classList.add('pressed'); this.menuBtn = btn;
      this.emit({ type: 'menu', menu: name });
    }
    positionMenu(el, btn) {
      const b = btn.getBoundingClientRect();
      el.style.left = Math.max(4, Math.min(window.innerWidth - el.offsetWidth - 8, b.left)) + 'px';
      let top = b.bottom + 2;
      if (top + el.offsetHeight > window.innerHeight - 4) top = Math.max(4, window.innerHeight - el.offsetHeight - 4);
      el.style.top = top + 'px';
      el.querySelectorAll('.menu').forEach(sub => {
        const r = el.getBoundingClientRect();
        if (r.right + 240 > window.innerWidth) sub.classList.add('left');
      });
    }
    closeMenus() {
      if (this.menuHost) this.menuHost.innerHTML = '';
      if (this.menuBtn) { this.menuBtn.classList.remove('pressed'); this.menuBtn = null; }
    }

    /* ---------- diálogos ---------- */
    dialog({ title, body, ok, okLabel = 'Aceptar', cls = '', wide, init, noCancel }) {
      this.closeMenus();
      const d = this.dlgEl;
      d.hidden = false;
      d.innerHTML = `<div class="dlg ${cls}${wide ? ' wide' : ''}" role="dialog" aria-label="${esc(title)}"><div class="dlg-t">${esc(title)}<button class="dlg-x" data-dlg="cancel" title="Cerrar">✕</button></div><div class="dlg-b">${body}</div><div class="dlg-f"><button class="btn primary" data-dlg="ok">${esc(okLabel)}</button>${noCancel ? '' : '<button class="btn" data-dlg="cancel">Cancelar</button>'}</div></div>`;
      const root = d.querySelector('.dlg');
      this.dlgOkFn = ok;
      d.onclick = e => { const b = e.target.closest('[data-dlg]'); if (!b) return; if (b.dataset.dlg === 'ok') this.dlgOk(); else this.closeDialog(); };
      if (init) init(root);
      const first = root.querySelector('input[type=text],input:not([type]),select');
      setTimeout(() => { if (first) first.focus(); else root.querySelector('[data-dlg=ok]').focus(); }, 30);
      this.emit({ type: 'dialog', title });
      return root;
    }
    dlgOk() {
      const root = this.dlgEl.querySelector('.dlg'); if (!root) return;
      const fn = this.dlgOkFn;
      const keep = this.editing && fn && fn.length === 0;
      if (fn) { const res = fn(root); if (res === false) return; }
      this.closeDialog(true, keep);
    }
    closeDialog(silent, keepEdit) {
      if (this.dlgEl.hidden) return;
      this.dlgEl.hidden = true; this.dlgEl.innerHTML = ''; this.dlgOkFn = null;
      if (!silent) this.emit({ type: 'dialogClose' });
      if (this.editing) this.edInput().focus({ preventScroll: true }); else if (!keepEdit) this.focus();
    }
    formulaErrorDialog(raw, kind) {
      const q = (raw.match(/"/g) || []).length;
      const tips = [];
      if (q % 2) tips.push('Hay una comilla <b>"</b> sin cerrar. Los textos van entre dos comillas: <code>"Gran venta"</code>.');
      if (/\s[A-Za-zÁÉÍÓÚáéíóú]+\s?[A-Za-z]/.test(raw.replace(/"[^"]*"/g, '')) && !q) tips.push('Si escribiste un texto (como <i>Gran venta</i>), tiene que ir <b>entre comillas</b>.');
      if (/[;,]\s*[;,]{0}\)?$/.test(raw) || /[+\-*/^&;,(]$/.test(raw.trim())) tips.push('La fórmula termina en un signo o separador: falta completar algo después.');
      if (/[A-Za-z]\d+\s*\(/.test(raw)) tips.push('Revisá que no falte un signo (+, -, *, /) entre una celda y un paréntesis.');
      if (!tips.length) tips.push('Revisá los <b>paréntesis</b>, que cada argumento esté separado por <b>;</b> y que los textos vayan entre <b>comillas</b>.');
      this.dialog({
        title: 'Microsoft Excel', cls: 'warn', noCancel: true,
        body: `<p class="big">Hay un problema con esta fórmula.</p><p><code>${esc(raw)}</code></p><ul>${tips.map(t => `<li>${t}</li>`).join('')}</ul><p class="note">Al aceptar, volvés a la celda para corregirla.</p>`,
        okLabel: 'Aceptar',
        ok: () => { }
      });
    }
    toast(msg) {
      const t = this.toastEl; t.textContent = msg; t.classList.add('on');
      clearTimeout(this.toastT); this.toastT = setTimeout(() => t.classList.remove('on'), 3200);
    }
  }
  function inter(a, b) { return !(a.r2 < b.r1 || a.r1 > b.r2 || a.c2 < b.c1 || a.c1 > b.c2); }

  /* ---------- dibujo de gráficos ---------- */
  function niceStep(max) {
    if (max <= 0) return 1;
    const raw = max / 5; const p = Math.pow(10, Math.floor(Math.log10(raw))); const n = raw / p;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
  }
  const short = v => F.fmtNumber(v, Number.isInteger(v) ? 0 : 1, true);
  const cut = (s, n) => s.length > n ? s.slice(0, n - 1) + '…' : s;
  function chartSVG(type, d, W, H) {
    const allV = d.series.flatMap(s => s.vals);
    const legend = d.series.length > 1 ? `<g class="lg">${d.series.map((s, i) => `<rect x="${10 + i * 110}" y="${H - 12}" width="10" height="10" fill="${CHART_COLORS[i % 8]}"/><text x="${24 + i * 110}" y="${H - 3}">${esc(cut(s.name, 14))}</text>`).join('')}</g>` : '';
    if (type === 'pie') {
      const vals = d.series[0].vals.map(v => Math.max(0, v)); const tot = vals.reduce((a, b) => a + b, 0) || 1;
      const cx = Math.min(W * 0.36, H / 2 + 20), cy = H / 2, rr = Math.min(H / 2 - 10, W * 0.3);
      let a0 = -Math.PI / 2; let out = '';
      vals.forEach((v, i) => {
        const a1 = a0 + v / tot * Math.PI * 2;
        const large = a1 - a0 > Math.PI ? 1 : 0;
        const p0 = [cx + rr * Math.cos(a0), cy + rr * Math.sin(a0)], p1 = [cx + rr * Math.cos(a1), cy + rr * Math.sin(a1)];
        if (v > 0) out += vals.filter(x => x > 0).length === 1 ? `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="${CHART_COLORS[i % 8]}"/>` : `<path d="M${cx},${cy} L${p0[0].toFixed(1)},${p0[1].toFixed(1)} A${rr},${rr} 0 ${large} 1 ${p1[0].toFixed(1)},${p1[1].toFixed(1)} Z" fill="${CHART_COLORS[i % 8]}" stroke="#fff" stroke-width="1.5"/>`;
        const mid = (a0 + a1) / 2; const pct = Math.round(v / tot * 100);
        if (pct >= 5) out += `<text class="pl" x="${(cx + rr * 0.62 * Math.cos(mid)).toFixed(1)}" y="${(cy + rr * 0.62 * Math.sin(mid) + 4).toFixed(1)}" text-anchor="middle">${pct}%</text>`;
        a0 = a1;
      });
      const lx = cx + rr + 22;
      const leg = d.cats.map((c, i) => `<rect x="${lx}" y="${18 + i * 18}" width="10" height="10" fill="${CHART_COLORS[i % 8]}"/><text x="${lx + 15}" y="${27 + i * 18}">${esc(cut(c, 16))}</text>`).join('');
      return `<svg class="chsvg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${out}${leg}</svg>`;
    }
    const pad = { l: 58, r: 14, t: 10, b: d.series.length > 1 ? 44 : 30 };
    const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
    const max = Math.max(0, ...allV); const step = niceStep(max); const top = Math.max(step, Math.ceil(max / step) * step);
    let g = '';
    if (type === 'bar') {
      for (let v = 0; v <= top + 1e-9; v += step) { const x = pad.l + v / top * pw; g += `<line x1="${x}" y1="${pad.t}" x2="${x}" y2="${pad.t + ph}" class="gl"/><text x="${x}" y="${pad.t + ph + 14}" text-anchor="middle">${short(v)}</text>`; }
      const n = d.cats.length, S = d.series.length; const band = ph / n; const bh = band * 0.7 / S;
      d.cats.forEach((c, i) => {
        d.series.forEach((s, j) => { const w = Math.max(0, s.vals[i]) / top * pw; g += `<rect x="${pad.l}" y="${(pad.t + i * band + band * 0.15 + j * bh).toFixed(1)}" width="${w.toFixed(1)}" height="${bh.toFixed(1)}" fill="${CHART_COLORS[(S > 1 ? j : i) % 8]}"><title>${esc(c)}: ${short(s.vals[i])}</title></rect>`; });
        g += `<text x="${pad.l - 6}" y="${(pad.t + i * band + band / 2 + 4).toFixed(1)}" text-anchor="end">${esc(cut(c, 9))}</text>`;
      });
    } else {
      for (let v = 0; v <= top + 1e-9; v += step) { const y = pad.t + ph - v / top * ph; g += `<line x1="${pad.l}" y1="${y}" x2="${pad.l + pw}" y2="${y}" class="gl"/><text x="${pad.l - 6}" y="${y + 4}" text-anchor="end">${short(v)}</text>`; }
      const n = d.cats.length, S = d.series.length; const band = pw / n;
      if (type === 'line') {
        d.series.forEach((s, j) => {
          const pts = s.vals.map((v, i) => [pad.l + band * (i + 0.5), pad.t + ph - Math.max(0, v) / top * ph]);
          g += `<polyline fill="none" stroke="${CHART_COLORS[j % 8]}" stroke-width="2.5" stroke-linejoin="round" points="${pts.map(p => p.map(x => x.toFixed(1)).join(',')).join(' ')}"/>`;
          g += pts.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" fill="${CHART_COLORS[j % 8]}"><title>${esc(d.cats[i])}: ${short(s.vals[i])}</title></circle>`).join('');
        });
      } else {
        const bw = band * 0.7 / S;
        d.cats.forEach((c, i) => d.series.forEach((s, j) => {
          const h = Math.max(0, s.vals[i]) / top * ph;
          g += `<rect x="${(pad.l + i * band + band * 0.15 + j * bw).toFixed(1)}" y="${(pad.t + ph - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" fill="${CHART_COLORS[(S > 1 ? j : i) % 8]}"><title>${esc(c)}: ${short(s.vals[i])}</title></rect>`;
        }));
      }
      d.cats.forEach((c, i) => { g += `<text x="${(pad.l + band * (i + 0.5)).toFixed(1)}" y="${pad.t + ph + 16}" text-anchor="middle">${esc(cut(c, Math.max(4, Math.floor(band / 7))))}</text>`; });
      g += `<line x1="${pad.l}" y1="${pad.t + ph}" x2="${pad.l + pw}" y2="${pad.t + ph}" stroke="#888"/>`;
    }
    return `<svg class="chsvg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${g}${legend}</svg>`;
  }

  XL.FUNCS = FUNCS;
  window.XL = XL;
})();

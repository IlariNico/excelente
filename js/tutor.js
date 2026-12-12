/* App: pantallas, tutor paso a paso, ayudas, felicitaciones y progreso */
(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const KEY = 'excelente-progreso-v1';
  const store = {
    load() { try { return Object.assign({ done: {}, name: '' }, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return { done: {}, name: '' }; } },
    save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* sin almacenamiento */ } }
  };
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = a => a[Math.floor(Math.random() * a.length)];

  /* ---------- Celi, la mascota ---------- */
  function celi(mood = 'idle') {
    const eyes = mood === 'happy'
      ? '<path d="M38 58q7-9 14 0M68 58q7-9 14 0" fill="none" stroke="#14301F" stroke-width="5" stroke-linecap="round"/>'
      : mood === 'oops'
        ? '<ellipse cx="45" cy="58" rx="6.5" ry="8" fill="#14301F"/><ellipse cx="75" cy="58" rx="6.5" ry="8" fill="#14301F"/><circle cx="47" cy="55" r="2.4" fill="#fff"/><circle cx="77" cy="55" r="2.4" fill="#fff"/><path d="M36 45l14 4M84 45l-14 4" stroke="#14301F" stroke-width="3.5" stroke-linecap="round"/>'
        : '<ellipse cx="45" cy="58" rx="7" ry="9" fill="#14301F"/><ellipse cx="75" cy="58" rx="7" ry="9" fill="#14301F"/><circle cx="47.5" cy="54.5" r="2.8" fill="#fff"/><circle cx="77.5" cy="54.5" r="2.8" fill="#fff"/>';
    const mouth = mood === 'happy' ? '<path d="M46 74q14 16 28 0z" fill="#7A1E3B"/><path d="M52 80q8 5 16 0" fill="#F58BB0"/>'
      : mood === 'oops' ? '<ellipse cx="60" cy="79" rx="6" ry="5" fill="#7A1E3B"/>'
        : mood === 'think' ? '<path d="M50 79q10-5 20 0" fill="none" stroke="#14301F" stroke-width="4" stroke-linecap="round"/>'
          : '<path d="M48 75q12 11 24 0" fill="none" stroke="#14301F" stroke-width="4.5" stroke-linecap="round"/>';
    return `<svg class="celi" viewBox="0 0 120 124" role="img" aria-label="Celi, la mascota">
      <ellipse cx="60" cy="117" rx="34" ry="5" fill="rgba(0,0,0,.13)"/>
      <rect x="14" y="20" width="92" height="90" rx="24" fill="#26A065"/>
      <path d="M14 44a24 24 0 0 1 24-24h44a24 24 0 0 1 24 24v6H14z" fill="#3DBA7C"/>
      <path d="M45 20v90M75 20v90M14 88h92" stroke="#fff" stroke-opacity=".14" stroke-width="3"/>
      ${eyes}
      <ellipse cx="34" cy="73" rx="7" ry="4.5" fill="#FF8FB5" opacity=".75"/><ellipse cx="86" cy="73" rx="7" ry="4.5" fill="#FF8FB5" opacity=".75"/>
      ${mouth}
      <g transform="translate(88 18) rotate(18)"><path d="M0 0-15-9v18zM0 0l15-9v18z" fill="#E8467F"/><circle r="5" fill="#C92E66"/></g>
    </svg>`;
  }
  const star = on => `<svg viewBox="0 0 24 24" class="${on ? 'on' : ''}"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5L2.5 9.3l6.6-.8z" fill="${on ? '#FFC83D' : '#E2E5E9'}" stroke="${on ? '#E0A300' : '#D0D4DA'}" stroke-width="1"/></svg>`;
  const stars = n => [1, 2, 3].map(i => star(i <= n)).join('');

  /* ---------- confeti ---------- */
  function confetti(n = 60) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let cv = $('#confetti');
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'confetti'; document.body.appendChild(cv); }
    const W = cv.width = innerWidth, H = cv.height = innerHeight, ctx = cv.getContext('2d');
    const cols = ['#E8467F', '#FFC83D', '#26A065', '#6F52E0', '#3BA7D8', '#FF8FB5'];
    const ps = Array.from({ length: n }, () => ({ x: W * (0.25 + Math.random() * 0.5), y: H * 0.35, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 13 - 4, s: 5 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: pick(cols) }));
    const t0 = performance.now();
    cancelAnimationFrame(confetti.raf);
    const frame = t => {
      ctx.clearRect(0, 0, W, H);
      ps.forEach(p => { p.vy += 0.42; p.x += p.vx; p.y += p.vy; p.vx *= 0.99; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66); ctx.restore(); });
      if (t - t0 < 2200) confetti.raf = requestAnimationFrame(frame); else ctx.clearRect(0, 0, W, H);
    };
    confetti.raf = requestAnimationFrame(frame);
  }

  /* ---------- mensajes de error genéricos ---------- */
  function errMsg(v, a) {
    if (!(v instanceof F.XErr)) return null;
    if (v.code === F.ERR.NAME) {
      if (v.why.startsWith('fn:')) { const n = v.why.slice(3); const s = F.suggest(n); return `Excel no conoce la función <b>${esc(n)}</b>.${s && s !== n ? ` ¿Quisiste decir <b>${s}</b>?` : ' Revisá cómo está escrita.'}`; }
      if (v.why.startsWith('name:')) return `Excel no entiende "<b>${esc(v.why.slice(5))}</b>". Si es un texto, tiene que ir <b>entre comillas</b>; si es una celda, revisá que tenga letra y número (como G2).`;
      return 'Da <b>#¿NOMBRE?</b>: hay una palabra que Excel no reconoce. Revisá el nombre de la función y que los textos vayan entre comillas.';
    }
    if (v.code === F.ERR.DIV) return 'Da <b>#¡DIV/0!</b>: estás dividiendo por cero o por una celda vacía.';
    if (v.code === F.ERR.VALUE) return 'Da <b>#¡VALOR!</b>: la fórmula usa un texto como si fuera un número. Revisá las celdas que elegiste.';
    if (v.code === F.ERR.REF && v.why === 'circ') return `<b>Referencia circular</b>: la fórmula se usa a sí misma (la celda ${a ? a.addr : ''} quedó adentro de su propio rango). Sacala del rango.`;
    if (v.code === F.ERR.REF) return 'Da <b>#¡REF!</b>: la fórmula apunta a una celda que no existe.';
    return null;
  }

  const CHEAT = `
    <h2>Chuleta de Excel</h2><p>Todo esto funciona igual en Excel real (versión en español).</p>
    <div class="cg">
      <section><h3>Atajos de teclado</h3><table>
        <tr><td><kbd>Ctrl</kbd>+<kbd>Z</kbd></td><td>Deshacer</td></tr><tr><td><kbd>Ctrl</kbd>+<kbd>Y</kbd></td><td>Rehacer</td></tr>
        <tr><td><kbd>Ctrl</kbd>+<kbd>C</kbd> / <kbd>V</kbd> / <kbd>X</kbd></td><td>Copiar / Pegar / Cortar</td></tr>
        <tr><td><kbd>Ctrl</kbd>+<kbd>N</kbd></td><td>Negrita (en inglés: <kbd>Ctrl</kbd>+<kbd>B</kbd>)</td></tr>
        <tr><td><kbd>Ctrl</kbd>+<kbd>G</kbd></td><td>Guardar (en inglés: <kbd>Ctrl</kbd>+<kbd>S</kbd>)</td></tr>
        <tr><td><kbd>F2</kbd></td><td>Editar la celda</td></tr><tr><td><kbd>F4</kbd></td><td>Poner $ (fijar referencia)</td></tr>
        <tr><td><kbd>Enter</kbd> / <kbd>Tab</kbd></td><td>Confirmar y bajar / ir a la derecha</td></tr>
        <tr><td><kbd>Alt</kbd>+<kbd>=</kbd></td><td>Autosuma</td></tr><tr><td><kbd>Ctrl</kbd>+<kbd>Mayús</kbd>+<kbd>L</kbd></td><td>Activar filtros</td></tr>
        <tr><td><kbd>Ctrl</kbd>+flechas</td><td>Saltar al final de los datos</td></tr></table></section>
      <section><h3>Funciones</h3><table>
        <tr><td><code>=SUMA(A1:A9)</code></td><td>Suma</td></tr><tr><td><code>=PROMEDIO(A1:A9)</code></td><td>Promedio</td></tr>
        <tr><td><code>=MAX()</code> <code>=MIN()</code></td><td>El más grande / más chico</td></tr>
        <tr><td><code>=CONTAR()</code></td><td>Cuenta celdas con números</td></tr><tr><td><code>=CONTARA()</code></td><td>Cuenta celdas no vacías</td></tr>
        <tr><td><code>=SI(A1>5;"Sí";"No")</code></td><td>Elige según una condición</td></tr>
        <tr><td><code>=CONTAR.SI(B:B;"Sofi")</code></td><td>Cuenta con condición</td></tr>
        <tr><td><code>=SUMAR.SI(B:B;"Sofi";G:G)</code></td><td>Suma con condición</td></tr></table></section>
      <section><h3>¿Dónde está cada cosa?</h3><table>
        <tr><td>Negrita, colores, bordes</td><td>Inicio → Fuente</td></tr><tr><td>Moneda, %, decimales</td><td>Inicio → Número</td></tr>
        <tr><td>Formato condicional</td><td>Inicio → Estilos</td></tr><tr><td>Autosuma</td><td>Inicio → Edición o Fórmulas</td></tr>
        <tr><td>Ordenar y filtrar</td><td>Datos, o Inicio → Edición</td></tr><tr><td>Gráficos</td><td>Insertar → Gráficos</td></tr>
        <tr><td>Insertar función</td><td>Botón <i>fx</i> o Fórmulas</td></tr></table></section>
      <section><h3>Errores comunes</h3><table>
        <tr><td><b>#####</b></td><td>La columna es angosta: ensanchala.</td></tr><tr><td><b>#¡DIV/0!</b></td><td>Dividiste por cero o por una celda vacía.</td></tr>
        <tr><td><b>#¿NOMBRE?</b></td><td>Función mal escrita o texto sin comillas.</td></tr><tr><td><b>#¡VALOR!</b></td><td>Usaste texto donde va un número.</td></tr>
        <tr><td><b>#¡REF!</b></td><td>La fórmula apunta a una celda que no existe.</td></tr></table></section>
      <section><h3>Reglas de oro</h3><table>
        <tr><td>1</td><td>Toda fórmula empieza con <code>=</code></td></tr><tr><td>2</td><td>Usá celdas (<code>E2*F2</code>) en vez de números</td></tr>
        <tr><td>3</td><td>Los textos en fórmulas van entre comillas</td></tr><tr><td>4</td><td>En español se separa con <code>;</code> (en inglés con <code>,</code>)</td></tr>
        <tr><td>5</td><td><code>$</code> fija una celda al copiar</td></tr></table></section>
    </div>`;

  /* ---------- App ---------- */
  class App {
    constructor() {
      this.st = store.load();
      this.xl = new XL($('#xlroot'), { onFile: cmd => this.onFile(cmd) });
      this.xl.on(a => this.onAction(a));
      this.T = {
        celi: $('.t-celi .celi-host'), bubble: $('.t-celi .bubble'), count: $('.t-count'), dots: $('.dots'),
        title: $('.t-title'), text: $('.t-text'), quiz: $('.t-quiz'), tip: $('.t-tip'), fb: $('.t-fb'), hints: $('.t-hints'),
        hint: $('[data-t=hint]'), show: $('[data-t=show]'), demo: $('[data-t=demo]'), next: $('[data-t=next]'), wait: $('.waitnote'), help: $('.t-help'), scroll: $('.t-scroll')
      };
      this.bind();
      this.renderHome();
      this.go('home');
    }
    bind() {
      document.addEventListener('click', e => {
        const b = e.target.closest('[data-go]');
        if (b) { const v = b.dataset.go; if (v === 'home') this.go('home'); else if (v === 'practice') this.practice(); else if (v === 'cheat') this.cheat(); else if (v === 'continue') this.start(this.nextLesson()); else this.start(+v); }
      });
      $('.tutor').addEventListener('click', e => {
        const b = e.target.closest('[data-t]'); if (!b) return;
        const t = b.dataset.t;
        if (t === 'hint') this.hint(); else if (t === 'show') this.showMe(); else if (t === 'demo') this.demo(); else if (t === 'next') this.next();
        const q = e.target.closest('[data-q]'); void q;
      });
      $('.t-quiz').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) this.answer(+b.dataset.q, b); });
      document.addEventListener('mouseup', e => {
        if (!this.xl.active || this.xl.editing) return;
        if (!e.target.closest || e.target.closest('input,select,textarea,[contenteditable=true],[data-chtitle],.xmenus,.xl-dlg,.ovl,label')) return;
        setTimeout(() => { if (document.activeElement && document.activeElement.isContentEditable) return; if (!this.xl.editing && this.xl.dlgEl.hidden && !document.querySelector('.ovl')) this.xl.focus(); }, 0);
      });
      window.addEventListener('resize', () => { if (this.spotSels) this.drawSpot(); });
    }
    go(screen) {
      document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === screen));
      this.xl.active = screen === 'play';
      this.clearSpot();
      if (screen === 'home') { this.L = null; this.mode = null; this.renderHome(); window.scrollTo(0, 0); clearTimeout(this.idleT); }
    }
    nextLesson() { const i = LESSONS.findIndex(l => !this.st.done[l.id]); return i < 0 ? 0 : i; }

    /* ---------- inicio ---------- */
    renderHome() {
      const done = LESSONS.filter(l => this.st.done[l.id]).length;
      const totalStars = LESSONS.reduce((s, l) => s + (this.st.done[l.id] || 0), 0);
      const nx = this.nextLesson();
      $('#cta-main').textContent = done === 0 ? 'Empezar la primera lección' : done === LESSONS.length ? 'Repasar desde el principio' : `Seguir: lección ${nx + 1}`;
      $('#prog-pill').innerHTML = `<span>${done} de ${LESSONS.length} lecciones</span><span class="bar"><i style="width:${done / LESSONS.length * 100}%"></i></span><span>${totalStars} ★</span>`;
      $('#hero-celi').innerHTML = celi('happy');
      $('#mods').innerHTML = MODULES.map((M, mi) => {
        const ls = LESSONS.map((l, i) => ({ l, i })).filter(x => x.l.mod === mi);
        return `<section class="mod"><div class="mod-h"><h2>${M.name}</h2><span class="tag" style="background:${M.bg};color:${M.color}">${M.tag}</span><p>${M.desc}</p></div>
        <div class="lessons">${ls.map(({ l, i }) => {
          const s = this.st.done[l.id]; const isNext = !s && i === nx;
          return `<button class="lcard${s ? ' done' : ''}${isNext ? ' next' : ''}" data-go="${i}">
            ${s ? '<span class="badge">Completada</span>' : isNext ? '<span class="badge">Seguí acá</span>' : ''}
            <span class="num" style="background:${M.color}">${i + 1}</span><h3>${l.title}</h3><p>${l.desc}</p>
            <span class="meta"><span>${l.steps.length} pasos · ${l.mins} min</span><span class="stars">${stars(s || 0)}</span></span></button>`;
        }).join('')}</div></section>`;
      }).join('');
    }

    /* ---------- lección ---------- */
    start(i) {
      const L = LESSONS[i]; if (!L) return;
      this.mode = 'lesson'; this.Li = i; this.L = L; this.i = 0; this.stats = { hints: 0, shows: 0, demos: 0 };
      this.go('play');
      $('.phead .lt').innerHTML = `<small>Lección ${i + 1}</small>${esc(L.title)}`;
      this.xl.load(L.setup());
      this.T.help.hidden = false;
      this.enterStep();
    }
    get step() { return this.L.steps[this.i]; }
    ctx(a) {
      const m = this.xl.m, xl = this.xl;
      const P = s => F.parseAddr(s);
      const c = {
        m, xl, a: a || { type: 'none' },
        sel: xl.range,
        v: s => { const p = P(s); return m.value(p.r, p.c); },
        raw: s => { const p = P(s); return m.raw(p.r, p.c); },
        t: s => { const p = P(s); return esc(m.text(p.r, p.c) || '(vacía)'); },
        f: s => { const p = P(s); return m.isFormula(p.r, p.c); },
        single: () => xl.isSingle(),
        at: s => { const p = P(s); return xl.isSingle() && xl.sel.ar === p.r && xl.sel.ac === p.c; },
        activeAddr: () => F.addr(xl.sel.ar, xl.sel.ac),
        selIs: s => { const g = F.parseRange(s), r = xl.range; return g.r1 === r.r1 && g.r2 === r.r2 && g.c1 === r.c1 && g.c2 === r.c2; },
        editedAt: s => (c.a.type === 'edit' || c.a.type === 'formulaError') && c.a.addr === s,
        all: (s, fn) => { const g = F.parseRange(s); for (let r = g.r1; r <= g.r2; r++) for (let cc = g.c1; cc <= g.c2; cc++) if (!fn(r, cc)) return false; return true; },
        any: (s, fn) => { const g = F.parseRange(s); for (let r = g.r1; r <= g.r2; r++) for (let cc = g.c1; cc <= g.c2; cc++) if (fn(r, cc)) return true; return false; }
      };
      return c;
    }
    enterStep() {
      const st = this.step, T = this.T, n = this.L.steps.length;
      this.done = false; this.fails = 0; this.hintN = 0; this.helpedHere = false;
      this.clearSpot(); this.xl.showTargets([]);
      clearTimeout(this.idleT);
      T.celi.innerHTML = celi('idle');
      T.bubble.textContent = st.say || pick(['¡Vamos!', 'Vos podés', 'Paso a paso', 'Dale que sale', 'Tranqui, te acompaño', '¡Esta está buena!']);
      T.count.textContent = `Paso ${this.i + 1} de ${n}`;
      T.dots.innerHTML = this.L.steps.map((_, k) => `<i class="${k < this.i ? 'ok' : k === this.i ? 'cur' : ''}"></i>`).join('');
      T.title.textContent = st.title;
      T.text.innerHTML = st.text;
      T.quiz.innerHTML = st.type === 'quiz' ? shuffle(st.options.map((o, k) => [o, k])).map(([o, k], n) => `<button class="qopt" data-q="${k}"><span class="l">${'ABC'[n]}</span><span>${esc(o)}</span></button>`).join('') : '';
      if (st.tip) { T.tip.hidden = false; T.tip.querySelector('div').innerHTML = st.tip; T.tip.open = true; } else T.tip.hidden = true;
      T.fb.innerHTML = ''; T.hints.innerHTML = '';
      const hasHints = (st.hints || []).length > 0;
      T.hint.hidden = !hasHints; T.hint.disabled = false; T.hint.classList.remove('pulse'); T.hint.querySelector('.lbl').textContent = 'Pista';
      T.show.hidden = !((st.show && st.show.length) || (st.showTargets && st.showTargets.length) || (st.targets && st.targets.length)); T.show.classList.remove('pulse');
      T.demo.hidden = !st.solve; T.demo.classList.remove('pulse'); T.demo.disabled = false;
      const last = this.i === n - 1;
      if (st.type === 'info') { T.next.hidden = false; T.next.textContent = last ? 'Terminar lección' : 'Entendido, sigamos →'; T.next.classList.remove('go'); T.wait.hidden = true; }
      else { T.next.hidden = true; T.wait.hidden = false; T.wait.textContent = st.type === 'quiz' ? 'Elegí una respuesta' : 'Hacelo en la planilla: Celi lo revisa sola'; }
      $('.phead .pbar i').style.width = (this.i / n * 100) + '%';
      T.scroll.scrollTop = 0;
      if (st.enter) try { st.enter(this.ctx()); } catch (e) { console.error(e); }
      if (st.type === 'do') this.idleT = setTimeout(() => { if (!this.done && this.hintN === 0) { T.bubble.textContent = '¿Te trabaste? Tocá "Pista" y te doy una ayudita.'; T.celi.innerHTML = celi('think'); (hasHints ? T.hint : T.show).classList.add('pulse'); } }, 45000);
    }
    onAction(a) {
      if (this.mode === 'practice') { this.checkRetos(); return; }
      if (this.mode !== 'lesson' || !this.L || this.done) return;
      const st = this.step; if (st.type !== 'do') return;
      if (['tab', 'menu', 'dialog', 'dialogClose', 'editStart', 'filterMenu', 'file'].includes(a.type)) return;
      let res;
      try { res = st.check(this.ctx(a)); } catch (e) { console.error(e); res = false; }
      if (res === true) return this.success();
      if (this.demoRunning) return;
      if (typeof res === 'string') return this.fail(res);
      const g = this.generic(a, st);
      if (g) this.fail(g);
      else if (['edit', 'fill', 'sort', 'filter', 'cf', 'chart', 'undo', 'redo', 'paste', 'clear'].includes(a.type) && this.T.fb.querySelector('.fb.err')) {
        // ya corrigió lo que estaba mal y va en camino: sacamos el aviso viejo para no confundir
        this.T.fb.innerHTML = '';
      }
    }
    generic(a, st) {
      if (a.type === 'formulaError') return 'Excel no pudo entender esa fórmula. Revisá los <b>paréntesis</b>, que los textos vayan <b>entre comillas</b> y que las partes estén separadas por <b>punto y coma ( ; )</b>.';
      if (a.type === 'edit') {
        const v = this.xl.m.value(a.r, a.c);
        const e = errMsg(v, a); if (e) return e;
        if (st.cell && a.addr !== st.cell) return `Escribiste en <b>${a.addr}</b>, pero esta vez va en <b>${st.cell}</b>. No pasa nada: podés borrarlo con <kbd>Supr</kbd> o deshacer con <kbd>Ctrl</kbd>+<kbd>Z</kbd>.`;
      }
      return null;
    }
    feedback(kind, html) {
      const icon = { ok: '✓', err: '!', hint: '?', info: 'i' }[kind];
      this.T.fb.innerHTML = `<div class="fb ${kind}"><span class="fi">${icon}</span><div class="fb-in">${html}</div></div>`;
      this.T.fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    success(extra) {
      if (this.done) return;
      this.done = true; clearTimeout(this.idleT);
      const st = this.step, T = this.T;
      const okText = typeof st.ok === 'function' ? st.ok(this.ctx()) : st.ok;
      const cheer = pick(LX.cheers);
      this.feedback('ok', `<p><b>${cheer}</b></p>${okText ? `<p>${okText}</p>` : ''}${extra ? `<p>${extra}</p>` : ''}`);
      T.celi.innerHTML = celi('happy'); T.celi.firstChild.classList.add('bounce');
      T.bubble.textContent = cheer;
      this.clearSpot(); this.xl.showTargets([]);
      T.hint.classList.remove('pulse'); T.demo.classList.remove('pulse'); T.show.classList.remove('pulse');
      T.next.hidden = false; T.next.classList.add('go'); T.wait.hidden = true;
      T.next.textContent = this.i === this.L.steps.length - 1 ? 'Terminar lección' : 'Siguiente paso →';
      T.dots.children[this.i] && T.dots.children[this.i].classList.replace('cur', 'ok');
      $('.phead .pbar i').style.width = ((this.i + 1) / this.L.steps.length * 100) + '%';
      confetti(36);
    }
    fail(msg) {
      this.fails++;
      const T = this.T;
      let extra = '';
      // ayudas automáticas: no hace falta pedirlas y no restan estrellas
      const left = !T.hint.hidden && this.hintN < (this.step.hints || []).length;
      const canShow = !T.show.hidden, canDemo = !T.demo.hidden;
      const auto = this.fails < 2 ? null : this.fails === 3 && canShow ? 'show' : left ? 'hint' : canShow ? 'show' : null;
      if (auto === 'hint') this.hint(true); else if (auto === 'show') this.showMe(true);
      if (auto) extra = `<p class="small">${auto === 'hint' ? 'Te dejo una pista acá abajo.' : 'Te marqué en rosa dónde es.'} Esta ayuda no te resta estrellas.</p>`;
      if (this.fails >= 4 && canDemo) { T.demo.classList.add('pulse'); extra += '<p class="small">¿Querés que lo haga yo para que veas?</p><button class="fb-demo" data-t="demo">Sí, mostrame cómo</button>'; }
      this.feedback('err', `<p>${msg}</p>${extra}`);
      T.celi.innerHTML = celi('oops'); T.celi.firstChild.classList.add('shake');
      T.bubble.textContent = pick(['Casi casi', 'No pasa nada, probemos de nuevo', 'Uy, revisemos', 'Tranqui, se aprende así']);
    }
    hint(auto) {
      const st = this.step; const hs = st.hints || [];
      if (this.hintN >= hs.length) { this.feedback('hint', 'Ya viste todas las pistas. Probá <b>Mostrame dónde</b> o <b>Mostrame cómo</b>.'); return; }
      this.hintN++; this.helpedHere = true; if (auto === true) this.stats.auto = (this.stats.auto || 0) + 1; else this.stats.hints++;
      this.T.hints.innerHTML = hs.slice(0, this.hintN).map((h, k) => `<div class="fb hint"><span class="fi">${k + 1}</span><div class="fb-in">${h}</div></div>`).join('');
      this.T.hint.classList.remove('pulse');
      this.T.hint.querySelector('.lbl').textContent = this.hintN < hs.length ? 'Otra pista' : 'Pistas vistas';
      if (this.hintN >= hs.length) this.T.hint.disabled = true;
      this.T.celi.innerHTML = celi('think'); this.T.bubble.textContent = 'Te doy una ayudita';
      this.T.hints.lastElementChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    showMe(auto) {
      const st = this.step; this.helpedHere = true; if (auto === true) this.stats.auto = (this.stats.auto || 0) + 1; else this.stats.shows++;
      this.spot(st.show || []);
      this.xl.showTargets(st.showTargets || st.targets || []);
      this.T.bubble.textContent = 'Mirá lo que está marcado en rosa';
      clearTimeout(this.tgtT); this.tgtT = setTimeout(() => this.xl.showTargets([]), 15000);
    }
    spot(sels) { this.clearSpot(); this.spotSels = sels; this.drawSpot(); this.spotI = setInterval(() => this.drawSpot(), 350); this.spotEnd = setTimeout(() => this.clearSpot(), 16000); }
    drawSpot() {
      document.querySelectorAll('.spot').forEach(s => s.remove());
      const sels = this.spotSels || [];
      let els = [];
      for (const s of sels) document.querySelectorAll(s).forEach(el => {
        const b = el.getBoundingClientRect(); if (!b.width || !b.height) return;
        if (el.matches('.tab') && el.classList.contains('on')) return;
        const p = el.closest('.rpanel'); if (p && !p.classList.contains('on')) return;
        els.push(el);
      });
      const overlay = els.filter(el => el.closest('.xmenus,.xl-dlg'));
      if (overlay.length) els = overlay;
      els.slice(0, 6).forEach((el, k) => {
        const b = el.getBoundingClientRect();
        const d = document.createElement('div'); d.className = 'spot';
        Object.assign(d.style, { left: (b.left - 4) + 'px', top: (b.top - 4) + 'px', width: (b.width + 8) + 'px', height: (b.height + 8) + 'px' });
        if (k === 0) { d.innerHTML = '<b>¡Acá!</b>'; if (b.top < 44) d.classList.add('below'); }
        document.body.appendChild(d);
      });
    }
    clearSpot() { clearInterval(this.spotI); clearTimeout(this.spotEnd); this.spotSels = null; document.querySelectorAll('.spot').forEach(s => s.remove()); }
    async demo() {
      const st = this.step; if (!st.solve || this.demoRunning || this.done) return;
      this.stats.demos++; this.helpedHere = true; this.demoRunning = true;
      this.clearSpot();
      const xl = this.xl;
      xl.closeMenus(); xl.closeDialog(true); if (xl.editing) xl.cancelEdit();
      const veil = document.createElement('div'); veil.className = 'demo-veil';
      const ban = document.createElement('div'); ban.className = 'demo-banner'; ban.textContent = 'Mirá: Celi lo hace paso a paso…';
      document.body.append(veil, ban);
      this.T.bubble.textContent = 'Mirá cómo lo hago'; this.T.celi.innerHTML = celi('happy');
      const d = new Driver(xl, { demo: true });
      let err = null;
      try { await st.solve(d); } catch (e) { err = e; console.warn(e); }
      d.done(); veil.remove(); ban.remove(); this.demoRunning = false;
      if (!this.done) {
        let res = false; try { res = st.check(this.ctx({ type: 'check' })); } catch (e) { /* */ }
        if (res === true) this.success('Ahora ya sabés cómo se hace. ¡En el próximo paso probá vos!');
        else this.feedback('info', 'Intenté mostrártelo, pero la planilla está distinta de lo esperado' + (err ? '' : '') + '. Probá deshacer los últimos cambios (<kbd>Ctrl</kbd>+<kbd>Z</kbd>) o reiniciar la lección desde <b>Archivo</b>.');
      }
      xl.focus();
    }
    answer(k, btn) {
      if (this.done) return;
      const st = this.step;
      if (k === st.answer) {
        btn.classList.add('right');
        this.T.quiz.querySelectorAll('.qopt').forEach(b => { b.disabled = true; });
        this.success(st.why);
      } else {
        btn.classList.remove('wrong'); void btn.offsetWidth; btn.classList.add('wrong');
        this.fail((st.wrong && st.wrong[k]) || 'Esa no es. Mirá otra vez la planilla y probá con otra opción.');
      }
    }
    next() {
      if (this.mode === 'practice') { this.go('home'); return; }
      const st = this.step;
      if (st.type !== 'info' && !this.done) return;
      if (this.helpedHere) this.helpedSteps = (this.helpedSteps || 0) + 1;
      if (this.i >= this.L.steps.length - 1) return this.finish();
      this.i++; this.enterStep(); this.xl.focus();
    }
    finish() {
      const s = this.stats; const score = s.hints + s.shows + s.demos * 2;
      const n = score === 0 ? 3 : score <= 4 ? 2 : 1;
      const L = this.L;
      this.st.done[L.id] = Math.max(this.st.done[L.id] || 0, n); store.save(this.st);
      confetti(140);
      const nextI = this.Li + 1;
      const msg = n === 3 ? (s.auto ? '¡Lo lograste! Te trabaste, insististe y te salió.' : '¡Sin ninguna ayuda! Sos una genia.') : n === 2 ? 'Muy bien. Usaste algunas ayudas, ¡y está perfecto!' : 'La terminaste. Si querés más estrellas, repetila sin ayudas.';
      this.overlay(`<div class="done-card">${celi('happy')}<h2>¡Lección completa!</h2><p>${esc(L.title)}</p>
        <div class="big-stars">${stars(n)}</div><p><b>${msg}</b></p>
        <div class="learned"><h3>Lo que aprendiste (y funciona igual en Excel real):</h3><ul>${L.learned.map(x => `<li>${x}</li>`).join('')}</ul></div>
        <div class="row-btns"><button class="btn2" data-ov="home">Volver al mapa</button><button class="btn2" data-ov="again">Repetir</button>
        ${L.final ? '<button class="btn2 pri" data-ov="diploma">Ver mi diploma</button>' : nextI < LESSONS.length ? `<button class="btn2 pri" data-ov="next">Siguiente: ${esc(LESSONS[nextI].title)} →</button>` : ''}</div></div>`,
        v => { if (v === 'home') this.go('home'); else if (v === 'again') this.start(this.Li); else if (v === 'next') this.start(nextI); else if (v === 'diploma') this.diploma(); });
    }
    overlay(html, onBtn, wide) {
      document.querySelectorAll('.ovl').forEach(o => o.remove());
      const o = document.createElement('div'); o.className = 'ovl';
      o.innerHTML = `<div class="card${wide ? ' wide' : ''}" role="dialog"><button class="x" data-ov="close" aria-label="Cerrar">✕</button>${html}</div>`;
      document.body.appendChild(o);
      o.addEventListener('click', e => { const b = e.target.closest('[data-ov]'); if (!b && e.target === o) { o.remove(); return; } if (!b) return; const v = b.dataset.ov; if (v !== 'keep') o.remove(); if (onBtn && v !== 'close') onBtn(v, o); });
      return o;
    }
    cheat() { this.overlay(`<div class="cheat">${CHEAT}</div>`, null, true); }
    diploma() {
      const total = LESSONS.reduce((s, l) => s + (this.st.done[l.id] || 0), 0);
      const draw = name => `<div class="diploma">${celi('happy').replace('class="celi"', 'class="celi" style="width:80px"')}<p>Este diploma certifica que</p><div class="who">${esc(name || 'Tu nombre')}</div>
        <h2>domina lo básico de Excel</h2><p>Completó ${LESSONS.filter(l => this.st.done[l.id]).length} de ${LESSONS.length} lecciones y ganó ${total} estrellas: celdas, fórmulas, funciones, ordenar, filtrar, formato condicional y gráficos.</p>
        <p><b>Firmado: Celi</b> · ${new Date().toLocaleDateString('es-AR')}</p></div>`;
      const o = this.overlay(`<div class="done-card"><h2>¡Felicitaciones!</h2><p>Escribí tu nombre para tu diploma:</p>
        <p><input class="namein" maxlength="40" placeholder="Tu nombre" value="${esc(this.st.name || '')}" aria-label="Tu nombre"></p>
        <div class="dip">${draw(this.st.name)}</div><p class="small">Sacale una captura y mandásela a quien quieras.</p>
        <div class="row-btns"><button class="btn2 pri" data-ov="home">Volver al mapa</button></div></div>`, v => { if (v === 'home') this.go('home'); });
      const inp = o.querySelector('.namein');
      inp.addEventListener('input', () => { this.st.name = inp.value; store.save(this.st); o.querySelector('.dip').innerHTML = draw(inp.value); });
      confetti(120);
    }
    onFile(cmd) {
      if (cmd === 'home') this.go('home');
      else if (cmd === 'cheat') this.cheat();
      else if (cmd === 'restart') { if (this.mode === 'practice') this.practice(); else if (this.L) this.start(this.Li); }
    }

    /* ---------- práctica libre ---------- */
    practice() {
      this.mode = 'practice'; this.L = null; this.retosOk = new Set();
      this.go('play');
      $('.phead .lt').innerHTML = '<small>Modo libre</small>Práctica libre';
      $('.phead .pbar i').style.width = '0%';
      this.xl.load(DATA.build({ total: 'formula' }));
      const T = this.T;
      T.celi.innerHTML = celi('happy'); T.bubble.textContent = '¡Acá podés probar lo que quieras!';
      T.count.textContent = 'Sin pasos: vos elegís'; T.dots.innerHTML = '';
      T.title.textContent = 'Retos libres';
      T.text.innerHTML = '<p>Probá cualquier cosa en la planilla. Si te equivocás, <kbd>Ctrl</kbd>+<kbd>Z</kbd>. Celi va tachando los retos a medida que los cumplís, en el orden que quieras.</p><ul class="retos"></ul>';
      T.quiz.innerHTML = ''; T.tip.hidden = true; T.fb.innerHTML = ''; T.hints.innerHTML = '';
      T.help.hidden = true; T.next.hidden = false; T.next.textContent = 'Volver al mapa'; T.next.classList.remove('go'); T.wait.hidden = true;
      this.checkRetos(true);
    }
    checkRetos(first) {
      const m = this.xl.m; let newly = false;
      RETOS.forEach((r, k) => { let ok = false; try { ok = r.ok(m); } catch (e) { /* */ } if (ok && !this.retosOk.has(k)) { this.retosOk.add(k); newly = !first; } });
      const ul = this.T.text.querySelector('.retos');
      if (ul) ul.innerHTML = RETOS.map((r, k) => `<li class="${this.retosOk.has(k) ? 'ok' : ''}"><span class="ck">${this.retosOk.has(k) ? '✓' : ''}</span><span>${esc(r.t)}</span></li>`).join('');
      $('.phead .pbar i').style.width = (this.retosOk.size / RETOS.length * 100) + '%';
      if (newly) { confetti(40); this.T.bubble.textContent = this.retosOk.size === RETOS.length ? '¡Completaste todos los retos!' : pick(LX.cheers) + ' Reto cumplido.'; this.T.celi.innerHTML = celi('happy'); }
    }
  }
  window.addEventListener('DOMContentLoaded', () => { window.APP = new App(); });
  window.Celi = celi;
})();

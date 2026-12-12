/* Modelo de la hoja: celdas, valores, formatos, orden, filtros, formato condicional, gráficos */
(function () {
  const PENDING = Symbol('pending');
  const K = (r, c) => r * 1000 + c;
  const isBlank = v => v === null || v === '';

  const CF_STYLES = {
    red: { fill: '#FFC7CE', color: '#9C0006', label: 'Relleno rojo claro con texto rojo oscuro' },
    yellow: { fill: '#FFEB9C', color: '#9C5700', label: 'Relleno amarillo con texto amarillo oscuro' },
    green: { fill: '#C6EFCE', color: '#006100', label: 'Relleno verde con texto verde oscuro' },
    redFill: { fill: '#FFC7CE', label: 'Relleno rojo claro' },
    redText: { color: '#C00000', label: 'Texto rojo' }
  };

  class Model {
    constructor(R = 40, C = 16) {
      this.R = R; this.C = C;
      this.cells = {};
      this.colW = Array(C).fill(84);
      this.filter = null;
      this.cf = [];
      this.charts = [];
      this._v = null;
      this.ast = new Map();
      F.MAXR = R;
    }
    cell(r, c) { return this.cells[K(r, c)]; }
    raw(r, c) { const x = this.cells[K(r, c)]; return x ? x.raw : ''; }
    style(r, c) { const x = this.cells[K(r, c)]; return (x && x.s) || {}; }
    isEmpty(r, c) { return this.raw(r, c) === ''; }
    setRaw(r, c, raw) {
      const k = K(r, c); let x = this.cells[k];
      if (!x) { if (raw === '') return; x = this.cells[k] = { raw: '', s: {} }; }
      x.raw = raw;
      if (raw === '' && !Object.keys(x.s).length) delete this.cells[k];
      this._v = null;
    }
    setStyle(r, c, patch) {
      const k = K(r, c); let x = this.cells[k];
      if (!x) x = this.cells[k] = { raw: '', s: {} };
      for (const p in patch) { if (patch[p] === undefined || patch[p] === null) delete x.s[p]; else x.s[p] = patch[p]; }
      if (x.raw === '' && !Object.keys(x.s).length) delete this.cells[k];
    }
    clearStyle(r, c) { const x = this.cells[K(r, c)]; if (x) { x.s = {}; if (x.raw === '') delete this.cells[K(r, c)]; } }
    dirty() { this._v = null; }
    value(r, c) {
      if (r < 0 || c < 0 || r >= this.R || c >= this.C) return new F.XErr(F.ERR.REF);
      if (!this._v) this._v = new Map();
      const k = K(r, c);
      if (this._v.has(k)) { const v = this._v.get(k); return v === PENDING ? new F.XErr(F.ERR.REF, 'circ') : v; }
      const raw = this.raw(r, c);
      let v;
      if (raw === '') v = null;
      else if (raw[0] === '=' && raw.length > 1) {
        this._v.set(k, PENDING);
        let ast = this.ast.get(raw);
        if (ast === undefined) { try { ast = F.parse(raw.slice(1)); } catch (e) { ast = null; } this.ast.set(raw, ast); }
        v = ast ? F.evaluate(ast, { get: (rr, cc) => this.value(rr, cc), maxR: this.R }) : new F.XErr(F.ERR.NAME, 'syntax');
      } else v = F.parseLiteral(raw);
      this._v.set(k, v);
      return v;
    }
    isFormula(r, c) { const x = this.raw(r, c); return x.length > 1 && x[0] === '='; }
    text(r, c) { return this.display(r, c).text; }
    display(r, c) {
      const v = this.value(r, c), s = this.style(r, c);
      let text = '', kind = 'empty';
      if (v === null) text = '';
      else if (v instanceof F.XErr) { text = v.code; kind = 'err'; }
      else if (typeof v === 'boolean') { text = v ? 'VERDADERO' : 'FALSO'; kind = 'bool'; }
      else if (typeof v === 'number') { text = Model.fmt(v, s); kind = 'num'; }
      else { text = String(v); kind = 'text'; }
      return { text, kind, v };
    }
    static fmt(v, s) {
      const f = s.fmt || 'general';
      if (f === 'currency') return '$ ' + F.fmtNumber(v, s.dec ?? 2, true);
      if (f === 'percent') return F.fmtNumber(v * 100, s.dec ?? 0, false) + '%';
      if (f === 'number') return F.fmtNumber(v, s.dec ?? 2, true);
      if (s.dec !== undefined) return F.fmtNumber(v, s.dec, false);
      return F.formatGeneral(v);
    }
    usedBounds() {
      let r2 = -1, c2 = -1;
      for (const k in this.cells) { if (this.cells[k].raw === '') continue; const r = Math.floor(k / 1000), c = k % 1000; if (r > r2) r2 = r; if (c > c2) c2 = c; }
      return { r2, c2 };
    }
    currentRegion(r, c) {
      let g = { r1: r, c1: c, r2: r, c2: c };
      const has = (rr, cc) => rr >= 0 && cc >= 0 && rr < this.R && cc < this.C && !this.isEmpty(rr, cc);
      let changed = true;
      while (changed) {
        changed = false;
        for (let cc = g.c1 - 1; cc <= g.c2 + 1; cc++) { if (has(g.r1 - 1, cc)) { g.r1--; changed = true; break; } }
        for (let cc = g.c1 - 1; cc <= g.c2 + 1; cc++) { if (has(g.r2 + 1, cc)) { g.r2++; changed = true; break; } }
        for (let rr = g.r1 - 1; rr <= g.r2 + 1; rr++) { if (has(rr, g.c1 - 1)) { g.c1--; changed = true; break; } }
        for (let rr = g.r1 - 1; rr <= g.r2 + 1; rr++) { if (has(rr, g.c2 + 1)) { g.c2++; changed = true; break; } }
      }
      return g;
    }
    detectHeader(g) {
      if (g.r2 <= g.r1) return false;
      for (let c = g.c1; c <= g.c2; c++) { const v = this.value(g.r1, c); if (typeof v !== 'string' || v === '') return false; }
      for (let c = g.c1; c <= g.c2; c++) { const v = this.value(g.r1 + 1, c); if (typeof v === 'number') return true; }
      return false;
    }
    snapshot() { return JSON.parse(JSON.stringify({ cells: this.cells, colW: this.colW, filter: this.filter, cf: this.cf, charts: this.charts })); }
    restore(s) { const c = JSON.parse(JSON.stringify(s)); this.cells = c.cells; this.colW = c.colW; this.filter = c.filter; this.cf = c.cf; this.charts = c.charts; this._v = null; }

    /* ---------- relleno ---------- */
    fill(src, dir, n) {
      const vert = dir === 'down' || dir === 'up';
      const fwd = dir === 'down' || dir === 'right';
      const lines = []; for (let i = vert ? src.c1 : src.r1; i <= (vert ? src.c2 : src.r2); i++) lines.push(i);
      for (const L of lines) {
        const srcCells = [];
        for (let i = vert ? src.r1 : src.c1; i <= (vert ? src.r2 : src.c2); i++) srcCells.push(vert ? [i, L] : [L, i]);
        if (!fwd) srcCells.reverse();
        const raws = srcCells.map(([r, c]) => this.raw(r, c));
        const len = raws.length;
        const lits = raws.map(x => F.parseLiteral(x));
        const plain = raws.every(x => x !== '' && x[0] !== '=');
        const allNum = len >= 2 && plain && lits.every(v => typeof v === 'number');
        let txt = null;
        if (plain && lits.every(v => typeof v === 'string')) {
          const ms = raws.map(x => /^(.*?)(\d+)$/.exec(x));
          if (ms.every(Boolean) && ms.every(m => m[1] === ms[0][1])) {
            const ns = ms.map(m => +m[2]);
            txt = { prefix: ms[0][1], last: ns[len - 1], step: len === 1 ? 1 : (ns[len - 1] - ns[0]) / (len - 1) };
          }
        }
        for (let i = 1; i <= n; i++) {
          const pos = fwd ? (vert ? src.r2 : src.c2) + i : (vert ? src.r1 : src.c1) - i;
          const [tr, tc] = vert ? [pos, L] : [L, pos];
          if (tr < 0 || tc < 0 || tr >= this.R || tc >= this.C) break;
          const j = (i - 1) % len; const [sr, sc] = srcCells[j];
          let raw;
          if (allNum) { const step = (lits[len - 1] - lits[0]) / (len - 1); raw = String(+(lits[len - 1] + step * i).toFixed(10)); }
          else if (txt) raw = txt.prefix + Math.round(txt.last + txt.step * i);
          else if (raws[j][0] === '=') raw = F.shiftFormula(raws[j], tr - sr, tc - sc);
          else raw = raws[j];
          const s = JSON.parse(JSON.stringify(this.style(sr, sc)));
          this.setRaw(tr, tc, raw);
          const x = this.cells[K(tr, tc)];
          if (x) x.s = s; else if (Object.keys(s).length) this.cells[K(tr, tc)] = { raw: '', s };
        }
      }
      this._v = null;
    }

    /* ---------- ordenar ---------- */
    static sortCmp(a, b) {
      const rank = v => v instanceof F.XErr ? 3 : typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2;
      const ra = rank(a), rb = rank(b);
      if (ra !== rb) return ra - rb;
      if (ra === 1) return a.localeCompare(b, 'es', { sensitivity: 'base' });
      if (ra === 3) return 0;
      return a < b ? -1 : a > b ? 1 : 0;
    }
    sortRegion(g, keys, header) {
      const r0 = g.r1 + (header ? 1 : 0);
      const rows = []; for (let r = r0; r <= g.r2; r++) rows.push(r);
      const cache = new Map(rows.map(r => [r, keys.map(k => this.value(r, k.c))]));
      rows.sort((a, b) => {
        for (let i = 0; i < keys.length; i++) {
          const x = cache.get(a)[i], y = cache.get(b)[i];
          const ex = isBlank(x), ey = isBlank(y);
          if (ex || ey) { if (ex && ey) continue; return ex ? 1 : -1; }
          let k = Model.sortCmp(x, y); if (keys[i].desc) k = -k;
          if (k) return k;
        }
        return a - b;
      });
      const old = {};
      for (const r of rows) for (let c = g.c1; c <= g.c2; c++) old[r + ',' + c] = this.cells[K(r, c)];
      rows.forEach((oldR, i) => {
        const newR = r0 + i;
        for (let c = g.c1; c <= g.c2; c++) {
          const x = old[oldR + ',' + c];
          if (x) { const nx = JSON.parse(JSON.stringify(x)); if (nx.raw[0] === '=') nx.raw = F.shiftFormula(nx.raw, newR - oldR, 0); this.cells[K(newR, c)] = nx; }
          else delete this.cells[K(newR, c)];
        }
      });
      this._v = null;
    }

    /* ---------- filtros ---------- */
    critPass(cr, r, c) {
      if (cr.vals) return cr.vals.includes(this.text(r, c).toLowerCase());
      const v = this.value(r, c);
      const t = this.text(r, c).toLowerCase();
      const a = cr.v1, b = cr.v2;
      if (cr.kind === 'num') {
        if (typeof v !== 'number') return cr.op === 'neq';
        const x = +a, y = +b;
        switch (cr.op) {
          case 'eq': return v === x; case 'neq': return v !== x;
          case 'gt': return v > x; case 'gte': return v >= x;
          case 'lt': return v < x; case 'lte': return v <= x;
          case 'between': return v >= Math.min(x, y) && v <= Math.max(x, y);
        }
        return true;
      }
      const s = String(a ?? '').toLowerCase();
      switch (cr.op) {
        case 'eq': return t === s; case 'neq': return t !== s;
        case 'begins': return t.startsWith(s); case 'ends': return t.endsWith(s);
        case 'contains': return t.includes(s); case 'notcontains': return !t.includes(s);
      }
      return true;
    }
    hiddenRows(exceptCol) {
      const out = new Set(); const f = this.filter;
      if (!f) return out;
      const cols = Object.keys(f.crit).map(Number).filter(c => c !== exceptCol);
      if (!cols.length) return out;
      for (let r = f.r1 + 1; r <= f.r2; r++) {
        for (const c of cols) if (!this.critPass(f.crit[c], r, c)) { out.add(r); break; }
      }
      return out;
    }
    filterItems(c) {
      const f = this.filter; const hid = this.hiddenRows(c);
      const map = new Map();
      for (let r = f.r1 + 1; r <= f.r2; r++) {
        if (hid.has(r)) continue;
        const t = this.text(r, c); const key = t.toLowerCase();
        if (!map.has(key)) map.set(key, { key, label: t === '' ? '(Vacías)' : t, v: this.value(r, c) });
      }
      return [...map.values()].sort((a, b) => {
        if (a.key === '') return 1; if (b.key === '') return -1;
        return Model.sortCmp(a.v, b.v);
      });
    }
    colIsNumeric(g, c, header) {
      for (let r = g.r1 + (header ? 1 : 0); r <= g.r2; r++) { const v = this.value(r, c); if (!isBlank(v)) return typeof v === 'number'; }
      return false;
    }

    /* ---------- formato condicional ---------- */
    cfMap() {
      const out = new Map();
      const put = (r, c, o) => { const k = K(r, c); out.set(k, Object.assign(out.get(k) || {}, o)); };
      for (const rule of this.cf) {
        const cellsIn = [];
        for (let r = rule.r1; r <= rule.r2; r++) for (let c = rule.c1; c <= rule.c2; c++) cellsIn.push([r, c, this.value(r, c)]);
        const numsIn = cellsIn.map(x => x[2]).filter(v => typeof v === 'number');
        const st = CF_STYLES[rule.st] || CF_STYLES.red;
        const sty = { fill: st.fill, color: st.color };
        const t = rule.type;
        if (t === 'bar') {
          const max = Math.max(0, ...numsIn);
          for (const [r, c, v] of cellsIn) if (typeof v === 'number' && max > 0) put(r, c, { bar: Math.max(0.04, v / max), barColor: rule.color || '#63BE7B' });
          continue;
        }
        if (t === 'scale') {
          if (!numsIn.length) continue;
          const min = Math.min(...numsIn), max = Math.max(...numsIn); const mid = (min + max) / 2;
          const lo = rule.scheme === 'ryg' ? [248, 105, 107] : [99, 190, 123], hi = rule.scheme === 'ryg' ? [99, 190, 123] : [248, 105, 107];
          const ye = [255, 235, 132];
          for (const [r, c, v] of cellsIn) {
            if (typeof v !== 'number') continue;
            let a, b, p;
            if (max === min) { a = ye; b = ye; p = 0; }
            else if (v >= mid) { a = ye; b = lo; p = (v - mid) / (max - mid); }
            else { a = hi; b = ye; p = (v - min) / (mid - min); }
            const col = a.map((x, i) => Math.round(x + (b[i] - x) * p));
            put(r, c, { fill: `rgb(${col.join(',')})` });
          }
          continue;
        }
        let pass;
        if (t === 'gt') pass = v => typeof v === 'number' && v > +rule.v1;
        else if (t === 'lt') pass = v => typeof v === 'number' && v < +rule.v1;
        else if (t === 'between') pass = v => typeof v === 'number' && v >= Math.min(+rule.v1, +rule.v2) && v <= Math.max(+rule.v1, +rule.v2);
        else if (t === 'eq') { const lit = F.parseLiteral(String(rule.v1)); pass = v => !isBlank(v) && F.cmpVals(v, lit) === 0; }
        else if (t === 'text') { const s = String(rule.v1).toLowerCase(); pass = (v, r, c) => s !== '' && this.text(r, c).toLowerCase().includes(s); }
        else if (t === 'dup') {
          const cnt = new Map(); for (const [r, c] of cellsIn) { const k = this.text(r, c).toLowerCase(); if (k) cnt.set(k, (cnt.get(k) || 0) + 1); }
          pass = (v, r, c) => (cnt.get(this.text(r, c).toLowerCase()) || 0) > 1;
        }
        else if (t === 'top' || t === 'bottom') {
          const sorted = [...numsIn].sort((a, b) => t === 'top' ? b - a : a - b);
          const n = Math.max(1, Math.round(+rule.v1 || 10));
          const lim = sorted[Math.min(n, sorted.length) - 1];
          pass = v => typeof v === 'number' && (t === 'top' ? v >= lim : v <= lim);
        }
        else if (t === 'avg') { const avg = numsIn.reduce((s, x) => s + x, 0) / (numsIn.length || 1); pass = v => typeof v === 'number' && v > avg; }
        else pass = () => false;
        for (const [r, c, v] of cellsIn) if (pass(v, r, c)) put(r, c, sty);
      }
      return out;
    }

    /* ---------- datos para gráficos ---------- */
    chartData(g) {
      const textish = (r, c) => typeof this.value(r, c) === 'string';
      let catCol = null, c0 = g.c1;
      let anyText = false;
      for (let r = g.r1 + 1; r <= g.r2; r++) if (textish(r, g.c1)) anyText = true;
      if (anyText || g.c2 > g.c1) { if (anyText) { catCol = g.c1; c0 = g.c1 + 1; } }
      let header = false;
      for (let c = c0; c <= g.c2; c++) if (textish(g.r1, c)) header = true;
      if (c0 > g.c2) return null;
      const r0 = g.r1 + (header ? 1 : 0);
      const cats = []; for (let r = r0; r <= g.r2; r++) cats.push(catCol !== null ? this.text(r, catCol) : String(r - r0 + 1));
      const series = [];
      for (let c = c0; c <= g.c2; c++) {
        const vals = []; for (let r = r0; r <= g.r2; r++) { const v = this.value(r, c); vals.push(typeof v === 'number' ? v : 0); }
        series.push({ name: header ? this.text(g.r1, c) : 'Serie ' + (c - c0 + 1), vals });
      }
      if (!series.some(s => s.vals.some(v => v !== 0))) return null;
      return { cats, series };
    }
  }
  Model.CF_STYLES = CF_STYLES;
  Model.K = K;
  window.Model = Model;
})();

/* Motor de fórmulas: tokenizador, parser, evaluador y utilidades de referencias */
(function () {
  const ERR = { DIV: '#¡DIV/0!', NAME: '#¿NOMBRE?', VALUE: '#¡VALOR!', REF: '#¡REF!', NA: '#N/D', NUM: '#¡NUM!' };
  class XErr {
    constructor(code, why) { this.code = code; this.why = why || ''; }
    toString() { return this.code; }
  }
  class SyntaxErr extends Error {
    constructor(kind) { super(kind); this.kind = kind; }
  }
  const F = { ERR, XErr, SyntaxErr, MAXR: 40 };

  const colName = c => { let s = ''; c++; while (c > 0) { const m = (c - 1) % 26; s = String.fromCharCode(65 + m) + s; c = Math.floor((c - 1) / 26); } return s; };
  const colNum = s => { let n = 0; for (const ch of s.toUpperCase()) n = n * 26 + (ch.charCodeAt(0) - 64); return n - 1; };
  const addr = (r, c) => colName(c) + (r + 1);
  function parseAddr(s) {
    const m = /^\$?([A-Za-z]{1,3})\$?(\d+)$/.exec(String(s).trim());
    if (!m) return null;
    return { r: +m[2] - 1, c: colNum(m[1]) };
  }
  function parseRange(s) {
    const p = String(s).trim().split(':');
    if (p.length > 2) return null;
    const a = parseAddr(p[0]); if (!a) return null;
    const b = p[1] !== undefined ? parseAddr(p[1]) : a; if (!b) return null;
    return { r1: Math.min(a.r, b.r), c1: Math.min(a.c, b.c), r2: Math.max(a.r, b.r), c2: Math.max(a.c, b.c) };
  }
  const rangeAddr = g => (g.r1 === g.r2 && g.c1 === g.c2) ? addr(g.r1, g.c1) : addr(g.r1, g.c1) + ':' + addr(g.r2, g.c2);
  Object.assign(F, { colName, colNum, addr, parseAddr, parseRange, rangeAddr });

  /* ---------- números y texto ---------- */
  function numLike(s) {
    s = String(s).trim();
    if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) return parseFloat(s.replace(/\./g, '').replace(',', '.'));
    if (/^-?(\d+([.,]\d+)?|[.,]\d+)$/.test(s)) return parseFloat(s.replace(',', '.'));
    return null;
  }
  function parseLiteral(raw) {
    if (raw === '' || raw == null) return null;
    if (raw[0] === "'") return raw.slice(1);
    const t = raw.trim();
    const n = numLike(t);
    if (n !== null) return n;
    let m = /^(-?\d+([.,]\d+)?)\s?%$/.exec(t);
    if (m) return parseFloat(m[1].replace(',', '.')) / 100;
    m = /^\$\s?(-?[\d.,]+)$/.exec(t);
    if (m && numLike(m[1]) !== null) return numLike(m[1]);
    const u = t.toUpperCase();
    if (u === 'VERDADERO' || u === 'TRUE') return true;
    if (u === 'FALSO' || u === 'FALSE') return false;
    return raw;
  }
  function formatGeneral(n) {
    if (!isFinite(n)) return ERR.NUM;
    if (Number.isInteger(n) && Math.abs(n) < 1e11) return String(n);
    let s = String(parseFloat(n.toPrecision(10)));
    if (/e/.test(s)) s = n.toExponential(4);
    return s.replace('.', ',');
  }
  function fmtNumber(n, dec, thousands) {
    const neg = n < 0;
    let s = Math.abs(n).toFixed(dec);
    let [i, d] = s.split('.');
    if (thousands) i = i.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (neg ? '-' : '') + i + (d ? ',' + d : '');
  }
  function toText(v) {
    if (v === null || v === undefined) return '';
    if (typeof v === 'boolean') return v ? 'VERDADERO' : 'FALSO';
    if (typeof v === 'number') return formatGeneral(v);
    if (v instanceof XErr) throw v;
    return String(v);
  }
  Object.assign(F, { numLike, parseLiteral, formatGeneral, fmtNumber, toText });

  /* ---------- tokenizador ---------- */
  function tokenize(src) {
    const out = []; let i = 0; const n = src.length;
    while (i < n) {
      const ch = src[i];
      if (ch === ' ' || ch === '\t' || ch === '\n' || ch === ' ') { i++; continue; }
      if (ch === '"') {
        let j = i + 1, s = '';
        for (;;) {
          if (j >= n) throw new SyntaxErr('quote');
          if (src[j] === '"') { if (src[j + 1] === '"') { s += '"'; j += 2; continue; } break; }
          s += src[j++];
        }
        out.push({ t: 'str', v: s }); i = j + 1; continue;
      }
      const rest = src.slice(i);
      let m;
      if ((m = /^(\d+(\.\d+)?|\.\d+)([eE][+-]?\d+)?/.exec(rest))) { out.push({ t: 'num', v: parseFloat(m[0]) }); i += m[0].length; continue; }
      if ((m = /^\$?([A-Za-z]{1,3}):\$?([A-Za-z]{1,3})(?![A-Za-z0-9_.(])/.exec(rest))) { out.push({ t: 'cols', c1: colNum(m[1]), c2: colNum(m[2]) }); i += m[0].length; continue; }
      if ((m = /^(\$?)([A-Za-z]{1,3})(\$?)(\d+)(?![A-Za-z0-9_.(])/.exec(rest))) { out.push({ t: 'ref', c: colNum(m[2]), r: +m[4] - 1 }); i += m[0].length; continue; }
      if ((m = /^[A-Za-zÁÉÍÓÚáéíóúÑñ_][A-Za-z0-9ÁÉÍÓÚáéíóúÑñ_.]*/.exec(rest))) {
        const w = m[0]; i += w.length;
        if (src[i] === '(') out.push({ t: 'fn', v: w.toUpperCase() });
        else {
          const u = w.toUpperCase();
          if (u === 'VERDADERO' || u === 'TRUE') out.push({ t: 'bool', v: true });
          else if (u === 'FALSO' || u === 'FALSE') out.push({ t: 'bool', v: false });
          else out.push({ t: 'name', v: w });
        }
        continue;
      }
      const two = src.substr(i, 2);
      if (two === '<=' || two === '>=' || two === '<>') { out.push({ t: 'op', v: two }); i += 2; continue; }
      if ('+-*/^&=<>%'.includes(ch)) { out.push({ t: 'op', v: ch }); i++; continue; }
      if (ch === '(' || ch === ')') { out.push({ t: ch }); i++; continue; }
      if (ch === ';' || ch === ',') { out.push({ t: 'sep' }); i++; continue; }
      if (ch === ':') { out.push({ t: ':' }); i++; continue; }
      throw new SyntaxErr('char');
    }
    return out;
  }

  /* ---------- parser ---------- */
  function parse(src) {
    const toks = tokenize(src.replace(/[“”«»]/g, '"'));
    let p = 0;
    const peek = () => toks[p], next = () => toks[p++];
    const isOp = v => peek() && peek().t === 'op' && peek().v === v;
    const CMP = ['=', '<>', '<', '>', '<=', '>='];
    function cmp() { let l = cat(); while (peek() && peek().t === 'op' && CMP.includes(peek().v)) { const op = next().v; l = { k: 'bin', op, l, r: cat() }; } return l; }
    function cat() { let l = add(); while (isOp('&')) { next(); l = { k: 'bin', op: '&', l, r: add() }; } return l; }
    function add() { let l = mul(); while (isOp('+') || isOp('-')) { const op = next().v; l = { k: 'bin', op, l, r: mul() }; } return l; }
    function mul() { let l = pow(); while (isOp('*') || isOp('/')) { const op = next().v; l = { k: 'bin', op, l, r: pow() }; } return l; }
    function pow() { let l = unary(); while (isOp('^')) { next(); l = { k: 'bin', op: '^', l, r: unary() }; } return l; }
    function unary() { if (isOp('-')) { next(); return { k: 'neg', e: unary() }; } if (isOp('+')) { next(); return unary(); } return post(); }
    function post() { let e = prim(); while (isOp('%')) { next(); e = { k: 'pct', e }; } return e; }
    function prim() {
      const t = next();
      if (!t) throw new SyntaxErr('end');
      switch (t.t) {
        case 'num': return { k: 'num', v: t.v };
        case 'str': return { k: 'str', v: t.v };
        case 'bool': return { k: 'bool', v: t.v };
        case 'cols': return { k: 'range', r1: 0, r2: F.MAXR - 1, c1: Math.min(t.c1, t.c2), c2: Math.max(t.c1, t.c2) };
        case 'ref':
          if (peek() && peek().t === ':') {
            next(); const b = next();
            if (!b || b.t !== 'ref') throw new SyntaxErr('range');
            return { k: 'range', r1: Math.min(t.r, b.r), c1: Math.min(t.c, b.c), r2: Math.max(t.r, b.r), c2: Math.max(t.c, b.c) };
          }
          return { k: 'ref', r: t.r, c: t.c };
        case 'name': return { k: 'name', v: t.v };
        case 'fn': {
          next();
          const args = [];
          if (peek() && peek().t === ')') { next(); return { k: 'fn', name: t.v, args }; }
          for (;;) {
            if (peek() && (peek().t === 'sep' || peek().t === ')')) args.push({ k: 'empty' });
            else args.push(cmp());
            const s = next();
            if (!s) throw new SyntaxErr('paren');
            if (s.t === ')') break;
            if (s.t !== 'sep') throw new SyntaxErr('sep');
          }
          return { k: 'fn', name: t.v, args };
        }
        case '(': {
          const e = cmp(); const c = next();
          if (!c || c.t !== ')') throw new SyntaxErr('paren');
          return e;
        }
        default: throw new SyntaxErr('tok');
      }
    }
    if (!toks.length) throw new SyntaxErr('end');
    const ast = cmp();
    if (p < toks.length) throw new SyntaxErr('extra');
    return ast;
  }
  F.parse = parse;

  /* ---------- evaluación ---------- */
  const isR = v => v && v.k === 'R';
  function* cells(R) { for (let r = R.r1; r <= R.r2; r++) for (let c = R.c1; c <= R.c2; c++) yield R.get(r, c); }
  function num(v) {
    if (v instanceof XErr) throw v;
    if (isR(v)) throw new XErr(ERR.VALUE, 'range');
    if (v === null || v === '') return 0;
    if (typeof v === 'number') return v;
    if (typeof v === 'boolean') return v ? 1 : 0;
    const n = numLike(v);
    if (n === null) throw new XErr(ERR.VALUE, 'text');
    return n;
  }
  function scalar(v) {
    if (isR(v)) {
      if (v.r1 === v.r2 && v.c1 === v.c2) return v.get(v.r1, v.c1);
      throw new XErr(ERR.VALUE, 'range');
    }
    return v;
  }
  function truthy(v) {
    v = scalar(v);
    if (v instanceof XErr) throw v;
    if (typeof v === 'boolean') return v;
    if (typeof v === 'string') {
      const u = v.toUpperCase();
      if (u === 'VERDADERO' || u === 'TRUE') return true;
      if (u === 'FALSO' || u === 'FALSE') return false;
      throw new XErr(ERR.VALUE, 'text');
    }
    return num(v) !== 0;
  }
  const typeRank = v => typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2;
  function cmpVals(a, b) {
    if (a === null) a = typeof b === 'string' ? '' : (typeof b === 'boolean' ? false : 0);
    if (b === null) b = typeof a === 'string' ? '' : (typeof a === 'boolean' ? false : 0);
    const ta = typeRank(a), tb = typeRank(b);
    if (ta !== tb) return ta < tb ? -1 : 1;
    if (typeof a === 'string') return a.localeCompare(b, 'es', { sensitivity: 'accent' });
    return a < b ? -1 : a > b ? 1 : 0;
  }
  function opRes(k, op) {
    switch (op) {
      case '=': return k === 0; case '<>': return k !== 0;
      case '<': return k < 0; case '>': return k > 0;
      case '<=': return k <= 0; case '>=': return k >= 0;
    }
    return false;
  }
  function makeCrit(c) {
    c = scalar(c);
    if (c instanceof XErr) throw c;
    if (typeof c === 'number' || typeof c === 'boolean') {
      return v => v === c || (typeof v === 'string' && typeof c === 'number' && numLike(v) === c);
    }
    let s = c == null ? '' : String(c); let op = '=';
    const m = /^(<=|>=|<>|<|>|=)/.exec(s);
    if (m) { op = m[1]; s = s.slice(op.length); }
    const n = numLike(s);
    if (n !== null) return v => { if (typeof v !== 'number') { const vn = typeof v === 'string' ? numLike(v) : null; if (vn === null) return op === '<>'; v = vn; } return opRes(v < n ? -1 : v > n ? 1 : 0, op); };
    if (s === '') {
      if (op === '=') return v => v === null || v === '';
      if (op === '<>') return v => !(v === null || v === '');
    }
    if (/[*?]/.test(s) && (op === '=' || op === '<>')) {
      const re = new RegExp('^' + s.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i');
      return v => { const r = typeof v === 'string' && re.test(v); return op === '=' ? r : !r; };
    }
    return v => { if (typeof v !== 'string') return op === '<>'; return opRes(cmpVals(v, s), op); };
  }
  F.cmpVals = cmpVals; F.makeCrit = makeCrit;

  const FN = {};
  const DESC = {};
  function def(names, f, desc) { names.split(',').forEach(n => FN[n] = f); if (desc) DESC[names.split(',')[0]] = desc; }
  function nums(args, ev, opts) {
    const out = [];
    for (const a of args) {
      const v = ev(a);
      if (isR(v)) { for (const y of cells(v)) { if (y instanceof XErr) throw y; if (typeof y === 'number') out.push(y); } }
      else if (a.k === 'empty') continue;
      else if (opts && opts.countOnly) { if (typeof v === 'number') out.push(v); else if (typeof v === 'string' && numLike(v) !== null) out.push(numLike(v)); }
      else out.push(num(v));
    }
    return out;
  }
  const need = (args, a, b) => { if (args.length < a || (b !== undefined && args.length > b)) throw new XErr(ERR.VALUE, 'args'); };
  def('SUMA,SUM', (a, ev) => nums(a, ev).reduce((s, x) => s + x, 0));
  def('PROMEDIO,AVERAGE', (a, ev) => { const n = nums(a, ev); if (!n.length) throw new XErr(ERR.DIV); return n.reduce((s, x) => s + x, 0) / n.length; });
  def('MAX', (a, ev) => { const n = nums(a, ev); return n.length ? Math.max(...n) : 0; });
  def('MIN', (a, ev) => { const n = nums(a, ev); return n.length ? Math.min(...n) : 0; });
  def('CONTAR,COUNT', (a, ev) => { let k = 0; for (const x of a) { const v = ev(x); if (isR(v)) { for (const y of cells(v)) if (typeof y === 'number') k++; } else if (typeof v === 'number') k++; } return k; });
  def('CONTARA,COUNTA', (a, ev) => { let k = 0; for (const x of a) { if (x.k === 'empty') continue; const v = ev(x); if (isR(v)) { for (const y of cells(v)) if (y !== null && y !== '') k++; } else k++; } return k; });
  def('CONTAR.BLANCO,COUNTBLANK', (a, ev) => { need(a, 1, 1); const v = ev(a[0]); if (!isR(v)) throw new XErr(ERR.VALUE, 'args'); let k = 0; for (const y of cells(v)) if (y === null || y === '') k++; return k; });
  function rangeArg(v) { if (!isR(v)) throw new XErr(ERR.VALUE, 'notrange'); return v; }
  def('CONTAR.SI,COUNTIF', (a, ev) => {
    need(a, 2, 2); const R = rangeArg(ev(a[0])); const crit = makeCrit(ev(a[1])); let k = 0;
    for (const y of cells(R)) if (crit(y)) k++; return k;
  });
  function pairs(R, S) {
    const out = [];
    for (let r = 0; r <= R.r2 - R.r1; r++) for (let c = 0; c <= R.c2 - R.c1; c++) out.push([R.get(R.r1 + r, R.c1 + c), S ? S.get(S.r1 + r, S.c1 + c) : R.get(R.r1 + r, R.c1 + c)]);
    return out;
  }
  def('SUMAR.SI,SUMIF', (a, ev) => {
    need(a, 2, 3); const R = rangeArg(ev(a[0])); const crit = makeCrit(ev(a[1])); const S = a[2] ? rangeArg(ev(a[2])) : null;
    let s = 0; for (const [x, y] of pairs(R, S)) if (crit(x) && typeof y === 'number') s += y; return s;
  });
  def('PROMEDIO.SI,AVERAGEIF', (a, ev) => {
    need(a, 2, 3); const R = rangeArg(ev(a[0])); const crit = makeCrit(ev(a[1])); const S = a[2] ? rangeArg(ev(a[2])) : null;
    let s = 0, k = 0; for (const [x, y] of pairs(R, S)) if (crit(x) && typeof y === 'number') { s += y; k++; }
    if (!k) throw new XErr(ERR.DIV); return s / k;
  });
  function multi(a, ev, off) {
    const conds = [];
    for (let i = off; i < a.length; i += 2) conds.push([rangeArg(ev(a[i])), makeCrit(ev(a[i + 1]))]);
    return conds;
  }
  def('CONTAR.SI.CONJUNTO,COUNTIFS', (a, ev) => {
    if (a.length < 2 || a.length % 2) throw new XErr(ERR.VALUE, 'args');
    const conds = multi(a, ev, 0); const R0 = conds[0][0]; let k = 0;
    for (let r = 0; r <= R0.r2 - R0.r1; r++) for (let c = 0; c <= R0.c2 - R0.c1; c++) if (conds.every(([R, f]) => f(R.get(R.r1 + r, R.c1 + c)))) k++;
    return k;
  });
  def('SUMAR.SI.CONJUNTO,SUMIFS', (a, ev) => {
    if (a.length < 3 || a.length % 2 === 0) throw new XErr(ERR.VALUE, 'args');
    const S = rangeArg(ev(a[0])); const conds = multi(a, ev, 1); let s = 0;
    for (let r = 0; r <= S.r2 - S.r1; r++) for (let c = 0; c <= S.c2 - S.c1; c++) if (conds.every(([R, f]) => f(R.get(R.r1 + r, R.c1 + c)))) { const y = S.get(S.r1 + r, S.c1 + c); if (typeof y === 'number') s += y; }
    return s;
  });
  def('SI,IF', (a, ev) => {
    need(a, 2, 3);
    const c = truthy(ev(a[0]));
    const b = c ? a[1] : a[2];
    if (!b) return false;
    if (b.k === 'empty') return 0;
    return scalar(ev(b));
  });
  def('SI.ERROR,IFERROR', (a, ev) => {
    need(a, 2, 2);
    try { const v = scalar(ev(a[0])); if (v instanceof XErr) return scalar(ev(a[1])); return v; }
    catch (e) { if (e instanceof XErr) return scalar(ev(a[1])); throw e; }
  });
  function bools(a, ev) {
    const out = [];
    for (const x of a) { const v = ev(x); if (isR(v)) { for (const y of cells(v)) { if (y instanceof XErr) throw y; if (typeof y === 'boolean') out.push(y); else if (typeof y === 'number') out.push(y !== 0); } } else out.push(truthy(v)); }
    if (!out.length) throw new XErr(ERR.VALUE);
    return out;
  }
  def('Y,AND', (a, ev) => bools(a, ev).every(Boolean));
  def('O,OR', (a, ev) => bools(a, ev).some(Boolean));
  def('NO,NOT', (a, ev) => { need(a, 1, 1); return !truthy(ev(a[0])); });
  def('REDONDEAR,ROUND', (a, ev) => { need(a, 2, 2); const x = num(scalar(ev(a[0]))), d = num(scalar(ev(a[1]))); const f = Math.pow(10, d); return Math.round(x * f + Math.sign(x) * 1e-9) / f; });
  def('ENTERO,INT', (a, ev) => { need(a, 1, 1); return Math.floor(num(scalar(ev(a[0])))); });
  def('ABS', (a, ev) => { need(a, 1, 1); return Math.abs(num(scalar(ev(a[0])))); });
  def('CONCATENAR,CONCATENATE,CONCAT', (a, ev) => { let s = ''; for (const x of a) { const v = ev(x); if (isR(v)) { for (const y of cells(v)) s += toText(y); } else s += toText(v); } return s; });
  def('MAYUSC,UPPER', (a, ev) => { need(a, 1, 1); return toText(scalar(ev(a[0]))).toUpperCase(); });
  def('MINUSC,LOWER', (a, ev) => { need(a, 1, 1); return toText(scalar(ev(a[0]))).toLowerCase(); });
  def('LARGO,LEN', (a, ev) => { need(a, 1, 1); return toText(scalar(ev(a[0]))).length; });
  def('ESPACIOS,TRIM', (a, ev) => { need(a, 1, 1); return toText(scalar(ev(a[0]))).trim().replace(/\s+/g, ' '); });

  function evaluate(ast, ctx) {
    const ev = n => evaluate(n, ctx);
    switch (ast.k) {
      case 'num': case 'str': case 'bool': return ast.v;
      case 'empty': return null;
      case 'name': throw new XErr(ERR.NAME, 'name:' + ast.v);
      case 'ref': return ctx.get(ast.r, ast.c);
      case 'range': return { k: 'R', r1: ast.r1, c1: ast.c1, r2: Math.min(ast.r2, ctx.maxR - 1), c2: ast.c2, get: ctx.get };
      case 'neg': return -num(scalar(ev(ast.e)));
      case 'pct': return num(scalar(ev(ast.e))) / 100;
      case 'fn': {
        const f = FN[ast.name];
        if (!f) throw new XErr(ERR.NAME, 'fn:' + ast.name);
        return f(ast.args, ev);
      }
      case 'bin': {
        const op = ast.op;
        let l = scalar(ev(ast.l)), r = scalar(ev(ast.r));
        if (l instanceof XErr) throw l;
        if (r instanceof XErr) throw r;
        if (op === '&') return toText(l) + toText(r);
        if (['=', '<>', '<', '>', '<=', '>='].includes(op)) return opRes(cmpVals(l, r), op);
        const x = num(l), y = num(r);
        switch (op) {
          case '+': return x + y;
          case '-': return x - y;
          case '*': return x * y;
          case '/': if (y === 0) throw new XErr(ERR.DIV); return x / y;
          case '^': return Math.pow(x, y);
        }
      }
    }
    throw new XErr(ERR.VALUE);
  }
  function run(ast, ctx) {
    try {
      let v = evaluate(ast, ctx);
      if (isR(v)) v = scalar(v);
      if (v === null) v = 0;
      if (typeof v === 'number' && !isFinite(v)) return new XErr(ERR.NUM);
      return v;
    } catch (e) {
      if (e instanceof XErr) return e;
      throw e;
    }
  }
  F.evaluate = run;
  F.FN = FN;
  F.fnExists = n => !!FN[String(n).toUpperCase()];
  F.suggest = function (name) {
    name = name.toUpperCase();
    let best = null, bd = 99;
    for (const k of Object.keys(FN)) {
      const d = lev(name, k);
      if (d < bd) { bd = d; best = k; }
    }
    return bd <= 3 ? best : null;
  };
  function lev(a, b) {
    const m = a.length, n = b.length; const dp = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return dp[m][n];
  }

  /* ---------- referencias dentro del texto de una fórmula ---------- */
  // recorre el texto y llama cb para cada referencia (fuera de comillas)
  function scanRefs(s, cb) {
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (ch === '"') { let k = i + 1; while (k < s.length) { if (s[k] === '"') { if (s[k + 1] === '"') { k += 2; continue; } break; } k++; } i = k + 1; continue; }
      const prev = i > 0 ? s[i - 1] : '';
      if (!/[A-Za-z0-9_.$ÁÉÍÓÚáéíóúÑñ]/.test(prev)) {
        const rest = s.slice(i);
        let m = /^(\$?)([A-Za-z]{1,3})(\$?)(\d+)(?::(\$?)([A-Za-z]{1,3})(\$?)(\d+))?(?![A-Za-z0-9_.(])/.exec(rest);
        if (m) { cb({ start: i, end: i + m[0].length, m, kind: 'ref' }); i += m[0].length; continue; }
        m = /^(\$?)([A-Za-z]{1,3}):(\$?)([A-Za-z]{1,3})(?![A-Za-z0-9_.(])/.exec(rest);
        if (m) { cb({ start: i, end: i + m[0].length, m, kind: 'cols' }); i += m[0].length; continue; }
        const w = /^[A-Za-zÁÉÍÓÚáéíóúÑñ_][A-Za-z0-9_.ÁÉÍÓÚáéíóúÑñ]*/.exec(rest);
        if (w) { i += w[0].length; continue; }
      }
      i++;
    }
  }
  function shiftFormula(raw, dr, dc) {
    let out = '', last = 0;
    scanRefs(raw, sp => {
      out += raw.slice(last, sp.start);
      const m = sp.m;
      if (sp.kind === 'cols') {
        let c1 = colNum(m[2]), c2 = colNum(m[4]);
        if (!m[1]) c1 += dc; if (!m[3]) c2 += dc;
        out += (c1 < 0 || c2 < 0) ? ERR.REF : m[1] + colName(c1) + ':' + m[3] + colName(c2);
      } else {
        const one = (ac, cs, ar, rs) => {
          let c = colNum(cs), r = +rs - 1;
          if (!ac) c += dc; if (!ar) r += dr;
          if (c < 0 || r < 0) return null;
          return ac + colName(c) + ar + (r + 1);
        };
        const a = one(m[1], m[2], m[3], m[4]);
        const b = m[6] ? one(m[5], m[6], m[7], m[8]) : '';
        out += (a === null || b === null) ? ERR.REF : a + (m[6] ? ':' + b : '');
      }
      last = sp.end;
    });
    return out + raw.slice(last);
  }
  function refSpans(raw) {
    const out = [];
    scanRefs(raw, sp => {
      const m = sp.m;
      if (sp.kind === 'cols') out.push({ start: sp.start, end: sp.end, r1: 0, r2: F.MAXR - 1, c1: Math.min(colNum(m[2]), colNum(m[4])), c2: Math.max(colNum(m[2]), colNum(m[4])) });
      else {
        const a = { r: +m[4] - 1, c: colNum(m[2]) };
        const b = m[6] ? { r: +m[8] - 1, c: colNum(m[6]) } : a;
        out.push({ start: sp.start, end: sp.end, r1: Math.min(a.r, b.r), r2: Math.max(a.r, b.r), c1: Math.min(a.c, b.c), c2: Math.max(a.c, b.c) });
      }
    });
    return out;
  }
  // F4: alterna $ en la referencia donde está el cursor
  function toggleAbs(text, caret) {
    let res = null;
    scanRefs(text, sp => {
      if (res || sp.kind !== 'ref') return;
      if (caret < sp.start || caret > sp.end) return;
      const m = sp.m;
      const cyc = (ac, ar) => !ac && !ar ? ['$', '$'] : ac && ar ? ['', '$'] : !ac && ar ? ['$', ''] : ['', ''];
      const [nc, nr] = cyc(!!m[1], !!m[3]);
      let s = nc + m[2] + nr + m[4];
      if (m[6]) s += ':' + nc + m[6] + nr + m[8];
      res = { text: text.slice(0, sp.start) + s + text.slice(sp.end), caret: sp.start + s.length };
    });
    return res;
  }
  Object.assign(F, { shiftFormula, refSpans, toggleAbs });

  // Revisa la sintaxis; devuelve {ok, raw} o {ok:false, kind}. Cierra paréntesis faltantes como Excel.
  F.check = function (raw) {
    const body = raw.slice(1);
    try { parse(body); return { ok: true, raw }; }
    catch (e) {
      if (!(e instanceof SyntaxErr)) throw e;
      const opens = (body.replace(/"[^"]*"/g, '').match(/\(/g) || []).length;
      const closes = (body.replace(/"[^"]*"/g, '').match(/\)/g) || []).length;
      if (opens > closes) {
        const fixed = raw + ')'.repeat(opens - closes);
        try { parse(fixed.slice(1)); return { ok: true, raw: fixed }; } catch (e2) { /* sigue */ }
      }
      return { ok: false, kind: e.kind };
    }
  };

  window.F = F;
})();

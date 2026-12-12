/* Driver: maneja la interfaz con eventos reales del DOM.
   Lo usa "Mostrame cómo" (modo demo, con cursor animado) y las pruebas automáticas. */
(function () {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  class Driver {
    constructor(xl, opts = {}) { this.xl = xl; this.demo = !!opts.demo; this.cur = null; this.stopped = false; }
    async wait(ms) { if (this.stopped) throw new Error('stopped'); await sleep(this.demo ? ms : 4); }
    center(el) { const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }
    async pointer(el) {
      const p = this.center(el);
      if (this.demo) {
        if (!this.cur) {
          this.cur = document.createElement('div'); this.cur.className = 'fcur';
          this.cur.innerHTML = '<svg viewBox="0 0 24 24"><path d="M3 2l7 19 2.6-7.4L20 11z" fill="#fff" stroke="#222" stroke-width="1.6" stroke-linejoin="round"/></svg>';
          this.cur.style.left = (window.innerWidth / 2) + 'px'; this.cur.style.top = (window.innerHeight / 2) + 'px';
          document.body.appendChild(this.cur); await sleep(30);
        }
        this.cur.style.left = p.x + 'px'; this.cur.style.top = p.y + 'px';
        await this.wait(520);
      }
      return p;
    }
    ripple() { if (this.cur) { this.cur.classList.remove('click'); void this.cur.offsetWidth; this.cur.classList.add('click'); } }
    fire(el, type, p, o = {}) {
      el.dispatchEvent(new MouseEvent(type, Object.assign({ bubbles: true, cancelable: true, view: window, button: 0, buttons: type === 'mouseup' ? 0 : 1, clientX: p.x, clientY: p.y }, o)));
    }
    async clickEl(el, o = {}) {
      if (!el) throw new Error('No encontré el elemento');
      if (el.scrollIntoView && !el.closest('.xl-wrap')) el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      const p = await this.pointer(el);
      this.ripple();
      this.fire(el, 'mousedown', p, o); this.fire(el, 'mouseup', p, o); this.fire(el, 'click', p, o);
      await this.wait(260);
    }
    q(sel) { return document.querySelector(sel); }
    async click(sel) { const el = typeof sel === 'string' ? this.q(sel) : sel; await this.clickEl(el); }
    tdOf(a) { const p = F.parseAddr(a); this.xl.scrollTo(p.r, p.c); return this.xl.td(p.r, p.c); }
    async cell(a, o) { await this.clickEl(this.tdOf(a), o); }
    async dbl(a) {
      const td = this.tdOf(a); const p = await this.pointer(td);
      this.ripple();
      this.fire(td, 'mousedown', p); this.fire(td, 'mouseup', p); this.fire(td, 'click', p);
      this.fire(td, 'mousedown', p); this.fire(td, 'mouseup', p); this.fire(td, 'click', p); this.fire(td, 'dblclick', p);
      await this.wait(260);
    }
    async range(a, b) {
      const ta = this.tdOf(a); const pa = await this.pointer(ta);
      this.ripple(); this.fire(ta, 'mousedown', pa);
      const tb = this.tdOf(b); const pb = await this.pointer(tb);
      this.fire(document, 'mousemove', pb); this.fire(tb, 'mouseup', pb);
      await this.wait(260);
    }
    async col(letter) { const th = this.xl.chs[F.colNum(letter)]; this.xl.wrap.scrollTop = 0; await this.clickEl(th); }
    async row(n) { const th = this.xl.rhs[n - 1]; this.xl.scrollTo(n - 1, 0); await this.clickEl(th); }
    async type(text) {
      const xl = this.xl;
      if (!xl.editing) { xl.focus(); }
      const chunks = this.demo ? [...text] : [text];
      for (const ch of chunks) {
        const inp = xl.editing ? xl.edInput() : xl.ced;
        const pos = xl.editing ? (inp.selectionStart ?? inp.value.length) : 0;
        const end = xl.editing ? (inp.selectionEnd ?? pos) : 0;
        inp.value = xl.editing ? inp.value.slice(0, pos) + ch + inp.value.slice(end) : ch;
        const np = (xl.editing ? pos : 0) + ch.length;
        try { inp.setSelectionRange(np, np); } catch (e) { /* */ }
        inp.dispatchEvent(new Event('input', { bubbles: true }));
        if (this.demo) await sleep(70);
      }
      await this.wait(150);
    }
    async key(k, o = {}) {
      const xl = this.xl;
      let t = document.activeElement;
      if (!t || t === document.body || !(xl.root.contains(t) || t.closest('.xmenus'))) { xl.focus(); t = document.activeElement; }
      t.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ctrlKey: !!o.ctrl, shiftKey: !!o.shift, altKey: !!o.alt }));
      await this.wait(200);
    }
    async enter(a, text) { await this.cell(a); await this.type(text); await this.key('Enter'); }
    async tab(name) { const t = this.xl.root.querySelector(`.tab[data-tab="${name}"]`); if (!t.classList.contains('on')) await this.clickEl(t); }
    async cmd(name, tab) {
      const R = this.xl.root;
      let btn = tab ? R.querySelector(`.rpanel[data-panel="${tab}"] [data-cmd="${name}"]`) : null;
      if (!btn) btn = R.querySelector(`.rpanel [data-cmd="${name}"], .qat [data-cmd="${name}"]`);
      if (!btn) throw new Error('Botón ' + name);
      const panel = btn.closest('.rpanel');
      if (panel) await this.tab(panel.dataset.panel);
      await this.clickEl(btn);
    }
    async menu(dd, ...items) {
      await this.cmd(dd, dd === 'ddSort' || dd === 'ddCf' ? 'inicio' : undefined);
      for (const it of items) {
        const el = document.querySelector(`.xmenus [data-cmd="${it}"]`);
        if (!el) throw new Error('Menú ' + it);
        await this.clickEl(el);
      }
    }
    async filterBtn(letter) {
      const c = F.colNum(letter);
      this.xl.wrap.scrollTop = 0;
      const b = this.xl.root.querySelector(`.fbtn[data-fcol="${c}"]`);
      if (!b) throw new Error('No hay filtro en ' + letter);
      await this.clickEl(b);
    }
    async filterPick(keys) {
      const m = document.querySelector('.fmenu'); if (!m) throw new Error('menú de filtro');
      const all = m.querySelector('[data-all]');
      if (all.checked || all.indeterminate) { if (!all.checked) { await this.clickEl(all); } await this.clickEl(all); }
      for (const k of keys) { const b = m.querySelector(`[data-key="${k}"]`); if (!b) throw new Error('valor ' + k); if (!b.checked) await this.clickEl(b); }
      await this.clickEl(m.querySelector('[data-f="ok"]'));
    }
    async dlgSet(sel, val) {
      const el = document.querySelector('.xl-dlg ' + sel); if (!el) throw new Error('campo ' + sel);
      await this.pointer(el);
      el.focus(); el.value = val;
      el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
      await this.wait(250);
    }
    async dlgOk() { await this.clickEl(document.querySelector('.xl-dlg [data-dlg="ok"]')); }
    async fill(to) {
      const h = this.xl.root.querySelector('.fillh');
      const ph = await this.pointer(h);
      this.ripple(); this.fire(h, 'mousedown', ph);
      const tb = this.tdOf(to); await sleep(10);
      const pb = await this.pointer(tb);
      this.fire(document, 'mousemove', pb); this.fire(document, 'mouseup', pb);
      await this.wait(300);
    }
    async dblFill() {
      const h = this.xl.root.querySelector('.fillh'); const p = await this.pointer(h);
      this.ripple(); this.fire(h, 'dblclick', p); await this.wait(300);
    }
    async autofit(letter) {
      const el = this.xl.root.querySelector(`.rsz[data-c="${F.colNum(letter)}"]`); this.xl.wrap.scrollTop = 0;
      const p = await this.pointer(el); this.ripple(); this.fire(el, 'dblclick', p); await this.wait(300);
    }
    async namebox(text) {
      const nb = this.xl.namebox; await this.pointer(nb); nb.focus();
      if (this.demo) { nb.value = ''; for (const ch of text) { nb.value += ch; await sleep(90); } } else nb.value = text;
      nb.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
      await this.wait(250);
    }
    async fbarType(text) {
      const fb = this.xl.fbar; await this.pointer(fb); this.ripple();
      fb.focus();
      fb.value = text; fb.dispatchEvent(new Event('input', { bubbles: true }));
      await this.wait(300);
    }
    async chartTitle(text) {
      const t = document.querySelector('.xl [data-chtitle]'); await this.clickEl(t);
      await this.wait(60);
      if (!t.isContentEditable || document.activeElement !== t) throw new Error('el título del gráfico no quedó editable tras el clic');
      t.textContent = text; await this.wait(300);
      t.blur(); t.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
      await this.wait(200);
    }
    async check(sel, on) { const el = document.querySelector(sel); if (el.checked !== on) await this.clickEl(el); }
    done() { if (this.cur) { this.cur.remove(); this.cur = null; } }
  }
  window.Driver = Driver;
})();

/* Pruebas de errores típicos, pasos pre-aprobados y datos de los quizzes */
(function () {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const fb = () => { const e = document.querySelector('.t-fb .fb'); return e ? (e.classList.contains('err') ? 'ERR: ' : e.classList.contains('ok') ? 'OK: ' : 'INFO: ') + e.innerText.replace(/\s+/g, ' ') : ''; };
  async function goto(li, si) {
    const app = APP; app.start(li); await sleep(20);
    const d = new Driver(app.xl);
    for (let k = 0; k < si; k++) {
      const st = app.step;
      if (st.type === 'quiz') document.querySelector(`.t-quiz [data-q="${st.answer}"]`).click();
      else if (st.type === 'do') await st.solve(d);
      await sleep(5);
      document.querySelector('[data-t=next]').click(); await sleep(5);
    }
    return d;
  }
  const L = id => LESSONS.findIndex(l => l.id === id);
  const NEG = {
    // en cada paso, equivocarse varias veces tiene que hacer aparecer ayuda sola y sin restar estrellas
    async autoHelp() {
      const bad = []; let n = 0;
      for (let li = 0; li < LESSONS.length; li++) {
        APP.start(li); await sleep(5);
        for (let si = 0; si < LESSONS[li].steps.length; si++) {
          if (LESSONS[li].steps[si].type === 'info') continue;
          APP.i = si; APP.enterStep(); n++;
          const id = `${li + 1}.${si + 1} ${APP.step.type}`, q = s => document.querySelector(s);
          const help = () => document.querySelectorAll('.t-hints .fb').length + (APP.spotSels ? 1 : 0);
          APP.fail('x'); if (help()) bad.push(id + ' ayuda al 1er error');
          APP.fail('x'); if (!help()) bad.push(id + ' sin ayuda al 2do');
          APP.fail('x'); APP.fail('x');
          if (APP.step.type === 'do' && !q('.t-fb .fb-demo')) bad.push(id + ' no ofrece demo al 4to');
          APP.fail('x'); APP.fail('x');
          if (APP.stats.hints + APP.stats.shows + APP.stats.demos) bad.push(id + ' restó estrellas');
        }
      }
      APP.go('home'); return { n, bad };
    },
    async preDone() {
      // ningún paso "do" debería estar aprobado antes de hacer nada
      const bad = [];
      for (let i = 0; i < LESSONS.length; i++) {
        const app = APP; app.start(i); await sleep(10); const d = new Driver(app.xl);
        for (let k = 0; k < LESSONS[i].steps.length; k++) {
          const st = app.step;
          if (st.type === 'do') { let r = false; try { r = st.check(app.ctx({ type: 'none' })); } catch (e) { r = 'EXC ' + e.message; } if (r === true || (typeof r === 'string' && r.startsWith('EXC'))) bad.push(`${i + 1}.${k + 1} ${st.title}: ${r}`); await st.solve(d); }
          else if (st.type === 'quiz') document.querySelector(`.t-quiz [data-q="${st.answer}"]`).click();
          await sleep(5); document.querySelector('[data-t=next]').click(); await sleep(5);
        }
        document.querySelectorAll('.ovl').forEach(o => o.remove());
      }
      return bad;
    },
    async quizFacts() {
      const out = {};
      let d = await goto(L('hola'), 2); out.C4 = APP.xl.m.text(3, 2);
      d = await goto(L('hola'), 8); out.statusSum = document.querySelector('.st-sum') && document.querySelector('.st-sum').innerText;
      d = await goto(L('relleno'), 2); out.G5 = APP.xl.m.raw(4, 6);
      d = await goto(L('ordenar'), 3); out.firstAfterDesc = APP.xl.m.text(1, 1) + ' ' + APP.xl.m.text(1, 6);
      d = await goto(L('filtros'), 3); out.sofi = document.querySelector('.st-filter').innerText;
      d = await goto(L('filtros'), 7); out.bc_ef = document.querySelector('.st-filter').innerText;
      d = await goto(L('filtros'), 10); out.gt10000 = document.querySelector('.st-filter').innerText;
      d = await goto(L('condiciones'), 6); out.resumen = [1, 2, 3, 4, 5, 6].map(r => APP.xl.m.text(r, 10) + '=' + APP.xl.m.text(r, 12)).join(', ');
      d = await goto(L('absolutas'), 3); out.I3 = APP.xl.m.text(2, 8) + ' raw ' + APP.xl.m.raw(2, 8);
      return out;
    },
    async mistakes() {
      const R = {}; let d;
      d = await goto(L('hola'), 1); await d.cell('D5'); R.wrongCell = fb();
      d = await goto(L('hola'), 5); await d.range('A1', 'C3'); R.wrongRange = fb();
      d = await goto(L('formulas'), 1); await d.enter('J2', '5+3'); R.noEquals = fb();
      d = await goto(L('formulas'), 2); await d.enter('G2', '6000'); R.literal = fb();
      await d.enter('G2', '=4*1500'); R.numbersInFormula = fb();
      await d.enter('G2', '=E2xF2'); R.xMultiply = fb();
      d = await goto(L('funciones'), 1); await d.enter('G23', '=SUMA(G2:G23)'); R.circular = fb();
      await d.enter('G23', '=SUMMA(G2:G21)'); R.typoFn = fb();
      await d.enter('G23', '=SUMA(G2:G21'); R.autoParen = APP.done ? 'aceptó y cerró el paréntesis: ' + APP.xl.m.raw(22, 6) : fb();
      d = await goto(L('funciones'), 3); await d.enter('H24', '=PROMEDIO(G2:G21)'); R.otherCell = fb();
      await d.enter('G24', '=SUMA(G2:G21)'); R.wrongFn = fb();
      d = await goto(L('relleno'), 4); await d.enter('K1', '1'); await d.cell('K1'); await d.fill('K10'); R.singleFill = fb();
      d = await goto(L('relleno'), 1); await d.cell('G2'); await d.fill('G12'); R.shortFill = fb();
      d = await goto(L('ordenar'), 1); await d.col('B'); await d.cmd('sortAZ', 'datos'); R.warnDialog = !!document.querySelector('.xl-dlg:not([hidden]) .dlg.warn');
      await d.click('.xl-dlg input[value="cur"]'); await d.dlgOk(); R.mixedSort = fb();
      d = await goto(L('ordenar'), 1); await d.cell('C2'); await d.cmd('sortAZ', 'datos'); R.sortWrongCol = fb();
      d = await goto(L('filtros'), 2); await d.filterBtn('B'); await d.filterPick(['sofi', 'martina']); R.filterTwo = fb();
      d = await goto(L('condicional'), 1); await d.range('G2', 'G21'); await d.menu('ddCf', 'cfm:hl', 'cf:gt'); await d.dlgSet('.cf-v1', '1000'); await d.dlgSet('.cf-st', 'green'); await d.dlgOk(); R.cfValue = fb();
      await d.key('z', { ctrl: true }); await d.range('G2', 'G21'); await d.menu('ddCf', 'cfm:hl', 'cf:gt'); await d.dlgSet('.cf-v1', '10000'); await d.dlgSet('.cf-st', 'red'); await d.dlgOk(); R.cfStyle = fb();
      await d.key('z', { ctrl: true }); await d.range('G2', 'G20'); await d.menu('ddCf', 'cfm:hl', 'cf:gt'); await d.dlgSet('.cf-v1', '10000'); await d.dlgSet('.cf-st', 'green'); await d.dlgOk(); R.cfRange = fb();
      d = await goto(L('condiciones'), 1); await d.enter('I2', '=SI(G2>=8000;Gran venta;Normal)'); R.siSyntaxDialog = (document.querySelector('.xl-dlg:not([hidden])') || {}).innerText; R.siSyntax = fb();
      APP.xl.closeDialog(); APP.xl.cancelEdit();
      await d.enter('I2', '=SI(G2>=8000;Gran;Normal)'); R.siNoQuotes = fb();
      await d.enter('I2', '=SI(G2>=8000;"Normal";"Gran venta")'); R.siReversed = fb();
      d = await goto(L('condiciones'), 4); await d.cell('L2'); await d.fill('L7'); R.noDollar = fb();
      d = await goto(L('absolutas'), 3); await d.enter('I2', '=G2/$G23'); R.halfDollar = fb();
      d = await goto(L('condiciones'), 7); await d.enter('L9', '=CONTAR.SI(G2:G21;>10000)'); R.critNoQuotes = fb(); APP.xl.closeDialog(); APP.xl.cancelEdit();
      d = await goto(L('escribir'), 4); await d.enter('B22', 'R.'); R.overwrite = fb();
      return R;
    }
  };
  window.NEG = NEG;
})();

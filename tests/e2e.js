/* Prueba de punta a punta: resuelve todas las lecciones con eventos reales del DOM.
   Uso (en la consola o inyectado): await E2E.run()  →  devuelve un informe */
(function () {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const E2E = {
    async lesson(i) {
      const app = window.APP; const out = { lesson: i + 1, title: LESSONS[i].title, steps: [] };
      app.start(i); await sleep(30);
      const d = new Driver(app.xl, { demo: false });
      for (let k = 0; k < LESSONS[i].steps.length; k++) {
        const st = app.step; const rec = { n: k + 1, title: st.title, type: st.type };
        try {
          if (st.type === 'quiz') {
            // primero una respuesta incorrecta: tiene que dar feedback de error
            const wrong = st.options.findIndex((_, j) => j !== st.answer);
            document.querySelector(`.t-quiz [data-q="${wrong}"]`).click(); await sleep(5);
            rec.wrongFeedback = !!document.querySelector('.t-fb .fb.err');
            document.querySelector(`.t-quiz [data-q="${st.answer}"]`).click();
          } else if (st.type === 'do') {
            await st.solve(d);
          }
          await sleep(15);
          rec.ok = st.type === 'info' ? true : app.done === true;
          if (!rec.ok) rec.fb = (document.querySelector('.t-fb') || {}).innerText;
        } catch (e) { rec.ok = false; rec.err = String(e && e.message || e); }
        out.steps.push(rec);
        if (!rec.ok) { app.done = true; }
        document.querySelector('[data-t=next]').click(); await sleep(10);
      }
      const ov = document.querySelector('.ovl');
      out.finished = !!(ov && /Lección completa/.test(ov.innerText));
      out.stars = document.querySelectorAll('.ovl .big-stars svg.on').length;
      if (ov) ov.remove();
      out.ok = out.finished && out.steps.every(s => s.ok);
      return out;
    },
    async run(from = 0, to = LESSONS.length - 1) {
      const res = [];
      for (let i = from; i <= to; i++) res.push(await this.lesson(i));
      const errs = [];
      window.addEventListener('error', e => errs.push(e.message));
      return {
        allOk: res.every(r => r.ok),
        summary: res.map(r => `${r.lesson}. ${r.title}: ${r.ok ? 'OK' : 'FALLA'} (${r.steps.filter(s => s.ok).length}/${r.steps.length})`),
        failures: res.flatMap(r => r.steps.filter(s => !s.ok).map(s => ({ lesson: r.lesson, step: s.n, title: s.title, err: s.err, fb: s.fb }))),
        quizWrongFeedback: res.flatMap(r => r.steps.filter(s => s.type === 'quiz' && !s.wrongFeedback).map(s => r.lesson + '.' + s.n)),
        errs
      };
    }
  };
  window.E2E = E2E;
})();

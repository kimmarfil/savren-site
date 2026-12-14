// The jar goblin breathes and blinks with the same frames and timing as the app (frames 0–11 blink, 12–22 breathe).
// He stays still for people who prefer less motion.
(() => {
  const img = document.querySelector('.goblin.breathe');
  if (!img || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const base = img.dataset.frames, N = 23;
  const frames = [];
  let ready = 0;
  addEventListener('load', () => {
    for (let i = 0; i < N; i++) { const f = new Image(); f.onload = () => { if (++ready === N) start(); }; f.src = `${base}${String(i).padStart(2, '0')}.webp`; frames.push(f); }
  });
  const rnd = (a, b) => a + Math.random() * (b - a);
  // smooth swings like a pendulum: the nearest frame every 16 ms
  const swing = (segs, map = f => f) => {
    const out = [];
    for (const [a, b, T] of segs) {
      const n = Math.max(1, Math.round(T / 16));
      for (let k = 1; k <= n; k++) {
        const f = map(Math.round(a + (b - a) * (1 - Math.cos(Math.PI * k / n)) / 2)), l = out[out.length - 1];
        if (l && l[0] === f) l[1] += T / n; else out.push([f, T / n]);
      }
    }
    return out;
  };
  const gBreath = b => b ? 11 + b : 0;
  const blink = () => [...swing([[0, 11, 150]]), [11, 70], ...swing([[11, 0, 210]])];
  const breathe = () => swing([[0, 11, rnd(1500, 1800)], [11, 11, 250], [11, 0, rnd(1800, 2100)], [0, 0, rnd(300, 900)]], gBreath);
  const guard = () => [...breathe(), ...(Math.random() < .5 ? breathe() : []), ...blink(), ...(Math.random() < .25 ? [[0, 160], ...blink()] : []), [0, 300]];
  function start() {
    let q = [], shown = 0;
    const tick = () => {
      if (!q.length) q = guard();
      const [f, ms] = q.shift();
      if (f !== shown) { img.src = frames[f].src; shown = f; }
      setTimeout(tick, ms);
    };
    tick();
  }
})();

// "Try your number": safe to spend each payday from rough numbers. It runs only here: nothing is sent or saved.
(() => {
  const f = document.querySelector('form.calc');
  if (!f) return;
  const fr = f.dataset.lang === 'fr';
  const fmt = new Intl.NumberFormat(f.dataset.locale, { style: 'currency', currency: f.dataset.cur, maximumFractionDigits: 0 });
  const money = n => fmt.format(n).replace('US$', '$').replace(/^CA\$/, '$');
  const num = v => { const n = parseFloat(String(v).replace(/[\s\u00a0\u202f$]/g, '').replace(fr ? ',' : /,/g, fr ? '.' : '')); return isFinite(n) && n > 0 ? n : 0; };
  const big = f.querySelector('.calc-big'), sub = f.querySelector('.calc-s'), out = f.querySelector('.calc-out');
  const run = () => {
    const per = +f.elements.often.value, pay = num(f.elements.pay.value), bills = num(f.elements.bills.value) * 12 / per, save = num(f.elements.save.value);
    const safe = pay - bills - save, days = 365 / per;
    big.textContent = money(safe);
    out.classList.toggle('neg', safe < 0);
    sub.textContent = safe < 0
      ? (fr ? 'Vos factures et votre épargne dépassent votre paie. Essayez d’épargner un peu moins.' : 'Your bills and saving are more than your pay. Try saving a little less.')
      : (fr ? `Environ ${money(safe / days)} par jour, après ${money(bills)} de factures et ${money(save)} d’épargne`
            : `About ${money(safe / days)} a day, after ${money(bills)} of bills and ${money(save)} saved`);
  };
  f.addEventListener('input', run); f.addEventListener('change', run); run();
})();

// The Big Picture of Ax = b: four fundamental subspaces, animated and draggable.
// Geometry follows Peter's figure (linearalgebra_bigpicture4): R^n on the left, R^m on the right.
{
  const fig = document.getElementById('bigpicture');
  if (fig) {
    const svg = fig.querySelector('svg');
    const NS = 'http://www.w3.org/2000/svg';
    const W = 1000, H = 560;
    const diamond = (cx, cy, r) => ({cx, cy, r});
    const D = {
      row: diamond(210, 200, 195), nul: diamond(210, 470, 75),
      col: diamond(815, 185, 175), lnul: diamond(815, 445, 85),
    };
    const On = {x: D.row.cx, y: D.row.cy + D.row.r};   // origin of R^n (corner where row space meets nullspace)
    const Om = {x: D.col.cx, y: D.col.cy + D.col.r};   // origin of R^m
    const inside = (d, p, pad = 14) => Math.abs(p.x - d.cx) + Math.abs(p.y - d.cy) <= d.r - pad;
    const clampTo = (d, p, pad = 14) => {
      const dx = p.x - d.cx, dy = p.y - d.cy, s = Math.abs(dx) + Math.abs(dy), lim = d.r - pad;
      return s <= lim ? p : {x: d.cx + dx * lim / s, y: d.cy + dy * lim / s};
    };
    // A restricted to the row space: a fixed invertible map onto the column space (rotate a little, scale)
    const A = p => {
      const u = (p.x - D.row.cx) / D.row.r, v = (p.y - D.row.cy) / D.row.r;
      const c = Math.cos(0.35), s = Math.sin(0.35);
      let a = c * u - s * v, b = s * u + c * v;
      const k = Math.abs(a) + Math.abs(b); if (k > 0.9) { a *= 0.9 / k; b *= 0.9 / k; }
      return {x: D.col.cx + a * D.col.r, y: D.col.cy + b * D.col.r};
    };
    const st = {xr: {x: 345, y: 200}, xn: {x: 245, y: 495}, e: {x: 790, y: 410}, step: 0};

    const el = (tag, attrs, parent = svg) => {
      const n = document.createElementNS(NS, tag);
      for (const k in attrs) n.setAttribute(k, attrs[k]);
      parent.appendChild(n); return n;
    };
    const poly = d => `${d.cx},${d.cy - d.r} ${d.cx + d.r},${d.cy} ${d.cx},${d.cy + d.r} ${d.cx - d.r},${d.cy}`;
    const defs = el('defs', {});
    for (const [id, col, sz] of [['ah', '#1d1d1f', 9], ['ahr', '#c0262d', 9], ['ahs', '#c0262d', 4]]) {
      const m = el('marker', {id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: sz, markerHeight: sz, orient: 'auto-start-reverse'}, defs);
      el('path', {d: 'M0,1 L10,5 L0,9 z', fill: col}, m);
    }
    el('polygon', {points: poly(D.row), class: 'bp-row'});
    el('polygon', {points: poly(D.nul), class: 'bp-null'});
    el('polygon', {points: poly(D.col), class: 'bp-col'});
    el('polygon', {points: poly(D.lnul), class: 'bp-null'});
    // right-angle marks at the two origins
    const ra = (o, s) => el('path', {d: `M${o.x - s},${o.y + s} L${o.x - 2 * s},${o.y} L${o.x - s},${o.y - s}`, class: 'bp-thin'});
    ra(On, 16); ra(Om, 16);
    const line = cls => el('line', {class: cls});
    const L = {
      ar: line('bp-arrow s1'), an: line('bp-arrow s2'), astar: line('bp-arrow red s3'),
      dr: line('bp-dash s3'), dn: line('bp-dash s3'), dp: line('bp-dash s4'), de: line('bp-dash s4'),
    };
    // SVD bases (step 6): unit vectors along the diamond edges at each origin, as in bigpicture5
    const svdArrow = (o, dx, dy) => { const a = el('line', {class: 'bp-svd s5', x1: o.x, y1: o.y, x2: o.x + dx * 62, y2: o.y + dy * 62}); return a; };
    for (const o of [On, Om]) for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) svdArrow(o, dx, dy);
    const dot = cls => el('circle', {r: 9, class: cls});
    const P = {xr: dot('bp-dot drag s1'), xn: dot('bp-dot drag s2'), xs: dot('bp-dot s3'),
               p: dot('bp-dot s1'), b: dot('bp-dot s4'), e: dot('bp-dot drag s4'), zm: dot('bp-dot small s2')};
    const lab = {};
    fig.querySelectorAll('[data-k]').forEach(n => lab[n.dataset.k] = n);
    const put = (k, p, dx = 0, dy = 0) => { const n = lab[k]; if (n) { n.style.left = (p.x + dx) / W * 100 + '%'; n.style.top = (p.y + dy) / H * 100 + '%'; } };
    const setL = (l, a, b, shorten = 0) => {
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, f = (len - shorten) / len;
      l.setAttribute('x1', a.x); l.setAttribute('y1', a.y);
      l.setAttribute('x2', a.x + dx * f); l.setAttribute('y2', a.y + dy * f);
    };
    const at = (c, p) => { c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); };

    function draw() {
      const p = A(st.xr);
      const xs = {x: st.xr.x + st.xn.x - On.x, y: st.xr.y + st.xn.y - On.y};
      const b = {x: p.x + st.e.x - Om.x, y: p.y + st.e.y - Om.y};
      at(P.xr, st.xr); at(P.xn, st.xn); at(P.xs, xs); at(P.p, p); at(P.b, b); at(P.e, st.e); at(P.zm, Om);
      setL(L.ar, st.xr, p, 12); setL(L.an, st.xn, Om, 8); setL(L.astar, xs, p, 12);
      setL(L.dr, st.xr, xs); setL(L.dn, st.xn, xs); setL(L.dp, b, p); setL(L.de, b, st.e);
      put('xr', st.xr, -6, 30); put('xn', st.xn, -6, 30); put('xs', xs, 0, 32); put('p', p, 26, -6);
      put('b', b, 28, 0); put('e', st.e, 26, 4);
      put('axr', {x: (st.xr.x + p.x) / 2, y: (st.xr.y + p.y) / 2}, 0, -30);
      put('axn', {x: (st.xn.x + Om.x) / 2, y: (st.xn.y + Om.y) / 2}, 0, 30);
      put('axs', {x: (xs.x + p.x) / 2, y: (xs.y + p.y) / 2}, 0, 30);
    }
    // static labels
    put('Rn', {x: 60, y: 40}); put('Rm', {x: 940, y: 40});
    put('lrow', {x: D.row.cx, y: D.row.cy - 70}); put('lcol', {x: D.col.cx, y: D.col.cy - 75});
    put('lnul', {x: D.nul.cx + 135, y: D.nul.cy + 25}); put('llnul', {x: D.lnul.cx + 10, y: D.lnul.cy + 40});
    put('drow', {x: 40, y: 330}); put('dnul', {x: 70, y: 540}); put('dcol', {x: 965, y: 300}); put('dlnul', {x: 950, y: 530});
    put('O1', {x: On.x - 52, y: On.y - 6}); put('O2', {x: Om.x + 44, y: Om.y});
    put('v1', {x: On.x - 74, y: On.y - 70}); put('vr', {x: On.x + 76, y: On.y - 68});
    put('vr1', {x: On.x - 86, y: On.y + 66}); put('vn', {x: On.x + 74, y: On.y + 66});
    put('u1', {x: Om.x - 72, y: Om.y - 70}); put('ur', {x: Om.x + 72, y: Om.y - 70});
    put('ur1', {x: Om.x - 84, y: Om.y + 64}); put('um', {x: Om.x + 76, y: Om.y + 64});
    put('svd', {x: 500, y: 34});

    const steps = [...fig.querySelectorAll('.bp-steps li')];
    steps.forEach((s, i) => s.dataset.n = `${i + 1} / ${steps.length}`);
    function show(k) {
      st.step = (k + steps.length) % steps.length;
      fig.dataset.step = st.step;
      steps.forEach((s, i) => s.classList.toggle('on', i === st.step));
    }
    // dragging
    let drag = null;
    const pt = ev => { const r = svg.getBoundingClientRect(); return {x: (ev.clientX - r.left) / r.width * W, y: (ev.clientY - r.top) / r.height * H}; };
    for (const [k, d] of [['xr', D.row], ['xn', D.nul], ['e', D.lnul]]) {
      P[k].addEventListener('pointerdown', ev => { drag = [k, d]; P[k].setPointerCapture(ev.pointerId); stop(); ev.preventDefault(); });
      P[k].addEventListener('pointermove', ev => { if (drag && drag[0] === k) { st[k] = clampTo(d, pt(ev)); draw(); } });
      P[k].addEventListener('pointerup', () => { drag = null; });
    }
    // play: walk through the steps, wiggling x_n so you see every x* land on the same p
    let timer = null, t0 = 0;
    const btn = fig.querySelector('.bp-play');
    function stop() { if (timer) { cancelAnimationFrame(timer); timer = null; btn.textContent = 'Play'; } }
    function loop(t) {
      if (!t0) t0 = t;
      const s = (t - t0) / 1000;
      show(Math.floor(s / 4.5) % steps.length);
      if (st.step === 2 || st.step === 3) {
        const w = s * 1.3;
        st.xn = clampTo(D.nul, {x: D.nul.cx + 38 * Math.cos(w), y: D.nul.cy + 30 * Math.sin(w)});
        draw();
      }
      timer = requestAnimationFrame(loop);
    }
    btn.addEventListener('click', () => {
      if (timer) return stop();
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return show(st.step + 1);
      t0 = 0; btn.textContent = 'Pause'; timer = requestAnimationFrame(loop);
    });
    fig.querySelector('.bp-prev').addEventListener('click', () => { stop(); show(st.step - 1); });
    fig.querySelector('.bp-next').addEventListener('click', () => { stop(); show(st.step + 1); });
    steps.forEach((s, i) => s.addEventListener('click', () => { stop(); show(i); }));
    addEventListener('keydown', e => {
      if (!fig.matches(':hover')) return;
      if (e.key === 'ArrowRight') { stop(); show(st.step + 1); }
      if (e.key === 'ArrowLeft') { stop(); show(st.step - 1); }
    });
    draw(); show(((location.hash.match(/^#bp(\d)$/) || [])[1] || 1) - 1);
  }
}

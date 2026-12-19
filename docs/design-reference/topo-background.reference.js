// Reference only: mockup logic for the live contour background, including the click ripple. Port to typed code.
class Component extends DCLogic {
  componentDidMount() {
    const mm = (q) => window.matchMedia && window.matchMedia(q).matches;
    this._rm = mm('(prefers-reduced-motion: reduce)');
    this._touch = mm('(hover: none)');
    this._t = setTimeout(() => {
      const wrap = document.querySelector('.topo-wrap');
      if (!wrap) return;
      this.topoSetup(wrap);
      if (window.ResizeObserver) {
        this._ro = new ResizeObserver(() => {
          const t = this.topo;
          if (t && (Math.abs(wrap.offsetWidth - t.W) > 2 || Math.abs(wrap.offsetHeight - t.H) > 2)) this.topoSetup(wrap);
        });
        this._ro.observe(wrap);
      }
      if (!this._rm) this._raf = requestAnimationFrame((ts) => this.topoLoop(ts));
    }, 60);
  }
  componentWillUnmount() {
    clearTimeout(this._t);
    cancelAnimationFrame(this._raf);
    if (this._ro) this._ro.disconnect();
  }
  hash(i, j) {
    let n = Math.imul(i, 374761393) + Math.imul(j, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }
  vn(x, y, f) {
    x /= f; y /= f;
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
    const a = this.hash(i, j), b = this.hash(i + 1, j), c = this.hash(i, j + 1), d = this.hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  field(x, y, tm) {
    const r = this.vn(x + tm * 9, y - tm * 6, 320) + 0.3 * this.vn(x - tm * 15 + 977, y + tm * 8 + 331, 160) + 0.04 * this.vn(x + 51, y + tm * 10 + 712, 80);
    return (r / 1.34 - 0.12) / 0.76;
  }
  topoSetup(wrap) {
    const cv = wrap.querySelector('.topo-canvas');
    const W = wrap.offsetWidth, H = wrap.offsetHeight;
    if (!cv || !W || !H) return;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (W * H * dpr * dpr > 24e6 || H * dpr > 16000) dpr = 1;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const old = this.topo;
    this.topo = { wrap, cv, ctx: cv.getContext('2d'), W, H, dpr, S: 8,
      bx: old ? old.bx : -9999, by: old ? old.by : -9999, tx: old ? old.tx : -9999, ty: old ? old.ty : -9999,
      amp: old ? old.amp : 0, tamp: old ? old.tamp : 0, tm: old ? old.tm : 0 };
    this.topoDraw(0, 0, W, H);
  }
  topoDraw(x0, y0, x1, y1) {
    const t = this.topo, { ctx, S, dpr, W, H, tm } = t;
    const SIG2 = 2 * 120 * 120, STEP = 0.075;
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(W, x1); y1 = Math.min(H, y1);
    if (x1 <= x0 || y1 <= y0) return;
    const i0 = Math.floor(x0 / S) - 1, i1 = Math.ceil(x1 / S) + 1, j0 = Math.floor(y0 / S) - 1, j1 = Math.ceil(y1 / S) + 1;
    const w = i1 - i0 + 1, h = new Float32Array(w * (j1 - j0 + 1));
    const useB = t.amp > 0.001, gc = useB ? this.field(t.bx, t.by, tm) : 0;
    const rp = t.ripples || [];
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = i * S, y = j * S;
      let v = this.field(x, y, tm);
      for (let q = 0; q < rp.length; q++) {
        const R = rp[q], dx = x - R.x, dy = y - R.y, d = Math.sqrt(dx * dx + dy * dy) - R.front;
        if (d > -260 && d < 260) v += R.a * Math.exp(-(d * d) / 14000) * Math.sin(d * 0.055);
      }
      if (useB) { const dx = x - t.bx, dy = y - t.by; const wt = t.amp * Math.exp(-(dx * dx + dy * dy) / SIG2); if (wt > 0.0005) v += wt * (0.85 + 0.85 * (gc - v)); }
      h[(j - j0) * w + (i - i0)] = v;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.save();
    ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
    ctx.clearRect(x0, y0, x1 - x0, y1 - y0);
    if (useB) {
      const gr = ctx.createRadialGradient(t.bx, t.by, 0, t.bx, t.by, 330);
      gr.addColorStop(0, 'rgba(222,228,240,' + (0.2 + 0.4 * t.amp) + ')');
      gr.addColorStop(1, 'rgba(138,147,171,0.2)');
      ctx.strokeStyle = gr;
    } else ctx.strokeStyle = 'rgba(138,147,171,0.2)';
    ctx.lineWidth = 1.15; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const r = (j - j0) * w + (i - i0);
      const a = h[r], b = h[r + 1], c = h[r + w + 1], d = h[r + w];
      const mn = Math.min(a, b, c, d), mx = Math.max(a, b, c, d);
      const x = i * S, y = j * S;
      for (let L = Math.ceil(mn / STEP) * STEP; L < mx; L += STEP) {
        const idx = (a > L ? 8 : 0) | (b > L ? 4 : 0) | (c > L ? 2 : 0) | (d > L ? 1 : 0);
        if (idx === 0 || idx === 15) continue;
        const tx = x + S * (L - a) / (b - a), ry = y + S * (L - b) / (c - b);
        const bx = x + S * (L - d) / (c - d), ly = y + S * (L - a) / (d - a);
        switch (idx) {
          case 1: case 14: ctx.moveTo(x, ly); ctx.lineTo(bx, y + S); break;
          case 2: case 13: ctx.moveTo(bx, y + S); ctx.lineTo(x + S, ry); break;
          case 3: case 12: ctx.moveTo(x, ly); ctx.lineTo(x + S, ry); break;
          case 4: case 11: ctx.moveTo(tx, y); ctx.lineTo(x + S, ry); break;
          case 6: case 9: ctx.moveTo(tx, y); ctx.lineTo(bx, y + S); break;
          case 7: case 8: ctx.moveTo(x, ly); ctx.lineTo(tx, y); break;
          case 5: ctx.moveTo(tx, y); ctx.lineTo(x + S, ry); ctx.moveTo(x, ly); ctx.lineTo(bx, y + S); break;
          case 10: ctx.moveTo(x, ly); ctx.lineTo(tx, y); ctx.moveTo(bx, y + S); ctx.lineTo(x + S, ry); break;
        }
      }
    }
    ctx.stroke();
    for (let q = 0; q < rp.length; q++) {
      const R = rp[q], fade = Math.max(0, R.a / 0.32);
      for (let n = 0; n < 3; n++) {
        const rr = R.front - n * 34;
        if (rr <= 4) continue;
        ctx.beginPath(); ctx.arc(R.x, R.y, rr, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(214,222,238,' + (0.34 * fade * (1 - n * 0.3)) + ')';
        ctx.lineWidth = 1.3 - n * 0.3; ctx.stroke();
      }
    }
    ctx.restore();
  }
  topoLoop(ts) {
    this._raf = requestAnimationFrame((n) => this.topoLoop(n));
    const t = this.topo; if (!t) return;
    if (this._last && ts - this._last < 33) return;
    const dt = this._last ? Math.min(0.1, (ts - this._last) / 1000) : 0.033;
    this._last = ts;
    t.tm += dt * 0.7;
    t.bx += (t.tx - t.bx) * 0.2; t.by += (t.ty - t.by) * 0.2;
    t.amp += (t.tamp - t.amp) * 0.1;
    if (t.tamp === 0 && t.amp < 0.003) t.amp = 0;
    if (t.ripples && t.ripples.length) {
      const now = ts / 1000;
      t.ripples = t.ripples.filter((R) => now - R.t0 < 2.6);
      t.ripples.forEach((R) => { const age = now - R.t0; R.front = 40 + age * 380; R.a = 0.32 * Math.exp(-age * 1.5) * Math.min(1, age * 8); });
    }
    const rc = t.wrap.getBoundingClientRect();
    const k = rc.width / t.wrap.offsetWidth || 1;
    let top = Math.max(0, -rc.top / k), bot = Math.min(t.H, (window.innerHeight - rc.top) / k);
    if (bot <= top) return;
    if (bot - top > 1400) {
      const c = t.amp > 0 ? t.by : top + 700;
      top = Math.max(top, c - 700); bot = Math.min(bot, top + 1400);
    }
    this.topoDraw(0, top, t.W, bot);
  }
  renderVals() {
    return {
      accent: this.props.accent ?? '#F2A45C',
      track: (e) => {
        if (this._rm || this._touch) return;
        const el = e.currentTarget;
        if (!this.topo || this.topo.wrap !== el) this.topoSetup(el);
        const t = this.topo; if (!t) return;
        const rc = el.getBoundingClientRect();
        const k = rc.width / el.offsetWidth || 1;
        const x = (e.clientX - rc.left) / k, y = (e.clientY - rc.top) / k;
        el.style.setProperty('--x', x + 'px'); el.style.setProperty('--y', y + 'px');
        el.classList.add('is-live');
        if (t.amp < 0.02) { t.bx = x; t.by = y; }
        t.tx = x; t.ty = y; t.tamp = 1;
      },
      drop: (e) => {
        if (this._rm) return;
        const el = e.currentTarget;
        if (!this.topo || this.topo.wrap !== el) this.topoSetup(el);
        const t = this.topo; if (!t) return;
        const rc = el.getBoundingClientRect();
        const k = rc.width / el.offsetWidth || 1;
        const R = { x: (e.clientX - rc.left) / k, y: (e.clientY - rc.top) / k, t0: performance.now() / 1000, front: 40, a: 0 };
        t.ripples = (t.ripples || []).concat([R]).slice(-4);
      },
      leave: (e) => {
        e.currentTarget.classList.remove('is-live');
        if (this.topo) this.topo.tamp = 0;
      }
    };
  }
}

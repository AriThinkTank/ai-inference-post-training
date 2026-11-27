/* Core helpers: DOM, formatting, sliders, SVG charts, tabs, animation. No dependencies. */
(function () {
  const RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  function svg(tag, attrs = {}, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] !== undefined && attrs[k] !== null) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function h(tag, attrs = {}, html) {
    const n = document.createElement(tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (html !== undefined) n.innerHTML = html;
    return n;
  }

  /* ---------------- formatting ---------------- */
  const fx = { INR: 88 }; // rupees per US dollar, stated assumption
  function num(v, d = 0) {
    if (!isFinite(v)) return "–";
    return v.toLocaleString("en-IN", { maximumFractionDigits: d, minimumFractionDigits: d });
  }
  function usd(m) { // input in $ million
    if (!isFinite(m)) return "not recoverable";
    const a = Math.abs(m);
    if (a >= 1e6) return "$" + num(m / 1e6, 1) + "tn";
    if (a >= 1000) return "$" + num(m / 1000, a >= 10000 ? 0 : 1) + "bn";
    if (a >= 1) return "$" + num(m, a >= 100 ? 0 : 1) + "m";
    return "$" + num(m * 1000, 0) + "k";
  }
  function inr(rupees) { // input in rupees, Indian units
    if (!isFinite(rupees)) return "–";
    const a = Math.abs(rupees);
    if (a >= 1e7) return "₹" + num(rupees / 1e7, a >= 1e9 ? 0 : 1) + " crore";
    if (a >= 1e5) return "₹" + num(rupees / 1e5, 1) + " lakh";
    if (a >= 100) return "₹" + num(rupees, 0);
    return "₹" + num(rupees, 2);
  }
  function pct(v, d = 0) { return num(v * 100, d) + "%"; }

  /* ---------------- source links ---------------- */
  function cite(id, label) {
    const s = window.SRC[id];
    if (!s) return "";
    const lab = label || "source";
    return `<a class="src" href="${s.u}" target="_blank" rel="noopener" title="${s.t}">${lab}</a><span class="g g-${s.g}" title="Source grade ${s.g}">${s.g}</span>`;
  }
  function hydrateCites(root = document) {
    $$("[data-cite]", root).forEach(n => {
      if (n.dataset.done) return;
      n.innerHTML = cite(n.dataset.cite, n.textContent.trim() || undefined);
      n.dataset.done = 1;
    });
  }

  /* ---------------- sliders ---------------- */
  // spec: {key,label,min,max,step,value,fmt,help,log}
  function controls(host, specs, onChange) {
    const state = {};
    const api = { state, set: null, els: {} };
    specs.forEach(sp => {
      if (sp.type === "select") {
        const w = h("div", { class: "ctl" });
        w.innerHTML = `<div class="top"><label for="c-${sp.key}">${sp.label}</label></div>`;
        const sel = h("select", { id: "c-" + sp.key });
        sp.options.forEach(o => { const op = h("option", { value: o.v }, o.l); sel.appendChild(op); });
        sel.value = sp.value;
        state[sp.key] = sp.num ? +sp.value : sp.value;
        sel.addEventListener("change", () => { state[sp.key] = sp.num ? +sel.value : sel.value; onChange(state, sp.key); });
        w.appendChild(sel);
        if (sp.help) w.appendChild(h("div", { class: "help" }, sp.help));
        host.appendChild(w);
        api.els[sp.key] = { input: sel, set: v => { sel.value = v; state[sp.key] = sp.num ? +v : v; } };
        return;
      }
      const w = h("div", { class: "ctl" });
      const id = "c-" + sp.key + "-" + Math.random().toString(36).slice(2, 6);
      w.innerHTML = `<div class="top"><label for="${id}">${sp.label}</label><span class="val"></span></div>`;
      const inp = h("input", { type: "range", id, min: sp.log ? Math.log(sp.min) : sp.min, max: sp.log ? Math.log(sp.max) : sp.max, step: sp.log ? 0.001 : sp.step });
      const toV = x => sp.log ? +Math.exp(+x).toPrecision(3) : +x;
      const toX = v => sp.log ? Math.log(v) : v;
      inp.value = toX(sp.value);
      const val = w.querySelector(".val");
      const paint = () => {
        const p = (inp.value - inp.min) / (inp.max - inp.min) * 100;
        inp.style.setProperty("--p", p + "%");
        val.textContent = sp.fmt ? sp.fmt(state[sp.key]) : state[sp.key];
      };
      state[sp.key] = toV(inp.value);
      inp.addEventListener("input", () => { state[sp.key] = toV(inp.value); paint(); onChange(state, sp.key); });
      w.appendChild(inp);
      if (sp.help) w.appendChild(h("div", { class: "help" }, sp.help));
      host.appendChild(w);
      paint();
      api.els[sp.key] = { input: inp, set: v => { inp.value = toX(v); state[sp.key] = v; paint(); } };
    });
    api.set = (obj) => { for (const k in obj) if (api.els[k]) api.els[k].set(obj[k]); onChange(state, null); };
    return api;
  }

  function presets(host, list, onPick) {
    const wrap = h("div", { class: "presets" });
    list.forEach((p, i) => {
      const b = h("button", { class: "chip", type: "button" }, p.label);
      b.addEventListener("click", () => { $$(".chip", wrap).forEach(c => c.classList.remove("on")); b.classList.add("on"); onPick(p, i); });
      wrap.appendChild(b);
    });
    host.appendChild(wrap);
    return { clear: () => $$(".chip", wrap).forEach(c => c.classList.remove("on")), pick: i => wrap.children[i].click() };
  }

  /* ---------------- scales and charts ---------------- */
  function lin(d0, d1, r0, r1) { const f = v => r0 + (v - d0) / (d1 - d0 || 1) * (r1 - r0); f.inv = y => d0 + (y - r0) / (r1 - r0) * (d1 - d0); return f; }
  function logS(d0, d1, r0, r1) { const a = Math.log(d0), b = Math.log(d1); const f = v => r0 + (Math.log(Math.max(v, 1e-12)) - a) / (b - a) * (r1 - r0); f.inv = y => Math.exp(a + (y - r0) / (r1 - r0) * (b - a)); return f; }
  function niceTicks(lo, hi, n = 5) {
    const span = hi - lo; if (span <= 0) return [lo];
    const step0 = span / n, mag = Math.pow(10, Math.floor(Math.log10(step0)));
    const err = step0 / mag; const step = (err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1) * mag;
    const t = []; for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-9; v += step) t.push(+v.toPrecision(12));
    return t;
  }
  function logTicks(lo, hi) {
    const t = []; for (let e = Math.floor(Math.log10(lo)); e <= Math.ceil(Math.log10(hi)); e++) { [1, 2, 5].forEach(m => { const v = m * Math.pow(10, e); if (v >= lo * 0.999 && v <= hi * 1.001) t.push(v); }); }
    return t;
  }

  // Creates frame, returns {g, x, y, W, H, m}
  function frame(el, o) {
    el.innerHTML = "";
    // Shrink the coordinate width on narrow screens so that text keeps a legible size.
    const cw = el.getBoundingClientRect().width;
    const W = cw > 0 ? Math.round(Math.max(Math.min(360, o.W || 720), Math.min(o.W || 720, cw * 1.1))) : (o.W || 720), H = o.H || 360, m = Object.assign({ t: 16, r: 20, b: 40, l: 56 }, o.m || {});
    el.setAttribute("viewBox", `0 0 ${W} ${H}`);
    el.classList.add("chart");
    const x = (o.xlog ? logS : lin)(o.x[0], o.x[1], m.l, W - m.r);
    const y = (o.ylog ? logS : lin)(o.y[0], o.y[1], H - m.b, m.t);
    const gGrid = svg("g", { class: "grid" }, el);
    const gAx = svg("g", { class: "axis" }, el);
    const yt = o.yticks || (o.ylog ? logTicks(o.y[0], o.y[1]) : niceTicks(o.y[0], o.y[1], o.ny || 5));
    yt.forEach(v => {
      svg("line", { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v) }, gGrid);
      const t = svg("text", { x: m.l - 8, y: y(v) + 4, "text-anchor": "end" }, gAx); t.textContent = o.yfmt ? o.yfmt(v) : v;
    });
    const xt = o.xticks || (o.xlog ? logTicks(o.x[0], o.x[1]) : niceTicks(o.x[0], o.x[1], o.nx || 6));
    xt.forEach(v => {
      svg("line", { x1: x(v), x2: x(v), y1: H - m.b, y2: H - m.b + 5 }, gAx);
      const t = svg("text", { x: x(v), y: H - m.b + 18, "text-anchor": "middle" }, gAx); t.textContent = o.xfmt ? o.xfmt(v) : v;
    });
    svg("line", { x1: m.l, x2: W - m.r, y1: H - m.b, y2: H - m.b }, gAx);
    if (o.xlabel) { const t = svg("text", { x: (m.l + W - m.r) / 2, y: H - 4, "text-anchor": "middle", class: "lbl" }, gAx); t.textContent = o.xlabel; }
    if (o.ylabel) { const t = svg("text", { x: m.l, y: m.t - 4 > 8 ? m.t - 4 : 10, "text-anchor": "start", class: "lbl" }, gAx); t.textContent = o.ylabel; }
    const g = svg("g", {}, el);
    return { g, x, y, W, H, m };
  }
  function pathD(pts, x, y) { return pts.map((p, i) => (i ? "L" : "M") + x(p[0]).toFixed(1) + "," + y(p[1]).toFixed(1)).join(""); }
  function line(f, pts, attrs) { return svg("path", Object.assign({ d: pathD(pts, f.x, f.y), fill: "none", "stroke-width": 2.5, "stroke-linejoin": "round", "stroke-linecap": "round" }, attrs), f.g); }
  function area(f, pts, base, attrs) {
    if (!pts.length) return null;
    const d = pathD(pts, f.x, f.y) + `L${f.x(pts[pts.length - 1][0]).toFixed(1)},${f.y(base).toFixed(1)}L${f.x(pts[0][0]).toFixed(1)},${f.y(base).toFixed(1)}Z`;
    return svg("path", Object.assign({ d, stroke: "none" }, attrs), f.g);
  }
  function text(f, x, y, s, attrs) { const t = svg("text", Object.assign({ x, y }, attrs), f.g); t.textContent = s; return t; }
  function drawIn(path, ms = 900) {
    if (RM || !path.getTotalLength) return;
    const L = path.getTotalLength();
    path.style.strokeDasharray = L; path.style.strokeDashoffset = L;
    path.getBoundingClientRect();
    path.style.transition = `stroke-dashoffset ${ms}ms ease`;
    path.style.strokeDashoffset = 0;
    setTimeout(() => { path.style.strokeDasharray = ""; path.style.transition = ""; }, ms + 50);
  }

  /* ---------------- tooltip ---------------- */
  const tip = h("div", { class: "tip", role: "tooltip" });
  document.addEventListener("DOMContentLoaded", () => document.body.appendChild(tip));
  function showTip(html, ev) { tip.innerHTML = html; tip.classList.add("on"); moveTip(ev); }
  function moveTip(ev) { const x = Math.min(ev.clientX + 14, window.innerWidth - 300); tip.style.left = x + "px"; tip.style.top = (ev.clientY + 14) + "px"; }
  function hideTip() { tip.classList.remove("on"); }

  /* ---------------- count-up ---------------- */
  function countUp(el, to, fmt, ms = 1200) {
    if (RM) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    const step = now => { const p = Math.min(1, (now - t0) / ms); const e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(to * e); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  /* ---------------- tabs ---------------- */
  const tabHooks = {};
  function onTab(id, fn) { (tabHooks[id] = tabHooks[id] || []).push(fn); }
  function showTab(id, push = true) {
    const sec = document.getElementById(id); if (!sec) return;
    $$(".tab").forEach(t => t.classList.toggle("active", t === sec));
    $$(".tab-btn").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === id ? "true" : "false"));
    const btn = $(`.tab-btn[data-tab="${id}"]`);
    if (btn) { const bar = btn.parentElement; bar.scrollLeft = btn.offsetLeft - (bar.clientWidth - btn.offsetWidth) / 2; }
    if (push) history.replaceState(null, "", "#" + id);
    const mast = $(".masthead"); const top = mast ? mast.offsetHeight : 0;
    if (window.scrollY > top) window.scrollTo(0, top);
    document.dispatchEvent(new CustomEvent("tab", { detail: id }));
    (tabHooks[id] || []).forEach(fn => fn());
  }
  function initTabs() {
    $$(".tab-btn").forEach(b => b.addEventListener("click", () => showTab(b.dataset.tab)));
    document.addEventListener("click", e => {
      const a = e.target.closest("[data-go]"); if (!a) return;
      e.preventDefault(); showTab(a.dataset.go);
    });
    const start = (location.hash || "#overview").slice(1);
    showTab(document.getElementById(start) ? start : "overview", false);
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const toTop = () => window.scrollTo(0, 0);
    toTop(); setTimeout(toTop, 0); window.addEventListener("load", () => setTimeout(toTop, 0));
    window.addEventListener("hashchange", () => { const id = location.hash.slice(1); if (document.querySelector(`.tab-btn[data-tab="${id}"]`)) { showTab(id, false); const m = $(".masthead"); window.scrollTo(0, Math.min(window.scrollY, m ? m.offsetHeight : 0)); } });
    const bar = $(".progress");
    window.addEventListener("scroll", () => { const d = document.documentElement; const p = d.scrollTop / Math.max(1, d.scrollHeight - d.clientHeight); if (bar) bar.style.width = (p * 100) + "%"; }, { passive: true });
  }

  /* ---------------- reveal on scroll ---------------- */
  function initReveal() {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const n = e.target; n.classList.add("in");
      if (n.dataset.count && !n.dataset.counted) {
        n.dataset.counted = 1;
        const v = n.querySelector(".v .num");
        if (v) { const to = +n.dataset.count, d = +(n.dataset.dec || 0); countUp(v, to, x => num(x, d)); }
      }
      io.unobserve(n);
    }), { threshold: 0.3 });
    $$(".stat").forEach(n => io.observe(n));
  }

  window.T = { $, $$, svg, h, num, usd, inr, pct, fx, cite, hydrateCites, controls, presets, frame, line, area, text, pathD, lin, logS, niceTicks, logTicks, drawIn, showTip, moveTip, hideTip, countUp, onTab, showTab, RM };

  document.addEventListener("DOMContentLoaded", () => { hydrateCites(); initTabs(); initReveal(); });
})();

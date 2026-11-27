/* Pathways simulator: stock-and-flow model of the AI investment cycle. */
(function () {
  const { $, $$, svg, h, inr, usd, num, pct, fx, frame, line, text, RM } = T;
  const S0 = M.SIM0;
  const H100_NOW = 3.0;         // $ per hour, Nov 2026 index
  const OWN = { K: 65000, P0: 4.0, o: 0.45 };

  const ctl = T.controls($("#sim-ctl"), [
    { key: "s", label: "Adoption speed", min: 0.1, max: 1.0, step: 0.01, value: 0.45, fmt: v => num(v, 2), help: "How fast use spreads. 0.45 takes adoption from 18% to about 80% of potential users by 2032." },
    { key: "g", label: "Capability growth per year", min: 0, max: 0.8, step: 0.01, value: 0.35, fmt: v => pct(v), help: "Below 25% counts as a plateau." },
    { key: "circ", label: "Circular financing", min: 0, max: 0.35, step: 0.01, value: 0.15, fmt: v => pct(v), help: "Share of spending funded by suppliers investing in their customers. Goldman Sachs estimated up to 15% of Nvidia's forward revenue." },
    { key: "e", label: "Efficiency gains per year", min: 0, max: 0.5, step: 0.01, value: 0.15, fmt: v => pct(v), help: "Fall in compute needed per dollar of revenue." },
    { key: "beta", label: "Investment reflex", min: 0.5, max: 2.5, step: 0.05, value: 1, fmt: v => num(v, 2), help: "How strongly spending responds to confidence. Higher means firms keep building to avoid falling behind." },
    { key: "grid", label: "Grid and supply constraint", min: 0, max: 0.5, step: 0.01, value: 0.1, fmt: v => pct(v), help: "Share of new capacity delayed by power and equipment limits." }
  ], (s, key) => { if (key) pre.clear(); reset(); });

  const PRESETS = [
    { label: "Central case", v: { s: 0.45, g: 0.35, circ: 0.15, e: 0.15, beta: 1, grid: 0.1 } },
    { label: "Plateau and slow adoption", v: { s: 0.3, g: 0.1, circ: 0.15, e: 0.15, beta: 1, grid: 0.1 } },
    { label: "Fast diffusion", v: { s: 0.7, g: 0.5, circ: 0.1, e: 0.15, beta: 1, grid: 0.1 } },
    { label: "Circular boom", v: { s: 0.35, g: 0.35, circ: 0.3, e: 0.15, beta: 1.6, grid: 0.05 } },
    { label: "Capable, slow to pay", v: { s: 0.2, g: 0.6, circ: 0.25, e: 0.3, beta: 1.6, grid: 0.1 } },
    { label: "Plateau, steady demand", v: { s: 0.55, g: 0.15, circ: 0.05, e: 0.15, beta: 0.8, grid: 0.1 } }
  ];
  const pre = T.presets($("#sim-presets"), PRESETS, p => { ctl.set(p.v); });

  /* ---------------- stock-flow diagram ---------------- */
  const sfd = $("#sfd");
  const defs = svg("defs", {}, sfd);
  const mk = svg("marker", { id: "arr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
  svg("path", { d: "M0,0 L10,5 L0,10 z", fill: "rgba(23,20,19,.55)" }, mk);

  const N = {
    A: { t: "stock", x: 40, y: 40, w: 160, h: 64, nm: "Adoption", f: s => pct(s.A), lv: s => s.A },
    conf: { t: "stock", x: 700, y: 40, w: 160, h: 64, nm: "Investor confidence", f: s => num(s.conf, 2), lv: s => s.conf / 1.3 },
    capex: { t: "stock", x: 380, y: 200, w: 160, h: 64, nm: "Capital spending", f: s => usd(s.capex * 1000) + "/yr", lv: s => Math.min(1, s.capex / 4000) },
    cap: { t: "stock", x: 40, y: 380, w: 160, h: 64, nm: "Capability", f: s => num(s.cap, 2) + "×", lv: s => Math.min(1, s.cap / 10) },
    K: { t: "stock", x: 700, y: 380, w: 160, h: 64, nm: "Compute capacity", f: s => num(s.K, 2) + "×", lv: s => Math.min(1, s.K / 8) },
    rev: { t: "aux", x: 230, y: 232, nm: "AI revenue", f: s => usd(s.rev * 1000) },
    cover: { t: "aux", x: 610, y: 150, nm: "Revenue ÷ capex", f: s => num(s.rev / s.capex, 2) },
    D: { t: "aux", x: 370, y: 410, nm: "Compute demand", f: s => num(s.D || 1, 2) + "×" },
    P: { t: "aux", x: 540, y: 410, nm: "GPU-hour price", f: s => "₹" + num(H100_NOW * fx.INR * s.P) },
    circ: { t: "aux", x: 460, y: 80, nm: "Circular deals", f: () => pct(ctl.state.circ) },
    e: { t: "aux", x: 250, y: 410, nm: "Efficiency", f: () => pct(ctl.state.e), small: true }
  };
  const center = n => n.t === "stock" ? [n.x + n.w / 2, n.y + n.h / 2] : [n.x, n.y];
  function edgePt(n, toward) {
    const [cx, cy] = center(n); const dx = toward[0] - cx, dy = toward[1] - cy;
    if (n.t === "aux") { const r = (n.small ? 26 : 34) + 2, L = Math.hypot(dx, dy) || 1; return [cx + dx / L * r, cy + dy / L * r]; }
    const sx = (n.w / 2 + 3) / Math.abs(dx || 1e-9), sy = (n.h / 2 + 3) / Math.abs(dy || 1e-9); const k = Math.min(sx, sy);
    return [cx + dx * k, cy + dy * k];
  }
  const E = [
    ["A", "rev", "+", 0.15], ["cap", "rev", "+", -0.15], ["rev", "cover", "+", -0.2], ["capex", "cover", "−", 0.1],
    ["cover", "conf", "+", 0.15], ["conf", "capex", "+", 0.25], ["circ", "capex", "+", 0], ["rev", "D", "+", 0.1],
    ["e", "D", "−", 0], ["D", "P", "+", 0], ["K", "P", "−", 0], ["P", "A", "−", -0.25], ["capex", "K", "+", -0.2]
  ];
  const gLinks = svg("g", {}, sfd), gNodes = svg("g", {}, sfd), gLoops = svg("g", {}, sfd);
  E.forEach(([a, b, pol, bend]) => {
    const A = center(N[a]), B = center(N[b]);
    const mx = (A[0] + B[0]) / 2 - (B[1] - A[1]) * bend, my = (A[1] + B[1]) / 2 + (B[0] - A[0]) * bend;
    const p0 = edgePt(N[a], [mx, my]), p1 = edgePt(N[b], [mx, my]);
    svg("path", { class: "link", d: `M${p0[0]},${p0[1]} Q${mx},${my} ${p1[0]},${p1[1]}`, "marker-end": "url(#arr)" }, gLinks);
    const px = 0.25 * p0[0] + 0.5 * mx + 0.25 * p1[0], py = 0.25 * p0[1] + 0.5 * my + 0.25 * p1[1];
    const lab = svg("text", { class: "pol", x: px + 6, y: py - 4, fill: pol === "+" ? "var(--pos)" : "var(--neg)" }, gLinks); lab.textContent = pol;
  });
  // inflow pipes for stocks, drawn from a source cloud
  const pipes = {};
  ["A", "conf", "capex", "cap", "K"].forEach(k => {
    const n = N[k];
    const left = k === "conf" || k === "K";
    const x0 = left ? n.x + n.w + 34 : n.x - 30, x1 = left ? n.x + n.w : n.x;
    const y = n.y + n.h / 2;
    let d;
    if (k === "capex") d = `M${n.x + n.w / 2},${n.y - 34} L${n.x + n.w / 2},${n.y}`;
    else if (k === "A" || k === "cap") d = `M${n.x + n.w / 2},${k === "A" ? n.y - 30 : n.y + n.h + 30} L${n.x + n.w / 2},${k === "A" ? n.y : n.y + n.h}`;
    else d = `M${n.x + n.w / 2},${k === "conf" ? n.y - 30 : n.y + n.h + 30} L${n.x + n.w / 2},${k === "conf" ? n.y : n.y + n.h}`;
    svg("path", { class: "pipe", d, "stroke-width": 9 }, gNodes);
    const dash = svg("path", { class: "flowdash", d, "stroke-width": 3 }, gNodes);
    const m = d.match(/M([\d.]+),([\d.]+)/);
    svg("circle", { cx: +m[1], cy: +m[2], r: 7, fill: "#fff", stroke: "var(--wine)", "stroke-width": 1.5 }, gNodes);
    pipes[k] = { dash, off: 0, rate: 0 };
  });
  const nodeEls = {};
  Object.keys(N).forEach(k => {
    const n = N[k];
    if (n.t === "stock") {
      const g = svg("g", { class: "stock" }, gNodes);
      svg("rect", { x: n.x, y: n.y, width: n.w, height: n.h, rx: 6 }, g);
      const fill = svg("rect", { class: "fill", x: n.x + 2, y: n.y + n.h - 2, width: n.w - 4, height: 0, rx: 4, fill: "rgba(98,13,60,0.14)" }, g);
      const nm = svg("text", { class: "nm", x: n.x + 10, y: n.y + 24 }, g); nm.textContent = n.nm;
      const nv = svg("text", { class: "nv", x: n.x + 10, y: n.y + 46 }, g);
      nodeEls[k] = { fill, nv };
    } else {
      const g = svg("g", { class: "aux" }, gNodes);
      const r = n.small ? 26 : 34;
      svg("circle", { cx: n.x, cy: n.y, r }, g);
      const nm = svg("text", { class: "nm", x: n.x, y: n.y + r + 15, "text-anchor": "middle" }, g); nm.textContent = n.nm;
      const nv = svg("text", { class: "nv", x: n.x, y: n.y + 4, "text-anchor": "middle" }, g);
      nodeEls[k] = { nv };
    }
  });
  // loop labels
  function loopLabel(x, y, id, txt, col) {
    svg("circle", { class: "loopc", cx: x, cy: y, r: 15, stroke: col }, gLoops);
    svg("path", { d: `M${x + 11},${y - 11} l5,-1 l-1,5`, fill: "none", stroke: col, "stroke-width": 1.4 }, gLoops);
    const t = svg("text", { class: "loop", x, y: y + 4, "text-anchor": "middle", fill: col }, gLoops); t.textContent = id;
    const u = svg("text", { x: x, y: y + 30, "text-anchor": "middle", "font-size": 11, fill: col }, gLoops); u.textContent = txt;
  }
  loopLabel(600, 280, "R1", "boom", "var(--wine)");
  loopLabel(430, 320, "R2", "adoption", "var(--teal)");
  loopLabel(700, 230, "B1", "revenue gap", "var(--slate)");
  loopLabel(140, 300, "B2", "efficiency", "var(--gold-dark)");

  function paintSFD(s, prev) {
    Object.keys(N).forEach(k => {
      const n = N[k], el = nodeEls[k];
      el.nv.textContent = n.f(s);
      if (el.fill) { const lv = Math.max(0, Math.min(1, n.lv(s))); const hh = (n.h - 4) * lv; el.fill.setAttribute("y", n.y + n.h - 2 - hh); el.fill.setAttribute("height", hh); }
    });
    if (prev) {
      const rate = (a, b) => (b - a) / Math.max(1e-6, Math.abs(a));
      pipes.A.rate = rate(prev.A, s.A); pipes.cap.rate = rate(prev.cap, s.cap); pipes.conf.rate = rate(prev.conf, s.conf);
      pipes.K.rate = rate(prev.K, s.K); pipes.capex.rate = rate(prev.capex, s.capex);
    }
  }
  (function flowLoop() {
    Object.values(pipes).forEach(p => {
      p.off -= p.rate * 160;
      p.dash.setAttribute("stroke-dashoffset", p.off);
      p.dash.setAttribute("stroke", p.rate < -0.002 ? "#f3b4b4" : "#fff");
    });
    if (!RM) requestAnimationFrame(flowLoop);
  })();

  /* ---------------- small multiples ---------------- */
  const SM = [
    { id: "rc", t: "Revenue and capital spending", v: s => usd(s.rev * 1000) + " / " + usd(s.capex * 1000) },
    { id: "cf", t: "Investor confidence", v: s => num(s.conf, 2) },
    { id: "ad", t: "Adoption, share of potential users", v: s => pct(s.A) },
    { id: "kd", t: "Capacity and demand (2026 = 1)", v: s => num(s.K, 1) + " / " + num(s.D || 1, 1) },
    { id: "pr", t: "GPU-hour price in India, H100-class", v: s => "₹" + num(H100_NOW * fx.INR * s.P) },
    { id: "ow", t: "Indian owner: cash repaid on a 2026 GPU", v: s => pct(ownerCash(s.hist) / OWN.K) }
  ];
  const smHost = $("#sim-smalls");
  SM.forEach(m => { const d = h("div", { class: "sm" }); d.innerHTML = `<div class="t">${m.t}<span id="smv-${m.id}"></span></div><svg id="sm-${m.id}"></svg>`; smHost.appendChild(d); });

  function ownerCash(hist) { // cumulative cash for an Indian-owned GPU bought at Q4 2026
    let c = 0; hist.forEach(x => { const rent = OWN.P0 * x.P; c += Math.max(0, (rent - OWN.o) * 8760 * 0.25 * Math.min(0.95, x.util || 0.7)); }); return c;
  }

  function drawSmalls(s) {
    const H = [{ t: S0.t0, A: S0.A0, conf: 1, cap: 1, K: 1, D: 1, P: 1, rev: S0.rev0, capex: S0.capex0, req: 0.27, util: 0.72 }].concat(s.hist);
    const X = [S0.t0, S0.t0 + S0.steps * S0.dt];
    const xt = [2027, 2029, 2031];
    SM.forEach(m => $("#smv-" + m.id).textContent = m.v(s.hist.length ? s : Object.assign({}, H[0], { hist: [] })));
    const mkF = (id, y, yfmt) => frame($("#sm-" + id), { W: 300, H: 150, x: X, y, m: { l: 44, r: 8, t: 10, b: 22 }, xticks: xt, yfmt, ny: 3 });
    let f = mkF("rc", [0, Math.max(1000, ...H.map(d => Math.max(d.rev, d.capex))) * 1.1], v => "$" + (v >= 1000 ? v / 1000 + "tn" : v + "bn"));
    line(f, H.map(d => [d.t, d.capex]), { stroke: "var(--wine)", "stroke-width": 2 }); line(f, H.map(d => [d.t, d.rev]), { stroke: "var(--teal)", "stroke-width": 2 });
    f = mkF("cf", [0, 1.4]);
    svg("line", { x1: f.x(X[0]), x2: f.x(X[1]), y1: f.y(0.6), y2: f.y(0.6), stroke: "var(--neg)", "stroke-dasharray": "3 3" }, f.g);
    line(f, H.map(d => [d.t, d.conf]), { stroke: "var(--wine)", "stroke-width": 2 });
    f = mkF("ad", [0, 1], v => Math.round(v * 100) + "%");
    line(f, H.map(d => [d.t, d.A]), { stroke: "var(--teal)", "stroke-width": 2 });
    f = mkF("kd", [0, Math.max(2, ...H.map(d => Math.max(d.K, d.D || 1))) * 1.1]);
    line(f, H.map(d => [d.t, d.K]), { stroke: "var(--slate)", "stroke-width": 2 }); line(f, H.map(d => [d.t, d.D || 1]), { stroke: "var(--gold)", "stroke-width": 2 });
    f = mkF("pr", [0, H100_NOW * fx.INR * Math.max(1.2, ...H.map(d => d.P)) * 1.05], v => "₹" + v);
    line(f, H.map(d => [d.t, H100_NOW * fx.INR * d.P]), { stroke: "var(--wine)", "stroke-width": 2 });
    f = mkF("ow", [0, Math.max(1.2, ownerCash(s.hist) / OWN.K * 1.1)], v => Math.round(v * 100) + "%");
    svg("line", { x1: f.x(X[0]), x2: f.x(X[1]), y1: f.y(1), y2: f.y(1), stroke: "var(--neg)", "stroke-dasharray": "3 3" }, f.g);
    const cum = []; let c = 0; H.forEach((d, i) => { if (i) c += Math.max(0, (OWN.P0 * d.P - OWN.o) * 8760 * 0.25 * Math.min(0.95, d.util || 0.7)); cum.push([d.t, c / OWN.K]); });
    line(f, cum, { stroke: "var(--gold-dark)", "stroke-width": 2 });
  }

  /* ---------------- quadrant ---------------- */
  const qd = $("#sim-quad");
  const QX = v => 40 + Math.max(0, Math.min(1, v / 0.7)) * 340, QY = v => 260 - Math.max(0, Math.min(1, v / 1.6)) * 240;
  function drawQuad(s) {
    qd.innerHTML = "";
    const x25 = QX(0.25), y85 = QY(0.85);
    const quads = [
      [x25, 20, 380 - x25, y85 - 20, "I · Continued acceleration", "rgba(47,107,107,.10)"],
      [x25, y85, 380 - x25, 260 - y85, "II · Capability without revenue", "rgba(184,116,10,.10)"],
      [40, 20, x25 - 40, y85 - 20, "III · Leaner, stable", "rgba(74,90,122,.10)"],
      [40, y85, x25 - 40, 260 - y85, "IV · Correction", "rgba(98,13,60,.10)"]
    ];
    quads.forEach(([x, y, w, hh, l, c]) => { svg("rect", { x, y, width: w, height: hh, fill: c }, qd); const t = svg("text", { x: x + 6, y: y + 15, "font-size": 11.5, "font-weight": 600, fill: "rgba(23,20,19,.7)" }, qd); t.textContent = l; });
    const xl = svg("text", { x: 210, y: 290, "text-anchor": "middle", "font-size": 12, fill: "rgba(23,20,19,.6)" }, qd); xl.textContent = "Capability growth per year →";
    const yl = svg("text", { x: 14, y: 140, "text-anchor": "middle", "font-size": 12, fill: "rgba(23,20,19,.6)", transform: "rotate(-90 14 140)" }, qd); yl.textContent = "Revenue cover ÷ investors' hurdle →";
    const pts = s.hist.map(d => { const yrs = d.t - S0.t0; return [QX(Math.pow(d.cap, 1 / yrs) - 1), QY((d.rev / d.capex) / d.req)]; });
    if (pts.length > 1) svg("path", { d: pts.map((p, i) => (i ? "L" : "M") + p[0] + "," + p[1]).join(""), fill: "none", stroke: "var(--ink-40)", "stroke-width": 1.5, "stroke-dasharray": "3 3" }, qd);
    pts.forEach((p, i) => svg("circle", { cx: p[0], cy: p[1], r: i === pts.length - 1 ? 7 : 2.5, fill: i === pts.length - 1 ? "var(--gold)" : "var(--ink-40)", stroke: i === pts.length - 1 ? "var(--ink)" : "none", "stroke-width": 1.5 }, qd));
  }

  /* ---------------- narrative ---------------- */
  const QN = { I: "Quadrant I: capability advances and revenue arrives", II: "Quadrant II: capability advances but revenue disappoints", III: "Quadrant III: capability plateaus but revenue is adequate", IV: "Quadrant IV: capability plateaus and revenue disappoints" };
  function narrative(s, done) {
    const el = $("#sim-path");
    if (!s.hist.length) { el.innerHTML = `<div class="h">What this pathway implies</div>Press <b>Run</b> to play the cycle forward, or <b>Step</b> to move one quarter at a time. The text here will describe the pathway and what it means for Indian users, owners and lenders as it unfolds.`; return; }
    const c = M.simClassify(s, ctl.state);
    const at = y => s.hist.find(d => Math.abs(d.t - y) < 0.01) || s;
    const p30 = at(2030.75);
    const priceNow = H100_NOW * fx.INR, priceEnd = priceNow * s.P;
    const own = ownerCash(s.hist) / OWN.K;
    const yr = s.t - 0.75;
    let t = `<div class="h">${done ? "Where this pathway ends, " + label(s.t) : "Pathway so far, " + label(s.t)}</div>`;
    t += `<b>${QN[c.q]}.</b> `;
    if (c.crashed) t += `Investor confidence fell to ${num(s.minConf, 2)} around ${Math.floor(s.minConfT)}, and capital spending dropped from a peak of ${usd(s.peakCapex * 1000)} a year: <b>a correction</b>. `;
    else if (c.strained) t += `Confidence is weakening (${num(s.conf, 2)}) because revenue covers less of capital spending than investors require. A correction has not happened yet. `;
    else t += `Confidence holds at ${num(s.conf, 2)}; no correction in this period. `;
    if (s.t >= 2030.75) t += `In 2030, AI revenue is about ${usd(p30.rev * 1000)} against capital spending of ${usd(p30.capex * 1000)}. `;
    t += `<br><br><b>For India.</b> An H100-class GPU-hour costs about <b>₹${num(priceEnd)}</b> at market rates, against ₹${num(priceNow)} in late 2026 (${priceEnd < priceNow ? "down " + pct(1 - priceEnd / priceNow) : "up " + pct(priceEnd / priceNow - 1)}). `;
    t += `A GPU bought by an Indian cloud in 2026 has repaid <b>${pct(own)}</b> of its price${own < 1 ? ", so its owner and lender are carrying a loss" : ""}. `;
    if (done) {
      t += `<br><br><b>What follows.</b> `;
      if (c.crashed) t += `Index-linked contracts for GPU-hours capture the fall in prices (Q3). Debt secured on GPUs comes under strain. Adapted open-weight models become cheaper to run, which brings forward the volume at which Indian-language services should self-host (Q2). Models trained at 2026 prices lose value fastest (Q1).`;
      else if (c.q === "I") t += `Compute stays in demand and prices fall slowly. Reserved capacity on medium-term contracts protects Indian buyers; owners can repay. The open-weight lag still limits any Indian model's premium window, so adaptation remains the better commercial route (Q1, Q2).`;
      else if (c.q === "II") t += `Capable models outrun the revenue to pay for them, so capable open-weight models are cheap and plentiful. This favours Indian adopters who adapt and deploy over those who build base models. Owners of GPUs face falling utilisation.`;
      else if (c.q === "III") t += `A smaller set of labs earns steady revenue. Prices fall at a moderate rate. The script premium persists unless Indian deployers adapt models or procurement demands better tokenizers (Q2).`;
      else t += `Spending is not yet cut but revenue does not justify it. The longer this continues, the larger the eventual correction. Indian buyers should avoid long fixed-price commitments; lenders should test GPU-secured loans against Scenario IV in Q3.`;
    }
    el.innerHTML = t;
  }

  /* ---------------- run loop ---------------- */
  let st = M.simInit(), timer = null, speed = 450;
  const clock = $("#sim-clock");
  function label(t) { const q = Math.round((t - Math.floor(t)) * 4) + 1; return "Q" + q + " " + Math.floor(t); }
  function paint(prev, done) { clock.textContent = label(st.t); paintSFD(Object.assign({ D: 1 }, st), prev); drawSmalls(st); drawQuad(st); narrative(st, done); }
  function step() {
    if (st.hist.length >= S0.steps) { stop(); return false; }
    const prev = st; st = M.simStep(st, ctl.state); paint(prev, st.hist.length >= S0.steps); return true;
  }
  function stop() { clearInterval(timer); timer = null; $("#sim-run").textContent = "▶ Run"; Object.values(pipes).forEach(p => p.rate *= 0.3); }
  function run() {
    if (timer) { stop(); return; }
    if (st.hist.length >= S0.steps) reset();
    $("#sim-run").textContent = "❚❚ Pause";
    timer = setInterval(() => { if (!step()) stop(); }, RM ? 30 : speed);
  }
  function reset() { stop(); st = M.simInit(); Object.values(pipes).forEach(p => p.rate = 0); paint(null, false); }
  $("#sim-run").addEventListener("click", run);
  $("#sim-step").addEventListener("click", () => { stop(); step(); });
  $("#sim-reset").addEventListener("click", reset);
  const sp = $("#sim-speed");
  [["1×", 700], ["2×", 450], ["4×", 200]].forEach(([l, ms], i) => {
    const b = h("button", { type: "button" }, l); if (i === 1) b.classList.add("on");
    b.addEventListener("click", () => { speed = ms; $$("button", sp).forEach(x => x.classList.remove("on")); b.classList.add("on"); if (timer) { clearInterval(timer); timer = setInterval(() => { if (!step()) stop(); }, speed); } });
    sp.appendChild(b);
  });
  document.addEventListener("tab", e => { if (e.detail !== "pathways") stop(); });
  T.onTab("pathways", () => { if (!st.hist.length) paint(null, false); });
  paint(null, false);
})();

/* Question 1: shelf life of a training run. */
(function () {
  const { $, svg, h, usd, inr, num, pct, fx, frame, line, area, text, RM } = T;
  const D = DEF.Q1D;
  const ANTH_M = 81000 / 12;   // Anthropic run rate, $m per month
  const OAI_M = 40000 / 12;    // OpenAI run rate, $m per month
  const INDIAAI = 10372;       // IndiaAI Mission outlay, ₹ crore

  const ctl = T.controls($("#q1-ctl"), [
    { key: "C", label: "Training cost of the final run", min: 2, max: 3000, value: D.C, log: true, fmt: v => usd(v) + " · " + inr(v * 1e6 * fx.INR), help: "Grok 4, the largest run Epoch has documented, cost about $490m. DeepSeek-V3's final run cost $5.6m in compute." },
    { key: "k", label: "Yearly fall in price at fixed capability", min: 2, max: 40, step: 0.5, value: D.k, fmt: v => num(v, 1) + "× a year", help: "Epoch: roughly 5–10× a year overall; 9× to 900× depending on the task." },
    { key: "L", label: "Open-weight lag behind the frontier", min: 0, max: 18, step: 1, value: D.L, fmt: v => v + " months", help: "Epoch: 4 months on average in 2026; 6 months under a stricter definition." },
    { key: "b", label: "Months behind the frontier at launch", min: 0, max: 12, step: 1, value: D.b, fmt: v => v + " months", help: "0 for a frontier lab. A model that matches what open weights already offer has b ≥ L." },
    { key: "T", label: "Months until the model is replaced", min: 3, max: 24, step: 1, value: D.T, fmt: v => v + " months" },
    { key: "m", label: "Gross margin while ahead", min: 0.2, max: 0.9, step: 0.05, value: D.m, fmt: v => pct(v) },
    { key: "mc", label: "Gross margin after open weights catch up", min: 0, max: 0.4, step: 0.01, value: D.mc, fmt: v => pct(v) },
    { key: "g", label: "Cost growth of the next run", min: 1, max: 6, step: 0.1, value: D.g, fmt: v => num(v, 1) + "×", help: "Epoch: 3.5× a year. A plateau in returns raises this relative to the capability gained." }
  ], render);

  const pre = T.presets($("#q1-presets"), [
    { label: "Frontier run, $490m", v: { C: 490, b: 0, T: 9, L: 4, k: 10 } },
    { label: "Indian run at the frontier, ₹440 cr", v: { C: 50, b: 0, T: 9, L: 4, k: 10 } },
    { label: "Indian run, 6 months behind", v: { C: 50, b: 6, T: 9, L: 4, k: 10 } },
    { label: "DeepSeek-V3 scale, $5.6m", v: { C: 5.6, b: 1, T: 9, L: 4, k: 10 } },
    { label: "Slow price fall (5×)", v: { k: 5 } }
  ], p => ctl.set(p.v));

  const ro = $("#q1-ro");
  const chartEl = $("#q1-chart");
  const pathEl = $("#q1-path");
  let anim = null;

  function readouts(r, s) {
    const items = [
      ["Price half-life", num(r.half, 1) + " months", "hi"],
      ["Launch-month revenue needed", usd(r.R0)],
      ["Same, annualised", usd(r.annual)],
      ["Share of Anthropic's monthly revenue", isFinite(r.R0) ? pct(r.R0 / ANTH_M, 1) : "–", "gold"],
      ["Profit earned while ahead of open weights", pct(r.shareW)],
      ["Next year's run needs, at launch", usd(r.next)]
    ];
    ro.innerHTML = items.map(([k, v, c]) => `<div class="ro ${c || ""}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join("");
  }

  function draw(r, s) {
    const Tmax = Math.max(24, s.T + 2);
    const f = frame(chartEl, { W: 760, H: 330, x: [0, Tmax], y: [0, 1.08], m: { l: 54, r: 120, t: 26, b: 42 }, xlabel: "Months after launch", ylabel: "Revenue per month (share of launch month)", yfmt: v => Math.round(v * 100) + "%", yticks: [0, 0.25, 0.5, 0.75, 1] });
    const W = r.W, Tm = s.T;
    const ptsA = [], ptsB = [], ptsAll = [];
    for (let t = 0; t <= Tmax + 1e-9; t += 0.1) {
      const v = Math.exp(-r.d * t); ptsAll.push([t, v]);
      if (t <= W + 1e-9) ptsA.push([t, v]);
      if (t >= W - 1e-9 && t <= Tm + 1e-9) ptsB.push([t, v]);
    }
    if (ptsA.length > 1) area(f, ptsA, 0, { fill: "rgba(98,13,60,0.22)" });
    if (ptsB.length > 1) area(f, ptsB, 0, { fill: "rgba(241,162,34,0.28)" });
    const L = line(f, ptsAll, { stroke: "var(--wine)" });
    T.drawIn(L, 700);
    // markers
    const mark = (t, lab, col, row) => {
      if (t < 0 || t > Tmax) return;
      const yy = f.y(0.98 - row * 0.1);
      svg("line", { x1: f.x(t), x2: f.x(t), y1: f.y(0), y2: f.y(1.05), stroke: col, "stroke-dasharray": "4 4", "stroke-width": 1.5 }, f.g);
      const tx = text(f, f.x(t) + 6, yy, lab, { "font-size": 12.5, fill: col, "font-weight": 600 });
      const bb = tx.getBBox ? tx.getBBox() : null;
      if (bb && bb.width) { const bg = svg("rect", { x: bb.x - 3, y: bb.y - 1, width: bb.width + 6, height: bb.height + 2, fill: "rgba(255,255,255,.88)", rx: 3 }, f.g); f.g.insertBefore(bg, tx); }
    };
    mark(r.half, "price halves · " + num(r.half, 1) + " mo", "var(--ink-80)", 0);
    if (W > 0) mark(W, "open weights match · " + num(W, 0) + " mo", "var(--wine)", 1); else text(f, f.x(0.3), f.y(0.62), "No premium window: open weights already match this model", { "font-size": 13, fill: "var(--wine)", "font-weight": 600 });
    mark(Tm, "replaced · " + Tm + " mo", "var(--gold-dark)", 2);
    // recovery bar on the right
    const bx = f.W - 120 + 34, bw = 34, by0 = f.y(0), by1 = f.y(1.0);
    svg("rect", { x: bx, y: by1, width: bw, height: by0 - by1, fill: "#fff", stroke: "var(--ink)", "stroke-width": 1.2, rx: 3 }, f.g);
    const fill = svg("rect", { x: bx + 2, y: by0, width: bw - 4, height: 0, fill: "var(--teal)", rx: 2 }, f.g);
    text(f, bx + bw / 2, by1 - 8, "Training", { "text-anchor": "middle", "font-size": 12, "font-weight": 600, fill: "var(--ink)" });
    text(f, bx + bw / 2, by0 + 16, usd(s.C), { "text-anchor": "middle", "font-size": 12, fill: "var(--ink-80)" });
    const pctT = text(f, bx + bw / 2, by0 - 6, "0%", { "text-anchor": "middle", "font-size": 12, fill: "#fff", "font-weight": 600 });
    const cursor = svg("line", { x1: f.x(0), x2: f.x(0), y1: f.y(0), y2: f.y(1.05), stroke: "var(--teal)", "stroke-width": 2 }, f.g);
    const dot = svg("circle", { r: 6, fill: "var(--teal)", stroke: "#fff", "stroke-width": 2, cx: f.x(0), cy: f.y(1) }, f.g);
    // cumulative gross profit share of C at time t
    const bracket = r.A + r.B;
    function cum(t) {
      if (!(bracket > 0)) return 0;
      const tt = Math.min(t, Tm);
      const a = s.m * (1 - Math.exp(-r.d * Math.min(tt, W))) / r.d;
      const b = tt > W ? s.mc * (Math.exp(-r.d * W) - Math.exp(-r.d * tt)) / r.d : 0;
      return (a + b) / bracket;
    }
    function setT(t) {
      const c = cum(t);
      const hgt = (by0 - by1) * Math.min(1, c);
      fill.setAttribute("y", by0 - hgt); fill.setAttribute("height", Math.max(0, hgt));
      pctT.textContent = Math.round(c * 100) + "%"; pctT.setAttribute("y", Math.min(by0 - 6, by0 - hgt + 16));
      pctT.setAttribute("fill", hgt > 24 ? "#fff" : "var(--ink)");
      const x = f.x(Math.min(t, Tmax)); cursor.setAttribute("x1", x); cursor.setAttribute("x2", x);
      dot.setAttribute("cx", x); dot.setAttribute("cy", f.y(Math.exp(-r.d * Math.min(t, Tmax))));
    }
    if (anim) cancelAnimationFrame(anim);
    if (RM) { setT(Tm); return; }
    const t0 = performance.now(), dur = 2600;
    const step = now => { const p = Math.min(1, (now - t0) / dur); setT(p * Tm); if (p < 1) anim = requestAnimationFrame(step); };
    anim = requestAnimationFrame(step);
  }

  function pathway(r, s) {
    const anthYears = isFinite(r.R0) ? r.R0 / ANTH_M : Infinity;
    let t = `<div class="h">What this setting implies</div>`;
    t += `The price this capability can command halves every <b>${num(r.half, 1)} months</b>. `;
    if (r.W <= 0) {
      t += `Because the model launches ${s.b} months behind the frontier and open weights arrive within ${s.L}, it is <b>never ahead of free alternatives</b>. It earns only the commodity margin of ${pct(s.mc)}. To repay ${usd(s.C)} (${inr(s.C * 1e6 * fx.INR)}) it needs launch-month revenue of <b>${usd(r.R0)}</b>, or <b>${inr(r.annual * 1e6 * fx.INR)}</b> a year annualised`;
      t += isFinite(r.annual) ? `, which is ${num(r.annual * 1e6 * fx.INR / 1e7 / INDIAAI, 1)} times the IndiaAI Mission's total outlay of ₹10,372 crore. ` : ". ";
      t += `A run like this needs a reason other than selling general capability: a language, domain or security need that open-weight models do not meet.`;
    } else {
      t += `The model has a <b>${num(r.W, 0)}-month premium window</b>, in which it earns ${pct(r.shareW)} of its lifetime gross profit. To repay ${usd(s.C)} it needs <b>${usd(r.R0)}</b> in its first month (${usd(r.annual)} annualised). `;
      if (anthYears < 0.25) t += `That is ${pct(anthYears, 1)} of Anthropic's monthly revenue at its October 2026 run rate, and ${pct(r.R0 / OAI_M, 1)} of OpenAI's reported run rate: within reach for a leading lab. `;
      else if (anthYears < 1) t += `That is ${pct(anthYears, 0)} of Anthropic's monthly revenue: only the largest labs can carry it. `;
      else t += `That is more than Anthropic's entire monthly revenue. No lab could repay this run within the model's life on these settings. `;
      t += `The next run costs about ${num(s.g, 1)} times as much, so revenue has to grow ${num(s.g, 1)}-fold a year for each generation to repay its own run.`;
    }
    pathEl.innerHTML = t;
  }

  function render(s, key) {
    if (key) pre.clear();
    const r = M.q1(s);
    readouts(r, s); draw(r, s); pathway(r, s); ring(r, s);
  }

  /* ---------------- the ring of generations ---------------- */
  const ringEl = $("#q1-ring");
  let ringSpin = null;
  function ring(r, s) {
    ringEl.innerHTML = "";
    const cx = 210, cy = 210, R = 150, life = 72;
    const toA = m => (m / life) * Math.PI * 2 - Math.PI / 2;
    const arc = (m0, m1, rad, w, col, op) => {
      const a0 = toA(m0), a1 = toA(Math.min(m1, life));
      const large = (a1 - a0) > Math.PI ? 1 : 0;
      const p = `M${cx + rad * Math.cos(a0)},${cy + rad * Math.sin(a0)} A${rad},${rad} 0 ${large} 1 ${cx + rad * Math.cos(a1)},${cy + rad * Math.sin(a1)}`;
      return svg("path", { d: p, stroke: col, "stroke-width": w, fill: "none", opacity: op }, ringEl);
    };
    svg("circle", { cx, cy, r: R, fill: "none", stroke: "var(--ink-08)", "stroke-width": 30 }, ringEl);
    const gens = Math.ceil(life / s.T);
    const cols = ["#620d3c", "#2f6b6b"];
    for (let i = 0; i < gens; i++) {
      const m0 = i * s.T, m1 = Math.min(life, (i + 1) * s.T);
      arc(m0 + 0.25, m1 - 0.25, R, 30, cols[i % 2], 0.35);
      arc(m0 + 0.25, Math.min(m1 - 0.25, m0 + r.half), R, 30, cols[i % 2], 1);
    }
    for (let m = 0; m < life; m += 12) {
      const a = toA(m);
      svg("line", { x1: cx + (R + 20) * Math.cos(a), y1: cy + (R + 20) * Math.sin(a), x2: cx + (R + 30) * Math.cos(a), y2: cy + (R + 30) * Math.sin(a), stroke: "var(--ink-40)" }, ringEl);
      const t = svg("text", { x: cx + (R + 44) * Math.cos(a), y: cy + (R + 44) * Math.sin(a) + 4, "text-anchor": "middle", "font-size": 12, fill: "var(--ink-60)" }, ringEl); t.textContent = "Year " + (m / 12 + 1);
    }
    const t1 = svg("text", { x: cx, y: cy - 14, "text-anchor": "middle", "font-size": 44, "font-family": "Roboto Mono", fill: "var(--wine)" }, ringEl); t1.textContent = num(life / s.T, 1);
    const t2 = svg("text", { x: cx, y: cy + 14, "text-anchor": "middle", "font-size": 14, fill: "var(--ink-80)" }, ringEl); t2.textContent = "model generations in one";
    const t3 = svg("text", { x: cx, y: cy + 32, "text-anchor": "middle", "font-size": 14, fill: "var(--ink-80)" }, ringEl); t3.textContent = "six-year server book life";
    const t4 = svg("text", { x: cx, y: cy + 60, "text-anchor": "middle", "font-size": 12.5, fill: "var(--ink-60)" }, ringEl); t4.textContent = "dark arc: until price halves (" + num(r.half, 1) + " mo)";
    const hand = svg("g", {}, ringEl);
    svg("line", { x1: cx, y1: cy - R + 22, x2: cx, y2: cy - R - 20, stroke: "var(--gold)", "stroke-width": 4, "stroke-linecap": "round" }, hand);
    svg("circle", { cx, cy: cy - R - 22, r: 5, fill: "var(--gold)" }, hand);
    if (ringSpin) cancelAnimationFrame(ringSpin);
    if (RM) return;
    let a = 0, last = performance.now();
    const spin = now => { a = (a + (now - last) * 0.012) % 360; last = now; hand.setAttribute("transform", `rotate(${a} ${cx} ${cy})`); ringSpin = requestAnimationFrame(spin); };
    ringSpin = requestAnimationFrame(spin);
  }

  $("#q1-play").addEventListener("click", () => render(ctl.state));
  T.onTab("shelf", () => render(ctl.state));
  render(ctl.state);
})();

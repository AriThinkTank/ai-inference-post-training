/* Question 3: who holds the GPU when the price moves. */
(function () {
  const { $, $$, svg, h, inr, num, pct, fx, frame, line, area, text, RM } = T;
  const D = DEF.Q3D, SCN = DEF.SCN;
  const NAMES = {
    I: "I · Capability advances, revenue arrives",
    II: "II · Capability advances, revenue disappoints",
    III: "III · Capability plateaus, revenue adequate",
    IV: "IV · Capability plateaus, revenue disappoints"
  };
  const COL = { I: "#2f6b6b", II: "#b8740a", III: "#4a5a7a", IV: "#620d3c" };
  const HIST = [[2023.5, 8.0], [2024.2, 7.0], [2025.8, 1.7], [2026.2, 2.35], [2026.85, 3.0]];
  let scen = "III";

  const seg = $("#q3-seg");
  ["I", "II", "III", "IV"].forEach(k => {
    const b = h("button", { type: "button", title: NAMES[k] }, "Scenario " + k);
    if (k === scen) b.classList.add("on");
    b.addEventListener("click", () => { scen = k; mark(); ctl.set(SCN[k]); });
    seg.appendChild(b);
  });
  function mark() { $$("button", seg).forEach(b => b.classList.toggle("on", b.textContent.endsWith(" " + scen))); }

  const ctl = T.controls($("#q3-ctl"), [
    { key: "P0", label: "First-year rent, $ per GPU-hour", min: 1, max: 10, step: 0.05, value: D.P0, fmt: v => "$" + num(v, 2) + " · ₹" + num(v * fx.INR), help: "Assumed for a Blackwell-class GPU. The H100 index was about $3 in November 2026." },
    { key: "d", label: "Yearly fall in rent", min: -0.2, max: 0.6, step: 0.01, value: SCN.III.d, fmt: v => pct(v), help: "Negative values mean rents rise, as H100 rents did in 2026." },
    { key: "s", label: "One-time fall in year 2 (the correction)", min: 0, max: 0.7, step: 0.01, value: SCN.III.s, fmt: v => pct(v) },
    { key: "u", label: "Utilisation", min: 0.2, max: 0.95, step: 0.01, value: SCN.III.u, fmt: v => pct(v) },
    { key: "K", label: "Price per GPU, with server and network share", min: 20000, max: 150000, step: 1000, value: D.K, fmt: v => "$" + num(v / 1000) + "k", help: "Yotta's cluster implies about $96k a GPU including buildings." },
    { key: "o", label: "Power and space per used hour", min: 0.1, max: 1.2, step: 0.01, value: D.o, fmt: v => "$" + num(v, 2) },
    { key: "r", label: "Interest and discount rate", min: 0.05, max: 0.16, step: 0.005, value: D.r, fmt: v => pct(v, 1) },
    { key: "N", label: "Economic life", min: 3, max: 7, step: 1, value: D.N, fmt: v => v + " years" },
    { key: "tau", label: "Loan tenor", min: 2, max: 10, step: 1, value: D.tau, fmt: v => v + " years", help: "IIFCL's terms for Yotta are not public." },
    { key: "ltv", label: "Share of the price borrowed", min: 0, max: 0.9, step: 0.05, value: D.ltv, fmt: v => pct(v) },
    { key: "B", label: "Buyer's compute budget over 3 years", min: 50, max: 5000, value: D.B, log: true, fmt: v => "₹" + num(v) + " crore" }
  ], (s, key) => { if (key && ["d", "s", "u"].includes(key)) { scen = null; mark(); } render(s); });

  function P(s, k) { return Object.assign({}, D, s, k ? SCN[k] : {}, { fx: fx.INR }); }

  function render(s) {
    const p = P(s);
    const r = M.q3(p);
    const ro = [
      ["Break-even first-year rent", "$" + num(r.beP0, 2) + "/hr", "hi"],
      ["Owner's net present value", (r.npv >= 0 ? "+" : "") + pct(r.npvPct) + " of price"],
      ["Purchase price repaid", r.pay !== null ? "in " + num(r.pay, 1) + " years" : "not within life"],
      ["Loan under water", r.under !== null ? "from year " + r.under : "never", "gold"],
      ["Buyer: extra GPU-hours, index-linked", (r.buyerGain >= 0 ? "+" : "") + pct(r.buyerGain)],
      ["Market rent in year 3", "₹" + num(M.price(p, 3) * fx.INR) + "/hr"]
    ];
    $("#q3-ro").innerHTML = ro.map(([k, v, c]) => `<div class="ro ${c || ""}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join("");
    priceChart(s, p); loanChart(p, r); cashChart(s, p, r); path(p, r);
  }

  function priceChart(s, p) {
    const el = $("#q3-price");
    let ymax = 9;
    const paths = {};
    const keys = ["I", "II", "III", "IV"];
    keys.forEach(k => { const q = P(s, k); q.P0 = p.P0; paths[k] = pts(q); });
    paths.sel = pts(p);
    function pts(q) { const a = [[2026.85, q.P0]]; for (let y = 1; y <= q.N; y++) { a.push([2026.85 + y - 1, M.price(q, y)]); a.push([2026.85 + y, M.price(q, y)]); } return a; }
    ymax = Math.max(9, ...paths.sel.map(d => d[1]) ) * 1.05;
    const f = frame(el, { W: 420, H: 270, x: [2023, 2026.85 + p.N], y: [0, ymax], m: { l: 40, r: 12, t: 18, b: 34 }, ylabel: "$ per GPU-hour", xticks: [2023, 2025, 2027, 2029, 2031].filter(v => v <= 2026.85 + p.N), yfmt: v => "$" + v });
    svg("rect", { x: f.x(2026.85), y: f.m.t, width: f.x(2026.85 + p.N) - f.x(2026.85), height: f.H - f.m.b - f.m.t, fill: "rgba(23,20,19,0.03)" }, f.g);
    text(f, f.x(2026.85) + 4, f.m.t + 12, "projection", { "font-size": 11, fill: "var(--ink-60)" });
    keys.forEach(k => line(f, paths[k], { stroke: "var(--ink-15)", "stroke-width": 1.5 }));
    const sel = line(f, paths.sel, { stroke: "var(--wine)", "stroke-width": 3 });
    T.drawIn(sel, 800);
    line(f, HIST, { stroke: "var(--ink)", "stroke-width": 2 });
    HIST.forEach(d => svg("circle", { cx: f.x(d[0]), cy: f.y(d[1]), r: 4, fill: "var(--ink)" }, f.g));
    text(f, f.x(2023.5) + 6, f.y(8) - 6, "H100 ~$8", { "font-size": 11.5, fill: "var(--ink-80)" });
    text(f, f.x(2025.8) - 4, f.y(1.7) + 16, "$1.70 trough", { "font-size": 11.5, fill: "var(--ink-80)", "text-anchor": "middle" });
  }

  function loanChart(p, r) {
    const el = $("#q3-loan");
    const tmax = Math.max(p.N, p.tau);
    const ymax = Math.max(p.K, ...r.coll.map(d => d[1])) * 1.05;
    const f = frame(el, { W: 420, H: 270, x: [0, tmax], y: [0, ymax], m: { l: 52, r: 12, t: 18, b: 34 }, ylabel: "$ per GPU", xlabel: "Years after purchase", yfmt: v => "$" + Math.round(v / 1000) + "k" });
    // under-water shading
    for (let t = 0; t < tmax; t++) {
      const b0 = r.bal[t][1], c0 = r.coll[t][1];
      if (b0 > c0 && t >= 0) svg("rect", { x: f.x(t), y: f.m.t, width: f.x(t + 1) - f.x(t), height: f.H - f.m.b - f.m.t, fill: "rgba(163,40,45,0.10)" }, f.g);
    }
    const lb = line(f, r.bal, { stroke: "var(--slate)", "stroke-width": 2.5 });
    const lc = line(f, r.coll, { stroke: "var(--teal)", "stroke-width": 3 });
    T.drawIn(lb, 600); T.drawIn(lc, 800);
    r.coll.forEach(d => svg("circle", { cx: f.x(d[0]), cy: f.y(d[1]), r: 3.5, fill: "var(--teal)" }, f.g));
  }

  function cashChart(s, p, r) {
    const el = $("#q3-cash");
    const keys = ["I", "II", "III", "IV"];
    const series = keys.map(k => { const q = P(s, k); q.P0 = p.P0; const rr = M.q3(q); return { k, pts: [[0, 0]].concat(rr.years.map(y => [y.y, y.cum])) }; });
    const mine = [[0, 0]].concat(r.years.map(y => [y.y, y.cum]));
    const ymax = Math.max(p.K * 1.15, ...series.flatMap(x => x.pts.map(d => d[1])), ...mine.map(d => d[1]));
    const f = frame(el, { W: 640, H: 270, x: [0, p.N + 0.9], y: [0, ymax], m: { l: 56, r: 100, t: 18, b: 36 }, xlabel: "Years after purchase", ylabel: "Cumulative cash per GPU, undiscounted", yfmt: v => "$" + Math.round(v / 1000) + "k", xticks: Array.from({ length: p.N + 1 }, (_, i) => i) });
    svg("line", { x1: f.x(0), x2: f.x(p.N + 0.9), y1: f.y(p.K), y2: f.y(p.K), stroke: "var(--neg)", "stroke-width": 1.8, "stroke-dasharray": "6 5" }, f.g);
    text(f, f.x(0) + 6, f.y(p.K) - 7, "purchase price $" + num(p.K / 1000) + "k", { "font-size": 12, fill: "var(--neg)", "font-weight": 600 });
    series.forEach(x => {
      const l = line(f, x.pts, { stroke: COL[x.k], "stroke-width": x.k === scen ? 3.5 : 1.6, opacity: x.k === scen ? 1 : 0.55 });
      const last = x.pts[x.pts.length - 1];
      text(f, f.x(last[0]) + 8, f.y(last[1]) + 4, "Scenario " + x.k, { "font-size": 12, fill: COL[x.k], "font-weight": x.k === scen ? 700 : 500 });
      if (x.k === scen) T.drawIn(l, 900);
    });
    if (!scen) { const l = line(f, mine, { stroke: "var(--ink)", "stroke-width": 3.5 }); T.drawIn(l, 900); const last = mine[mine.length - 1]; text(f, f.x(last[0]) + 8, f.y(last[1]) + 4, "Your settings", { "font-size": 12, fill: "var(--ink)", "font-weight": 700 }); }
  }

  function path(p, r) {
    const yr3 = M.price(p, 3);
    let t = `<div class="h">What this setting implies</div>`;
    t += scen ? `<b>${NAMES[scen]}.</b> ` : `<b>Custom price path.</b> `;
    t += `Rent starts at $${num(p.P0, 2)} an hour and is about <b>$${num(yr3, 2)} (₹${num(yr3 * fx.INR)})</b> in year 3. `;
    t += `<b>Owner:</b> ${r.npv >= 0 ? `the GPU repays its price with ${pct(r.npvPct)} to spare in present-value terms.` : `the GPU loses <b>${pct(-r.npvPct)}</b> of its price in present-value terms.`} It needs a first-year rent of <b>$${num(r.beP0, 2)}</b> to break even. `;
    t += `<b>Lender:</b> ${r.under !== null ? `with ${pct(p.ltv)} borrowed over ${p.tau} years, the balance exceeds the GPU's remaining earning value from <b>year ${r.under}</b>. The loan then depends on the borrower's other assets.` : `the collateral covers the loan throughout.`} `;
    t += `<b>Buyer:</b> an index-linked contract buys ${r.buyerGain >= 0 ? "<b>" + pct(r.buyerGain) + " more</b>" : "<b>" + pct(-r.buyerGain) + " fewer</b>"} GPU-hours over three years than a price fixed in 2026: ${num(r.hoursFloat / 1e6, 1)} million against ${num(r.hoursFixed / 1e6, 1)} million for ₹${num(p.B)} crore. `;
    if (r.buyerGain > 0.1 && r.npv < 0) t += `In this pathway, Indian institutions that rent gain and those that own lose. Contract terms decide which side the IndiaAI Mission's budget ends up on.`;
    else if (r.buyerGain < 0) t += `Rents rise in this pathway. Owners gain, and a fixed-price contract protects buyers.`;
    $("#q3-path").innerHTML = t;
  }

  T.onTab("silicon", () => render(ctl.state));
  render(ctl.state);
})();

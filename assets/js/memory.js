/* Question 6: memory chips. The wafer tug-of-war between AI and everything else. */
(function () {
  const { $, $$, svg, h, num, pct, frame, line, text, RM } = T;
  if (!$("#mem-ctl")) return;
  const BURSTS = [{ v: "0", l: "No correction" }, { v: "2027.5", l: "Mid-2027" }, { v: "2028", l: "Early 2028" }, { v: "2029", l: "Early 2029" }];
  const BAN = [{ v: "0", l: "No" }, { v: "1", l: "Yes" }];

  const ctl = T.controls($("#mem-ctl"), [
    { key: "ai", label: "Growth in AI's demand for HBM, per year", min: 0, max: 0.8, step: 0.01, value: 0.45, fmt: v => pct(v), help: "TrendForce expects HBM to go from about 22–23% of DRAM wafers in 2026 to about 30% in 2027." },
    { key: "r", label: "Wafer needed per HBM bit, compared with DDR5", min: 2.5, max: 5, step: 0.1, value: 3, fmt: v => num(v, 1) + "×", help: "Micron: about 3× for HBM3E, and rising with HBM4 and HBM4E. Phased in by 2028." },
    { key: "burst", type: "select", num: true, label: "An AI correction", value: "0", options: BURSTS, help: "AI's HBM demand halves, and demand for ordinary memory dips 10%." },
    { key: "gm", label: "New fab capacity at Samsung, SK hynix and Micron, per year", min: 0, max: 0.2, step: 0.01, value: 0.08, fmt: v => pct(v), help: "Our assumption. Fabs ordered when prices were high come on stream about two years later, on top of this." },
    { key: "gc", label: "Capacity growth at Chinese memory makers, per year", min: 0, max: 0.6, step: 0.01, value: 0.25, fmt: v => pct(v), help: "CXMT went from about 4% to 10% of DRAM revenue in a year (Counterpoint)." },
    { key: "ctrl", label: "How tightly controls limit China's chipmaking tools", min: 0, max: 1, step: 0.05, value: 0.3, fmt: v => pct(v), help: "Tighter controls slow China's capacity growth and keep its chips on older, less dense processes." },
    { key: "d", label: "Growth in demand for ordinary memory, per year", min: 0.05, max: 0.3, step: 0.01, value: 0.15, fmt: v => pct(v), help: "Phones, PCs, cars and ordinary servers. Our assumption, near the historical range." },
    { key: "ban", type: "select", num: true, label: "Products sold outside China must avoid Chinese memory", value: "0", options: BAN },
    { key: "q", label: "Share of world demand covered by that rule", min: 0.3, max: 0.9, step: 0.05, value: 0.7, fmt: v => pct(v) }
  ], (s, key) => { if (key) pre.clear(); reset(); });

  const pre = T.presets($("#mem-presets"), [
    { label: "AI keeps buying", v: { ai: 0.45, r: 3, burst: 0, gm: 0.08, gc: 0.25, ctrl: 0.3, d: 0.15, ban: 0 } },
    { label: "AI correction in 2028", v: { ai: 0.45, r: 3, burst: 2028, gm: 0.08, gc: 0.25, ctrl: 0.3, d: 0.15, ban: 0 } },
    { label: "China catches up fast", v: { ai: 0.45, r: 3, burst: 0, gm: 0.08, gc: 0.45, ctrl: 0, d: 0.15, ban: 0 } },
    { label: "Catch-up, and a ban outside China", v: { ai: 0.45, r: 3, burst: 0, gm: 0.08, gc: 0.45, ctrl: 0, d: 0.15, ban: 1, q: 0.7 } },
    { label: "Tool controls bite", v: { ai: 0.45, r: 3, burst: 0, gm: 0.08, gc: 0.25, ctrl: 1, d: 0.15, ban: 0 } },
    { label: "HBM4E needs more wafer", v: { ai: 0.45, r: 4.5, burst: 0, gm: 0.08, gc: 0.25, ctrl: 0.3, d: 0.15, ban: 0 } }
  ], p => ctl.set(p.v));

  const P = s => Object.assign({ k: 2.5 }, s, { ban: !!+s.ban, burst: +s.burst });

  /* ---------------- the wafer ---------------- */
  const wf = $("#mem-wafer");
  wf.setAttribute("viewBox", "0 0 360 360");
  const cx = 180, cy = 180, R = 160, sz = 11;
  svg("circle", { cx, cy, r: R + 6, fill: "#f4f1ee", stroke: "rgba(45,41,38,.2)", "stroke-width": 1.5 }, wf);
  svg("path", { d: `M${cx - 14},${cy + R + 4} L${cx + 14},${cy + R + 4}`, stroke: "#faf8f5", "stroke-width": 6 }, wf); // notch
  const dies = [];
  for (let y = cy - R; y < cy + R; y += sz) for (let x = cx - R; x < cx + R; x += sz) {
    const mx = x + sz / 2 - cx, my = y + sz / 2 - cy;
    if (Math.hypot(mx, my) > R - 6) continue;
    dies.push({ a: (Math.atan2(mx, -my) + Math.PI * 2) % (Math.PI * 2), el: svg("rect", { x: x + 1, y: y + 1, width: sz - 2, height: sz - 2, rx: 1.5, fill: "#e8e2dc" }, wf) });
  }
  dies.sort((p, q) => p.a - q.a);
  dies.forEach(d => d.el.style.transition = RM ? "" : "fill .6s ease");
  const lbl = svg("text", { x: cx, y: cy + 5, "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: "#2d2926" }, wf);
  function paintWafer(row) {
    const tot = row.Wm + row.Wc;
    const fH = row.H / tot, fM = (row.Wm - row.H) / tot;
    const n = dies.length, nH = Math.round(n * fH), nM = Math.round(n * fM);
    dies.forEach((d, i) => d.el.setAttribute("fill", i < nH ? "#b2638a" : i < nH + nM ? "#7fb0ac" : "#e08b80"));
    lbl.textContent = "";
    $("#mem-wlegend").innerHTML = `<span class="muted" style="font-size:12px">Share of all DRAM wafers this quarter</span><span><i style="background:#b2638a"></i>HBM for AI · ${pct(fH)}</span><span><i style="background:#7fb0ac"></i>Ordinary DRAM, Samsung, SK hynix, Micron · ${pct(fM)}</span><span><i style="background:#e08b80"></i>Ordinary DRAM, Chinese makers · ${pct(1 - fH - fM)}</span>`;
  }

  /* ---------------- run loop ---------------- */
  let series = [], k = 0, timer = null;
  const clock = $("#mem-clock");
  function label(t) { const y = 2026.75 + t / 4; return "Q" + (Math.round((y % 1) * 4) + 1) + " " + Math.floor(y); }
  function reset() {
    stop();
    series = M.mem(P(ctl.state)); k = 0;
    draw(0);
  }
  function stop() { clearInterval(timer); timer = null; $("#mem-run").textContent = "▶ Run to 2030"; }
  function run() {
    if (timer) { stop(); return; }
    if (k >= series.length - 1) k = 0;
    $("#mem-run").textContent = "❚❚ Pause";
    timer = setInterval(() => { if (k >= series.length - 1) { stop(); return; } k++; draw(k); }, RM ? 40 : 520);
  }
  $("#mem-run").addEventListener("click", run);
  $("#mem-step").addEventListener("click", () => { stop(); if (k < series.length - 1) { k++; draw(k); } });
  $("#mem-reset").addEventListener("click", reset);

  function draw(i) {
    const r = series[i], p = P(ctl.state);
    clock.textContent = label(i);
    paintWafer(r);
    const ro = [
      ["Ordinary DRAM price (Q4 2025 = 100)", num(r.Pt), "hi"],
      ["HBM's share of the big three's wafers", pct(r.h)],
      ["Chinese share of ordinary DRAM", pct(r.cnShare), "gold"],
      ["Memory's share of a budget phone's cost", pct(r.memShare)],
      ["Budget phones sold in India (2025 = 100)", num(r.vol)],
      ["Big three's margin on ordinary DRAM", pct(r.margin)]
    ];
    if (p.ban) ro.splice(1, 0, ["Price of Chinese memory, where allowed", num(r.Pu)]);
    $("#mem-ro").innerHTML = ro.map(([a, b, c]) => `<div class="ro ${c || ""}"><div class="k">${a}</div><div class="v">${b}</div></div>`).join("");
    charts(i, p);
    path(i, p);
  }

  function charts(i, p) {
    const X = [2025.75, 2030.75];
    const hist = M.MEMHIST.map(([t, v]) => [2026.75 + t / 4, v]);
    const upto = series.slice(0, i + 1);
    const ymax = Math.max(450, ...series.map(d => Math.max(d.Pt, d.P)));
    let f = frame($("#mem-price"), { W: 520, H: 260, x: X, y: [0, ymax * 1.05], m: { l: 44, r: 14, t: 18, b: 30 }, xticks: [2026, 2027, 2028, 2029, 2030], ylabel: "Ordinary DRAM contract price, Q4 2025 = 100" });
    line(f, hist, { stroke: "var(--ink)", "stroke-width": 2.4 });
    hist.forEach(d => svg("circle", { cx: f.x(d[0]), cy: f.y(d[1]), r: 3.5, fill: "var(--ink)" }, f.g));
    line(f, series.map(d => [d.yr, d.Pt]), { stroke: "var(--wine)", "stroke-width": 1.4, "stroke-dasharray": "4 4", opacity: 0.5 });
    line(f, upto.map(d => [d.yr, d.Pt]), { stroke: "var(--wine)", "stroke-width": 3 });
    if (p.ban) line(f, upto.map(d => [d.yr, d.Pu]), { stroke: "#e08b80", "stroke-width": 2.4 });
    svg("circle", { cx: f.x(series[i].yr), cy: f.y(series[i].Pt), r: 6, fill: "var(--wine)", stroke: "#fff", "stroke-width": 2 }, f.g);
    text(f, f.x(2025.8), f.y(100) - 8, "history", { "font-size": 11, fill: "var(--ink-60)" });
    if (p.burst) { svg("line", { x1: f.x(p.burst), x2: f.x(p.burst), y1: f.m.t, y2: f.H - f.m.b, stroke: "var(--neg)", "stroke-dasharray": "3 4" }, f.g); text(f, f.x(p.burst) + 4, f.m.t + 12, "AI correction", { "font-size": 11, fill: "var(--neg)" }); }

    f = frame($("#mem-share"), { W: 520, H: 260, x: [2026.75, 2030.75], y: [0, 0.65], m: { l: 44, r: 14, t: 18, b: 30 }, xticks: [2027, 2028, 2029, 2030], yfmt: v => Math.round(v * 100) + "%", ylabel: "Shares" });
    line(f, series.map(d => [d.yr, d.h]), { stroke: "#b2638a", "stroke-width": 1.2, "stroke-dasharray": "4 4", opacity: 0.5 });
    line(f, upto.map(d => [d.yr, d.h]), { stroke: "#b2638a", "stroke-width": 3 });
    line(f, series.map(d => [d.yr, d.cnShare]), { stroke: "#e08b80", "stroke-width": 1.2, "stroke-dasharray": "4 4", opacity: 0.5 });
    line(f, upto.map(d => [d.yr, d.cnShare]), { stroke: "#e08b80", "stroke-width": 3 });
    line(f, upto.map(d => [d.yr, d.memShare]), { stroke: "var(--teal)", "stroke-width": 3 });
    const last = upto[upto.length - 1];
    text(f, f.x(last.yr) - 4, f.y(last.h) - 8, "HBM share of wafers", { "font-size": 11, fill: "#b2638a", "text-anchor": "end" });
    text(f, f.x(last.yr) - 4, f.y(last.cnShare) + 16, "Chinese share of ordinary DRAM", { "font-size": 11, fill: "#d0675b", "text-anchor": "end" });
    text(f, f.x(last.yr) - 4, f.y(last.memShare) - 8, "memory in a budget phone's cost", { "font-size": 11, fill: "var(--teal)", "text-anchor": "end" });
  }

  function path(i, p) {
    const a = series[0], z = series[i], end = series[series.length - 1];
    const dP = z.Pt / a.Pt - 1;
    let t = `<div class="h">What this pathway means, ${label(i)}</div>`;
    t += `AI's chips now take <b>${pct(z.h)}</b> of the big three's DRAM wafers, against 23% in late 2026. Ordinary DRAM costs <b>${dP >= 0 ? pct(dP) + " more" : pct(-dP) + " less"}</b> than in late 2026, and about ${num(z.Pt / 100, 1)} times its late-2025 price. `;
    if (p.burst && z.yr >= p.burst) t += `The AI correction has handed wafers back to ordinary memory, and prices have fallen, as they did in the 2019 and 2022–23 memory busts. Fabs ordered during the shortage are arriving at the wrong moment. `;
    t += `Chinese makers supply <b>${pct(z.cnShare)}</b> of ordinary DRAM${z.cnShare > a.cnShare + 0.03 ? ", up from 12%, which pushes prices down for every buyer" : ""}. `;
    if (p.ban) t += z.Pu < z.Pt * 0.97 ? `With the rule in place, Chinese memory sells at a <b>${pct(1 - z.Pu / z.Pt)} discount</b>. Indian firms that export to restricted markets pay the higher price; those selling only at home could use the cheaper chips, if Indian rules allow it. ` : `The rule barely moves prices yet, because Chinese supply is smaller than the demand it is still allowed to serve. It starts to bite once Chinese makers pass about ${pct(1 - p.q)} of supply. `;
    t += `<br><br><b>For India.</b> Memory is <b>${pct(z.memShare)}</b> of the cost of building a budget phone, against about 17% in 2025, and budget phone sales are at <b>${num(z.vol)}</b> (2025 = 100). Micron's Sanand plant packages and tests memory in India, but the wafers, and the price, are set elsewhere.`;
    $("#mem-path").innerHTML = t;
  }

  T.onTab("memory", () => { if (!series.length) reset(); else draw(k); });
  reset();
})();

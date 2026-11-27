/* Chips, software and money: the two engines of cheaper AI, and an animated lifecycle timeline. */
(function () {
  const { $, $$, svg, h, num, pct, frame, line, text, RM } = T;

  /* ---------------- two engines ---------------- */
  const host = $("#eng-ctl");
  if (host) {
    const ctl = T.controls(host, [
      { key: "hw", label: "Hardware: more computing per dollar, each year", min: 1.0, max: 2.0, step: 0.01, value: 1.40, fmt: v => num(v, 2) + "×", help: "Epoch: the computing power per dollar of AI GPUs doubles about every 2.1 years, about 1.4× a year." },
      { key: "sw", label: "Software: less computing needed for the same result, each year", min: 1.0, max: 5.0, step: 0.05, value: 2.8, fmt: v => num(v, 2) + "×", help: "Ho et al.: the compute needed for a fixed result halves about every 8 months, about 2.8× a year." }
    ], render);
    function render(s) {
      const both = s.hw * s.sw;
      const half = 12 * Math.log(2) / Math.log(both);
      $("#eng-ro").innerHTML = [
        ["Cost of the same capability falls", num(both, 1) + "× a year", "hi"],
        ["Price halves every", num(half, 1) + " months"],
        ["Software's share of the fall", pct(Math.log(s.sw) / Math.log(both))]
      ].map(([k, v, c]) => `<div class="ro ${c || ""}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join("");
      const el = $("#eng-chart");
      const f = frame(el, { W: 720, H: 300, x: [0, 4], y: [0.001, 1.2], ylog: true, m: { l: 58, r: 120, t: 18, b: 38 }, xlabel: "Years from today", ylabel: "Cost of the same capability (today = 100%)", yfmt: v => (v * 100 >= 1 ? Math.round(v * 100) : (v * 100).toFixed(1)) + "%", yticks: [0.001, 0.01, 0.1, 1], xticks: [0, 1, 2, 3, 4] });
      const pts = r => { const a = []; for (let t = 0; t <= 4.0001; t += 0.05) a.push([t, Math.pow(r, -t)]); return a; };
      // observed band, Epoch 5-10x
      const band = pts(5).concat(pts(10).reverse());
      svg("path", { d: T.pathD(band, f.x, f.y) + "Z", fill: "rgba(154,74,112,0.08)" }, f.g);
      text(f, f.x(2.2), f.y(Math.pow(7, -2.2)) + 4, "measured range, 5–10× a year", { "font-size": 11.5, fill: "var(--wine)" });
      const L = [[s.hw, "Hardware only", "var(--slate)"], [s.sw, "Software only", "var(--teal)"], [both, "Both together", "var(--wine)"]];
      L.forEach(([r, lab, col], i) => {
        const l = line(f, pts(r), { stroke: col, "stroke-width": i === 2 ? 3.2 : 2.2 });
        T.drawIn(l, 700 + i * 150);
        text(f, f.x(4) + 6, f.y(Math.max(0.0012, Math.pow(r, -4))) + 4, lab, { "font-size": 12, fill: col, "font-weight": 600 });
      });
      $("#eng-path").innerHTML = `<div class="h">What your settings mean</div>Together, the two engines make the same capability about <b>${num(both, 1)} times cheaper every year</b>, so its price halves every <b>${num(half, 1)} months</b>. Software does ${pct(Math.log(s.sw) / Math.log(both))} of the work. ${both < 5 ? "That is below the 5–10× Epoch measures in actual prices; the rest comes from competition, distillation and new serving techniques." : both > 10 ? "That is faster than the 5–10× Epoch measures in actual prices." : "That sits inside the 5–10× range Epoch measures in actual prices."} Export controls act on the hardware engine. The software engine travels in papers, open weights and copied answers, which no chip rule reaches.`;
    }
    render(ctl.state);
  }

  /* ---------------- lifecycle timeline ---------------- */
  const LANES = [
    { id: "chip", l: "Nvidia data-centre chips", c: "var(--slate)" },
    { id: "ctrl", l: "US export controls", c: "var(--neg)" },
    { id: "model", l: "Models and open weights", c: "var(--wine)" },
    { id: "money", l: "Money", c: "var(--gold-dark)" },
    { id: "india", l: "India", c: "var(--teal)" },
    { id: "gpu", l: "A GPU bought in late 2026", c: "var(--ink-60)" }
  ];
  const EV = [
    ["chip", 2022.7, "Hopper (H100)", "The chip that trained most 2023–25 models."],
    ["chip", 2024.9, "Blackwell", "Shipping from late 2024."],
    ["chip", 2025.7, "Blackwell Ultra", "Second half of 2025; up to 50% faster racks."],
    ["chip", 2026.7, "Vera Rubin", "Second half of 2026; about 3.3× Blackwell Ultra per rack (Nvidia)."],
    ["chip", 2027.7, "Rubin Ultra", "Planned for the second half of 2027."],
    ["chip", 2028.5, "Feynman", "Planned for 2028."],
    ["ctrl", 2022.77, "Advanced chip controls", "October 2022: licences needed for top AI chips to China."],
    ["ctrl", 2023.8, "Controls tightened", "October 2023 update closes gaps."],
    ["ctrl", 2024.92, "HBM controls", "December 2024: high-bandwidth memory added."],
    ["ctrl", 2025.04, "AI Diffusion Rule", "January 2025: country tiers; India in the middle tier."],
    ["ctrl", 2025.37, "Diffusion Rule withdrawn", "May 2025."],
    ["ctrl", 2026.88, "Remote-access rule", "November 2026: limits cloud access to advanced chips; weight controls revoked."],
    ["model", 2023.2, "GPT-4", "March 2023."],
    ["model", 2024.98, "DeepSeek-V3", "Final run costs about $5.6m in compute."],
    ["model", 2025.05, "DeepSeek-R1, open weights", "Reasoning model released under an MIT licence."],
    ["model", 2025.6, "gpt-oss", "OpenAI's first open-weight models in years."],
    ["model", 2025.7, "Qwen passes Llama", "September 2025, cumulative downloads (ATOM)."],
    ["model", 2026.14, "Distillation campaigns reported", "February 2026: 16m+ exchanges with Claude."],
    ["model", 2026.3, "Kimi K2.6 and GPT-5.5", "April 2026: best open and best closed models."],
    ["money", 2025.07, "DeepSeek shock", "January 2025: cheaper training briefly wipes hundreds of billions off Nvidia's value."],
    ["money", 2025.72, "Nvidia–OpenAI deal", "September 2025: up to $100bn, later cut to $30bn."],
    ["money", 2025.8, "Hyperion bonds", "October 2025: $27bn off Meta's balance sheet."],
    ["money", 2026.55, "Oracle cut to BBB-", "July 2026: one notch above junk."],
    ["money", 2026.83, "$730bn capex guidance", "October 2026, four companies."],
    ["money", 2026.1, "Memory prices jump 80–90%", "First quarter of 2026: DRAM contract prices (Counterpoint)."],
    ["money", 2026.57, "CXMT lists in Shanghai", "July 2026: raises about ¥58bn; now about 10% of DRAM revenue."],
    ["india", 2026.16, "Micron Sanand opens", "February 2026: India's first memory assembly and test plant."],
    ["india", 2024.6, "IndiaAI GPU tender", "August 2024: initial target of 10,000 GPUs."],
    ["india", 2025.38, "34,333 GPUs empanelled", "May 2025."],
    ["india", 2026.15, "Sarvam 30B and 105B", "February 2026: open weights."],
    ["india", 2026.22, "Yotta debt $1.02bn", "March 2026 (Crisil)."],
    ["india", 2026.45, "45,000+ GPUs", "June 2026."]
  ];
  const tl = $("#lc");
  if (!tl) return;
  const X0 = 2022.3, X1 = 2033, W = 1100, LH = 58, TOP = 30, LEFT = 190;
  const H = TOP + LANES.length * LH + 30;
  tl.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const x = v => LEFT + (v - X0) / (X1 - X0) * (W - LEFT - 20);
  for (let y = 2023; y <= 2032; y++) {
    svg("line", { x1: x(y), x2: x(y), y1: TOP - 10, y2: H - 24, stroke: "var(--ink-08)" }, tl);
    const t = svg("text", { x: x(y), y: H - 8, "text-anchor": "middle", "font-size": 12, fill: "var(--ink-60)" }, tl); t.textContent = y;
  }
  LANES.forEach((ln, i) => {
    const y = TOP + i * LH + LH / 2;
    svg("line", { x1: LEFT, x2: W - 20, y1: y, y2: y, stroke: "var(--ink-15)", "stroke-dasharray": "2 4" }, tl);
    const t = svg("text", { x: LEFT - 12, y: y + 4, "text-anchor": "end", "font-size": 12.5, "font-weight": 600, fill: ln.c }, tl); t.textContent = ln.l;
  });
  // GPU lane: earning years and book life
  const gy = TOP + 5 * LH + LH / 2;
  svg("rect", { x: x(2026.85), y: gy - 9, width: x(2032.85) - x(2026.85), height: 18, rx: 9, fill: "rgba(45,41,38,.08)" }, tl);
  const earn = svg("rect", { x: x(2026.85), y: gy - 9, width: x(2029.6) - x(2026.85), height: 18, rx: 9, fill: "rgba(79,138,135,.45)" }, tl);
  const g1 = svg("text", { x: x(2026.95), y: gy + 4, "font-size": 11.5, fill: "var(--ink)" }, tl); g1.textContent = "earns most of its money";
  const g2 = svg("text", { x: x(2030), y: gy + 4, "font-size": 11.5, fill: "var(--ink-60)" }, tl); g2.textContent = "still on the books (6-year depreciation)";
  // events
  const dots = EV.map(([lane, t, l, d]) => {
    const li = LANES.findIndex(z => z.id === lane), y = TOP + li * LH + LH / 2, col = LANES[li].c;
    const g = svg("g", { opacity: RM ? 1 : 0.15, style: "cursor:default" }, tl);
    svg("circle", { cx: x(t), cy: y, r: 6, fill: "#fff", stroke: col, "stroke-width": 2.2 }, g);
    g.addEventListener("mouseenter", e => T.showTip(`<b>${l}</b><br>${d}`, e));
    g.addEventListener("mousemove", T.moveTip); g.addEventListener("mouseleave", T.hideTip);
    return { g, t, l, y, col };
  });
  // label a few events directly, alternating above and below to avoid overlap
  const labelled = new Set(["Hopper (H100)", "Blackwell", "Vera Rubin", "Rubin Ultra", "Feynman", "Advanced chip controls", "HBM controls", "Remote-access rule", "DeepSeek-R1, open weights", "Kimi K2.6 and GPT-5.5", "DeepSeek shock", "Hyperion bonds", "$730bn capex guidance", "IndiaAI GPU tender", "45,000+ GPUs"]);
  let flip = {};
  dots.forEach(d => { if (!labelled.has(d.l)) return; flip[d.y] = !flip[d.y]; const t = svg("text", { x: x(d.t), y: d.y + (flip[d.y] ? -11 : 19), "text-anchor": "middle", "font-size": 11, fill: d.col }, d.g); t.textContent = d.l; });
  // the next chip generations pass through the GPU's life
  [2027.7, 2028.5].forEach(t => svg("line", { x1: x(t), x2: x(t), y1: TOP + 0 * LH + LH / 2, y2: gy - 10, stroke: "var(--slate)", "stroke-dasharray": "3 4", opacity: 0.5 }, tl));
  const head = svg("line", { x1: x(X0), x2: x(X0), y1: TOP - 14, y2: H - 24, stroke: "var(--wine)", "stroke-width": 2 }, tl);
  const yr = svg("text", { x: x(X0), y: TOP - 18, "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: "var(--wine)" }, tl);
  let raf = null;
  function play() {
    if (RM) return;
    if (raf) cancelAnimationFrame(raf);
    dots.forEach(d => d.g.setAttribute("opacity", 0.15));
    const t0 = performance.now(), dur = 11000;
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), t = X0 + k * (X1 - X0);
      head.setAttribute("x1", x(t)); head.setAttribute("x2", x(t)); yr.setAttribute("x", x(t)); yr.textContent = Math.floor(t);
      dots.forEach(d => { if (d.t <= t) { d.g.style.transition = "opacity .4s"; d.g.setAttribute("opacity", 1); } });
      if (k < 1) raf = requestAnimationFrame(step); else raf = null;
    };
    raf = requestAnimationFrame(step);
  }
  const btn = $("#lc-play"); if (btn) btn.addEventListener("click", play);
  let played = false;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !played) { played = true; play(); } }), { threshold: 0.3 });
  io.observe(tl);
})();

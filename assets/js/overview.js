/* Overview: masthead canvas, mini visuals on question cards, pipeline diagram,
   and the binder that fills every [data-v] number in the prose from the models. */
(function () {
  const { $, $$, svg, usd, inr, num, pct, fx, RM } = T;

  /* ---------------- numbers in prose, computed from model defaults ---------------- */
  const Q1D = { C: 490, k: 10, L: 4, b: 0, T: 9, m: 0.6, mc: 0.1, g: 3.5 };
  const Q2D = { Q: 1.5e6, q: 1500, p: 1.5, fx: fx.INR, rate: 92, tput: 2000, u: 0.5, A: 2e7, n: 24, fa: 1.5, k: 10, G: 2 };
  const Q3D = { K: 65000, P0: 4.0, d: 0.25, s: 0, u: 0.7, o: 0.45, r: 0.10, N: 5, tau: 7, ltv: 0.7, B: 1000, fx: fx.INR };
  const SCN = { I: { s: 0, d: 0.15, u: 0.85 }, II: { s: 0.30, d: 0.35, u: 0.55 }, III: { s: 0, d: 0.25, u: 0.70 }, IV: { s: 0.50, d: 0.35, u: 0.45 } };
  window.DEF = { Q1D, Q2D, Q3D, SCN };

  function bind() {
    const a = M.q1(Q1D);
    const behind = M.q1(Object.assign({}, Q1D, { C: 50, b: 6 }));
    const teAvg = 6.04;
    const te = M.q2(Object.assign({}, Q2D, { f: teAvg }));
    const en = M.q2(Object.assign({}, Q2D, { f: 1 }));
    const s3 = M.q3(Object.assign({}, Q3D, SCN.III));
    const s4 = M.q3(Object.assign({}, Q3D, SCN.IV));
    const q4b = { allow: { CN: false, US: true, EU: true }, freeze: { CN: false, US: false, EU: false }, india: 0, pace: 15.5, t: 0 };
    const r4 = M.q4(q4b, OPEN);
    const r4f = M.q4(Object.assign({}, q4b, { freeze: { CN: false, US: true, EU: false }, t: 2 }), OPEN);
    const Q5D = { E: 16e6, tin: 1500, tout: 4000, pin: 4, pout: 20, A: 24000, cA: 20, d: 0.3, rl: 100, N: 32, ep: 2, gpu: 3, mfu: 0.4, C: 490, tput: 2000 };
    const r5 = M.q5(Q5D);
    const r5o = M.q5(Object.assign({}, Q5D, { E: 2e6, tout: 3000, N: 12, gpu: 92 / fx.INR, A: 1, cA: 0, d: 0 }));
    const MEMD = { ai: 0.45, r: 3, burst: 0, gm: 0.08, gc: 0.25, ctrl: 0.3, d: 0.15, k: 2.5, ban: false, q: 0.7 };
    const memC = M.mem(MEMD), memB = M.mem(Object.assign({}, MEMD, { burst: 2028 }));
    const vals = {
      "q1.half": num(a.half, 1),
      "q1.R0": usd(a.R0) + " a month",
      "q1.anthShare": pct(a.R0 / (81000 / 12)),
      "q1.behindINR": inr(behind.annual * 1e6 * fx.INR),
      "q2.lag": num(te.lag, 0),
      "q2.beTe": fmtQ(te.be),
      "q2.beEn": fmtQ(en.be),
      "q3.beIII": "$" + num(s3.beP0, 2),
      "q3.beIV": "$" + num(s4.beP0, 2),
      "q3.buyIV": pct(s4.buyerGain),
      "q4.pen": num(r4.penalty, 0),
      "q4.mo": num(r4.monthsOk, 0),
      "q4.frz": num(r4f.monthsOk, 0),
      "q5.cost": usd(r5.total / 1e6),
      "q5.ratio": pct(r5.ratio, 1),
      "q5.open": inr(r5o.openTotal * fx.INR),
      "mem.h30": pct(memC[16].h),
      "mem.cut": pct(1 - memB[16].P / memB[0].P)
    };
    $$("[data-v]").forEach(n => { if (vals[n.dataset.v] !== undefined) n.textContent = vals[n.dataset.v]; });
  }
  function fmtQ(q) { if (!isFinite(q)) return "no volume"; if (q >= 1e6) return num(q / 1e6, 1) + " million"; return num(Math.round(q / 1000) * 1000, 0); }
  window.fmtQ = fmtQ;
  bind();

  /* ---------------- masthead: drifting tokens ---------------- */
  (function mast() {
    const c = $("#mast-canvas"); if (!c) return;
    const ctx = c.getContext("2d");
    let W, H, dots = [];
    function size() {
      const r = c.getBoundingClientRect(); const d = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height; c.width = W * d; c.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      const n = Math.round(W * H / 5200);
      dots = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, w: 4 + Math.random() * 9, v: 0.15 + Math.random() * 0.5, g: Math.random() < 0.18 }));
    }
    size(); window.addEventListener("resize", size);
    function frame() {
      ctx.clearRect(0, 0, W, H);
      dots.forEach(d => {
        d.x += d.v; if (d.x > W + 12) { d.x = -12; d.y = Math.random() * H; }
        ctx.fillStyle = d.g ? "rgba(226,168,75,0.35)" : "rgba(154,74,112,0.10)";
        ctx.fillRect(d.x, d.y, d.w, 5);
      });
      if (!RM) requestAnimationFrame(frame);
    }
    frame();
  })();

  /* ---------------- mini visuals ---------------- */
  (function minis() {
    // mini1: decaying price curve with a moving dot
    const m1 = $("#mini1");
    if (m1) {
      const pts = []; for (let t = 0; t <= 24; t += 0.5) pts.push([t, Math.exp(-Math.log(10) / 12 * t)]);
      const X = t => 10 + t / 24 * 280, Y = v => 108 - v * 92;
      svg("rect", { x: X(0), y: 0, width: X(4) - X(0), height: 120, fill: "rgba(154,74,112,0.08)" }, m1);
      const d = pts.map((p, i) => (i ? "L" : "M") + X(p[0]) + "," + Y(p[1])).join("");
      svg("path", { d: d + `L${X(24)},108L${X(0)},108Z`, fill: "rgba(154,74,112,0.12)" }, m1);
      svg("path", { d, fill: "none", stroke: "#9a4a70", "stroke-width": 2.5 }, m1);
      const dot = svg("circle", { r: 5, fill: "#e2a84b", stroke: "#fff", "stroke-width": 2 }, m1);
      let t = 0;
      (function loop() { t = (t + 0.08) % 24; dot.setAttribute("cx", X(t)); dot.setAttribute("cy", Y(Math.exp(-Math.log(10) / 12 * t))); if (!RM) requestAnimationFrame(loop); })();
    }
    // mini2: token blocks English vs Telugu filling
    const m2 = $("#mini2");
    if (m2) {
      const rows = [{ n: 8, c: "#4f8a87", y: 26, l: "English" }, { n: 48, c: "#9a4a70", y: 66, l: "Telugu" }];
      rows.forEach(r => { const t = svg("text", { x: 10, y: r.y - 6, "font-size": 11, fill: "rgba(45,41,38,.6)" }, m2); t.textContent = r.l; });
      const blocks = [];
      rows.forEach(r => { for (let i = 0; i < r.n; i++) { const col = i % 24, row = Math.floor(i / 24); blocks.push(svg("rect", { x: 10 + col * 11.5, y: r.y + row * 14, width: 9, height: 11, rx: 2, fill: r.c, opacity: 0 }, m2)); } });
      let i = 0;
      (function loop() {
        if (i < blocks.length) { blocks[i].setAttribute("opacity", 1); i++; setTimeout(loop, 40); }
        else setTimeout(() => { blocks.forEach(b => b.setAttribute("opacity", 0)); i = 0; loop(); }, 2200);
      })();
      if (RM) blocks.forEach(b => b.setAttribute("opacity", 1));
    }
    // mini3: four price paths fanning out, redrawn on loop
    const m3 = $("#mini3");
    if (m3) {
      const cols = { I: "#4f8a87", II: "#b98330", III: "#6c7a99", IV: "#9a4a70" };
      const X = y => 12 + (y - 1) / 4 * 276, Y = v => 108 - v / 4.2 * 96;
      const paths = Object.keys(DEF.SCN).map(k => {
        const p = Object.assign({}, DEF.Q3D, DEF.SCN[k]); const pts = []; for (let y = 1; y <= 5; y += 0.25) pts.push([y, M.price(p, Math.floor(y))]);
        const d = pts.map((q, i) => (i ? "L" : "M") + X(q[0]) + "," + Y(q[1])).join("");
        return svg("path", { d, fill: "none", stroke: cols[k], "stroke-width": k === "IV" ? 3 : 2 }, m3);
      });
      function play() { paths.forEach((p, i) => { setTimeout(() => T.drawIn(p, 1200), i * 250); }); }
      play(); if (!RM) setInterval(play, 5000);
    }
  })();

  /* ---------------- minis for the newer questions ---------------- */
  (function minis2() {
    const m4 = $("#mini4");
    if (m4) {
      const list = OPEN.top10.slice(0, 6).concat([OPEN.top10[9], OPEN.top10[10]]);
      const bars = list.map(([m, c, v], i) => svg("rect", { x: 10, y: 6 + i * 14, height: 10, width: 0, rx: 3, fill: OPEN.origins[c].col }, m4));
      const W = v => (v - 125) / 35 * 270;
      const play = () => { bars.forEach((b, i) => { b.setAttribute("width", 0); setTimeout(() => { b.style.transition = "width .7s ease"; b.setAttribute("width", W(list[i][2])); }, 120 * i); }); };
      play(); if (!RM) setInterval(play, 5200);
    }
    const m5 = $("#mini5");
    if (m5) {
      svg("circle", { cx: 40, cy: 60, r: 26, fill: "#3a3431" }, m5);
      svg("circle", { cx: 260, cy: 60, r: 20, fill: "#9a4a70" }, m5);
      const lanes = [20, 40, 60, 80, 100].map(y => svg("path", { d: `M66,60 C120,60 110,${y} 150,${y} S190,60 240,60`, fill: "none", stroke: "rgba(154,74,112,.2)", "stroke-width": 1.5 }, m5));
      const dots = []; lanes.forEach((l, i) => { for (let k = 0; k < 3; k++) dots.push({ l, s: Math.random(), el: svg("circle", { r: 2.6, fill: i === 2 ? "#c25b5b" : "#e2a84b" }, m5), b: i === 2 }); });
      lanes.forEach(l => l.L = l.getTotalLength());
      (function loop() { dots.forEach(d => { d.s += 0.006; if (d.s > (d.b ? 0.5 : 1)) d.s = 0; const p = d.l.getPointAtLength(d.s * d.l.L); d.el.setAttribute("cx", p.x); d.el.setAttribute("cy", p.y); }); if (!RM) requestAnimationFrame(loop); })();
    }
    const m6 = $("#mini6");
    if (m6) {
      const pts = [[40, 30], [40, 90], [110, 20], [110, 60], [110, 100], [180, 40], [180, 85], [250, 30], [250, 75], [270, 105]];
      const ed = [[2, 0], [3, 0], [3, 1], [4, 1], [5, 2], [5, 3], [6, 4], [7, 5], [8, 5], [8, 6], [9, 6]];
      ed.forEach(([a, b]) => svg("line", { x1: pts[a][0], y1: pts[a][1], x2: pts[b][0], y2: pts[b][1], stroke: "rgba(45,41,38,.18)", "stroke-width": 1.5 }, m6));
      const cs = pts.map(([x, y]) => svg("circle", { cx: x, cy: y, r: 8, fill: "#fff", stroke: "#6c7a99", "stroke-width": 2 }, m6));
      const order = [5, 2, 3, 7, 0, 8];
      let k = 0;
      const tick = () => {
        if (k === 0) cs.forEach(c => { c.setAttribute("fill", "#fff"); c.setAttribute("stroke", "#6c7a99"); });
        if (k < order.length) { const c = cs[order[k]]; c.setAttribute("fill", "#f8e2e2"); c.setAttribute("stroke", "#c25b5b"); k++; } else k = 0;
      };
      tick(); if (!RM) setInterval(tick, 650);
    }
  })();


  /* ---------------- memory mini: a wafer whose HBM slice grows ---------------- */
  (function miniMem() {
    const m = $("#mini7"); if (!m) return;
    const cx = 150, cy = 60, R = 52, cells = [];
    for (let y = cy - R; y < cy + R; y += 8) for (let x = cx - R; x < cx + R; x += 8) {
      const dx = x + 4 - cx, dy = y + 4 - cy; if (Math.hypot(dx, dy) > R - 3) continue;
      cells.push({ a: (Math.atan2(dx, -dy) + 2 * Math.PI) % (2 * Math.PI), el: svg("rect", { x: x + 0.5, y: y + 0.5, width: 7, height: 7, rx: 1, fill: "#7fb0ac" }, m) });
    }
    cells.sort((p, q) => p.a - q.a);
    let f = 0.23, dir = 1;
    const paint = () => { const nH = Math.round(cells.length * f), nC = Math.round(cells.length * 0.12); cells.forEach((c, i) => c.el.setAttribute("fill", i < nH ? "#b2638a" : i >= cells.length - nC ? "#e08b80" : "#7fb0ac")); };
    paint();
    if (!RM) setInterval(() => { f += 0.02 * dir; if (f > 0.42 || f < 0.2) dir *= -1; paint(); }, 220);
  })();

  /* ---------------- pipeline diagram ---------------- */
  (function pipe() {
    const s = $("#pipe"); if (!s) return;
    const y0 = 120, hh = 86, w = 190;
    const stages = [
      { x: 20, t: "Capital", sub: "$730bn capex, 2026", c: "#3a3431", q: "After the burst", qx: "How losses travel if the financing web breaks", tab: "burst" },
      { x: 255, t: "Pretraining", sub: "Up to $500m a run", c: "#9a4a70", q: "Q1 Shelf life", qx: "How long a trained capability holds its price", tab: "shelf" },
      { x: 490, t: "Open weights", sub: "Free to run and adapt", c: "#c25b5b", q: "Q4 Open weights", qx: "Whose weights India builds on, and the cost of excluding one", tab: "openw" },
      { x: 725, t: "Adaptation", sub: "Tokenizers, fine-tuning", c: "#b98330", q: "Q2 Script premium", qx: "What Indian scripts cost, and when adapting pays", tab: "script" },
      { x: 960, t: "Serving", sub: "GPU-hours and APIs", c: "#4f8a87", q: "Q3 Silicon risk", qx: "Who owns the GPUs when prices move", tab: "silicon" }
    ];
    for (let i = 0; i < stages.length - 1; i++) {
      const a = stages[i], b = stages[i + 1];
      svg("path", { d: `M${a.x + w},${y0 + hh / 2} L${b.x},${y0 + hh / 2}`, stroke: "rgba(45,41,38,.25)", "stroke-width": 10, fill: "none", "stroke-linecap": "round" }, s);
    }
    // distillation arc: from serving (API) back to rivals' pretraining
    const arc = svg("path", { d: `M${960 + w / 2},${y0} C${960 + w / 2},${y0 - 95} ${255 + w / 2},${y0 - 95} ${255 + w / 2},${y0}`, stroke: "#6c7a99", "stroke-width": 2.5, "stroke-dasharray": "7 6", fill: "none" }, s);
    const at = svg("text", { x: 607, y: 22, "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: "#6c7a99", style: "cursor:pointer" }, s); at.textContent = "Q5 Distillation: skills copied back through APIs";
    at.addEventListener("click", () => T.showTab("distil"));
    const arcDots = [0, 0.33, 0.66].map(o => ({ o, el: svg("circle", { r: 5, fill: "#6c7a99" }, s) }));
    const AL = arc.getTotalLength();
    const tipFor = (g, q, qx, tab) => {
      g.addEventListener("mouseenter", e => T.showTip(`<b>${q}</b><br>${qx}. Click to open.`, e));
      g.addEventListener("mousemove", T.moveTip); g.addEventListener("mouseleave", T.hideTip);
      g.addEventListener("click", () => T.showTab(tab));
    };
    stages.forEach(st => {
      const g = svg("g", { style: "cursor:pointer" }, s);
      svg("rect", { x: st.x, y: y0, width: w, height: hh, rx: 12, fill: "#fff", stroke: st.c, "stroke-width": 2 }, g);
      svg("rect", { x: st.x, y: y0, width: 8, height: hh, rx: 4, fill: st.c }, g);
      const t = svg("text", { x: st.x + 22, y: y0 + 38, "font-size": 20, "font-weight": 700, fill: st.c }, g); t.textContent = st.t;
      const u = svg("text", { x: st.x + 22, y: y0 + 64, "font-size": 13, fill: "rgba(45,41,38,.7)" }, g); u.textContent = st.sub;
      svg("line", { x1: st.x + w / 2, x2: st.x + w / 2, y1: y0 + hh, y2: y0 + hh + 40, stroke: st.c, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
      svg("rect", { x: st.x + 6, y: y0 + hh + 40, width: w - 12, height: 84, rx: 10, fill: st.c }, g);
      const qa = svg("text", { x: st.x + 18, y: y0 + hh + 64, "font-size": 14.5, "font-weight": 700, fill: "#fff" }, g); qa.textContent = st.q;
      const words = st.qx.split(" "); let line = ""; const lines = [];
      words.forEach(wd => { if ((line + " " + wd).length > 26) { lines.push(line); line = wd; } else line = line ? line + " " + wd : wd; }); lines.push(line);
      lines.slice(0, 3).forEach((l, i) => { const tt = svg("text", { x: st.x + 18, y: y0 + hh + 84 + i * 16, "font-size": 12.5, fill: "rgba(255,255,255,.92)" }, g); tt.textContent = l; });
      tipFor(g, st.q, st.qx, st.tab);
    });
    const dots = [];
    for (let i = 0; i < 20; i++) dots.push({ p: i / 20, el: svg("circle", { r: 5, fill: i % 4 === 0 ? "#e2a84b" : "#9a4a70" }, s) });
    const xs = [60, 960 + w - 30];
    const place = d => {
      const x = xs[0] + d.p * (xs[1] - xs[0]);
      d.el.setAttribute("cx", x); d.el.setAttribute("cy", y0 + hh / 2 + Math.sin(d.p * 40) * 3);
      d.el.setAttribute("opacity", stages.some(st => x > st.x + 6 && x < st.x + w - 6) ? 0.15 : 0.95);
    };
    let last = performance.now();
    function loop(now) {
      const dt = Math.min(50, now - last); last = now;
      dots.forEach(d => { d.p = (d.p + dt * 0.00005) % 1; place(d); });
      arcDots.forEach(d => { d.o = (d.o + dt * 0.00018) % 1; const p = arc.getPointAtLength(d.o * AL); d.el.setAttribute("cx", p.x); d.el.setAttribute("cy", p.y); });
      if (!RM) requestAnimationFrame(loop);
    }
    dots.forEach(place); requestAnimationFrame(loop);
  })();
})();

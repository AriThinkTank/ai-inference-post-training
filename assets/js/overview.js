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
      "q3.buyIV": pct(s4.buyerGain)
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
        ctx.fillStyle = d.g ? "rgba(241,162,34,0.55)" : "rgba(255,255,255,0.14)";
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
      svg("rect", { x: X(0), y: 0, width: X(4) - X(0), height: 120, fill: "rgba(98,13,60,0.08)" }, m1);
      const d = pts.map((p, i) => (i ? "L" : "M") + X(p[0]) + "," + Y(p[1])).join("");
      svg("path", { d: d + `L${X(24)},108L${X(0)},108Z`, fill: "rgba(98,13,60,0.12)" }, m1);
      svg("path", { d, fill: "none", stroke: "#620d3c", "stroke-width": 2.5 }, m1);
      const dot = svg("circle", { r: 5, fill: "#f1a222", stroke: "#fff", "stroke-width": 2 }, m1);
      let t = 0;
      (function loop() { t = (t + 0.08) % 24; dot.setAttribute("cx", X(t)); dot.setAttribute("cy", Y(Math.exp(-Math.log(10) / 12 * t))); if (!RM) requestAnimationFrame(loop); })();
    }
    // mini2: token blocks English vs Telugu filling
    const m2 = $("#mini2");
    if (m2) {
      const rows = [{ n: 8, c: "#2f6b6b", y: 26, l: "English" }, { n: 48, c: "#620d3c", y: 66, l: "Telugu" }];
      rows.forEach(r => { const t = svg("text", { x: 10, y: r.y - 6, "font-size": 11, fill: "rgba(23,20,19,.6)" }, m2); t.textContent = r.l; });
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
      const cols = { I: "#2f6b6b", II: "#b8740a", III: "#4a5a7a", IV: "#620d3c" };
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

  /* ---------------- pipeline diagram ---------------- */
  (function pipe() {
    const s = $("#pipe"); if (!s) return;
    const stages = [
      { x: 30, w: 190, t: "Capital", sub: "$730bn hyperscaler capex, 2026", c: "#171413", q: null },
      { x: 290, w: 250, t: "Pretraining", sub: "Base model, $5m–$500m per run", c: "#620d3c", q: "Q1 Shelf life", qx: "How long the trained capability holds its price" },
      { x: 610, w: 250, t: "Adaptation", sub: "Tokenizer, fine-tuning, post-training", c: "#b8740a", q: "Q2 Script premium", qx: "What Indian scripts cost, and when adapting pays" },
      { x: 930, w: 240, t: "Serving", sub: "GPU-hours, power, buildings", c: "#2f6b6b", q: "Q3 Silicon risk", qx: "Who owns the GPUs when prices move" }
    ];
    const y0 = 70, hh = 96;
    const flowPaths = [];
    for (let i = 0; i < stages.length - 1; i++) {
      const a = stages[i], b = stages[i + 1];
      const p = svg("path", { d: `M${a.x + a.w},${y0 + hh / 2} L${b.x},${y0 + hh / 2}`, stroke: "rgba(23,20,19,.25)", "stroke-width": 10, fill: "none", "stroke-linecap": "round" }, s);
      flowPaths.push(p);
    }
    stages.forEach(st => {
      const g = svg("g", { style: "cursor:pointer" }, s);
      svg("rect", { x: st.x, y: y0, width: st.w, height: hh, rx: 12, fill: "#fff", stroke: st.c, "stroke-width": 2 }, g);
      svg("rect", { x: st.x, y: y0, width: 8, height: hh, rx: 4, fill: st.c }, g);
      const t = svg("text", { x: st.x + 24, y: y0 + 40, "font-size": 22, "font-weight": 700, fill: st.c }, g); t.textContent = st.t;
      const u = svg("text", { x: st.x + 24, y: y0 + 68, "font-size": 14, fill: "rgba(23,20,19,.7)" }, g); u.textContent = st.sub;
      if (st.q) {
        svg("line", { x1: st.x + st.w / 2, x2: st.x + st.w / 2, y1: y0 + hh, y2: y0 + hh + 46, stroke: st.c, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
        svg("rect", { x: st.x + 10, y: y0 + hh + 46, width: st.w - 20, height: 74, rx: 10, fill: st.c }, g);
        const qa = svg("text", { x: st.x + 24, y: y0 + hh + 72, "font-size": 15, "font-weight": 700, fill: "#fff" }, g); qa.textContent = st.q;
        const words = st.qx.split(" "); let line = "", ly = y0 + hh + 94; const lines = [];
        words.forEach(w => { if ((line + " " + w).length > 30) { lines.push(line); line = w; } else line = line ? line + " " + w : w; }); lines.push(line);
        lines.slice(0, 2).forEach((l, i) => { const tt = svg("text", { x: st.x + 24, y: ly + i * 17, "font-size": 13, fill: "rgba(255,255,255,.9)" }, g); tt.textContent = l; });
        g.addEventListener("mouseenter", e => T.showTip(`<b>${st.q}</b><br>${st.qx}. Click to open.`, e));
        g.addEventListener("mousemove", T.moveTip);
        g.addEventListener("mouseleave", T.hideTip);
        g.addEventListener("click", () => T.showTab(st.q.startsWith("Q1") ? "shelf" : st.q.startsWith("Q2") ? "script" : "silicon"));
      }
    });
    // money particles along the pipe
    const dots = [];
    for (let i = 0; i < 18; i++) dots.push({ p: i / 18, el: svg("circle", { r: 5, fill: i % 4 === 0 ? "#f1a222" : "#620d3c" }, s) });
    const xs = [stages[0].x + 40, stages[3].x + stages[3].w - 30];
    function place(d) {
      const x = xs[0] + d.p * (xs[1] - xs[0]);
      // dots pass over boxes slightly above centre so they read as flow
      d.el.setAttribute("cx", x); d.el.setAttribute("cy", y0 + hh / 2 + Math.sin(d.p * 40) * 3);
      const inBox = stages.some(st => x > st.x + 6 && x < st.x + st.w - 6);
      d.el.setAttribute("opacity", inBox ? 0.18 : 0.95);
    }
    let last = performance.now();
    function loop(now) { const dt = Math.min(50, now - last); last = now; dots.forEach(d => { d.p = (d.p + dt * 0.00006) % 1; place(d); }); if (!RM) requestAnimationFrame(loop); }
    dots.forEach(place); requestAnimationFrame(loop);
  })();
})();

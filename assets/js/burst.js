/* After the burst: default cascade through the AI financing web, then the alternatives. */
(function () {
  const { $, $$, svg, h, num, pct, usd, inr, fx, RM } = T;
  const B = window.BURST, O = window.OPEN;
  const GC = { fin: "#3a3431", infra: "#b98330", lab: "#9a4a70", hyper: "#6c7a99", chip: "#4f8a87", cn: "#c25b5b", in: "#e0a040" };
  const GN = { fin: "Finance", infra: "Data-centre builders", lab: "Frontier labs", hyper: "Hyperscalers", chip: "Chips", cn: "China", in: "India" };
  const KC = { equity: "#9a4a70", loan: "#3a3431", contract: "#b98330" };
  const H100_INR = 3.0 * fx.INR;

  const ctl = T.controls($("#bu-ctl"), [
    { key: "trig", type: "select", label: "What sets it off", value: "lab", options: [{ v: "lab", l: "A frontier lab misses its revenue plan" }, { v: "credit", l: "Credit markets stop refinancing AI debt" }, { v: "demand", l: "AI revenue falls across the market" }, { v: "eff", l: "An efficiency shock cuts compute demand" }] },
    { key: "lab", type: "select", label: "Which lab (for a lab shortfall)", value: "oai", options: [{ v: "oai", l: "OpenAI" }, { v: "anth", l: "Anthropic" }, { v: "xai", l: "xAI" }] },
    { key: "sev", label: "Severity of the shock", min: 0.2, max: 1.5, step: 0.05, value: 1, fmt: v => num(v, 2) + "×", help: "1× is enough to exhaust the first firm's buffer." },
    { key: "rec", label: "Recovery on defaulted loans", min: 0.1, max: 0.9, step: 0.05, value: 0.45, fmt: v => pct(v) },
    { key: "cl", label: "Loss on cancelled contracts", min: 0.05, max: 0.6, step: 0.05, value: 0.25, fmt: v => pct(v), help: "Share of a cancelled commitment that becomes a loss. The rest is re-let at lower prices." },
    { key: "fire", label: "Fire-sale intensity", min: 0, max: 1, step: 0.05, value: 0.6, fmt: v => pct(v), help: "How far GPU rents fall when a failed firm's capacity is dumped on the market." },
    { key: "budget", label: "India's compute budget after the burst", min: 100, max: 10000, value: 2000, log: true, fmt: v => "₹" + num(v) + " crore" },
    { key: "idx", label: "Share bought on index-linked terms", min: 0, max: 1, step: 0.05, value: 0.7, fmt: v => pct(v) }
  ], (s, key) => { if (["budget", "idx"].includes(key)) { if (res && done) india(res, s); return; } if (key) pre.clear(); reset(); });

  const pre = T.presets($("#bu-presets"), [
    { label: "OpenAI misses its plan", v: { trig: "lab", lab: "oai", sev: 1, rec: 0.45, cl: 0.25, fire: 0.6 } },
    { label: "Credit freeze", v: { trig: "credit", sev: 1, rec: 0.4, cl: 0.25, fire: 0.6 } },
    { label: "Market-wide revenue fall", v: { trig: "demand", sev: 1.2, rec: 0.45, cl: 0.3, fire: 0.6 } },
    { label: "DeepSeek-style efficiency shock", v: { trig: "eff", sev: 1, rec: 0.45, cl: 0.25, fire: 0.7 } },
    { label: "Mild shortfall, absorbed", v: { trig: "lab", lab: "oai", sev: 0.6, rec: 0.5, cl: 0.2, fire: 0.4 } }
  ], p => ctl.set(p.v));

  /* ---------------- network ---------------- */
  const net = $("#bu-net");
  net.setAttribute("viewBox", "0 0 1000 690");
  const gE = svg("g", {}, net), gP = svg("g", {}, net), gN = svg("g", {}, net), gFx = svg("g", {}, net);
  const nodeById = {}; B.nodes.forEach(n => nodeById[n.id] = n);
  const R = n => Math.max(13, Math.min(34, 7 + Math.sqrt(n.buf) * 1.6));
  const edgeEls = [];
  B.edges.forEach(([dep, cp, amt, kind, src], i) => {
    const a = nodeById[cp], b = nodeById[dep];
    const mx = (a.x + b.x) / 2 + (b.y - a.y) * 0.12, my = (a.y + b.y) / 2 - (b.x - a.x) * 0.12;
    const p = svg("path", { d: `M${a.x},${a.y} Q${mx},${my} ${b.x},${b.y}`, fill: "none", stroke: KC[kind], "stroke-opacity": 0.22, "stroke-width": Math.max(1, Math.log10(amt * 10) * 1.6) }, gE);
    p.addEventListener("mouseenter", e => T.showTip(`<b>${b.l}</b> exposed to <b>${a.l}</b><br>${usd(amt * 1000)} · ${kind}${src !== "own" ? "" : " (our estimate)"}`, e));
    p.addEventListener("mousemove", T.moveTip); p.addEventListener("mouseleave", T.hideTip);
    edgeEls.push({ p, dep, cp, amt, kind, L: 0 });
  });
  const nodeEls = {};
  B.nodes.forEach(n => {
    const g = svg("g", { style: "cursor:default" }, gN);
    const r = R(n);
    const halo = svg("circle", { cx: n.x, cy: n.y, r: r + 7, fill: "none", stroke: GC[n.g], "stroke-opacity": 0.15, "stroke-width": 6 }, g);
    const body = svg("circle", { cx: n.x, cy: n.y, r, fill: "#fff", stroke: GC[n.g], "stroke-width": 2.2 }, g);
    const ring = svg("circle", { cx: n.x, cy: n.y, r: r - 4, fill: "none", stroke: GC[n.g], "stroke-width": 5, "stroke-opacity": 0.85, transform: `rotate(-90 ${n.x} ${n.y})` }, g);
    const C = 2 * Math.PI * (r - 4); ring.setAttribute("stroke-dasharray", `${C} ${C}`);
    const lab = svg("text", { x: n.x, y: n.y + r + 15, "text-anchor": "middle", "font-size": 12.5, "font-weight": 600, fill: "var(--ink)" }, g);
    lab.textContent = n.l.length > 24 ? n.l.replace(/ \(.*\)/, "") : n.l;
    const val = svg("text", { x: n.x, y: n.y + 4, "text-anchor": "middle", "font-size": 10.5, "font-family": "Roboto Mono", fill: "var(--ink-80)" }, g);
    g.addEventListener("mouseenter", e => T.showTip(`<b>${n.l}</b><br>Buffer ${usd(n.buf * 1000)}${n.gpu ? "<br>GPU and data-centre assets " + usd(n.gpu * 1000) : ""}<br><span style="opacity:.7">${GN[n.g]}</span>`, e));
    g.addEventListener("mousemove", T.moveTip); g.addEventListener("mouseleave", T.hideTip);
    nodeEls[n.id] = { g, body, ring, C, val, halo, r };
  });
  edgeEls.forEach(e => e.L = e.p.getTotalLength());
  // group legend
  const lg = $("#bu-legend");
  lg.innerHTML = Object.keys(GN).map(k => `<span><i style="background:${GC[k]};height:10px;width:10px;border-radius:50%"></i>${GN[k]}</span>`).join("") + `<span style="margin-left:10px"><i style="background:${KC.equity}"></i>equity</span><span><i style="background:${KC.loan}"></i>loan</span><span><i style="background:${KC.contract}"></i>contract</span>`;

  function paintNode(id, health, failed) {
    const e = nodeEls[id], n = nodeById[id];
    const hh = Math.max(0, Math.min(1, health));
    e.ring.setAttribute("stroke-dashoffset", e.C * (1 - hh));
    e.ring.setAttribute("stroke", failed ? "var(--neg)" : hh < 0.35 ? "#d9822b" : GC[n.g]);
    e.body.setAttribute("fill", failed ? "#f8e2e2" : "#fff");
    e.val.textContent = failed ? "failed" : Math.round(hh * 100) + "%";
    e.val.setAttribute("fill", failed ? "var(--neg)" : "var(--ink-80)");
  }
  function shock(id) {
    if (RM) return;
    const n = nodeById[id], r = nodeEls[id].r;
    const c = svg("circle", { cx: n.x, cy: n.y, r, fill: "none", stroke: "var(--neg)", "stroke-width": 3 }, gFx);
    const t0 = performance.now();
    const st = now => { const k = (now - t0) / 900; c.setAttribute("r", r + k * 60); c.setAttribute("stroke-opacity", Math.max(0, 1 - k)); if (k < 1) requestAnimationFrame(st); else c.remove(); };
    requestAnimationFrame(st);
  }
  function pulse(fromId, toId, color) {
    const e = edgeEls.find(x => x.cp === fromId && x.dep === toId); if (!e) return;
    e.p.setAttribute("stroke-opacity", 0.7);
    if (RM) return;
    const dots = [0, 0.12, 0.24].map(o => ({ o, el: svg("circle", { r: 4.5, fill: color || "var(--neg)" }, gP) }));
    const t0 = performance.now(), dur = 1000;
    const st = now => {
      const k = (now - t0) / dur;
      dots.forEach(d => { const s = Math.min(1, Math.max(0, k - d.o)); const pt = e.p.getPointAtLength(s * e.L); d.el.setAttribute("cx", pt.x); d.el.setAttribute("cy", pt.y); d.el.setAttribute("opacity", s >= 1 ? 0 : 1); });
      if (k < 1.3) requestAnimationFrame(st); else dots.forEach(d => d.el.remove());
    };
    requestAnimationFrame(st);
  }

  /* ---------------- run ---------------- */
  let res = null, timer = null, done = false, round = 0;
  const ticker = $("#bu-ticker");
  const gauge = $("#bu-gauge");
  function setGauge(drop) {
    const v = 1 - drop;
    gauge.innerHTML = `<div class="k">GPU-hour price, H100-class, in India</div><div class="v">₹${num(H100_INR * v)}</div><div class="bar"><i style="width:${v * 100}%"></i></div><div class="k">${drop > 0.005 ? "down " + pct(drop) + " from ₹" + num(H100_INR) : "₹" + num(H100_INR) + " before the shock"}</div>`;
  }
  function reset() {
    clearInterval(timer); timer = null; done = false; round = 0;
    res = M.burst(ctl.state, B);
    edgeEls.forEach(e => e.p.setAttribute("stroke-opacity", 0.22));
    B.nodes.forEach(n => paintNode(n.id, 1, false));
    ticker.innerHTML = `<li class="muted">Press <b>Set it off</b> and the cascade will play out here, one round at a time.</li>`;
    setGauge(0);
    $("#bu-after").classList.add("pending");
    $("#bu-go").textContent = "▶ Set it off";
  }
  const losses = {};
  function playRound() {
    const rd = res.rounds[round];
    if (!rd) { finish(); return; }
    if (round === 0) { ticker.innerHTML = ""; B.nodes.forEach(n => losses[n.id] = 0); }
    const li = h("li", {});
    const parts = [];
    rd.failed.forEach(id => { paintNode(id, 0, true); shock(id); });
    if (rd.failed.length) parts.push(`<b style="color:var(--neg)">${rd.failed.map(id => nodeById[id].l).join(", ")} ${rd.failed.length > 1 ? "fail" : "fails"}.</b>`);
    // aggregate the round's losses by node
    const agg = {};
    rd.ev.forEach(e => { losses[e.id] += e.amt; agg[e.id] = agg[e.id] || { amt: 0, why: e.why, from: e.from }; agg[e.id].amt += e.amt; if (e.from) pulse(e.from, e.id); });
    Object.keys(agg).forEach(id => { if (!res.st[id].failed || res.st[id].round > round) paintNode(id, 1 - losses[id] / nodeById[id].buf, false); });
    const top = Object.entries(agg).sort((a, b) => b[1].amt - a[1].amt).slice(0, 4).map(([id, a]) => `${nodeById[id].l} loses ${usd(a.amt * 1000)} (${a.why})`);
    if (top.length) parts.push(top.join("; ") + ".");
    if (rd.drop > 0) parts.push(`GPU rents down ${pct(rd.drop)}.`);
    li.innerHTML = `<span class="rd">${round === 0 ? "Shock" : "Round " + round}</span> ${parts.join(" ") || "Losses absorbed."}`;
    ticker.appendChild(li); ticker.scrollTop = ticker.scrollHeight;
    setGauge(rd.drop);
    round++;
  }
  function finish() {
    clearInterval(timer); timer = null; done = true;
    $("#bu-go").textContent = "↺ Run again";
    const li = h("li", {}, res.failed.length ? `<span class="rd">End</span> The cascade stops after ${res.rounds.length - 1} round${res.rounds.length === 2 ? "" : "s"}. ${res.failed.length} firm${res.failed.length > 1 ? "s" : ""} failed.` : `<span class="rd">End</span> Buffers absorb the shock. No firm fails.`);
    ticker.appendChild(li); ticker.scrollTop = ticker.scrollHeight;
    after(res);
  }
  $("#bu-go").addEventListener("click", () => {
    if (timer) return;
    if (done) reset();
    playRound();
    timer = setInterval(() => { playRound(); }, RM ? 120 : 1300);
  });
  $("#bu-reset").addEventListener("click", reset);

  /* ---------------- aftermath ---------------- */
  const ALT = {
    consolidate: ["Consolidation", "Hyperscalers buy distressed labs and data centres at a discount. Capability concentrates in fewer, larger firms."],
    state: ["State absorption", "Losses at lenders push governments to take AI infrastructure onto public books, as a utility or through rescue."],
    commons: ["Open commons", "Cheap compute and released researchers strengthen universities and open-weight publishers. Chinese labs, funded outside these markets, keep releasing."],
    fragment: ["Fragmentation", "Governments protect surviving champions with tighter export and access controls, and the market splits along political lines."]
  };
  function after(r) {
    $("#bu-after").classList.remove("pending");
    // losses by group
    const gl = $("#bu-groups");
    const gs = Object.keys(r.groups).filter(g => g !== "in");
    const max = Math.max(...gs.map(g => r.groups[g].loss), 1);
    gl.innerHTML = gs.sort((a, b) => r.groups[b].loss - r.groups[a].loss).map(g => `<div class="hb"><span class="l">${GN[g]}</span><span class="b"><i style="background:${GC[g]};width:0" data-w="${r.groups[g].loss / max * 100}"></i></span><span class="n">${usd(r.groups[g].loss * 1000)}${r.groups[g].failed ? " · " + r.groups[g].failed + " failed" : ""}</span></div>`).join("");
    // world alternatives
    const al = $("#bu-alts");
    const tot = Object.values(r.alt).reduce((a, b) => a + b, 0) || 1;
    al.innerHTML = Object.keys(ALT).sort((a, b) => r.alt[b] - r.alt[a]).map(k => `<div class="alt"><div class="hb"><span class="l"><b>${ALT[k][0]}</b></span><span class="b"><i style="background:var(--wine);width:0" data-w="${r.alt[k] / tot * 100}"></i></span><span class="n">${pct(r.alt[k] / tot)}</span></div><p>${ALT[k][1]}</p></div>`).join("");
    requestAnimationFrame(() => $$("#bu-after i[data-w]").forEach((i, k) => setTimeout(() => { i.style.transition = "width .8s ease"; i.style.width = i.dataset.w + "%"; }, 60 * k)));
    india(r, ctl.state);
  }
  function india(r, s) {
    const pBefore = H100_INR, pAfter = H100_INR * (1 - r.drop);
    const B0 = s.budget * 1e7;
    const hrsBefore = B0 / pBefore;
    const hrs = B0 * ((1 - s.idx) / pBefore + s.idx / pAfter);
    const usFailed = ["oai", "anth", "xai"].some(id => r.st[id].failed);
    const q4x = M.q4({ allow: { CN: false, US: true, EU: true }, freeze: { CN: false, US: usFailed, EU: false }, india: 0, pace: usFailed ? 12 : 15.5, t: 2 }, O);
    const q4a = M.q4({ allow: { CN: true, US: true, EU: true }, freeze: { CN: false, US: usFailed, EU: false }, india: 0, pace: usFailed ? 12 : 15.5, t: 2 }, O);
    const yotta = r.st.yotta, iif = r.st.iifcl;
    const cards = [
      ["GPU-hours for ₹" + num(s.budget) + " crore", num(hrs / 1e6, 1) + "m", `against ${num(hrsBefore / 1e6, 1)}m at pre-shock prices (+${pct(hrs / hrsBefore - 1)})`],
      ["Yotta", yotta.failed ? "fails" : pct(Math.max(0, 1 - yotta.loss / yotta.n.buf)) + " of buffer left", yotta.failed ? `IIFCL loses about ${usd(iif.loss * 1000)}; other Indian lenders ${usd(r.st.inbank.loss * 1000)}` : "survives this cascade"],
      ["Open weights for India by 2028", num(q4x.monthsOk, 0) + " months behind", `if Chinese weights are excluded${usFailed ? " and US releases stop" : ""}; ${num(q4a.monthsOk, 0)} months if they are allowed`],
      ["GPU assets of failed firms", usd(r.strandedGPU * 1000), "capacity that comes to market at distressed prices"]
    ];
    $("#bu-india").innerHTML = cards.map(([k, v, s2]) => `<div class="ro"><div class="k">${k}</div><div class="v">${v}</div><div class="k" style="margin-top:4px">${s2}</div></div>`).join("");
    // narrative
    const lead = Object.keys(r.alt).sort((a, b) => r.alt[b] - r.alt[a])[0];
    let t = `<div class="h">What this pathway means</div>`;
    if (!r.failed.length) t += `The shock is absorbed: no firm fails, and GPU rents ${r.drop > 0 ? "fall " + pct(r.drop) : "hold"}. The cycle continues, with weaker confidence. `;
    else {
      t += `<b>${r.failed.length} firm${r.failed.length > 1 ? "s" : ""} fail</b>: ${r.failed.map(n => n.l).join(", ")}. Losses travel furthest through ${r.groups.fin.loss > r.groups.hyper.loss ? "lenders and investors" : "the hyperscalers' contracts"}. GPU rents fall <b>${pct(r.drop)}</b>. The most likely world response on these settings is <b>${ALT[lead][0].toLowerCase()}</b>. `;
    }
    t += `<br><br><b>India's options.</b> India loses little directly, because it owns few of the assets that fail. ${yotta.failed ? "The exception is Yotta, whose failure lands on a state-owned lender. " : ""}`;
    t += `A buyer of compute gains: on index-linked terms the same budget buys ${pct(hrs / hrsBefore - 1)} more GPU-hours. `;
    t += usFailed ? `If US labs fail, US open-weight releases are likely to slow, while Chinese labs keep publishing. A rule excluding Chinese weights would then leave Indian builders about ${num(q4x.monthsOk, 0)} months behind the frontier, against ${num(q4a.monthsOk, 0)} without it. ` : `Open-weight supply is largely unaffected. `;
    t += `Two preparations matter most: a standing plan to buy distressed compute on short contracts, and stress tests for public lenders holding GPU collateral. An open-weight base that does not depend on one country's publishers reduces the remaining exposure.`;
    $("#bu-path").innerHTML = t;
  }

  T.onTab("burst", () => { if (!res) reset(); });
  reset();
})();

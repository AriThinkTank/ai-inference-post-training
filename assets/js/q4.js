/* Question 4: open weights and the origin penalty. */
(function () {
  const { $, $$, svg, h, num, pct, frame, line, text, RM } = T;
  const O = window.OPEN;
  const ORIG = ["CN", "US", "EU"];
  const state = { allow: { CN: true, US: true, EU: true }, freeze: { CN: false, US: false, EU: false }, india: 0, indiaOn: false, pace: 15.5, t: 0 };

  /* ---------------- controls ---------------- */
  const host = $("#q4-ctl");
  function toggleRow(label, key, help) {
    const w = h("div", { class: "ctl" });
    w.innerHTML = `<div class="top"><label>${label}</label></div><div class="presets"></div>${help ? `<div class="help">${help}</div>` : ""}`;
    const row = w.querySelector(".presets");
    ORIG.forEach(c => {
      const b = h("button", { type: "button", class: "chip" }, O.origins[c].name);
      b.dataset.c = c;
      b.addEventListener("click", () => { state[key][c] = !state[key][c]; pre.clear(); paintToggles(); render(); });
      row.appendChild(b);
    });
    host.appendChild(w);
    return row;
  }
  const allowRow = toggleRow("Open weights Indian builders may use", "allow", "Switch an origin off to model a procurement rule or a licence change.");
  const freezeRow = toggleRow("Publishers that stop releasing", "freeze", "A frozen origin keeps its May 2026 best model while the frontier moves on.");
  function paintToggles() {
    $$("button", allowRow).forEach(b => b.classList.toggle("on", state.allow[b.dataset.c]));
    $$("button", freezeRow).forEach(b => b.classList.toggle("on", state.freeze[b.dataset.c]));
    indBtn.classList.toggle("on", state.indiaOn);
  }
  const indW = h("div", { class: "ctl" }); indW.innerHTML = `<div class="top"><label>An Indian open-weight model</label></div>`;
  const indBtn = h("button", { type: "button", class: "chip" }, "Include an Indian model");
  indBtn.addEventListener("click", () => { state.indiaOn = !state.indiaOn; pre.clear(); paintToggles(); render(); });
  indW.appendChild(indBtn); host.appendChild(indW);

  const ctl = T.controls(host, [
    { key: "india", label: "Its capability score (ECI)", min: 120, max: 160, step: 0.5, value: 140, fmt: v => num(v, 1), help: "Epoch has not scored an Indian model. 140.8 matches gpt-oss-120b, the best US open model in May 2026." },
    { key: "pace", label: "Frontier gain per year", min: 6, max: 25, step: 0.5, value: 15.5, fmt: v => num(v, 1) + " ECI points", help: "About 15.5 points a year since April 2024, against 8.3 before (Epoch). A plateau in scaling lowers this." },
    { key: "t", label: "Years after May 2026", min: 0, max: 3, step: 0.05, value: 0, fmt: v => num(v, 2) + " years" }
  ], (s, key) => { state.india = s.india; state.pace = s.pace; state.t = s.t; if (key && key !== "t") pre.clear(); render(); });

  const pre = T.presets($("#q4-presets"), [
    { label: "No restriction", v: { allow: { CN: true, US: true, EU: true }, freeze: { CN: false, US: false, EU: false }, indiaOn: false } },
    { label: "Chinese weights excluded", v: { allow: { CN: false, US: true, EU: true }, freeze: { CN: false, US: false, EU: false }, indiaOn: false } },
    { label: "Excluded, and US publishers stop", v: { allow: { CN: false, US: true, EU: true }, freeze: { CN: false, US: true, EU: false }, indiaOn: false, t: 2 } },
    { label: "Chinese labs stop releasing", v: { allow: { CN: true, US: true, EU: true }, freeze: { CN: true, US: false, EU: false }, indiaOn: false, t: 2 } },
    { label: "Indian model at gpt-oss level, China excluded", v: { allow: { CN: false, US: true, EU: true }, freeze: { CN: false, US: false, EU: false }, indiaOn: true, india: 140.8 } }
  ], p => {
    Object.assign(state.allow, p.v.allow); Object.assign(state.freeze, p.v.freeze); state.indiaOn = p.v.indiaOn;
    paintToggles(); ctl.set({ t: p.v.t || 0, india: p.v.india || ctl.state.india });
  });

  function params() { return { allow: state.allow, freeze: state.freeze, india: state.indiaOn ? state.india : 0, pace: state.pace, t: state.t }; }
  const NAME = c => c === "IN" ? "India" : O.origins[c].name;

  function render() {
    const p = params();
    const r = M.q4(p, O);
    const ro = [
      ["Best usable open model", isFinite(r.bestOk) ? NAME(r.bestOkC) + " · " + num(r.bestOk, 1) : "none", "hi"],
      ["Months behind the frontier", isFinite(r.monthsOk) ? num(r.monthsOk, 1) : "–"],
      ["Origin penalty", num(r.penalty, 1) + " months", "gold"],
      ["Gap to frontier", isFinite(r.gapOk) ? num(r.gapOk, 1) + " ECI points" : "–"]
    ];
    $("#q4-ro").innerHTML = ro.map(([k, v, c]) => `<div class="ro ${c || ""}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join("");
    chart(p, r); path(p, r);
  }

  function chart(p, r) {
    const el = $("#q4-chart");
    const T0 = O.asOf, T1 = O.asOf + 3;
    const ymax = O.frontier.eci + p.pace * 3 + 4;
    const f = frame(el, { W: 760, H: 360, x: [T0, T1], y: [128, ymax], m: { l: 46, r: 150, t: 20, b: 36 }, xticks: [2027, 2028, 2029], ylabel: "Capability score (ECI)", xlabel: "Year" });
    const pts = fn => { const a = []; for (let t = 0; t <= 3.0001; t += 0.05) a.push([T0 + t, fn(t)]); return a; };
    // shaded gap at the cursor
    const tx = T0 + p.t;
    if (isFinite(r.bestOk)) {
      svg("rect", { x: f.x(tx) - 7, y: f.y(r.F), width: 14, height: Math.max(0, f.y(r.bestOk) - f.y(r.F)), fill: "rgba(154,74,112,0.18)", rx: 3 }, f.g);
      text(f, f.x(tx) + 12, (f.y(r.F) + f.y(r.bestOk)) / 2 + 4, num(r.monthsOk, 0) + " months", { "font-size": 13, "font-weight": 700, fill: "var(--wine)" });
    }
    const fr = line(f, pts(t => O.frontier.eci + p.pace * t), { stroke: "var(--ink)", "stroke-width": 3 });
    text(f, f.x(T1) + 6, f.y(O.frontier.eci + p.pace * 3) + 4, "Closed frontier", { "font-size": 12.5, "font-weight": 700, fill: "var(--ink)" });
    const ends = [];
    ORIG.forEach(c => {
      const o = O.origins[c];
      const fn = t => o.eci + (p.freeze[c] ? 0 : p.pace * t);
      const l = line(f, pts(fn), { stroke: o.col, "stroke-width": p.allow[c] ? 3 : 1.6, "stroke-dasharray": p.allow[c] ? null : "5 5", opacity: p.allow[c] ? 1 : 0.6 });
      if (!raf) T.drawIn(l, 900);
      ends.push([fn(3), o.name + (p.freeze[c] ? " (stopped)" : "") + (p.allow[c] ? "" : " · excluded"), o.col]);
      svg("circle", { cx: f.x(tx), cy: f.y(fn(p.t)), r: 6, fill: o.col, stroke: "#fff", "stroke-width": 2, opacity: p.allow[c] ? 1 : 0.5 }, f.g);
    });
    if (p.india > 0) {
      const fn = t => p.india + p.pace * t;
      const l = line(f, pts(fn), { stroke: "var(--gold)", "stroke-width": 3 });
      if (!raf) T.drawIn(l, 900);
      ends.push([fn(3), "India", "var(--gold-dark)"]);
      svg("circle", { cx: f.x(tx), cy: f.y(fn(p.t)), r: 6, fill: "var(--gold)", stroke: "#fff", "stroke-width": 2 }, f.g);
    }
    // spread end labels so they do not collide
    ends.sort((a, b) => b[0] - a[0]);
    let lastY = -1e9;
    ends.forEach(([v, lab, col]) => { let y = f.y(v) + 4; if (y - lastY < 15) y = lastY + 15; lastY = y; text(f, f.x(T1) + 6, y, lab, { "font-size": 12, fill: col, "font-weight": 600 }); });
    svg("line", { x1: f.x(tx), x2: f.x(tx), y1: f.m.t, y2: f.H - f.m.b, stroke: "var(--ink-40)", "stroke-dasharray": "3 4" }, f.g);
    svg("circle", { cx: f.x(tx), cy: f.y(r.F), r: 6, fill: "var(--ink)", stroke: "#fff", "stroke-width": 2 }, f.g);
  }

  function path(p, r) {
    let t = `<div class="h">What your settings mean</div>`;
    const yr = (O.asOf + p.t);
    t += `By ${yr < 2026.5 ? "mid-2026" : "around " + Math.floor(yr) + (yr % 1 > 0.5 ? " (second half)" : "")}, the best open model Indian builders may use comes from <b>${isFinite(r.bestOk) ? NAME(r.bestOkC) : "nowhere"}</b> and is <b>${num(r.monthsOk, 1)} months</b> behind the closed frontier. `;
    if (r.penalty > 0.05) t += `The restrictions cost <b>${num(r.penalty, 1)} months</b> of capability compared with using every origin. A builder would have to pay closed-API prices, or train and post-train its own model, to recover that gap. `;
    else t += `No origin restriction applies, so the gap is the ordinary open-weight lag. `;
    if (p.freeze.US && !p.allow.CN) t += `With Chinese weights excluded and US publishers stopping, the gap widens every month, because nothing usable is being released while the frontier moves at ${num(p.pace, 1)} points a year. `;
    if (p.freeze.CN && p.allow.CN) t += `If Chinese labs stop releasing, the open frontier falls back to US and European models. Indian builders using Chinese weights would face the same gap as those excluded from them. `;
    if (p.india > 0) t += `An Indian open model scoring ${num(p.india, 1)} and kept up to date ${r.bestOkC === "IN" ? "<b>becomes the best usable option</b>" : "does not become the best usable option"} under these settings.`;
    $("#q4-path").innerHTML = t;
  }

  /* ---------------- ranking bars ---------------- */
  function bars() {
    const el = $("#q4-bars"); if (!el) return;
    const list = O.top10;
    const cw = el.getBoundingClientRect().width, W = cw ? Math.round(Math.max(440, Math.min(760, cw * 1.1))) : 760, rowH = 30, H = list.length * rowH + 30;
    el.setAttribute("viewBox", `0 0 ${W} ${H}`); el.innerHTML = ""; el.classList.add("chart");
    const x = v => 220 + (v - 125) / (160 - 125) * (W - 290);
    list.forEach(([m, c, v], i) => {
      const y = 10 + i * rowH;
      const tl = svg("text", { x: 210, y: y + 18, "text-anchor": "end", "font-size": 13, fill: "var(--ink-80)" }, el); tl.textContent = m;
      const rect = svg("rect", { x: x(125), y: y + 4, width: 0, height: 20, rx: 4, fill: O.origins[c].col }, el);
      const val = svg("text", { x: x(v) + 8, y: y + 19, "font-size": 12.5, "font-family": "Roboto Mono", fill: "var(--ink)" }, el); val.textContent = num(v, 1) + " · " + O.origins[c].name;
      const w = x(v) - x(125);
      if (RM) rect.setAttribute("width", w); else setTimeout(() => { rect.style.transition = "width .8s ease"; rect.setAttribute("width", w); }, 80 * i);
    });
    const fl = svg("line", { x1: x(O.frontier.eci), x2: x(O.frontier.eci), y1: 0, y2: H - 20, stroke: "var(--ink)", "stroke-dasharray": "4 4" }, el);
    const ft = svg("text", { x: x(O.frontier.eci) - 4, y: H - 6, "text-anchor": "end", "font-size": 12, "font-weight": 600, fill: "var(--ink)" }, el); ft.textContent = "best closed model 159.4";
  }

  /* ---------------- play through time ---------------- */
  let raf = null;
  $("#q4-play").addEventListener("click", () => {
    if (raf) { cancelAnimationFrame(raf); raf = null; return; }
    const t0 = performance.now(), dur = 5000;
    const step = now => { const k = Math.min(1, (now - t0) / dur); ctl.set({ t: +(3 * k).toFixed(2) }); if (k < 1) raf = requestAnimationFrame(step); else raf = null; };
    raf = requestAnimationFrame(step);
  });

  paintToggles();
  T.onTab("openw", () => { bars(); render(); });
  bars(); render();
})();

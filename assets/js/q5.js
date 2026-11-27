/* Question 5: distillation, the cost of copying through an API. */
(function () {
  const { $, $$, svg, h, num, pct, usd, inr, fx, RM } = T;
  let teacher = "api";

  const seg = $("#q5-seg");
  [["api", "Closed model through its API"], ["open", "Open-weight teacher on own GPUs"]].forEach(([k, l]) => {
    const b = h("button", { type: "button" }, l); if (k === teacher) b.classList.add("on");
    b.addEventListener("click", () => { teacher = k; $$("button", seg).forEach(x => x.classList.remove("on")); b.classList.add("on"); render(ctl.state); });
    seg.appendChild(b);
  });

  const ctl = T.controls($("#q5-ctl"), [
    { key: "E", label: "Exchanges collected", min: 1000, max: 1e8, value: 16e6, log: true, fmt: v => v >= 1e6 ? num(v / 1e6, 1) + " million" : num(v), help: "Anthropic reported more than 16 million exchanges by DeepSeek, Moonshot and MiniMax." },
    { key: "tout", label: "Output tokens per exchange", min: 200, max: 30000, value: 4000, log: true, fmt: v => num(v), help: "Long reasoning traces and agentic transcripts run to many thousands of tokens." },
    { key: "pout", label: "Teacher's output price", min: 0.5, max: 80, value: 20, log: true, fmt: v => "$" + num(v, 2) + " / million", help: "Frontier output prices ranged from about $10 to $50 per million tokens in late 2026 (trackers)." },
    { key: "A", label: "Accounts used", min: 1, max: 1e6, value: 24000, log: true, fmt: v => num(v), help: "About 24,000 fraudulent accounts in the reported campaigns." },
    { key: "cA", label: "Cost of obtaining one account", min: 0, max: 2000, step: 5, value: 20, fmt: v => "$" + num(v), help: "Our assumption. Identity checks on API customers raise this." },
    { key: "d", label: "Share of accounts banned before use", min: 0, max: 0.95, step: 0.01, value: 0.3, fmt: v => pct(v) },
    { key: "rl", label: "Exchanges per account per day", min: 10, max: 2000, value: 100, log: true, fmt: v => num(v), help: "Rate limits slow extraction; they do not stop it." },
    { key: "N", label: "Student size, active parameters", min: 1, max: 200, value: 32, log: true, fmt: v => num(v, 0) + " billion", help: "Kimi K2 activates 32 billion parameters per token." },
    { key: "C", label: "Teacher's training cost", min: 50, max: 3000, value: 490, log: true, fmt: v => usd(v), help: "Grok 4 cost about $490m (Epoch)." }
  ], (s, key) => { if (key) pre.clear(); render(s); });

  const pre = T.presets($("#q5-presets"), [
    { label: "Reported 2026 campaign", t: "api", v: { E: 16e6, tout: 4000, pout: 20, A: 24000, cA: 20, d: 0.3, rl: 100, N: 32 } },
    { label: "s1-style: 1,000 traces", t: "api", v: { E: 1000, tout: 8000, pout: 3.5, A: 1, cA: 0, d: 0, rl: 1000, N: 32 } },
    { label: "Indian legal model from an open teacher", t: "open", v: { E: 2e6, tout: 3000, A: 1, cA: 0, d: 0, rl: 2000, N: 12 } },
    { label: "Strict identity checks and detection", t: "api", v: { E: 16e6, tout: 4000, pout: 20, A: 24000, cA: 500, d: 0.8, rl: 50, N: 32 } }
  ], p => { teacher = p.t; $$("button", seg).forEach((b, i) => b.classList.toggle("on", (i === 0) === (p.t === "api"))); ctl.set(p.v); });

  function params(s) {
    const gpu = 92 / fx.INR; // IndiaAI H100 rate in dollars, about $1.05
    return Object.assign({ tin: 1500, pin: s.pout / 5, ep: 2, gpu: 3.0, mfu: 0.4, tput: 2000 }, s, teacher === "open" ? { gpu, cA: 0, d: 0 } : {});
  }

  function render(s) {
    const p = params(s);
    const r = M.q5(p);
    const isOpen = teacher === "open";
    const copy = isOpen ? r.openTotal : r.total;
    const ro = [
      ["Cost to copy", usd(copy / 1e6), "hi"],
      ["Share of the teacher's training cost", pct(copy / (p.C * 1e6), copy / (p.C * 1e6) < 0.01 ? 2 : 1), "gold"],
      [isOpen ? "Generating the data" : "Paying for tokens", usd((isOpen ? r.openGen : r.api) / 1e6)],
      [isOpen ? "Accounts" : "Buying accounts", isOpen ? "not needed" : usd(r.acct / 1e6)],
      ["Training the student", usd(r.train / 1e6) + " · " + num(r.gpuh) + " GPU-h"],
      ["Time to extract", isOpen ? "as fast as own GPUs" : num(r.days, 1) + " days"]
    ];
    $("#q5-ro").innerHTML = ro.map(([k, v, c]) => `<div class="ro ${c || ""}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join("");
    ladder(p, r, isOpen);
    lanes(p, r, isOpen);
    path(p, r, isOpen, copy);
  }

  /* cost ladder on a log axis */
  function ladder(p, r, isOpen) {
    const el = $("#q5-ladder");
    const items = isOpen
      ? [["Teacher's training run", p.C * 1e6, "var(--ink)"], ["Generating data on own GPUs", r.openGen, "var(--gold)"], ["Training the student", r.train, "var(--teal)"], ["Total cost to copy", r.openTotal, "var(--wine)"]]
      : [["Teacher's training run", p.C * 1e6, "var(--ink)"], ["Tokens bought from the API", r.api, "var(--gold)"], ["Accounts", Math.max(1, r.acct), "var(--slate)"], ["Training the student", r.train, "var(--teal)"], ["Total cost to copy", r.total, "var(--wine)"]];
    const cw = el.getBoundingClientRect().width, W = cw ? Math.round(Math.max(440, Math.min(760, cw * 1.1))) : 760, H = items.length * 46 + 40;
    el.setAttribute("viewBox", `0 0 ${W} ${H}`); el.innerHTML = ""; el.classList.add("chart");
    const lo = 1, hi = 1e10;
    const x = v => 230 + (Math.log10(Math.max(lo, v)) - 0) / 10 * (W - 260);
    [1, 1e2, 1e4, 1e6, 1e8, 1e10].forEach(v => {
      svg("line", { x1: x(v), x2: x(v), y1: 6, y2: H - 26, stroke: "var(--ink-08)" }, el);
      const t = svg("text", { x: x(v), y: H - 8, "text-anchor": "middle", "font-size": 12, fill: "var(--ink-60)" }, el);
      t.textContent = v >= 1e9 ? "$" + v / 1e9 + "bn" : v >= 1e6 ? "$" + v / 1e6 + "m" : v >= 1e3 ? "$" + v / 1e3 + "k" : "$" + v;
    });
    items.forEach(([l, v, c], i) => {
      const y = 12 + i * 46;
      const tl = svg("text", { x: 220, y: y + 20, "text-anchor": "end", "font-size": 13.5, fill: "var(--ink-80)", "font-weight": i === items.length - 1 ? 700 : 400 }, el); tl.textContent = l;
      const rect = svg("rect", { x: x(1), y: y + 4, height: 26, width: 0, rx: 5, fill: c }, el);
      const w = Math.max(2, x(v) - x(1));
      const vt = svg("text", { x: x(v) + 8, y: y + 22, "font-size": 13, "font-family": "Roboto Mono", fill: "var(--ink)" }, el); vt.textContent = usd(v / 1e6);
      if (RM) rect.setAttribute("width", w); else setTimeout(() => { rect.style.transition = "width .7s ease"; rect.setAttribute("width", w); }, 70 * i);
    });
  }

  /* animated extraction channel: lanes from teacher to student */
  let anim = null, dots = [];
  function lanes(p, r, isOpen) {
    const el = $("#q5-lanes");
    el.innerHTML = "";
    const W = 760, H = 230;
    el.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const tx = 90, sx = W - 90, cy = H / 2;
    const nL = isOpen ? 6 : Math.max(3, Math.min(28, Math.round(Math.log10(p.A + 1) * 6)));
    const blocked = isOpen ? 0 : Math.round(nL * p.d);
    const ys = Array.from({ length: nL }, (_, i) => 24 + i * (H - 48) / Math.max(1, nL - 1));
    const bset = new Set(); for (let k = 0; k < blocked; k++) bset.add(Math.min(nL - 1, Math.floor((k + 0.5) * nL / blocked)));
    const paths = ys.map((y, i) => {
      const d = `M${tx + 50},${cy} C${tx + 180},${cy} ${tx + 160},${y} ${W / 2},${y} S${sx - 180},${cy} ${sx - 50},${cy}`;
      const isB = bset.has(i);
      const pth = svg("path", { d, fill: "none", stroke: isB ? "rgba(194,91,91,.35)" : "rgba(154,74,112,.18)", "stroke-width": 2 }, el);
      if (isB) { const m = svg("text", { x: W / 2, y: y + 5, "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: "var(--neg)" }, el); m.textContent = "×"; }
      return { pth, isB, L: pth.getTotalLength() };
    });
    const node = (x, lab, sub, col) => {
      svg("circle", { cx: x, cy, r: 48, fill: col }, el);
      const a = svg("text", { x, y: cy - 2, "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: "#fff" }, el); a.textContent = lab;
      const b = svg("text", { x, y: cy + 16, "text-anchor": "middle", "font-size": 11.5, fill: "rgba(255,255,255,.85)" }, el); b.textContent = sub;
    };
    node(tx, "Teacher", isOpen ? "open weights" : "closed API", isOpen ? "var(--teal)" : "var(--ink)");
    node(sx, "Student", num(p.N, 0) + "B active", "var(--wine)");
    const cap = svg("text", { x: W / 2, y: H - 4, "text-anchor": "middle", "font-size": 12, fill: "var(--ink-60)" }, el);
    cap.textContent = isOpen ? "Traces generated on own GPUs: no accounts, no bans" : `${num(nL)} lanes stand for ${num(p.A)} accounts; ${blocked} blocked by detection`;
    dots = [];
    paths.forEach(pp => { const k = pp.isB ? 2 : 4; for (let i = 0; i < k; i++) dots.push({ pp, s: Math.random(), el: svg("circle", { r: 3.5, fill: pp.isB ? "var(--neg)" : "var(--gold)" }, el) }); });
    if (anim) cancelAnimationFrame(anim);
    const speed = 0.0018 + Math.min(0.004, Math.log10(p.rl + 1) * 0.0012);
    let last = performance.now();
    const step = now => {
      const dt = Math.min(50, now - last); last = now;
      dots.forEach(d => {
        d.s += speed * dt * 0.06;
        const lim = d.pp.isB ? 0.5 : 1;
        if (d.s > lim) d.s = 0;
        const pt = d.pp.pth.getPointAtLength(d.s * d.pp.L);
        d.el.setAttribute("cx", pt.x); d.el.setAttribute("cy", pt.y);
        d.el.setAttribute("opacity", d.pp.isB && d.s > 0.42 ? (0.5 - d.s) * 12 : 1);
      });
      if (!RM && $("#distil").classList.contains("active")) anim = requestAnimationFrame(step); else anim = null;
    };
    anim = requestAnimationFrame(step);
  }

  function path(p, r, isOpen, copy) {
    const share = copy / (p.C * 1e6);
    let t = `<div class="h">What your settings mean</div>`;
    if (isOpen) {
      t += `Generating ${num(p.E / 1e6, 2)} million traces from an open-weight teacher on Indian GPUs at the IndiaAI rate costs about <b>${usd(r.openGen / 1e6)}</b>, and training a ${num(p.N, 0)}-billion-parameter student about <b>${usd(r.train / 1e6)}</b>. Together that is <b>${inr(copy * fx.INR)}</b>. `;
      t += `This route needs no accounts, breaches no terms of service where the teacher's licence allows it, and is outside the reach of any API rule. It is the lowest-cost and lowest-risk way for an Indian lab to build a domain or Indian-language model from a stronger one.`;
    } else {
      t += `Copying a teacher's skills through its API costs about <b>${usd(copy / 1e6)}</b>, or <b>${pct(share, share < 0.01 ? 2 : 1)}</b> of the ${usd(p.C)} it cost to train. `;
      t += r.acct > r.api ? `Accounts are now the largest cost, which makes identity checks on API customers the lever that matters. ` : `Token charges are the largest cost; price alone does little to deter a lab with millions of dollars to spend. `;
      t += `At ${num(p.rl)} exchanges per account per day, extraction takes about <b>${num(r.days, 1)} days</b>, much shorter than the four-month open-weight lag that defines a frontier model's premium window in Question 1. `;
      t += `Chip export controls limit how large a student can be trained and served. They do not reach the API traffic that carries the skills.`;
    }
    $("#q5-path").innerHTML = t;
  }

  T.onTab("distil", () => render(ctl.state));
  render(ctl.state);
})();

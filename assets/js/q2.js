/* Question 2: script premium and the rent-or-adapt decision. */
(function () {
  const { $, $$, svg, h, inr, num, pct, fx, frame, line, text, RM } = T;
  const F = window.FERT;
  const D = DEF.Q2D;
  const TOKS = F.tok.concat(["Average of four"]);
  const ratio = (lang, tokIdx) => {
    if (lang === "English") return 1;
    const row = F.table[lang];
    return tokIdx >= 4 ? row.reduce((a, b) => a + b, 0) / 4 : row[tokIdx];
  };

  /* ---------------- token visual ---------------- */
  let tokSel = 4;
  const seg = $("#tok-seg");
  TOKS.forEach((t, i) => {
    const b = h("button", { type: "button" }, t);
    if (i === tokSel) b.classList.add("on");
    b.addEventListener("click", () => { tokSel = i; $$("button", seg).forEach(x => x.classList.remove("on")); b.classList.add("on"); drawTokens(); });
    seg.appendChild(b);
  });
  function drawTokens() {
    const host = $("#tok-rows"); host.innerHTML = "";
    const langs = ["English"].concat(F.langs);
    langs.forEach((lang, li) => {
      const r = ratio(lang, tokSel);
      const n = Math.round(F.enTokens * r);
      const row = h("div", { class: "tokrow" });
      const sub = lang === "English" ? "baseline" : `${num(r, 2)}× English · accuracy −${F.drop[lang]} pts`;
      row.innerHTML = `<div class="name">${lang}<small>${sub}</small></div><div class="blocks"></div><div class="cnt">${n}</div><div class="q" lang="${lang === "Hindi" ? "hi" : lang === "Bengali" ? "bn" : lang === "Marathi" ? "mr" : lang === "Tamil" ? "ta" : lang === "Telugu" ? "te" : "en"}">${F.sample[lang]}</div>`;
      const bl = row.querySelector(".blocks");
      for (let i = 0; i < n; i++) {
        const b = document.createElement("i");
        if (lang === "English") b.className = "en";
        b.style.animationDelay = RM ? "0s" : (li * 60 + i * 9) + "ms";
        bl.appendChild(b);
      }
      host.appendChild(row);
    });
  }

  /* ---------------- lab panel ---------------- */
  const host = $("#q2-ctl");
  const ctl = T.controls(host, [
    { key: "lang", type: "select", label: "Language of the service", value: "Telugu", options: ["English"].concat(F.langs).map(l => ({ v: l, l })) },
    { key: "tok", type: "select", num: true, label: "Tokenizer of the API model", value: "4", options: TOKS.map((t, i) => ({ v: String(i), l: t })), help: "Measured in IndicDBBench. Closed frontier models use other tokenizers; measure the one you plan to buy." },
    { key: "Q", label: "Queries per month", min: 10000, max: 5e7, value: D.Q, log: true, fmt: v => fmtQ(v) },
    { key: "q", label: "Tokens per query, if asked in English", min: 300, max: 10000, value: D.q, log: true, fmt: v => num(v) + " tokens", help: "Input plus output. A short chat turn is about 1,500; a long document summary can be 6,000 or more." },
    { key: "p", label: "API price, blended", min: 0.1, max: 20, value: D.p, log: true, fmt: v => "$" + num(v, 2) + " / million tokens", help: "Median across 227 models is about $0.75 in and $3.00 out per million tokens (BenchLM)." },
    { key: "rate", label: "GPU-hour price for self-hosting", min: 40, max: 400, step: 1, value: D.rate, fmt: v => "₹" + v, help: "₹92 is the IndiaAI rate for an H100. Market rates are about ₹250–300." },
    { key: "tput", label: "Serving throughput per GPU", min: 300, max: 10000, value: D.tput, log: true, fmt: v => num(v) + " tokens/s", help: "Assumption for a mid-sized open-weight model with batching." },
    { key: "fa", label: "Token ratio after adaptation", min: 1, max: 4, step: 0.05, value: D.fa, fmt: v => num(v, 2) + "×", help: "Assumption. Extending the tokenizer with Indic vocabulary brings the ratio towards 1." },
    { key: "A", label: "One-time adaptation cost", min: 2e6, max: 2e8, value: D.A, log: true, fmt: v => inr(v), help: "Tokenizer extension, Indian-language data, fine-tuning, evaluation." },
    { key: "k", label: "Yearly price fall (for script lag)", min: 2, max: 40, step: 0.5, value: D.k, fmt: v => num(v, 1) + "×" }
  ], render);

  const pre = T.presets($("#q2-presets"), [
    { label: "Telugu grievance helpline, 1.5m/month", v: { lang: "Telugu", Q: 1.5e6, q: 1500 } },
    { label: "Hindi farm advisory, 4m/month", v: { lang: "Hindi", Q: 4e6, q: 1200 } },
    { label: "Tamil court summaries, 50k long documents", v: { lang: "Tamil", Q: 50000, q: 8000 } },
    { label: "Hinglish shopping support, 2m/month", v: { lang: "Hinglish", Q: 2e6, q: 1500 } },
    { label: "English legal research, 200k/month", v: { lang: "English", Q: 2e5, q: 4000 } }
  ], p => ctl.set(p.v));

  function params(s) { return Object.assign({}, D, s, { f: ratio(s.lang, s.tok), fx: fx.INR }); }

  function render(s, key) {
    if (key) pre.clear();
    const p = params(s);
    const r = M.q2(p);
    const ro = [
      ["Token ratio vs English", num(p.f, 2) + "×", "hi"],
      ["API cost per month", inr(r.api)],
      ["Same service in English", inr(r.en)],
      ["Adapted model, self-hosted", inr(r.self), "gold"],
      ["Break-even volume", isFinite(r.be) ? fmtQ(r.be) + "/mo" : "never"],
      ["Script lag", num(r.lag, 1) + " months"]
    ];
    $("#q2-ro").innerHTML = ro.map(([k, v, c]) => `<div class="ro ${c || ""}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join("");
    chart(p, r);
    path(p, r, s);
  }

  function chart(p, r) {
    const el = $("#q2-chart");
    const xs = [1e4, 5e7];
    const ys = [];
    const N = 80;
    const sEn = [], sApi = [], sSelf = [];
    for (let i = 0; i <= N; i++) {
      const Q = xs[0] * Math.pow(xs[1] / xs[0], i / N);
      sEn.push([Q, r.enCost(Q)]); sApi.push([Q, r.apiCost(Q)]); sSelf.push([Q, r.selfCost(Q)]);
    }
    const all = sEn.concat(sApi, sSelf).map(d => d[1]);
    const ymin = Math.max(1e3, Math.min(...all)), ymax = Math.max(...all);
    const f = frame(el, { W: 760, H: 340, x: xs, y: [ymin, ymax * 1.2], xlog: true, ylog: true, m: { l: 74, r: 20, t: 26, b: 44 }, xlabel: "Queries per month (log scale)", ylabel: "Cost per month (log scale)", xfmt: v => v >= 1e6 ? (v / 1e6) + "m" : (v / 1e3) + "k", yfmt: v => v >= 1e7 ? "₹" + (v / 1e7) + " cr" : v >= 1e5 ? "₹" + (v / 1e5) + " lakh" : "₹" + (v / 1e3) + "k", xticks: [1e4, 1e5, 1e6, 1e7], yticks: T.logTicks(ymin, ymax * 1.2).filter((v, i, a) => a.length < 8 || String(v)[0] === "1") });
    // shaded region where adapting is cheaper
    if (isFinite(r.be) && r.be < xs[1]) {
      svg("rect", { x: f.x(Math.max(r.be, xs[0])), y: f.m.t, width: f.x(xs[1]) - f.x(Math.max(r.be, xs[0])), height: f.H - f.m.b - f.m.t, fill: "rgba(241,162,34,0.10)" }, f.g);
      text(f, f.x(Math.max(r.be, xs[0])) + 8, f.m.t + 16, "Adapting is cheaper", { "font-size": 12.5, fill: "var(--gold-dark)", "font-weight": 600 });
    }
    const l1 = line(f, sEn, { stroke: "var(--teal)", "stroke-dasharray": "6 5" });
    const l2 = line(f, sApi, { stroke: "var(--wine)", "stroke-width": 3 });
    const l3 = line(f, sSelf, { stroke: "var(--gold)", "stroke-width": 3 });
    [l1, l2, l3].forEach((l, i) => setTimeout(() => T.drawIn(l, 600), i * 120));
    // current volume marker
    svg("line", { x1: f.x(p.Q), x2: f.x(p.Q), y1: f.m.t, y2: f.H - f.m.b, stroke: "var(--ink)", "stroke-width": 1.2, "stroke-dasharray": "3 4" }, f.g);
    text(f, f.x(p.Q) + 5, f.H - f.m.b - 8, "your volume", { "font-size": 12, fill: "var(--ink-80)" });
    [[r.api, "var(--wine)"], [r.self, "var(--gold)"], [r.en, "var(--teal)"]].forEach(([v, c]) => svg("circle", { cx: f.x(p.Q), cy: f.y(v), r: 5.5, fill: c, stroke: "#fff", "stroke-width": 2 }, f.g));
    if (isFinite(r.be) && r.be > xs[0] && r.be < xs[1]) {
      const c = svg("circle", { cx: f.x(r.be), cy: f.y(r.apiCost(r.be)), r: 8, fill: "none", stroke: "var(--ink)", "stroke-width": 2 }, f.g);
      if (!RM) { const a = svg("animate", { attributeName: "r", values: "6;13;6", dur: "1.6s", repeatCount: "indefinite" }, c); }
      text(f, f.x(r.be) - 8, f.y(r.apiCost(r.be)) - 14, "break-even " + fmtQ(r.be), { "font-size": 12.5, "font-weight": 600, fill: "var(--ink)", "text-anchor": "end" });
    }
  }

  function path(p, r, s) {
    let t = `<div class="h">What this setting implies</div>`;
    if (s.lang === "English") {
      t += `In English there is no script premium. At ${fmtQ(s.Q)} queries a month the API costs <b>${inr(r.api)}</b> and an adapted self-hosted model <b>${inr(r.self)}</b>. `;
      t += isFinite(r.be) ? `Self-hosting becomes cheaper above about <b>${fmtQ(r.be)}</b> queries a month. ` : `Self-hosting does not become cheaper at any volume on these settings. `;
      t += `For most English services below that volume, renting an API is the lower-cost path.`;
    } else {
      t += `${s.tok >= 4 ? "Averaged over the four tokenizers measured" : "Under the " + TOKS[s.tok] + " tokenizer"}, a ${s.lang} query uses <b>${num(p.f, 2)} times</b> the tokens of the same query in English. At ${fmtQ(s.Q)} queries a month that costs <b>${inr(r.api)}</b> through an API, against ${inr(r.en)} for the same service in English: a premium of <b>${inr(r.premium1k)}</b> per 1,000 queries. `;
      t += `At a ${num(s.k, 0)}-fold yearly price fall, ${s.lang} users pay what English users paid <b>${num(r.lag, 1)} months</b> earlier. `;
      if (isFinite(r.be)) {
        t += `Adapting an open-weight model to a ratio of ${num(s.fa, 2)} becomes cheaper above <b>${fmtQ(r.be)}</b> queries a month, against ${isFinite(r.beEn) ? fmtQ(r.beEn) : "no volume"} for an English service. `;
        t += s.Q >= r.be ? `This service is above the threshold: adapting saves about <b>${inr((r.api - r.self) * 12)}</b> a year, before weighing accuracy and the team needed to run it.` : `This service is below the threshold: renting is cheaper unless residency, latency or offline use require self-hosting.`;
      } else t += `Adapting does not become cheaper at any volume on these settings.`;
      t += ` On IndicDBBench, ${s.lang} questions were answered ${F.drop[s.lang]} points less accurately than English ones.`;
    }
    $("#q2-path").innerHTML = t;
  }

  T.onTab("script", () => { drawTokens(); render(ctl.state); });
  drawTokens();
  render(ctl.state);
})();

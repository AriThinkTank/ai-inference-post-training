/* Recommendations: findings linked to recommendations, plus the data register on the Method tab. */
(function () {
  const { $, $$, svg, h, RM } = T;
  const a = M.q1(DEF.Q1D);
  const te = M.q2(Object.assign({}, DEF.Q2D, { f: 6.04 }));
  const en = M.q2(Object.assign({}, DEF.Q2D, { f: 1 }));
  const q4b = { allow: { CN: false, US: true, EU: true }, freeze: { CN: false, US: false, EU: false }, india: 0, pace: 15.5, t: 0 };
  const q4p = M.q4(q4b, OPEN);
  const q4f = M.q4(Object.assign({}, q4b, { freeze: { CN: false, US: true, EU: false }, t: 2 }), OPEN);

  /* exposure table for the burst simulation, on the Method tab */
  const et = document.querySelector("#bu-edges tbody");
  if (et) {
    const nm = {}; BURST.nodes.forEach(n => nm[n.id] = n.l);
    BURST.edges.forEach(([d, c, amt, kind, src]) => {
      const s = SRC[src];
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${nm[d]}</td><td>${nm[c]}</td><td class="num">${T.usd(amt * 1000)}</td><td>${kind}</td><td>${s ? `<a href="${s.u}" target="_blank" rel="noopener">${s.t}</a> <span class="g g-${s.g}">${s.g}</span>` : `Our estimate <span class="g g-own">own</span>`}</td>`;
      et.appendChild(tr);
    });
  }

  const F = [
    { id: "F1", tab: "shelf", h: "A trained capability's price halves in about " + T.num(a.half, 1) + " months", p: "Open-weight models match the frontier within about 4 months. A model launched behind the frontier cannot repay its training run by selling general capability." },
    { id: "F2", tab: "script", h: "Indian scripts cost 2.6 to 8.7 times as many tokens as English", p: "Answers are also less accurate, by up to 12.8 points in Telugu. The premium depends as much on the model family as on the language." },
    { id: "F3", tab: "script", h: "Language and volume decide whether to rent or adapt", p: "At default settings a Telugu service saves by adapting above about " + fmtQ(te.be) + " queries a month; an English service only above about " + fmtQ(en.be) + "." },
    { id: "F4", tab: "silicon", h: "A correction helps renters and hurts owners and their lenders", p: "Index-linked buyers gain GPU-hours. GPUs bought with debt at 2026 prices lose value, and loans secured on them can go under water within one or two years." },
    { id: "F5", tab: "openw", h: "Excluding Chinese open weights costs about " + T.num(q4p.penalty, 0) + " months of capability", p: "The strongest open models are Chinese. If US publishers also stopped releasing, Indian builders limited to non-Chinese weights would be about " + T.num(q4f.monthsOk, 0) + " months behind the frontier by 2028." },
    { id: "F6", tab: "distil", h: "Copying a frontier model through its API costs well under 1% of building it", p: "Export controls on chips and remote access do not reach API traffic. Account costs, raised by identity checks, are the lever that matters. Distilling from an open teacher costs Indian labs a few lakh rupees." },
    { id: "F7", tab: "burst", h: "A burst would hit lenders and data-centre builders hardest, and India mostly as a buyer", p: "Losses travel from labs through contracts and loans. GPU rents fall, which helps renters. Yotta and its state-owned lender are India's main direct exposure." },
    { id: "F9", tab: "memory", h: "AI is taking the wafers that phones and cars need", p: "HBM uses about three times the wafer per bit of ordinary memory. Memory prices quadrupled in a year, memory is close to half a budget phone's cost, and Indian budget phone sales fell 45%. A correction would flip this into a glut." },
    { id: "F8", tab: "pathways", h: "Adoption speed and revenue cover decide the pathway", p: "Both can be measured every quarter, which makes them usable as triggers for Indian commitments." }
  ];
  const R = [
    { id: "R1", from: ["F1", "F2"], h: "Fund Indian foundation models on what open weights lack", p: "Tie IndiaAI model grants to measured gains over the best open-weight model on Indian-language tasks, such as token ratio and accuracy, published by scheduled language. Keep the open-weight requirement.", who: "IndiaAI Mission", g: "Narrows Goswami (2026) 9.2" },
    { id: "R2", from: ["F2"], h: "Publish a script-premium index and an open Indic tokenizer", p: "Measure token ratios and accuracy gaps for widely used APIs and open models, by language, every quarter. Release an openly licensed tokenizer for Indian scripts on AIKosh for anyone adapting a model.", who: "IndiaAI (AIKosh) with Indian research groups", g: "New" },
    { id: "R3", from: ["F2", "F3"], h: "Buy AI services by cost per answer in the user's language", p: "Public tenders for AI services should price per answered query in the language served, and require a rent-or-adapt assessment for services above about half a million queries a month.", who: "MeitY and state IT departments", g: "Extends Goswami (2026) 9.4" },
    { id: "R4", from: ["F4", "F7", "F8"], h: "Buy GPU-hours on index-linked, short-tenor contracts", p: "Link IndiaAI compute rates to a published market index and re-auction at least yearly. When market prices fall, as they would after a burst, the Mission's rates fall with them.", who: "IndiaAI Mission compute pillar", g: "Specifies Goswami (2026) 9.1" },
    { id: "R5", from: ["F4", "F7"], h: "Match GPU-secured loan tenors to the GPU's earning life", p: "Public lenders should keep GPU-secured loans within four to five years and test them against a correction in rents. Equity should absorb the first loss.", who: "IIFCL and the RBI", g: "New" },
    { id: "R6", from: ["F8", "F1"], h: "Time compute commitments to published indicators", p: "Track adoption of AI in Indian firms and government, and the global ratio of AI revenue to capital spending. Scale commitments up or down when they cross preset thresholds.", who: "MeitY and NITI Aayog", g: "Applies Goswami (2026) conclusion" },
    { id: "R7", from: ["F5", "F1"], h: "Vet open weights by use and risk, and avoid blanket origin bans", p: "Keep a public register of open models tested for security and behaviour, approved for specific uses. Fund an Indian open model family that stays close to the best non-Chinese models and leads them on Indian languages.", who: "MeitY and CERT-In", g: "New" },
    { id: "R8", from: ["F6", "F2"], h: "Build Indian students from open teachers, and secure API access", p: "Fund distillation of Indian-language and domain models from open-weight teachers whose licences allow it. In the US–India technology dialogue, seek treatment of Indian users as trusted for API and cloud access, ahead of any rule that makes API access an export.", who: "IndiaAI Mission and MEA", g: "New" },
    { id: "R10", from: ["F9", "F7"], h: "Help device makers ride out memory price swings", p: "Let firms in India's electronics incentive schemes pool memory purchases on longer contracts, and keep a modest strategic stock of common memory parts. The aim is to stop a memory spike from wiping out the budget segment again.", who: "MeitY and the electronics industry", g: "New" },
    { id: "R11", from: ["F9", "F5"], h: "Decide India's rules on Chinese memory before a split market forces them", p: "Set out now whether Chinese memory may be used in devices sold in India, and how exporters will certify memory origin for restricted markets. Pursue advanced packaging for HBM at Sanand and beyond, the part of memory where India can add value.", who: "MeitY, the India Semiconductor Mission and MEA", g: "New" },
    { id: "R9", from: ["F7"], h: "Prepare a burst plan before it is needed", p: "Set out in advance how the Mission would buy distressed compute on short contracts and how researchers released by failed labs could move to Indian institutions. Keep public AI demand, such as AI in public services, funded through a downturn.", who: "MeitY and the IndiaAI Mission", g: "Extends Goswami (2026) 9.3" }
  ];

  const fc = $("#flow-f"), rc = $("#flow-r"), linksEl = $("#flow-links"), flow = $("#flow");
  if (!fc) return;
  const nodes = {};
  F.forEach(f => { const d = h("div", { class: "fnode", tabindex: 0, role: "button" }, `<div class="id">${f.id} · finding</div><h4>${f.h}</h4><p>${f.p}</p><a href="#${f.tab}" data-go="${f.tab}" class="small">Test it →</a>`); fc.appendChild(d); nodes[f.id] = d; d.addEventListener("click", e => { if (!e.target.closest("a")) focus(f.id); }); });
  R.forEach(r => { const d = h("div", { class: "fnode", tabindex: 0, role: "button" }, `<div class="id">${r.id} · recommendation · <span class="muted">${r.g}</span></div><h4>${r.h}</h4><p>${r.p}</p><span class="who">${r.who}</span>`); rc.appendChild(d); nodes[r.id] = d; d.addEventListener("click", () => focus(r.id)); });

  let paths = [];
  function drawLinks() {
    linksEl.innerHTML = "";
    paths = [];
    if (window.innerWidth <= 860) return;
    const box = flow.getBoundingClientRect();
    R.forEach(r => r.from.forEach(fid => {
      const a = nodes[fid].getBoundingClientRect(), b = nodes[r.id].getBoundingClientRect();
      const x0 = a.right - box.left, y0 = a.top + a.height / 2 - box.top, x1 = b.left - box.left, y1 = b.top + b.height / 2 - box.top;
      const mx = (x0 + x1) / 2;
      const p = svg("path", { d: `M${x0},${y0} C${mx},${y0} ${mx},${y1} ${x1},${y1}`, fill: "none", stroke: "rgba(154,74,112,.35)", "stroke-width": 2, "stroke-dasharray": "6 6" }, linksEl);
      paths.push({ p, f: fid, r: r.id });
    }));
  }
  let off = 0;
  (function anim() { off -= 0.5; paths.forEach(x => x.p.setAttribute("stroke-dashoffset", off)); if (!RM) requestAnimationFrame(anim); })();

  function focus(id) {
    const rel = new Set([id]);
    R.forEach(r => { if (r.id === id) r.from.forEach(f => rel.add(f)); if (r.from.includes(id)) rel.add(r.id); });
    const same = nodes[id].dataset.sel === "1"; // clicking the selected node again clears the selection
    Object.keys(nodes).forEach(k => { nodes[k].classList.toggle("on", rel.has(k) && !same); nodes[k].classList.toggle("dim", !rel.has(k) && !same); nodes[k].dataset.sel = k === id && !same ? "1" : ""; });
    paths.forEach(x => { const on = !same && rel.has(x.f) && rel.has(x.r) && (x.f === id || x.r === id); x.p.setAttribute("stroke", on ? "var(--wine)" : same ? "rgba(154,74,112,.35)" : "rgba(154,74,112,.10)"); x.p.setAttribute("stroke-width", on ? 3 : 2); });
  }
  T.onTab("recs", () => requestAnimationFrame(drawLinks));
  window.addEventListener("resize", () => { if ($("#recs").classList.contains("active")) drawLinks(); });

  /* ---------------- data register ---------------- */
  const tb = $("#reg tbody");
  function rows(q) {
    q = (q || "").toLowerCase();
    tb.innerHTML = "";
    window.REGISTER.forEach(r => {
      const s = window.SRC[r[3]];
      const hay = (r.join(" ") + " " + s.t).toLowerCase();
      if (q && !hay.includes(q)) return;
      const tr = h("tr", {}, `<td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td><a href="${s.u}" target="_blank" rel="noopener">${s.t}</a> <span class="g g-${s.g}">${s.g}</span></td>`);
      tb.appendChild(tr);
    });
  }
  rows();
  $("#reg-q").addEventListener("input", e => rows(e.target.value));
  $("#reg-csv").addEventListener("click", () => {
    const esc = v => '"' + String(v).replace(/"/g, '""') + '"';
    const lines = [["quantity", "value", "used_in", "source", "url", "grade"].join(",")].concat(window.REGISTER.map(r => { const s = window.SRC[r[3]]; return [r[0], r[1], r[2], s.t, s.u, s.g].map(esc).join(","); }));
    const blob = new Blob(["﻿" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "shelf-life-script-silicon-data.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
})();

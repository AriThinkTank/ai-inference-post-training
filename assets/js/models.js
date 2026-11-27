/* The four models, as pure functions. Every widget and every number quoted in the text
   comes from these functions, so the prose and the charts cannot drift apart. */
(function (root) {
  const ln = Math.log, exp = Math.exp;

  /* ------------------------------------------------------------------
     Q1  Shelf life of a trained model
     C   training cost ($m)
     k   yearly fall in price of a fixed capability (x per year)
     L   months until an open-weight model matches it (measured from frontier release)
     b   months the model is behind the frontier when it launches
     T   months until the lab replaces it with its own next model
     m   gross margin while ahead of open weights (premium margin)
     mc  gross margin once open weights match it (commodity margin)
     ------------------------------------------------------------------ */
  function q1(p) {
    const d = ln(p.k) / 12;                         // monthly decay rate of price
    const W = Math.max(0, Math.min(p.T, p.L - p.b)); // premium window, months
    const A = p.m * (1 - exp(-d * W)) / d;          // gross profit per $1 of launch revenue, premium window
    const B = p.mc * (exp(-d * W) - exp(-d * p.T)) / d; // gross profit after open weights catch up
    const br = A + B;
    const R0 = br > 0 ? p.C / br : Infinity;        // launch-month revenue needed ($m)
    const life = R0 * (1 - exp(-d * p.T)) / d;      // lifetime revenue ($m)
    return {
      d, W, A, B, R0, life,
      half: ln(2) / d,
      annual: R0 * 12,
      shareW: br > 0 ? A / br : 0,
      next: (p.g || 3.5) * R0,
      curve: t => R0 * exp(-d * t)
    };
  }

  /* ------------------------------------------------------------------
     Q2  Script premium and the rent-or-adapt decision
     Q    queries per month
     q    tokens per query in English (input + output)
     f    token fertility of the language under the API model's tokenizer
     fa   fertility after adapting an open model with an Indic tokenizer
     p    blended API price, $ per million tokens
     fx   rupees per dollar
     rate rupees per GPU-hour
     tput tokens per second per GPU
     u    utilisation of self-hosted GPUs
     A    one-time adaptation cost (rupees)
     n    months over which adaptation is amortised
     G    minimum GPUs kept running (redundancy)
     ------------------------------------------------------------------ */
  function q2(p) {
    const G = p.G || 2;
    const unitApi = p.q * p.f * p.p * p.fx / 1e6;          // ₹ per query, API, this language
    const unitEn = p.q * 1 * p.p * p.fx / 1e6;             // ₹ per query, API, English
    const unitSelf = p.q * p.fa / (p.tput * 3600 * p.u) * p.rate; // ₹ per query, self-hosted, above the floor
    const floor = G * 730 * p.rate;                         // ₹ per month to keep minimum GPUs on
    const amort = p.A / p.n;
    const selfCost = Q => Math.max(floor, Q * unitSelf) + amort;
    const apiCost = Q => Q * unitApi;
    const enCost = Q => Q * unitEn;
    function breakEven(unit) {
      const Qa = (floor + amort) / unit;                   // crossing in the floor regime
      if (Qa * unitSelf <= floor) return Qa;
      if (unit <= unitSelf) return Infinity;
      return amort / (unit - unitSelf);
    }
    return {
      unitApi, unitEn, unitSelf, floor, amort,
      api: apiCost(p.Q), en: enCost(p.Q), self: selfCost(p.Q),
      be: breakEven(unitApi), beEn: breakEven(unitEn),
      premium1k: (unitApi - unitEn) * 1000,
      lag: 12 * ln(p.f) / ln(p.k || 10),
      selfCost, apiCost, enCost
    };
  }

  /* ------------------------------------------------------------------
     Q3  Who holds the GPU when the price moves
     K     capex per GPU, GPU + server + network share ($)
     P0    rental price in year 1 ($ per GPU-hour)
     d     yearly fall in rental price
     s     one-time fall in year 2 (the correction)
     u     utilisation
     o     operating cost per used hour, power + colocation ($)
     r     interest / discount rate
     N     economic life in years
     tau   loan tenor in years
     ltv   loan-to-cost ratio
     B     buyer budget (₹ crore) spread over three years
     ------------------------------------------------------------------ */
  function price(p, y) { return p.P0 * Math.pow(1 - p.d, y - 1) * (y >= 2 ? (1 - p.s) : 1); }
  function q3(p) {
    const H = 8760 * p.u;
    const years = [];
    let npv = -p.K, cum = 0, pay = null, coef = 0, opx = 0;
    for (let y = 1; y <= p.N; y++) {
      const P = price(p, y);
      const cf = Math.max(0, H * (P - p.o));
      const disc = Math.pow(1 + p.r, y);
      npv += cf / disc; cum += cf;
      if (pay === null && cum >= p.K) pay = y - 1 + (p.K - (cum - cf)) / cf;
      coef += H * (P / p.P0) / disc; opx += H * p.o / disc;
      years.push({ y, P, cf, cum });
    }
    const beP0 = (p.K + opx) / coef; // approximate: ignores the max(0,…) floor
    // collateral value at end of year t = PV of remaining cash flows
    const coll = [], bal = [];
    const L0 = p.ltv * p.K;
    const ann = p.r > 0 ? L0 * p.r / (1 - Math.pow(1 + p.r, -p.tau)) : L0 / p.tau;
    let under = null;
    for (let t = 0; t <= Math.max(p.N, p.tau); t++) {
      let v = 0;
      for (let y = t + 1; y <= p.N; y++) v += years[y - 1].cf / Math.pow(1 + p.r, y - t);
      const b = t >= p.tau ? 0 : L0 * Math.pow(1 + p.r, t) - ann * (Math.pow(1 + p.r, t) - 1) / p.r;
      coll.push([t, v]); bal.push([t, Math.max(0, b)]);
      if (under === null && b > v + 1 && t > 0) under = t;
    }
    // buyer: budget over three years, index-linked vs fixed at P0
    const per = p.B * 1e7 / 3;
    let hf = 0; for (let y = 1; y <= 3; y++) hf += per / (price(p, y) * p.fx);
    const hx = p.B * 1e7 / (p.P0 * p.fx);
    return { years, npv, npvPct: npv / p.K, pay, beP0, coll, bal, under, hoursFloat: hf, hoursFixed: hx, buyerGain: hf / hx - 1 };
  }

  /* ------------------------------------------------------------------
     Simulator: the investment cycle as a stock-and-flow model,
     after the causal loops in Goswami (2026): R1 speculative boom,
     R2 demand and adoption, B1 revenue-capex gap, B2 efficiency.
     Quarterly steps from Q4 2026 to Q4 2032.
     ------------------------------------------------------------------ */
  const SIM0 = { t0: 2026.75, steps: 24, dt: 0.25, rev0: 200, capex0: 730, A0: 0.18 };
  function simInit(p) {
    return { t: SIM0.t0, A: SIM0.A0, cap: 1, conf: 1, K: 1, capex: SIM0.capex0, rev: SIM0.rev0, P: 1, peakCapex: SIM0.capex0, minConf: 1, minConfT: SIM0.t0, hist: [] };
  }
  function simStep(s, p) {
    const dt = SIM0.dt, yrs = s.t - SIM0.t0;
    // capability (exogenous growth chosen by the user)
    const cap = s.cap * Math.pow(1 + p.g, dt);
    // adoption: logistic, faster when compute is cheaper
    const aff = Math.pow(Math.max(0.2, s.P), -0.35);
    const A = Math.min(0.98, s.A + p.s * aff * s.A * (1 - s.A) * dt);
    // revenue: adoption times value per user, which rises with capability
    const rev = SIM0.rev0 * (A / SIM0.A0) * Math.pow(cap, 0.35);
    const revG = Math.pow(rev / s.rev, 1 / dt) - 1;
    // capex: grows while confidence is above a threshold (R1, the prisoner's dilemma reflex),
    // with circular financing adding spending that no end customer has paid for
    const gCapex = p.beta * 0.3 * (s.conf - 0.6) + 0.4 * p.circ - (s.conf < 0.6 ? 0.3 : 0);
    const capex = Math.max(120, s.capex * (1 + gCapex * dt));
    // confidence: rises when revenue covers more of capex than investors require (B1)
    const cover = rev / capex;
    const req = Math.min(0.75, 0.27 + 0.08 * yrs);
    let dconf = 1.5 * (cover - req) + 0.2 * (Math.min(revG, 1.5) - 0.35) - 0.8 * p.circ * Math.max(0, req - cover);
    if (s.conf < 0.7) dconf -= 0.3;                // distress feeds on itself (B3)
    const conf = Math.max(0.15, Math.min(1.3, s.conf + dconf * dt));
    // compute capacity: capex buys more each year as hardware improves; old capacity retires
    const add = 0.42 * (capex / SIM0.capex0) * Math.pow(1.4, yrs) * (1 - p.grid) * dt;
    const K = s.K + add - 0.14 * s.K * dt;
    // compute demand: tracks revenue, less efficiency gains (B2)
    const D = (rev / SIM0.rev0) * Math.pow(1 - p.e, yrs + dt);
    // GPU-hour price index for a fixed-spec GPU: tightness, and newer chips pushing older ones down
    const P = Math.max(0.08, Math.pow(D / K, 0.8) * Math.pow(0.88, yrs + dt));
    const n = { t: s.t + dt, A, cap, conf, K, capex, rev, P, D, cover, req, util: Math.min(0.95, 0.72 * D / K) };
    n.peakCapex = Math.max(s.peakCapex, capex);
    n.minConf = Math.min(s.minConf, conf); n.minConfT = conf < s.minConf ? n.t : s.minConfT;
    n.hist = s.hist.concat([n]);
    return n;
  }
  function simRun(p) {
    let s = simInit(p);
    for (let i = 0; i < SIM0.steps; i++) s = simStep(s, p);
    return s;
  }
  function simClassify(s, p) {
    const yrs = s.t - SIM0.t0;
    const capG = Math.pow(s.cap, 1 / yrs) - 1;
    const capHigh = capG >= 0.25;
    const revOK = s.cover >= s.req * 0.85 && s.conf >= 0.8;
    const crashed = s.minConf < 0.5 || s.capex < 0.65 * s.peakCapex;
    let q;
    if (crashed) q = capHigh ? "II" : "IV";
    else if (capHigh && revOK) q = "I"; else if (capHigh) q = "II"; else if (revOK) q = "III"; else q = "IV";
    const strained = !crashed && s.conf < 0.85;
    return { q, capG, revOK, crashed, strained };
  }

  /* ------------------------------------------------------------------
     Q4  Open weights: the origin penalty
     allow  {CN,US,EU} true if usable
     freeze {CN,US,EU} true if that origin stops releasing
     india  ECI of an Indian open model, or 0 for none
     pace   ECI points the frontier gains per year
     t      years after the May 2026 snapshot
     ------------------------------------------------------------------ */
  function q4(p, OPEN) {
    const F = OPEN.frontier.eci + p.pace * p.t;
    const at = c => OPEN.origins[c].eci + (p.freeze[c] ? 0 : p.pace * p.t);
    let bestAll = -Infinity, bestOk = -Infinity, bestOkC = null, bestAllC = null;
    Object.keys(OPEN.origins).forEach(c => {
      const v = at(c);
      if (v > bestAll) { bestAll = v; bestAllC = c; }
      if (p.allow[c] && v > bestOk) { bestOk = v; bestOkC = c; }
    });
    if (p.india > 0) {
      const v = p.india + (p.indiaFreeze ? 0 : p.pace * p.t);
      if (v > bestAll) { bestAll = v; bestAllC = "IN"; }
      if (v > bestOk) { bestOk = v; bestOkC = "IN"; }
    }
    const m = pts => isFinite(pts) ? pts / p.pace * 12 : Infinity;
    return { F, bestAll, bestOk, bestOkC, bestAllC, gapAll: F - bestAll, gapOk: F - bestOk, monthsAll: m(F - bestAll), monthsOk: m(F - bestOk), penalty: m(bestAll - bestOk), at };
  }

  /* ------------------------------------------------------------------
     Q5  Distillation: the cost of copying through an API
     E exchanges; tin, tout tokens per exchange; pin, pout $ per million tokens
     A accounts used; cA $ cost per account (fraud, KYC evasion); d share banned before use
     rl exchanges per account per day; N active parameters of the student (billions)
     ep epochs; gpu $ per GPU-hour; mfu model FLOP utilisation; C teacher training cost ($m)
     tput tokens/s per GPU if the teacher is an open-weight model run on own GPUs
     ------------------------------------------------------------------ */
  function q5(p) {
    const tokens = p.E * (p.tin + p.tout);
    const api = p.E * (p.tin * p.pin + p.tout * p.pout) / 1e6;
    const accts = p.A / Math.max(0.01, 1 - p.d);
    const acct = accts * p.cA;
    const days = p.E / Math.max(1, p.A * (1 - p.d) * p.rl);
    const flop = 6 * p.N * 1e9 * tokens * p.ep;
    const gpuh = flop / (989e12 * p.mfu * 3600);
    const train = gpuh * p.gpu;
    const extract = api + acct;
    const total = extract + train;
    const openGen = tokens / (p.tput * 3600) * p.gpu; // generating the same data from an open-weight teacher
    return { tokens, api, acct, accts, days, flop, gpuh, train, extract, total, ratio: total / (p.C * 1e6), openGen, openTotal: openGen + train };
  }

  /* ------------------------------------------------------------------
     After the burst: a default cascade over the financing web.
     Returns the rounds of the cascade for animation and the end state.
     ------------------------------------------------------------------ */
  const CAP = { oai: 0.25, anth: 0.15, xai: 0.06, orcl: 0.08, cw: 0.05, neo: 0.04, spv: 0.03 };
  function burst(p, B) {
    const st = {};
    B.nodes.forEach(n => st[n.id] = { n, loss: 0, failed: false, round: null });
    const lgd = { equity: 0.85, loan: 1 - p.rec, contract: p.cl };
    let drop = 0;
    const rounds = [];
    const ev = [];
    const hit = (id, amt, why, from) => { st[id].loss += amt; ev.push({ id, amt, why, from }); };
    // trigger
    const sev = p.sev;
    if (p.trig === "lab") hit(p.lab, sev * 1.25 * st[p.lab].n.buf, "revenue falls short of plan");
    if (p.trig === "credit") ["cw", "neo", "orcl", "xai", "spv", "yotta"].forEach(id => {
      const need = B.edges.filter(e => e[1] === id && e[3] === "loan").reduce((a, e) => a + e[2], 0) * 0.3;
      hit(id, sev * need, "cannot refinance maturing debt");
    });
    if (p.trig === "demand") [["oai", 55], ["anth", 50], ["xai", 15]].forEach(([id, v]) => hit(id, sev * v, "AI revenue falls across the market"));
    if (p.trig === "eff") drop = 0.5 * sev;
    const priceHit = (dd, label) => {
      if (dd <= 0) return;
      B.nodes.forEach(n => { if (n.gpu && !st[n.id].failed) hit(n.id, n.gpu * dd * 0.5, label); });
    };
    priceHit(drop, "GPU rental prices fall");
    rounds.push({ r: 0, ev: ev.splice(0), failed: [], drop });
    for (let r = 1; r <= 10; r++) {
      const newly = B.nodes.filter(n => !st[n.id].failed && st[n.id].loss > n.buf).map(n => n.id);
      if (!newly.length) break;
      newly.forEach(id => { st[id].failed = true; st[id].round = r; });
      let dd = 0;
      newly.forEach(id => {
        B.edges.filter(e => e[1] === id).forEach(e => { if (!st[e[0]].failed) hit(e[0], e[2] * lgd[e[3]], (e[3] === "loan" ? "loan to " : e[3] === "equity" ? "stake in " : "contracts with ") + st[id].n.l, id); });
        if (CAP[id]) dd += p.fire * CAP[id];
      });
      const before = drop; drop = Math.min(0.85, drop + dd);
      priceHit(drop - before, "GPU rental prices fall");
      rounds.push({ r, ev: ev.splice(0), failed: newly, drop });
    }
    // summary
    const groups = {};
    B.nodes.forEach(n => { groups[n.g] = groups[n.g] || { loss: 0, failed: 0, n: 0 }; groups[n.g].loss += Math.min(st[n.id].loss, n.buf * 1.5); groups[n.g].n++; if (st[n.id].failed) groups[n.g].failed++; });
    const failed = B.nodes.filter(n => st[n.id].failed);
    const strandedGPU = failed.reduce((a, n) => a + (n.gpu || 0), 0) + ["oai", "anth", "xai"].filter(id => st[id].failed).reduce((a, id) => a + CAP[id] * 400, 0);
    const finStress = ["pc", "bond", "bank", "vc"].reduce((a, id) => a + st[id].loss / st[id].n.buf, 0) / 4;
    const hyperHealth = ["msft", "goog", "amzn", "meta"].reduce((a, id) => a + Math.max(0, 1 - st[id].loss / st[id].n.buf), 0) / 4;
    const labsFailed = ["oai", "anth", "xai"].filter(id => st[id].failed).length;
    const infraFailed = ["orcl", "cw", "spv", "neo"].filter(id => st[id].failed).length;
    const alt = {
      consolidate: Math.min(1, hyperHealth * (0.25 + 0.2 * (labsFailed + infraFailed))),
      state: Math.min(1, finStress * 2.2 + (st.bank.loss > 30 ? 0.2 : 0)),
      commons: Math.min(1, 0.2 + 0.25 * labsFailed + drop * 0.6),
      fragment: Math.min(1, 0.15 + 0.22 * labsFailed + (p.trig === "eff" ? 0.15 : 0))
    };
    return { st, rounds, drop, groups, failed, strandedGPU, finStress, hyperHealth, labsFailed, infraFailed, alt };
  }

  /* ------------------------------------------------------------------
     Q6  Memory: the wafer tug-of-war between AI and everything else.
     Quarterly from Q4 2026 (t = 0) to Q4 2030. Units are indices.
     ai    yearly growth of HBM bit demand
     r     HBM trade ratio: wafers per HBM bit relative to DDR5 (Micron: about 3)
     burst year of an AI correction (0 = none)
     gm    yearly wafer-capacity growth of Samsung, SK hynix and Micron
     gc    yearly wafer-capacity growth of Chinese makers before controls
     ctrl  tightness of tool controls on China (0 to 1)
     d     yearly growth of ordinary DRAM bit demand
     k     price sensitivity: how sharply price responds to the demand-supply ratio
     ban   true if products sold in the US may not contain Chinese memory
     q     share of world demand that must then use non-Chinese memory
     ------------------------------------------------------------------ */
  const MEMHIST = [[-4, 100], [-3, 185], [-2, 296], [-1, 357], [0, 402]]; // contract-price index, Q4 2025 = 100
  function mem(p) {
    const Q = 17, out = [];
    const Wm0 = 0.88, Wc0 = 0.12, H0 = 0.23 * Wm0;
    let Wm = Wm0, Wc = Wc0;
    const bm = t => Math.pow(1.15, t / 4), bc = t => 0.75 * Math.pow(1.12, t / 4);
    const S0 = (Wm0 - H0) * 1 + Wc0 * 0.75;
    const P0 = 402, price = [];
    const gcEff = p.gc * (1 - 0.75 * p.ctrl);
    const bcCap = t => 0.75 * Math.pow(1 + 0.12 * (1 - 0.6 * p.ctrl), t / 4);
    let hbmIdx = 1, P = P0;
    const pAt = t => { if (t >= 0) return price[t] || P0; const h = MEMHIST.find(x => x[0] === t); return h ? h[1] : 100; };
    for (let t = 0; t < Q; t++) {
      const yr = 2026.75 + t / 4;
      // AI demand for HBM: grows, and drops 40% in the quarter of a correction
      if (t > 0) {
        const burstQ = p.burst ? Math.round((p.burst - 2026.75) * 4) : -1;
        if (t === burstQ) hbmIdx *= 0.5;
        else hbmIdx *= Math.pow(1 + (burstQ >= 0 && t > burstQ ? 0.05 : p.ai), 0.25);
        // capacity: planned growth, plus fabs ordered when prices were high two years earlier
        const lagP = pAt(t - 8);
        Wm *= Math.pow(1 + p.gm, 0.25) * (1 + 0.012 * Math.max(0, Math.log(lagP / 200)));
        Wc *= Math.pow(1 + gcEff, 0.25);
      }
      const rEff = 3 + (p.r - 3) * Math.min(1, t / 8); // newer HBM generations need more wafer per bit, phased in by 2028
      const H = Math.min(0.6 * Wm, H0 * hbmIdx * (rEff / 3) / Math.pow(1.15, t / 4)); // HBM wafers; bit gains apply to HBM too
      const Sm = (Wm - H) * bm(t), Sc = Wc * bcCap(t);
      const S = Sm + Sc;
      // ordinary demand grows, and buyers cut memory per device when prices are high
      const recess = p.burst && yr >= p.burst ? 0.9 : 1; // a correction also dents ordinary demand
      const D = S0 * recess * Math.pow(1 + p.d, t / 4) * Math.pow(Math.max(30, P) / P0, -0.25);
      P = P0 * Math.pow(D / S, p.k);
      let Pt = P, Pu = P;
      if (p.ban) {
        const qD = p.q * D, uD = (1 - p.q) * D;
        if (Sc >= uD) { Pu = P0 * Math.pow(uD / Sc, p.k); Pt = P0 * Math.pow(qD / Sm, p.k); }
      }
      price[t] = P;
      const cost = 100 * Math.pow(0.87, t / 4); // incumbents' cost per bit, index (about 75% margin at the Q4 2026 price)
      const margin = 1 - cost / Pt;
      // budget phone: memory 17.5% of build cost at index 100 (2025), scales with price
      const Mem = 0.175 / 0.825, bom = (1 + Mem * Pt / 100) / (1 + Mem);
      const memShare = Mem * Pt / 100 / (1 + Mem * Pt / 100);
      const retail = 1 + 0.4 * (bom - 1);
      const vol = 100 * Math.pow(retail, -2.5);
      out.push({ t, yr, H, Wm, Wc, h: H / Wm, Sm, Sc, S, D, P, Pt, Pu, cnShare: Sc / S, margin, bom, memShare, retail, vol, hbmIdx });
    }
    return out;
  }

  root.M = { q1, q2, q3, q4, q5, mem, MEMHIST, burst, price, SIM0, simInit, simStep, simRun, simClassify };
})(typeof window !== "undefined" ? window : globalThis);

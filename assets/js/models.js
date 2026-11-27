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
    const add = 0.42 * (capex / SIM0.capex0) * Math.pow(1.3, yrs) * (1 - p.grid) * dt;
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

  root.M = { q1, q2, q3, price, SIM0, simInit, simStep, simRun, simClassify };
})(typeof window !== "undefined" ? window : globalThis);

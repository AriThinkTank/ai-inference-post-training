/* Formula builder: every model's formula is assembled one step at a time, with a plain
   explanation of why each piece is there and why each number was chosen.
   In the equations, [[...]] marks what is new in that step. */
(function () {
  const { $, $$, h, RM } = T;

  const F = {
    q1: [
      { eq: ["[[revenue in month 0 = R₀]]"],
        say: "Start with the one number we want to find: how much a new model has to earn in its <b>first month</b>. Call it R₀. Everything else in the formula is there to work backwards from the training bill to this number." },
      { eq: ["revenue in month t = R₀ [[× e<sup>−δt</sup>]]"],
        say: "A model can't charge its launch price for long, because the same capability keeps getting cheaper. When something loses roughly the same <b>share</b> of its price every month, the curve that describes it is an exponential decay, written e<sup>−δt</sup>. Here t is months since launch and δ is how fast the price slides." },
      { eq: ["revenue in month t = R₀ × e<sup>−δt</sup>", "[[δ = ln(k) ÷ 12]]"],
        say: "Where does δ come from? Epoch AI measures that the cost of reaching a fixed level of capability falls about <b>5 to 10 times a year</b>. We call that yearly factor k and use 10. Taking the natural log turns a 'times per year' into a steady rate, and dividing by 12 makes it monthly. With k = 10, the price falls about 17% a month and halves in about 3.6 months." },
      { eq: ["total revenue = R₀ [[× (1 − e<sup>−δT</sup>) ÷ δ]]", "δ = ln(k) ÷ 12"],
        say: "A lab replaces its flagship after some months, which we call T (default 9). To get everything the model earns before that, we add up the falling curve from launch to month T. That sum is the area under the curve, and for an exponential it has this simple closed form." },
      { eq: ["gross profit = R₀ × [ [[m]] × (1 − e<sup>−δW</sup>) ÷ δ [[+ m<sub>c</sub> × (e<sup>−δW</sup> − e<sup>−δT</sup>) ÷ δ]] ]", "δ = ln(k) ÷ 12"],
        say: "Revenue isn't profit, and the margin changes partway through. While the model is ahead of every open-weight model, the lab can charge a premium, so we use a software-like gross margin m of <b>60%</b>. Once a free model matches it, anyone can host the same capability at close to cost, so the margin drops to a commodity level m<sub>c</sub> of <b>10%</b>, about what cloud hosting earns. So we split the area into two pieces at month W." },
      { eq: ["gross profit = R₀ × [ m × (1 − e<sup>−δW</sup>) ÷ δ + m<sub>c</sub> × (e<sup>−δW</sup> − e<sup>−δT</sup>) ÷ δ ]", "δ = ln(k) ÷ 12    [[W = max(0, L − b)]]"],
        say: "How long is the premium window W? Epoch finds open-weight models trail the best closed model by about <b>L = 4 months</b>. If a model launches b months behind the frontier, its window shrinks by b. A model that launches six months behind has no window at all, so it only ever earns the commodity margin." },
      { eq: ["[[R₀ = C ÷]] [ m × (1 − e<sup>−δW</sup>) ÷ δ + m<sub>c</sub> × (e<sup>−δW</sup> − e<sup>−δT</sup>) ÷ δ ]", "δ = ln(k) ÷ 12    W = max(0, L − b)"],
        say: "Finally, a training run only pays for itself if its lifetime gross profit at least equals its cost C. Setting the two equal and dividing gives the launch-month revenue the model needs. Everything inside the bracket is what one dollar of launch revenue turns into, so R₀ is simply the training bill divided by that." }
    ],
    q2: [
      { eq: ["[[API bill = Q × q × p]]"],
        say: "Renting an AI service is priced by the token, a small piece of text. So the monthly bill is the number of questions <b>Q</b>, times the tokens each one uses <b>q</b>, times the price per token <b>p</b>. For an English service, that's the whole story." },
      { eq: ["API bill = Q × q × [[f]] × p"],
        say: "In an Indian language, the same question is cut into more pieces. The token ratio <b>f</b> says how many times more. We take it straight from IndicDBBench, which compared 15,612 identical questions in English and six Indian languages: about 3.3 for Hindi and 6.0 for Telugu on average. Because f multiplies the whole bill, a 6× ratio means a 6× bill." },
      { eq: ["API bill = Q × q × f × p", "[[GPU-hours = Q × q × f<sub>a</sub> ÷ (τ × 3,600 × u)]]"],
        say: "The alternative is to run your own adapted open-weight model. Then you pay for GPU time, not tokens. A GPU serving a mid-sized model with many users at once can produce about <b>τ = 2,000 tokens a second</b>; 3,600 turns that into an hour. Traffic is uneven through the day, so we assume the GPUs are busy half the time (<b>u = 50%</b>). An Indian-script tokenizer brings the ratio down to <b>f<sub>a</sub> = 1.5</b>, our assumption." },
      { eq: ["API bill = Q × q × f × p", "self-host = [[max(2 × 730,]] GPU-hours[[)]] × r"],
        say: "A real service can't run on a fraction of a GPU, and it needs a spare in case one fails. So we keep at least <b>two GPUs</b> running all month; a month has about <b>730 hours</b>. Multiply by the hourly rate r, which we set at ₹92, the IndiaAI price for an H100." },
      { eq: ["API bill = Q × q × f × p", "self-host = max(2 × 730, GPU-hours) × r [[+ A ÷ n]]"],
        say: "Adapting a model has a one-off cost: extending the tokenizer, collecting Indian-language data, fine-tuning and testing. We put that at <b>₹2 crore</b> and spread it over <b>24 months</b>, roughly how long before the base model is replaced." },
      { eq: ["[[break-even: Q × q × f × p = max(2 × 730, GPU-hours) × r + A ÷ n]]", "[[script lag = 12 × ln(f) ÷ ln(k)]]"],
        say: "The break-even volume is the number of questions at which the two bills are equal. Above it, adapting is cheaper. The last line turns the token premium into time: if prices fall k-fold a year, it takes this many months of price falls to make a Telugu question as cheap as an English one is today. With f = 6 and k = 10, that's about 9 months." }
    ],
    q3: [
      { eq: ["[[rent in year 1 = P₀]]"],
        say: "A GPU owner earns rent for every hour the GPU is used. Start with the hourly rent in its first year, P₀. We use <b>$4.00</b> for a Blackwell-class GPU, an assumption, since Indian rents for these aren't published. For comparison, the H100 rental index was about $3 in late 2026." },
      { eq: ["rent in year y = P₀ [[× (1 − d)<sup>y−1</sup>]]"],
        say: "Rents fall as newer chips arrive. Nvidia now ships a new data-centre architecture roughly every year, and each makes older GPUs less valuable. We let rent fall by a share <b>d</b> each year. The H100 fell by about 45% a year between 2023 and 2025, then rose in 2026, so our scenarios use 15% to 35%." },
      { eq: ["rent in year y = P₀ × (1 − d)<sup>y−1</sup> [[× (1 − s) from year 2]]"],
        say: "A correction is a sudden drop, not a gentle slide. We add a one-time fall <b>s</b> in the second year: none in a steady scenario, and up to 50% when the cycle breaks and failed firms dump their GPUs on the market." },
      { eq: ["cash in year y = [[8,760 × u × (rent − o)]]"],
        say: "A year has 8,760 hours. The GPU is busy for a share <b>u</b> of them, between 45% and 85% depending on the scenario. On each busy hour the owner keeps the rent minus the running cost <b>o</b>: about 1.8 kW of electricity at ₹8 a unit, plus rack space, which we put at $0.45 an hour." },
      { eq: ["[[NPV = −K + Σ]] cash in year y [[÷ (1 + r)<sup>y</sup>]]"],
        say: "Money next year is worth less than money today, especially when it's borrowed. So we discount each year's cash at the loan rate <b>r</b> (10%), add the years up over the GPU's working life, and subtract its price <b>K</b>. We use $65,000: Yotta's cluster works out to about $96,000 a GPU including buildings, and buildings last much longer than chips." },
      { eq: ["NPV = −K + Σ cash in year y ÷ (1 + r)<sup>y</sup>", "[[collateral in year t = Σ<sub>later years</sub> cash ÷ (1 + r)<sup>y−t</sup>]]"],
        say: "A lender holding the GPU as security cares about what it can still earn. That's the same discounted sum, but only over the years that remain. We compare it with the loan balance, which falls on a fixed schedule. When the balance is higher than what the GPU can still earn, the loan is under water." }
    ],
    q4: [
      { eq: ["[[frontier score in year t = F₀ + g × t]]"],
        say: "Epoch AI scores models on one combined capability index (ECI). The best closed model in May 2026, GPT-5.5 Pro, scored <b>F₀ = 159.4</b>. Epoch found the frontier score has risen in a roughly straight line, by about <b>g = 15.5 points a year</b> since April 2024, so a straight line is what we use." },
      { eq: ["frontier score in year t = F₀ + g × t", "[[best open model you may use = B<sub>t</sub>]]"],
        say: "Next, find the strongest open-weight model a builder is allowed to use. In May 2026 that was Kimi K2.6 at 151.6 if Chinese models are allowed, gpt-oss-120b at 140.8 if only US models are, and Magistral Small at 133.2 for European models only." },
      { eq: ["[[gap in points = F<sub>t</sub> − B<sub>t</sub>]]"],
        say: "The gap in points is how far the best usable open model is behind the best closed one. Points are hard to picture, so we turn them into time." },
      { eq: ["[[months behind = 12 × (F<sub>t</sub> − B<sub>t</sub>) ÷ g]]"],
        say: "If the frontier gains g points a year, a gap of x points is x ÷ g years behind, or 12 × x ÷ g months. With every origin allowed, the 7.8-point gap comes to about 6 months, which matches Epoch's stricter estimate of the open-model lag. That's a good sign the conversion is sensible." },
      { eq: ["months behind = 12 × (F<sub>t</sub> − B<sub>t</sub>) ÷ g", "[[origin penalty = 12 × (B<sup>all</sup> − B<sup>allowed</sup>) ÷ g]]"],
        say: "The origin penalty is the extra lag caused by a rule. It compares the best open model overall with the best one the rule allows. Excluding Chinese weights in May 2026 meant giving up 10.8 points, about 8 months." },
      { eq: ["months behind = 12 × (F<sub>t</sub> − B<sub>t</sub>) ÷ g", "[[B<sub>t</sub> = B₀ + g × t  (still releasing)    B<sub>t</sub> = B₀  (stopped)]]"],
        say: "Over time, an origin that keeps publishing keeps pace with the frontier, so its gap stays the same. An origin that stops publishing stays stuck at its last score while the frontier climbs, so the gap grows by about a year every year." }
    ],
    q5: [
      { eq: ["[[tokens collected = E × (t<sub>in</sub> + t<sub>out</sub>)]]"],
        say: "Distillation means asking a strong model lots of questions and training a smaller model on its answers. The raw material is tokens: the number of exchanges <b>E</b> times the tokens in each question <b>t<sub>in</sub></b> and answer <b>t<sub>out</sub></b>. Anthropic reported more than 16 million exchanges; we assume 1,500 tokens in and 4,000 out, because reasoning traces are long." },
      { eq: ["[[API cost = E × (t<sub>in</sub> × p<sub>in</sub> + t<sub>out</sub> × p<sub>out</sub>)]]"],
        say: "Through an API you pay for every token. Output usually costs about five times as much as input on frontier APIs, so we set the input price at a fifth of the output price. With $20 per million output tokens, 16 million exchanges cost about $1.4 million." },
      { eq: ["API cost = E × (t<sub>in</sub> × p<sub>in</sub> + t<sub>out</sub> × p<sub>out</sub>)", "[[accounts cost = A ÷ (1 − d) × c<sub>A</sub>]]"],
        say: "Providers ban accounts they catch, so a copier needs more accounts than it ends up using. If a share <b>d</b> is banned before it's useful, you need A ÷ (1 − d) of them. Each costs <b>c<sub>A</sub></b> to set up, an assumption. Identity checks on customers push this cost up, which turns out to be the lever that matters most." },
      { eq: ["[[training compute = 6 × N × tokens × epochs]]"],
        say: "Training the student takes compute. A long-standing rule of thumb from the scaling-law research is that every token passing through every parameter costs about <b>6 operations</b>: 2 on the way forward and 4 on the way back. N is the student's active parameters (32 billion, like Kimi K2), and we pass over the data twice." },
      { eq: ["training compute = 6 × N × tokens × epochs", "[[GPU-hours = compute ÷ (989 × 10<sup>12</sup> × 40% × 3,600)]]"],
        say: "An H100 can do about 989 trillion of these operations a second at the precision used for training. In practice, big training jobs keep about <b>40%</b> of that busy, so we divide by both and by 3,600 seconds to get GPU-hours. Then multiply by the rental rate." },
      { eq: ["[[copy ratio = (API cost + accounts cost + training cost) ÷ C]]"],
        say: "Add the pieces and divide by what the teacher cost to train (<b>C</b>, $490 million for a frontier run). The answer for the reported campaigns is well under 1%, which is the whole point: copying skills is a tiny fraction of the cost of building them." }
    ],
    sim: [
      { eq: ["[[adoption grows by s × A × (1 − A)]]"],
        say: "New technologies spread in an S-shape: slowly at first, then fast, then slowly again as most possible users have it. The simplest formula with that shape is <b>s × A × (1 − A)</b>, where A is the share of potential use already captured and s is the speed. We start A at 0.18, our assumption that about a fifth of the potential is in use today." },
      { eq: ["adoption grows by s × A × (1 − A) [[× (GPU price)<sup>−0.35</sup>]]"],
        say: "Cheaper compute makes AI cheaper to use, which speeds up adoption a little. The exponent −0.35 means a price that halves speeds adoption by about 27%. It's a modest effect on purpose, because cost is only one of the things that slow adoption." },
      { eq: ["adoption grows by s × A × (1 − A) × (GPU price)<sup>−0.35</sup>", "[[revenue = $200bn × (A ÷ 0.18) × capability<sup>0.35</sup>]]"],
        say: "Revenue starts at about <b>$200 billion</b> a year, our estimate from the labs' reported run rates. It grows in step with adoption. Better models are worth more, but with diminishing returns, so capability enters with an exponent below one: 35% better models a year add about 11% more revenue a year." },
      { eq: ["[[capex grows by 0.3 × (confidence − 0.6) + 0.4 × circular]]"],
        say: "Capital spending starts at <b>$730 billion</b>, the 2026 guidance of the four largest spenders. It grows while investors are confident and shrinks when they aren't. At normal confidence (1.0) and 15% circular deals, it grows about 18% a year, close to analysts' expectations. Below 0.6 it starts to shrink, and we add an extra 30% cut a year to represent a sharp retreat." },
      { eq: ["capex grows by 0.3 × (confidence − 0.6) + 0.4 × circular", "[[confidence changes by 1.5 × (revenue ÷ capex − hurdle) + 0.2 × (revenue growth − 0.35)]]"],
        say: "Confidence rises when revenue covers more of the spending than investors expect, and when revenue grows faster than 35% a year. The hurdle starts at 0.27, today's ratio of $200 billion to $730 billion, and rises to 0.75 by about 2032, after Bain's estimate that roughly $2 trillion of revenue is needed by 2030 to justify the build-out." },
      { eq: ["[[capacity added = 0.42 × (capex ÷ 730) × 1.4<sup>t</sup> − 0.14 × capacity]]"],
        say: "Spending buys computing capacity, and each dollar buys more every year because chips get better. Epoch finds that the computing power per dollar of AI GPUs doubles about every 2.1 years, roughly <b>1.4× a year</b>. Old capacity retires at 14% a year, about a seven-year life." },
      { eq: ["capacity added = 0.42 × (capex ÷ 730) × 1.4<sup>t</sup> − 0.14 × capacity", "[[GPU price = (demand ÷ capacity)<sup>0.8</sup> × 0.88<sup>t</sup>]]"],
        say: "The rent for a given GPU rises when demand is tight and falls when capacity runs ahead. The exponent 0.8 makes the price respond strongly, but not one-for-one. The last term, 0.88<sup>t</sup>, lowers the value of a given GPU by 12% a year as newer chips arrive." }
    ],
    mem: [
      { eq: ["[[all DRAM wafers = W<sub>big three</sub> + W<sub>China</sub>]]"],
        say: "Memory chips are cut from silicon wafers, and in any one year the world has a fixed number of wafers to work with. New fabs take two to three years. We split today's wafers between Samsung, SK hynix and Micron (<b>88%</b>) and Chinese makers, mostly CXMT (<b>12%</b>). CXMT has about 10% of DRAM revenue; we give it a slightly bigger share of wafers because its chips sell for less." },
      { eq: ["all DRAM wafers = W<sub>big three</sub> + W<sub>China</sub>", "[[HBM wafers = 23% of W<sub>big three</sub> × (1 + a)<sup>t</sup>]]"],
        say: "AI chips need high-bandwidth memory (HBM), and only the big three can make it at scale. TrendForce estimates HBM takes about <b>23%</b> of their DRAM wafers in 2026, heading for 30% in 2027. We let that slice grow with AI's demand, a, which we set at 45% a year to match that path." },
      { eq: ["all DRAM wafers = W<sub>big three</sub> + W<sub>China</sub>", "HBM wafers = 23% of W<sub>big three</sub> × (1 + a)<sup>t</sup> [[× r ÷ 3]]"],
        say: "HBM is wasteful with silicon. Micron says HBM3E uses about <b>three times</b> the wafer of ordinary DDR5 to make the same number of bits, and that the gap widens with HBM4 and HBM4E. The ratio r captures this. If r rises to 4 or 5, the same AI demand eats far more wafers." },
      { eq: ["[[ordinary supply = (W<sub>big three</sub> − HBM wafers) × b<sub>big three</sub> + W<sub>China</sub> × b<sub>China</sub>]]"],
        say: "Whatever isn't used for HBM makes ordinary memory for phones, PCs, cars and ordinary servers. Each wafer yields more bits every year as cells shrink: we assume <b>15% a year</b> for the big three. Chinese makers are held to older processes by export controls on chipmaking tools, so we start them at <b>75%</b> of the bits per wafer and let them improve 12% a year, less if controls tighten." },
      { eq: ["ordinary supply = (W<sub>big three</sub> − HBM wafers) × b<sub>big three</sub> + W<sub>China</sub> × b<sub>China</sub>", "[[ordinary demand = D₀ × (1 + d)<sup>t</sup> × (price ÷ today)<sup>−0.25</sup>]]"],
        say: "Demand for ordinary memory grows about <b>15% a year</b> in bits, our assumption near the historical range. When memory is expensive, makers put less of it in each device: Omdia reports low- and mid-range phones having their memory cut in 2026. The small exponent, −0.25, captures that buyers cut back a little, not a lot." },
      { eq: ["[[price = 402 × (demand ÷ supply)<sup>2.5</sup>]]"],
        say: "Memory prices swing far more than the shortage behind them, because buyers can't easily do without it in the short run. The exponent <b>2.5</b> means a 10% shortfall lifts prices about 27%. That's in line with 2026, when contract prices rose 80–90% in the first quarter (Counterpoint) and about 60% in the second. We set late 2025 = 100, which puts late 2026 at about <b>402</b>." },
      { eq: ["price = 402 × (demand ÷ supply)<sup>2.5</sup>", "[[memory share of a budget phone = m × price ÷ (1 + m × price)]]"],
        say: "A budget phone maker felt this first. In 2025 memory was about <b>17.5%</b> of a budget phone's build cost (an Indian maker put it at 15–20%). If the rest of the phone costs the same, memory's share rises with its price, to about 46% today. Counterpoint puts it at about 43% for budget phones, and Omdia at nearly 60% below $400." },
      { eq: ["memory share of a budget phone = m × price ÷ (1 + m × price)", "[[phones sold = (1 + 0.4 × cost rise)<sup>−2.5</sup>]]"],
        say: "Makers pass on part of the higher cost. With <b>40%</b> passed on, retail prices rise about 21%, close to the 16–21% rise reported for India in 2026. With sales falling 2.5% for each 1% rise in price, sales drop by about 38%. Counterpoint reports that India's sub-₹15,000 segment fell 45%, so if anything this is cautious." },
      { eq: ["[[if Chinese supply > (1 − q) × demand:]]", "[[price outside China = 402 × (q × demand ÷ supply<sub>big three</sub>)<sup>2.5</sup>]]", "[[price of Chinese memory = 402 × ((1 − q) × demand ÷ supply<sub>China</sub>)<sup>2.5</sup>]]"],
        say: "Finally, a rule. Suppose products sold outside China, a share q of world demand, must avoid Chinese memory. As long as Chinese makers supply less than the rest of the market needs, they simply sell there and one price holds. Once they supply more, the market splits in two. Restricted buyers pay more and Chinese memory sells at a discount. That's when the choice gets expensive for exporters, including Indian ones." }
    ],
    burst: [
      { eq: ["[[a firm fails when losses > buffer]]"],
        say: "Every firm in the web can absorb some losses before it fails: cash, equity and the profits of its other businesses. We call that its buffer. Microsoft's is large; a debt-funded GPU cloud's is small. The buffers are our rough estimates." },
      { eq: ["a firm fails when losses > buffer", "[[loss from a failed partner = exposure × loss rate]]"],
        say: "When a firm fails, everyone exposed to it loses part of what they're owed. How much depends on the kind of link. Shareholders lose most: we use <b>85%</b>. Lenders get some money back, so they lose (1 − recovery), with a default recovery of <b>45%</b>, close to long-run averages for corporate loans. A cancelled contract loses less, <b>25%</b>, because the capacity can be rented to someone else at a lower price." },
      { eq: ["a firm fails when losses > buffer", "loss from a failed partner = exposure × loss rate", "[[rent fall += fire-sale intensity × failed firm's market share]]"],
        say: "A failed firm's GPUs don't disappear. They get sold or rented out cheaply, which pushes down rents for everyone. The bigger the failed firm's share of the market, the bigger the fall. We cap the total fall at 85%." },
      { eq: ["a firm fails when losses > buffer", "loss from a failed partner = exposure × loss rate", "rent fall += fire-sale intensity × failed firm's market share", "[[GPU owners lose ½ × GPU assets × rent fall]]"],
        say: "Every firm that holds GPUs loses value when rents fall. We use half the rent fall, because a GPU earns over several years and rents partly recover. This is the channel that spreads a lab's failure to data-centre builders who never lent it anything." },
      { eq: ["[[repeat until no new firm fails]]"],
        say: "Then the simulation goes round again: new failures cause new losses, which may cause more failures. It stops when a round passes with no new failure. That's what you see as rounds in the log." }
    ]
  };

  function build(host, key) {
    const steps = F[key]; if (!steps) return;
    host.innerHTML = `<div class="fb-head"><b>Build the formula step by step</b><span class="fb-count"></span></div><div class="fb-eq"></div><div class="fb-say"></div><div class="fb-nav"><button class="btn ghost fb-prev" type="button">← Back</button><div class="fb-dots"></div><button class="btn fb-next" type="button">Next step →</button><button class="chip fb-play" type="button">▶ Play all</button></div>`;
    const eqEl = host.querySelector(".fb-eq"), sayEl = host.querySelector(".fb-say"), dots = host.querySelector(".fb-dots"), cnt = host.querySelector(".fb-count");
    const prev = host.querySelector(".fb-prev"), next = host.querySelector(".fb-next"), play = host.querySelector(".fb-play");
    steps.forEach((_, i) => { const d = h("i", { title: "Step " + (i + 1) }); d.addEventListener("click", () => go(i)); dots.appendChild(d); });
    let i = 0, timer = null;
    // operators first (the raw text has no attributes), then mark the new parts
    const fmt = line => line.replace(/([=+×÷−])/g, m => `<span class="o">${m}</span>`).replace(/\[\[(.+?)\]\]/g, '<span class="nw">$1</span>');
    function go(k) {
      i = Math.max(0, Math.min(steps.length - 1, k));
      eqEl.classList.add("fade");
      setTimeout(() => {
        eqEl.innerHTML = steps[i].eq.map(l => `<div class="ln">${fmt(l)}</div>`).join("");
        sayEl.innerHTML = steps[i].say;
        eqEl.classList.remove("fade");
      }, RM ? 0 : 180);
      $$("i", dots).forEach((d, j) => { d.classList.toggle("on", j === i); d.classList.toggle("done", j < i); });
      cnt.textContent = `Step ${i + 1} of ${steps.length}`;
      prev.disabled = i === 0; next.textContent = i === steps.length - 1 ? "Start again ↺" : "Next step →";
    }
    prev.addEventListener("click", () => { stop(); go(i - 1); });
    next.addEventListener("click", () => { stop(); go(i === steps.length - 1 ? 0 : i + 1); });
    function stop() { clearInterval(timer); timer = null; play.textContent = "▶ Play all"; }
    play.addEventListener("click", () => {
      if (timer) { stop(); return; }
      go(0); play.textContent = "❚❚ Pause";
      timer = setInterval(() => { if (i >= steps.length - 1) { stop(); return; } go(i + 1); }, 6500);
    });
    go(0);
  }
  $$(".fb[data-fb]").forEach(el => build(el, el.dataset.fb));
})();

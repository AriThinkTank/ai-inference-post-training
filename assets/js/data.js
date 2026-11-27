/* Sources and data used across the dashboard.
   Grades: A primary or peer-reviewed; B reputable secondary or company disclosure
   reported by press; C industry estimate or tracker; D untraceable (never used in a
   calculation); own = our assumption or construction. */

window.SRC = {
  goswami26: { t: "Goswami, The AI Investment Cycle, Takshashila Discussion Document 2026-21 (Jul 2026)", u: "https://takshashila.org.in/content/publications/20260708-ai-investment-cycle.html", g: "B" },
  epochTrends: { t: "Epoch AI, Trends in AI (updated 5 Nov 2026)", u: "https://epoch.ai/research/ai-and-compute", g: "A" },
  epochGap: { t: "Epoch AI, Open models lag state-of-the-art closed models by 4 months (29 May 2026)", u: "https://epoch.ai/data-insights/open-closed-eci-gap", g: "A" },
  epochBurden: { t: "Denain, How persistent is the inference cost burden? Epoch AI (16 Feb 2026)", u: "https://epoch.ai/gradient-updates/how-persistent-is-the-inference-cost-burden", g: "A" },
  gundlach: { t: "Gundlach et al., The Price of Progress, arXiv:2511.23455", u: "https://arxiv.org/abs/2511.23455", g: "A" },
  epochPrice: { t: "Epoch AI, LLM inference prices have fallen rapidly but unequally across tasks (Mar 2025)", u: "https://epoch.ai/data-insights/llm-inference-price-trends", g: "A" },
  grok4: { t: "Epoch AI estimate of the Grok 4 training run, as summarised by CloudZero (2026)", u: "https://www.cloudzero.com/blog/cost-to-train-ai-model/", g: "B" },
  hooker: { t: "Hooker, On the Slow Death of Scaling, SSRN 5877662 (2025)", u: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5877662", g: "B" },
  tc24: { t: "TechCrunch, AI scaling laws are showing diminishing returns (20 Nov 2024)", u: "https://techcrunch.com/2024/11/20/ai-scaling-laws-are-showing-diminishing-returns-forcing-ai-labs-to-change-course", g: "B" },
  scaleRL: { t: "Khatri et al., The Art of Scaling Reinforcement Learning Compute for LLMs, arXiv:2510.13786", u: "https://arxiv.org/abs/2510.13786", g: "A" },
  indicdb: { t: "Dawar et al., IndicDBBench, arXiv:2604.13686v2, Table 22 (Nov 2026)", u: "https://arxiv.org/abs/2604.13686", g: "A" },
  brahmic: { t: "BrahmicTokenizer-131K, arXiv:2605.29379 (2026)", u: "https://arxiv.org/abs/2605.29379", g: "B" },
  cnbcAnth: { t: "CNBC, Anthropic annualised revenue climbed to $65 billion in July (17 Aug 2026)", u: "https://www.cnbc.com/2026/08/17/anthropic-says-annualized-revenue-climbed-to-65-billion-in-july.html", g: "B" },
  anthS1: { t: "24/7 Wall St, on Anthropic's amended S-1: $81bn run rate at 31 Oct 2026 (11 Nov 2026)", u: "https://247wallst.com/investing/2026/11/11/anthropic-says-its-revenue-run-rate-jumped-to-an-81-billion-run-rate/", g: "B" },
  capex: { t: "Hyperscaler 2026 capex guidance after Q3 2026 earnings (YieldTheory tracker)", u: "https://www.yieldtheory.app/research/hyperscaler-ai-capex-tracker-2026", g: "C" },
  capexHL: { t: "Hargreaves Lansdown, AI hyperscalers expected to spend $828bn on capex (2026)", u: "https://www.hl.co.uk/news/ai-hyperscalers-are-expected-to-finish-the-year-spending-a-whopping-828-billion-on-capex", g: "C" },
  silicon: { t: "Silicon Data, H100 Rental Price Index (Nov 2026)", u: "https://www.silicondata.com/products/silicon-index/h100", g: "B" },
  h100hist: { t: "CloudZero, H100 price in 2026: buy, rent, and what Blackwell did to the market", u: "https://www.cloudzero.com/blog/h100-gpu-cost/", g: "C" },
  indiaRate: { t: "SME Futures, Rs 65 per GPU per hour under the IndiaAI Mission (Lok Sabha reply)", u: "https://smefutures.com/india-ai-mission-subsidy-rate-gpu-per-hour-service-provider/", g: "B" },
  india45k: { t: "TechPillow, IndiaAI Mission GPUs in 2026 (citing PIB factsheets)", u: "https://www.techpillow.co/blog/indiaai-mission-38000-gpus-shakti-cloud-compute-2026", g: "C" },
  medianama: { t: "MediaNama, Centre funds 12 AI organisations for indigenous models (Apr 2026)", u: "https://www.medianama.com/2026/04/223-centre-funds-12-ai-projects-sovereign-models-bharatgen-4x-next-highest-allocation-rs-1000-crore/", g: "B" },
  sarvam: { t: "Sarvam AI (Wikipedia summary of releases and IndiaAI support)", u: "https://en.wikipedia.org/wiki/Sarvam_AI", g: "C" },
  yottaDebt: { t: "Dealroom, Yotta's debt and the IIFCL loan, citing Crisil (2026)", u: "https://dealroom.co/news/172818-yotta-lands-313m-loan-as-debt-tops-1-4b-lender-demands-gpu-ownership/", g: "B" },
  yottaBW: { t: "MLQ, Yotta announces $2 billion Blackwell supercluster in India", u: "https://mlq.ai/news/yotta-data-services-announces-2-billion-investment-for-nvidia-blackwell-ai-supercluster-in-india/", g: "B" },
  depr: { t: "Luminix, GPU depreciation: Burry vs hyperscaler useful lives (2026)", u: "https://www.useluminix.com/reports/industry-analysis/gpu-depreciation-debate", g: "C" },
  jll: { t: "JLL, India data centre 2026 mid-year report", u: "https://www.jll.com/en-in/insights/market-dynamics/india-data-centers", g: "B" },
  cbre: { t: "IBEF, citing CBRE: India data centre capacity to reach 2 GW by end-2026", u: "https://www.ibef.org/news/india-likely-to-add-more-than-200-mw-of-new-data-centre-capacity-in-h2-2026-pushing-total-capacity-to-2-gw-cbre", g: "B" },
  benchlm: { t: "BenchLM, LLM pricing statistics (Nov 2026)", u: "https://benchlm.ai/stats/llm-pricing", g: "C" },
  epochUSCN: { t: "Epoch AI, Chinese AI models have lagged the US frontier by 7 months on average since 2023 (2 Jan 2026)", u: "https://epoch.ai/data-insights/us-vs-china-eci", g: "A" },
  epochPace: { t: "Epoch AI, AI capabilities progress has sped up (Dec 2025; about 15.5 ECI points a year since Apr 2024)", u: "https://epoch.ai/data-insights/ai-capabilities-progress-has-sped-up", g: "B" },
  atom: { t: "The ATOM Report: Measuring the Open Language Model Ecosystem, arXiv:2604.07190 (Apr 2026)", u: "https://arxiv.org/abs/2604.07190", g: "A" },
  hfSummer: { t: "Hugging Face state of open models, summer 2026 (as reported by AILog)", u: "https://www.aimodeling.com/en/news/slug/hugging-face-state-of-open-models-summer-2026", g: "C" },
  anthDistill: { t: "TechCrunch, Anthropic accuses Chinese AI labs of mining Claude (23 Feb 2026)", u: "https://techcrunch.com/2026/02/23/anthropic-accuses-chinese-ai-labs-of-mining-claude-as-us-debates-ai-chip-exports/", g: "B" },
  anthDistill2: { t: "Infosecurity Magazine, Chinese AI firms hit Claude with distillation attacks (Feb 2026)", u: "https://www.infosecurity-magazine.com/news/chinese-ai-claude-distillation/", g: "B" },
  s1: { t: "TechCrunch, Researchers created an open rival to OpenAI's o1 for under $50 (5 Feb 2025)", u: "https://techcrunch.com/2025/02/05/researchers-created-an-open-rival-to-openais-o1-reasoning-model-for-under-50", g: "B" },
  skyT1: { t: "Berkeley Sky Computing Lab, Sky-T1: train your own o1-preview model within $450", u: "https://sky.cs.berkeley.edu/?p=2890", g: "A" },
  bisRemote: { t: "Federal Register, Addressing Remote Access to Advanced Semiconductors (19 Nov 2026)", u: "https://www.federalregister.gov/documents/2026/11/19/2026-23529/addressing-remote-access-to-advanced-semiconductors", g: "A" },
  wilmer: { t: "WilmerHale, US restricts remote access to advanced AI chips and rescinds the AI Diffusion Rule (17 Nov 2026)", u: "https://www.wilmerhale.com/en/insights/client-alerts/20261117-us-government-restricts-remote-access-to-advanced-ai-chips-and-formally-rescinds-the-ai-diffusion-rule", g: "B" },
  rasa: { t: "Kharon, the AI Remote Access Rule and the Remote Access Security Act", u: "https://www.kharon.com/resources/guide/export-controls/understanding-remote-access-controls-the-ai-remote-access-rule-and-the-remote-access-security-act", g: "B" },
  oracleOAI: { t: "Built In, OpenAI's cloud deals including the $300bn Oracle contract", u: "https://builtin.com/articles/openai-cloud-deals", g: "B" },
  cwOAI: { t: "Yahoo Finance, CoreWeave's $6.5bn OpenAI deal takes the total to $22.4bn (Sep 2025)", u: "https://finance.yahoo.com/news/coreweave-strikes-65-billion-deal-with-openai-to-power-next-gen-ai-models-143554085.html", g: "B" },
  msftAnth: { t: "Microsoft, NVIDIA and Anthropic announce strategic partnerships (18 Nov 2025)", u: "https://blogs.microsoft.com/blog/2025/11/18/microsoft-nvidia-and-anthropic-announce-strategic-partnerships/", g: "A" },
  crnAmazon: { t: "CRN Asia, Amazon-backed Anthropic inks Microsoft and Nvidia deals", u: "https://www.crnasia.com/news-network/2025/amazon-backed-anthropic-inks-microsoft", g: "B" },
  anthRaise: { t: "Yahoo Finance, Anthropic raises $65 billion in latest funding round (2026)", u: "https://finance.yahoo.com/markets/article/anthropic-more-valuable-than-openai-in-latest-funding-round-184115376.html", g: "B" },
  aiDebt: { t: "Naked Capitalism (reprinting Bloomberg), Banks struggle to digest the debt driving the AI boom (Oct 2026)", u: "https://www.nakedcapitalism.com/2026/10/banks-struggle-to-digest-the-mounting-debt-driving-the-ai-boom.html", g: "B" },
  aiDebt2: { t: "ECM Source, AI debt deluge meets pushback (Aug 2026)", u: "https://ecmsource.com/ai-bond-issuance-570b-investor-pushback-coverage-august-2026/", g: "C" },
  aiDebt3: { t: "Marcus Today, Who funds AI debt, and who is stretched (Oct 2026)", u: "https://marcustoday.com.au/2026/10/who-funds-ai-debt-and-who-is-stretched/", g: "C" },
  bulletin: { t: "Bulletin of the Atomic Scientists, When it all comes crashing down: the aftermath of the AI boom (Dec 2025)", u: "https://thebulletin.org/2025/12/when-it-all-comes-crashing-down-the-aftermath-of-the-ai-boom/", g: "B" },
  epochGPU: { t: "Epoch AI, Trends in GPU price-performance (FLOP/s per dollar of ML GPUs doubles about every 2.1 years)", u: "https://epoch.ai/blog/trends-in-gpu-price-performance", g: "A" },
  hoAlgo: { t: "Ho et al., Algorithmic progress in language models, NeurIPS 2024 (compute for a fixed result halves about every 8 months)", u: "https://arxiv.org/abs/2403.05812", g: "A" },
  nvRoadmap: { t: "Tom's Hardware, Nvidia's roadmap: Rubin, Rubin Ultra, Feynman", u: "https://www.tomshardware.com/tech-industry/semiconductors/nvidia-enterprise-roadmap-rubin-rubin-ultra-feynman-and-silicon-photonics", g: "B" },
  fortune26: { t: "Fortune, AI bubble financing: Nvidia, CoreWeave, circular deals and credit (18 Nov 2026)", u: "https://fortune.com/2026/11/18/ai-bubble-financing-nvidia-coreweave-circular-deals-credit-mark-minevich/", g: "B" }
};

/* Best open-weight model by origin, and best closed model, Epoch Capabilities Index (ECI),
   from the Epoch table published 29 May 2026. */
window.OPEN = {
  asOf: 2026.41,
  frontier: { m: "GPT-5.5 Pro", eci: 159.35 },
  origins: {
    CN: { name: "China", m: "Kimi K2.6 (Moonshot)", eci: 151.60, col: "#c25b5b" },
    US: { name: "United States", m: "gpt-oss-120b (OpenAI)", eci: 140.79, col: "#6c7a99" },
    EU: { name: "Europe", m: "Magistral Small 1.1 (Mistral)", eci: 133.18, col: "#4f8a87" }
  },
  top10: [["Kimi K2.6", "CN", 151.60], ["Kimi K2.5", "CN", 148.22], ["MiniMax-M2.5", "CN", 147.44], ["GLM-5", "CN", 146.62], ["DeepSeek-V3.2", "CN", 146.46], ["Qwen3-235B Thinking", "CN", 145.81], ["Kimi K2 Thinking", "CN", 145.60], ["DeepSeek-V3.2-Exp", "CN", 145.19], ["GLM-4.7", "CN", 144.61], ["gpt-oss-120b", "US", 140.79], ["Magistral Small 1.1", "EU", 133.18]]
};

/* The financing web used by the After-the-burst simulation.
   buf: loss-absorbing buffer, $bn (our illustrative assumption).
   gpu: GPU and data-centre assets exposed to rental prices, $bn (assumption).
   Edges: [dependent, counterparty, amount $bn, kind, source]. The dependent loses when the
   counterparty fails: equity at 85%, loans at (1 - recovery), contracts at the contract-loss share. */
window.BURST = {
  nodes: [
    { id: "vc", l: "Venture investors", g: "fin", buf: 200, x: 80, y: 80 },
    { id: "pc", l: "Private credit", g: "fin", buf: 120, x: 70, y: 220 },
    { id: "bond", l: "Bond investors", g: "fin", buf: 400, x: 70, y: 360 },
    { id: "bank", l: "Banks", g: "fin", buf: 300, x: 70, y: 490 },
    { id: "orcl", l: "Oracle", g: "infra", buf: 35, gpu: 60, x: 270, y: 150 },
    { id: "cw", l: "CoreWeave", g: "infra", buf: 8, gpu: 40, x: 270, y: 290 },
    { id: "spv", l: "Hyperion SPV (Meta, Blue Owl)", g: "infra", buf: 3, gpu: 27, x: 270, y: 420 },
    { id: "neo", l: "Other neoclouds", g: "infra", buf: 6, gpu: 25, x: 270, y: 540 },
    { id: "oai", l: "OpenAI", g: "lab", buf: 45, x: 480, y: 110 },
    { id: "anth", l: "Anthropic", g: "lab", buf: 60, x: 480, y: 260 },
    { id: "xai", l: "xAI", g: "lab", buf: 12, gpu: 20, x: 480, y: 410 },
    { id: "msft", l: "Microsoft", g: "hyper", buf: 250, gpu: 150, x: 690, y: 70 },
    { id: "goog", l: "Alphabet", g: "hyper", buf: 300, gpu: 120, x: 690, y: 190 },
    { id: "amzn", l: "Amazon", g: "hyper", buf: 220, gpu: 130, x: 690, y: 310 },
    { id: "meta", l: "Meta", g: "hyper", buf: 180, gpu: 100, x: 690, y: 430 },
    { id: "nvda", l: "Nvidia", g: "chip", buf: 180, x: 890, y: 120 },
    { id: "amd", l: "AMD", g: "chip", buf: 25, x: 890, y: 260 },
    { id: "tsmc", l: "TSMC and memory makers", g: "chip", buf: 150, x: 890, y: 400 },
    { id: "cnlab", l: "Chinese labs (state-backed)", g: "cn", buf: 40, x: 890, y: 540 },
    { id: "yotta", l: "Yotta", g: "in", buf: 0.25, gpu: 1.5, x: 470, y: 560 },
    { id: "iifcl", l: "IIFCL", g: "in", buf: 3, x: 330, y: 640 },
    { id: "inbank", l: "Indian banks and NBFCs", g: "in", buf: 20, x: 140, y: 640 },
    { id: "indiaai", l: "IndiaAI Mission", g: "in", buf: 1.2, x: 640, y: 640 }
  ],
  edges: [
    ["msft", "oai", 250, "contract", "goswami26"],
    ["orcl", "oai", 300, "contract", "oracleOAI"],
    ["cw", "oai", 22.4, "contract", "cwOAI"],
    ["nvda", "oai", 30, "equity", "goswami26"],
    ["amd", "oai", 15, "contract", "own"],
    ["vc", "oai", 60, "equity", "own"],
    ["msft", "anth", 30, "contract", "msftAnth"],
    ["msft", "anth", 5, "equity", "msftAnth"],
    ["nvda", "anth", 10, "equity", "msftAnth"],
    ["amzn", "anth", 8, "equity", "crnAmazon"],
    ["goog", "anth", 20, "contract", "own"],
    ["vc", "anth", 65, "equity", "anthRaise"],
    ["vc", "xai", 30, "equity", "own"],
    ["pc", "xai", 12, "loan", "own"],
    ["pc", "cw", 35, "loan", "aiDebt3"],
    ["bank", "cw", 10, "loan", "own"],
    ["pc", "neo", 25, "loan", "own"],
    ["bond", "orcl", 45, "loan", "aiDebt2"],
    ["bank", "orcl", 38, "loan", "aiDebt"],
    ["bond", "spv", 27, "loan", "aiDebt"],
    ["tsmc", "nvda", 60, "contract", "own"],
    ["iifcl", "yotta", 0.4, "loan", "yottaDebt"],
    ["inbank", "yotta", 0.62, "loan", "yottaDebt"],
    ["yotta", "indiaai", 0.3, "contract", "own"]
  ]
};

/* Token fertility: tokens needed for the same question relative to English.
   IndicDBBench Table 22 (aligned question pairs, 15,612 tasks). Accuracy drop is the
   mean execution-accuracy drop versus English across models, in percentage points. */
window.FERT = {
  langs: ["Hindi", "Bengali", "Marathi", "Tamil", "Telugu", "Hinglish"],
  tok: ["Llama 3.3", "Qwen3", "DeepSeek V3.2", "MiniMax M2.7"],
  table: {
    Hindi:    [2.64, 4.53, 2.90, 2.98],
    Bengali:  [6.03, 5.15, 2.08, 3.92],
    Marathi:  [2.85, 4.67, 3.05, 3.31],
    Tamil:    [7.90, 6.29, 3.22, 4.13],
    Telugu:   [8.66, 7.21, 3.90, 4.40],
    Hinglish: [1.34, 1.33, 1.36, 1.36]
  },
  drop: { Hindi: 9.1, Bengali: 7.7, Marathi: 9.9, Tamil: 8.3, Telugu: 12.8, Hinglish: 6.3 },
  enTokens: 35,
  sample: {
    English: "How many road accidents were recorded in Guntur district in 2023?",
    Hindi: "2023 में गुंटूर ज़िले में कितनी सड़क दुर्घटनाएँ दर्ज हुईं?",
    Bengali: "২০২৩ সালে গুন্টুর জেলায় কতগুলি সড়ক দুর্ঘটনা নথিভুক্ত হয়েছে?",
    Marathi: "२०२३ मध्ये गुंटूर जिल्ह्यात किती रस्ते अपघात नोंदवले गेले?",
    Tamil: "2023 இல் குண்டூர் மாவட்டத்தில் எத்தனை சாலை விபத்துகள் பதிவாகின?",
    Telugu: "2023లో గుంటూరు జిల్లాలో ఎన్ని రోడ్డు ప్రమాదాలు నమోదయ్యాయి?",
    Hinglish: "2023 mein Guntur district mein kitne road accidents record hue?"
  }
};

/* The data register shown on the Method tab and offered as CSV. */
window.REGISTER = [
  ["Frontier training compute growth", "5x per year since 2020 (90% CI 4-6x)", "Q1, Simulator", "epochTrends"],
  ["Frontier training cost growth", "3.5x per year since 2020 (90% CI 2.8-4.4x)", "Q1", "epochTrends"],
  ["Largest documented training run cost", "About $490-500m (Grok 4, about 5e26 FLOP)", "Q1 preset", "grok4"],
  ["Lag of best open-weight model behind best closed model", "4 months on average since Jan 2026 (8 ECI points)", "Q1", "epochGap"],
  ["Fall in the cost of reaching a fixed capability", "Roughly 5-10x per year", "Q1, Q2, Simulator", "epochBurden"],
  ["Fall in price for a fixed capability, by task", "9x to 900x per year, median about 50x", "Q1 slider range", "epochPrice"],
  ["Algorithmic progress as main driver of price falls", "Price of fixed performance falls faster than hardware cost", "Q1 context", "gundlach"],
  ["Argument that returns to scale are weakening", "Smaller models now match much larger ones; compute-performance link loosening", "Overview context", "hooker"],
  ["Reports of diminishing pretraining returns", "Labs reported smaller gains from larger pretraining runs", "Overview context", "tc24"],
  ["Reinforcement learning scaling follows a saturating curve", "Sigmoid fit over 400,000 GPU-hours of experiments", "Overview context", "scaleRL"],
  ["Token fertility, Telugu vs English", "3.90x (DeepSeek) to 8.66x (Llama 3.3); mean 6.04x", "Q2", "indicdb"],
  ["Token fertility, Hindi vs English", "2.64x (Llama 3.3) to 4.53x (Qwen3); mean 3.26x", "Q2", "indicdb"],
  ["Token fertility, Hinglish vs English", "1.33x to 1.36x", "Q2", "indicdb"],
  ["Accuracy drop, Indic vs English (text-to-SQL)", "6.3 (Hinglish) to 12.8 (Telugu) percentage points", "Q2", "indicdb"],
  ["Median API price across 227 models", "$0.75 input, $3.00 output per million tokens", "Q2 default", "benchlm"],
  ["Anthropic annualised revenue run rate", "$65bn (end Jul 2026); about $81bn (31 Oct 2026)", "Q1 comparison, Simulator", "cnbcAnth"],
  ["OpenAI annualised revenue run rate", "About $40bn (reported Aug 2026)", "Q1 comparison", "cnbcAnth"],
  ["Big-four hyperscaler 2026 capex guidance", "About $720-745bn after Q3 2026 earnings", "Overview, Simulator", "capex"],
  ["Hyperscaler AI investment vs AI revenue, 2024-25", "About $560bn against about $35bn", "Overview", "goswami26"],
  ["AI revenue needed by 2030 to sustain investment", "About $2tn a year (Bain, cited)", "Simulator calibration", "goswami26"],
  ["H100 rental price", "About $8/hr (2023); trough about $1.70 (Oct 2025); about $2.9-3.1 (Nov 2026)", "Q3", "silicon"],
  ["IndiaAI average user rate", "About ₹65 per GPU-hour; ₹92 for H100", "Q2, Q3", "indiaRate"],
  ["IndiaAI shared compute", "38,000 GPUs (Dec 2025); 45,000+ (Jun 2026); target 100,000", "Overview", "india45k"],
  ["IndiaAI foundation model support", "BharatGen about ₹1,058 crore; Sarvam about ₹247 crore; 12 large and 8 small models funded", "Q1 comparison", "medianama"],
  ["Sarvam open-weight releases", "30B and 105B (10.3B active) models, Apache 2.0, Feb-Mar 2026", "Q1 context", "sarvam"],
  ["Yotta external debt", "US$1.02bn at Mar 2026 plus US$412m owed to suppliers; IIFCL loan US$400m with hardware as security", "Q3", "yottaDebt"],
  ["Yotta Blackwell cluster", "Over $2bn for 20,736 Blackwell Ultra GPUs (about $96,000 per GPU, all-in)", "Q3 default capex", "yottaBW"],
  ["Hyperscaler server useful lives", "Microsoft and Alphabet 6 years; Meta 5.5; Amazon cut a subset from 6 to 5", "Q1 dial, Q3", "depr"],
  ["India data centre capacity", "About 1.64 GW (JLL, Jun 2026); 1.75 GW (CBRE, H1 2026)", "Overview", "jll"],
  ["Best open-weight models by capability score, May 2026", "Kimi K2.6 151.6 (China); gpt-oss-120b 140.8 (US); Magistral Small 1.1 133.2 (France); best closed GPT-5.5 Pro 159.4", "Q4", "epochGap"],
  ["Frontier capability gain per year", "About 15.5 ECI points a year since April 2024; 8.3 before", "Q4", "epochPace"],
  ["Chinese lag behind the US frontier", "7 months on average since 2023", "Q4 context", "epochUSCN"],
  ["Open-model downloads by origin", "Qwen 942m cumulative vs Llama 476m (Mar 2026); Chinese models passed US models in late July 2025", "Q4", "atom"],
  ["Qwen share of new model forks", "More than 40% by Aug 2025, against about 15% for Llama", "Q4", "atom"],
  ["Reported distillation campaigns", "16m+ exchanges via about 24,000 accounts: MiniMax 13m+, Moonshot 3.4m+, DeepSeek 150k+", "Q5", "anthDistill"],
  ["s1 reasoning model", "Under $50 of compute; 1,000 examples from Gemini; 26 minutes on 16 H100s", "Q5", "s1"],
  ["Sky-T1 reasoning model", "About $450 to train", "Q5", "skyT1"],
  ["US remote-access rule", "Restricts remote access to advanced chips; revokes model-weight controls (19 Nov 2026)", "Q5", "bisRemote"],
  ["Remote Access Security Act", "Passed the House 369-22 in Jan 2026; would treat API and cloud access as an export; stalled in Senate", "Q5", "rasa"],
  ["OpenAI-Oracle contract", "$300bn over about five years", "Burst", "oracleOAI"],
  ["OpenAI-CoreWeave contracts", "$22.4bn in total", "Burst", "cwOAI"],
  ["Anthropic-Microsoft-Nvidia deal", "$30bn Azure commitment; Nvidia up to $10bn and Microsoft up to $5bn of investment", "Burst", "msftAnth"],
  ["Hyperion SPV bonds", "$27bn at 6.581% due 2049, off Meta's balance sheet; Oracle cut to BBB- in Jul 2026", "Burst", "aiDebt"],
  ["Dot-com fibre", "About 80 million miles laid; 85-95% unused at the peak", "Burst", "goswami26"]
];

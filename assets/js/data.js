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
  benchlm: { t: "BenchLM, LLM pricing statistics (Nov 2026)", u: "https://benchlm.ai/stats/llm-pricing", g: "C" }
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
  ["India data centre capacity", "About 1.64 GW (JLL, Jun 2026); 1.75 GW (CBRE, H1 2026)", "Overview", "jll"]
];

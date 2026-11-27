# Shelf Life, Script and Silicon

An interactive dashboard on three narrow questions about the cost of building and running AI models
in India, and who carries the risk if the AI investment cycle turns. It is a companion to
[The AI Investment Cycle](https://takshashila.org.in/content/publications/20260708-ai-investment-cycle.html)
(Arindam Goswami, Takshashila Discussion Document 2026-21).

1. **Shelf life.** How long does a trained model hold its price, and how much must it earn in that
   time to repay its training run?
2. **Script premium.** How much more does the same question cost in an Indian language, and at what
   scale does adapting an open-weight model pay?
3. **Silicon risk.** If the cycle corrects, what happens to the price of a GPU-hour in India, and
   whose balance sheet takes the loss?

A fourth tab runs the investment cycle forward to 2032 as a stock-and-flow model built on the causal
loops in Goswami (2026), and a fifth links findings to recommendations.

Plain HTML, CSS and JavaScript. No build step and no libraries; charts are hand-drawn SVG. The only
external request is Google Fonts.

## Deploying to GitHub Pages

Push this folder to the default branch, then Settings → Pages → Deploy from a branch → `main`,
`/ (root)`. `.nojekyll` must be committed (it is a dotfile; check with `git ls-files | grep nojekyll`).

When you change a script or the stylesheet, bump the `?v=` number on its tag in `index.html` so
returning visitors get the new file.

To preview locally: `python -m http.server 8765`, then open http://localhost:8765.

## Files

```
index.html               All seven tabs; prose and formula blocks
assets/css/app.css       Takshashila palette, layout, widgets
assets/js/data.js        Source register (with grades) and IndicDBBench token ratios
assets/js/models.js      The four models as pure functions: q1, q2, q3, sim
assets/js/core.js        DOM helpers, sliders, SVG chart frame, tabs, tooltips
assets/js/overview.js    Masthead animation, card visuals, pipeline diagram, prose numbers
assets/js/q1.js          Shelf life lab panel and the generations ring
assets/js/q2.js          Token visual and the rent-or-adapt lab panel
assets/js/q3.js          Owner, lender and buyer lab panel
assets/js/sim.js         Stock-and-flow simulator
assets/js/recs.js        Findings-to-recommendations flow and the data register table
```

Every number quoted in the prose (`data-v` attributes) is computed from `models.js` at page load,
so text and charts cannot disagree. If you change a default in `overview.js` (`DEF`), the prose
updates with it.

## Sources and grades

A primary or peer-reviewed; B reputable secondary or company disclosure reported by the press;
C industry estimate or tracker; own = our assumption, always exposed as a slider. Grade D material is
not used. The full register is on the Method tab and downloads as CSV.

The equations in Q1 and Q3 and the simulator are our constructions. Their measured inputs (price
decline at fixed capability, open-weight lag, token ratios, GPU rental history) come from Epoch AI,
IndicDBBench and market indices. Blackwell-class rental prices in India, serving throughput and
adaptation cost are assumptions.

## Data date

Figures are as available on 27 November 2026.

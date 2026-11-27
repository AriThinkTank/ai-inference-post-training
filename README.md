# India in the AI Investment Cycle

An interactive dashboard of research questions on the economics and geopolitics of AI for India. It is
a companion to [The AI Investment Cycle](https://takshashila.org.in/content/publications/20260708-ai-investment-cycle.html)
(Arindam Goswami, Takshashila Discussion Document 2026-21).

Research questions:

1. **Shelf life.** How long does a trained model hold its price, and how much must it earn in that
   time to repay its training run?
2. **Script premium.** How much more does the same question cost in an Indian language, and at what
   scale does adapting an open-weight model pay?
3. **Silicon risk.** If the cycle corrects, what happens to the price of a GPU-hour in India, and
   whose balance sheet takes the loss?
4. **Open weights.** If Indian builders could not use Chinese open weights, how far behind the frontier
   would they fall, and what happens if publishers stop releasing?
5. **Distillation.** What does it cost to copy a frontier model's skills through its API, and why do
   chip export controls not reach it?
6. **Memory chips.** When AI buys up the world's memory chips, what happens to the phones and cars India
   makes and buys, and what changes as China's memory makers catch up? Includes a wafer tug-of-war
   simulation to 2030.

Simulations: a stock-and-flow **cycle simulator** built on the causal loops in Goswami (2026), and
**After the burst**, a default cascade through the AI financing web followed by the alternatives open
to India and the world. A recommendations tab links findings to recommendations.

Plain HTML, CSS and JavaScript. No build step and no libraries; charts are hand-drawn SVG. The only
external request is Google Fonts.

## Deploying to GitHub Pages

Push this folder to the default branch, then Settings → Pages → Deploy from a branch → `main`,
`/ (root)`. `.nojekyll` must be committed (check with `git ls-files | grep nojekyll`).

When you change a script or the stylesheet, bump the `?v=` number on the tags in `index.html` so
returning visitors get the new file.

To preview locally: `python -m http.server 8765`, then open http://localhost:8765.

## Files

```
index.html               All tabs; prose and formula blocks
assets/css/app.css       Takshashila palette, layout, widgets
assets/js/data.js        Source register with grades; token ratios; open-weight scores; financing web
assets/js/models.js      Models as pure functions: q1 to q5, the cycle simulator, the burst cascade
assets/js/core.js        DOM helpers, sliders, SVG chart frame, tabs, tooltips
assets/js/overview.js    Masthead, card visuals, pipeline diagram, numbers quoted in the prose
assets/js/q1.js … q5.js  Lab panels for the research questions
assets/js/formulas.js    Step-by-step formula builders, with the reasoning for every number
assets/js/lifecycle.js   Hardware and software engines widget; chips, rules, models and money timeline
assets/js/memory.js      Memory-chip wafer simulation
assets/js/sim.js         Cycle simulator
assets/js/burst.js       After-the-burst network simulation
assets/js/recs.js        Findings-to-recommendations flow, data register, exposure table
```

Every number quoted in the prose (`data-v` attributes) is computed from `models.js` at page load,
so text and charts cannot disagree.

## Sources and grades

A primary or peer-reviewed; B reputable secondary or company disclosure reported by the press;
C industry estimate or tracker; own = our assumption, always exposed as a control. Grade D material is
not used. The full register is on the Method tab and downloads as CSV.

The equations and both simulations are our constructions. Measured inputs come from Epoch AI,
IndicDBBench, the ATOM Report, company and regulatory disclosures, and market indices. Firm buffers
in the burst simulation, several exposure amounts, Blackwell-class rents in India, distillation
account costs and serving throughput are assumptions, marked as such.

## Data date

Figures are as available on 27 November 2026.

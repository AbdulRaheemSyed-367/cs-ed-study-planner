# CS Ed Study Planner

A free, browser-based research-design toolkit for computer science education studies. Built for the Judson University EdD in Computer Science career-focused professional project.

**Live tool:** https://YOUR-USERNAME.github.io/cs-ed-study-planner/

## What it does
1. **Power and sample size** for independent and paired t-tests, correlations and two-proportion comparisons, with a **classroom clustering** adjustment (design effect = 1 + (m - 1) x ICC) and an attrition allowance.
2. **Survey reliability**: Cronbach's alpha, corrected item-total correlations and alpha-if-item-deleted from pasted item scores.
3. **Ethics, equity and validity checklist** for CS education studies.
4. **Study plan summary** with an auto-written sample-size justification, printable or copyable.

## Privacy and data
No server, no tracking, no cookies. Everything runs locally in the browser. The built-in practice data are **fictional** and are labeled as such; no data in this project are presented as research evidence.

## Validation
`node tests/validate.js` compares the power functions with reference values computed in SciPy (noncentral t and normal distributions). Cronbach's alpha was checked against a NumPy calculation. Known benchmarks reproduced: d = 0.5, alpha = .05, power = .80 gives 64 per group; paired gives 34 pairs.

## Limitations
Cluster designs use the design-effect approximation and do not reduce degrees of freedom. ICC values must come from literature or pilot data. The tool supports planning and does not replace a statistician or IRB review.

## Run locally / license
Open `index.html` in any browser. MIT License.

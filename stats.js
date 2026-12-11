// CS Ed Study Planner - statistics core (no dependencies). Works in browser and Node.
(function (root) {
  const S = {};
  function lgamma(x) { // Lanczos
    const g = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x);
    x -= 1; let a = 0.99999999999980993; const t = x + 7.5;
    for (let i = 0; i < 8; i++) a += g[i] / (x + i + 1);
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  }
  function normCdf(x) { // Hart / W. J. Cody style via erfc
    const z = Math.abs(x) / Math.SQRT2, t = 1 / (1 + 0.5 * z);
    const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? 1 - 0.5 * r : 0.5 * r;
  }
  function normInv(p) { let lo = -10, hi = 10; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; normCdf(m) < p ? lo = m : hi = m; } return (lo + hi) / 2; }
  // Noncentral t CDF by numerical integration over the chi-square mixing variable
  function ntCdf(t, df, delta) {
    const sd = Math.sqrt(2 * df), lo = Math.max(1e-9, df - 9 * sd), hi = df + 11 * sd + 20, N = 800, h = (hi - lo) / N;
    const lc = -(df / 2) * Math.log(2) - lgamma(df / 2); let sum = 0;
    for (let i = 0; i <= N; i++) {
      const v = lo + i * h, f = Math.exp(lc + (df / 2 - 1) * Math.log(v) - v / 2);
      const w = i === 0 || i === N ? 1 : i % 2 ? 4 : 2;
      sum += w * f * normCdf(t * Math.sqrt(v / df) - delta);
    }
    return Math.min(1, Math.max(0, sum * h / 3));
  }
  function tCrit(p, df) { let lo = 0, hi = 50; for (let i = 0; i < 45; i++) { const m = (lo + hi) / 2; ntCdf(m, df, 0) < p ? lo = m : hi = m; } return (lo + hi) / 2; }
  function powerT(d, df, delta, alpha) { const tc = tCrit(1 - alpha / 2, df); return 1 - ntCdf(tc, df, delta) + ntCdf(-tc, df, delta); }
  S.powerIndependent = (d, nPerGroup, alpha) => powerT(d, 2 * nPerGroup - 2, d * Math.sqrt(nPerGroup / 2), alpha);
  S.powerPaired = (d, n, alpha) => powerT(d, n - 1, d * Math.sqrt(n), alpha);
  S.powerCorrelation = (r, n, alpha) => { const z = Math.atanh(Math.abs(r)) * Math.sqrt(n - 3), c = normInv(1 - alpha / 2); return 1 - normCdf(c - z) + normCdf(-c - z); };
  S.powerProportions = (p1, p2, n, alpha) => { const h = Math.abs(2 * Math.asin(Math.sqrt(p1)) - 2 * Math.asin(Math.sqrt(p2))), c = normInv(1 - alpha / 2), z = h * Math.sqrt(n / 2); return 1 - normCdf(c - z) + normCdf(-c - z); };
  S.findN = function (powerFn, target, min, max) { // smallest n with power >= target
    let lo = min, hi = min; while (hi < max && powerFn(hi) < target) { lo = hi; hi *= 2; }
    if (hi >= max && powerFn(max) < target) return null;
    hi = Math.min(hi, max); lo = Math.max(min, lo);
    while (lo < hi) { const m = Math.floor((lo + hi) / 2); powerFn(m) >= target ? hi = m : lo = m + 1; }
    return lo;
  };
  S.designEffect = (m, icc) => 1 + (m - 1) * icc;
  // Reliability
  const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
  const variance = a => { const m = mean(a); return a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1); };
  function corr(a, b) { const ma = mean(a), mb = mean(b); let n = 0, da = 0, db = 0; for (let i = 0; i < a.length; i++) { n += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) ** 2; db += (b[i] - mb) ** 2; } return n / Math.sqrt(da * db); }
  function alpha(cols) { const k = cols.length, tot = cols[0].map((_, i) => cols.reduce((s, c) => s + c[i], 0)); return k / (k - 1) * (1 - cols.reduce((s, c) => s + variance(c), 0) / variance(tot)); }
  S.reliability = function (rows) { // rows: array of respondents, each an array of item scores
    const k = rows[0].length, cols = Array.from({ length: k }, (_, j) => rows.map(r => r[j]));
    const items = cols.map((c, j) => { const rest = cols.filter((_, i) => i !== j), restTot = rows.map((_, i) => rest.reduce((s, x) => s + x[i], 0)); return { item: j + 1, itemRest: corr(c, restTot), alphaIfDeleted: k > 2 ? alpha(rest) : NaN }; });
    return { n: rows.length, k, alpha: alpha(cols), items };
  };
  S.lgamma = lgamma; S.normCdf = normCdf; S.normInv = normInv;
  root.Stats = S; if (typeof module !== 'undefined') module.exports = S;
})(typeof window !== 'undefined' ? window : globalThis);

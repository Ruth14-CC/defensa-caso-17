window.Caso17 = window.Caso17 || {};

window.Caso17.MathEngine = (() => {
  const A = 30;
  const C = 40;
  const DEFAULT_M = 120;

  function benefit(x, y) {
    return A * Math.sqrt(Math.max(x, 0)) + C * Math.sqrt(Math.max(y, 0));
  }

  function bmgX(x) {
    return 15 / Math.sqrt(Math.max(x, 1e-6));
  }

  function bmgY(y) {
    return 20 / Math.sqrt(Math.max(y, 1e-6));
  }

  function optimalForBudget(M = DEFAULT_M) {
    const xStar = 0.36 * M;
    const yStar = 0.64 * M;
    const bStar = 50 * Math.sqrt(M);
    const lambdaStar = 25 / Math.sqrt(M);
    return {
      M, xStar, yStar, bStar, lambdaStar,
      bxOpt: A * Math.sqrt(xStar),
      byOpt: C * Math.sqrt(yStar),
    };
  }

  function evaluateScenario(x, M = DEFAULT_M) {
    const clampedX = Math.min(Math.max(x, 0.01), M - 0.01);
    const y = M - clampedX;
    const opt = optimalForBudget(M);
    const B = benefit(clampedX, y);
    const mx = bmgX(clampedX);
    const my = bmgY(y);
    const diffB = B - opt.bStar;
    const isOptimal = Math.abs(clampedX - opt.xStar) < 0.35;
    return { x: clampedX, y, M, B, mx, my, diffB, isOptimal, opt };
  }

  const SCENARIOS_TABLE = [10, 20, 30, 43.2, 60, 80, 100];

  function renderMath(el, tex, displayMode = true) {
    if (!el || typeof katex === 'undefined') return;
    katex.render(tex, el, { displayMode, throwOnError: false });
  }

  return {
    A, C, DEFAULT_M,
    benefit, bmgX, bmgY,
    optimalForBudget, evaluateScenario,
    SCENARIOS_TABLE, renderMath
  };
})();

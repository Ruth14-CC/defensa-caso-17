window.Caso17 = window.Caso17 || {};

window.Caso17.App = (() => {
  const { evaluateScenario, optimalForBudget, SCENARIOS_TABLE, bmgX, bmgY, benefit } = window.Caso17.MathEngine;
  let currentTurn = 1;
  const TOTAL_TURNS = 5;

  function goToTurn(turn) {
    currentTurn = Math.min(Math.max(turn, 1), TOTAL_TURNS);
    document.querySelectorAll('.turn-section').forEach(sec => {
      sec.classList.toggle('active', Number(sec.dataset.turn) === currentTurn);
    });
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.toggle('active', Number(btn.dataset.turn) === currentTurn);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (currentTurn === 4) {
      setTimeout(() => window.Caso17.Charts.render(), 60);
    }
  }

  function updateMiniChallenge(xVal) {
    const x = Number(xVal);
    const y = 120 - x;
    const B = benefit(x, y);
    document.getElementById('mini-x').textContent = x.toFixed(1);
    document.getElementById('mini-y').textContent = y.toFixed(1);
    document.getElementById('mini-b').textContent = B.toFixed(2);
    const msg = document.getElementById('mini-feedback');
    if (Math.abs(x - 60) < 0.5) {
      msg.className = 'status-banner status-warn';
      msg.textContent = '50/50 → 542.22 (pierde 5.50 unid.)';
    } else if (x <= 1) {
      msg.className = 'status-banner status-bad';
      msg.textContent = 'Solo Tecnología → 438.18 (pierde 109.54 unid.)';
    } else {
      msg.className = 'status-banner status-warn';
      msg.textContent = 'Sin cálculo multivariable no se garantiza el máximo.';
    }
  }

  function updateSimulator() {
    const M = Number(document.getElementById('sim-m').value);
    const xSlider = document.getElementById('sim-x');
    xSlider.max = (M - 1).toFixed(1);
    let x = Number(xSlider.value);
    if (x >= M) { x = M - 1; xSlider.value = x; }

    const s = evaluateScenario(x, M);
    document.getElementById('sim-m-label').textContent = `${M}`;
    document.getElementById('sim-x-label').textContent = `${s.x.toFixed(1)} (${((s.x / M) * 100).toFixed(0)}%)`;
    document.getElementById('sim-y-label').textContent = `${s.y.toFixed(1)} (${((s.y / M) * 100).toFixed(0)}%)`;

    document.getElementById('kpi-b').textContent = s.B.toFixed(2);
    document.getElementById('kpi-b-diff').textContent = s.isOptimal ? 'Máximo global' : `${s.diffB.toFixed(2)} vs óptimo`;
    document.getElementById('kpi-mx').textContent = s.mx.toFixed(4);
    document.getElementById('kpi-my').textContent = s.my.toFixed(4);
    document.getElementById('kpi-lam').textContent = s.opt.lambdaStar.toFixed(4);

    // Actualizar texto algebraico estilo GeoGebra
    document.getElementById('ggb-eq-plane').textContent = `p: x + y = ${M}`;
    document.getElementById('ggb-eq-opt').textContent = `P* = (${s.opt.xStar.toFixed(1)}, ${s.opt.yStar.toFixed(1)}, ${s.opt.bStar.toFixed(2)})`;

    const eqBanner = document.getElementById('eq-status');
    if (s.isOptimal) {
      eqBanner.className = 'status-banner status-ok';
      eqBanner.textContent = `✅ Equilibrio Óptimo: BMg_x = BMg_y = λ* ≈ ${s.opt.lambdaStar.toFixed(4)}`;
    } else if (s.mx > s.my) {
      eqBanner.className = 'status-banner status-warn';
      eqBanner.textContent = `⚖️ BMg_x > BMg_y → Aumentar x`;
    } else {
      eqBanner.className = 'status-banner status-warn';
      eqBanner.textContent = `⚖️ BMg_y > BMg_x → Aumentar y`;
    }

    window.Caso17.Charts.render(s.x, M);
  }

  function buildScenarioTable() {
    const tbody = document.getElementById('scenario-tbody');
    tbody.innerHTML = '';
    SCENARIOS_TABLE.forEach(xVal => {
      const yVal = 120 - xVal;
      const bVal = benefit(xVal, yVal);
      const isOpt = Math.abs(xVal - 43.2) < 0.01;
      const tr = document.createElement('tr');
      if (isOpt) tr.className = 'opt-row';
      tr.innerHTML = `
        <td>${xVal.toFixed(1)}</td>
        <td>${yVal.toFixed(1)}</td>
        <td>${bVal.toFixed(2)}</td>
        <td>${bmgX(xVal).toFixed(2)}</td>
        <td>${bmgY(yVal).toFixed(2)}</td>
        <td>${isOpt ? '⭐ Óptimo' : (xVal === 60 ? '50 / 50' : 'Subóptimo')}</td>
      `;
      tr.addEventListener('click', () => {
        document.getElementById('sim-m').value = 120;
        document.getElementById('sim-x').value = xVal;
        updateSimulator();
      });
      tbody.appendChild(tr);
    });
  }

  function updateCreditCalc() {
    const cost = Number(document.getElementById('credit-cost').value) || 0;
    const extraM = Number(document.getElementById('credit-delta-m').value) || 1;
    const baseOpt = optimalForBudget(120);
    const newOpt = optimalForBudget(120 + extraM);
    const realGain = newOpt.bStar - baseOpt.bStar;
    const netGain = realGain - cost * extraM;
    const verdict = document.getElementById('credit-verdict');

    document.getElementById('credit-new-b').textContent = newOpt.bStar.toFixed(2);
    document.getElementById('credit-gain').textContent = `+${realGain.toFixed(2)}`;
    document.getElementById('credit-net').textContent = `${netGain >= 0 ? '+' : ''}${netGain.toFixed(2)}`;

    if (cost < baseOpt.lambdaStar && netGain > 0) {
      verdict.className = 'status-banner status-ok';
      verdict.textContent = `✅ RENTABLE (${cost.toFixed(2)} < λ* = 2.2822)`;
    } else {
      verdict.className = 'status-banner status-bad';
      verdict.textContent = `❌ NO RENTABLE (${cost.toFixed(2)} ≥ λ* = 2.2822)`;
    }
  }

  function init() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => goToTurn(Number(btn.dataset.turn)));
    });

    // Atajos discretos con flechas del teclado (sin barra inferior)
    document.addEventListener('keydown', e => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      if (e.key === 'ArrowRight') goToTurn(currentTurn + 1);
      if (e.key === 'ArrowLeft') goToTurn(currentTurn - 1);
    });

    document.getElementById('btn-fullscreen').addEventListener('click', () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen();
      else document.exitFullscreen();
    });

    const miniSlider = document.getElementById('mini-slider');
    miniSlider.addEventListener('input', e => updateMiniChallenge(e.target.value));
    document.getElementById('btn-mini-50').addEventListener('click', () => { miniSlider.value = 60; updateMiniChallenge(60); });
    document.getElementById('btn-mini-tech').addEventListener('click', () => { miniSlider.value = 0.5; updateMiniChallenge(0.5); });

    const testX = document.getElementById('test-deriv-x');
    const updateDerivTest = () => {
      const xv = Math.max(0.5, Number(testX.value) || 43.2);
      const yv = Math.max(0.5, 120 - xv);
      document.getElementById('test-deriv-out').textContent =
        `x=${xv.toFixed(1)}, y=${yv.toFixed(1)}  →  BMg_x=${bmgX(xv).toFixed(3)} | BMg_y=${bmgY(yv).toFixed(3)}`;
    };
    testX.addEventListener('input', updateDerivTest);
    updateDerivTest();

    document.getElementById('sim-x').addEventListener('input', updateSimulator);
    document.getElementById('sim-m').addEventListener('input', () => {
      const M = Number(document.getElementById('sim-m').value);
      document.getElementById('sim-x').value = (0.36 * M).toFixed(2);
      updateSimulator();
    });
    document.getElementById('btn-sim-opt').addEventListener('click', () => {
      const M = Number(document.getElementById('sim-m').value);
      document.getElementById('sim-x').value = (0.36 * M).toFixed(2);
      updateSimulator();
    });
    document.getElementById('btn-sim-50').addEventListener('click', () => {
      const M = Number(document.getElementById('sim-m').value);
      document.getElementById('sim-x').value = (0.5 * M).toFixed(2);
      updateSimulator();
    });
    document.getElementById('btn-sim-121').addEventListener('click', () => {
      document.getElementById('sim-m').value = 121;
      document.getElementById('sim-x').value = (0.36 * 121).toFixed(2);
      updateSimulator();
    });

    document.getElementById('credit-cost').addEventListener('input', updateCreditCalc);
    document.getElementById('credit-delta-m').addEventListener('input', updateCreditCalc);

    window.Caso17.Steppers.init();
    window.Caso17.Charts.init();
    buildScenarioTable();
    updateMiniChallenge(60);
    updateSimulator();
    updateCreditCalc();
    goToTurn(1);
  }

  document.addEventListener('DOMContentLoaded', init);
  return { goToTurn };
})();

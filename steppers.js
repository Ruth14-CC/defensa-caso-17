window.Caso17 = window.Caso17 || {};

window.Caso17.Steppers = (() => {
  const { renderMath } = window.Caso17.MathEngine;

  const DERIV_STEPS = {
    x: [
      {
        label: "Paso 1 · Forma exponencial",
        tex: String.raw`B({\color{#2563EB}x}, {\color{#059669}y}) = 30{\color{#2563EB}x}^{1/2} + 40{\color{#059669}y}^{1/2}`
      },
      {
        label: "Paso 2 · Derivar respecto a x (y constante)",
        tex: String.raw`\frac{\partial B}{\partial {\color{#2563EB}x}} = \frac{\partial}{\partial {\color{#2563EB}x}}\!\left(30{\color{#2563EB}x}^{1/2}\right) + \underbrace{\frac{\partial}{\partial {\color{#2563EB}x}}\!\left(40{\color{#059669}y}^{1/2}\right)}_{=\,0}`
      },
      {
        label: "Paso 3 · Regla de la potencia",
        tex: String.raw`\frac{\partial B}{\partial {\color{#2563EB}x}} = 30 \cdot \left(\frac{1}{2}\right){\color{#2563EB}x}^{\frac{1}{2} - 1} = 15{\color{#2563EB}x}^{-1/2}`
      },
      {
        label: "Paso 4 · Beneficio Marginal Comercial (BMg_x)",
        tex: String.raw`BMg_{\color{#2563EB}x} = \frac{\partial B}{\partial {\color{#2563EB}x}} = \frac{15}{\sqrt{{\color{#2563EB}x}}} > 0`
      }
    ],
    y: [
      {
        label: "Paso 1 · Forma exponencial",
        tex: String.raw`B({\color{#2563EB}x}, {\color{#059669}y}) = 30{\color{#2563EB}x}^{1/2} + 40{\color{#059669}y}^{1/2}`
      },
      {
        label: "Paso 2 · Derivar respecto a y (x constante)",
        tex: String.raw`\frac{\partial B}{\partial {\color{#059669}y}} = \underbrace{\frac{\partial}{\partial {\color{#059669}y}}\!\left(30{\color{#2563EB}x}^{1/2}\right)}_{=\,0} + \frac{\partial}{\partial {\color{#059669}y}}\!\left(40{\color{#059669}y}^{1/2}\right)`
      },
      {
        label: "Paso 3 · Regla de la potencia",
        tex: String.raw`\frac{\partial B}{\partial {\color{#059669}y}} = 40 \cdot \left(\frac{1}{2}\right){\color{#059669}y}^{\frac{1}{2} - 1} = 20{\color{#059669}y}^{-1/2}`
      },
      {
        label: "Paso 4 · Beneficio Marginal Tecnología (BMg_y)",
        tex: String.raw`BMg_{\color{#059669}y} = \frac{\partial B}{\partial {\color{#059669}y}} = \frac{20}{\sqrt{{\color{#059669}y}}} > 0`
      }
    ]
  };

  const SYSTEM_STEPS = [
    {
      label: "Paso 1 · Igualar λ (Equimarginalidad)",
      tex: String.raw`\frac{15}{\sqrt{{\color{#2563EB}x}}} = \frac{20}{\sqrt{{\color{#059669}y}}} \;\Longrightarrow\; \frac{\sqrt{{\color{#059669}y}}}{\sqrt{{\color{#2563EB}x}}} = \frac{20}{15} = \frac{4}{3}`
    },
    {
      label: "Paso 2 · Proporción óptima 16:9",
      tex: String.raw`\left(\frac{\sqrt{{\color{#059669}y}}}{\sqrt{{\color{#2563EB}x}}}\right)^2 = \left(\frac{4}{3}\right)^2 \;\Longrightarrow\; {\color{#059669}y} = \frac{16}{9}{\color{#2563EB}x}`
    },
    {
      label: "Paso 3 · Sustituir en x + y = 120",
      tex: String.raw`{\color{#2563EB}x} + \frac{16}{9}{\color{#2563EB}x} = 120 \;\Longrightarrow\; \frac{25}{9}{\color{#2563EB}x} = 120`
    },
    {
      label: "Paso 4 · Solución óptima (x*, y*)",
      tex: String.raw`{\color{#2563EB}x^*} = \frac{216}{5} = \mathbf{43.2}\;(36\%) \quad;\quad {\color{#059669}y^*} = \frac{384}{5} = \mathbf{76.8}\;(64\%)`,
      opt: true
    },
    {
      label: "Paso 5 · Multiplicador λ* y Beneficio Máximo B*",
      tex: String.raw`{\color{#D97706}\lambda^*} = \frac{5\sqrt{30}}{12} \approx \mathbf{2.2822} \quad;\quad {\color{#D97706}B^*} = 100\sqrt{30} \approx \mathbf{547.72}`,
      opt: true
    }
  ];

  const MATRIX_CELLS = {
    bxx: {
      title: "B_xx · Concavidad en x",
      tex: String.raw`B_{xx} = -\frac{15}{2\sqrt{x^3}} \;\Longrightarrow\; B_{xx}(43.2) \approx \mathbf{-0.02641 < 0}`
    },
    byy: {
      title: "B_yy · Concavidad en y",
      tex: String.raw`B_{yy} = -\frac{10}{\sqrt{y^3}} \;\Longrightarrow\; B_{yy}(76.8) \approx \mathbf{-0.01486 < 0}`
    },
    bxy: {
      title: "B_xy = B_yx · Teorema de Clairaut",
      tex: String.raw`B_{xy} = \frac{\partial}{\partial y}\!\left(15x^{-1/2}\right) = \mathbf{0} \quad;\quad B_{yx} = \mathbf{0}`
    },
    gxy: {
      title: "Gradiente de restricción g(x,y) = x + y - 120",
      tex: String.raw`g_x = \mathbf{1} \quad;\quad g_y = \mathbf{1}`
    },
    zero: {
      title: "Determinante Hessiano Orlado |H̄|",
      tex: String.raw`|\overline{H}| = -1(-0.01486) + 1(0.02641) = \mathbf{+0.04127 > 0}`
    }
  };

  let activeVar = 'x';
  let derivStepCount = 1;
  let sysStepCount = 1;
  let lagrangeBuilt = false;

  function renderDerivStepper() {
    const container = document.getElementById('deriv-steps-list');
    const steps = DERIV_STEPS[activeVar];
    container.innerHTML = '';
    for (let i = 0; i < derivStepCount; i++) {
      const s = steps[i];
      const div = document.createElement('div');
      div.className = `step-item ${activeVar === 'y' ? 'y-theme' : ''}`;
      div.innerHTML = `<div class="step-label">${s.label}</div><div class="math-display"></div>`;
      container.appendChild(div);
      renderMath(div.querySelector('.math-display'), s.tex, true);
    }
    document.getElementById('deriv-progress').textContent = `${derivStepCount} / ${steps.length}`;
  }

  function renderSystemStepper() {
    const container = document.getElementById('system-steps-list');
    container.innerHTML = '';
    for (let i = 0; i < sysStepCount; i++) {
      const s = SYSTEM_STEPS[i];
      const div = document.createElement('div');
      div.className = `step-item ${s.opt ? 'opt-theme' : ''}`;
      div.innerHTML = `<div class="step-label">${s.label}</div><div class="math-display"></div>`;
      container.appendChild(div);
      renderMath(div.querySelector('.math-display'), s.tex, true);
    }
    document.getElementById('sys-progress').textContent = `${sysStepCount} / ${SYSTEM_STEPS.length}`;
  }

  function inspectMatrixCell(key) {
    const info = MATRIX_CELLS[key];
    if (!info) return;
    document.querySelectorAll('.mat-cell').forEach(c => c.classList.toggle('selected', c.dataset.cell === key));
    document.getElementById('matrix-detail-title').textContent = info.title;
    renderMath(document.getElementById('matrix-detail-math'), info.tex, true);
  }

  function init() {
    document.getElementById('btn-var-x').addEventListener('click', () => {
      activeVar = 'x'; derivStepCount = 1;
      document.getElementById('btn-var-x').classList.add('btn-primary');
      document.getElementById('btn-var-y').classList.remove('btn-emerald');
      renderDerivStepper();
    });
    document.getElementById('btn-var-y').addEventListener('click', () => {
      activeVar = 'y'; derivStepCount = 1;
      document.getElementById('btn-var-y').classList.add('btn-emerald');
      document.getElementById('btn-var-x').classList.remove('btn-primary');
      renderDerivStepper();
    });

    document.getElementById('btn-deriv-prev').addEventListener('click', () => {
      if (derivStepCount > 1) { derivStepCount--; renderDerivStepper(); }
    });
    document.getElementById('btn-deriv-next').addEventListener('click', () => {
      if (derivStepCount < DERIV_STEPS[activeVar].length) { derivStepCount++; renderDerivStepper(); }
    });
    document.getElementById('btn-deriv-all').addEventListener('click', () => {
      derivStepCount = DERIV_STEPS[activeVar].length; renderDerivStepper();
    });

    document.getElementById('btn-build-lagrange').addEventListener('click', () => {
      lagrangeBuilt = !lagrangeBuilt;
      const box = document.getElementById('lagrange-result');
      box.style.display = lagrangeBuilt ? 'block' : 'none';
      if (lagrangeBuilt) {
        renderMath(
          document.getElementById('lagrange-eq-main'),
          String.raw`\mathcal{L}({\color{#2563EB}x}, {\color{#059669}y}, {\color{#D97706}\lambda}) = 30{\color{#2563EB}x}^{1/2} + 40{\color{#059669}y}^{1/2} - {\color{#D97706}\lambda}({\color{#2563EB}x} + {\color{#059669}y} - 120)`
        );
        renderMath(
          document.getElementById('lagrange-eq-sys'),
          String.raw`\begin{cases} \text{(I)} & \dfrac{15}{\sqrt{x}} - \lambda = 0 \;\Rightarrow\; \lambda = \dfrac{15}{\sqrt{x}} \\[8pt] \text{(II)} & \dfrac{20}{\sqrt{y}} - \lambda = 0 \;\Rightarrow\; \lambda = \dfrac{20}{\sqrt{y}} \\[8pt] \text{(III)} & x + y = 120 \end{cases}`
        );
      }
    });

    document.getElementById('btn-sys-prev').addEventListener('click', () => {
      if (sysStepCount > 1) { sysStepCount--; renderSystemStepper(); }
    });
    document.getElementById('btn-sys-next').addEventListener('click', () => {
      if (sysStepCount < SYSTEM_STEPS.length) { sysStepCount++; renderSystemStepper(); }
    });
    document.getElementById('btn-sys-all').addEventListener('click', () => {
      sysStepCount = SYSTEM_STEPS.length; renderSystemStepper();
    });

    document.querySelectorAll('.mat-cell').forEach(cell => {
      cell.addEventListener('click', () => inspectMatrixCell(cell.dataset.cell));
    });

    renderMath(document.getElementById('static-model-eq'),
      String.raw`B({\color{#2563EB}x},{\color{#059669}y}) = 30\sqrt{{\color{#2563EB}x}} + 40\sqrt{{\color{#059669}y}} \quad \text{s.a.} \quad {\color{#2563EB}x} + {\color{#059669}y} = 120`
    );
    renderMath(document.getElementById('static-free-crit'),
      String.raw`\frac{15}{\sqrt{x}} = 0 \;\;,\;\; \frac{20}{\sqrt{y}} = 0 \;\;\Longrightarrow\;\; \nexists \text{ extremo libre}`
    );
    renderMath(document.getElementById('static-hessian-verdict'),
      String.raw`\Delta = +0.00039 > 0 \quad;\quad |\overline{H}| = +0.04127 > 0`
    );

    renderDerivStepper();
    renderSystemStepper();
    inspectMatrixCell('bxx');
  }

  return { init };
})();

window.Caso17 = window.Caso17 || {};

window.Caso17.Charts = (() => {
  const { benefit, bmgX, bmgY, optimalForBudget } = window.Caso17.MathEngine;
  let currentChartType = 'geogebra3d';
  let lastState = { x: 43.2, M: 120 };
  let cameraPreset = 'iso';

  // Capas encendibles al estilo Vista Algebraica de GeoGebra 3D
  const layers = {
    surface: true,
    constraintPlane: true,
    xyPlane: true,
    wireframe: true
  };

  const CAMERAS = {
    iso:  { eye: { x: 1.52, y: 1.52, z: 0.92 } },
    top:  { eye: { x: 0.01, y: 0.01, z: 2.35 } },
    side: { eye: { x: 2.15, y: 0.45, z: 0.55 } }
  };

  function plotGeoGebra3D(xCur, M) {
    const opt = optimalForBudget(M);
    const yCur = M - xCur;
    const bCur = benefit(xCur, yCur);
    const maxXY = Math.max(130, M + 15);
    const maxZ = Math.max(820, opt.bStar + 240);

    const data = [];

    // 1. Plano base gris translúcido XY (z = 0), característico de GeoGebra 3D
    if (layers.xyPlane) {
      data.push({
        type: 'surface',
        x: [0, maxXY],
        y: [0, maxXY],
        z: [[0, 0], [0, 0]],
        colorscale: [[0, '#CBD5E1'], [1, '#CBD5E1']],
        opacity: 0.35,
        showscale: false,
        hoverinfo: 'skip',
        name: 'Plano XY (z = 0)'
      });
    }

    // 2. Ejes cartesianos estilo GeoGebra 3D: X (Rojo), Y (Verde), Z (Azul)
    data.push(
      {
        type: 'scatter3d', mode: 'lines+text',
        x: [0, maxXY * 1.06], y: [0, 0], z: [0, 0],
        line: { color: '#DC2626', width: 5 },
        text: ['', 'X'], textposition: 'top center',
        textfont: { color: '#DC2626', size: 13, family: 'JetBrains Mono' },
        showlegend: false, hoverinfo: 'skip'
      },
      {
        type: 'scatter3d', mode: 'lines+text',
        x: [0, 0], y: [0, maxXY * 1.06], z: [0, 0],
        line: { color: '#16A34A', width: 5 },
        text: ['', 'Y'], textposition: 'top center',
        textfont: { color: '#16A34A', size: 13, family: 'JetBrains Mono' },
        showlegend: false, hoverinfo: 'skip'
      },
      {
        type: 'scatter3d', mode: 'lines+text',
        x: [0, 0], y: [0, 0], z: [0, maxZ * 1.02],
        line: { color: '#2563EB', width: 5 },
        text: ['', 'Z'], textposition: 'top center',
        textfont: { color: '#2563EB', size: 13, family: 'JetBrains Mono' },
        showlegend: false, hoverinfo: 'skip'
      }
    );

    // 3. Superficie B(x,y) estilo GeoGebra (violeta/púrpura translúcido con malla negra)
    if (layers.surface) {
      const steps = 28;
      const xs = [], ys = [], zs = [];
      for (let i = 0; i <= steps; i++) {
        const v = 0.2 + (maxXY * i) / steps;
        xs.push(v); ys.push(v);
      }
      for (let j = 0; j <= steps; j++) {
        const row = [];
        for (let i = 0; i <= steps; i++) row.push(benefit(xs[i], ys[j]));
        zs.push(row);
      }

      data.push({
        type: 'surface',
        x: xs, y: ys, z: zs,
        colorscale: [
          [0.0, '#6D28D9'],
          [0.5, '#9333EA'],
          [1.0, '#D946EF']
        ],
        opacity: 0.72,
        showscale: false,
        contours: {
          x: { show: layers.wireframe, color: '#1E1B4B', width: 1 },
          y: { show: layers.wireframe, color: '#1E1B4B', width: 1 },
          z: { show: false }
        },
        name: 'f(x,y) = 30√x + 40√y'
      });
    }

    // 4. Plano vertical de restricción x + y = M y curva de intersección
    const cx = [], cy = [], cz = [];
    for (let i = 1; i < 80; i++) {
      const xv = (M * i) / 80;
      cx.push(xv); cy.push(M - xv); cz.push(benefit(xv, M - xv));
    }

    if (layers.constraintPlane) {
      data.push({
        type: 'surface',
        x: [cx, cx],
        y: [cy, cy],
        z: [cx.map(() => 0), cz],
        colorscale: [[0, '#06B6D4'], [1, '#06B6D4']],
        opacity: 0.24,
        showscale: false,
        hoverinfo: 'skip',
        name: `Plano p: x + y = ${M}`
      });
    }

    // Curva de restricción proyectada en la superficie y en el plano base XY
    data.push(
      {
        type: 'scatter3d', mode: 'lines',
        x: cx, y: cy, z: cz,
        line: { color: '#0F172A', width: 7 },
        name: `Curva sobre f(x,y)`
      },
      {
        type: 'scatter3d', mode: 'lines',
        x: [0, M], y: [M, 0], z: [0, 0],
        line: { color: '#DC2626', width: 4, dash: 'dash' },
        name: `Recta x + y = ${M}`
      }
    );

    // 5. Punto Óptimo P* con etiqueta y línea vertical guía (estilo GeoGebra)
    data.push(
      {
        type: 'scatter3d', mode: 'lines',
        x: [opt.xStar, opt.xStar], y: [opt.yStar, opt.yStar], z: [0, opt.bStar],
        line: { color: '#D97706', width: 4, dash: 'dot' },
        showlegend: false, hoverinfo: 'skip'
      },
      {
        type: 'scatter3d', mode: 'markers+text',
        x: [opt.xStar], y: [opt.yStar], z: [opt.bStar],
        marker: { size: 8, color: '#F59E0B', line: { color: '#0F172A', width: 2.5 } },
        text: [`Óptimo (${opt.xStar.toFixed(1)}, ${opt.yStar.toFixed(1)}, ${opt.bStar.toFixed(2)})`],
        textposition: 'top center',
        textfont: { color: '#0F172A', size: 12, family: 'Plus Jakarta Sans' },
        name: 'Punto Óptimo P*'
      },
      {
        type: 'scatter3d', mode: 'markers',
        x: [xCur], y: [yCur], z: [bCur],
        marker: { size: 7.5, color: '#06B6D4', symbol: 'diamond', line: { color: '#0F172A', width: 2 } },
        name: `Simulación (${xCur.toFixed(1)}, ${yCur.toFixed(1)})`
      }
    );

    const layout = {
      paper_bgcolor: '#FFFFFF',
      margin: { l: 0, r: 0, b: 0, t: 10 },
      scene: {
        bgcolor: '#FFFFFF',
        aspectmode: 'manual',
        aspectratio: { x: 1.1, y: 1.1, z: 0.9 },
        xaxis: {
          title: 'x (Comercial)', range: [0, maxXY * 1.08],
          showgrid: true, gridcolor: '#E2E8F0', zerolinecolor: '#DC2626',
          backgroundcolor: '#F8FAFC', showbackground: false
        },
        yaxis: {
          title: 'y (Tecnología)', range: [0, maxXY * 1.08],
          showgrid: true, gridcolor: '#E2E8F0', zerolinecolor: '#16A34A',
          backgroundcolor: '#F8FAFC', showbackground: false
        },
        zaxis: {
          title: 'z = B(x,y)', range: [0, maxZ * 1.04],
          showgrid: true, gridcolor: '#E2E8F0', zerolinecolor: '#2563EB',
          showbackground: false
        },
        camera: CAMERAS[cameraPreset]
      },
      legend: { orientation: 'h', y: 0.02, x: 0.02, bgcolor: 'rgba(255,255,255,0.85)' }
    };

    Plotly.react('plotly-chart', data, layout, { responsive: true, displaylogo: false });
  }

  function plotContours2D(xCur, M) {
    const opt = optimalForBudget(M);
    const yCur = M - xCur;
    const maxAxis = Math.max(130, M + 15);
    const xs = [], ys = [], zs = [];
    for (let i = 0; i <= 50; i++) {
      const v = 0.2 + (maxAxis * i) / 50;
      xs.push(v); ys.push(v);
    }
    for (let j = 0; j <= 50; j++) {
      const row = [];
      for (let i = 0; i <= 50; i++) row.push(benefit(xs[i], ys[j]));
      zs.push(row);
    }

    const scale = M * 0.085;
    const data = [
      {
        type: 'contour', x: xs, y: ys, z: zs,
        colorscale: [[0, '#7C3AED'], [0.5, '#2563EB'], [1, '#EC4899']],
        contours: { coloring: 'lines', showlabels: true },
        line: { width: 1.8 }, name: 'Curvas de nivel'
      },
      { type: 'scatter', mode: 'lines', x: [0, M], y: [M, 0], line: { color: '#DC2626', width: 3.2 }, name: `x + y = ${M}` },
      {
        type: 'scatter', mode: 'lines+markers',
        x: [opt.xStar, opt.xStar + opt.lambdaStar * scale],
        y: [opt.yStar, opt.yStar + opt.lambdaStar * scale],
        line: { color: '#0F172A', width: 2.8 },
        marker: { size: [13, 8], color: ['#F59E0B', '#0F172A'] },
        name: '∇B = λ*∇g'
      },
      {
        type: 'scatter', mode: 'markers', x: [xCur], y: [yCur],
        marker: { size: 12, color: '#06B6D4', symbol: 'diamond', line: { color: '#0F172A', width: 2 } },
        name: `Punto (${xCur.toFixed(1)}, ${yCur.toFixed(1)})`
      }
    ];

    const layout = {
      paper_bgcolor: '#FFFFFF',
      margin: { l: 55, r: 20, b: 48, t: 36 },
      title: { text: 'Curvas de Nivel y Tangencia en P*', font: { size: 14 } },
      xaxis: { title: 'x (Comercial)', range: [0, maxAxis] },
      yaxis: { title: 'y (Tecnología)', range: [0, maxAxis] },
      legend: { orientation: 'h', y: -0.2 }
    };
    Plotly.react('plotly-chart', data, layout, { responsive: true, displaylogo: false });
  }

  function plotMarginals(xCur, M) {
    const opt = optimalForBudget(M);
    const xs = [], mx = [], my = [];
    for (let i = 3; i <= 97; i++) {
      const xv = (M * i) / 100;
      xs.push(xv); mx.push(bmgX(xv)); my.push(bmgY(M - xv));
    }

    const data = [
      { type: 'scatter', mode: 'lines', x: xs, y: mx, line: { color: '#2563EB', width: 3.2 }, name: 'BMg_x = 15/√x' },
      { type: 'scatter', mode: 'lines', x: xs, y: my, line: { color: '#059669', width: 3.2 }, name: `BMg_y = 20/√(${M}-x)` },
      {
        type: 'scatter', mode: 'markers', x: [opt.xStar], y: [opt.lambdaStar],
        marker: { size: 13, color: '#F59E0B', line: { color: '#0F172A', width: 2 } },
        name: `λ* = ${opt.lambdaStar.toFixed(4)}`
      },
      {
        type: 'scatter', mode: 'markers', x: [xCur, xCur], y: [bmgX(xCur), bmgY(M - xCur)],
        marker: { size: 10, color: ['#2563EB', '#059669'], symbol: 'diamond' },
        name: 'Actual'
      }
    ];

    const layout = {
      paper_bgcolor: '#FFFFFF',
      margin: { l: 55, r: 20, b: 48, t: 36 },
      title: { text: 'Equilibrio Marginal (BMg_x = BMg_y = λ*)', font: { size: 14 } },
      xaxis: { title: 'x (Comercial)' },
      yaxis: { title: 'Beneficio Marginal', range: [0, 8.5] },
      legend: { orientation: 'h', y: -0.2 }
    };
    Plotly.react('plotly-chart', data, layout, { responsive: true, displaylogo: false });
  }

  function plotSensitivity(xCur, M) {
    const opt = optimalForBudget(M);
    const ms = [], bs = [];
    for (let m = 60; m <= 200; m += 2) { ms.push(m); bs.push(50 * Math.sqrt(m)); }
    const tanM = [Math.max(60, M - 30), Math.min(200, M + 30)];
    const tanB = tanM.map(m => opt.bStar + opt.lambdaStar * (m - M));

    const data = [
      { type: 'scatter', mode: 'lines', x: ms, y: bs, line: { color: '#7C3AED', width: 3.2 }, name: 'B*(M) = 50√M' },
      { type: 'scatter', mode: 'lines', x: tanM, y: tanB, line: { color: '#EC4899', width: 2.5, dash: 'dash' }, name: `Tangente λ*=${opt.lambdaStar.toFixed(2)}` },
      {
        type: 'scatter', mode: 'markers', x: [M], y: [opt.bStar],
        marker: { size: 13, color: '#F59E0B', line: { color: '#0F172A', width: 2 } },
        name: `M=${M} → B*=${opt.bStar.toFixed(2)}`
      }
    ];

    const layout = {
      paper_bgcolor: '#FFFFFF',
      margin: { l: 55, r: 20, b: 48, t: 36 },
      title: { text: 'Sensibilidad del Beneficio Óptimo B*(M)', font: { size: 14 } },
      xaxis: { title: 'Presupuesto Total (M)' },
      yaxis: { title: 'Beneficio Máximo B*(M)' },
      legend: { orientation: 'h', y: -0.2 }
    };
    Plotly.react('plotly-chart', data, layout, { responsive: true, displaylogo: false });
  }

  function render(xCur = lastState.x, M = lastState.M) {
    lastState = { x: xCur, M };
    if (typeof Plotly === 'undefined') return;
    const ggbBar = document.getElementById('ggb-cam-controls');
    if (ggbBar) ggbBar.style.display = currentChartType === 'geogebra3d' ? 'flex' : 'none';

    if (currentChartType === 'geogebra3d') plotGeoGebra3D(xCur, M);
    else if (currentChartType === 'contours2d') plotContours2D(xCur, M);
    else if (currentChartType === 'marginals') plotMarginals(xCur, M);
    else if (currentChartType === 'sensitivity') plotSensitivity(xCur, M);
  }

  function setChartType(type) {
    currentChartType = type;
    document.querySelectorAll('[data-chart]').forEach(btn => {
      btn.classList.toggle('btn-violet', btn.dataset.chart === type);
    });
    render();
  }

  function init() {
    document.querySelectorAll('[data-chart]').forEach(btn => {
      btn.addEventListener('click', () => setChartType(btn.dataset.chart));
    });

    // Vistas de cámara estilo GeoGebra 3D
    document.querySelectorAll('[data-cam]').forEach(btn => {
      btn.addEventListener('click', () => {
        cameraPreset = btn.dataset.cam;
        render();
      });
    });

    // Checkboxes de Vista Algebraica estilo GeoGebra 3D
    ['surface', 'constraintPlane', 'xyPlane', 'wireframe'].forEach(key => {
      const cb = document.getElementById(`ggb-chk-${key}`);
      if (cb) {
        cb.addEventListener('change', () => {
          layers[key] = cb.checked;
          render();
        });
      }
    });

    window.addEventListener('resize', () => {
      const el = document.getElementById('plotly-chart');
      if (el && el.data && typeof Plotly !== 'undefined') Plotly.Plots.resize(el);
    });
  }

  return { init, render, setChartType };
})();

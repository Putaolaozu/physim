(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const canvas = $('experimentCanvas');
  const ctx = canvas.getContext('2d');

  const controls = {
    concentration: $('concentration'),
    dropVolume: $('dropVolume'),
    dropCount: $('dropCount'),
    gridSize: $('gridSize'),
    traySize: $('traySize')
  };

  const state = {
    trueDiameterNm: 2.0,
    shapeNoise: [],
    showGrid: true,
    showAnswer: false,
    polygon: [],
    geometry: null,
    lastResult: null
  };

  const TAU = Math.PI * 2;
  const MARGIN_CM = 0.85;

  function readParams() {
    return {
      concentrationDenominator: Number(controls.concentration.value),
      dropVolumeUL: Number(controls.dropVolume.value),
      dropCount: Number(controls.dropCount.value),
      gridCm: Number(controls.gridSize.value),
      trayCm: Number(controls.traySize.value)
    };
  }

  // 1 μL = 1 mm³. d(nm) × 10⁻⁶ = d(mm).
  // S(cm²) = V(mm³) × 10⁴ / d(nm).
  function calculateModel(params, diameterNm = state.trueDiameterNm) {
    const oilVolumeMm3 = params.dropVolumeUL * params.dropCount / params.concentrationDenominator;
    const areaCm2 = oilVolumeMm3 * 10000 / diameterNm;
    return { oilVolumeMm3, areaCm2, diameterNm };
  }

  function updateReadouts() {
    const p = readParams();
    const model = calculateModel(p);
    $('concentrationValue').textContent = `1 : ${p.concentrationDenominator}`;
    $('dropVolumeValue').textContent = `${p.dropVolumeUL} μL`;
    $('dropCountValue').textContent = `${p.dropCount} 滴`;
    $('oilVolumeValue').textContent = format(model.oilVolumeMm3, 4);
    $('cellAreaValue').textContent = format(p.gridCm * p.gridCm, 2);
    $('trayLabel').textContent = `浅盘 ${p.trayCm} cm × ${p.trayCm} cm`;
    return { p, model };
  }

  function format(value, digits = 2) {
    return Number(value).toFixed(digits);
  }

  function randomizeShape() {
    // Smooth, reproducible-for-this-sample radial irregularity. Area is normalized later.
    state.shapeNoise = Array.from({ length: 12 }, () => (Math.random() - 0.5) * 0.22);
  }

  function clearMeasurementInputs() {
    $('fullSquares').value = '';
    $('partialSquares').value = '';
  }

  function generateNewSample() {
    // Typical order of magnitude is a few nanometres; the value remains hidden from students.
    state.trueDiameterNm = 1.75 + Math.random() * 0.70;
    randomizeShape();
    state.lastResult = null;
    clearMeasurementInputs();
    $('studentResult').innerHTML = '<div class="result-placeholder"><span>↳</span> 新样本已生成。先观察油膜，再填写数格结果。</div>';
    $('answerContent').hidden = true;
    $('answerBtn').setAttribute('aria-expanded', 'false');
    $('answerBtn').innerHTML = '显示参考答案 <span>＋</span>';
    state.showAnswer = false;
    draw();
  }

  function radialAt(angle) {
    const n = state.shapeNoise;
    let r = 1;
    r += n[0] * Math.sin(3 * angle + 0.2);
    r += n[1] * Math.cos(4 * angle + 0.8);
    r += n[2] * Math.sin(5 * angle + 1.4);
    r += n[3] * Math.cos(7 * angle + 0.5);
    r += n[4] * Math.sin(9 * angle + 2.1);
    r += n[5] * Math.cos(2 * angle + 1.3);
    r += n[6] * Math.sin(6 * angle + 2.6);
    r += n[7] * Math.cos(8 * angle + 2.4);
    r += n[8] * Math.sin(11 * angle + 0.9);
    r += n[9] * Math.cos(10 * angle + 1.1);
    r += n[10] * Math.sin(13 * angle + 1.7);
    r += n[11] * Math.cos(3 * angle + 2.7);
    return Math.max(0.72, r);
  }

  function polygonArea(points) {
    let sum = 0;
    for (let i = 0; i < points.length; i++) {
      const a = points[i];
      const b = points[(i + 1) % points.length];
      sum += a.x * b.y - b.x * a.y;
    }
    return Math.abs(sum) / 2;
  }

  function buildFilmPolygon(targetAreaCm2) {
    const points = [];
    const count = 240;
    const center = { x: readParams().trayCm / 2, y: readParams().trayCm / 2 };
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * TAU;
      const r = radialAt(angle);
      points.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r });
    }
    const baseArea = polygonArea(points);
    const scale = Math.sqrt(targetAreaCm2 / baseArea);
    return points.map((p) => ({ x: center.x + p.x * scale, y: center.y + p.y * scale }));
  }

  function polygonFits(points, trayCm) {
    const lo = MARGIN_CM;
    const hi = trayCm - MARGIN_CM;
    return points.every((p) => p.x >= lo && p.x <= hi && p.y >= lo && p.y <= hi);
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function draw() {
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const width = rect.width;
    const height = rect.height;
    const { p, model } = updateReadouts();
    const pad = Math.max(22, Math.min(width, height) * 0.055);
    const trayPx = Math.min(width - pad * 2, height - pad * 2);
    const scale = trayPx / p.trayCm;
    const x0 = (width - trayPx) / 2;
    const y0 = (height - trayPx) / 2;
    const x1 = x0 + trayPx;
    const y1 = y0 + trayPx;

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#f6f8fa';
    ctx.fillRect(0, 0, width, height);

    // Soft tray shadow and water surface.
    ctx.save();
    ctx.shadowColor = 'rgba(36, 55, 68, .10)';
    ctx.shadowBlur = 13;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = '#fbfcfd';
    ctx.fillRect(x0, y0, trayPx, trayPx);
    ctx.restore();
    ctx.fillStyle = '#f9fbfc';
    ctx.fillRect(x0, y0, trayPx, trayPx);

    const filmFits = model.areaCm2 > 0 && model.areaCm2 < p.trayCm * p.trayCm && canFitApprox(model.areaCm2, p.trayCm);
    $('canvasEmpty').hidden = filmFits;
    $('filmStatus').classList.toggle('warning', !filmFits);
    $('filmStatus').innerHTML = filmFits ? '<i></i> 油膜已形成' : '<i></i> 面积超限';

    if (filmFits) {
      const polygon = buildFilmPolygon(model.areaCm2);
      state.polygon = polygon;
      state.geometry = { x0, y0, scale, trayCm: p.trayCm, gridCm: p.gridCm, areaCm2: model.areaCm2 };

      ctx.save();
      ctx.beginPath();
      polygon.forEach((point, index) => {
        const x = x0 + point.x * scale;
        const y = y0 + point.y * scale;
        if (index === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.closePath();
      const grad = ctx.createLinearGradient(x0, y0, x1, y1);
      grad.addColorStop(0, 'rgba(180, 220, 216, .78)');
      grad.addColorStop(.48, 'rgba(207, 228, 229, .80)');
      grad.addColorStop(1, 'rgba(224, 220, 238, .76)');
      ctx.fillStyle = grad;
      ctx.shadowColor = 'rgba(66, 130, 126, .16)';
      ctx.shadowBlur = 7;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = 'rgba(88, 147, 142, .82)';
      ctx.stroke();
      ctx.restore();

      if (state.showGrid) drawGrid(x0, y0, trayPx, p.trayCm, p.gridCm);
    } else {
      state.polygon = [];
      state.geometry = null;
      if (state.showGrid) drawGrid(x0, y0, trayPx, p.trayCm, p.gridCm);
    }

    // Tray outline and small ruler-like corner marks.
    ctx.save();
    ctx.strokeStyle = '#aebbc4';
    ctx.lineWidth = 1.25;
    ctx.strokeRect(x0, y0, trayPx, trayPx);
    ctx.strokeStyle = '#bdc8cf';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const pos = x0 + (trayPx / 4) * i;
      ctx.beginPath(); ctx.moveTo(pos, y0 - 3); ctx.lineTo(pos, y0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(pos, y1); ctx.lineTo(pos, y1 + 3); ctx.stroke();
    }
    ctx.restore();

    if (!state.showGrid) {
      // The tray remains visible when grid is hidden; no film area is hidden.
    }
  }

  function canFitApprox(areaCm2, trayCm) {
    // The generated irregular outline must also stay at least MARGIN_CM from the tray edge.
    // The exact vertex check is performed below as an extra safeguard.
    const roughLimit = Math.PI * Math.pow((trayCm / 2 - MARGIN_CM) * 0.91, 2);
    if (areaCm2 > roughLimit) return false;
    const points = buildFilmPolygon(areaCm2);
    return polygonFits(points, trayCm);
  }

  function drawGrid(x0, y0, trayPx, trayCm, gridCm) {
    const scale = trayPx / trayCm;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, trayPx, trayPx);
    ctx.clip();
    ctx.strokeStyle = 'rgba(123, 143, 157, .39)';
    ctx.lineWidth = 0.7;
    const steps = Math.floor(trayCm / gridCm);
    for (let i = 0; i <= steps; i++) {
      const posX = x0 + i * gridCm * scale;
      const posY = y0 + i * gridCm * scale;
      ctx.beginPath(); ctx.moveTo(posX, y0); ctx.lineTo(posX, y0 + trayPx); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x0, posY); ctx.lineTo(x0 + trayPx, posY); ctx.stroke();
    }
    // Draw the far edge if the tray size is not an integer multiple of the grid size.
    ctx.strokeStyle = 'rgba(123, 143, 157, .39)';
    ctx.beginPath(); ctx.moveTo(x0 + trayPx, y0); ctx.lineTo(x0 + trayPx, y0 + trayPx); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x0, y0 + trayPx); ctx.lineTo(x0 + trayPx, y0 + trayPx); ctx.stroke();
    ctx.restore();
  }

  // Sutherland–Hodgman clipping of the film polygon against one square cell.
  function clipPolygon(poly, axis, bound, keepGreater) {
    if (!poly.length) return [];
    const result = [];
    const inside = (p) => keepGreater ? p[axis] >= bound - 1e-10 : p[axis] <= bound + 1e-10;
    const intersect = (a, b) => {
      const other = axis === 'x' ? 'y' : 'x';
      const t = (bound - a[axis]) / (b[axis] - a[axis]);
      return { [axis]: bound, [other]: a[other] + t * (b[other] - a[other]) };
    };
    let previous = poly[poly.length - 1];
    for (const current of poly) {
      const prevIn = inside(previous);
      const currIn = inside(current);
      if (currIn) {
        if (!prevIn) result.push(intersect(previous, current));
        result.push(current);
      } else if (prevIn) {
        result.push(intersect(previous, current));
      }
      previous = current;
    }
    return result;
  }

  function clippedCellArea(poly, xMin, yMin, xMax, yMax) {
    let clipped = clipPolygon(poly, 'x', xMin, true);
    clipped = clipPolygon(clipped, 'x', xMax, false);
    clipped = clipPolygon(clipped, 'y', yMin, true);
    clipped = clipPolygon(clipped, 'y', yMax, false);
    return clipped.length >= 3 ? polygonArea(clipped) : 0;
  }

  function getReferenceCounts() {
    if (!state.geometry || !state.polygon.length) return null;
    const { gridCm, trayCm } = state.geometry;
    const cellArea = gridCm * gridCm;
    const minX = Math.max(0, Math.floor(Math.min(...state.polygon.map(p => p.x)) / gridCm));
    const maxX = Math.min(Math.ceil(trayCm / gridCm) - 1, Math.floor(Math.max(...state.polygon.map(p => p.x)) / gridCm));
    const minY = Math.max(0, Math.floor(Math.min(...state.polygon.map(p => p.y)) / gridCm));
    const maxY = Math.min(Math.ceil(trayCm / gridCm) - 1, Math.floor(Math.max(...state.polygon.map(p => p.y)) / gridCm));
    let full = 0;
    let partialArea = 0;
    for (let ix = minX; ix <= maxX; ix++) {
      for (let iy = minY; iy <= maxY; iy++) {
        const x0 = ix * gridCm;
        const y0 = iy * gridCm;
        const x1 = Math.min(trayCm, x0 + gridCm);
        const y1 = Math.min(trayCm, y0 + gridCm);
        const area = clippedCellArea(state.polygon, x0, y0, x1, y1);
        const actualCellArea = (x1 - x0) * (y1 - y0);
        if (area >= actualCellArea - 1e-6) full++;
        else if (area > 1e-7) partialArea += area;
      }
    }
    return { full, partialEquivalent: partialArea / cellArea, totalEquivalent: full + partialArea / cellArea };
  }

  function checkAnswer() {
    const { p, model } = updateReadouts();
    if (!state.geometry) {
      $('studentResult').innerHTML = '<div class="result-summary bad">当前油膜超出浅盘范围。请先调整实验参数，再进行测量。</div>';
      return;
    }
    const fullRaw = $('fullSquares').value.trim();
    const partialRaw = $('partialSquares').value.trim();
    if (fullRaw === '' || partialRaw === '') {
      $('studentResult').innerHTML = '<div class="result-summary">请填写完整方格数和边界格折合数，两项都需要填写。</div>';
      return;
    }
    const full = Number(fullRaw);
    const partial = Number(partialRaw);
    if (!Number.isFinite(full) || !Number.isFinite(partial) || full < 0 || partial < 0 || !Number.isInteger(full)) {
      $('studentResult').innerHTML = '<div class="result-summary bad">输入无效：完整方格数应为非负整数，边界格折合数应为非负数。</div>';
      return;
    }
    const areaCm2 = (full + partial) * p.gridCm * p.gridCm;
    if (areaCm2 <= 0) {
      $('studentResult').innerHTML = '<div class="result-summary bad">估算面积必须大于 0。</div>';
      return;
    }
    const diameterNm = model.oilVolumeMm3 * 10000 / areaCm2;
    const diameterError = Math.abs(diameterNm - state.trueDiameterNm) / state.trueDiameterNm * 100;
    const areaError = Math.abs(areaCm2 - model.areaCm2) / model.areaCm2 * 100;
    let verdictClass = 'bad';
    let verdict = '偏差较大，再检查边界格的折算。';
    if (diameterError <= 10) { verdictClass = 'good'; verdict = '很好，估算结果与样本值接近。'; }
    else if (diameterError <= 20) { verdictClass = 'mid'; verdict = '基本合理，可以再优化边界格估算。'; }
    state.lastResult = { full, partial, areaCm2, diameterNm, diameterError, areaError };
    $('studentResult').innerHTML = `
      <div class="result-summary ${verdictClass}">
        <span class="verdict">${verdict}</span><br>
        估算面积：<b>${format(areaCm2, 2)} cm²</b><br>
        分子直径：<strong>${format(diameterNm, 3)} nm</strong>
        <span class="error-line">相对误差：${format(diameterError, 1)}%（以本次仿真样本为参照）</span>
      </div>`;
  }

  function toggleAnswer() {
    state.showAnswer = !state.showAnswer;
    $('answerContent').hidden = !state.showAnswer;
    $('answerBtn').setAttribute('aria-expanded', String(state.showAnswer));
    $('answerBtn').innerHTML = state.showAnswer ? '收起参考答案 <span>－</span>' : '显示参考答案 <span>＋</span>';
    if (state.showAnswer) {
      const ref = getReferenceCounts();
      const model = calculateModel(readParams());
      if (!ref || !state.geometry) {
        $('answerFull').textContent = '—';
        $('answerPartial').textContent = '—';
        $('answerArea').textContent = '超出浅盘';
        $('answerDiameter').textContent = '—';
      } else {
        $('answerFull').textContent = `${ref.full} 格`;
        $('answerPartial').textContent = `${format(ref.partialEquivalent, 1)} 格`;
        $('answerArea').textContent = `${format(model.areaCm2, 2)} cm²`;
        $('answerDiameter').textContent = `${format(state.trueDiameterNm, 3)} nm`;
      }
    }
  }

  function bindEvents() {
    Object.values(controls).forEach((control) => {
      control.addEventListener('input', () => {
        state.lastResult = null;
        clearMeasurementInputs();
        $('studentResult').innerHTML = '<div class="result-placeholder"><span>↳</span> 参数已改变，请根据新的油膜重新数格。</div>';
        // If an answer is visible, refresh it for the new geometry.
        draw();
        if (state.showAnswer) {
          state.showAnswer = false;
          $('answerContent').hidden = true;
          $('answerBtn').setAttribute('aria-expanded', 'false');
          $('answerBtn').innerHTML = '显示参考答案 <span>＋</span>';
        }
      });
    });
    $('newSampleBtn').addEventListener('click', generateNewSample);
    $('reshapeBtn').addEventListener('click', () => {
      randomizeShape();
      state.lastResult = null;
      clearMeasurementInputs();
      $('studentResult').innerHTML = '<div class="result-placeholder"><span>↳</span> 油膜形状已改变，面积保持不变。重新数格试试。</div>';
      draw();
      if (state.showAnswer) toggleAnswer();
    });
    $('gridToggle').addEventListener('click', () => {
      state.showGrid = !state.showGrid;
      $('gridToggle').setAttribute('aria-pressed', String(state.showGrid));
      draw();
    });
    $('checkBtn').addEventListener('click', checkAnswer);
    $('answerBtn').addEventListener('click', toggleAnswer);
    window.addEventListener('resize', resizeCanvas);
  }

  // Small self-tests for the core physics and geometry assumptions.
  function runPhysicsChecks() {
    const testParams = { dropVolumeUL: 50, dropCount: 1, concentrationDenominator: 2000 };
    const test = calculateModel(testParams, 2);
    console.assert(Math.abs(test.oilVolumeMm3 - 0.025) < 1e-12, 'Oil volume unit conversion failed');
    console.assert(Math.abs(test.areaCm2 - 125) < 1e-10, 'Film area relation failed');
    console.assert(Math.abs(test.oilVolumeMm3 * 10000 / test.areaCm2 - 2) < 1e-10, 'Diameter back-calculation failed');
    const square = [{x:0,y:0},{x:1,y:0},{x:1,y:1},{x:0,y:1}];
    console.assert(Math.abs(polygonArea(square) - 1) < 1e-12, 'Polygon area calculation failed');
    const half = clippedCellArea([{x:0,y:0},{x:1.5,y:0},{x:1.5,y:1},{x:0,y:1}], 0, 0, 1, 1);
    console.assert(Math.abs(half - 1) < 1e-12, 'Polygon-cell clipping failed');
  }

  runPhysicsChecks();
  bindEvents();
  randomizeShape();
  resizeCanvas();
})();

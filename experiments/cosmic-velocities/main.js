/* Physim: local planet-texture patch. No external libraries required. */
(() => {
  'use strict';
  const EARTH_GM = 3.9860044e5; // km^3/s^2
  const UI_R = 150;
  const X_LINK_NS = 'http://www.w3.org/1999/xlink';

  const planetData = {
    '太阳': { r:696340, m:333000, g:274, v2:617.7, color:'#f1c40f', img:'image/Sun.svg', msg:'太阳系的中心，占太阳系总质量的绝大部分，通过核聚变发光发热，是地球生命的重要能量来源。' },
    '水星': { r:2440, m:0.055, g:3.70, v2:4.25, color:'#9b9b9b', img:'image/Mercury.svg', msg:'水星是距离太阳最近的行星，表面布满撞击坑，几乎没有可以保温的大气层。' },
    '金星': { r:6052, m:0.815, g:8.87, v2:10.36, color:'#d69b50', img:'image/Venus.svg', msg:'金星拥有浓密的二氧化碳大气层，强烈的温室效应使其成为太阳系中表面最热的行星。' },
    '地球': { r:6371, m:1, g:9.8, v2:11.19, color:'#2e86c1', img:'image/Earth.svg', msg:'地球是我们生活的星球，具有适宜的温度、大气层和磁场，是目前已知存在生命的星球。' },
    '月球': { r:1737, m:0.0123, g:1.62, v2:2.38, color:'#95a5a6', img:'image/Moon.svg', msg:'月球是地球唯一的天然卫星，表面布满撞击坑，并通过反射太阳光照亮夜空。' },
    '火星': { r:3390, m:0.107, g:3.71, v2:5.03, color:'#cb4335', img:'image/Mars.svg', msg:'火星呈红色，表面有火山、峡谷和古河道，是太阳系探测的重要目标。' },
    '木星': { r:69911, m:317.8, g:24.79, v2:59.5, color:'#d49b76', img:'image/Jupiter.svg', msg:'木星是太阳系最大的行星，是一颗具有浓厚大气层和显著条带结构的气态巨行星。' },
    '土星': { r:58232, m:95.2, g:10.44, v2:35.5, color:'#d8bd83', img:'image/Saturn.svg', msg:'土星以醒目的光环著称，是一颗具有显著环系统的气态巨行星。' },
    '天王星': { r:25362, m:14.5, g:8.87, v2:21.3, color:'#83d4db', img:'image/Uranus.svg', msg:'天王星呈青蓝色，自转轴倾斜很大，具有十分特殊的季节变化。' },
    '海王星': { r:24622, m:17.1, g:11.15, v2:23.5, color:'#3158b5', img:'image/Neptune.svg', msg:'海王星是距离太阳较远的蓝色冰巨星，具有强风和动态的大气层。' }
  };

  const $ = id => document.getElementById(id);
  const el = {
    sel:$('sel-planet'), facts:$('planet-facts'), color:$('planet-color'), texture:$('planet-texture'),
    h:$('in-h'), v:$('in-v'), warp:$('in-warp'), zoom:$('in-zoom'), img:$('chk-img'),
    showV:$('chk-v'), showF:$('chk-f'), lblH:$('lbl-h'), lblV:$('lbl-v'),
    viewport:$('viewport'), mountain:$('mountain'), ball:$('ball'), active:$('active-trail'),
    history:$('history-layer'), vecV:$('vec-v'), vecF:$('vec-f'), curH:$('cur-h'), curV:$('cur-v'),
    curA:$('cur-a'), status:$('stat-status')
  };
  const required = Object.entries(el).filter(([,v]) => !v).map(([k]) => k);
  if (required.length) {
    console.error('[Physim] HTML 缺少必要元素：', required.join(', '));
    return;
  }

  const state = { isRunning:false, x:0, y:0, vx:0, vy:0, currentPoints:[], planet:'地球' };

  function setTexture(path) {
    el.texture.setAttribute('href', path);
    el.texture.setAttributeNS(X_LINK_NS, 'xlink:href', path);
    el.texture.style.display = el.img.checked ? 'block' : 'none';
  }
  el.texture.addEventListener('error', () => {
    // Keep the colored planet circle visible if an image is missing.
    el.texture.style.display = 'none';
    console.warn('[Physim] 行星图片加载失败：', el.texture.getAttribute('href'));
  });

  function saveCurrentTrailToHistory() {
    const points = el.active.getAttribute('points');
    if (!points) return;
    const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    poly.setAttribute('points', points);
    poly.setAttribute('fill', 'none');
    poly.setAttribute('stroke', '#3498db');
    poly.setAttribute('stroke-width', '1');
    poly.setAttribute('opacity', '0.8');
    el.history.appendChild(poly);
  }

  function updatePlanetInfo() {
    const p = planetData[state.planet];
    const v1 = Math.sqrt(EARTH_GM * p.m / p.r);
    el.facts.innerHTML = `
      <div class="fact-item"><span>半径</span><span>${p.r} km</span></div>
      <div class="fact-item"><span>表重力 g</span><span>${p.g} m/s²</span></div>
      <div class="fact-item"><span>第一宇宙速度</span><span>${v1.toFixed(2)} km/s</span></div>
      <div class="fact-item"><span>逃逸速度 v₂</span><span>${p.v2} km/s</span></div>
      <div class="fact-item"><span>相对质量(地球=1)</span><span>${p.m}</span></div>
      <div class="fact-item"><span>简介：</span><span>${p.msg}</span></div>`;
    el.color.setAttribute('fill', p.color);
    setTexture(p.img);
    el.v.value = v1.toFixed(3);
    syncUI();
  }

  function syncUI() {
    const p = planetData[state.planet];
    const h = Math.max(0, Number(el.h.value) || 0);
    const zoom = Number(el.zoom.value) || 1;
    const r = p.r + h;
    el.lblH.textContent = String(h);
    el.lblV.textContent = Number(el.v.value || 0).toFixed(2);
    el.viewport.setAttribute('transform', `scale(${zoom})`);
    el.texture.style.display = el.img.checked ? 'block' : 'none';
    const hUi = (h / p.r) * UI_R;
    el.mountain.setAttribute('points', `-15,${-UI_R} 15,${-UI_R} 0,${-(UI_R + hUi)}`);
    if (!state.isRunning) {
      state.x = 0; state.y = -r; state.vx = 0; state.vy = 0; state.currentPoints = [];
      el.active.setAttribute('points', '');
      renderFrame();
    }
  }

  function setCircularSpeed() {
    const p = planetData[state.planet];
    const h = Math.max(0, Number(el.h.value) || 0);
    const vc = Math.sqrt((EARTH_GM * p.m) / (p.r + h));
    el.v.value = vc.toFixed(3);
    syncUI();
  }

  function launch() {
    if (state.isRunning) return;
    saveCurrentTrailToHistory();
    const p = planetData[state.planet];
    const h = Math.max(0, Number(el.h.value) || 0);
    const v = Number(el.v.value);
    if (!Number.isFinite(v) || v < 0) {
      el.status.textContent = '请输入有效初速度';
      return;
    }
    state.x = 0; state.y = -(p.r + h); state.vx = v; state.vy = 0;
    state.currentPoints = []; el.active.setAttribute('points', '');
    state.isRunning = true; el.status.textContent = '运行中';
    renderFrame();
  }

  function clearAllTrails() {
    el.history.replaceChildren(); el.active.setAttribute('points', ''); state.currentPoints = [];
  }

  function resetSim() {
    state.isRunning = false; el.status.textContent = '就绪'; syncUI();
  }

  function renderFrame() {
    const p = planetData[state.planet];
    const ratio = UI_R / p.r;
    const ux = state.x * ratio, uy = state.y * ratio;
    el.ball.setAttribute('cx', ux); el.ball.setAttribute('cy', uy);
    if (state.isRunning) {
      state.currentPoints.push(`${ux.toFixed(2)},${uy.toFixed(2)}`);
      if (state.currentPoints.length > 2000) state.currentPoints.shift();
      el.active.setAttribute('points', state.currentPoints.join(' '));
    }
    if (el.showV.checked && (state.isRunning || state.vx !== 0 || state.vy !== 0)) {
      el.vecV.setAttribute('x1', ux); el.vecV.setAttribute('y1', uy);
      el.vecV.setAttribute('x2', ux + state.vx * 10); el.vecV.setAttribute('y2', uy + state.vy * 10);
      el.vecV.style.display = 'block';
    } else el.vecV.style.display = 'none';
    if (el.showF.checked && state.isRunning) {
      const d = Math.hypot(ux, uy) || 1;
      el.vecF.setAttribute('x1', ux); el.vecF.setAttribute('y1', uy);
      el.vecF.setAttribute('x2', ux * (1 - 45/d)); el.vecF.setAttribute('y2', uy * (1 - 45/d));
      el.vecF.style.display = 'block';
    } else el.vecF.style.display = 'none';
    const dist = Math.hypot(state.x, state.y);
    const speed = Math.hypot(state.vx, state.vy);
    const acc = dist > 0 ? (EARTH_GM * p.m / (dist * dist)) * 1000 : 0;
    el.curH.textContent = (dist - p.r).toFixed(1);
    el.curV.textContent = speed.toFixed(2);
    el.curA.textContent = acc.toFixed(2);
  }

  function physicsStep() {
    if (state.isRunning) {
      const p = planetData[state.planet];
      const gm = EARTH_GM * p.m;
      const warp = Math.max(1, Math.min(300, parseInt(el.warp.value, 10) || 1));
      const dt = 0.2;
      for (let i=0; i<warp; i++) {
        const r2 = state.x*state.x + state.y*state.y;
        const r = Math.sqrt(r2);
        if (r <= p.r*0.98) {
          state.isRunning = false; el.status.textContent = '已着陆/坠毁'; saveCurrentTrailToHistory(); break;
        }
        if (r > p.r*150) {
          state.isRunning = false; el.status.textContent = '已脱离引力范围'; saveCurrentTrailToHistory(); break;
        }
        const a = -gm / r2;
        state.vx += a * (state.x/r) * dt;
        state.vy += a * (state.y/r) * dt;
        state.x += state.vx * dt;
        state.y += state.vy * dt;
      }
      renderFrame();
    }
    requestAnimationFrame(physicsStep);
  }

  // Populate all selectable celestial bodies.
  for (const name of Object.keys(planetData)) {
    const option = document.createElement('option');
    option.value = name; option.textContent = name; el.sel.appendChild(option);
  }
  el.sel.value = state.planet;
  el.sel.addEventListener('change', () => {
    state.isRunning = false; el.status.textContent = '就绪'; state.planet = el.sel.value;
    el.history.replaceChildren(); updatePlanetInfo();
  });
  el.h.addEventListener('input', syncUI);
  el.v.addEventListener('input', () => { el.lblV.textContent = Number(el.v.value).toFixed(2); syncUI(); });
  el.zoom.addEventListener('input', syncUI);
  el.img.addEventListener('change', () => { el.texture.style.display = el.img.checked ? 'block' : 'none'; });
  el.showV.addEventListener('change', renderFrame);
  el.showF.addEventListener('change', renderFrame);

  // Expose handlers for the existing inline buttons in index.html.
  window.setCircularSpeed = setCircularSpeed;
  window.launch = launch;
  window.resetSim = resetSim;
  window.clearAllTrails = clearAllTrails;

  updatePlanetInfo();
  requestAnimationFrame(physicsStep);
})();

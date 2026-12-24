const THREE = window.THREE;

// ===== 全局状态与配色 =====
const state = {
  radius: 1.0,
  gravity: 9.8,
  mass: 0.5,
  trackCount: 6,
  speed: 1.0,
  running: false,
  time: 0,
  selectedTrack: 2,
  showForce: true,
  showTrail: true,
};

const colors = [
  0x5bd3ff, 0x7ce090, 0xffb84d, 0xff6b8b, 0xb28dff, 0x56f0d2, 0xffd166,
];

const $ = (id) => document.getElementById(id);

const controls = {
  radius: $("radiusSlider"),
  gravity: $("gravitySlider"),
  mass: $("massSlider"),
  trackCount: $("trackCountSlider"),
  speed: $("speedSlider"),
  force: $("forceToggle"),
  trail: $("trailToggle"),
};

// ===== 工具函数 =====
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function format(value, digits = 2) {
  return Number.isFinite(value) ? value.toFixed(digits) : "--";
}

function theoreticalTime() {
  return 2 * Math.sqrt(state.radius / state.gravity);
}

function buildTracks() {
  const count = state.trackCount;
  const minAngle = 15;
  const maxAngle = 82;

  return Array.from({ length: count }, (_, index) => {
    const angle =
      count === 1
        ? 45
        : minAngle + ((maxAngle - minAngle) * index) / (count - 1);
    const radians = (angle * Math.PI) / 180;
    const length = 2 * state.radius * Math.sin(radians);
    const acceleration = state.gravity * Math.sin(radians);
    const force = state.mass * acceleration;
    const time = Math.sqrt((2 * length) / acceleration);

    const bottom = new THREE.Vector3(0, -state.radius, 0);
    const start = new THREE.Vector3(
      -length * Math.cos(radians),
      -state.radius + length * Math.sin(radians),
      0,
    );
    const direction = new THREE.Vector3().subVectors(bottom, start).normalize();

    return {
      index,
      angle,
      radians,
      length,
      acceleration,
      force,
      time,
      color: colors[index % colors.length],
      start,
      bottom,
      direction,
    };
  });
}

function cylinderBetween(start, end, radius, color, opacity = 1) {
  const dir = new THREE.Vector3().subVectors(end, start);
  const len = dir.length();
  const geometry = new THREE.CylinderGeometry(radius, radius, len, 18, 1);
  const material = new THREE.MeshStandardMaterial({
    color,
    emissive: 0x000000,
    roughness: 0.34,
    metalness: 0.16,
    transparent: opacity < 1,
    opacity,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(start).add(end).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.normalize(),
  );
  return mesh;
}

function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// ===== 轨道视角控制器 =====
class OrbitViewController {
  constructor(camera, canvas) {
    this.camera = camera;
    this.canvas = canvas;
    this.target = new THREE.Vector3(0, 0, 0);
    this.theta = -0.72;
    this.phi = 1.06;
    this.distance = 4.6;
    this.minDistance = 2.2;
    this.maxDistance = 8.5;
    this.pointers = new Map();
    this.lastPinch = 0;
    this.dragging = false;
    this.dragStart = { x: 0, y: 0 };
    this.moved = false;

    this.attach();
    this.update();
  }

  attach() {
    this.canvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        this.distance = clamp(
          this.distance * (1 + e.deltaY * 0.001),
          this.minDistance,
          this.maxDistance,
        );
        this.update();
      },
      { passive: false },
    );

    this.canvas.addEventListener("pointerdown", (e) => {
      this.canvas.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.dragStart = { x: e.clientX, y: e.clientY };
      this.moved = false;
      this.dragging = this.pointers.size === 1;
      if (this.pointers.size === 2) {
        this.lastPinch = this.getPinchDistance();
      }
    });

    this.canvas.addEventListener("pointermove", (e) => {
      if (!this.pointers.has(e.pointerId)) return;
      const prev = this.pointers.get(e.pointerId);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;

      if (
        Math.hypot(e.clientX - this.dragStart.x, e.clientY - this.dragStart.y) >
        4
      ) {
        this.moved = true;
      }

      if (this.pointers.size === 1 && this.dragging) {
        this.theta -= dx * 0.008;
        this.phi = clamp(this.phi - dy * 0.006, 0.22, Math.PI - 0.22);
        this.update();
      } else if (this.pointers.size === 2) {
        const pinch = this.getPinchDistance();
        if (this.lastPinch > 0) {
          this.distance = clamp(
            this.distance * (this.lastPinch / pinch),
            this.minDistance,
            this.maxDistance,
          );
          this.update();
        }
        this.lastPinch = pinch;
      }
    });

    const onPointerEnd = (e) => {
      if (this.pointers.has(e.pointerId)) {
        this.pointers.delete(e.pointerId);
      }
      if (this.pointers.size < 2) {
        this.lastPinch = 0;
      }
      if (this.pointers.size === 0) {
        this.dragging = false;
      }
    };

    this.canvas.addEventListener("pointerup", onPointerEnd);
    this.canvas.addEventListener("pointercancel", onPointerEnd);
  }

  getPinchDistance() {
    const pts = [...this.pointers.values()];
    if (pts.length < 2) return 0;
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  }

  update() {
    const sinPhi = Math.sin(this.phi);
    this.camera.position.set(
      this.target.x + this.distance * sinPhi * Math.sin(this.theta),
      this.target.y + this.distance * Math.cos(this.phi),
      this.target.z + this.distance * sinPhi * Math.cos(this.theta),
    );
    this.camera.lookAt(this.target);
  }
}

// ===== 3D 物理渲染引擎 =====
class EqualTime3DEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setClearColor(0x0b1726, 1);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0x0b1726, 8.8, 22);

    this.camera = new THREE.PerspectiveCamera(44, 1, 0.01, 100);
    this.view = new OrbitViewController(this.camera, canvas);

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.lastTime = performance.now();

    this.world = new THREE.Group();
    this.scene.add(this.world);

    this.trackMeshes = [];
    this.ballMeshes = [];
    this.trailLines = [];
    this.forceGroup = new THREE.Group();
    this.world.add(this.forceGroup);
    this.lastSelectedForces = -1;

    this.addLights();
    this.buildWorld();
    this.attachSelection();

    new ResizeObserver(() => this.resize()).observe(canvas);
    this.resize();
    this.animate(this.lastTime);
  }

  addLights() {
    const hemiLight = new THREE.HemisphereLight(0xd9f2ff, 0x162638, 1.2);
    this.scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.7);
    dirLight.position.set(-2.5, 4.5, 3.2);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    this.scene.add(dirLight);

    const pointLight = new THREE.PointLight(0x66d9ff, 1.2, 16);
    pointLight.position.set(2.6, 2.5, 2.2);
    this.scene.add(pointLight);
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const width = Math.max(320, rect.width);
    const height = Math.max(240, rect.height);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  attachSelection() {
    this.canvas.addEventListener("pointerup", (e) => {
      if (this.view.moved || this.view.pointers.size > 0) return;
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.pointer, this.camera);
      const targets = [...this.trackMeshes, ...this.ballMeshes];
      const hit = this.raycaster.intersectObjects(targets, false)[0];

      if (hit?.object?.userData?.trackIndex != null) {
        state.selectedTrack = hit.object.userData.trackIndex;
        updateReadouts(true);
        this.updateHighlight();
      }
    });
  }

  clearGroup(group) {
    while (group.children.length) {
      const child = group.children[0];
      group.remove(child);
      child.traverse?.((node) => {
        node.geometry?.dispose?.();
        if (Array.isArray(node.material)) {
          node.material.forEach((m) => m.dispose?.());
        } else {
          node.material?.dispose?.();
        }
      });
    }
  }

  buildWorld() {
    this.clearGroup(this.world);
    this.trackMeshes = [];
    this.ballMeshes = [];
    this.trailLines = [];
    this.forceGroup = new THREE.Group();
    this.world.add(this.forceGroup);

    const tracks = buildTracks();
    this.addFloor();
    this.addCircle();
    this.addCenterGuide();

    tracks.forEach((track) => {
      const rail = cylinderBetween(
        track.start,
        track.bottom,
        0.012,
        track.color,
      );
      rail.userData.trackIndex = track.index;
      rail.castShadow = true;
      rail.receiveShadow = true;
      this.trackMeshes.push(rail);
      this.world.add(rail);

      const startMarker = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 16, 12),
        new THREE.MeshStandardMaterial({
          color: track.color,
          emissive: track.color,
          emissiveIntensity: 0.2,
          roughness: 0.34,
          metalness: 0.12,
        }),
      );
      startMarker.position.copy(track.start);
      startMarker.userData.trackIndex = track.index;
      this.world.add(startMarker);

      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 24, 18),
        new THREE.MeshPhysicalMaterial({
          color: track.color,
          emissive: track.color,
          emissiveIntensity: 0.12,
          roughness: 0.2,
          metalness: 0.18,
          clearcoat: 0.8,
          clearcoatRoughness: 0.12,
        }),
      );
      ball.castShadow = true;
      ball.userData.trackIndex = track.index;
      this.ballMeshes.push(ball);
      this.world.add(ball);

      const trailMat = new THREE.LineBasicMaterial({
        color: track.color,
        transparent: true,
        opacity: 0.46,
      });
      const trailLine = new THREE.Line(new THREE.BufferGeometry(), trailMat);
      trailLine.userData.points = [];
      this.trailLines.push(trailLine);
      this.world.add(trailLine);
    });

    this.addBottomTarget();
    this.updateHighlight();
    this.updateMotionObjects();
  }

  addFloor() {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(6, 4.2),
      new THREE.MeshStandardMaterial({
        color: 0x0d1d2b,
        roughness: 0.72,
        metalness: 0.18,
        transparent: true,
        opacity: 0.72,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -state.radius - 0.08;
    floor.position.z = 0.06;
    floor.receiveShadow = true;
    this.world.add(floor);

    const grid = new THREE.GridHelper(5.6, 18, 0x2d7b8c, 0x1a3f4f);
    grid.position.y = -state.radius - 0.075;
    grid.material.transparent = true;
    grid.material.opacity = 0.42;
    this.world.add(grid);
  }

  addCircle() {
    const points = [];
    for (let i = 0; i <= 180; i += 2) {
      const angle = (i / 180) * Math.PI * 2;
      points.push(
        new THREE.Vector3(
          state.radius * Math.cos(angle),
          state.radius * Math.sin(angle),
          0,
        ),
      );
    }
    const circle = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(points),
      new THREE.LineBasicMaterial({
        color: 0xcfeeff,
        transparent: true,
        opacity: 0.58,
      }),
    );
    this.world.add(circle);
  }

  addCenterGuide() {
    const guide = cylinderBetween(
      new THREE.Vector3(0, state.radius, 0),
      new THREE.Vector3(0, -state.radius, 0),
      0.004,
      0x99d6ff,
      0.36,
    );
    this.world.add(guide);

    const centerDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.025, 16, 12),
      new THREE.MeshStandardMaterial({
        color: 0xd8f5ff,
        emissive: 0x66d9ff,
        emissiveIntensity: 0.25,
      }),
    );
    centerDot.position.set(0, 0, 0);
    this.world.add(centerDot);
  }

  addBottomTarget() {
    const target = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 24, 18),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0x66d9ff,
        emissiveIntensity: 0.42,
        roughness: 0.18,
      }),
    );
    target.position.set(0, -state.radius, 0);
    target.castShadow = true;
    this.world.add(target);
  }

  animate(now) {
    const dt = Math.min(0.04, (now - this.lastTime) / 1000);
    this.lastTime = now;

    if (state.running) {
      state.time += dt * state.speed;
      if (state.time >= theoreticalTime()) {
        state.time = theoreticalTime();
        state.running = false;
      }
      updateReadouts(false);
    }

    this.updateMotionObjects();
    this.updateForces();
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame((next) => this.animate(next));
  }

  ballPosition(track) {
    const dist = Math.min(
      track.length,
      0.5 * track.acceleration * state.time * state.time,
    );
    const t = track.length > 0 ? dist / track.length : 0;
    return new THREE.Vector3().lerpVectors(track.start, track.bottom, t);
  }

  updateMotionObjects() {
    const tracks = buildTracks();
    tracks.forEach((track, i) => {
      const pos = this.ballPosition(track);
      const ball = this.ballMeshes[i];
      if (ball) ball.position.copy(pos);

      const trail = this.trailLines[i];
      if (!trail) return;

      if (!state.showTrail) {
        trail.visible = false;
        trail.userData.points = [];
        trail.geometry.setFromPoints([]);
        return;
      }

      trail.visible = true;
      const pts = trail.userData.points;
      const last = pts[pts.length - 1];
      if (!last || last.distanceTo(pos) > 0.025) {
        pts.push(pos.clone());
        if (pts.length > 100) pts.shift();
        trail.geometry.dispose();
        trail.geometry = new THREE.BufferGeometry().setFromPoints(pts);
      }
    });
  }

  updateHighlight() {
    this.trackMeshes.forEach((mesh) => {
      const selected = mesh.userData.trackIndex === state.selectedTrack;
      mesh.material.emissive.setHex(
        selected ? mesh.material.color.getHex() : 0x000000,
      );
      mesh.material.emissiveIntensity = selected ? 0.36 : 0;
      mesh.scale.setScalar(selected ? 1.55 : 1);
    });

    this.ballMeshes.forEach((mesh) => {
      const selected = mesh.userData.trackIndex === state.selectedTrack;
      mesh.scale.setScalar(selected ? 1.28 : 1);
      mesh.material.emissiveIntensity = selected ? 0.34 : 0.12;
    });
  }

  updateForces() {
    if (!state.showForce) {
      this.forceGroup.visible = false;
      return;
    }
    this.forceGroup.visible = true;

    if (this.lastSelectedForces !== state.selectedTrack) {
      this.clearGroup(this.forceGroup);
      const track = buildTracks()[state.selectedTrack];
      if (!track) return;

      this.gravityArrow = new THREE.ArrowHelper(
        new THREE.Vector3(0, -1, 0),
        new THREE.Vector3(),
        0.48,
        0xff6b6b,
        0.12,
        0.07,
      );
      this.tangentArrow = new THREE.ArrowHelper(
        track.direction,
        new THREE.Vector3(),
        0.42,
        0x36d7b7,
        0.11,
        0.06,
      );
      this.forceGroup.add(this.gravityArrow, this.tangentArrow);
      this.lastSelectedForces = state.selectedTrack;
    }

    const track = buildTracks()[state.selectedTrack];
    if (!track || !this.gravityArrow || !this.tangentArrow) return;

    const origin = this.ballPosition(track)
      .clone()
      .add(new THREE.Vector3(0.08, 0.12, 0.08));

    this.gravityArrow.position.copy(origin);
    this.tangentArrow.position.copy(
      origin.clone().add(new THREE.Vector3(-0.14, 0, 0.02)),
    );
    this.tangentArrow.setDirection(track.direction);
    this.tangentArrow.setLength(
      0.22 + 0.32 * Math.sin(track.radians),
      0.1,
      0.055,
    );
  }

  resetTrails() {
    this.trailLines.forEach((line) => {
      line.userData.points = [];
      line.geometry.dispose();
      line.geometry = new THREE.BufferGeometry();
    });
  }
}

// ===== 到达时间-倾角关系图表 =====
class TimeChart {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.resize();
    new ResizeObserver(() => {
      this.resize();
      this.draw();
    }).observe(canvas);
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(240, rect.width);
    this.height = Math.max(160, rect.height);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  draw() {
    const ctx = this.ctx;
    const tracks = buildTracks();
    const theoryT = theoreticalTime();
    const pad = { left: 48, right: 18, top: 18, bottom: 38 };
    const maxY = Math.max(1, theoryT * 1.35);

    const toX = (angle) =>
      pad.left +
      ((angle - 15) / (85 - 15)) * (this.width - pad.left - pad.right);
    const toY = (t) =>
      this.height -
      pad.bottom -
      (t / maxY) * (this.height - pad.top - pad.bottom);

    ctx.clearRect(0, 0, this.width, this.height);
    ctx.fillStyle = "rgba(255,255,255,0.42)";
    roundedRect(ctx, 0, 0, this.width, this.height, 12);
    ctx.fill();

    // 网格线
    ctx.strokeStyle = "rgba(16,36,44,0.14)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + ((this.height - pad.top - pad.bottom) * i) / 4;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(this.width - pad.right, y);
      ctx.stroke();
    }
    for (let i = 0; i <= 5; i++) {
      const x = pad.left + ((this.width - pad.left - pad.right) * i) / 5;
      ctx.beginPath();
      ctx.moveTo(x, pad.top);
      ctx.lineTo(x, this.height - pad.bottom);
      ctx.stroke();
    }

    // 坐标轴
    ctx.strokeStyle = "rgba(16,36,44,0.54)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(pad.left, pad.top);
    ctx.lineTo(pad.left, this.height - pad.bottom);
    ctx.lineTo(this.width - pad.right, this.height - pad.bottom);
    ctx.stroke();

    // 理论等时线
    ctx.strokeStyle = "rgba(31,104,255,0.86)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(toX(15), toY(theoryT));
    ctx.lineTo(toX(85), toY(theoryT));
    ctx.stroke();

    // 各轨道散点
    tracks.forEach((track) => {
      ctx.save();
      const isSelected = track.index === state.selectedTrack;
      ctx.fillStyle = isSelected
        ? "#ff7c37"
        : "#" + track.color.toString(16).padStart(6, "0");
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = isSelected ? 10 : 0;
      ctx.beginPath();
      ctx.arc(
        toX(track.angle),
        toY(track.time),
        isSelected ? 6 : 4.5,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.restore();
    });

    // 轴标签
    ctx.fillStyle = "rgba(16,36,44,0.72)";
    ctx.font = "850 12px Avenir Next, sans-serif";
    ctx.fillText("T / s", 12, pad.top + 12);
    ctx.textAlign = "right";
    ctx.fillText("θ / °", this.width - pad.right, this.height - 14);
    ctx.textAlign = "left";
  }
}

// ===== 简易 LaTeX 渲染器 =====
function renderLatexElements() {
  document.querySelectorAll("[data-tex]").forEach((el) => {
    el.classList.add("latex-math");
    el.classList.add(
      el.dataset.block === "true" ? "latex-math-display" : "latex-math-inline",
    );
    el.innerHTML = renderLatex(el.dataset.tex ?? "");
  });
}

function renderLatex(tex) {
  return createLatexParser(tex).parseExpression().html;
}

function createLatexParser(input) {
  let pos = 0;
  const symbols = {
    theta: "θ",
    parallel: "∥",
    sin: "sin",
    sqrt: "sqrt",
    frac: "frac",
    quad: "&nbsp;&nbsp;",
    text: "text",
  };

  function parseExpression(stopChar = "") {
    const out = [];
    while (pos < input.length) {
      const ch = input[pos];
      if (stopChar && ch === stopChar) {
        pos += 1;
        break;
      }
      if (ch === "^" || ch === "_") {
        const base = out.pop() ?? "";
        const script = parseScriptArg();
        const tag = ch === "^" ? "sup" : "sub";
        out.push(
          `<span class="latex-script"><span class="latex-base">${base}</span><${tag}>${script}</${tag}></span>`,
        );
        continue;
      }
      if (ch === "{") {
        pos += 1;
        out.push(parseExpression("}").html);
        continue;
      }
      if (ch === "\\") {
        out.push(parseCommand());
        continue;
      }
      out.push(ch === " " ? "&nbsp;" : escapeHtml(ch));
      pos += 1;
    }
    return { html: out.join("") };
  }

  function parseScriptArg() {
    pos += 1;
    skipSpaces();
    if (input[pos] === "{") {
      pos += 1;
      return parseExpression("}").html;
    }
    if (input[pos] === "\\") return parseCommand();
    const ch = input[pos] ?? "";
    pos += 1;
    return escapeHtml(ch);
  }

  function parseCommand() {
    pos += 1;
    let name = "";
    while (/[A-Za-z]/.test(input[pos] ?? "")) {
      name += input[pos];
      pos += 1;
    }
    const mapped = symbols[name] ?? name;
    if (mapped === "frac") {
      const num = parseGroupArg();
      const den = parseGroupArg();
      return `<span class="latex-frac"><span class="latex-frac-top">${num}</span><span class="latex-frac-bottom">${den}</span></span>`;
    }
    if (mapped === "sqrt") {
      const body = parseGroupArg();
      return `<span class="latex-sqrt"><span class="latex-root-sign">√</span><span class="latex-radicand">${body}</span></span>`;
    }
    if (mapped === "text") {
      return `<span class="latex-roman">${parseGroupArg()}</span>`;
    }
    if (mapped === "sin") {
      return '<span class="latex-roman">sin</span>';
    }
    return mapped;
  }

  function parseGroupArg() {
    skipSpaces();
    if (input[pos] === "{") {
      pos += 1;
      return parseExpression("}").html;
    }
    return "";
  }

  function skipSpaces() {
    while (input[pos] === " ") {
      pos += 1;
    }
  }

  return { parseExpression };
}

// ===== UI 同步与事件绑定 =====
function syncControlLabels() {
  $("radiusValue").textContent = format(state.radius, 2) + " m";
  $("gravityValue").textContent = format(state.gravity, 2) + " m/s²";
  $("massValue").textContent = format(state.mass, 2) + " kg";
  $("trackCountValue").textContent = state.trackCount + " 条";
  $("speedValue").textContent = format(state.speed, 2) + "x";
}

function updateTable(tracks) {
  $("trackTable").innerHTML = tracks
    .map(
      (track) => `
      <tr class="${track.index === state.selectedTrack ? "is-selected" : ""}" data-track-index="${track.index}">
        <td>${track.index + 1}</td>
        <td>${format(track.angle, 1)}°</td>
        <td>${format(track.length, 2)} m</td>
        <td>${format(track.acceleration, 2)} m/s²</td>
        <td>${format(track.time, 2)} s</td>
      </tr>
    `,
    )
    .join("");

  document.querySelectorAll("[data-track-index]").forEach((row) => {
    row.addEventListener("click", () => {
      state.selectedTrack = Number(row.dataset.trackIndex);
      updateReadouts(true);
      engine.updateHighlight();
    });
  });
}

function updateReadouts(rebuildTable = true) {
  state.selectedTrack = clamp(state.selectedTrack, 0, state.trackCount - 1);
  const tracks = buildTracks();
  const current = tracks[state.selectedTrack] ?? tracks[0];
  const theoryT = theoreticalTime();

  $("timeTheory").textContent = format(theoryT, 2) + " s";
  $("timeNow").textContent = format(state.time, 2) + " s";
  $("selectedAngle").textContent = format(current.angle, 1) + "°";
  $("selectedLength").textContent = format(current.length, 2) + " m";
  $("selectedAcceleration").textContent =
    format(current.acceleration, 2) + " m/s²";
  $("selectedForce").textContent = format(current.force, 2) + " N";

  $("statusText").textContent = state.running
    ? "小球正在 3D 弦轨道中同步运动"
    : state.time >= theoryT
      ? "所有小球已同时到达最低点"
      : "准备释放小球";

  $("playButton").textContent = state.running
    ? "暂停"
    : state.time >= theoryT
      ? "重新释放"
      : "释放小球";

  syncControlLabels();
  if (rebuildTable) updateTable(tracks);
  chart.draw();
}

function resetExperiment(rebuildWorld = false) {
  state.running = false;
  state.time = 0;
  engine.resetTrails();
  if (rebuildWorld) engine.buildWorld();
  updateReadouts(true);
}

// ===== 初始化 =====
renderLatexElements();
const engine = new EqualTime3DEngine($("sceneCanvas"));
const chart = new TimeChart($("timeChart"));

controls.radius.addEventListener("input", (e) => {
  state.radius = Number(e.target.value);
  resetExperiment(true);
});

controls.gravity.addEventListener("input", (e) => {
  state.gravity = Number(e.target.value);
  resetExperiment(false);
});

controls.mass.addEventListener("input", (e) => {
  state.mass = Number(e.target.value);
  updateReadouts(true);
});

controls.trackCount.addEventListener("input", (e) => {
  state.trackCount = Number(e.target.value);
  resetExperiment(true);
});

controls.speed.addEventListener("input", (e) => {
  state.speed = Number(e.target.value);
  updateReadouts(false);
});

controls.force.addEventListener("change", (e) => {
  state.showForce = e.target.checked;
});

controls.trail.addEventListener("change", (e) => {
  state.showTrail = e.target.checked;
  if (!state.showTrail) engine.resetTrails();
});

$("playButton").addEventListener("click", () => {
  if (state.time >= theoreticalTime()) resetExperiment(false);
  state.running = !state.running;
  updateReadouts(false);
});

$("resetButton").addEventListener("click", () => resetExperiment(false));

$("earthButton").addEventListener("click", () => {
  state.gravity = 9.8;
  controls.gravity.value = state.gravity;
  resetExperiment(false);
});

$("moonButton").addEventListener("click", () => {
  state.gravity = 1.62;
  controls.gravity.value = state.gravity;
  resetExperiment(false);
});

updateReadouts(true);

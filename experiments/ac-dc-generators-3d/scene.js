// Three.js scene. The shaft follows the horizontal z axis and the field follows +x.
window.GeneratorScene = function createGeneratorScene(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf7f8fa);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(5, 4.2, 8);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);
  const orbit = new THREE.OrbitControls(camera, renderer.domElement);
  orbit.target.set(0, -0.25, 0.6);
  orbit.enableDamping = true;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8394aa, 2.1));
  const light = new THREE.DirectionalLight(0xffffff, 2.3);
  light.position.set(4, 7, 3);
  scene.add(light);

  const copper = 0xb96c2e;
  function mesh(geometry, color, parent = scene, metalness = 0) {
    const object = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, metalness, roughness: 0.48 }));
    parent.add(object);
    return object;
  }
  function box(size, position, color, parent = scene) {
    const object = mesh(new THREE.BoxGeometry(...size), color, parent);
    object.position.set(...position);
    return object;
  }
  // Rounded bends are part of one continuous tube, so corners have no gaps.
  function tube(points, radius, color, parent = scene, closed = false, bend = 0.12) {
    const vertices = points.map(p => new THREE.Vector3(...p));
    const curve = new THREE.CurvePath();
    const count = vertices.length;
    function corner(i) {
      const here = vertices[i];
      const before = vertices[(i + count - 1) % count];
      const after = vertices[(i + 1) % count];
      const distance = Math.min(bend, here.distanceTo(before) / 3, here.distanceTo(after) / 3);
      return [
        here.clone().add(before.clone().sub(here).normalize().multiplyScalar(distance)),
        here.clone().add(after.clone().sub(here).normalize().multiplyScalar(distance))
      ];
    }
    const first = closed ? corner(0)[1] : vertices[0];
    let cursor = first;
    for (let i = 1; i < (closed ? count + 1 : count - 1); i++) {
      const index = i % count;
      const [entry, exit] = corner(index);
      curve.add(new THREE.LineCurve3(cursor, entry));
      curve.add(new THREE.QuadraticBezierCurve3(entry, vertices[index], exit));
      cursor = exit;
    }
    if (!closed) curve.add(new THREE.LineCurve3(cursor, vertices[count - 1]));
    else if (cursor.distanceTo(first) > 0.0001) curve.add(new THREE.LineCurve3(cursor, first));
    return mesh(new THREE.TubeGeometry(curve, Math.max(32, count * 12), radius, 12, closed), color, parent);
  }
  function label(text, position, color) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = color;
    ctx.font = 'bold 52px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 48);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas) }));
    sprite.position.set(...position);
    sprite.scale.set(1.2, 0.45, 1);
    scene.add(sprite);
  }

  box([0.75, 2.6, 2.8], [-2.4, 0, 0], 0xe34b3d);
  box([0.75, 2.6, 2.8], [2.4, 0, 0], 0x328bd1);
  label('N', [-2.4, 1.6, 0], '#b52e29');
  label('S', [2.4, 1.6, 0], '#235fa4');
  const field = new THREE.Group();
  scene.add(field);
  for (const y of [-0.9, -0.45, 0, 0.45, 0.9]) {
    for (const z of [-1, 0, 1]) {
      const arrow = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(-1.98, y, z), 3.96, 0x69a9d7, 0.16, 0.075);
      field.add(arrow);
    }
  }

  const rotor = new THREE.Group();
  scene.add(rotor);
  const coil = new THREE.Group();
  rotor.add(coil);
  function clearGroup(group) {
    for (const object of [...group.children]) {
      group.remove(object);
      object.geometry.dispose();
      object.material.dispose();
    }
  }
  function setTurns(turns) {
    clearGroup(coil);
    const visibleTurns = Math.min(turns, 5);
    for (let n = 0; n < visibleTurns; n++) {
      const x = (n - (visibleTurns - 1) / 2) * 0.085;
      tube([[x,-0.9,-1.05],[x,0.9,-1.05],[x,0.9,1.05],[x,-0.9,1.05]], 0.035, copper, coil, true);
    }
  }
  // The shaft and slip rings rotate about z, which lies in the horizontal plane.
  function axialCylinder(radius, length, z, color, parent) {
    const object = mesh(new THREE.CylinderGeometry(radius, radius, length, 40), color, parent, 0.35);
    object.rotation.x = Math.PI / 2;
    object.position.z = z;
    return object;
  }
  axialCylinder(0.065, 4.0, 0.65, 0x778592, rotor);
  axialCylinder(0.16, 0.8, 1.9, 0x303d49, rotor);
  const contacts = new THREE.Group();
  rotor.add(contacts);
  const leads = new THREE.Group();
  rotor.add(leads);
  function updateLeads(mode) {
    clearGroup(leads);
    const firstZ = mode === 'dc' ? 1.83 : 1.67;
    const secondZ = mode === 'dc' ? 1.83 : 2.03;
    tube([[0,-0.9,1.05],[0,-0.46,1.25],[-0.15,0,firstZ],[-0.22,0,firstZ]], 0.033, copper, leads);
    tube([[0,0.9,1.05],[0,0.46,1.25],[0.15,0,secondZ],[0.22,0,secondZ]], 0.033, copper, leads);
  }
  function setMode(mode) {
    clearGroup(contacts);
    if (mode === 'dc') {
      for (const start of [0.04, Math.PI + 0.04]) {
        const half = mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.38, 32, 1, false, start, Math.PI - 0.08), copper, contacts, 0.5);
        half.rotation.x = Math.PI / 2;
        half.position.z = 1.83;
      }
    } else {
      for (const z of [1.67, 2.03]) axialCylinder(0.23, 0.17, z, copper, contacts);
    }
    brushes[0].position.set(-0.34, 0, mode === 'dc' ? 1.83 : 1.67);
    brushes[1].position.set(0.34, 0, mode === 'dc' ? 1.83 : 2.03);
    updateLeads(mode);
    updateCircuit(mode);
  }
  // Stationary carbon brushes with brass holders and contact faces.
  const brushes = [-1, 1].map(side => {
    const assembly = new THREE.Group();
    scene.add(assembly);
    box([0.22, 0.17, 0.16], [0, 0, 0], 0x30363e, assembly);
    box([0.21, 0.23, 0.22], [side * 0.17, 0, 0], 0xb58b4c, assembly);
    return assembly;
  });
  const circuit = new THREE.Group();
  scene.add(circuit);
  function updateCircuit(mode) {
    for (const child of [...circuit.children]) {
      circuit.remove(child);
      child.geometry.dispose();
      child.material.dispose();
    }
    const leftZ = mode === 'dc' ? 1.83 : 1.67;
    const rightZ = mode === 'dc' ? 1.83 : 2.03;
    tube([[-0.62,0,leftZ],[-0.95,-0.25,leftZ],[-0.95,-1.65,2.8],[-0.42,-1.65,3.45]], 0.023, 0x34485c, circuit);
    tube([[0.62,0,rightZ],[0.95,-0.25,rightZ],[0.95,-1.65,2.8],[0.42,-1.65,3.45]], 0.023, 0x34485c, circuit);
  }
  box([0.72, 0.24, 0.3], [0, -1.65, 3.45], 0x78939b);
  label('R', [0, -1.35, 3.45], '#34485c');
  const current = new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, -0.65, 1.1), 1.1, 0xf3ae23, 0.22, 0.15);
  rotor.add(current);
  function resize() {
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    camera.aspect = width / height;
    // Widen the vertical field of view on narrow screens to keep both poles visible.
    const fit = Math.max(1, 1.35 / camera.aspect);
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(42 / 2)) * fit));
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }
  window.addEventListener('resize', resize);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(container);
  resize();
  setTurns(10);
  setMode('ac');
  return {
    setTurns, setMode,
    render(angle, sample, options) {
      rotor.rotation.z = angle;
      field.visible = options.showField;
      current.visible = options.showCurrent && Math.abs(sample.inducedEmf) > 0.001;
      current.scale.y = sample.inducedEmf < 0 ? -1 : 1;
      orbit.update();
      renderer.render(scene, camera);
    }
  };
};

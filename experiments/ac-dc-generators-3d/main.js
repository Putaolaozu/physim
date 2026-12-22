// Coordinate simulation time, the 3D scene and the waveform display.
(function startGenerator() {
  const scene = GeneratorScene(document.getElementById('canvas-container'));
  const graph = document.getElementById('graphCanvas');
  const context = graph.getContext('2d');
  const history = [];
  let angle = 0;
  let previousTime = null;
  let lastTurns = 10;
  let lastMode = 'ac';
  const controls = GeneratorControls({
    change() {},
    mode(parameters) { lastMode = parameters.mode; scene.setMode(lastMode); history.length = 0; },
    step() { advance(0.1); draw(); },
    reset() { angle = 0; history.length = 0; draw(); }
  });

  function advance(seconds) {
    const parameters = controls.read();
    angle = (angle + parameters.angularSpeed * seconds) % (2 * Math.PI);
    history.push(GeneratorPhysics.sample(angle, parameters));
    if (history.length > 240) history.shift();
  }

  function drawGraph() {
    const width = graph.clientWidth || 270;
    const height = graph.clientHeight || 180;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    if (graph.width !== Math.round(width * ratio) || graph.height !== Math.round(height * ratio)) {
      graph.width = Math.round(width * ratio);
      graph.height = Math.round(height * ratio);
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    context.strokeStyle = '#d8e0e8';
    context.beginPath();
    context.moveTo(0, height / 2);
    context.lineTo(width, height / 2);
    context.stroke();
    const series = [['flux','#168c65'],['inducedEmf','#d24d49'],['voltage','#2678ba'],['current','#9859bb']];
    for (const [key, color] of series) {
      const scale = Math.max(0.01, ...history.map(sample => Math.abs(sample[key])));
      context.strokeStyle = color;
      context.lineWidth = 1.6;
      context.beginPath();
      history.forEach((sample, index) => {
        const x = width * index / 239;
        const y = height / 2 - sample[key] / scale * height * 0.42;
        if (index === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      });
      context.stroke();
    }
  }

  function draw() {
    const parameters = controls.read();
    if (parameters.turns !== lastTurns) {
      scene.setTurns(parameters.turns);
      lastTurns = parameters.turns;
    }
    if (parameters.mode !== lastMode) {
      scene.setMode(parameters.mode);
      lastMode = parameters.mode;
    }
    const sample = GeneratorPhysics.sample(angle, parameters);
    controls.display(sample);
    scene.render(angle, sample, parameters);
    drawGraph();
  }

  function frame(time) {
    const elapsed = previousTime === null ? 0 : Math.min((time - previousTime) / 1000, 0.05);
    previousTime = time;
    if (controls.isPlaying()) advance(elapsed);
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

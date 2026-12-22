// Read controls and bind user actions.
window.GeneratorControls = function createGeneratorControls(actions) {
  const byId = id => document.getElementById(id);
  const fields = [
    ['magneticField', 'b', ' T'], ['turns', 'n', ' 匝'],
    ['angularSpeed', 'w', ' rad/s'], ['loadResistance', 'R', ' Ω'],
    ['internalResistance', 'r', ' Ω']
  ];
  let mode = 'ac';
  let playing = true;
  function read() {
    const parameters = { mode, showField: byId('check-bline').checked, showCurrent: byId('check-curr').checked };
    for (const [name, id, unit] of fields) {
      const input = byId('param-' + id);
      parameters[name] = Number(input.value);
      byId('val-' + id).textContent = (id === 'n' ? input.value : Number(input.value).toFixed(1)) + unit;
    }
    return parameters;
  }
  function updateButtons() {
    byId('panel-title').textContent = mode === 'ac' ? '交流发电机' : '直流发电机';
    byId('btn-mode').textContent = mode === 'ac' ? '切换到 直流模式' : '切换到 交流模式';
    byId('btn-play').textContent = playing ? '暂停' : '播放';
  }
  for (const [, id] of fields) byId('param-' + id).addEventListener('input', () => actions.change(read()));
  for (const id of ['check-bline', 'check-curr']) byId(id).addEventListener('change', () => actions.change(read()));
  byId('btn-mode').addEventListener('click', () => {
    mode = mode === 'ac' ? 'dc' : 'ac';
    updateButtons();
    actions.mode(read());
  });
  byId('btn-play').addEventListener('click', () => { playing = !playing; updateButtons(); });
  byId('btn-step').addEventListener('click', () => { playing = false; updateButtons(); actions.step(); });
  byId('btn-reset').addEventListener('click', actions.reset);
  byId('panel-toggle').addEventListener('click', () => {
    const collapsed = byId('ui-panel').classList.toggle('hidden');
    document.body.classList.toggle('panel-collapsed', collapsed);
    window.dispatchEvent(new Event('resize'));
  });
  updateButtons();
  return {
    read,
    isPlaying: () => playing,
    display(sample) {
      for (const [id, value] of [['phi',sample.flux],['Em',sample.peakEmf],['e',sample.inducedEmf],['u',sample.voltage],['i',sample.current]]) {
        byId('hud-' + id).textContent = value.toFixed(2);
      }
    }
  };
};

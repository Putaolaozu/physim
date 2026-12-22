// Offline interaction checks for the readable generator implementation.
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'generator-test-'));
const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browser = spawn(chrome, ['--headless=new', '--remote-debugging-pipe', '--no-first-run',
  '--user-data-dir=' + profile, 'about:blank'], { stdio: ['ignore','ignore','ignore','pipe','pipe'] });
let sequence = 0, buffer = Buffer.alloc(0);
const pending = new Map();
browser.stdio[4].on('data', data => {
  buffer = Buffer.concat([buffer, data]);
  let end;
  while ((end = buffer.indexOf(0)) >= 0) {
    const message = JSON.parse(buffer.subarray(0, end).toString());
    buffer = buffer.subarray(end + 1);
    if (pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(Error(JSON.stringify(message.error)));
      else resolve(message.result);
    }
  }
});
function send(method, params = {}, sessionId) {
  return new Promise((resolve, reject) => {
    const id = ++sequence;
    pending.set(id, { resolve, reject });
    browser.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0');
  });
}
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
(async () => {
  try {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    await send('Page.enable', {}, sessionId);
    await send('Network.enable', {}, sessionId);
    await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 }, sessionId);
    const page = pathToFileURL(path.resolve(__dirname, '../experiments/ac-dc-generators-3d/index.html')).href;
    await send('Page.navigate', { url: page }, sessionId);
    await delay(2000);
    if (process.env.GENERATOR_SCREENSHOT) {
      const shot = await send('Page.captureScreenshot', { format: 'png' }, sessionId);
      fs.writeFileSync(process.env.GENERATOR_SCREENSHOT, Buffer.from(shot.data, 'base64'));
    }
    const result = await send('Runtime.evaluate', { returnByValue: true, expression: `(() => {
      const click = id => document.getElementById(id).click();
      const canvas = document.querySelector('#canvas-container canvas');
      if (!canvas || !window.GeneratorPhysics) throw Error('Scene did not start');
      click('btn-play');
      if (document.getElementById('btn-play').textContent !== '播放') throw Error('Pause failed');
      click('btn-mode');
      if (document.getElementById('panel-title').textContent !== '直流发电机') throw Error('Mode failed');
      click('btn-step');
      click('btn-reset');
      click('panel-toggle');
      if (!document.getElementById('ui-panel').classList.contains('hidden')) throw Error('Panel failed');
      const p = { magneticField: 1, turns: 10, angularSpeed: 2, loadResistance: 10, internalResistance: 2, mode: 'dc' };
      const sample = GeneratorPhysics.sample(-Math.PI / 2, p);
      if (Math.abs(sample.inducedEmf + 20) > 1e-8 || Math.abs(sample.terminalEmf - 20) > 1e-8) throw Error('Physics failed');
      return { scene: true, controls: true, physics: true };
    })()` }, sessionId);
    if (result.exceptionDetails) throw Error(result.exceptionDetails.exception?.description || 'Test failed');
    console.log(result.result.value);
  } finally {
    await send('Browser.close').catch(() => {});
    browser.kill();
    await delay(500);
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
  }
})().catch(error => { console.error(error); process.exitCode = 1; });

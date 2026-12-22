// Offline browser regression for the pilot. Requires Node.js and Google Chrome.
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');
const root = process.env.PHYSIM_ROOT ? path.resolve(process.env.PHYSIM_ROOT) : path.resolve(__dirname, '..');
const mode = process.argv[2] || 'after';
if (!['before', 'after'].includes(mode)) throw new Error('Use before or after');
const cases = [
  { name: 'pendulum-investigation', before: 'lab/1/23/89/index.html', after: 'experiments/pendulum-investigation/index.html', selector: '#simCanvas',
    action: `(() => {
      const play=document.querySelector('#btn-play');
      const previous=play.textContent;
      play.click();
      const toggled=play.textContent!==previous;
      const length=document.querySelector('#param-L');
      length.value='3'; length.dispatchEvent(new Event('input',{bubbles:true}));
      const label=document.querySelector('#val-param-L')?.textContent || document.querySelector('#val-L')?.textContent;
      document.querySelector('#btn-reset').click();
      return {toggled, length:length.value, label:label || null};
    })()`, verify: r=>r.toggled },
  { name: 'total-internal-reflection', before: 'lab/3/33/74/index.html', after: 'experiments/total-internal-reflection/index.html', selector: '#svg-canvas',
    action: `(() => {
      const angle=document.querySelector('#theta1');
      const previous=angle.value;
      document.querySelector('#criticalBtn').click();
      const critical=angle.value;
      document.querySelector('#drawBtn').click();
      return {previous, critical, svg:document.querySelector('#svg-canvas').childElementCount};
    })()`, verify: r=>Number.isFinite(Number(r.critical)) && r.svg>0 },
  { name: 'vernier-caliper', before: 'lab/8/46/12/index.html', after: 'experiments/vernier-caliper/index.html', selector: '#caliper',
    action: `(() => {
      const select=document.querySelector('#divisionSelector');
      const counts=[];
      if(document.querySelector('#zoom-in')) {
        document.querySelector('#zoom-in').click();
        const zoomed=document.querySelector('#caliper').style.transform;
        document.querySelector('#zoom-reset').click();
        if(zoomed===document.querySelector('#caliper').style.transform) throw Error('Zoom did not change');
        document.querySelector('#zoom-out').click();
        document.querySelector('#zoom-reset').click();
      }
      for(const value of ['10','20','50']) {
        select.value=value; select.dispatchEvent(new Event('change',{bubbles:true}));
        counts.push(document.querySelectorAll('.vernier-tick').length);
      }
      document.querySelector('#randomBtn').click(); document.querySelector('#showReadingBtn').click();
      const slider=document.querySelector('#positionSlider');
      slider.value='70'; slider.dispatchEvent(new Event('input',{bubbles:true}));
      return {counts, scale:!!document.querySelector('#vernierScale')};
    })()`, verify: r=>r.scale && r.counts.join(',')==='11,21,51' },
  { name: 'solar-system-3d', before: 'lab/1/20/34/index.html', after: 'experiments/solar-system-3d/index.html', selector: 'canvas',
    action: `(() => {
      const canvas=document.querySelector('canvas');
      const wheel=new WheelEvent('wheel',{deltaY:100,bubbles:true,cancelable:true});
      canvas.dispatchEvent(wheel);
      const gl=canvas.getContext('webgl2') || canvas.getContext('webgl');
      return {three:typeof THREE!=='undefined', loadingHidden:getComputedStyle(document.querySelector('#loading')).display==='none', webgl:!!gl && !gl.isContextLost(), wheelHandled:wheel.defaultPrevented};
    })()`, verify: r=>r.three && r.loadingHidden && r.webgl && r.wheelHandled }
];
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'physim-chrome-'));
const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const proc = spawn(chrome, ['--headless=new', '--remote-debugging-pipe', '--no-first-run', '--no-default-browser-check', '--user-data-dir='+profile, 'about:blank'], { stdio: ['ignore','ignore','pipe','pipe','pipe'] });
let buffer = Buffer.alloc(0), id = 0;
const pending = new Map(), events = [];
let stderr = '';
proc.stdio[3].on('error', e => { for (const p of pending.values()) p.reject(e); pending.clear(); });
proc.stderr.on('data', x => { stderr = (stderr+x).slice(-4000); });
proc.on('error', e => { for (const p of pending.values()) p.reject(e); });
proc.on('exit', (code, signal) => { for (const p of pending.values()) p.reject(new Error('Chrome exited '+code+' '+signal+': '+stderr)); pending.clear(); });
proc.stdio[4].on('data', chunk => {
  buffer = Buffer.concat([buffer, chunk]);
  let end;
  while ((end = buffer.indexOf(0)) !== -1) {
    const message = JSON.parse(buffer.subarray(0,end).toString());
    buffer = buffer.subarray(end+1);
    if (message.id && pending.has(message.id)) {
      const p = pending.get(message.id); pending.delete(message.id);
      if (message.error) p.reject(new Error(JSON.stringify(message.error))); else p.resolve(message.result);
    } else events.push(message);
  }
});
function send(method, params={}, sessionId) {
  return new Promise((resolve,reject) => {
    const n=++id;
    const timer=setTimeout(()=>{pending.delete(n);reject(new Error('Timeout: '+method+' '+stderr));},15000);
    pending.set(n,{resolve:v=>{clearTimeout(timer);resolve(v)},reject:e=>{clearTimeout(timer);reject(e)}});
    proc.stdio[3].write(JSON.stringify({id:n,method,params,...(sessionId?{sessionId}:{})})+'\0');
  });
}
const sleep = ms => new Promise(r=>setTimeout(r,ms));
async function evaluate(s, expression) {
  const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true},s);
  if(r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
}
async function waitPage(s, url) {
  for(let i=0;i<100;i++){
    try { if(await evaluate(s, "location.href === "+JSON.stringify(url)+" && document.readyState === 'complete'")) return; } catch {}
    await sleep(100);
  }
  throw new Error('Page did not load: '+url);
}
function portable(value) {
  return typeof value === 'string' ? value.split(pathToFileURL(root).href+'/').join('file:///<project>/') : value;
}
function issues(s, start) {
  const requests=new Map(events.filter(e=>e.sessionId===s && e.method==='Network.requestWillBeSent').map(e=>[e.params.requestId,e.params.request.url]));
  return events.slice(start).filter(e=>e.sessionId===s && (
    e.method==='Runtime.exceptionThrown' || e.method==='Network.loadingFailed' ||
    (e.method==='Log.entryAdded' && e.params.entry.level==='error')
  )).map(e=>({type:e.method, detail:portable(e.params.exceptionDetails?.exception?.description || e.params.entry?.text || e.params.errorText), url:portable(e.params.entry?.url || requests.get(e.params.requestId))}));
}
(async()=>{
  const results=[];
  try {
    for(const c of cases) {
      const {targetId}=await send('Target.createTarget',{url:'about:blank'});
      const {sessionId:s}=await send('Target.attachToTarget',{targetId,flatten:true});
      for(const m of ['Page.enable','Runtime.enable','Network.enable','Log.enable']) await send(m,{},s);
      await send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0},s);
      const index=pathToFileURL(path.join(root,'index.html')).href;
      const url=pathToFileURL(path.join(root,c[mode])).href;
      let start=events.length;
      await send('Page.navigate',{url:index},s); await waitPage(s,index);
      const catalogIssues=issues(s,start);
      const link=await evaluate(s,`Array.from(document.querySelectorAll('a')).find(a=>a.href===${JSON.stringify(url)}) ? true : false`);
      if(!link) throw new Error('Catalog link missing: '+url);
      start=events.length;
      await evaluate(s,`{const a=Array.from(document.querySelectorAll('a')).find(a=>a.href===${JSON.stringify(url)}); a.target='_self'; a.click();} true`);
      await waitPage(s,url); await sleep(500);
      const initial=await evaluate(s,`({title:document.title, present:!!document.querySelector(${JSON.stringify(c.selector)}), canvases:Array.from(document.querySelectorAll('canvas')).map(x=>[x.width,x.height]), scripts:Array.from(document.scripts).filter(x=>x.src).map(x=>x.src), brokenImages:Array.from(document.images).filter(x=>!x.complete||!x.naturalWidth).map(x=>x.src), background:document.querySelector('#caliper')?getComputedStyle(document.querySelector('#caliper')).backgroundImage:null})`);
      initial.scripts=initial.scripts.map(portable); initial.background=portable(initial.background);
      const loadIssues=issues(s,start);
      start=events.length;
      let actionError=null, actionResult=null;
      try {
        actionResult=await evaluate(s,c.action); await sleep(250);
        if(!c.verify(actionResult)) actionError='Interaction verification failed';
      } catch(e) { actionError=e.message; }
      const fullscreen=await evaluate(s,`(() => {
        const button=document.querySelector('#tp-fs-btn');
        if(!button) return false;
        let called=false;
        const element=document.documentElement;
        const original=Object.getOwnPropertyDescriptor(element,'requestFullscreen');
        Object.defineProperty(element,'requestFullscreen',{configurable:true,value(){called=true}});
        try { button.click(); } finally {
          if(original) Object.defineProperty(element,'requestFullscreen',original);
          else delete element.requestFullscreen;
        }
        return called;
      })()`);
      if(!fullscreen) actionError=actionError || 'Fullscreen button did not respond';
      const actionIssues=issues(s,start);
      results.push({name:c.name,link,catalogIssues,initial,loadIssues,actionResult,fullscreen,actionError,actionIssues});
      await send('Target.closeTarget',{targetId});
    }
    const output=JSON.stringify({mode,results},null,2);
    if(process.argv[3]) fs.writeFileSync(process.argv[3],output+'\n');
    else console.log(output);
    if(results.some(r=>!r.initial.present || r.initial.brokenImages.length || r.actionError || r.loadIssues.length || r.actionIssues.length)) process.exitCode=1;
  } finally { try { await send('Browser.close'); } catch {} proc.kill(); await sleep(800); try { fs.rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:200}); } catch {} }
})().catch(e=>{console.error(e);process.exitCode=1;});

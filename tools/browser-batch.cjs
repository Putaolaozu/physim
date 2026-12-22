// Offline smoke tests for a migration batch. Run with Chrome and Node.js.
const {spawn}=require('child_process');
const fs=require('fs'), os=require('os'), path=require('path');
const {pathToFileURL}=require('url');
const root=process.env.PHYSIM_ROOT ? path.resolve(process.env.PHYSIM_ROOT) : path.resolve(__dirname,'..');
const [mode,batch,report]=process.argv.slice(2);
if(!['before','after'].includes(mode) || !batch || !report) throw Error('Usage: node tools/browser-batch.cjs before|after BATCH REPORT');
const groups=JSON.parse(fs.readFileSync(path.join(__dirname,process.env.MIGRATION_KIND==='flat'?'flat-migration.json':'lab-migration.json'),'utf8')).filter(g=>batch==='all' || g.batch===Number(batch));
if(!groups.length) throw Error('Unknown batch');
const only=process.env.BROWSER_ONLY?.split(',');
const cases=groups.flatMap(g=>Object.entries(g.files).filter(([p,next])=>p.endsWith('.html') && (!only || only.some(x=>p.includes(x) || next.includes(x)))).map(([old,next])=>({old,next})));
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
    try {
      const state=await evaluate(s,`({url:location.href,ready:document.readyState})`);
      if(state.url.startsWith('chrome-error://')) throw new Error('Navigation unavailable: '+state.url);
      if(state.url===url && state.ready==='complete') return;
    } catch(e) { if(e.message.startsWith('Navigation unavailable:')) throw e; }
    await sleep(100);
  }
  let current='unavailable'; try {current=JSON.stringify(await evaluate(s,'({url:location.href,ready:document.readyState,title:document.title})'));} catch {}
  throw new Error('Page did not load: '+url+' current: '+current);
}
function portable(value) {
  return typeof value === 'string' ? value.split(pathToFileURL(root).href+'/').join('file:///<project>/') : value;
}
function issues(s, start) {
  const requests=new Map(events.filter(e=>e.sessionId===s && e.method==='Network.requestWillBeSent').map(e=>[e.params.requestId,e.params.request.url]));
  return events.slice(start).filter(e=>e.sessionId===s && (
    e.method==='Runtime.exceptionThrown' || e.method==='Network.loadingFailed' ||
    (e.method==='Log.entryAdded' && e.params.entry.level==='error')
  )).map(e=>({type:e.method, detail:portable(e.params.exceptionDetails?.exception?.description || e.params.exceptionDetails?.text || e.params.entry?.text || e.params.errorText), url:portable(e.params.entry?.url || e.params.exceptionDetails?.url || requests.get(e.params.requestId))}));
}

(async()=>{
  const results=[];
  try {
    for(const c of cases) {
      const {targetId}=await send('Target.createTarget',{url:'about:blank'});
      const {sessionId:s}=await send('Target.attachToTarget',{targetId,flatten:true});
      for(const m of ['Page.enable','Runtime.enable','Network.enable','Log.enable']) await send(m,{},s);
      await send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0},s);
      const file=mode==='before'?c.old:c.next;
      const url=pathToFileURL(path.join(root,file)).href;
      const index=pathToFileURL(path.join(root,'index.html')).href;
      await send('Page.navigate',{url:index},s); await waitPage(s,index);
      const link=await evaluate(s,`Array.from(document.querySelectorAll('a')).some(a=>a.href===${JSON.stringify(url)})`);
      const start=events.length;
      if(link) {
        await evaluate(s,`{const a=Array.from(document.querySelectorAll('a')).find(a=>a.href===${JSON.stringify(url)}); a.target='_self'; a.click();} true`);
      } else await send('Page.navigate',{url},s);
      try { await waitPage(s,url); }
      catch(e) {
        results.push({old:c.old,next:c.next,link,status:'unavailable',reason:e.message,
          state:{title:'',canvas:0,svg:0,buttons:0,inputs:0},interaction:'unavailable',issues:issues(s,start)});
        fs.writeFileSync(report,JSON.stringify({mode,batch,results},null,2)+'\n');
        await send('Target.closeTarget',{targetId}); events.length=0; continue;
      }
      await sleep(process.env.BROWSER_ONLY ? 1800 : process.env.MIGRATION_KIND==='flat' && (batch==='11' || (batch==='all' && /(?:resistance-in-wire|capacitor-lab|color-mixing|coulombs-law|models-of-the-atom|forces-motion-basics)\.html$/.test(c.old))) ? 1800 : 250);
      const state=await evaluate(s,`({title:document.title, text:document.body?.innerText.trim().length || 0,
        canvas:document.querySelectorAll('canvas').length, svg:document.querySelectorAll('svg').length,
        buttons:document.querySelectorAll('button').length, inputs:document.querySelectorAll('input,select').length,
        broken:Array.from(document.images).filter(x=>x.complete&&!x.naturalWidth).map(x=>x.src)})`);
      state.broken=state.broken.map(portable);
      let interaction=null;
      try {
        interaction=await evaluate(s,`(() => {
          const el=document.querySelector('input[type=range]:not([disabled])');
          if(!el) return 'no-range';
          const old=el.value;
          el.value=String(Number(el.min||0)+(Number(el.max||100)-Number(el.min||0))*0.6);
          el.dispatchEvent(new Event('input',{bubbles:true}));
          el.value=old; el.dispatchEvent(new Event('input',{bubbles:true}));
          return 'range-tested';
        })()`);
        await sleep(100);
      } catch(e) { interaction='error: '+e.message.split('\n')[0]; }
      results.push({old:c.old,next:c.next,link,status:'loaded',state,interaction,issues:issues(s,start)});
      fs.writeFileSync(report,JSON.stringify({mode,batch,results},null,2)+'\n');
      await send('Target.closeTarget',{targetId});
      events.length=0;
      if(batch==='all' && results.length%25===0) console.log('Checked '+results.length+'/'+cases.length);
    }
    console.log(mode+' batch '+batch+': '+results.length+' pages');
  } finally {
    try {await send('Browser.close');} catch {}
    proc.kill(); await sleep(800);
    try {fs.rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:200});} catch {}
  }
})().catch(e=>{console.error(e);process.exitCode=1;});

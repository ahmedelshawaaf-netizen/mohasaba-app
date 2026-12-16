// v120 Safari watchdog regression: bundle arrives after the 12s watchdog
// (streamed HTML: shell+watchdog first, bundle 13s later, like slow Safari
// download/parse). Fallback may fire, but once the app mounts it must be
// removed and never stack under a details sheet / live UI. Also: old local
// data + Safari UA + CPU/network throttling, wait past 12s, no fallback.
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path';
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(repo, 'ci-out/index.html'), 'utf8');
const splitAt = html.indexOf('<script>var __BUNDLE_START_TIME__');
if (splitAt < 0) { console.error('FAIL bundle marker'); process.exit(1); }
const head = html.slice(0, splitAt), tail = html.slice(splitAt);
const outDir = path.join(repo, 'test-results/v120'); fs.mkdirSync(outDir, { recursive: true });
let mode = 'stream';
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  if (mode === 'stream') { res.write(head); setTimeout(() => res.end(tail), 13000); }
  else res.end(html);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = 'http://127.0.0.1:' + server.address().port + '/';
const cache = path.join(process.env.HOME, '.cache/ms-playwright');
let chrome = null;
for (const e of fs.readdirSync(cache).sort().reverse()) {
  const p = path.join(cache, e, 'chrome-headless-shell-linux64/chrome-headless-shell');
  if (fs.existsSync(p)) { chrome = p; break; }
}
if (!chrome) { console.error('SKIP no chromium'); process.exit(2); }
const profile = fs.mkdtempSync(path.join(outDir, 'profile-'));
const proc = spawn(chrome, ['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--remote-debugging-port=0','--user-data-dir='+profile,'--window-size=390,844','about:blank'], { stdio: ['ignore','pipe','pipe'] });
let debugPort = null;
for (let i=0;i<100&&!debugPort;i++){ const f=path.join(profile,'DevToolsActivePort'); if(fs.existsSync(f)) debugPort=Number(fs.readFileSync(f,'utf8').split('\n')[0]); else await new Promise(r=>setTimeout(r,200)); }
const targets = await (await fetch('http://127.0.0.1:'+debugPort+'/json/list')).json();
const ws = new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
await new Promise((res,rej)=>{ ws.addEventListener('open',res,{once:true}); ws.addEventListener('error',rej,{once:true}); });
let id=0; const pending=new Map();
ws.addEventListener('message', ev=>{ const m=JSON.parse(ev.data); if(m.id&&pending.has(m.id)){ const p=pending.get(m.id); pending.delete(m.id); m.error?p.reject(new Error(JSON.stringify(m.error))):p.resolve(m.result);} });
const send=(method,params={})=>new Promise((resolve,reject)=>{ const i=++id; pending.set(i,{resolve,reject}); ws.send(JSON.stringify({id:i,method,params})); });
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const evl=async expr=>{ const r=await send('Runtime.evaluate',{expression:expr,returnByValue:true}); return r.result.value; };
await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
await send('Emulation.setTouchEmulationEnabled',{enabled:true});
await send('Emulation.setUserAgentOverride',{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});
await send('Emulation.setCPUThrottlingRate',{rate:4});
// A: stream delay simulates slow Safari bundle arrival; network throttle only in B
let pass=0, fail=0; const t=(n,c)=>{ c?pass++:fail++; console.log(c?'PASS':'FAIL',n); };
const state=()=>evl(`JSON.stringify({loading:!!document.getElementById('mohasabak-loading'),fallback:document.body.innerText.includes('التحميل طول عن المعتاد'),mounted:!!window.__mohasabakMounted,text:(document.getElementById('root')||{}).innerText?.slice(0,80)||''})`).then(JSON.parse);
// Scenario A: streamed bundle after watchdog fires
await send('Page.navigate',{url});
await sleep(12500);
let st=await state(); console.log('A@12.5s',st);
t('A fallback fired before bundle (repro)', st.fallback===true);
for(let i=0;i<80;i++){ await sleep(500); st=await state(); if(st.mounted) break; }
console.log('A mounted',st);
t('A app mounted after late bundle', st.mounted===true);
await sleep(1500); st=await state();
t('A fallback removed after mount', st.fallback===false && st.loading===false);
let shot=await send('Page.captureScreenshot',{format:'png'});
fs.writeFileSync(path.join(outDir,'A-after-late-mount.png'),Buffer.from(shot.data,'base64'));
// Scenario B: old local data, normal load, wait past watchdog
mode='full';
await send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1600*1000/8,uploadThroughput:750*1000/8});
await evl(`localStorage.setItem('mohasabaOldDummy','{"v":110}');localStorage.setItem('sb-old-auth-token','dummy');'seeded'`);
await send('Page.navigate',{url});
for(let i=0;i<100;i++){ await sleep(500); st=await state(); if(st.mounted) break; }
t('B mounted with old local data', st.mounted===true);
await sleep(13000); st=await state(); console.log('B@+13s',st);
t('B no fallback after 12s on live UI', st.fallback===false && st.loading===false);
shot=await send('Page.captureScreenshot',{format:'png'});
fs.writeFileSync(path.join(outDir,'B-live-ui-no-fallback.png'),Buffer.from(shot.data,'base64'));
console.log(pass+'/'+(pass+fail));
proc.kill('SIGKILL'); server.close();
process.exit(fail?1:0);

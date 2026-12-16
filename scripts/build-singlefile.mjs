// Build docs/index.html single-file bundle SAFELY.
// v110 root cause: inlining the Metro bundle with String.replace(pattern, bundle)
// expanded $-patterns ($&, $', $`) inside the bundle, duplicating a ~106KB
// prefix into React DOM code -> SyntaxError -> infinite loading screen.
// This builder concatenates (never replace-with-bundle), escapes any literal
// </script in bundle strings, and asserts byte-identity of the embedded bundle.
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';

const ROOT = process.env.HOME + '/workspace/goals/mobile-accounting-learning-app/files';
const distDir = process.argv[2] || (ROOT + '/mohasaba-web/dist-v110');
const outFile = process.argv[3] || (ROOT + '/mohasaba-repo/docs/index.html');
// Version comes from App.js APP_VERSION unless explicitly passed, so CI/Pages
// builds never stamp a stale version into the watchdog/Sentry release.
function detectVersion() {
  try {
    const appJs = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'App.js'), 'utf8');
    const m = appJs.match(/APP_VERSION\s*=\s*'(v\d+)'/);
    if (m) return m[1];
  } catch (e) { /* fall through */ }
  return 'v110';
}
const VERSION = process.argv[4] || detectVersion();

const jsDir = path.join(distDir, '_expo/static/js/web');
const jsFiles = fs.readdirSync(jsDir).filter(f => f.endsWith('.js'));
if (jsFiles.length !== 1) { console.error('FAIL expected exactly one bundle, found ' + jsFiles.length); process.exit(1); }
const bundleName = jsFiles[0];
if (!bundleName) { console.error('FAIL no bundle in ' + jsDir); process.exit(1); }
let bundle = fs.readFileSync(path.join(jsDir, bundleName), 'utf8');
if (bundle.includes('<!--')) { console.error('FAIL bundle contains <!-- (HTML double-escape risk with inline <script)'); process.exit(1); }
// Escape literal closing-script sequences inside JS strings (valid JS escape in strings/regex).
const escaped = bundle.replace(/<\/script/gi, '<\\/script');
if (escaped !== bundle) console.log('escaped </script occurrences:', (bundle.match(/<\/script/gi) || []).length);
bundle = escaped;

// Shell watchdog: runs BEFORE the bundle. If the app has not replaced the
// loading node within 12s (slow network, parse stall, early JS error, old
// corrupt local state), show retry / safe-exit / clear-local instead of an
// infinite loading screen, and send a scrubbed Sentry loading_timeout event
// (state+screen+device+release only, no free text/personal data).
const watchdog = `<script>
(function(){
  var VERSION=${JSON.stringify(VERSION)};
  var sent=false;
  function device(){try{var ua=navigator.userAgent||'';return /iPhone|iPad/i.test(ua)?'ios':/Android/i.test(ua)?'android':'web';}catch(e){return 'web';}}
  function reportTimeout(){
    if(sent)return;sent=true;
    try{if(sessionStorage.getItem('mohasabak_loading_timeout_sent'))return;sessionStorage.setItem('mohasabak_loading_timeout_sent','1');}catch(e){}
    try{
      var dsn='https://ac9ac1b0498a791a3177c3f3f623c433@o4512601634897920.ingest.de.sentry.io/4512601637322832';
      var m=/^https:\\/\\/([^@]+)@([^/]+)\\/(\\d+)$/.exec(dsn);if(!m||typeof fetch==='undefined')return;
      var id='';for(var i=0;i<32;i++)id+=Math.floor(Math.random()*16).toString(16);
      var payload={event_id:id,timestamp:Date.now()/1000,platform:'javascript',release:'mohasabak@'+VERSION,environment:'internal-dummy',
        tags:{screen:'loading',device:device(),state:'loading_timeout'},
        exception:{values:[{type:'StuckState_loading_timeout',value:'frontend_stuck_state'}]}};
      var body=JSON.stringify({event_id:id,sent_at:new Date().toISOString(),dsn:dsn})+'\\n'+JSON.stringify({type:'event',content_type:'application/json'})+'\\n'+JSON.stringify(payload);
      fetch('https://'+m[2]+'/api/'+m[3]+'/envelope/',{method:'POST',headers:{'Content-Type':'application/x-sentry-envelope','X-Sentry-Auth':'Sentry sentry_version=7, sentry_key='+m[1]},body:body,keepalive:true}).catch(function(){});
    }catch(e){}
  }
  function appMounted(){try{return !!window.__mohasabakMounted;}catch(e){return false;}}
  function heuristicMounted(){
    try{
      var root=document.getElementById('root');if(!root)return false;
      var kids=root.children;
      for(var i=0;i<kids.length;i++){
        if(kids[i].id==='mohasabak-loading')continue;
        var t=(kids[i].innerText||kids[i].textContent||'').trim();
        if(t.length>20||kids[i].querySelector('button,input,[role="button"]'))return true;
      }
    }catch(e){}
    return false;
  }
  function clearLoading(){
    try{var el=document.getElementById('mohasabak-loading');if(el)el.remove();}catch(e){}
  }
  // v120: Safari may parse the large bundle slower than the 12s watchdog.
  // If the fallback fired first and the app mounts afterwards, remove the
  // fallback immediately; never stack it under a details sheet or live UI.
  var heuristicAt=0;
  var mountWatch=setInterval(function(){
    if(appMounted()){clearLoading();clearInterval(mountWatch);return;}
    if(heuristicMounted()){
      if(!heuristicAt)heuristicAt=Date.now();
      clearLoading();
      if(Date.now()-heuristicAt>15000&&!document.getElementById('mohasabak-loading'))showFallback('partial_mount_stuck');
    }
  },250);
  try{
    var rootEl=document.getElementById('root');
    if(rootEl&&window.MutationObserver){
      var mo=new MutationObserver(function(){if(appMounted()){clearLoading();clearInterval(mountWatch);mo.disconnect();}else if(heuristicMounted()){if(!heuristicAt)heuristicAt=Date.now();clearLoading();}});
      mo.observe(rootEl,{childList:true,subtree:true});
    }
  }catch(e){}
  function showFallback(reason){
    var rootNow=document.getElementById('root');
    var rootBlank=!rootNow||!(rootNow.innerText||rootNow.textContent||'').trim();
    if(reason==='blank_after_mount'&&!rootBlank)return;
    if(appMounted()&&reason!=='blank_after_mount'){clearLoading();return;}
    if(!appMounted()&&heuristicMounted()&&reason!=='blank_after_mount'&&reason!=='partial_mount_stuck'){clearLoading();return;}
    var el=document.getElementById('mohasabak-loading');
    if(!el){var root=document.getElementById('root');if(!root)return;el=document.createElement('div');el.id='mohasabak-loading';root.appendChild(el);}
    if(el.getAttribute('data-fallback'))return;
    el.setAttribute('data-fallback','1');
    el.style.cssText='position:fixed;top:0;left:0;right:0;bottom:0;inset:0;z-index:2147483647;background:#fff;overflow-y:auto;-webkit-overflow-scrolling:touch';
    reportTimeout();
    el.innerHTML='';
    var box=document.createElement('div');
    box.setAttribute('dir','rtl');
    box.style.cssText='font-family:Tahoma,Arial,sans-serif;text-align:center;padding:32px 16px;color:#111827;max-width:420px;margin:0 auto';
    var h=document.createElement('div');h.textContent='محاسبك — التحميل طول عن المعتاد';h.style.cssText='font-size:20px;font-weight:900;color:#4c1d95;margin-bottom:10px';
    var p=document.createElement('div');p.textContent='الشبكة بطيئة أو نسخة قديمة محفوظة على الجهاز واقفة في الطريق. جرّب إعادة المحاولة، ولو استمرت امسح بيانات الجهاز المحلية وابدأ من جديد.';
    p.style.cssText='font-size:15px;line-height:1.8;margin-bottom:18px';
    function btn(label,bg,fn){var b=document.createElement('button');b.type='button';b.textContent=label;
      b.style.cssText='display:block;width:100%;min-height:52px;margin:10px 0;border-radius:10px;border:1px solid #4c1d95;background:'+bg+';color:'+(bg==='#4c1d95'?'#fff':'#4c1d95')+';font-size:17px;font-weight:800;font-family:inherit;cursor:pointer';
      b.onclick=fn;return b;}
    box.appendChild(h);box.appendChild(p);
    box.appendChild(btn('إعادة المحاولة','#4c1d95',function(){
      try{var u=new URL(location.href);u.searchParams.set('v',VERSION.slice(1));location.replace(u.toString());}
      catch(e){location.reload();}
    }));
    box.appendChild(btn('مسح بيانات الجهاز المحلية وإعادة المحاولة','#fff',function(){
      if(!window.confirm('هيتمسح تسجيل الدخول والبيانات المحلية على الجهاز ده بس، وتبدأ من جديد. أكمل؟'))return;
      try{Object.keys(localStorage).forEach(function(k){if(/mohasab|sb-|supabase|expo|async/i.test(k))localStorage.removeItem(k);});}catch(e){}
      try{sessionStorage.clear();}catch(e){}
      try{if(window.indexedDB&&indexedDB.databases)indexedDB.databases().then(function(dbs){dbs.forEach(function(db){if(db.name&&/mohasab|expo|async/i.test(db.name))indexedDB.deleteDatabase(db.name);});});}catch(e){}
      try{if(window.caches)caches.keys().then(function(ks){ks.forEach(function(k){caches.delete(k);});});}catch(e){}
      try{var u=new URL(location.href);u.hash='';u.searchParams.set('v',VERSION.slice(1));location.replace(u.toString());}
      catch(e){location.reload();}
    }));
    box.appendChild(btn('خروج آمن','#fff',function(){
      if(history.length>1){history.back();}
      else{try{window.close();}catch(e){} el.textContent='اقفل الصفحة دي وافتح اللينك من جديد.';}
    }));
    el.appendChild(box);
  }
  window.__mohasabakShowLoadingFallback=showFallback;
  window.addEventListener('error',function(e){
    // Only genuine script errors before mount; resource 404s (img/audio)
    // have an element target and must not trigger the fallback.
    if(e&&e.target&&e.target!==window)return;
    setTimeout(function(){if(document.getElementById('mohasabak-loading'))showFallback('js_error');},800);
  },true);
  setTimeout(function(){if(document.getElementById('mohasabak-loading'))showFallback('timeout');},12000);
  var blankSince=0;
  setInterval(function(){
    var root=document.getElementById('root');
    var blank=root&&!document.getElementById('mohasabak-loading')&&!(root.innerText||root.textContent||'').trim()&&!document.querySelector('button,input,[role="button"]');
    if(!blank){blankSince=0;return;}
    if(!blankSince)blankSince=Date.now();
    if(Date.now()-blankSince>=20000)showFallback('blank_after_mount');
  },5000);
})();
</script>`;

const shellHead = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net 'wasm-unsafe-eval'; style-src 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: blob:; font-src data: https://fonts.gstatic.com; connect-src 'self' https://*.supabase.co https://cdn.jsdelivr.net https://tessdata.projectnaptha.com https://o4512601634897920.ingest.de.sentry.io; worker-src blob: https://cdn.jsdelivr.net; frame-src 'self' https://www.youtube.com; media-src 'self' data: blob:; object-src 'none'; base-uri 'self'; form-action 'self'"><title>محاسبك</title><style>html,body,#root{height:100vh;height:100dvh;margin:0} #root{display:flex;flex-direction:column}#mohasabak-loading{font-family:Tahoma,Arial,sans-serif;text-align:center;padding:48px 16px;color:#4c1d95;font-size:18px;font-weight:700}</style></head><body><div id="root"><div id="mohasabak-loading">محاسبك — بنجهّز البرنامج…</div></div><noscript><div style="font-family:Tahoma,Arial,sans-serif;text-align:center;padding:48px 16px">محاسبك يحتاج تفعيل JavaScript في المتصفح عشان يشتغل.</div></noscript>`;

// Concatenation only — NEVER String.replace with the bundle as replacement.
const html = shellHead + watchdog + '<script>' + bundle + '</' + 'script></body></html>\n';

// Byte-identity assertion: embedded bundle must equal source bundle exactly.
const startMarker = '<script>var __BUNDLE_START_TIME__';
const idx = html.indexOf(startMarker);
if (idx < 0) { console.error('FAIL bundle start marker missing'); process.exit(1); }
const embedded = html.slice(idx + '<script>'.length, html.length - ('</' + 'script></body></html>\n').length);
if (embedded !== bundle) {
  console.error('FAIL embedded bundle differs from source', embedded.length, bundle.length);
  process.exit(1);
}
if (!html.includes('mohasabak@' + VERSION)) { console.error('FAIL version marker missing'); process.exit(1); }
if (!html.includes('loading_timeout')) { console.error('FAIL loading_timeout missing'); process.exit(1); }
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, html);
const sha = crypto.createHash('sha256').update(html).digest('hex');
console.log('OK', outFile, html.length, 'bytes sha256=' + sha, 'bundle=' + bundleName);

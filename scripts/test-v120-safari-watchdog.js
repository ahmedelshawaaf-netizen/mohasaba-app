// v120 static regression: Safari watchdog must never stack over live UI.
const fs=require('fs'),path=require('path');
const repo=path.join(__dirname,'..');
const app=fs.readFileSync(path.join(repo,'App.js'),'utf8');
const builder=fs.readFileSync(path.join(repo,'scripts/build-singlefile.mjs'),'utf8');
const html=fs.readFileSync(path.join(repo,'ci-out/index.html'),'utf8');
let p=0,f=0;const t=(n,c)=>{c?p++:f++;console.log(c?'PASS':'FAIL',n)};
t('version v120',app.includes("APP_VERSION = 'v120'"));
t('app signals mount + removes loading node',app.includes('__mohasabakMounted = true')&&app.includes("getElementById('mohasabak-loading')"));
t('watchdog detects mounted app',builder.includes('function appMounted()')&&builder.includes('window.__mohasabakMounted'));
t('fallback guarded, blank/partial bypass',builder.includes("reason!=='blank_after_mount'")&&builder.includes('partial_mount_stuck'));
t('mount watch + MutationObserver clear fallback',builder.includes('mountWatch=setInterval')&&builder.includes('MutationObserver'));
t('fallback is fixed overlay not in-flow stack',builder.includes('position:fixed;top:0;left:0;right:0;bottom:0;inset:0;z-index:2147483647'));
t('blank rescue survives mounted flag',!builder.includes('!appMounted()&&!document.getElementById')&&builder.includes('heuristicMounted'));
t('built html carries v120 watchdog',html.includes('mohasabak@v120')&&html.includes('appMounted')&&html.includes('__mohasabakMounted'));
console.log(p+'/'+(p+f));process.exit(f?1:0);

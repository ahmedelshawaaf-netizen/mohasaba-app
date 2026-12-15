const fs=require('fs');const s=fs.readFileSync(__dirname+'/../App.js','utf8');
let pass=0,fail=0;const t=(n,c)=>{if(c)pass++;else{fail++;console.log('FAIL',n);}};
t('version v100',s.includes("APP_VERSION = 'v105'"));
t('manager exit home',s.includes("setBlockedRetestCard(null); setTab('home');"));
t('home label non-entrant',s.includes("testEntrant ? 'رجوع →' : 'رجوع للرئيسية'"));
t('inline blocked card',s.includes('فيه اختبار باسمك بالفعل — إعادة التقييم محظورة'));
t('approve now button',s.includes('اعتماد إعادة التقييم الآن')&&s.includes('allowCandidateRetest(rec, blockedRetestCard.id)'));
t('card home button',s.includes("onPress={() => { setBlockedRetestCard(null); setTab('home'); }}"));
t('card manager only',s.includes('blockedRetestCard && isManager && !candidateCvMode'));
t('entrant alert protection kept',s.includes('إعادة التقييم تحتاج اعتماداً أولاً')&&s.includes('مسؤول التوظيف لازم يعتمد'));
t('no loop to measure on exit',!s.includes("if (serverRole === 'candidate' || serverRole === 'employee') { setPreTestExited(true); return; }\n    setTab('measure');"));
t('card scrolls into view',s.includes('name: blockedExit.candidateName || nm }); jumpTo(0);'));
// Button audit: no empty/dead onPress handlers anywhere
const dead=(s.match(/onPress=\{\(\) => \{\}\}|onPress=\{\(\)=>\{\}\}|onPress=\{null\}|onPress=\{undefined\}/g)||[]).length;
t('no dead onPress handlers ('+dead+')',dead===0);
const touch=(s.match(/<TouchableOpacity/g)||[]).length;
const presses=(s.match(/onPress=/g)||[]).length;
t('touchables have handlers '+presses+'/'+touch,presses>=touch-2);
console.log('v100 navigation: '+pass+'/'+(pass+fail));process.exit(fail?1:0);

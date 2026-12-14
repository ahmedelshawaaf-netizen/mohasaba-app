// v95 release gate: Ahmed's phone path (cost accountant + doc task on,
// required fields incomplete, not manager) must never hit a generic stop.
const fs = require('fs');
const s = fs.readFileSync(__dirname + '/../App.js', 'utf8');
let pass = 0, fail = 0;
const t = (name, cond) => { cond ? pass++ : (fail++, console.log('FAIL', name)); };
t('no generic procedural stop anywhere', !s.includes('توقف إجرائي'));
t('no vague incomplete-data sentence', !s.includes('لعدم اكتمال البيانات المطلوبة'));
t('missing fields named in alert', s.includes("'لسه ناقص قبل البدء: ' + missingStart.join"));
t('country named', s.includes("'دولة الخبرة (هو اشتغل فين؟)'"));
t('role named', s.includes("'الوظيفة (وظيفته إيه؟)'"));
t('years named', s.includes("'سنوات الخبرة (خبرته كام سنة؟)'"));
t('inline readiness checklist', s.includes('قبل البدء لسه ناقص'));
t('ready state shown when complete', s.includes('جاهز للبدء — كل المطلوب مكتمل'));
t('required markers', ['هو اشتغل فين؟ *','وظيفته إيه؟ *','خبرته كام سنة؟ *'].every(x=>s.includes(x)));
t('CV domain gate specific', s.includes('السيرة لم تُعتمد محاسبية بعد'));
t('claims gate specific', s.includes('تحليل السيرة لم يكتمل بعد'));
t('blocked exit specific', s.includes('إعادة التقييم تحتاج اعتماداً أولاً'));
t('version v95', s.includes("APP_VERSION = 'v95'"));
t('checklist above start button', s.indexOf('قبل البدء لسه ناقص') < s.indexOf("onPress={startExp}"));
t('test entrant defined', s.includes('const testEntrant = !!'));
t('bottom nav hidden for test entrant', s.includes('!testLocked && !testEntrant'));
t('tab guard forces test screens', s.includes("testEntrant && !['expVerify', 'ready', 'aiCandidate'"));
t('no manager word on doc task card', !s.includes('مهمة المستندات العملية (للمدير)'));
t('candidate start forces candidate mode', s.includes('startExp(true)'));
console.log(`v95 start gate: ${pass}/${pass+fail}`);
process.exit(fail ? 1 : 0);

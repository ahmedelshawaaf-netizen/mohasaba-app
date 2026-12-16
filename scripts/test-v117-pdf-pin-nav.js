const fs = require('fs');
const s = fs.readFileSync(__dirname + '/../App.js', 'utf8');
let pass = 0, fail = 0;
const t = (n, c) => { c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n); };

t('version v117', s.includes("APP_VERSION = 'v117'"));
// 1) PDF button prominent + clear label in manager reports
t('PDF label clear', (s.match(/تنزيل تقرير PDF/g) || []).length >= 5);
t('employeeDetail PDF button top', /تقرير كفاءة:[\s\S]{0,400}تنزيل تقرير PDF[\s\S]{0,200}EmployeeReportView/.test(s));
t('ready result PDF button top', /جاهزية[\s\S]{0,400}تنزيل تقرير PDF[\s\S]{0,200}EmployeeReportView/.test(s));
t('candidateDetail PDF button after decision card', /DecisionCard[\s\S]{0,500}تنزيل تقرير PDF/.test(s));
t('employee PDF goes through readyReport authority', s.includes('onPress={() => readyReport(row.h)}'));
t('candidate PDF goes through manager PIN', s.includes('requireManagerPin(() => expReport(h))'));
t('shareReportPdf exists with download fallback', s.includes('async function shareReportPdf') && s.includes('a.download'));
// 2) PIN pad: no دخول button, auto-enter on complete correct code
t('no دخول button on pin pad', !s.includes("pinEntryValue.length >= 4 && pinEntryValue.length < 6"));
t('pin verify passed to pad', s.includes('verify: (pin) => pinMatches(saved, pin)'));
t('auto-enter on correct 4-6 code', s.includes('next.length >= 4 && pinEntry.verify && pinEntry.verify(next)'));
t('wrong 6-digit still submits for attempt counting', s.includes('|| next.length === 6'));
t('pin pad greeting + dots + forgot/switch kept', s.includes('ادخل رمزك السري') && s.includes('نسيت الرمز السري؟') && s.includes('تبديل الحساب'));
// 3) Gemini five
t('gemini1 green border right hero', /HeroFact[\s\S]{0,200}borderRightWidth: 4/.test(s));
t('gemini2 moon/sun icon, no ليلي text button', s.includes("dark ? '☀' : '☾'") && !s.includes("{dark ? 'نهاري' : 'ليلي'}"));
t('gemini3 search in header, no FAB rendered', s.includes('onSearch={() => setSearchOpen(true)}') && !s.includes('styles.searchFab}'));
t('gemini4 navy header full width', s.includes("marginLeft: -16, marginRight: -16"));
t('gemini5 nav follows workspace (isManager only)', s.includes('{(isManager') && !s.includes("appRole === 'manager' || (user && user.developer))\n          ? [['home'"));
t('gemini5 independent tabs exact', s.includes("[['edu', 'التعلّم'], ['measure', 'الاختبارات'], ['calc', 'الأدوات'], ['account', 'حسابي']]"));
t('manager tabs kept for manager workspace', s.includes("[['home', 'الرئيسية'], ['measure', 'التقييم'], ['people', 'لوحة المدير'], ['edu', 'التعلّم'], ['account', 'حسابي']]"));
t('pin length metadata stored', s.includes("setItem('mohasabaPinLength'"));
t('wrong short code submits at expected length', s.includes('next.length === pinEntry.expectedLength'));
t('unknown-length backspace wrong counts attempt', s.includes('pinEntry.onFailedAttempt'));
t('header on main tabs incl edu', s.includes("['home', 'edu', 'measure', 'calc', 'account', 'people']"));
t('legacy wrong entry auto-submits after pause', s.includes('left untouched for 2s submits and counts'));
console.log(pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);

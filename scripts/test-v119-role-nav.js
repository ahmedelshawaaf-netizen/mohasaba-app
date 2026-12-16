// v119: Gemini last tip organized into approved design system — role-exclusive bottom nav.
const fs=require('fs'); const s=fs.readFileSync(__dirname+'/../App.js','utf8');
let p=0,f=0; const t=(n,c)=>{c?p++:f++;console.log(c?'PASS':'FAIL',n)};
t('version v119', s.includes("APP_VERSION = 'v119'"));
t('manager tabs reference 4', s.includes("[['people', 'القرارات'], ['employees', 'الفريق'], ['candidates', 'التوظيف'], ['company', 'الشركة']]"));
t('independent tabs 4', s.includes("[['edu', 'التعلّم'], ['measure', 'الاختبارات'], ['calc', 'الأدوات'], ['account', 'حسابي']]"));
t('no manager 5-tab old nav', !s.includes("[['home', 'الرئيسية'], ['measure', 'التقييم'], ['people', 'لوحة المدير']"));
t('manager press via openManagerArea', s.includes('if (isManager) openManagerArea(k); else setTab(k);'));
t('icons employees/candidates/company', ['employees','candidates','company'].every(k=>s.includes("name === '"+k+"'")));
t('design tokens soft-teal/slate/teal', s.includes("'#EBF7F5'")&&s.includes("'#64748B'")&&s.includes("'#0D6E66'")&&s.includes("'#E2E8F0'"));
t('nav item 56/gap3', s.includes('minHeight: 56')&&s.includes('gap: 3'));
const nav=s.slice(s.indexOf('styles.bottomNav')); t('dict owned by tools not edu', nav.includes("(k === 'calc' && ['calc', 'dict']") && !nav.includes("'cma', 'dict'"));
t('measure entry preserved in decisions', s.includes("title={'بدء قياس جديد'}"));
t('account/settings preserved in company', s.includes("title={'حسابي'}")&&s.includes("title={'الإعدادات'}"));
t('candidate/employee entrant nav hidden guard intact', s.includes('!testEntrant && !preTestExited && !candidateCvMode && !jobEntrant && (<View style={styles.bottomNav}>'));
t('no dead evaluation-tab guidance', !s.includes('تبويب «التقييم»'));
t('logo returns home', s.includes("accessibilityLabel='الرئيسية'")&&s.includes("onHome={() => setTab('home')}"));
t('active aliases cover legal/companyAdmin/welcome', s.includes("'legal', 'dataPrivacy', 'welcome'"));
console.log(p+'/'+(p+f)); process.exit(f?1:0);

// Manager panel gate: results + pending decisions only, no test start.
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'..','App.js'),'utf8');
let fail=0; const check=(n,ok)=>{console.log((ok?'PASS ':'FAIL ')+n); if(!ok)fail++;};
const people=src.slice(src.indexOf("tab === 'people'"),src.indexOf("tab === 'candidates'"));
const candidates=src.slice(src.indexOf("tab === 'candidates'"),src.indexOf("tab === 'employees'"));
const employees=src.slice(src.indexOf("tab === 'employees'"),src.indexOf("tab === 'employeeDetail'"));
check('manager panel title results/decisions only',people.includes('لوحة المدير — نتائج وقرارات فقط'));
check('pending candidate+employee decisions listed',people.includes('قرارات مرشحين معلقة')&&people.includes('قرارات موظفين معلقة'));
check('no company/calibration cards in manager panel',!people.includes('الشركة والاشتراك ودعوات الانضمام')&&!people.includes("title={'سجل المعايرة'}"));
check('candidates section has no new-candidate/test start',!candidates.includes('＋ مرشح جديد')&&!candidates.includes('startCandidateRetest(h)')&&!candidates.includes("requireCompany('aiCandidate')"));
check('employees section has no ready/team-invite start',!employees.includes("setTab('ready')")&&!employees.includes('دعوات الفريق والخريطة الحرارية')&&employees.includes('setTeamResultsOnly(true)'));
check('team results-only hides invites/add/start',src.includes('teamResultsOnly')&&src.includes('نتائج الفريق والقسم المناسب — قرارات فقط')&&src.includes('{!teamResultsOnly && (<View>'));
check('bottom nav renamed manager panel',src.includes("['people', 'لوحة المدير']"));
check('calibration moved to settings',src.includes("title={'سجل المعايرة'} sub={'للمدير فقط"));
process.exit(fail?1:0);

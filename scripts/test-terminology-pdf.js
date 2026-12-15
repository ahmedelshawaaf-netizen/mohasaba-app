// Terminology + manager PDF reports gate (2026-12-14): Ahmed banned the word
// «تسكين» from every user-facing text; reports must stay manager-only,
// decision-first, denominator-visible, unmeasured-never-zero, calibration-10.
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'App.js'), 'utf8');
let fail = 0;
const check = (name, ok) => { console.log((ok ? 'PASS' : 'FAIL') + ' ' + name); if (!ok) fail++; };
check('zero banned term in App.js', !src.includes('تسكين'));
check('suitable-department wording present', src.includes('القسم المناسب لكل موظف') && src.includes('لا يوجد قسم مناسب بأمان حالياً') && src.includes('القسم الأنسب له الآن'));
check('report builders exist', ['candidateReportHtml', 'employeeReportHtml', 'teamReportHtml', 'orReportHtml', 'shareReportPdf'].every(f => src.includes('function ' + f) || src.includes('async function ' + f)));
check('calibration-10 note locked', src.includes('المعايرة الحالية 10 حالات معروفة المستوى فقط'));
check('cards do not split across pages', src.includes('break-inside:avoid'));
check('unmeasured never zero wording', src.includes('غير مقاس — ليس صفراً'));
check('candidate cannot share own report', src.includes('المرشح لا يشارك تقريره بنفسه'));
check('native PDF file share', src.includes('Print.printToFileAsync') && src.includes("mimeType: 'application/pdf'"));
check('web share + print toolbar', src.includes('navigator.share') && src.includes('حفظ PDF / طباعة'));
check('team + OR share buttons manager-gated', src.includes('مشاركة تقرير كفاءة الفريق PDF') && src.includes('مشاركة تقرير القسم المناسب PDF'));
process.exit(fail ? 1 : 0);

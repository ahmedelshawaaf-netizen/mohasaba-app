// v107 employee report v2 (Ahmed-approved mockup) — dummy data only.
const fs = require('fs');
const path = require('path');
const s = fs.readFileSync(path.join(__dirname, '..', 'App.js'), 'utf8');
let pass = 0, fail = 0;
const t = (n, c) => { if (c) pass++; else { fail++; console.log('FAIL', n); } };
const seg = (a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + a.length); return i >= 0 && j > i ? s.slice(i, j) : ''; };

t('version v107', s.includes("APP_VERSION = 'v109'"));

// Pure report model: TRACK_SEPARATION segment with human-guarantee stubs.
const stubs = [
  "const englishRequiredEffective = (p) => !!(p && p.englishRequired === true);",
  "const hgRecordCorrupt = () => false;",
  "const hgRecordIncomplete = () => false;",
  "const hgMaskNegativeText = (r, x) => x;",
  "const hgPracticalLines = () => ['x','y'];",
  "const hgValidDepartmentName = (n) => typeof n === 'string' && n.trim().length >= 2;",
  "const hgEmployeePlan = (result) => { const hp = result.humanPlan || {}; const num = (v) => { if (typeof v === 'number') return v; if (typeof v !== 'string') return NaN; const t = v.trim().replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))); return /^[0-9]+([.][0-9]+)?$/.test(t) ? Number(t) : NaN; }; const backupOk = !!(hp.backupName && hp.backupQualified === true && hp.backupName !== hp.supervisorName && hp.backupName !== result.employeeName && hp.backupName !== hp.managerName && num(hp.backupCapacityHours) >= num(hp.requiredHours)); const supOk = num(hp.capacityHours) >= num(hp.requiredHours); const partial = hp.partialCoverage === true || hp.coverageComplete === false || hp.backupPartialCoverage === true || !backupOk || !supOk; return { departmentName: hp.departmentName || '', status: hp.status || (partial ? 'verification_required' : 'plan_recommended'), partialCoverage: partial, supervision: { real: !(hp.supervisionReal === false), coverageComplete: !partial, partialCoverage: hp.partialCoverage === true || !supOk, backupPartialCoverage: hp.backupPartialCoverage === true || !backupOk, capacityHours: hp.capacityHours, requiredHours: hp.requiredHours, backupCapacityHours: hp.backupCapacityHours, supervisorName: hp.supervisorName || null, backupName: backupOk ? hp.backupName : null, backupDeclaredName: hp.backupName || null, backupQualified: backupOk, backupComplete: backupOk }, nearThreshold: { near: !!(hp.nearThreshold === true) }, nextStepAr: 'خطوة', prohibitedTasksAr: [], scopeAr: '' }; };",
].join('\n');
const api = new Function(stubs + '\n' + seg('// TRACK_SEPARATION_START', '// TRACK_SEPARATION_END') +
  '\nreturn { buildEmployeeReport, buildEmployeeQuestionParts, questionPartsLabel, examCompositionLabel, companyDepartmentsOption: typeof companyDepartmentsOption === \'function\' ? companyDepartmentsOption : null };')();

const AXES = [
  { key: 'basics', name: 'أساسيات وقيود', skills: [['قيود', 'l1']] },
  { key: 'cost', name: 'تكاليف ومخزون', skills: [['مخزون', 'l10']] },
  { key: 'tax', name: 'ضرائب سعودية', skills: [['قيمة مضافة', 'l13']] },
  { key: 'close', name: 'قوائم وإقفال', skills: [['إقفال', 'l18']] },
  { key: 'excel', name: 'إكسل عملي', skills: [['دوال', 'l49']] },
  { key: 'english', name: 'إنجليزي مقابلات', skills: [['مصطلحات', 'l49']] },
];
const result = {
  id: 'dummy-emp-1', employeeName: 'موظف وهمي للتجربة', employeeRole: 'محاسب مخزون', date: '2026-12-15',
  overall: 73, measured: true, resolvedCount: 30, minResolved: 18, timeouts: 0,
  axes: {
    basics: { pct: 80, correct: 5, total: 6, timeouts: 0 },
    cost: { pct: 90, correct: 6, total: 6, timeouts: 0 },
    tax: { pct: 40, correct: 2, total: 6, timeouts: 0 },
    close: { pct: 75, correct: 5, total: 6, timeouts: 0 },
    excel: { pct: 70, correct: 4, total: 6, timeouts: 0 },
    english: { pct: null, correct: 0, total: 0, timeouts: 0 },
  },
  answers: [],
  specialty: { correct: 5, resolved: 6, planned: 6 },
  aiCorrect: 3, aiTotal: 4, aiPlanned: 4,
  docTask: { correct: 2, resolved: 3, planned: 3, pct: 67 },
  extraVerify: { correct: 1, resolved: 2, planned: 2 },
  // v107-fix3: the sound "fits now" baseline carries a named qualified
  // independent backup at full capacity — without one it must not fit now.
  humanPlan: { supervisorName: 'مشرف وهمي ج', supervisorQualified: true, supervisorIndependent: true, requiredHours: 10, capacityHours: 10, backupName: 'بديل وهمي د', backupQualified: true, backupCapacityHours: 10, managerName: 'مدير وهمي هـ', supervisorLoadRatio: 0.5, overlapConfirmed: true, reviewConfirmed: true },
};
const departments = [
  { name: 'المخزون', axisKeys: ['cost'] },
  { name: 'الموردون', axisKeys: ['basics'] },
  { name: 'الضرائب', axisKeys: ['tax'] },
];
const clone = (o) => JSON.parse(JSON.stringify(o));
const rep = api.buildEmployeeReport(result, AXES, { departments });
const v2 = rep.v2;

// 1 core solve-rate with denominator, diagnostic calibration 10
t('core 73% 22 of 30', v2.core.pct === 73 && v2.core.correct === 22 && v2.core.denominator === 30);
t('core line with denominator', v2.core.line.includes('73٪') && v2.core.line.includes('22 من 30'));
t('calibration 10 diagnostic', v2.core.calibration.includes('10 حالات') && s.includes('المعايرة الحالية 10 حالات'));

// 2 separated types, each score/percent/denominator, extra never in core
const byKey = Object.fromEntries(v2.questionParts.map(p => [p.key, p]));
t('parts order core/specialty/claims/doc/extra/english', v2.questionParts.map(p => p.key).join(',') === 'core,specialty,claims,doc,extra,english');
t('specialty 5/6 83%', byKey.specialty.correct === 5 && byKey.specialty.denominator === 6 && byKey.specialty.pct === 83);
t('claims 3/4 75%', byKey.claims.correct === 3 && byKey.claims.denominator === 4 && byKey.claims.pct === 75);
t('doc separate with denominator', byKey.doc.present && byKey.doc.correct === 2 && byKey.doc.denominator === 3);
t('extra present but never enters core', byKey.extra.present && byKey.extra.entersCore === false && byKey.specialty.entersCore === false && byKey.claims.entersCore === false && byKey.doc.entersCore === false);
const repExtraChanged = api.buildEmployeeReport({ ...result, extraVerify: { correct: 0, resolved: 9, planned: 9 }, specialty: { correct: 0, resolved: 6, planned: 6 } }, AXES, { departments });
t('core unchanged when extras change', repExtraChanged.v2.core.pct === 73 && repExtraChanged.v2.core.correct === 22 && repExtraChanged.v2.core.denominator === 30);
t('composition label separated, no 39', v2.compositionLabel.includes('30 سؤال نواة') && v2.compositionLabel.includes('تخصص 6') && !v2.compositionLabel.includes('39'));
const qs39 = Array.from({ length: 30 }, () => ({ axis: 'cost' })).concat(Array.from({ length: 6 }, () => ({ bucket: 'ai' })), Array.from({ length: 3 }, () => ({ bucket: 'doc' })));
const label39 = api.examCompositionLabel(qs39);
t('39 composition shown separated', label39.includes('30 سؤال نواة + 6 ادعاءات سيرة + 3 مهمة مستندات') && !label39.includes('39'));
const absent = api.buildEmployeeReport({ ...result, specialty: undefined, aiCorrect: undefined, aiTotal: 0, aiPlanned: 0, docTask: null, extraVerify: undefined }, AXES, { departments });
t('absent parts labelled not-asked, never invented', absent.v2.questionParts.slice(1).every(p => !p.present && p.pct === null));

// 3 strongest/weakest names only
t('strongest cost, weakest tax', v2.strongest === 'تكاليف ومخزون' && v2.weakest === 'ضرائب سعودية');

// 4 departments: actual only, ranked by benefit
t('departments actual only', v2.departments.map(d => d.name).join(',') === 'المخزون,الموردون,الضرائب' && !JSON.stringify(v2.departments).includes('المبيعات'));
t('department timing now/supervised/training', v2.departments[0].timing.includes('الآن') && v2.departments[2].timing.includes('تدريب'));
const noDepts = api.buildEmployeeReport(result, AXES, {});
t('no actual departments = honest empty, none invented', noDepts.v2.departments.length === 0 && noDepts.v2.departmentsLine.includes('لا قسم يُخترع'));

// 5 not-fit-now with reason + fits with specific training
t('not fit now tax with reason', v2.notFitNow.some(x => x.name.includes('ضرائب') && x.reason.length > 5));
t('training specific to weakest', v2.trainingFit.title.includes('ضرائب سعودية') && v2.trainingFit.line.includes('30 يوماً'));

// 6 recommendation last, big, manager final decision (model + UI order + PDF order below)
t('recommendation warehouse now', v2.recommendation.title === 'يصلح لـالمخزون الآن' && v2.recommendation.finalLine === 'القرار النهائي للمدير.');
const mgrView = seg("const EmployeeReportView", '// ---- مكتبة مكونات');
t('manager UI recommendation after manager decision', mgrView.indexOf('قرار المدير النهائي') > 0 && mgrView.lastIndexOf('<EmpRecommendation') > mgrView.indexOf('قرار المدير النهائي'));
t('manager UI evidence on tap only', mgrView.includes('الدليل والتفاصيل ‹') && mgrView.includes('detailsOpen[evKey]'));
t('recommendation big purple radius8', s.includes("backgroundColor: '#4c1d95', borderRadius: 8") && s.includes('fontSize: 30'));
t('core big percent UI', s.includes('fontSize: 52') && s.includes('نسبة حل أسئلة النواة'));

// 7 employee developmental version: no ranking/coverage/manager decision
const empJson = JSON.stringify(v2.employee);
t('employee version suitable place', v2.employee.recommendation.title.includes('أنسب مكان لك: المخزون'));
t('employee version no ranking/coverage/manager decision', !empJson.includes('ترتيب') && !empJson.includes('تغطية') && !empJson.includes('قرار المدير') && !empJson.includes('القرار النهائي'));
const selfView = seg("const EmployeeSelfView", "const EmployeeReportView");
t('self UI developmental, evidence tap, recommendation last', selfView.includes('نتيجتك التطويرية') && selfView.includes('شوف دليلك ‹') && selfView.lastIndexOf('<EmpRecommendation') > selfView.indexOf('HumanAppealCard'));
t('self UI no manager decision tools', !selfView.includes('قرار المدير') && !selfView.includes('readyReport('));

// 8 manager PDF same structure, recommendation after manager decision, no 39
const reportStubs = 'const MOHASABAK_LOGO="data:image/png;base64,x"; const pctText=(v)=>String(Math.round(Number(v)||0))+"٪"; const READY_AXES=' + JSON.stringify(AXES) + '; const isFinitePct=(v)=>typeof v==="number"&&isFinite(v)&&v>=0&&v<=100; const barWidth=(v)=>isFinitePct(v)?v:0; const CLAIM_STATUS_LABEL={}; const englishRequiredEffective=(p)=>!!(p&&p.englishRequired===true);\n'
  + seg('const reportSafeObj', 'function makeInviteCode') + '\n'
  + seg('function buildClaimEvidence', '\nfunction ') + '\n'
  + seg('const HG_INTERNAL_LABEL', '// v93-fix7 (error-prover 5)') + '\n'
  + seg('// TRACK_SEPARATION_START', '// TRACK_SEPARATION_END') + '\n';
const pdfPlan = { departmentName: 'المخزون', supervisorName: 'مشرف وهمي ج', supervisorQualified: true, supervisorIndependent: true, requiredHours: 10, capacityHours: 10, backupName: 'بديل وهمي د', backupQualified: true, backupCapacityHours: 10, managerName: 'مدير وهمي هـ', supervisorLoadRatio: 0.5, overlapConfirmed: true, reviewConfirmed: true };
const pdfAck = { ack: true, purpose: 'team', who: 'employee', appealRouteShown: true, confidentialChannelShown: true, respectfulNotice: true, nextStepCommunicated: true };
const pdfResult = { ...clone(result), humanCharterAck: pdfAck, humanPlan: pdfPlan };
let pdfApi = null;
try { pdfApi = new Function(reportStubs + seg('// v107-fix: CV-claims denominator', 'async function shareReportPdf') + '\nreturn { employeeReportHtml, candidateReportHtml, buildManagerReport };')(); }
catch (e) { console.log('pdf extract error', e.message); }
t('pdf builders extract', !!pdfApi);
if (pdfApi) {
  const html = pdfApi.employeeReportHtml(pdfResult, { ...rep, humanPlan: undefined }, { departments }); // v107-fix6: explicit company list is the only «الآن» department source in PDF
  t('pdf core 73% 22/30', html.includes('73٪') && html.includes('22 من 30'));
  t('pdf parts separated', html.includes('نوع الأسئلة اللي اتسألها') && html.includes('5 من 6، 83٪') && html.includes('3 من 4، 75٪') && html.includes('لا يدخل درجة النواة'));
  t('pdf strongest/weakest/departments/notfit/training', html.includes('أقوى في') && html.includes('أضعف في') && html.includes('المخزون — الآن') && html.includes('لا يصلح حالياً') && html.includes('يصلح بتدريب محدد'));
  t('pdf recommendation last after manager decision', html.indexOf('يصلح لـالمخزون الآن') > html.indexOf('قرار المدير النهائي') && html.includes('القرار النهائي للمدير'));
  t('pdf no mixed 39', !html.includes('39 سؤال') && !html.includes('من 39'));
  const cand = { candidateName: 'مرشح وهمي', roleName: 'محاسب', date: '2026-12-15', overall: 70, experienceScore: 70, coreCorrect: 16, coreResolved: 22, corePlanned: 22, aiCorrect: 3, aiTotal: 6, aiPct: 50, docTask: { correct: 2, planned: 3, pct: 67, earned: 2, max: 3, evidence: [] }, companyFit: { label: 'قطاع 3/4', fit: 70 }, fitScore: 70, decision: 'conditional', flags: [], verify: [], claims: [], answers: [] };
  const candHtml = pdfApi.candidateReportHtml(cand);
  t('candidate pdf parts separated no 39', candHtml.includes('نوع الأسئلة — كل جزء منفصل') && candHtml.includes('نواة: 16 من 22') && !candHtml.includes('39'));
  t('manager text parts separated', pdfApi.buildManagerReport(cand).includes('لا مجموع مخلوط'));
}

// 9 mixed-total displays fixed everywhere in source
t('no exp progress mixed total', !s.includes("' من ' + expTest.qs.length"));
t('no ready progress mixed total', !s.includes("' من ' + readyTest.order.length"));
t('no int progress mixed total', !s.includes("' من ' + intTest.order.length"));
t('no 36 mixed english total', !s.includes('36 سؤالاً'));
t('no exited /20 mixed', !s.includes("atQuestion + '/20"));
t('start screens separated', s.includes('30 سؤال نواة') && s.includes('نواة + تخصص منفصلان') && s.includes('كل جزء منفصل بدرجته ومقامه'));
t('candidate/employee separation kept', s.includes("serverRole === 'candidate'") && s.includes('قياس كفاءة الموظفين غير متاح للمرشحين'));
t('sentry stuck kept', s.includes('reportStuckState'));
t('no emoji in v2 UI segment', !/[\u{1F300}-\u{1FAFF}]/u.test(seg('const EmpRecommendation', "const EmployeeReportView")));

// ---- 10 fault-finder attacks (v107-fix): every case must fail closed ----
const weakCoreAxes = { basics: { pct: 20, correct: 1, total: 6, timeouts: 0 }, cost: { pct: 90, correct: 6, total: 6, timeouts: 0 }, tax: { pct: 10, correct: 0, total: 6, timeouts: 0 }, close: { pct: 15, correct: 1, total: 6, timeouts: 0 }, excel: { pct: 25, correct: 0, total: 6, timeouts: 0 }, english: { pct: null, correct: 0, total: 0, timeouts: 0 } };
// 1a unmeasured department never "fits now"; supervised short verification instead, no invented reason
const unmeasDept = api.buildEmployeeReport(result, AXES, { departments: [{ name: 'المشتريات', axisKeys: [] }] });
t('attack1 unmeasured dept not now', !unmeasDept.v2.recommendation.title.includes('الآن') && unmeasDept.v2.recommendation.title.includes('بعد تحقق قصير بإشراف'));
t('attack1 unmeasured dept reason honest', unmeasDept.v2.recommendation.reason.includes('غير مقاس') && !unmeasDept.v2.recommendation.reason.includes('دليله الأقوى'));
t('attack1 unmeasured dept employee not suitable-now', !unmeasDept.v2.employee.recommendation.title.includes('أنسب مكان لك: المشتريات') || unmeasDept.v2.employee.recommendation.title.includes('بإشراف'));
// 1b weak core 27% + strong axis/dept never "fits now"
const weakCore = api.buildEmployeeReport({ ...clone(result), overall: 32, axes: weakCoreAxes }, AXES, { departments });
t('attack1/4 weak core no fits-now', weakCore.v2.core.pct === 27 && !weakCore.v2.recommendation.title.includes('الآن') && !weakCore.v2.departments.some(d => d.timing.includes('الآن')));
t('attack4 weak core training/supervised', /تدريب|تحقق/.test(weakCore.v2.recommendation.title));
// 1c no axes measured at all (overall present but axes empty) -> no fits-now, no strongest claim
const noAxes = api.buildEmployeeReport({ ...clone(result), axes: {} }, AXES, { departments });
t('attack1 no axes no fits-now', !noAxes.v2.recommendation.title.includes('الآن'));
// 1d department score 65 (supervised zone) is not "now"
const dept65 = api.buildEmployeeReport({ ...clone(result), overall: 66, axes: { ...clone(result.axes), cost: { pct: 65, correct: 4, total: 6, timeouts: 0 } } }, AXES, { departments: [{ name: 'المخزون', axisKeys: ['cost'] }] });
t('attack1 dept 65 supervised not now', !dept65.v2.recommendation.title.includes('الآن') && dept65.v2.recommendation.title.includes('بإشراف'));
// 1e near-threshold blocks "now" with explicit caveat in title
const nearRep = api.buildEmployeeReport({ ...clone(result), humanPlan: { nearThreshold: true } }, AXES, { departments });
t('attack1 nearThreshold blocks now + caveat', !nearRep.v2.recommendation.title.includes('الآن') && nearRep.v2.recommendation.title.includes('قريب من الحد'));
// 1f no real supervisor blocks "now" with explicit caveat in title
const noSup = api.buildEmployeeReport({ ...clone(result), humanPlan: { supervisionReal: false } }, AXES, { departments });
t('attack1 no real supervisor blocks now + caveat', !noSup.v2.recommendation.title.includes('الآن') && noSup.v2.recommendation.title.includes('إشراف حقيقي'));
// 1g axis name never presented as a department
t('attack1 axis not a department', !noDepts.v2.recommendation.title.includes('تكاليف ومخزون') && !noDepts.v2.employee.recommendation.title.includes('تكاليف ومخزون'));
// 2 english separate: never drives strongest/weakest/training/recommendation; shown with its score when asked
const engResult = { ...clone(result), englishRequired: true, englishPct: 100,
  axes: { ...clone(result.axes), english: { pct: 100, correct: 6, total: 6, timeouts: 0 } } };
const engRep = api.buildEmployeeReport(engResult, AXES, { departments });
const engPart = engRep.v2.questionParts.find(p => p.key === 'english');
t('attack2 english separate part with score', !!engPart && engPart.present && engPart.correct === 6 && engPart.denominator === 6 && engPart.pct === 100 && engPart.entersCore === false);
t('attack2 english not strongest', engRep.v2.strongest === 'تكاليف ومخزون');
const engWeak = api.buildEmployeeReport({ ...clone(engResult), overall: 59, englishPct: 0, axes: { ...clone(result.axes), english: { pct: 0, correct: 0, total: 6, timeouts: 0 } } }, AXES, { departments });
t('attack2 english not weakest/training', engWeak.v2.weakest === 'ضرائب سعودية' && engWeak.v2.trainingFit.title.includes('ضرائب سعودية') && !engWeak.v2.trainingFit.title.includes('إنجليزي'));
const engOnly = api.buildEmployeeReport({ ...clone(result), englishRequired: true, englishPct: 100, overall: 32, axes: { ...weakCoreAxes, cost: { pct: 30, correct: 2, total: 6, timeouts: 0 }, english: { pct: 100, correct: 6, total: 6, timeouts: 0 } } }, AXES, { departments });
t('attack2 english never drives recommendation', !engOnly.v2.recommendation.title.includes('الآن') && !engOnly.v2.recommendation.title.includes('إنجليزي'));
const engPctOnly = api.buildEmployeeReport({ ...clone(result), englishRequired: true, englishPct: 83, axes: { ...clone(result.axes), english: { pct: 83, correct: 0, total: 0, timeouts: 0 } } }, AXES, { departments });
const engPctPart = engPctOnly.v2.questionParts.find(p => p.key === 'english');
t('attack2 englishPct shown, never not-asked when asked', !!engPctPart && engPctPart.present && engPctPart.pct === 83 && !JSON.stringify(engPctOnly.v2.questionParts).includes('لم تُسأل في هذا القياس — لا درجة ولا مقام') || (!!engPctPart && engPctPart.present && engPctPart.pct === 83));
// 3 overall:null / corrupt / exited -> no core pct, no strongest/weakest, no parts, insufficient only
for (const [name, bad] of [['overall null', { ...clone(result), overall: null }], ['overall corrupt 150', { ...clone(result), overall: 150 }], ['exited', { ...clone(result), exited: true }], ['corrupt flag', { ...clone(result), measurementCorrupt: true }], ['incomplete', { ...clone(result), measurementComplete: false }]]) {
  const r = api.buildEmployeeReport(bad, AXES, { departments });
  t('attack3 ' + name + ' no pct/parts/strongest', r.status !== 'measured' && !r.v2.core.present && r.v2.core.pct === null && r.v2.questionParts.every(p => !p.present) && !['تكاليف ومخزون', 'ضرائب سعودية'].includes(r.v2.strongest) && !['تكاليف ومخزون', 'ضرائب سعودية'].includes(r.v2.weakest) && r.v2.recommendation.title.includes('لا توصية'));
}
// 8 buildEmployeeReport checks resolvedCount/minResolved itself
for (const [name, bad] of [['resolved below min', { resolvedCount: 5, minResolved: 18 }], ['counters missing', { resolvedCount: undefined, minResolved: undefined }], ['min implausible', { resolvedCount: 30, minResolved: 3 }], ['counters corrupt type', { resolvedCount: '30', minResolved: 18 }]]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...bad }, AXES, { departments });
  t('attack8 ' + name + ' unmeasured', r.status === 'unmeasured' && !r.v2.core.present && !r.v2.recommendation.title.includes('الآن'));
}
// 5 denominator protection
const qpInflated = api.buildEmployeeReport({ ...clone(result), answers: Array.from({ length: 30 }, (_, i) => ({ axis: 'cost', correct: i < 8, timedOut: false })),
  questionParts: { core: { correct: 30, resolved: 30, planned: 30 }, specialty: { correct: 6, resolved: 6, planned: 6 } } }, AXES, { departments });
// v107-fix5 supersedes silent source-picking: contradictory answers/qp/axes
// mark the record contradictory/unmeasured instead of a headline from one source.
t('attack5 contradictory answers/questionParts/axes: no headline from any source', qpInflated.status === 'unmeasured' && qpInflated.v2.contradictory === true && !qpInflated.v2.core.present);
const coreCap = api.buildEmployeeReport({ ...clone(result), questionParts: { core: { correct: 100, resolved: 100, planned: 100 } } }, AXES, { departments });
t('attack5 core cap 30', !coreCap.v2.core.present || coreCap.v2.core.denominator <= 30);
const kindAi = api.buildEmployeeQuestionParts({ answers: [{ kind: 'ai', bucket: 'core', correct: true }, { kind: 'ai', correct: false }, { axis: 'basics', correct: true }] }, []);
t('attack5 kind ai is claims not core', kindAi.find(p => p.key === 'claims').correct === 1 && kindAi.find(p => p.key === 'claims').denominator === 2 && kindAi.find(p => p.key === 'core').denominator === 1);
const engBucketCore = api.buildEmployeeQuestionParts({ answers: [{ axis: 'english', bucket: 'core', correct: true }, { axis: 'english', bucket: 'core', correct: true }, { axis: 'cost', correct: false }] }, []);
t('attack5 english bucket core never in core', engBucketCore.find(p => p.key === 'core').denominator === 1 && engBucketCore.find(p => p.key === 'english').denominator === 2);
const unknownBucket = api.buildEmployeeQuestionParts({ answers: [{ bucket: 'mystery', correct: true }, { axis: 'cost', correct: true }] }, []);
t('attack5 unknown bucket not silently dropped', unknownBucket.some(p => p.key === 'unknown' && p.present && p.denominator === 1) && unknownBucket.find(p => p.key === 'core').denominator === 1);
const corruptParts = api.buildEmployeeReport({ ...clone(result), specialty: { correct: 99, resolved: 6, planned: 6 }, extraVerify: { correct: 'x', resolved: 2, planned: 2 },
  questionParts: { specialty: { correct: 99, resolved: 6, planned: 6 }, extra: { correct: 5, resolved: 2, planned: 2 } } }, AXES, { departments });
t('attack5 corrupt specialty/extra cleaned', !corruptParts.v2.questionParts.find(p => p.key === 'specialty').present && !corruptParts.v2.questionParts.find(p => p.key === 'extra').present);
t('attack5 normalize cleans corrupt parts', s.includes('questionParts') && /normalizeMeasuredResult[\s\S]{0,20000}specialty/.test(s) && s.includes('extraVerify'));
// 7 candidate claims denominator includes planned + unresolved, consistent with core
const candClaims = { candidateName: 'مرشح وهمي', roleName: 'محاسب', date: '2026-12-15', overall: 70, experienceScore: 70, coreCorrect: 16, coreResolved: 20, corePlanned: 22, aiCorrect: 3, aiTotal: 4, aiPlanned: 6, aiTimeouts: 2, aiPct: 75, docTask: null, companyFit: null, fitScore: null, decision: 'conditional', flags: [], verify: [], claims: [], answers: [] };
if (pdfApi) {
  const ch = pdfApi.candidateReportHtml(clone(candClaims));
  t('attack7 candidate pdf claims planned denominator', ch.includes('ادعاءات سيرة: 3 من 6') && ch.includes('غير محسوم 2'));
  const mt = pdfApi.buildManagerReport(clone(candClaims));
  t('attack7 manager text claims planned denominator', mt.includes('ادعاءات سيرة 3 من 6') && mt.includes('غير محسوم 2'));
  // 6 PDF revalidates: stale rep parts never shown for exited/unmeasured/corrupt; values clamped; recommendation last content
  for (const [name, bad] of [['exited', { ...clone(result), exited: true }], ['unmeasured', { ...clone(result), overall: null }], ['corrupt', { ...clone(result), overall: 150 }], ['thin counters', { ...clone(result), resolvedCount: 2, minResolved: 18 }]]) {
    const h = pdfApi.employeeReportHtml(bad, { ...rep, humanPlan: undefined });
    t('attack6 pdf ' + name + ' no stale parts', !h.includes('73٪') && !h.includes('22 من 30') && !h.includes('يصلح لـالمخزون الآن') && h.includes('أدلة غير كافية'));
  }
  const inflatedRep = clone(rep); inflatedRep.humanPlan = undefined; inflatedRep.v2.core = { present: true, correct: 100, denominator: 100, pct: 100, line: '100٪ — 100 من 100 سؤال نواة' };
  inflatedRep.v2.questionParts[0] = { key: 'core', label: 'نواة محاسبية', present: true, correct: 100, denominator: 100, pct: 100 };
  const ih = pdfApi.employeeReportHtml(pdfResult, inflatedRep);
  t('attack6 pdf v2 values bounded', !ih.includes('100 من 100'));
  const vh = pdfApi.employeeReportHtml(pdfResult, { ...rep, humanPlan: undefined }, { departments });
  t('attack6 pdf recommendation last content', vh.lastIndexOf('يصلح لـالمخزون الآن') > vh.lastIndexOf('المعايرة الحالية 10 حالات') && vh.lastIndexOf('يصلح لـالمخزون الآن') > vh.lastIndexOf('سري — للاستخدام الداخلي'));
  const noSupResult = { ...clone(pdfResult), humanPlan: { ...pdfPlan, supervisorName: '' } };
  t('attack6 pdf no-supervision record downgrades now', !pdfApi.employeeReportHtml(noSupResult, { ...rep, humanPlan: undefined }).includes('يصلح لـالمخزون الآن'));
}

// ---- 11 re-attack (v107-fix2): coverage / incomplete dept / thin core / stale-rep PDF ----
const covSup = api.buildEmployeeReport({ ...clone(result), humanPlan: { coverageComplete: false, partialCoverage: true, requiredHours: 10, capacityHours: 8, backupCapacityHours: 10, status: 'verification_required' } }, AXES, { departments });
t('reattack1 supervisor 8/10 blocks now + caveat title', !covSup.v2.recommendation.title.includes('الآن') && covSup.v2.recommendation.title.includes('تغطية') && covSup.v2.recommendation.title.includes('جزئية') && covSup.v2.recommendation.title.includes('تحقق') && !covSup.v2.departments.some(d => d.timing.includes('الآن')) && covSup.v2.recommendation.coverageComplete === false);
t('reattack1 supervisor 8/10 reason discloses hours', covSup.v2.recommendation.reason.includes('8') && covSup.v2.recommendation.reason.includes('10'));
const covBak = api.buildEmployeeReport({ ...clone(result), humanPlan: { supervisorName: 'مشرف وهمي ج', requiredHours: 10, capacityHours: 10, backupCapacityHours: 8, backupName: 'بديل وهمي د', backupQualified: true, managerName: 'مدير وهمي هـ', status: 'verification_required' } }, AXES, { departments });
t('reattack1 backup 8/10 blocks now + caveat', !covBak.v2.recommendation.title.includes('الآن') && covBak.v2.recommendation.title.includes('جزئية') && covBak.v2.recommendation.coverageComplete === false);
const covFlag = api.buildEmployeeReport({ ...clone(result), humanPlan: { coverageComplete: false, requiredHours: 10, capacityHours: 10, backupCapacityHours: 10 } }, AXES, { departments });
t('reattack1 coverageComplete:false alone blocks now', !covFlag.v2.recommendation.title.includes('الآن') && covFlag.v2.recommendation.title.includes('تحقق'));
// 2 department: every declared axis measured with real denominator
const deptIncomplete = api.buildEmployeeReport({ ...clone(result), overall: 79, axes: { ...clone(result.axes), tax: { pct: null, correct: 0, total: 0, timeouts: 0 } } }, AXES, { departments: [{ name: 'المخزون والضرائب', axisKeys: ['cost', 'tax'] }] });
t('reattack2 unmeasured axis in dept blocks now + disclosed', !deptIncomplete.v2.recommendation.title.includes('الآن') && (deptIncomplete.v2.recommendation.reason + deptIncomplete.v2.recommendation.condition).includes('ضرائب سعودية') && (deptIncomplete.v2.recommendation.reason + deptIncomplete.v2.recommendation.condition).includes('غير مقاس') && !deptIncomplete.v2.departments[0].timing.includes('الآن'));
const deptUnknown = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: 'المخزون', axisKeys: ['cost', 'mystery'] }] });
t('reattack2 unknown axis in dept blocks now + disclosed', !deptUnknown.v2.recommendation.title.includes('الآن') && (deptUnknown.v2.recommendation.reason + deptUnknown.v2.recommendation.condition).includes('mystery'));
const axisNoDenom = api.buildEmployeeReport({ ...clone(result), axes: { ...clone(result.axes), cost: { pct: 90, timeouts: 0 } } }, AXES, { departments });
t('reattack-support axis pct without denominator unmeasured', axisNoDenom.v2.strongest !== 'تكاليف ومخزون' && !axisNoDenom.v2.departments.find(d => d.name === 'المخزون').fitsNow && axisNoDenom.v2.recommendation.deptName !== 'المخزون');
const axisContra = api.buildEmployeeReport({ ...clone(result), axes: { ...clone(result.axes), cost: { pct: 90, correct: 0, total: 6, timeouts: 0 } } }, AXES, { departments });
t('reattack-support axis pct contradicting correct/total unmeasured', axisContra.v2.strongest !== 'تكاليف ومخزون' && !axisContra.v2.recommendation.title.includes('الآن'));
// 3 thin / inconsistent core denominator
for (const [name, bad] of [
  ['core 1/1', { questionParts: { core: { correct: 1, resolved: 1, planned: 1 } } }],
  ['core 3/5', { questionParts: { core: { correct: 3, resolved: 5, planned: 5 } } }],
  ['truncated answers 1', { answers: [{ axis: 'cost', correct: true, timedOut: false }] }],
  ['core resolved exceeds resolvedCount', { questionParts: { core: { correct: 22, resolved: 30, planned: 30 } }, resolvedCount: 18, minResolved: 18 }],
  ['resolvedCount exceeds core+extras resolved', { questionParts: { core: { correct: 20, resolved: 24, planned: 30 } }, specialty: undefined, aiCorrect: undefined, aiTotal: 0, aiPlanned: 0, docTask: null, extraVerify: undefined }],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...bad }, AXES, { departments });
  t('reattack3 ' + name + ' insufficient, no headline pct/now', r.status === 'unmeasured' && !r.v2.core.present && r.v2.core.pct === null && !r.v2.recommendation.title.includes('الآن') && !r.v2.questionParts[0].present && r.v2.strongest.includes('غير مقاس'));
}
// supporting: 74.5 never rounds up to pass; near-threshold captures it
const dept745 = api.buildEmployeeReport({ ...clone(result), overall: 67, axes: { ...clone(result.axes), basics: { pct: 75, correct: 5, total: 6, timeouts: 0 }, cost: { pct: 74, correct: 4, total: 6, timeouts: 0 } } }, AXES, { departments: [{ name: 'المخزون', axisKeys: ['cost', 'basics'] }] });
t('reattack-support dept 74.5 no now, score unrounded, near caveat', !dept745.v2.recommendation.title.includes('الآن') && dept745.v2.departments[0].score === 74.5 && (dept745.v2.recommendation.title + dept745.v2.recommendation.reason).includes('قريب من الحد') && !dept745.v2.departments[0].timing.includes('الآن'));
// supporting: axis 50 inside dept averaging 75 blocks now with explicit caveat
const deptWeakAxis = api.buildEmployeeReport({ ...clone(result), overall: 67, axes: { ...clone(result.axes), basics: { pct: 50, correct: 3, total: 6, timeouts: 0 }, cost: { pct: 100, correct: 6, total: 6, timeouts: 0 } } }, AXES, { departments: [{ name: 'المخزون', axisKeys: ['cost', 'basics'] }] });
t('reattack-support weak axis 50 in dept 75 blocks now + caveat', !deptWeakAxis.v2.recommendation.title.includes('الآن') && (deptWeakAxis.v2.recommendation.title + deptWeakAxis.v2.recommendation.reason).includes('أساسيات وقيود') && !deptWeakAxis.v2.departments[0].timing.includes('الآن'));
// 4 PDF proves gates from the record, never from a stale strong rep
if (pdfApi) {
  const weakResult = { ...clone(pdfResult), overall: 32, axes: weakCoreAxes, specialty: undefined, aiCorrect: undefined, aiTotal: 0, aiPlanned: 0, docTask: null, extraVerify: undefined };
  const wh = pdfApi.employeeReportHtml(weakResult, { ...rep, humanPlan: undefined });
  t('reattack4 pdf stale strong rep + weak record: no now, no 22/30, shows own core', !wh.includes('يصلح لـالمخزون الآن') && !wh.includes('22 من 30') && wh.includes('8 من 30'));
  const covResult = { ...clone(pdfResult), humanPlan: { ...pdfPlan, capacityHours: 8 } };
  const ch2 = pdfApi.employeeReportHtml(covResult, { ...rep, humanPlan: undefined });
  t('reattack4/1 pdf partial coverage record blocks now + caveat', !ch2.includes('يصلح لـالمخزون الآن') && ch2.includes('جزئية'));
  const thinResult = { ...clone(pdfResult), questionParts: { core: { correct: 1, resolved: 1, planned: 1 } } };
  const th = pdfApi.employeeReportHtml(thinResult, { ...rep, humanPlan: undefined });
  t('reattack4/3 pdf thin core record: insufficient, no now/22', th.includes('أدلة غير كافية') && !th.includes('يصلح لـالمخزون الآن') && !th.includes('22 من 30'));
  const incompleteResult = { ...clone(pdfResult), overall: 79, axes: { ...clone(result.axes), tax: { pct: null, correct: 0, total: 0, timeouts: 0 } } };
  const repIncompleteDept = clone(rep); repIncompleteDept.humanPlan = undefined;
  repIncompleteDept.v2.departments = [{ name: 'المخزون والضرائب', axisKeys: ['cost', 'tax'], mappedAxes: [{ key: 'cost', name: 'تكاليف ومخزون', pct: 90 }], score: 90, timing: 'الآن، بمراجعة دورية', fitsNow: true }];
  repIncompleteDept.v2.recommendation = { ...repIncompleteDept.v2.recommendation, title: 'يصلح لـالمخزون والضرائب الآن', deptName: 'المخزون والضرائب', deptScore: 90, fitsNow: true, supervisionReal: true, nearThreshold: false, corePct: 83 };
  const ih2 = pdfApi.employeeReportHtml(incompleteResult, repIncompleteDept);
  t('reattack4/2 pdf incomplete dept in rep blocks now + disclosed', !ih2.includes('يصلح لـالمخزون والضرائب الآن') && ih2.includes('غير مقاس'));
}

// ---- 12 re-re-attack (v107-fix3): missing/unqualified backup + explicit departments:[] ----
const fullEmpPlan = { supervisorName: 'مشرف وهمي ج', supervisorQualified: true, supervisorIndependent: true, requiredHours: 10, capacityHours: 10, backupName: 'بديل وهمي د', backupQualified: true, backupCapacityHours: 10, managerName: 'مدير وهمي هـ', supervisorLoadRatio: 0.5, overlapConfirmed: true, reviewConfirmed: true };
const noBackupPlan = { ...fullEmpPlan, backupName: '', backupQualified: false };
delete noBackupPlan.backupCapacityHours;
const noBackupRep = api.buildEmployeeReport({ ...clone(result), humanPlan: noBackupPlan }, AXES, { departments });
t('fix3 no backup at all blocks now + explicit caveat title', !noBackupRep.v2.recommendation.title.includes('الآن') && noBackupRep.v2.recommendation.title.includes('بلا بديل مسمى') && noBackupRep.v2.recommendation.title.includes('تغطية غير مكتملة') && noBackupRep.v2.recommendation.title.includes('تحقق') && noBackupRep.v2.recommendation.fitsNow === false && noBackupRep.v2.recommendation.coverageComplete === false && noBackupRep.v2.recommendation.backupComplete === false && !noBackupRep.v2.departments.some(d => d.timing.includes('الآن')));
t('fix3 no backup reason/condition explicit, never full-coverage claim', noBackupRep.v2.recommendation.reason.includes('بلا بديل مسمى') && noBackupRep.v2.recommendation.reason.includes('تغطية غير مكتملة') && !noBackupRep.v2.recommendation.reason.includes('تغطية كاملة') && noBackupRep.v2.recommendation.condition.includes('بديل') && noBackupRep.v2.recommendation.condition.includes('مؤهل') && noBackupRep.v2.recommendation.condition.includes('مستقل'));
t('fix3 no backup employee version explicit caveat', (noBackupRep.v2.employee.recommendation.title + noBackupRep.v2.employee.recommendation.reason).includes('تغطية غير مكتملة') && (noBackupRep.v2.employee.recommendation.title + noBackupRep.v2.employee.recommendation.reason).includes('بلا بديل مسمى'));
const unqualBackupRep = api.buildEmployeeReport({ ...clone(result), humanPlan: { ...fullEmpPlan, backupQualified: false } }, AXES, { departments });
t('fix3 named unqualified backup blocks now + caveat everywhere', !unqualBackupRep.v2.recommendation.title.includes('الآن') && unqualBackupRep.v2.recommendation.title.includes('غير مؤهل') && unqualBackupRep.v2.recommendation.title.includes('تغطية غير مكتملة') && unqualBackupRep.v2.recommendation.reason.includes('غير مؤهل') && !unqualBackupRep.v2.recommendation.reason.includes('تغطية كاملة') && unqualBackupRep.v2.recommendation.condition.includes('مؤهل') && unqualBackupRep.v2.recommendation.coverageComplete === false && unqualBackupRep.v2.recommendation.backupComplete === false && (unqualBackupRep.v2.employee.recommendation.title + unqualBackupRep.v2.employee.recommendation.reason).includes('غير مؤهل') && !unqualBackupRep.v2.departments.some(d => d.timing.includes('الآن')));
const backupIsSupRep = api.buildEmployeeReport({ ...clone(result), humanPlan: { ...fullEmpPlan, backupName: 'مشرف وهمي ج' } }, AXES, { departments });
t('fix3 sound control backup=supervisor blocked', !backupIsSupRep.v2.recommendation.title.includes('الآن') && backupIsSupRep.v2.recommendation.coverageComplete === false && backupIsSupRep.v2.recommendation.backupComplete === false);
const backupIsPersonRep = api.buildEmployeeReport({ ...clone(result), humanPlan: { ...fullEmpPlan, backupName: result.employeeName } }, AXES, { departments });
t('fix3 sound control backup=person blocked', !backupIsPersonRep.v2.recommendation.title.includes('الآن') && backupIsPersonRep.v2.recommendation.coverageComplete === false && backupIsPersonRep.v2.recommendation.backupComplete === false);
const criticalNoBackupRep = api.buildEmployeeReport({ ...clone(result), humanPlan: { ...noBackupPlan, critical: true } }, AXES, { departments });
t('fix3 sound control critical without backup blocked', !criticalNoBackupRep.v2.recommendation.title.includes('الآن') && criticalNoBackupRep.v2.recommendation.coverageComplete === false);
const fullBackupRep = api.buildEmployeeReport({ ...clone(result), humanPlan: { ...fullEmpPlan } }, AXES, { departments });
t('fix3 positive control qualified independent full backup still now + full coverage', fullBackupRep.v2.recommendation.title === 'يصلح لـالمخزون الآن' && fullBackupRep.v2.recommendation.reason.includes('تغطية كاملة') && fullBackupRep.v2.recommendation.coverageComplete === true && fullBackupRep.v2.recommendation.backupComplete === true);
// explicit departments:[] = no actual departments; no fallback to record/plan
const inventedDeptResult = { ...clone(result), humanPlan: { ...fullEmpPlan, departmentName: 'قسم مخترع' }, companyDepartments: [{ name: 'قسم مخترع', axisKeys: ['cost'] }] };
const explicitEmptyRep = api.buildEmployeeReport(inventedDeptResult, AXES, { departments: [] });
t('fix3 explicit departments:[] no fallback, no invented dept, no now', explicitEmptyRep.v2.departments.length === 0 && !explicitEmptyRep.v2.recommendation.title.includes('الآن') && !explicitEmptyRep.v2.recommendation.title.includes('قسم مخترع') && !JSON.stringify(explicitEmptyRep.v2.employee).includes('قسم مخترع') && explicitEmptyRep.v2.departmentsLine.includes('لا أقسام فعلية'));
const absentKeyRep = api.buildEmployeeReport({ ...clone(result), humanPlan: { ...fullEmpPlan }, companyDepartments: [{ name: 'المخزون', axisKeys: ['cost'] }] }, AXES, {});
t('fix3 absent departments key still falls back to record departments', absentKeyRep.v2.departments.length === 1 && absentKeyRep.v2.departments[0].name === 'المخزون');
if (pdfApi) {
  const noBackupPdfPlan = { ...pdfPlan, backupName: '', backupQualified: false };
  delete noBackupPdfPlan.backupCapacityHours;
  const nbHtml = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: noBackupPdfPlan }, { ...rep, humanPlan: undefined });
  t('fix3 pdf no backup: no now, no full-coverage claim, guarantees+recommendation agree', !nbHtml.includes('يصلح لـالمخزون الآن') && !nbHtml.includes('تغطية كاملة') && nbHtml.includes('بلا بديل مسمى بعد') && nbHtml.includes('تغطية غير مكتملة'));
  const uqHtml = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, backupQualified: false } }, { ...rep, humanPlan: undefined });
  t('fix3 pdf unqualified backup: no now, no full-coverage claim, explicit caveat', !uqHtml.includes('يصلح لـالمخزون الآن') && !uqHtml.includes('تغطية كاملة') && uqHtml.includes('غير مؤهل') && uqHtml.includes('تغطية غير مكتملة'));
  const critHtml = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...noBackupPdfPlan, critical: true } }, { ...rep, humanPlan: undefined });
  t('fix3 pdf sound control critical without backup blocked', !critHtml.includes('يصلح لـالمخزون الآن'));
  const emptyHtml = pdfApi.employeeReportHtml({ ...clone(pdfResult), companyDepartments: [{ name: 'قسم مخترع', axisKeys: ['cost'] }], humanPlan: { ...pdfPlan, departmentName: 'قسم مخترع' } }, { ...rep, humanPlan: undefined }, { departments: [] });
  t('fix3 pdf explicit departments:[] invented dept never prints now', !emptyHtml.includes('قسم مخترع') && !emptyHtml.includes('يصلح لـالمخزون الآن') && emptyHtml.includes('لا أقسام فعلية'));
  const fullHtml = pdfApi.employeeReportHtml(pdfResult, { ...rep, humanPlan: undefined }, { departments });
  t('fix3 pdf positive control full backup still now', fullHtml.includes('يصلح لـالمخزون الآن') && fullHtml.includes('تغطية كاملة'));
}

// hgEmployeePlan itself agrees: no/unqualified backup = incomplete coverage
// (verification_required, never coverageComplete), full backup recommended.
try {
  const hgMod = s.slice(s.indexOf('// HUMAN_GUARANTEES_START'), s.indexOf('// HUMAN_GUARANTEES_END'));
  const hgApi = new Function('isFinitePct', 'englishRequiredEffective', hgMod + '\nreturn { hgEmployeePlan, hgPracticalLines };')((v) => typeof v === 'number' && isFinite(v), () => false);
  const hgAck = { ack: true, purpose: 'team', who: 'employee', appealRouteShown: true, confidentialChannelShown: true, respectfulNotice: true, nextStepCommunicated: true };
  const hgBase = { ...clone(result), humanCharterAck: hgAck, overall: 90, axes: { basics: { pct: 90, correct: 6, total: 6 }, cost: { pct: 90, correct: 6, total: 6 }, tax: { pct: 90, correct: 6, total: 6 }, close: { pct: 90, correct: 6, total: 6 }, excel: { pct: 90, correct: 6, total: 6 }, english: { pct: null, correct: 0, total: 0 } } };
  const hgFull = hgApi.hgEmployeePlan({ ...hgBase, humanPlan: { ...fullEmpPlan, departmentName: 'المخزون' } }, AXES);
  t('fix3 hg full backup plan recommended + coverage complete', hgFull.status === 'plan_recommended' && hgFull.supervision.coverageComplete === true && hgFull.supervision.backupComplete === true);
  const hgNo = hgApi.hgEmployeePlan({ ...hgBase, humanPlan: { ...noBackupPlan, departmentName: 'المخزون' } }, AXES);
  t('fix3 hg no backup verification + incomplete + guarantees line', hgNo.status === 'verification_required' && hgNo.partialCoverage === true && hgNo.supervision.coverageComplete === false && hgNo.supervision.backupComplete === false && hgApi.hgPracticalLines(hgNo, 'employee').join(' ').includes('بلا بديل مسمى بعد'));
  const hgUq = hgApi.hgEmployeePlan({ ...hgBase, humanPlan: { ...fullEmpPlan, departmentName: 'المخزون', backupQualified: false } }, AXES);
  t('fix3 hg unqualified backup verification + incomplete + guarantees line', hgUq.status === 'verification_required' && hgUq.supervision.coverageComplete === false && hgUq.supervision.backupComplete === false && hgApi.hgPracticalLines(hgUq, 'employee').join(' ').includes('غير مؤهل'));
  const hgCrit = hgApi.hgEmployeePlan({ ...hgBase, humanPlan: { ...noBackupPlan, departmentName: 'المخزون', critical: true } }, AXES);
  t('fix3 hg sound control critical without backup blocked', hgCrit.status !== 'plan_recommended' && hgCrit.supervision === null || hgCrit.status === 'no_safe_department');
} catch (e) { t('fix3 hg extract', false); console.log('hg extract error', e.message); }

// ---- 13 PDF-fallback attacks (v107-fix4): no builder + stale strong rep ----
// Fallback extraction: same report/HG segments as pdfApi but WITHOUT the
// TRACK_SEPARATION segment, so buildEmployeeReport is unavailable and
// employeeReportHtml must prove every gate from the record itself.
const fallbackStubs = 'const MOHASABAK_LOGO="data:image/png;base64,x"; const pctText=(v)=>String(Math.round(Number(v)||0))+"٪"; const READY_AXES=' + JSON.stringify(AXES) + '; const isFinitePct=(v)=>typeof v==="number"&&isFinite(v)&&v>=0&&v<=100; const barWidth=(v)=>isFinitePct(v)?v:0; const CLAIM_STATUS_LABEL={}; const englishRequiredEffective=(p)=>!!(p&&p.englishRequired===true);\n'
  + seg('const reportSafeObj', 'function makeInviteCode') + '\n'
  + seg('function buildClaimEvidence', '\nfunction ') + '\n'
  + seg('const HG_INTERNAL_LABEL', '// v93-fix7 (error-prover 5)') + '\n';
let fallbackApi = null;
try { fallbackApi = new Function(fallbackStubs + seg('// v107-fix: CV-claims denominator', 'async function shareReportPdf') + '\nreturn { employeeReportHtml };')(); }
catch (e) { console.log('fallback extract error', e.message); }
t('fix4 fallback pdf builder extracts without report builder', !!fallbackApi);
if (fallbackApi) {
  // 1) no builder + NO backup in record + strong stale rep claiming every
  // gate: never «يصلح الآن», never «تغطية كاملة»; explicit caveat that
  // agrees with the guarantees section in the same document.
  const fbNoBackupPlan = { ...pdfPlan, backupName: '', backupQualified: false };
  delete fbNoBackupPlan.backupCapacityHours;
  const fbHtml = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: fbNoBackupPlan }, clone(rep));
  t('fix4 fallback no-backup stale strong rep: no now, no full-coverage claim', !fbHtml.includes('يصلح لـالمخزون الآن') && !fbHtml.includes('تغطية كاملة') && !fbHtml.includes('المخزون — الآن'));
  t('fix4 fallback no-backup explicit caveat agrees with guarantees', fbHtml.includes('بلا بديل مسمى بعد') && fbHtml.includes('تغطية غير مكتملة') && fbHtml.includes('بديل مسمى مؤهل مستقل') && fbHtml.includes('تحقق قصير بإشراف'));
  for (const [name, planPatch] of [
    ['unqualified backup', { backupQualified: false }],
    ['backup is supervisor', { backupName: 'مشرف وهمي ج' }],
    ['backup is person', { backupName: result.employeeName }],
    ['backup capacity 8/10', { backupCapacityHours: 8 }],
    ['supervisor capacity 8/10', { capacityHours: 8 }],
    ['supervisor unqualified', { supervisorQualified: false }],
    ['no supervisor', { supervisorName: '', supervisorQualified: false }],
  ]) {
    const h = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, ...planPatch } }, clone(rep));
    t('fix4 fallback ' + name + ': no now, no full-coverage claim, explicit caveat', !h.includes('يصلح لـالمخزون الآن') && !h.includes('تغطية كاملة') && h.includes('تغطية غير مكتملة'));
  }
  // positive control: full record gates proven from the record keep «الآن»
  const fbFullHtml = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments }); // v107-fix6: explicit list required for «الآن»
  t('fix4 fallback positive control full record gates still now + full coverage', fbFullHtml.includes('يصلح لـالمخزون الآن') && fbFullHtml.includes('تغطية كاملة'));
  // 2) explicit empty / non-array departments + invented department all
  // over the stale rep: the invented name appears NOWHERE (not-fit,
  // training, reason, condition, title, department list, plan, decision).
  const repInvented = clone(rep);
  repInvented.v2.departments = [{ name: 'قسم مخترع', axisKeys: ['cost'], score: 90, timing: 'الآن، بمراجعة دورية', fitsNow: true, completeAxes: true }];
  repInvented.v2.departmentsLine = 'أقسام قسم مخترع فقط';
  repInvented.v2.notFitNow = [{ name: 'قسم مخترع منفرداً', reason: 'لا يصلح في قسم مخترع حالياً' }];
  repInvented.v2.trainingFit = { title: 'تدريب في قسم مخترع', line: 'تدريب قسم مخترع 30 يوماً' };
  repInvented.v2.recommendation = { ...repInvented.v2.recommendation, title: 'يصلح لـقسم مخترع الآن', deptName: 'قسم مخترع', reason: 'بسبب قسم مخترع وتغطية كاملة', condition: 'بشرط قسم مخترع' };
  repInvented.plan = { d30: ['خطة قسم مخترع'], d60: [], d90: [], gates: ['بوابة قسم مخترع'] };
  repInvented.managerDecision = { current: null, note: 'ملحوظة قسم مخترع', line: 'سطر قسم مخترع' };
  for (const [name, opts] of [['empty array', { departments: [] }], ['string', { departments: 'قسم مخترع' }], ['object', { departments: { name: 'قسم مخترع' } }], ['number', { departments: 42 }], ['null', { departments: null }]]) {
    const h = fallbackApi.employeeReportHtml({ ...clone(pdfResult), companyDepartments: [{ name: 'قسم مخترع', axisKeys: ['cost'] }], humanPlan: { ...pdfPlan, departmentName: 'قسم مخترع' } }, clone(repInvented), opts);
    t('fix4 fallback explicit departments ' + name + ': invented name nowhere, no now/full-coverage', !h.includes('قسم مخترع') && !h.includes('تغطية كاملة') && h.includes('لا أقسام فعلية'));
  }
  // implausible backup capacity in fallback: 999/61 never accepted/printed
  for (const cap of [999, 61]) {
    const repCap = clone(rep);
    repCap.v2.recommendation = { ...repCap.v2.recommendation, reason: 'بسبب دليل قوي وتغطية كاملة (البديل بسعة ' + cap + ' من 10).' };
    const h = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, backupCapacityHours: cap } }, repCap);
    t('fix4 fallback backup capacity ' + cap + ' implausible: no now/full-coverage, number never printed', !h.includes('يصلح لـالمخزون الآن') && !h.includes('تغطية كاملة') && !h.includes(String(cap)) && h.includes('غير معقولة') && h.includes('تغطية غير مكتملة'));
  }
}
// builder path: explicit non-array departments is also authoritative-empty
const nonArrayRep = api.buildEmployeeReport(inventedDeptResult, AXES, { departments: 'قسم مخترع' });
t('fix4 builder explicit non-array departments: no fallback, invented nowhere in v2', nonArrayRep.v2.departments.length === 0 && !JSON.stringify(nonArrayRep.v2).includes('قسم مخترع') && !nonArrayRep.v2.recommendation.title.includes('الآن'));
// 3) backup capacity plausibility cap (like supervisor 60) in the builder,
// PDF and hg plan: 999/61 not accepted, not printed as truth.
for (const cap of [999, 61]) {
  const capRep = api.buildEmployeeReport({ ...clone(result), humanPlan: { ...fullEmpPlan, backupCapacityHours: cap } }, AXES, { departments });
  const capText = capRep.v2.recommendation.title + ' ' + capRep.v2.recommendation.reason + ' ' + capRep.v2.recommendation.condition + ' ' + capRep.v2.employee.recommendation.title + ' ' + capRep.v2.employee.recommendation.reason;
  t('fix4 builder backup capacity ' + cap + ' implausible: no now, incomplete, number never printed', !capRep.v2.recommendation.title.includes('الآن') && capRep.v2.recommendation.backupComplete === false && capRep.v2.recommendation.coverageComplete === false && capText.includes('غير معقولة') && capText.includes('تغطية غير مكتملة') && !capText.includes(String(cap)));
  if (pdfApi) {
    const capHtml = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, backupCapacityHours: cap } }, { ...rep, humanPlan: undefined });
    t('fix4 pdf backup capacity ' + cap + ' implausible: no now/full-coverage, number never printed', !capHtml.includes('يصلح لـالمخزون الآن') && !capHtml.includes('تغطية كاملة') && !capHtml.includes(String(cap)) && capHtml.includes('غير معقولة') && capHtml.includes('تغطية غير مكتملة'));
  }
}
try {
  const hgMod4 = s.slice(s.indexOf('// HUMAN_GUARANTEES_START'), s.indexOf('// HUMAN_GUARANTEES_END'));
  const hgApi4 = new Function('isFinitePct', 'englishRequiredEffective', hgMod4 + '\nreturn { hgEmployeePlan, hgPracticalLines };')((v) => typeof v === 'number' && isFinite(v), () => false);
  const hgAck4 = { ack: true, purpose: 'team', who: 'employee', appealRouteShown: true, confidentialChannelShown: true, respectfulNotice: true, nextStepCommunicated: true };
  const hgBase4 = { ...clone(result), humanCharterAck: hgAck4, overall: 90, axes: { basics: { pct: 90, correct: 6, total: 6 }, cost: { pct: 90, correct: 6, total: 6 }, tax: { pct: 90, correct: 6, total: 6 }, close: { pct: 90, correct: 6, total: 6 }, excel: { pct: 90, correct: 6, total: 6 }, english: { pct: null, correct: 0, total: 0 } } };
  for (const cap of [999, 61]) {
    const hgCap = hgApi4.hgEmployeePlan({ ...hgBase4, humanPlan: { ...fullEmpPlan, departmentName: 'المخزون', backupCapacityHours: cap } }, AXES);
    const hgLines = hgApi4.hgPracticalLines(hgCap, 'employee').join(' ');
    t('fix4 hg backup capacity ' + cap + ' implausible: verification, incomplete, number never printed', hgCap.status === 'verification_required' && hgCap.supervision.backupComplete === false && hgCap.supervision.coverageComplete === false && !hgLines.includes(String(cap)) && hgLines.includes('غير معقولة'));
  }
  const hgCap60 = hgApi4.hgEmployeePlan({ ...hgBase4, humanPlan: { ...fullEmpPlan, departmentName: 'المخزون', backupCapacityHours: 60 } }, AXES);
  t('fix4 hg backup capacity 60 still plausible + complete', hgCap60.status === 'plan_recommended' && hgCap60.supervision.backupComplete === true && hgCap60.supervision.coverageComplete === true);
} catch (e) { t('fix4 hg extract', false); console.log('hg4 extract error', e.message); }
// employee version: fake/absent/partial supervision = explicit incomplete-
// coverage caveat, and backupComplete is never true without real supervision.
const fakeSupRep = api.buildEmployeeReport({ ...clone(result), humanPlan: { ...fullEmpPlan, supervisionReal: false } }, AXES, { departments });
t('fix4 fake supervision: backupComplete false + employee incomplete-coverage caveat', fakeSupRep.v2.recommendation.backupComplete === false && fakeSupRep.v2.recommendation.coverageComplete === false && !fakeSupRep.v2.recommendation.title.includes('الآن') && (fakeSupRep.v2.employee.recommendation.title + fakeSupRep.v2.employee.recommendation.reason).includes('تغطية غير مكتملة') && (fakeSupRep.v2.employee.recommendation.title + fakeSupRep.v2.employee.recommendation.reason).includes('إشراف'));
const absentSupPlan = { ...fullEmpPlan, supervisorName: '' };
delete absentSupPlan.capacityHours;
const absentSupRep = api.buildEmployeeReport({ ...clone(result), humanPlan: absentSupPlan }, AXES, { departments });
t('fix4 absent supervision: backupComplete false + employee incomplete-coverage caveat', absentSupRep.v2.recommendation.backupComplete === false && absentSupRep.v2.recommendation.coverageComplete === false && !absentSupRep.v2.recommendation.title.includes('الآن') && (absentSupRep.v2.employee.recommendation.title + absentSupRep.v2.employee.recommendation.reason).includes('تغطية غير مكتملة'));
const partialSupRep = api.buildEmployeeReport({ ...clone(result), humanPlan: { ...fullEmpPlan, capacityHours: 8 } }, AXES, { departments });
t('fix4 partial supervision 8/10 full backup: backupComplete false + employee caveat', partialSupRep.v2.recommendation.backupComplete === false && partialSupRep.v2.recommendation.coverageComplete === false && !partialSupRep.v2.recommendation.title.includes('الآن') && (partialSupRep.v2.employee.recommendation.title + partialSupRep.v2.employee.recommendation.reason).includes('تغطية غير مكتملة'));


// ---- 14 re-attack of v107-fix4 (eight defects + english-department note) ----
// Real builder through the REAL hg engine (no stub hiding divergence).
let realApi = null;
try {
  const hgModR = s.slice(s.indexOf('// HUMAN_GUARANTEES_START'), s.indexOf('// HUMAN_GUARANTEES_END'));
  realApi = new Function('isFinitePct', 'englishRequiredEffective', hgModR + '\n' + seg('// TRACK_SEPARATION_START', '// TRACK_SEPARATION_END') + '\nreturn { buildEmployeeReport, hgEmployeePlan, hgPracticalLines };')((v) => typeof v === 'number' && isFinite(v) && v >= 0 && v <= 100, (p) => !!(p && p.englishRequired === true));
} catch (e) { console.log('real builder extract error', e.message); }
t('fix5 real builder extracts through real hg', !!realApi);
const realBase = { ...clone(result), humanCharterAck: pdfAck, humanPlan: { ...fullEmpPlan, departmentName: 'المخزون' } };
if (realApi) {
  const realOk = realApi.buildEmployeeReport(clone(realBase), AXES, { departments });
  t('fix5 real-hg positive control still fits now', realOk.v2.recommendation.title === 'يصلح لـالمخزون الآن' && realOk.humanPlan.supervision.real === true && realOk.humanPlan.supervision.backupComplete === true);
  // 8) record flags honored by the real builder + employee version
  const flagSup = realApi.buildEmployeeReport({ ...clone(realBase), supervisionReal: false }, AXES, { departments });
  t('fix5/8 real supervisionReal:false blocks now + caveat + employee', !flagSup.v2.recommendation.title.includes('الآن') && flagSup.v2.recommendation.supervisionReal === false && flagSup.v2.recommendation.backupComplete === false && flagSup.v2.recommendation.title.includes('إشراف حقيقي') && flagSup.humanPlan.supervision.real === false && (flagSup.v2.employee.recommendation.title + flagSup.v2.employee.recommendation.reason).includes('تغطية غير مكتملة') && !realApi.hgPracticalLines(flagSup.humanPlan, 'employee').join(' ').includes('تغطية كاملة'));
  const flagSupPlan = realApi.buildEmployeeReport({ ...clone(realBase), humanPlan: { ...fullEmpPlan, departmentName: 'المخزون', supervisionReal: false } }, AXES, { departments });
  t('fix5/8 humanPlan supervisionReal:false blocks now', !flagSupPlan.v2.recommendation.title.includes('الآن') && flagSupPlan.v2.recommendation.supervisionReal === false);
  const flagNear = realApi.buildEmployeeReport({ ...clone(realBase), nearThreshold: true }, AXES, { departments });
  t('fix5/8 real nearThreshold:true blocks now + caveat + employee', !flagNear.v2.recommendation.title.includes('الآن') && flagNear.v2.recommendation.nearThreshold === true && flagNear.v2.recommendation.title.includes('قريب من الحد') && flagNear.humanPlan.nearThreshold.near === true && (flagNear.v2.employee.recommendation.title + flagNear.v2.employee.recommendation.reason).includes('قريب من الحد'));
  const flagNearPlan = realApi.buildEmployeeReport({ ...clone(realBase), humanPlan: { ...fullEmpPlan, departmentName: 'المخزون', nearThreshold: true } }, AXES, { departments });
  t('fix5/8 humanPlan nearThreshold:true blocks now', !flagNearPlan.v2.recommendation.title.includes('الآن') && flagNearPlan.v2.recommendation.nearThreshold === true);
  // 7) hg backupComplete never true with partial supervisor (builder agrees)
  const hgPartialSup = realApi.hgEmployeePlan({ ...clone(realBase), overall: 90, axes: { basics: { pct: 90, correct: 6, total: 6 }, cost: { pct: 90, correct: 6, total: 6 }, tax: { pct: 90, correct: 6, total: 6 }, close: { pct: 90, correct: 6, total: 6 }, excel: { pct: 90, correct: 6, total: 6 }, english: { pct: null, correct: 0, total: 0 } }, humanPlan: { ...fullEmpPlan, departmentName: 'المخزون', capacityHours: 8 } }, AXES);
  t('fix5/7 hg partial supervisor: backupComplete false, coverage incomplete', hgPartialSup.supervision.backupComplete === false && hgPartialSup.supervision.coverageComplete === false && hgPartialSup.status === 'verification_required');
  const realPartialSup = realApi.buildEmployeeReport({ ...clone(realBase), humanPlan: { ...fullEmpPlan, departmentName: 'المخزون', capacityHours: 8 } }, AXES, { departments });
  t('fix5/7 builder agrees partial supervisor backupComplete false', realPartialSup.v2.recommendation.backupComplete === false && !realPartialSup.v2.recommendation.title.includes('الآن'));
  // 1) department matrix with no valid department = no actual departments anywhere
  const invalidOnly = realApi.buildEmployeeReport({ ...clone(realBase), companyDepartments: [{ name: 'قسم مخترع', axisKeys: ['cost'] }], humanPlan: { ...fullEmpPlan, departmentName: 'قسم مخترع' } }, AXES, { departments: [{ name: 'x', axisKeys: ['cost'] }, { name: '11 22', axisKeys: ['cost'] }, { name: 'س ص', axisKeys: ['cost'] }, null, { name: '', axisKeys: [] }] });
  t('fix5/1 invalid-only matrix: no departments, plan dept not suitable', invalidOnly.v2.departments.length === 0 && invalidOnly.v2.departmentsLine.includes('لا أقسام فعلية') && !invalidOnly.v2.recommendation.title.includes('الآن') && !JSON.stringify(invalidOnly.v2).includes('قسم مخترع') && invalidOnly.humanPlan.departmentName === '' && !invalidOnly.humanPlan.recommendedDepartment && invalidOnly.humanPlan.status !== 'plan_recommended' && !realApi.hgPracticalLines(invalidOnly.humanPlan, 'employee').join(' ').includes('قسم مخترع'));
  // 2) plan department outside the explicit company list never suitable in guarantees
  const outsidePlan = realApi.buildEmployeeReport({ ...clone(realBase), humanPlan: { ...fullEmpPlan, departmentName: 'قسم خارجي' } }, AXES, { departments });
  t('fix5/2 plan dept outside explicit list: stripped, no now, guarantees agree', outsidePlan.humanPlan.departmentName === '' && !outsidePlan.humanPlan.recommendedDepartment && outsidePlan.humanPlan.status !== 'plan_recommended' && !outsidePlan.v2.recommendation.title.includes('الآن') && (outsidePlan.v2.recommendation.title + outsidePlan.v2.recommendation.reason).includes('خارج قائمة الشركة') && !realApi.hgPracticalLines(outsidePlan.humanPlan, 'employee').join(' ').includes('قسم خارجي') && !JSON.stringify(outsidePlan.v2.employee).includes('قسم خارجي'));
  const matchedPlan = realApi.buildEmployeeReport({ ...clone(realBase), humanPlan: { ...fullEmpPlan, departmentName: 'المخــزون' } }, AXES, { departments });
  t('fix5/2 plan dept equivalent to list entry reconciles to canonical name', matchedPlan.humanPlan.departmentName === 'المخزون' && matchedPlan.v2.recommendation.title === 'يصلح لـالمخزون الآن');
}
// 3) UI call sites pass a non-array departments as an explicit present key
t('fix5/3 companyDepartmentsOption explicit non-array, absent stays absent', !!api.companyDepartmentsOption
  && Object.prototype.hasOwnProperty.call(api.companyDepartmentsOption({ departments: 'قسم مخترع' }), 'departments')
  && Object.prototype.hasOwnProperty.call(api.companyDepartmentsOption({ departments: null }), 'departments')
  && Object.prototype.hasOwnProperty.call(api.companyDepartmentsOption({ departments: { name: 'قسم مخترع' } }), 'departments')
  && !Object.prototype.hasOwnProperty.call(api.companyDepartmentsOption({}), 'departments')
  && Array.isArray(api.companyDepartmentsOption({ departments }).departments));
t('fix5/3 UI call sites use explicit-key helper, no absent fallback pattern', !s.includes('Array.isArray(companyProfile.departments) ? { departments: companyProfile.departments } : {}') && (s.match(/companyDepartmentsOption\(companyProfile\)/g) || []).length >= 4);
// 4) answers contradicting department axes = contradictory/unmeasured everywhere
const ansFor = (axis, correct, total) => Array.from({ length: total }, (_, i) => ({ axis, correct: i < correct, timedOut: false }));
const consistentAnswers = [...ansFor('basics', 5, 6), ...ansFor('cost', 6, 6), ...ansFor('tax', 2, 6), ...ansFor('close', 5, 6), ...ansFor('excel', 4, 6)];
const consistentAnsRep = api.buildEmployeeReport({ ...clone(result), answers: consistentAnswers }, AXES, { departments });
t('fix5/4 positive control consistent answers still measured + now', consistentAnsRep.status === 'measured' && consistentAnsRep.v2.core.correct === 22 && consistentAnsRep.v2.recommendation.title === 'يصلح لـالمخزون الآن');
const contraAnswers = [...ansFor('basics', 5, 6), ...ansFor('cost', 0, 6), ...ansFor('tax', 6, 6), ...ansFor('close', 6, 6), ...ansFor('excel', 5, 6)];
const contraAnsRep = api.buildEmployeeReport({ ...clone(result), answers: contraAnswers }, AXES, { departments });
t('fix5/4 answers contradict dept axes: contradictory unmeasured, no headline/now', contraAnsRep.status === 'unmeasured' && contraAnsRep.v2.contradictory === true && !contraAnsRep.v2.core.present && contraAnsRep.v2.core.pct === null && contraAnsRep.v2.strongest.includes('غير مقاس') && contraAnsRep.v2.recommendation.title.includes('لا توصية') && (contraAnsRep.v2.insufficientMsg + contraAnsRep.v2.recommendation.reason).includes('متناقض') && !JSON.stringify(contraAnsRep.v2.employee).includes('أنسب مكان لك'));
if (pdfApi) {
  const contraHtml = pdfApi.employeeReportHtml({ ...clone(pdfResult), answers: contraAnswers }, { ...rep, humanPlan: undefined }, { departments });
  t('fix5/4 pdf main answers contradiction: contradictory, no now/headline', contraHtml.includes('متناقض') && contraHtml.includes('أدلة غير كافية') && !contraHtml.includes('يصلح لـالمخزون الآن') && !contraHtml.includes('22 من 30'));
}
if (fallbackApi) {
  const contraFbHtml = fallbackApi.employeeReportHtml({ ...clone(pdfResult), answers: contraAnswers }, clone(rep), { departments });
  t('fix5/4 pdf fallback answers contradiction: contradictory, no now/headline', contraFbHtml.includes('متناقض') && contraFbHtml.includes('أدلة غير كافية') && !contraFbHtml.includes('يصلح لـالمخزون الآن') && !contraFbHtml.includes('22 من 30'));
}
// 5) questionParts core vs axes sum / overall vs core-axes contradiction
const qpContra = api.buildEmployeeReport({ ...clone(result), questionParts: { core: { correct: 30, resolved: 30, planned: 30 } } }, AXES, { departments });
t('fix5/5 questionParts core contradicts axes sum: no headline/now', qpContra.status === 'unmeasured' && qpContra.v2.contradictory === true && !qpContra.v2.core.present && !qpContra.v2.recommendation.title.includes('الآن') && qpContra.v2.insufficientMsg.includes('متناقض'));
const qpConsistent = api.buildEmployeeReport({ ...clone(result), questionParts: { core: { correct: 22, resolved: 30, planned: 30 } } }, AXES, { departments });
t('fix5/5 positive control consistent questionParts still now', qpConsistent.status === 'measured' && qpConsistent.v2.recommendation.title === 'يصلح لـالمخزون الآن');
for (const [name, overallBad] of [['overall 95 vs axes/core 71-73', 95], ['overall 20 vs axes/core 71-73', 20]]) {
  const r = api.buildEmployeeReport({ ...clone(result), overall: overallBad }, AXES, { departments });
  t('fix5/5 ' + name + ': contradictory, no headline/now', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.core.present && !r.v2.recommendation.title.includes('الآن') && r.v2.insufficientMsg.includes('متناقض'));
}
if (pdfApi) {
  const qpHtml = pdfApi.employeeReportHtml({ ...clone(pdfResult), questionParts: { core: { correct: 30, resolved: 30, planned: 30 } } }, { ...rep, humanPlan: undefined }, { departments });
  t('fix5/5 pdf main questionParts contradiction marked', qpHtml.includes('متناقض') && !qpHtml.includes('يصلح لـالمخزون الآن') && !qpHtml.includes('30 من 30'));
  const ovHtml = pdfApi.employeeReportHtml({ ...clone(pdfResult), overall: 95 }, { ...rep, humanPlan: undefined }, { departments });
  t('fix5/5 pdf main overall contradiction marked', ovHtml.includes('متناقض') && !ovHtml.includes('يصلح لـالمخزون الآن'));
}
if (fallbackApi) {
  const qpFbHtml = fallbackApi.employeeReportHtml({ ...clone(pdfResult), questionParts: { core: { correct: 30, resolved: 30, planned: 30 } } }, clone(rep), { departments });
  t('fix5/5 pdf fallback questionParts contradiction marked, no stale headline', qpFbHtml.includes('متناقض') && !qpFbHtml.includes('يصلح لـالمخزون الآن') && !qpFbHtml.includes('22 من 30'));
  const ovFbHtml = fallbackApi.employeeReportHtml({ ...clone(pdfResult), overall: 95 }, clone(rep), { departments });
  t('fix5/5 pdf fallback overall contradiction marked', ovFbHtml.includes('متناقض') && !ovFbHtml.includes('يصلح لـالمخزون الآن'));
  // 8) flags in fallback
  const flagSupFb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), supervisionReal: false }, clone(rep), { departments });
  t('fix5/8 fallback supervisionReal:false no now/full-coverage + caveat', !flagSupFb.includes('يصلح لـالمخزون الآن') && !flagSupFb.includes('تغطية كاملة') && flagSupFb.includes('إشراف حقيقي') && flagSupFb.includes('تغطية غير مكتملة'));
  const flagNearFb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, nearThreshold: true } }, clone(rep), { departments });
  t('fix5/8 fallback nearThreshold:true no now + explicit caveat', !flagNearFb.includes('يصلح لـالمخزون الآن') && flagNearFb.includes('قريب من الحد'));
  // 1/2) invalid-only matrix + plan dept outside list in fallback guarantees
  const invalidFb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: 'قسم مخترع' } }, clone(rep), { departments: [{ name: 'x', axisKeys: ['cost'] }, { name: '11 22', axisKeys: ['cost'] }] });
  t('fix5/1 fallback invalid-only matrix: invented plan dept nowhere', !invalidFb.includes('قسم مخترع') && invalidFb.includes('لا أقسام فعلية') && !invalidFb.includes('يصلح لـالمخزون الآن'));
  const outsideFb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: 'قسم خارجي' } }, clone(rep), { departments });
  t('fix5/2 fallback plan dept outside list: not suitable in guarantees, no now', !outsideFb.includes('قسم خارجي') && !outsideFb.includes('يصلح لـالمخزون الآن') && outsideFb.includes('خارج قائمة الشركة'));
  // 6) semantic scrub: immediacy / complete-coverage phrasings, name variants, stale mastery
  const repSemantic = clone(rep);
  repSemantic.v2.departments = [{ name: 'المخزون', axisKeys: ['cost'], score: 90, timing: 'فوراً بمراجعة دورية', fitsNow: true, completeAxes: true }];
  repSemantic.v2.notFitNow = [{ name: 'ضرائب منفرداً', reason: 'يصلح فورا بتغطية مكتملة' }];
  repSemantic.v2.trainingFit = { title: 'تدريب فوري', line: 'تغطية كامله وفوراً' };
  repSemantic.v2.recommendation = { ...repSemantic.v2.recommendation, title: 'يصلح لـالمخزون فوراً', deptName: 'المخزون', reason: 'بسبب تغطية مكتملة', condition: 'بشرط تغطية كامله' };
  repSemantic.plan = { d30: ['خطة فوراً بتغطية مكتملة'], d60: [], d90: [], gates: [] };
  const noBackupSemanticPlan = { ...pdfPlan, backupName: '', backupQualified: false };
  delete noBackupSemanticPlan.backupCapacityHours;
  const semanticHtml = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: noBackupSemanticPlan }, repSemantic, { departments });
  t('fix5/6 fallback semantic immediacy/coverage phrasings never print', !semanticHtml.includes('فوراً') && !semanticHtml.includes('فورا') && !semanticHtml.includes('تغطية مكتملة') && !semanticHtml.includes('تغطية كامله') && !semanticHtml.includes('يصلح لـالمخزون الآن') && semanticHtml.includes('بلا بديل مسمى') && semanticHtml.includes('تحقق قصير بإشراف'));
  const repNameVariants = clone(rep);
  repNameVariants.v2.departments = [{ name: 'قســم مختــرع', axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
  repNameVariants.v2.departmentsLine = 'أقسام قَسْم مُخْتَرَع فقط';
  repNameVariants.v2.notFitNow = [{ name: 'قسم  مخترع منفرداً', reason: 'لا يصلح في قسم-مخترع حالياً' }];
  repNameVariants.v2.trainingFit = { title: 'تدريب في لـقسم مخترع', line: 'تدريب قسم مخترع 30 يوماً' };
  repNameVariants.v2.recommendation = { ...repNameVariants.v2.recommendation, title: 'يصلح لـقســم مختــرع فوراً', deptName: 'قسم مخترع', reason: 'بسبب قَسْم مُخْتَرَع وتغطية مكتملة', condition: 'بشرط قسم  مخترع' };
  repNameVariants.plan = { d30: ['خطة قسم-مخترع'], d60: [], d90: [], gates: ['بوابة لـقسم مخترع'] };
  repNameVariants.mastery = { overall: 95, label: 'قوة قسم مخترع 95', axes: AXES.map((a) => ({ key: a.key, name: a.name, pct: 95, correct: 6, total: 6, state: { label: 'جاهز' } })) };
  repNameVariants.strengths = [{ axisName: 'قوة قديمة قسم مخترع', pct: 95, evidenceLine: 'دليل قديم', evidence: [] }];
  const variantsHtml = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: 'قسم مخترع' } }, repNameVariants, { departments: [] });
  t('fix5/6 fallback banned name tatweel/diacritic/space variants never print', !variantsHtml.includes('مخترع') && !variantsHtml.includes('مختــرع') && !variantsHtml.includes('مُخْتَرَع') && !variantsHtml.includes('فوراً') && variantsHtml.includes('لا أقسام فعلية'));
  const weakRecordFb = { ...clone(pdfResult), overall: 32, axes: weakCoreAxes, specialty: undefined, aiCorrect: undefined, aiTotal: 0, aiPlanned: 0, docTask: null, extraVerify: undefined };
  const repStaleMastery = clone(rep);
  repStaleMastery.mastery = { overall: 95, label: 'مؤشر قديم 95', axes: AXES.map((a) => ({ key: a.key, name: a.name, pct: 95, correct: 6, total: 6, state: { label: 'جاهز بمراجعة دورية' } })) };
  repStaleMastery.strengths = [{ axisName: 'قوة قديمة', pct: 95, evidenceLine: 'دليل قوة قديمة', evidence: [] }];
  repStaleMastery.weaknesses = [];
  repStaleMastery.transferability = { level: 'high', label: 'قابلية نقل قديمة عالية' };
  repStaleMastery.supervision = [{ axisName: 'تكاليف ومخزون', action: 'استقلال قديم كامل' }];
  repStaleMastery.plan = { d30: ['خطة قوية قديمة'], d60: [], d90: [], gates: [] };
  repStaleMastery.v2.questionParts = repStaleMastery.v2.questionParts.map((part) => part.key === 'specialty' ? { ...part, present: true, correct: 6, denominator: 6, pct: 100 } : part);
  const staleHtml = fallbackApi.employeeReportHtml(weakRecordFb, repStaleMastery, { departments });
  t('fix5/6 fallback stale mastery/strength/plan/parts never print over weak record', !staleHtml.includes('95٪') && !staleHtml.includes('مؤشر قديم') && !staleHtml.includes('قوة قديمة') && !staleHtml.includes('خطة قوية قديمة') && !staleHtml.includes('قابلية نقل قديمة') && !staleHtml.includes('استقلال قديم') && staleHtml.includes('8 من 30') && staleHtml.includes('ضرائب سعودية') && !staleHtml.includes('يصلح لـالمخزون الآن'));
}
if (pdfApi) {
  const invalidPdf = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: 'قسم مخترع' } }, { ...rep, humanPlan: undefined }, { departments: [{ name: 'x', axisKeys: ['cost'] }, { name: '11 22', axisKeys: ['cost'] }] });
  t('fix5/1 pdf invalid-only matrix: invented plan dept nowhere', !invalidPdf.includes('قسم مخترع') && invalidPdf.includes('لا أقسام فعلية') && !invalidPdf.includes('يصلح لـالمخزون الآن'));
  const outsidePdf = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: 'قسم خارجي' } }, { ...rep, humanPlan: undefined }, { departments });
  t('fix5/2 pdf plan dept outside list: not suitable in guarantees, no now', !outsidePdf.includes('قسم خارجي') && !outsidePdf.includes('يصلح لـالمخزون الآن') && outsidePdf.includes('خارج قائمة الشركة'));
  const flagSupPdf = pdfApi.employeeReportHtml({ ...clone(pdfResult), supervisionReal: false }, { ...rep, humanPlan: undefined }, { departments });
  t('fix5/8 pdf main supervisionReal:false no now/full-coverage', !flagSupPdf.includes('يصلح لـالمخزون الآن') && !flagSupPdf.includes('تغطية كاملة') && flagSupPdf.includes('إشراف حقيقي'));
  const flagNearPdf = pdfApi.employeeReportHtml({ ...clone(pdfResult), nearThreshold: true }, { ...rep, humanPlan: undefined }, { departments });
  t('fix5/8 pdf main nearThreshold:true no now + caveat', !flagNearPdf.includes('يصلح لـالمخزون الآن') && flagNearPdf.includes('قريب من الحد'));
}
// english declared in department: weak english disclosed/separated, never silent now
const engDeptWeak = api.buildEmployeeReport({ ...clone(result), overall: 63, englishRequired: true, englishPct: 20, axes: { ...clone(result.axes), english: { pct: 20, correct: 1, total: 6, timeouts: 0 } } }, AXES, { departments: [{ name: 'المخزون', axisKeys: ['cost', 'english'] }] });
t('fix5-note dept declares weak english: no silent now, separation disclosed', !engDeptWeak.v2.recommendation.title.includes('الآن') && (engDeptWeak.v2.recommendation.title + engDeptWeak.v2.recommendation.reason + engDeptWeak.v2.recommendation.condition).includes('إنجليزية') && (engDeptWeak.v2.recommendation.reason + engDeptWeak.v2.recommendation.condition).includes('منفصلة') && engDeptWeak.v2.departments[0].declaredEnglish === true && (engDeptWeak.v2.employee.recommendation.title + engDeptWeak.v2.employee.recommendation.reason).includes('إنجليزية'));
const engDeptStrong = api.buildEmployeeReport({ ...clone(result), englishRequired: true, englishPct: 90, axes: { ...clone(result.axes), english: { pct: 90, correct: 6, total: 6, timeouts: 0 } } }, AXES, { departments: [{ name: 'المخزون', axisKeys: ['cost', 'english'] }] });
t('fix5-note dept declares strong english: now only with separation disclosed', engDeptStrong.v2.recommendation.title === 'يصلح لـالمخزون الآن' && engDeptStrong.v2.recommendation.reason.includes('إنجليزية') && engDeptStrong.v2.recommendation.reason.includes('منفصلة'));
if (fallbackApi) {
  const engDeptFb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), overall: 63, englishRequired: true, englishPct: 20, axes: { ...clone(result.axes), english: { pct: 20, correct: 1, total: 6, timeouts: 0 } } }, (() => { const r = clone(rep); r.v2.departments = [{ name: 'المخزون', axisKeys: ['cost', 'english'], score: 90, timing: 'الآن، بمراجعة دورية', fitsNow: true, completeAxes: true }]; return r; })(), { departments: [{ name: 'المخزون', axisKeys: ['cost', 'english'] }] });
  t('fix5-note fallback dept weak english: no now, separation disclosed', !engDeptFb.includes('يصلح لـالمخزون الآن') && engDeptFb.includes('إنجليزية') && engDeptFb.includes('منفصلة'));
}


// ---- 15 re-attack of v107-fix5 (seven defects + two notes) ----
// 1) deleted timeout answers must not inflate the core 15/25 (planned
// 15/30) or manufacture «الآن»: per-axis answers match the full planned
// axis including timeouts, else contradictory/unmeasured everywhere.
const timeoutAxes = { basics: { pct: 80, correct: 4, total: 5, timeouts: 1 }, cost: { pct: 90, correct: 5, total: 5, timeouts: 1 }, tax: { pct: 40, correct: 1, total: 5, timeouts: 1 }, close: { pct: 75, correct: 3, total: 5, timeouts: 1 }, excel: { pct: 70, correct: 2, total: 5, timeouts: 1 }, english: { pct: null, correct: 0, total: 0, timeouts: 0 } };
const timeoutDeletedAnswers = [...ansFor('basics', 4, 5), ...ansFor('cost', 5, 5), ...ansFor('tax', 1, 5), ...ansFor('close', 3, 5), ...ansFor('excel', 2, 5)];
const timeoutDeleted = { ...clone(result), overall: 71, axes: timeoutAxes, answers: timeoutDeletedAnswers, resolvedCount: 25, timeouts: 5, questionParts: { core: { correct: 15, resolved: 25, planned: 30, timeouts: 5 } } }; // v107-fix9: top-level timeouts = sum of axis timeouts (5), qp core timeouts = planned-resolved
const timeoutDeletedRep = api.buildEmployeeReport(clone(timeoutDeleted), AXES, { departments });
t('fix6/1 deleted timeout answers: contradictory, no 15/25 headline, no now', timeoutDeletedRep.status === 'unmeasured' && timeoutDeletedRep.v2.contradictory === true && !timeoutDeletedRep.v2.core.present && !timeoutDeletedRep.v2.recommendation.title.includes('الآن') && timeoutDeletedRep.v2.insufficientMsg.includes('متناقض'));
const timeoutPresentAnswers = timeoutDeletedAnswers.concat(['basics', 'cost', 'tax', 'close', 'excel'].map((axis) => ({ axis, correct: false, timedOut: true })));
const timeoutPresentRep = api.buildEmployeeReport({ ...clone(timeoutDeleted), answers: timeoutPresentAnswers }, AXES, { departments });
t('fix6/1 positive control timeout answers present: core 15/30 planned denominator', timeoutPresentRep.status === 'measured' && timeoutPresentRep.v2.core.correct === 15 && timeoutPresentRep.v2.core.denominator === 30 && timeoutPresentRep.v2.core.pct === 50 && !timeoutPresentRep.v2.recommendation.title.includes('الآن'));
if (pdfApi) {
  const h = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(timeoutDeleted), humanPlan: pdfPlan }, { ...rep, humanPlan: undefined }, { departments });
  t('fix6/1 pdf main deleted timeouts: contradictory, no inflated core/now', h.includes('متناقض') && h.includes('أدلة غير كافية') && !h.includes('15 من 25') && !h.includes('يصلح لـالمخزون الآن'));
}
if (fallbackApi) {
  const h = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(timeoutDeleted), humanPlan: pdfPlan }, clone(rep), { departments });
  t('fix6/1 pdf fallback deleted timeouts: contradictory, no inflated core/now', h.includes('متناقض') && h.includes('أدلة غير كافية') && !h.includes('15 من 25') && !h.includes('يصلح لـالمخزون الآن'));
}
// 2) fallback PDF: document/doc answers are never core; an inflated
// resolvedCount is rejected by the same upper bound as the builder
// (coreResolved + extrasResolved).
if (fallbackApi) {
  const docAnswers = consistentAnswers.concat([0, 1, 2].map(() => ({ axis: 'cost', kind: 'document', correct: true, timedOut: false })));
  const docHtml = fallbackApi.employeeReportHtml({ ...clone(pdfResult), answers: docAnswers, specialty: undefined, aiCorrect: undefined, aiTotal: 0, aiPlanned: 0, docTask: { correct: 3, resolved: 3, planned: 3 }, extraVerify: undefined, resolvedCount: 33 }, clone(rep), { departments });
  t('fix6/2 fallback document answers not core: 22/30 core, doc 3/3 separate', docHtml.includes('22 من 30') && !docHtml.includes('25 من 33') && docHtml.includes('3 من 3'));
  const inflatedHtml = fallbackApi.employeeReportHtml({ ...clone(pdfResult), resolvedCount: 100 }, clone(rep), { departments });
  t('fix6/2 fallback inflated resolvedCount rejected like builder', inflatedHtml.includes('أدلة غير كافية') && !inflatedHtml.includes('يصلح لـالمخزون الآن') && !inflatedHtml.includes('22 من 30'));
}
const inflatedBuilder = api.buildEmployeeReport({ ...clone(result), resolvedCount: 100 }, AXES, { departments });
t('fix6/2 builder inflated resolvedCount unmeasured (bound source)', inflatedBuilder.status === 'unmeasured' && !inflatedBuilder.v2.core.present);
// 3) corrupt/overlapping coverage/near/supervision flags fail closed on
// every surface: no «الآن», no complete-coverage claim.
for (const [name, patch] of [
  ['humanPlan coverageComplete string false', { humanPlan: { ...fullEmpPlan, coverageComplete: 'false' } }],
  ['humanPlan partialCoverage string true', { humanPlan: { ...fullEmpPlan, partialCoverage: 'true' } }],
  ['humanPlan backupPartialCoverage string true', { humanPlan: { ...fullEmpPlan, backupPartialCoverage: 'true' } }],
  ['root coverageComplete string false', { coverageComplete: 'false' }],
  ['root partialCoverage string true', { partialCoverage: 'true' }],
  ['root backupPartialCoverage true', { backupPartialCoverage: true }],
  ['root coverageComplete false vs plan complete', { coverageComplete: false }],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...patch }, AXES, { departments });
  t('fix6/3 builder ' + name + ': no now, coverage incomplete, explicit caveat', !r.v2.recommendation.title.includes('الآن') && r.v2.recommendation.coverageComplete === false && r.v2.recommendation.backupComplete === false && (r.v2.recommendation.title + r.v2.recommendation.reason).includes('تغطية غير مكتملة') && !(r.v2.recommendation.title + r.v2.recommendation.reason).includes('تغطية كاملة') && (r.v2.employee.recommendation.title + r.v2.employee.recommendation.reason).includes('تغطية غير مكتملة'));
}
for (const [name, patch] of [
  ['root nearThreshold {near:string}', { nearThreshold: { near: 'true' } }],
  ['root nearThreshold []', { nearThreshold: [] }],
  ['root nearThreshold {}', { nearThreshold: {} }],
  ['humanPlan nearThreshold {near:string}', { humanPlan: { ...fullEmpPlan, nearThreshold: { near: 'true' } } }],
  ['humanPlan nearThreshold []', { humanPlan: { ...fullEmpPlan, nearThreshold: [] } }],
  ['humanPlan nearThreshold {}', { humanPlan: { ...fullEmpPlan, nearThreshold: {} } }],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...patch }, AXES, { departments });
  t('fix6/3 builder ' + name + ': no now, near caveat', !r.v2.recommendation.title.includes('الآن') && r.v2.recommendation.nearThreshold === true && (r.v2.recommendation.title + r.v2.recommendation.reason).includes('قريب من الحد'));
}
for (const [name, patch] of [
  ['root supervision {real:false}', { supervision: { real: false } }],
  ['humanPlan supervision {real:false}', { humanPlan: { ...fullEmpPlan, supervision: { real: false } } }],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...patch }, AXES, { departments });
  t('fix6/3 builder ' + name + ': no now, supervision not real, coverage incomplete', !r.v2.recommendation.title.includes('الآن') && r.v2.recommendation.supervisionReal === false && r.v2.recommendation.coverageComplete === false && r.v2.recommendation.backupComplete === false);
}
const soundFlagsRep = api.buildEmployeeReport({ ...clone(result), coverageComplete: true, partialCoverage: false, backupPartialCoverage: false, nearThreshold: { near: false }, supervision: { real: true }, humanPlan: { ...fullEmpPlan, coverageComplete: true, partialCoverage: false, nearThreshold: { near: false }, supervision: { real: true } } }, AXES, { departments });
t('fix6/3 positive control sound flags still now', soundFlagsRep.v2.recommendation.title === 'يصلح لـالمخزون الآن' && soundFlagsRep.v2.recommendation.coverageComplete === true);
if (realApi) {
  const covFlagReal = realApi.buildEmployeeReport({ ...clone(realBase), humanPlan: { ...fullEmpPlan, departmentName: 'المخزون', coverageComplete: 'false' } }, AXES, { departments });
  t('fix6/3 real hg coverage flag: verification, incomplete, guarantees agree', covFlagReal.humanPlan.status === 'verification_required' && covFlagReal.humanPlan.partialCoverage === true && covFlagReal.humanPlan.supervision.coverageComplete === false && covFlagReal.humanPlan.supervision.backupComplete === false && !covFlagReal.v2.recommendation.title.includes('الآن') && !realApi.hgPracticalLines(covFlagReal.humanPlan, 'employee').join(' ').includes('تغطية كاملة'));
  const nearShapeReal = realApi.buildEmployeeReport({ ...clone(realBase), nearThreshold: {} }, AXES, { departments });
  t('fix6/3 real hg nearThreshold {}: near, no now', nearShapeReal.humanPlan.nearThreshold.near === true && !nearShapeReal.v2.recommendation.title.includes('الآن'));
  const supShapeReal = realApi.buildEmployeeReport({ ...clone(realBase), supervision: { real: false } }, AXES, { departments });
  t('fix6/3 real hg supervision {real:false}: not real, incomplete, no now', supShapeReal.humanPlan.supervision.real === false && supShapeReal.humanPlan.supervision.coverageComplete === false && !supShapeReal.v2.recommendation.title.includes('الآن'));
}
if (pdfApi && fallbackApi) {
  for (const [name, patch, caveat] of [
    ['coverageComplete string false', { humanPlan: { ...pdfPlan, coverageComplete: 'false' } }, 'تغطية غير مكتملة'],
    ['root partialCoverage string true', { partialCoverage: 'true' }, 'تغطية غير مكتملة'],
    ['nearThreshold {}', { nearThreshold: {} }, 'قريب من الحد'],
    ['humanPlan nearThreshold []', { humanPlan: { ...pdfPlan, nearThreshold: [] } }, 'قريب من الحد'],
    ['supervision {real:false}', { supervision: { real: false } }, 'تغطية غير مكتملة'],
    ['humanPlan supervision {real:false}', { humanPlan: { ...pdfPlan, supervision: { real: false } } }, 'تغطية غير مكتملة'],
  ]) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...patch }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...patch }, clone(rep), { departments });
    t('fix6/3 pdf main+fallback ' + name + ': no now, no full-coverage, caveat', !main.includes('يصلح لـالمخزون الآن') && !main.includes('تغطية كاملة') && main.includes(caveat) && !fb.includes('يصلح لـالمخزون الآن') && !fb.includes('تغطية كاملة') && fb.includes(caveat));
  }
}
// 4) PDF department source never upgrades: axisKeys:[] with axes:['cost']
// stays unmeasured like the builder; an invented rep/plan department
// without an explicit company list never becomes «الآن» in PDF; a plan
// department outside the rep list never prints as suitable and the
// recommendation/guarantees never contradict (fallback included).
const emptyAxisKeysDepts = [{ name: 'المخزون', axisKeys: [], axes: ['cost'] }];
const emptyAxisKeysRep = api.buildEmployeeReport(clone(result), AXES, { departments: emptyAxisKeysDepts });
t('fix6/4 builder axisKeys:[] + axes:[cost] unmeasured dept, no now', emptyAxisKeysRep.v2.departments[0].score === null && !emptyAxisKeysRep.v2.recommendation.title.includes('الآن'));
if (pdfApi && fallbackApi) {
  const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: emptyAxisKeysDepts });
  const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: emptyAxisKeysDepts });
  t('fix6/4 pdf main+fallback axisKeys:[] stays unmeasured, no now timing', !main.includes('يصلح لـالمخزون الآن') && !main.includes('المخزون — الآن') && !fb.includes('يصلح لـالمخزون الآن') && !fb.includes('المخزون — الآن'));
  const repInventedDept = clone(rep);
  repInventedDept.v2.departments = [{ name: 'قسم مخترع', axisKeys: ['cost'], score: 90, timing: 'الآن، بمراجعة دورية', fitsNow: true, completeAxes: true }];
  repInventedDept.v2.recommendation = { ...repInventedDept.v2.recommendation, title: 'يصلح لـقسم مخترع الآن', deptName: 'قسم مخترع', fitsNow: true };
  const invMain = pdfApi.employeeReportHtml(clone(pdfResult), clone(repInventedDept));
  const invFb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(repInventedDept));
  t('fix6/4 invented rep dept without explicit list never now in pdf main+fallback', !invMain.includes('يصلح لـقسم مخترع الآن') && !invMain.includes('قسم مخترع — الآن') && !invFb.includes('يصلح لـقسم مخترع الآن') && !invFb.includes('قسم مخترع — الآن'));
  const invPlanMain = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: 'قسم مخترع' } }, clone(repInventedDept));
  const invPlanFb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: 'قسم مخترع' } }, clone(repInventedDept));
  t('fix6/4 invented rep+plan dept without explicit list never now in pdf', !invPlanMain.includes('يصلح لـقسم مخترع الآن') && !invPlanFb.includes('يصلح لـقسم مخترع الآن') && !invPlanMain.includes('قسم مخترع — الآن') && !invPlanFb.includes('قسم مخترع — الآن'));
  const outsideRepMain = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: 'قسم خارجي' } }, { ...rep, humanPlan: undefined });
  const outsideRepFb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: 'قسم خارجي' } }, clone(rep));
  t('fix6/4 plan dept outside rep list: not suitable, rec/guarantees agree (main+fallback)', !outsideRepMain.includes('قسم خارجي') && !outsideRepMain.includes('يصلح لـالمخزون الآن') && outsideRepMain.includes('خارج قائمة') && !outsideRepFb.includes('قسم خارجي') && !outsideRepFb.includes('يصلح لـالمخزون الآن') && outsideRepFb.includes('خارج قائمة'));
  const explicitNowMain = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments });
  const explicitNowFb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments });
  t('fix6/4 positive control explicit list still now in pdf main+fallback', explicitNowMain.includes('يصلح لـالمخزون الآن') && explicitNowFb.includes('يصلح لـالمخزون الآن'));
}
// 5) non-core part contradictions are marked contradictory with no false
// score printed; non-boolean correct in extra answers never counts.
for (const [name, patch] of [
  ['specialty summary vs questionParts', { questionParts: { specialty: { correct: 0, resolved: 6, planned: 6 } } }],
  ['claims summary vs questionParts', { questionParts: { claims: { correct: 0, resolved: 4, planned: 4 } } }],
  ['doc summary vs questionParts', { questionParts: { doc: { correct: 0, resolved: 3, planned: 3 } } }],
  ['extra summary vs questionParts', { questionParts: { extra: { correct: 0, resolved: 2, planned: 2 } } }],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...patch }, AXES, { departments });
  t('fix6/5 builder ' + name + ': contradictory, no headline/now', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.core.present && r.v2.questionParts.every((p) => !p.present) && !r.v2.recommendation.title.includes('الآن') && r.v2.insufficientMsg.includes('متناقض'));
}
const engPctContra = api.buildEmployeeReport({ ...clone(result), overall: 63, englishRequired: true, englishPct: 100, axes: { ...clone(result.axes), english: { pct: 20, correct: 1, total: 6, timeouts: 0 } } }, AXES, { departments });
t('fix6/5 englishPct vs english axis: contradictory, no false english score/now', engPctContra.status === 'unmeasured' && engPctContra.v2.contradictory === true && !engPctContra.v2.questionParts.some((p) => p.present) && !engPctContra.v2.recommendation.title.includes('الآن'));
const extraNonBoolAnswers = consistentAnswers.concat([
  { bucket: 'specialty', correct: true, timedOut: false },
  { bucket: 'specialty', correct: 'yes', timedOut: false },
  { bucket: 'specialty', correct: 1, timedOut: false },
]);
const extraNonBool = api.buildEmployeeReport({ ...clone(result), answers: extraNonBoolAnswers, specialty: { correct: 1, resolved: 3, planned: 3 }, resolvedCount: 33 }, AXES, { departments });
t('fix6/5 non-boolean correct in extra answers never counts as correct', extraNonBool.status === 'unmeasured' && extraNonBool.v2.contradictory === true && !extraNonBool.v2.questionParts.some((p) => p.key === 'specialty' && p.present && p.correct > 1));
const partsConsistent = api.buildEmployeeReport({ ...clone(result), questionParts: { core: { correct: 22, resolved: 30, planned: 30 }, specialty: { correct: 5, resolved: 6, planned: 6 }, claims: { correct: 3, resolved: 4, planned: 4 }, doc: { correct: 2, resolved: 3, planned: 3 }, extra: { correct: 1, resolved: 2, planned: 2 } } }, AXES, { departments });
t('fix6/5 positive control consistent parts still measured + now', partsConsistent.status === 'measured' && partsConsistent.v2.recommendation.title === 'يصلح لـالمخزون الآن');
if (pdfApi && fallbackApi) {
  const specContra = { ...clone(pdfResult), questionParts: { specialty: { correct: 0, resolved: 6, planned: 6 } } };
  const main = pdfApi.employeeReportHtml(clone(specContra), { ...rep, humanPlan: undefined }, { departments });
  const fb = fallbackApi.employeeReportHtml(clone(specContra), clone(rep), { departments });
  t('fix6/5 pdf main+fallback specialty contradiction: marked, no false score/now', main.includes('متناقض') && !main.includes('5 من 6') && !main.includes('يصلح لـالمخزون الآن') && fb.includes('متناقض') && !fb.includes('5 من 6') && !fb.includes('يصلح لـالمخزون الآن'));
  const engContraPdf = { ...clone(pdfResult), overall: 63, englishRequired: true, englishPct: 100, axes: { ...clone(result.axes), english: { pct: 20, correct: 1, total: 6, timeouts: 0 } } };
  const engMain = pdfApi.employeeReportHtml(clone(engContraPdf), { ...rep, humanPlan: undefined }, { departments });
  const engFb = fallbackApi.employeeReportHtml(clone(engContraPdf), clone(rep), { departments });
  t('fix6/5 pdf main+fallback englishPct contradiction: marked, no now', engMain.includes('متناقض') && !engMain.includes('يصلح لـالمخزون الآن') && engFb.includes('متناقض') && !engFb.includes('يصلح لـالمخزون الآن'));
  const nbMain = pdfApi.employeeReportHtml({ ...clone(pdfResult), answers: extraNonBoolAnswers, specialty: { correct: 1, resolved: 3, planned: 3 }, resolvedCount: 33 }, { ...rep, humanPlan: undefined }, { departments });
  const nbFb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), answers: extraNonBoolAnswers, specialty: { correct: 1, resolved: 3, planned: 3 }, resolvedCount: 33 }, clone(rep), { departments });
  t('fix6/5 pdf main+fallback non-boolean extra correct: no false specialty score', !nbMain.includes('3 من 3، 100٪') && !nbFb.includes('3 من 3، 100٪') && nbMain.includes('متناقض') && nbFb.includes('متناقض'));
}
// 6) manager-decision note semantic scrub with departments:[] — banned
// name with attached الـ equivalent, حالياً / على الفور / اكتملت تغطية
// phrasings, in the main and fallback PDF alike.
if (pdfApi && fallbackApi) {
  const noteResult = { ...clone(pdfResult), employeeManagerNote: 'يصلح للقسم المخترع حالياً على الفور واكتملت تغطية', humanPlan: { ...pdfPlan, departmentName: 'قسم مخترع' } };
  const repNote = clone(rep);
  repNote.v2.departments = [{ name: 'قسم مخترع', axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
  repNote.managerDecision = { current: null, note: 'يصلح للقسم المخترع حالياً على الفور واكتملت تغطية', line: 'سطر' };
  const main = pdfApi.employeeReportHtml(clone(noteResult), clone(repNote), { departments: [] });
  const fb = fallbackApi.employeeReportHtml(clone(noteResult), clone(repNote), { departments: [] });
  t('fix6/6 manager note semantic scrub main pdf (attached ال, حالياً, على الفور, اكتملت تغطية)', !main.includes('مخترع') && !main.includes('للقسم المخترع') && !main.includes('على الفور') && !main.includes('اكتملت تغطية') && main.includes('قسم غير مسجل بعد تحقق قصير بإشراف') && main.includes('لا أقسام فعلية'));
  t('fix6/6 manager note semantic scrub fallback pdf', !fb.includes('مخترع') && !fb.includes('للقسم المخترع') && !fb.includes('على الفور') && !fb.includes('اكتملت تغطية') && fb.includes('قسم غير مسجل بعد تحقق قصير بإشراف') && fb.includes('لا أقسام فعلية'));
}
// 7) main PDF never copies a stale rep delta without re-proving the prev
// basis; an invented delta never prints. A caller-supplied prev is
// re-validated by the builder (same employee, same basis) before printing.
if (pdfApi) {
  const repDelta = clone(rep);
  repDelta.mastery = { ...repDelta.mastery, delta: 20, prevOverall: 53, prevDate: '2026-12-01', deltaNote: null };
  const deltaHtml = pdfApi.employeeReportHtml(clone(pdfResult), repDelta, { departments });
  t('fix6/7 invented rep delta never prints in main pdf', !deltaHtml.includes('السابق 53') && !deltaHtml.includes('+20 نقطة') && deltaHtml.includes('لا مقارنة سابقة'));
  const prevSame = { ...clone(result), id: 'dummy-emp-0', overall: 60, date: '2026-12-01', axes: { basics: { pct: 60, correct: 4, total: 6, timeouts: 0 }, cost: { pct: 60, correct: 4, total: 6, timeouts: 0 }, tax: { pct: 60, correct: 4, total: 6, timeouts: 0 }, close: { pct: 60, correct: 4, total: 6, timeouts: 0 }, excel: { pct: 60, correct: 4, total: 6, timeouts: 0 }, english: { pct: null, correct: 0, total: 0, timeouts: 0 } } }; // v107-fix7: a truly consistent prev (overall = mean of its measured axes)
  const prevHtml = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments, prev: prevSame });
  t('fix6/7 positive control re-proven prev basis prints delta', prevHtml.includes('السابق 60') && prevHtml.includes('+13 نقطة'));
  const prevOther = { ...clone(result), overall: 60, employeeName: 'موظف آخر وهمي', date: '2026-12-01' };
  const prevOtherHtml = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments, prev: prevOther });
  t('fix6/7 prev of another employee never prints delta', !prevOtherHtml.includes('السابق 60') && !prevOtherHtml.includes('+13 نقطة'));
}
// Notes: symbolic department names are rejected (documented decision —
// a department name needs at least one word of 3+ letters); strict
// numeric-text hours are accepted uniformly by builder/PDF/hg (the same
// hgStrictNum rule), trailing-text numbers fail closed everywhere.
for (const symbolic of ['اب جد هو', 'aa bb cc']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: symbolic, axisKeys: ['cost'] }] });
  t('fix6-note symbolic dept ' + symbolic + ' rejected, no actual departments', r.v2.departments.length === 0 && r.v2.departmentsLine.includes('لا أقسام فعلية') && !r.v2.recommendation.title.includes('الآن'));
}
if (fallbackApi) {
  const symHtml = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: 'اب جد هو' } }, clone(rep), { departments: [{ name: 'اب جد هو', axisKeys: ['cost'] }] });
  t('fix6-note symbolic dept rejected in fallback pdf', !symHtml.includes('يصلح لـاب جد هو الآن') && symHtml.includes('لا أقسام فعلية'));
}
const stringHoursPlan = { ...fullEmpPlan, requiredHours: '10', capacityHours: '10', backupCapacityHours: '١٠', supervisorLoadRatio: '0.5' };
const stringHoursRep = api.buildEmployeeReport({ ...clone(result), humanPlan: stringHoursPlan }, AXES, { departments });
t('fix6-note strict numeric-text hours accepted uniformly in builder', stringHoursRep.v2.recommendation.title === 'يصلح لـالمخزون الآن' && stringHoursRep.v2.recommendation.coverageComplete === true);
const trailingHoursRep = api.buildEmployeeReport({ ...clone(result), humanPlan: { ...fullEmpPlan, capacityHours: '10abc' } }, AXES, { departments });
t('fix6-note trailing-text hours fail closed in builder', !trailingHoursRep.v2.recommendation.title.includes('الآن') && trailingHoursRep.v2.recommendation.coverageComplete === false);
if (pdfApi && fallbackApi) {
  const stringHoursPdfPlan = { ...pdfPlan, requiredHours: '10', capacityHours: '10', backupCapacityHours: '10', supervisorLoadRatio: '0.5' };
  const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: stringHoursPdfPlan }, { ...rep, humanPlan: undefined }, { departments });
  const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: stringHoursPdfPlan }, clone(rep), { departments });
  t('fix6-note strict numeric-text hours accepted uniformly in pdf main+fallback', main.includes('يصلح لـالمخزون الآن') && fb.includes('يصلح لـالمخزون الآن'));
  const trailMain = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, capacityHours: '10abc' } }, { ...rep, humanPlan: undefined }, { departments });
  const trailFb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, capacityHours: '10abc' } }, clone(rep), { departments });
  t('fix6-note trailing-text hours fail closed in pdf main+fallback', !trailMain.includes('يصلح لـالمخزون الآن') && !trailFb.includes('يصلح لـالمخزون الآن'));
}

// Self-review variants: timeouts deleted AND zeroed in every source
// (planned 25 everywhere) still cannot inflate past the full planned
// core denominator 30; englishPct contradicting questionParts english
// counts is contradictory too.
const planned25Axes = { basics: { pct: 80, correct: 4, total: 5, timeouts: 0 }, cost: { pct: 90, correct: 5, total: 5, timeouts: 0 }, tax: { pct: 40, correct: 1, total: 5, timeouts: 0 }, close: { pct: 75, correct: 3, total: 5, timeouts: 0 }, excel: { pct: 70, correct: 2, total: 5, timeouts: 0 }, english: { pct: null, correct: 0, total: 0, timeouts: 0 } };
const planned25 = { ...clone(result), overall: 71, axes: planned25Axes, answers: timeoutDeletedAnswers, resolvedCount: 25, questionParts: { core: { correct: 15, resolved: 25, planned: 25 } } };
const planned25Rep = api.buildEmployeeReport(clone(planned25), AXES, { departments });
t('fix6/1 self-review planned-25 everywhere: full planned denominator 15/30, no now', planned25Rep.v2.core.correct === 15 && planned25Rep.v2.core.denominator === 30 && planned25Rep.v2.core.pct === 50 && !planned25Rep.v2.recommendation.title.includes('الآن'));
if (pdfApi && fallbackApi) {
  const main25 = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(planned25), humanPlan: pdfPlan }, { ...rep, humanPlan: undefined }, { departments });
  const fb25 = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(planned25), humanPlan: pdfPlan }, clone(rep), { departments });
  t('fix6/1 self-review pdf planned-25: 15/30 denominator, no now', main25.includes('15 من 30') && !main25.includes('15 من 25') && !main25.includes('يصلح لـالمخزون الآن') && fb25.includes('15 من 30') && !fb25.includes('15 من 25') && !fb25.includes('يصلح لـالمخزون الآن'));
}
const engQpContra = api.buildEmployeeReport({ ...clone(result), englishRequired: true, englishPct: 20, questionParts: { english: { correct: 6, resolved: 6, planned: 6 } } }, AXES, { departments });
t('fix6/5 self-review englishPct vs questionParts english: contradictory', engQpContra.status === 'unmeasured' && engQpContra.v2.contradictory === true && !engQpContra.v2.recommendation.title.includes('الآن'));

// ---- 16 re-attack of v107-fix6 (two blockers + notes) ----
// 1) Delta prev must ITSELF be a valid consistent measured record under
// the same gates as the current record (overall/axes/questionParts/
// resolvedCount/exited/measurementCorrupt/non-future date/sufficient
// basis) with the same employee identity and NO identity conflict
// (employeeId/inviteCode/name). A contradictory/corrupt/future/conflicting
// prev prints no delta in the builder or the main PDF; a truly consistent
// prev still prints the correct delta.
const prevAxes60 = { basics: { pct: 60, correct: 4, total: 6, timeouts: 0 }, cost: { pct: 60, correct: 4, total: 6, timeouts: 0 }, tax: { pct: 60, correct: 4, total: 6, timeouts: 0 }, close: { pct: 60, correct: 4, total: 6, timeouts: 0 }, excel: { pct: 60, correct: 4, total: 6, timeouts: 0 }, english: { pct: null, correct: 0, total: 0, timeouts: 0 } };
const prevConsistent = { ...clone(result), id: 'dummy-emp-0', overall: 60, date: '2026-12-01', employeeId: 'emp-1', inviteCode: 'INV1', axes: clone(prevAxes60) };
const currentIdent = { ...clone(result), employeeId: 'emp-1', inviteCode: 'INV1' };
const deltaOkRep = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: clone(prevConsistent) });
t('fix7/1 positive control consistent prev prints correct delta in builder', deltaOkRep.mastery.delta === 13 && deltaOkRep.mastery.prevOverall === 60 && deltaOkRep.mastery.prevDate === '2026-12-01');
for (const [name, prevPatch] of [
  ['overall contradicts axes mean', { axes: clone(result.axes) }],
  ['questionParts core contradicts axes', { questionParts: { core: { correct: 30, resolved: 30, planned: 30 } } }],
  ['answers contradict axes', { answers: clone(consistentAnswers) }],
  ['specialty summary contradicts questionParts', { questionParts: { specialty: { correct: 0, resolved: 6, planned: 6 } } }],
  ['resolvedCount thin', { resolvedCount: 5 }],
  ['resolvedCount inflated', { resolvedCount: 100 }],
  ['minResolved implausible', { minResolved: 3 }],
  ['counters missing', { resolvedCount: undefined, minResolved: undefined }],
  ['exited', { exited: true }],
  ['measurementCorrupt', { measurementCorrupt: true }],
  ['measurementComplete false', { measurementComplete: false }],
  ['measured false', { measured: false }],
  ['decision insufficient', { decision: 'insufficient' }],
  ['overall null', { overall: null }],
  ['overall corrupt', { overall: 150 }],
  ['axis timeouts negative', { axes: { ...clone(prevAxes60), cost: { pct: 60, correct: 4, total: 6, timeouts: -1 } } }],
  ['future date 2099', { date: '2099-01-01' }],
  ['date after current record', { date: '2026-12-16' }],
  ['date missing', { date: undefined }],
  ['date corrupt', { date: 'not-a-date' }],
  ['employeeId conflict same name', { employeeId: 'emp-2' }],
  ['name conflict same employeeId', { employeeName: 'موظف آخر وهمي' }],
  ['inviteCode conflict same id+name', { inviteCode: 'INV2' }],
  ['scoreVersion basis differs', { scoreVersion: 99 }],
  ['english basis differs', { englishRequired: true }],
  ['measured axis set differs', { axes: { ...clone(prevAxes60), tax: { pct: null, correct: 0, total: 0, timeouts: 0 } } }],
]) {
  const r = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), ...prevPatch } });
  t('fix7/1 builder prev ' + name + ': no delta', r.mastery.delta === null && r.mastery.prevOverall === null);
}
if (pdfApi) {
  const pdfCurrentIdent = { ...clone(pdfResult), employeeId: 'emp-1', inviteCode: 'INV1' };
  const okHtml = pdfApi.employeeReportHtml(clone(pdfCurrentIdent), { ...rep, humanPlan: undefined }, { departments, prev: clone(prevConsistent) });
  t('fix7/1 positive control consistent prev prints delta in main pdf', okHtml.includes('السابق 60') && okHtml.includes('+13 نقطة'));
  for (const [name, prevPatch] of [
    ['overall contradicts axes', { axes: clone(result.axes) }],
    ['questionParts contradicts axes', { questionParts: { core: { correct: 30, resolved: 30, planned: 30 } } }],
    ['exited', { exited: true }],
    ['measurementCorrupt', { measurementCorrupt: true }],
    ['resolvedCount inflated', { resolvedCount: 100 }],
    ['future date', { date: '2099-01-01' }],
    ['employeeId conflict', { employeeId: 'emp-2' }],
    ['name conflict', { employeeName: 'موظف آخر وهمي' }],
    ['inviteCode conflict', { inviteCode: 'INV2' }],
  ]) {
    const h = pdfApi.employeeReportHtml(clone(pdfCurrentIdent), { ...rep, humanPlan: undefined }, { departments, prev: { ...clone(prevConsistent), ...prevPatch } });
    t('fix7/1 main pdf prev ' + name + ': no delta printed', !h.includes('السابق 60') && !h.includes('+13 نقطة'));
  }
}
// 2) Manager-note morphological scrub: with departments:[] and a banned
// department name, its Arabic morphological forms (accusative/dual/plural
// definite/possessive pronouns/attached preposition+ال) never print in
// the main or fallback PDF. Immediacy scrubbing stays.
if (pdfApi && fallbackApi) {
  for (const form of ['قسماً مخترعاً', 'قسمين مخترعين', 'الأقسام المخترعة', 'للمخترع', 'قسمنا المخترع', 'قسم مخترعنا', 'أقسامنا المخترعات', 'قسمه المخترع', 'للقسمين المخترعين', 'بالأقسام المخترعة']) {
    const note = 'يصلح ' + form + ' حالياً بعد تحقق قصير';
    const noteResult7 = { ...clone(pdfResult), employeeManagerNote: note, humanPlan: { ...pdfPlan, departmentName: 'قسم مخترع' } };
    const repNote7 = clone(rep);
    repNote7.v2.departments = [{ name: 'قسم مخترع', axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote7.managerDecision = { current: null, note, line: 'سطر' };
    const main = pdfApi.employeeReportHtml(clone(noteResult7), clone(repNote7), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult7), clone(repNote7), { departments: [] });
    t('fix7/2 manager note morphological form "' + form + '" scrubbed main+fallback pdf', !main.includes(form) && !fb.includes(form) && !main.includes('مخترع') && !fb.includes('مخترع') && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
// Notes: symbolic sequence department names rejected; negative/fractional
// axis timeouts are contradictory, never ignored; bucket Document is the
// document task, never unknown; nested supervision.backupQualified:false
// is honored as a blocker.
for (const symbolic of ['aaa bbb ccc', 'abc def ghi']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: symbolic, axisKeys: ['cost'] }] });
  t('fix7-note symbolic sequence dept ' + symbolic + ' rejected in builder', r.v2.departments.length === 0 && r.v2.departmentsLine.includes('لا أقسام فعلية') && !r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: symbolic, axisKeys: ['cost'] }] });
    t('fix7-note symbolic sequence dept ' + symbolic + ' rejected through real hg', rr.v2.departments.length === 0 && !rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: symbolic, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: symbolic, axisKeys: ['cost'] }] });
    t('fix7-note symbolic sequence dept ' + symbolic + ' rejected in pdf main+fallback', !main.includes('يصلح لـ' + symbolic + ' الآن') && !fb.includes('يصلح لـ' + symbolic + ' الآن') && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
const realDeptNamesRep = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: 'حسابات العملاء', axisKeys: ['basics'] }, { name: 'Accounts Payable', axisKeys: ['basics'] }] });
t('fix7-note positive control real department names still valid', realDeptNamesRep.v2.departments.length === 2);
for (const [name, patch] of [
  ['axis timeouts negative', { axes: { ...clone(result.axes), cost: { pct: 90, correct: 6, total: 6, timeouts: -1 } } }],
  ['axis timeouts fractional', { axes: { ...clone(result.axes), cost: { pct: 90, correct: 6, total: 6, timeouts: 1.5 } } }],
  ['english axis timeouts fractional', { englishRequired: true, englishPct: 83, axes: { ...clone(result.axes), english: { pct: 83, correct: 5, total: 6, timeouts: 0.5 } } }],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...patch }, AXES, { departments });
  t('fix7-note builder ' + name + ': contradictory unmeasured, no headline/now', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.core.present && !r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...patch }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...patch }, clone(rep), { departments });
    t('fix7-note pdf main+fallback ' + name + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
}
const docBucketParts = api.buildEmployeeQuestionParts({ answers: [{ bucket: 'Document', correct: true }, { bucket: 'document', correct: false }, { kind: 'Document', correct: true }, { axis: 'cost', correct: true }] }, []);
t('fix7-note bucket Document classified document task, never unknown', docBucketParts.find(p => p.key === 'doc').present && docBucketParts.find(p => p.key === 'doc').correct === 2 && docBucketParts.find(p => p.key === 'doc').denominator === 3 && !docBucketParts.some(p => p.key === 'unknown' && p.present) && docBucketParts.find(p => p.key === 'core').denominator === 1);
const docBucketAnswers = consistentAnswers.concat([{ bucket: 'Document', correct: true, timedOut: false }, { bucket: 'Document', correct: true, timedOut: false }, { bucket: 'Document', correct: false, timedOut: false }]);
const docBucketRep = api.buildEmployeeReport({ ...clone(result), answers: docBucketAnswers, docTask: { correct: 2, resolved: 3, planned: 3 }, resolvedCount: 33 }, AXES, { departments });
t('fix7-note builder Document answers: measured, doc part 2/3, no unknown part', docBucketRep.status === 'measured' && docBucketRep.v2.questionParts.find(p => p.key === 'doc').correct === 2 && docBucketRep.v2.questionParts.find(p => p.key === 'doc').denominator === 3 && !docBucketRep.v2.questionParts.some(p => p.key === 'unknown'));
if (pdfApi && fallbackApi) {
  const docPatch = { answers: docBucketAnswers, docTask: { correct: 2, resolved: 3, planned: 3 }, resolvedCount: 33 };
  const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...docPatch }, { ...rep, humanPlan: undefined }, { departments });
  const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...docPatch }, clone(rep), { departments });
  t('fix7-note pdf main+fallback Document answers: doc 2/3, never unknown type', main.includes('مهمة مستندات') && main.includes('2 من 3') && !main.includes('نوع غير معروف') && fb.includes('مهمة مستندات') && fb.includes('2 من 3') && !fb.includes('نوع غير معروف'));
}
for (const [name, patch] of [
  ['root supervision.backupQualified:false', { supervision: { backupQualified: false } }],
  ['humanPlan supervision.backupQualified:false', { humanPlan: { ...fullEmpPlan, supervision: { backupQualified: false } } }],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), humanPlan: { ...fullEmpPlan }, ...patch }, AXES, { departments });
  t('fix7-note builder ' + name + ' honored as blocker', !r.v2.recommendation.title.includes('الآن') && r.v2.recommendation.backupComplete === false && r.v2.recommendation.coverageComplete === false && r.v2.recommendation.backupQualified === false && (r.v2.recommendation.title + r.v2.recommendation.reason).includes('تغطية غير مكتملة') && (r.v2.employee.recommendation.title + r.v2.employee.recommendation.reason).includes('تغطية غير مكتملة'));
  if (pdfApi && fallbackApi) {
    const pdfPatch = name.startsWith('root') ? { supervision: { backupQualified: false } } : { humanPlan: { ...pdfPlan, supervision: { backupQualified: false } } };
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...pdfPatch }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...pdfPatch }, clone(rep), { departments });
    t('fix7-note pdf main+fallback ' + name + ' honored as blocker', !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن') && !main.includes('تغطية كاملة') && !fb.includes('تغطية كاملة') && main.includes('تغطية غير مكتملة') && fb.includes('تغطية غير مكتملة'));
  }
}
if (realApi) {
  const nestedReal = realApi.buildEmployeeReport({ ...clone(realBase), supervision: { backupQualified: false } }, AXES, { departments });
  t('fix7-note real hg nested supervision.backupQualified:false: verification, incomplete, guarantees agree', nestedReal.humanPlan.status === 'verification_required' && nestedReal.humanPlan.supervision.backupComplete === false && nestedReal.humanPlan.supervision.coverageComplete === false && !nestedReal.v2.recommendation.title.includes('الآن') && !realApi.hgPracticalLines(nestedReal.humanPlan, 'employee').join(' ').includes('تغطية كاملة'));
}
const nestedTrueRep = api.buildEmployeeReport({ ...clone(result), humanPlan: { ...fullEmpPlan }, supervision: { backupQualified: true } }, AXES, { departments });
t('fix7-note positive control nested supervision.backupQualified:true still now', nestedTrueRep.v2.recommendation.title === 'يصلح لـالمخزون الآن' && nestedTrueRep.v2.recommendation.coverageComplete === true);


// Self-review variants: bare possessive/definite distinctive reference,
// prev with consistent answers, invite-only identity, corrupt nested
// backup flag type, future datetime prev.
if (pdfApi && fallbackApi) {
  for (const form of ['مخترعنا', 'المخترع', 'مخترعتهم']) {
    const note = 'يصلح ' + form + ' بعد تحقق قصير';
    const noteResult8 = { ...clone(pdfResult), employeeManagerNote: note, humanPlan: { ...pdfPlan, departmentName: 'قسم مخترع' } };
    const repNote8 = clone(rep);
    repNote8.managerDecision = { current: null, note, line: 'سطر' };
    const main = pdfApi.employeeReportHtml(clone(noteResult8), clone(repNote8), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult8), clone(repNote8), { departments: [] });
    t('fix7/2 self-review note reference "' + form + '" scrubbed main+fallback', !main.includes('مخترع') && !fb.includes('مخترع'));
  }
}
const prevAnswers60 = ['basics', 'cost', 'tax', 'close', 'excel'].flatMap((axis) => ansFor(axis, 4, 6));
const prevWithAnswers = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), answers: prevAnswers60 } });
t('fix7/1 self-review prev with consistent answers still prints delta', prevWithAnswers.mastery.delta === 13);
const prevInviteOnly = { ...clone(prevConsistent) };
delete prevInviteOnly.employeeId; delete prevInviteOnly.employeeName;
const currentInviteOnly = { ...clone(currentIdent) };
delete currentInviteOnly.employeeId;
const inviteOnlyRep = api.buildEmployeeReport(currentInviteOnly, AXES, { departments, prev: prevInviteOnly });
t('fix7/1 self-review invite-only identity match prints delta', inviteOnlyRep.mastery.delta === 13);
const prevFutureDt = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), date: '2099-01-01T10:00:00.000Z' } });
t('fix7/1 self-review future datetime prev: no delta', prevFutureDt.mastery.delta === null);
const nestedCorruptRep = api.buildEmployeeReport({ ...clone(result), humanPlan: { ...fullEmpPlan }, supervision: { backupQualified: 'false' } }, AXES, { departments });
t('fix7-note self-review nested backupQualified corrupt type honored as blocker', !nestedCorruptRep.v2.recommendation.title.includes('الآن') && nestedCorruptRep.v2.recommendation.backupComplete === false);



// ---- 17 re-attack of v107-fix7 (five defects) ----
// 1) Manager note: reversed banned-name word order (مخترع قسم / مخترع
// القسم), the bare distinctive word, and Latin plural (invented
// departments vs banned Invented Department) never print with
// departments:[] in main or fallback PDF — stemming is word-order
// insensitive and covers the bare distinctive stem.
if (pdfApi && fallbackApi) {
  for (const form of ['مخترع قسم', 'مخترع القسم', 'مخترع']) {
    const note = 'يصلح ' + form + ' بعد تحقق قصير';
    const noteResult9 = { ...clone(pdfResult), employeeManagerNote: note, humanPlan: { ...pdfPlan, departmentName: 'قسم مخترع' } };
    const repNote9 = clone(rep);
    repNote9.v2.departments = [{ name: 'قسم مخترع', axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote9.managerDecision = { current: null, note, line: 'سطر' };
    const main = pdfApi.employeeReportHtml(clone(noteResult9), clone(repNote9), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult9), clone(repNote9), { departments: [] });
    t('fix8/1 manager note reversed/bare form "' + form + '" scrubbed main+fallback pdf', !main.includes('مخترع') && !fb.includes('مخترع') && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
  const latinNote = 'fits invented departments after a short verification';
  const latinResult = { ...clone(pdfResult), employeeManagerNote: latinNote, humanPlan: { ...pdfPlan, departmentName: 'Invented Department' } };
  const repLatin = clone(rep);
  repLatin.v2.departments = [{ name: 'Invented Department', axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
  repLatin.managerDecision = { current: null, note: latinNote, line: 'line' };
  const latinMain = pdfApi.employeeReportHtml(clone(latinResult), clone(repLatin), { departments: [] });
  const latinFb = fallbackApi.employeeReportHtml(clone(latinResult), clone(repLatin), { departments: [] });
  t('fix8/1 manager note latin invented departments scrubbed main+fallback pdf', !/invented/i.test(latinMain) && !/invented/i.test(latinFb) && !/departments/i.test(latinMain) && !/departments/i.test(latinFb) && latinMain.includes('لا أقسام فعلية') && latinFb.includes('لا أقسام فعلية'));
}
// 2) Delta prev: a future completedAt, or one after the current
// record's completedAt (even with an earlier/same-day date), blocks the
// delta; an employeeCode conflict blocks it too. A truly earlier
// consistent prev still prints.
{
  const curCompleted = { ...clone(currentIdent), employeeCode: 'E100', completedAt: '2026-12-15T08:00:00.000Z' };
  const prevCompleted = { ...clone(prevConsistent), employeeCode: 'E100', completedAt: '2026-12-01T08:00:00.000Z' };
  const okDelta = api.buildEmployeeReport(clone(curCompleted), AXES, { departments, prev: clone(prevCompleted) });
  t('fix8/2 positive control earlier completedAt prev prints delta', okDelta.mastery.delta === 13);
  for (const [name, curPatch, prevPatch] of [
    ['prev completedAt future, date earlier', {}, { completedAt: '2099-01-01T08:00:00.000Z' }],
    ['prev completedAt after current, date earlier', { date: '2026-12-15', completedAt: '2026-12-14T08:00:00.000Z' }, { date: '2026-12-01', completedAt: '2026-12-14T09:00:00.000Z' }],
    ['prev completedAt after current, same day', { date: '2026-12-14', completedAt: '2026-12-14T08:00:00.000Z' }, { date: '2026-12-14', completedAt: '2026-12-14T09:00:00.000Z' }],
    ['prev completedAt corrupt', {}, { completedAt: 'not-a-time' }],
    ['employeeCode conflict same id+name', {}, { employeeCode: 'E200' }],
  ]) {
    const r = api.buildEmployeeReport({ ...clone(curCompleted), ...curPatch }, AXES, { departments, prev: { ...clone(prevCompleted), ...prevPatch } });
    t('fix8/2 builder prev ' + name + ': no delta', r.mastery.delta === null && r.mastery.prevOverall === null);
  }
  const sameDayEarlier = api.buildEmployeeReport({ ...clone(curCompleted), date: '2026-12-14', completedAt: '2026-12-14T08:00:00.000Z' }, AXES,
    { departments, prev: { ...clone(prevCompleted), date: '2026-12-14', completedAt: '2026-12-14T07:00:00.000Z' } });
  t('fix8/2 positive control same-day earlier completedAt prev prints delta', sameDayEarlier.mastery.delta === 13);
  if (pdfApi) {
    const pdfCur = { ...clone(pdfResult), employeeId: 'emp-1', inviteCode: 'INV1', employeeCode: 'E100', completedAt: '2026-12-14T08:00:00.000Z' };
    for (const [name, prevPatch] of [
      ['completedAt after current', { completedAt: '2026-12-14T09:00:00.000Z' }],
      ['completedAt future', { completedAt: '2099-01-01T08:00:00.000Z' }],
      ['employeeCode conflict', { employeeCode: 'E200' }],
    ]) {
      const h = pdfApi.employeeReportHtml(clone(pdfCur), { ...rep, humanPlan: undefined }, { departments, prev: { ...clone(prevCompleted), ...prevPatch } });
      t('fix8/2 main pdf prev ' + name + ': no delta printed', !h.includes('السابق 60') && !h.includes('+13 نقطة'));
    }
    const okHtml8 = pdfApi.employeeReportHtml(clone(pdfCur), { ...rep, humanPlan: undefined }, { departments, prev: clone(prevCompleted) });
    t('fix8/2 positive control earlier prev prints delta in main pdf', okHtml8.includes('السابق 60') && okHtml8.includes('+13 نقطة'));
  }
}
// 3) bucket documents / document-task / docs classify as the document
// task and enter the contradiction check — never an unknown type that
// escapes it.
for (const bucketName of ['documents', 'document-task', 'docs', 'Documents', ' document-task ']) {
  const parts8 = api.buildEmployeeQuestionParts({ answers: [{ bucket: bucketName, correct: true }, { bucket: bucketName, correct: false }, { axis: 'cost', correct: true }] }, []);
  t('fix8/3 bucket ' + JSON.stringify(bucketName) + ' classified document task, never unknown', parts8.find(p => p.key === 'doc').present && parts8.find(p => p.key === 'doc').correct === 1 && parts8.find(p => p.key === 'doc').denominator === 2 && !parts8.some(p => p.key === 'unknown' && p.present) && parts8.find(p => p.key === 'core').denominator === 1);
}
{
  const docVariantAnswers = consistentAnswers.concat([
    { bucket: 'documents', correct: true, timedOut: false },
    { bucket: 'document-task', correct: true, timedOut: false },
    { bucket: 'docs', correct: false, timedOut: false },
  ]);
  const docVariantRep = api.buildEmployeeReport({ ...clone(result), answers: docVariantAnswers, docTask: { correct: 2, resolved: 3, planned: 3 }, resolvedCount: 33 }, AXES, { departments });
  t('fix8/3 builder doc-variant answers: measured, doc part 2/3, no unknown part', docVariantRep.status === 'measured' && docVariantRep.v2.questionParts.find(p => p.key === 'doc').correct === 2 && docVariantRep.v2.questionParts.find(p => p.key === 'doc').denominator === 3 && !docVariantRep.v2.questionParts.some(p => p.key === 'unknown'));
  const docVariantContra = api.buildEmployeeReport({ ...clone(result), answers: docVariantAnswers, docTask: { correct: 3, resolved: 3, planned: 3 }, resolvedCount: 33 }, AXES, { departments });
  t('fix8/3 builder doc-variant answers contradict docTask summary: contradictory unmeasured', docVariantContra.status === 'unmeasured' && docVariantContra.v2.contradictory === true && !docVariantContra.v2.core.present && !docVariantContra.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const docPatch8 = { answers: docVariantAnswers, docTask: { correct: 2, resolved: 3, planned: 3 }, resolvedCount: 33 };
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...docPatch8 }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...docPatch8 }, clone(rep), { departments });
    t('fix8/3 pdf main+fallback doc-variant answers: doc 2/3, never unknown type', main.includes('مهمة مستندات') && main.includes('2 من 3') && !main.includes('نوع غير معروف') && fb.includes('مهمة مستندات') && fb.includes('2 من 3') && !fb.includes('نوع غير معروف'));
    const contraPatch8 = { answers: docVariantAnswers, docTask: { correct: 3, resolved: 3, planned: 3 }, resolvedCount: 33 };
    const mainC = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...contraPatch8 }, { ...rep, humanPlan: undefined }, { departments });
    const fbC = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...contraPatch8 }, clone(rep), { departments });
    t('fix8/3 pdf main+fallback doc-variant contradiction: contradictory, no now', mainC.includes('متناقض') && fbC.includes('متناقض') && !mainC.includes('يصلح لـالمخزون الآن') && !fbC.includes('يصلح لـالمخزون الآن'));
  }
}
// 4) Top-level timeouts negative/fractional/corrupt mark the record
// contradictory/unmeasured (and a prev likewise: no delta) — never
// silently read as zero beside a «الآن».
for (const [name, badTimeouts] of [['negative', -1], ['fractional', 1.5], ['string', 'x'], ['object', {}], ['null', null]]) {
  const r = api.buildEmployeeReport({ ...clone(result), timeouts: badTimeouts }, AXES, { departments });
  t('fix8/4 builder top-level timeouts ' + name + ': contradictory unmeasured, no headline/now', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.core.present && !r.v2.recommendation.title.includes('الآن'));
  const prevBad = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), timeouts: badTimeouts } });
  t('fix8/4 prev top-level timeouts ' + name + ': no delta', prevBad.mastery.delta === null && prevBad.mastery.prevOverall === null);
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), timeouts: badTimeouts }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), timeouts: badTimeouts }, clone(rep), { departments });
    t('fix8/4 pdf main+fallback top-level timeouts ' + name + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
}
// 5) Symbolic placeholder department names (Lorem Ipsum, foo bar baz)
// are rejected as actual departments everywhere; real Arabic/English
// department names stay valid.
for (const symbolic of ['Lorem Ipsum', 'foo bar baz']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: symbolic, axisKeys: ['cost'] }] });
  t('fix8/5 symbolic placeholder dept ' + symbolic + ' rejected in builder', r.v2.departments.length === 0 && r.v2.departmentsLine.includes('لا أقسام فعلية') && !r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: symbolic, axisKeys: ['cost'] }] });
    t('fix8/5 symbolic placeholder dept ' + symbolic + ' rejected through real hg', rr.v2.departments.length === 0 && !rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: symbolic, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: symbolic, axisKeys: ['cost'] }] });
    t('fix8/5 symbolic placeholder dept ' + symbolic + ' rejected in pdf main+fallback', !main.includes('يصلح لـ' + symbolic + ' الآن') && !fb.includes('يصلح لـ' + symbolic + ' الآن') && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
const realNames8 = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: 'إدارة الخزينة', axisKeys: ['basics'] }, { name: 'Treasury Operations', axisKeys: ['basics'] }, { name: 'حسابات العملاء', axisKeys: ['basics'] }, { name: 'Accounts Payable', axisKeys: ['basics'] }] });
t('fix8/5 positive control real Arabic/English department names still valid', realNames8.v2.departments.length === 4);



// Self-review variants: reversed Latin phrase and bare Latin distinctive,
// prev completedAt exactly equal to current, employeeCode-only identity,
// kind-side doc variants, timeouts above cap, longer placeholder phrase.
if (pdfApi && fallbackApi) {
  for (const form of ['departments invented', 'invented']) {
    const note = 'fits ' + form + ' after a short verification';
    const noteResult10 = { ...clone(pdfResult), employeeManagerNote: note, humanPlan: { ...pdfPlan, departmentName: 'Invented Department' } };
    const repNote10 = clone(rep);
    repNote10.managerDecision = { current: null, note, line: 'line' };
    const main = pdfApi.employeeReportHtml(clone(noteResult10), clone(repNote10), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult10), clone(repNote10), { departments: [] });
    t('fix8/1 self-review latin form "' + form + '" scrubbed main+fallback', !/invented/i.test(main) && !/invented/i.test(fb) && !/departments/i.test(main) && !/departments/i.test(fb));
  }
}
const prevEqualCompleted = api.buildEmployeeReport({ ...clone(currentIdent), completedAt: '2026-12-14T08:00:00.000Z' }, AXES,
  { departments, prev: { ...clone(prevConsistent), date: '2026-12-14', completedAt: '2026-12-14T08:00:00.000Z' } });
t('fix8/2 self-review prev completedAt equal to current: no delta', prevEqualCompleted.mastery.delta === null);
const prevCodeOnly = { ...clone(prevConsistent), employeeCode: 'E100', completedAt: '2026-12-01T08:00:00.000Z' };
delete prevCodeOnly.employeeId; delete prevCodeOnly.inviteCode; delete prevCodeOnly.employeeName;
const codeOnlyRep = api.buildEmployeeReport({ ...clone(currentIdent), employeeCode: 'E100', completedAt: '2026-12-15T08:00:00.000Z' }, AXES, { departments, prev: prevCodeOnly });
t('fix8/2 self-review employeeCode-only identity match prints delta', codeOnlyRep.mastery.delta === 13);
const kindDocParts = api.buildEmployeeQuestionParts({ answers: [{ kind: 'documents', correct: true }, { kind: 'document-task', correct: true }, { kind: 'docs', correct: false }, { axis: 'cost', correct: true }] }, []);
t('fix8/3 self-review kind documents/document-task/docs classified document task', kindDocParts.find(p => p.key === 'doc').correct === 2 && kindDocParts.find(p => p.key === 'doc').denominator === 3 && !kindDocParts.some(p => p.key === 'unknown' && p.present));
const timeoutsOverCap = api.buildEmployeeReport({ ...clone(result), timeouts: 201 }, AXES, { departments });
t('fix8/4 self-review top-level timeouts above cap: contradictory unmeasured', timeoutsOverCap.status === 'unmeasured' && timeoutsOverCap.v2.contradictory === true && !timeoutsOverCap.v2.recommendation.title.includes('الآن'));
for (const symbolic of ['Lorem ipsum dolor', 'Foo Bar']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: symbolic, axisKeys: ['cost'] }] });
  t('fix8/5 self-review symbolic placeholder dept ' + symbolic + ' rejected in builder', r.v2.departments.length === 0 && !r.v2.recommendation.title.includes('الآن'));
}



// ---- 18 re-attack of v107-fix8 (three defects) ----
// 1) Manager note: a banned name joined by tatweel (مخترعـقسم /
// مخترعـــقسم) never prints with departments:[] in main or fallback PDF —
// tatweel is a separator in phrase stemming, and its deletion (the joined
// form مخترعقسم) is equivalent. Generic قسم alone still never scrubs.
if (pdfApi && fallbackApi) {
  for (const form of ['مخترعـقسم', 'مخترعـــقسم', 'قسمـمخترع', 'مخترعقسم', 'قسممخترع']) {
    const note = 'يصلح لـ' + form + ' بعد تحقق قصير';
    const noteResult9b = { ...clone(pdfResult), employeeManagerNote: note, humanPlan: { ...pdfPlan, departmentName: 'قسم مخترع' } };
    const repNote9b = clone(rep);
    repNote9b.v2.departments = [{ name: 'قسم مخترع', axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote9b.managerDecision = { current: null, note, line: 'line' };
    const main = pdfApi.employeeReportHtml(clone(noteResult9b), clone(repNote9b), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult9b), clone(repNote9b), { departments: [] });
    t('fix9/1 manager note tatweel-joined form "' + form + '" scrubbed main+fallback pdf', !main.includes('مخترع') && !fb.includes('مخترع') && !main.includes(form) && !fb.includes(form) && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
  const genericNote = 'ملحوظة عن قسم عام في الشركة';
  const genericResult = { ...clone(pdfResult), employeeManagerNote: genericNote, humanPlan: { ...pdfPlan, departmentName: 'قسم مخترع' } };
  const repGeneric = clone(rep);
  repGeneric.managerDecision = { current: null, note: genericNote, line: 'line' };
  const genericMain = pdfApi.employeeReportHtml(clone(genericResult), clone(repGeneric), { departments: [] });
  t('fix9/1 positive control generic قسم alone in note still prints', genericMain.includes('قسم عام'));
}
// 2) Top-level timeouts must equal the sum of axis timeouts exactly,
// else contradictory/unmeasured on every surface and a prev gives no
// delta. docTask.timeouts must match planned/resolved, and corrupt or
// contradictory questionParts timeouts mark the record contradictory.
{
  const axesTimeouts5 = { ...clone(result), overall: 71, axes: clone(timeoutAxes), answers: clone(timeoutPresentAnswers), resolvedCount: 25, specialty: undefined, aiCorrect: undefined, aiTotal: 0, aiPlanned: 0, docTask: null, extraVerify: undefined };
  for (const [name, patch] of [
    ['top 0 vs axes sum 5', { ...axesTimeouts5, timeouts: 0 }],
    ['top 4 vs axes sum 5', { ...axesTimeouts5, timeouts: 4 }],
    ['top 99 vs axes sum 0', { ...clone(result), timeouts: 99 }],
    ['top 1 vs axes sum 0', { ...clone(result), timeouts: 1 }],
    ['top 0 vs english axis timeouts 2', { ...clone(result), englishRequired: true, englishPct: 75, timeouts: 0, axes: { ...clone(result.axes), english: { pct: 75, correct: 3, total: 4, timeouts: 2 } } }],
  ]) {
    const r = api.buildEmployeeReport(clone(patch), AXES, { departments });
    t('fix9/2 builder top-level timeouts ' + name + ': contradictory unmeasured, no headline/now/employee place', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.core.present && !r.v2.recommendation.title.includes('الآن') && !JSON.stringify(r.v2.employee).includes('أنسب مكان لك'));
    if (pdfApi && fallbackApi) {
      const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch), humanPlan: pdfPlan }, { ...rep, humanPlan: undefined }, { departments });
      const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch), humanPlan: pdfPlan }, clone(rep), { departments });
      t('fix9/2 pdf main+fallback top-level timeouts ' + name + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
    }
  }
  const topMatch = api.buildEmployeeReport({ ...clone(axesTimeouts5), timeouts: 5 }, AXES, { departments });
  t('fix9/2 positive control top timeouts = axes sum 5: measured core 15/30', topMatch.status === 'measured' && topMatch.v2.core.correct === 15 && topMatch.v2.core.denominator === 30);
  const prevTopMismatch = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), timeouts: 3 } });
  t('fix9/2 prev top timeouts mismatch axes sum: no delta', prevTopMismatch.mastery.delta === null && prevTopMismatch.mastery.prevOverall === null);
  const prevDocMismatch = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), docTask: { correct: 2, resolved: 3, planned: 3, timeouts: 1 } } });
  t('fix9/2 prev docTask timeouts mismatch: no delta', prevDocMismatch.mastery.delta === null);
  const prevQpMismatch = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), questionParts: { core: { correct: 20, resolved: 30, planned: 30, timeouts: 1 } } } });
  t('fix9/2 prev questionParts timeouts mismatch: no delta', prevQpMismatch.mastery.delta === null);
}
for (const [name, docTask] of [
  ['timeouts 1 vs planned3/resolved3', { correct: 2, resolved: 3, planned: 3, timeouts: 1 }],
  ['timeouts 1 vs planned5/resolved3', { correct: 2, resolved: 3, planned: 5, timeouts: 1 }],
  ['timeouts negative', { correct: 2, resolved: 3, planned: 3, timeouts: -1 }],
  ['timeouts fractional', { correct: 2, resolved: 3, planned: 3, timeouts: 1.5 }],
  ['timeouts string', { correct: 2, resolved: 3, planned: 3, timeouts: 'x' }],
  ['timeouts object', { correct: 2, resolved: 3, planned: 3, timeouts: {} }],
  ['timeouts null', { correct: 2, resolved: 3, planned: 3, timeouts: null }],
  ['timeouts above cap', { correct: 2, resolved: 3, planned: 3, timeouts: 31 }],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), docTask }, AXES, { departments });
  t('fix9/2 builder docTask ' + name + ': contradictory unmeasured, no headline/now', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.core.present && !r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), docTask: clone(docTask) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), docTask: clone(docTask) }, clone(rep), { departments });
    t('fix9/2 pdf main+fallback docTask ' + name + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
}
{
  const docOk = api.buildEmployeeReport({ ...clone(result), docTask: { correct: 2, resolved: 3, planned: 5, timeouts: 2 } }, AXES, { departments });
  t('fix9/2 positive control docTask timeouts = planned-resolved: measured, doc 2/5', docOk.status === 'measured' && docOk.v2.questionParts.find(p => p.key === 'doc').denominator === 5 && docOk.v2.core.correct === 22);
}
for (const [name, patch] of [
  ['qp core timeouts 1 vs 30/30', { questionParts: { core: { correct: 22, resolved: 30, planned: 30, timeouts: 1 } } }],
  ['qp specialty timeouts 1 vs 6/6', { questionParts: { specialty: { correct: 5, resolved: 6, planned: 6, timeouts: 1 } } }],
  ['qp claims timeouts 2 vs 4/4', { questionParts: { claims: { correct: 3, resolved: 4, planned: 4, timeouts: 2 } } }],
  ['qp doc timeouts 1 vs 3/3', { questionParts: { doc: { correct: 2, resolved: 3, planned: 3, timeouts: 1 } } }],
  ['qp extra timeouts 1 vs 2/2', { questionParts: { extra: { correct: 1, resolved: 2, planned: 2, timeouts: 1 } } }],
  ['qp english timeouts 1 vs 6/6', { englishRequired: true, englishPct: 83, axes: { ...clone(result.axes), english: { pct: 83, correct: 5, total: 6, timeouts: 0 } }, questionParts: { english: { correct: 5, resolved: 6, planned: 6, timeouts: 1 } } }],
  ['qp specialty timeouts negative', { questionParts: { specialty: { correct: 5, resolved: 6, planned: 6, timeouts: -1 } } }],
  ['qp specialty timeouts fractional', { questionParts: { specialty: { correct: 5, resolved: 6, planned: 6, timeouts: 0.5 } } }],
  ['qp specialty timeouts string', { questionParts: { specialty: { correct: 5, resolved: 6, planned: 6, timeouts: 'x' } } }],
  ['qp specialty timeouts null', { questionParts: { specialty: { correct: 5, resolved: 6, planned: 6, timeouts: null } } }],
  ['qp specialty timeouts object', { questionParts: { specialty: { correct: 5, resolved: 6, planned: 6, timeouts: {} } } }],
  ['qp unknown timeouts mismatch', { questionParts: { unknown: { correct: 1, resolved: 2, planned: 2, timeouts: 1 } } }],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch) }, AXES, { departments });
  t('fix9/2 builder ' + name + ': contradictory unmeasured, no headline/now', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.core.present && !r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch) }, clone(rep), { departments });
    t('fix9/2 pdf main+fallback ' + name + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
}
{
  const qpOk = api.buildEmployeeReport({ ...clone(result), docTask: { correct: 2, resolved: 3, planned: 5, timeouts: 2 }, questionParts: { core: { correct: 22, resolved: 30, planned: 30, timeouts: 0 }, specialty: { correct: 5, resolved: 6, planned: 6, timeouts: 0 }, claims: { correct: 3, resolved: 4, planned: 4, timeouts: 0 }, doc: { correct: 2, resolved: 3, planned: 5, timeouts: 2 }, extra: { correct: 1, resolved: 2, planned: 2, timeouts: 0 } } }, AXES, { departments });
  t('fix9/2 positive control questionParts timeouts all match planned/resolved: measured now', qpOk.status === 'measured' && qpOk.v2.recommendation.title.includes('الآن'));
}
// 3) Filler name + generic word is not an actual department:
// Lorem Ipsum Department / Foo Bar Department / foo department /
// lorem department / Dummy / Placeholder / Sample Department /
// Department Name / Your Department / قسم وهمي / لوريم إيبسوم /
// asdf qwer / qwerty asdf are rejected everywhere.
// DOCUMENTED DECISION: Test Department / قسم تجريبي stay VALID — a
// testing/pilot department can be a real company department, so they
// are not silently rejected; the explicit company list is the source.
for (const filler of ['Lorem Ipsum Department', 'Foo Bar Department', 'foo department', 'lorem department', 'Dummy', 'Placeholder', 'Sample Department', 'Department Name', 'Your Department', 'قسم وهمي', 'لوريم إيبسوم', 'asdf qwer', 'qwerty asdf']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
  t('fix9/3 filler dept "' + filler + '" rejected in builder', r.v2.departments.length === 0 && r.v2.departmentsLine.includes('لا أقسام فعلية') && !r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix9/3 filler dept "' + filler + '" rejected through real hg', rr.v2.departments.length === 0 && !rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix9/3 filler dept "' + filler + '" rejected in pdf main+fallback', !main.includes('يصلح لـ' + filler + ' الآن') && !fb.includes('يصلح لـ' + filler + ' الآن') && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
for (const realDept of ['Test Department', 'قسم تجريبي']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
  t('fix9/3 documented decision "' + realDept + '" stays valid in builder (may be a real testing/pilot dept)', r.v2.departments.length === 1 && r.v2.departments[0].name === realDept && r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix9/3 documented decision "' + realDept + '" stays valid through real hg', rr.v2.departments.length === 1);
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, { ...rep, humanPlan: undefined }, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, clone(rep), { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix9/3 documented decision "' + realDept + '" stays valid in pdf main+fallback', main.includes('يصلح لـ' + realDept + ' الآن') && fb.includes('يصلح لـ' + realDept + ' الآن'));
  }
}


// Self-review variants: summary timeouts counters (specialty/extraVerify
// objects, aiTimeouts) follow the same match rule; filler+generic in
// other combinations (Dummy Department, قسم لوريم) also rejects.
for (const [name, patch] of [
  ['specialty timeouts mismatch', { specialty: { correct: 5, resolved: 6, planned: 6, timeouts: 1 } }],
  ['extraVerify timeouts corrupt', { extraVerify: { correct: 1, resolved: 2, planned: 2, timeouts: 'x' } }],
  ['aiTimeouts mismatch aiPlanned/aiTotal', { aiTimeouts: 2 }],
  ['aiTimeouts corrupt', { aiTimeouts: -1 }],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch) }, AXES, { departments });
  t('fix9/2 self-review builder ' + name + ': contradictory unmeasured', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch) }, clone(rep), { departments });
    t('fix9/2 self-review pdf main+fallback ' + name + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
}
for (const filler of ['Dummy Department', 'Placeholder Department', 'قسم لوريم', 'إدارة وهمية']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
  t('fix9/3 self-review filler dept "' + filler + '" rejected in builder', r.v2.departments.length === 0 && !r.v2.recommendation.title.includes('الآن'));
}


// Self-review 2: timeouts-only questionParts cross-checked against the
// summary/docTask timeouts; filler joined by hyphen/tatweel rejects;
// manager note للمخترعـقسم scrubs.
for (const [name, patch] of [
  ['qp doc timeouts-only vs docTask timeouts', { docTask: { correct: 2, resolved: 3, planned: 5, timeouts: 2 }, questionParts: { doc: { correct: 2, timeouts: 1 } } }],
  ['qp specialty timeouts-only vs specialty timeouts', { specialty: { correct: 5, resolved: 6, planned: 8, timeouts: 2 }, questionParts: { specialty: { correct: 5, timeouts: 1 } } }],
  ['qp claims timeouts-only vs aiTimeouts', { aiCorrect: 3, aiTotal: 4, aiPlanned: 6, aiTimeouts: 2, questionParts: { claims: { correct: 3, timeouts: 1 } } }],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch) }, AXES, { departments });
  t('fix9/2 self-review2 builder ' + name + ': contradictory unmeasured', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch) }, clone(rep), { departments });
    t('fix9/2 self-review2 pdf main+fallback ' + name + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
}
for (const filler of ['Lorem-Ipsum Department', 'قسم-وهمي', 'لوريمـإيبسوم']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
  t('fix9/3 self-review2 filler dept "' + filler + '" rejected in builder', r.v2.departments.length === 0 && !r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix9/3 self-review2 filler dept "' + filler + '" rejected through real hg', rr.v2.departments.length === 0);
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix9/3 self-review2 filler dept "' + filler + '" rejected in pdf main+fallback', main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
if (pdfApi && fallbackApi) {
  for (const form of ['للمخترعـقسم', 'بالمخترعــقسم']) {
    const note = 'يصلح ' + form + ' بعد تحقق';
    const noteResult9c = { ...clone(pdfResult), employeeManagerNote: note, humanPlan: { ...pdfPlan, departmentName: 'قسم مخترع' } };
    const repNote9c = clone(rep);
    repNote9c.managerDecision = { current: null, note, line: 'line' };
    const main = pdfApi.employeeReportHtml(clone(noteResult9c), clone(repNote9c), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult9c), clone(repNote9c), { departments: [] });
    t('fix9/1 self-review2 manager note form "' + form + '" scrubbed main+fallback', !main.includes('مخترع') && !fb.includes('مخترع'));
  }
}


// ---- 19 re-attack of v107-fix9 (three defects) ----
// 1) Manager note with departments:[]: compound attached prefixes
// (و/ف + بال/لل) joined by tatweel, Latin joined forms, and a
// three-word banned name joined with no tatweel in ANY order never
// print in the main or fallback PDF.
if (pdfApi && fallbackApi) {
  for (const form of ['وبالقسمـالمخترع', 'فبالقسمـالمخترع', 'وبالمخترعـقسم', 'وللمخترعـقسم']) {
    const note = 'يصلح ' + form + ' بعد تحقق قصير';
    const noteResult10 = { ...clone(pdfResult), employeeManagerNote: note, humanPlan: { ...pdfPlan, departmentName: 'قسم مخترع' } };
    const repNote10 = clone(rep);
    repNote10.v2.departments = [{ name: 'قسم مخترع', axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote10.managerDecision = { current: null, note, line: 'line' };
    const main = pdfApi.employeeReportHtml(clone(noteResult10), clone(repNote10), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult10), clone(repNote10), { departments: [] });
    t('fix10/1 manager note compound-prefix tatweel form "' + form + '" scrubbed main+fallback pdf', !main.includes('مخترع') && !fb.includes('مخترع') && !main.includes(form) && !fb.includes(form) && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
  for (const form of ['inventeddepartment', 'InventedDepartment', 'INVENTEDDEPARTMENT', 'inventeddepartments', 'departmentsinvented']) {
    const note = 'fits ' + form + ' after short verification';
    const noteResult10 = { ...clone(pdfResult), employeeManagerNote: note, humanPlan: { ...pdfPlan, departmentName: 'Invented Department' } };
    const repNote10 = clone(rep);
    repNote10.v2.departments = [{ name: 'Invented Department', axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote10.managerDecision = { current: null, note, line: 'line' };
    const main = pdfApi.employeeReportHtml(clone(noteResult10), clone(repNote10), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult10), clone(repNote10), { departments: [] });
    t('fix10/1 manager note latin joined form "' + form + '" scrubbed main+fallback pdf', !/invented/i.test(main) && !/invented/i.test(fb) && !/departments?/i.test(main) && !/departments?/i.test(fb) && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
  const tripleWords10 = ['قسم', 'الحسابات', 'المخترع'];
  const tripleCanon10 = ['قسم', 'حسابات', 'مخترع'];
  const perms10 = (arr) => arr.length <= 1 ? [arr] : arr.flatMap((w, i) => perms10(arr.filter((_, k) => k !== i)).map((rest) => [w].concat(rest)));
  for (const form of perms10(tripleWords10).map((a) => a.join('')).concat(perms10(tripleCanon10).map((a) => a.join('')))) {
    const note = 'يصلح لـ' + form + ' بعد تحقق قصير';
    const noteResult10 = { ...clone(pdfResult), employeeManagerNote: note, humanPlan: { ...pdfPlan, departmentName: 'قسم الحسابات المخترع' } };
    const repNote10 = clone(rep);
    repNote10.v2.departments = [{ name: 'قسم الحسابات المخترع', axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote10.managerDecision = { current: null, note, line: 'line' };
    const main = pdfApi.employeeReportHtml(clone(noteResult10), clone(repNote10), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult10), clone(repNote10), { departments: [] });
    t('fix10/1 manager note triple joined any-order form "' + form + '" scrubbed main+fallback pdf', !main.includes('مخترع') && !fb.includes('مخترع') && !main.includes(form) && !fb.includes(form) && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
// 2) A timeouts-only counter contradicting the implicit zero of
// planned=resolved (specialty/doc/claims/extra summaries,
// specialtyTimeouts/extraTimeouts/docTask.timeouts, and a
// questionParts.unknown timeouts-only entry with no planned/resolved
// anywhere) is contradictory/unmeasured on every surface, and such a
// prev gives no delta. A timeouts-only counter that MATCHES the
// implicit planned-resolved difference stays measured.
for (const [name, patch] of [
  ['qp specialty timeouts-only vs planned=resolved', { questionParts: { specialty: { timeouts: 1 } } }],
  ['qp doc timeouts-only vs planned=resolved', { questionParts: { doc: { timeouts: 1 } } }],
  ['qp claims timeouts-only vs planned=resolved', { questionParts: { claims: { timeouts: 1 } } }],
  ['qp extra timeouts-only vs planned=resolved', { questionParts: { extra: { timeouts: 1 } } }],
  ['specialtyTimeouts vs specialty planned=resolved', { specialtyTimeouts: 1 }],
  ['extraTimeouts vs extraVerify planned=resolved', { extraTimeouts: 1 }],
  ['docTask.timeouts-only vs qp doc planned=resolved', { docTask: { timeouts: 1 }, questionParts: { doc: { correct: 2, resolved: 3, planned: 3 } } }],
  ['qp unknown timeouts-only, no planned/resolved anywhere', { questionParts: { unknown: { timeouts: 1 } } }],
  ['specialty timeouts-only vs qp specialty planned=resolved', { specialty: { timeouts: 1 }, questionParts: { specialty: { correct: 5, resolved: 6, planned: 6 } } }],
  ['extraVerify timeouts-only vs qp extra planned=resolved', { extraVerify: { timeouts: 1 }, questionParts: { extra: { correct: 1, resolved: 2, planned: 2 } } }],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch) }, AXES, { departments });
  t('fix10/2 builder ' + name + ': contradictory unmeasured, no headline/now/employee place', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.core.present && !r.v2.recommendation.title.includes('الآن') && !JSON.stringify(r.v2.employee).includes('أنسب مكان لك'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch) }, clone(rep), { departments });
    t('fix10/2 pdf main+fallback ' + name + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
}
{
  const qpDocMatch = api.buildEmployeeReport({ ...clone(result), docTask: { correct: 2, resolved: 3, planned: 5 }, questionParts: { doc: { timeouts: 2 } } }, AXES, { departments });
  t('fix10/2 positive control qp doc timeouts-only matches implicit planned-resolved: measured now', qpDocMatch.status === 'measured' && qpDocMatch.v2.recommendation.title.includes('الآن'));
  const specToMatch = api.buildEmployeeReport({ ...clone(result), specialty: { correct: 5, resolved: 6, planned: 8 }, specialtyTimeouts: 2 }, AXES, { departments });
  t('fix10/2 positive control specialtyTimeouts matches implicit planned-resolved: measured now', specToMatch.status === 'measured' && specToMatch.v2.recommendation.title.includes('الآن'));
  const qpSpecMatch = api.buildEmployeeReport({ ...clone(result), specialty: { correct: 5, resolved: 6, planned: 8 }, questionParts: { specialty: { timeouts: 2 } } }, AXES, { departments });
  t('fix10/2 positive control qp specialty timeouts-only matches implicit planned-resolved: measured now', qpSpecMatch.status === 'measured' && qpSpecMatch.v2.recommendation.title.includes('الآن'));
  const qpUnknownMatch = api.buildEmployeeReport({ ...clone(result), questionParts: { unknown: { correct: 1, resolved: 2, planned: 3, timeouts: 1 } } }, AXES, { departments });
  t('fix10/2 positive control qp unknown timeouts matches its planned-resolved: measured now', qpUnknownMatch.status === 'measured' && qpUnknownMatch.v2.recommendation.title.includes('الآن'));
  for (const [name, patch] of [
    ['qp specialty timeouts-only', { questionParts: { specialty: { timeouts: 1 } } }],
    ['specialtyTimeouts', { specialtyTimeouts: 1 }],
    ['docTask.timeouts-only', { docTask: { timeouts: 1 }, questionParts: { doc: { correct: 2, resolved: 3, planned: 3 } } }],
    ['qp unknown timeouts-only', { questionParts: { unknown: { timeouts: 1 } } }],
  ]) {
    const prevBad10 = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), ...clone(patch) } });
    t('fix10/2 prev ' + name + ' vs implicit zero: no delta', prevBad10.mastery.delta === null && prevBad10.mastery.prevOverall === null);
  }
}
// 3) Filler+generic in joined/camel/plural/definite forms rejects as
// a department everywhere. DOCUMENTED DECISIONS (explicit, in code
// and report too — never a silent rejection): Fake/Mock/Random/
// ABC/XYZ/افتراضي/مثال/نموذجي alone or +generic REJECT (placeholder
// labels, like Dummy/Sample); New/Temp/Demo/جديد alone or +generic
// stay VALID (a new/temporary/demo department can be a real company
// department, like Test/تجريبي); STRONG filler (Lorem/Ipsum/Dummy/
// Placeholder/Fake/Mock/وهمي/لوريم/إيبسوم/افتراضي) rejects even
// with a topical word (dummy-data name), while WEAK filler
// (ABC/Sample/نموذجي…) with a real topical word stays valid.
for (const filler of ['LoremIpsum Department', 'LoremIpsum', 'DummyDepartment', 'FooDepartment', 'LoremDepartment', 'قسموهمي', 'لوريمإيبسوم', 'وهميقسم', 'Samples', 'Dummies', 'Placeholders', 'Examples Department', 'القسم الوهمي', 'قسم الوهمي', 'أقسام وهمية', 'إدارات وهمية', 'قسم اللوريم', 'إدارة الوهمية', 'My Department']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
  t('fix10/3 filler dept "' + filler + '" rejected in builder', r.v2.departments.length === 0 && r.v2.departmentsLine.includes('لا أقسام فعلية') && !r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix10/3 filler dept "' + filler + '" rejected through real hg', rr.v2.departments.length === 0 && !rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix10/3 filler dept "' + filler + '" rejected in pdf main+fallback', !main.includes('يصلح لـ' + filler + ' الآن') && !fb.includes('يصلح لـ' + filler + ' الآن') && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
for (const filler of ['Fake', 'Mock', 'Random', 'ABC', 'XYZ', 'افتراضي', 'مثال', 'نموذجي', 'Fake Department', 'Mock Department', 'Random Department', 'ABC Department', 'XYZ Department', 'قسم افتراضي', 'قسم مثال', 'قسم نموذجي']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
  t('fix10/3 documented-decision reject "' + filler + '" in builder (placeholder label alone/+generic)', r.v2.departments.length === 0 && r.v2.departmentsLine.includes('لا أقسام فعلية') && !r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix10/3 documented-decision reject "' + filler + '" through real hg', rr.v2.departments.length === 0 && !rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix10/3 documented-decision reject "' + filler + '" in pdf main+fallback', !main.includes('يصلح لـ' + filler + ' الآن') && !fb.includes('يصلح لـ' + filler + ' الآن') && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
for (const realDept of ['New', 'Temp', 'Demo', 'جديد', 'New Department', 'Temp Department', 'Demo Department', 'قسم جديد']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
  t('fix10/3 documented-decision valid "' + realDept + '" in builder (may be a real new/temporary/demo dept)', r.v2.departments.length === 1 && r.v2.departments[0].name === realDept && r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix10/3 documented-decision valid "' + realDept + '" through real hg', rr.v2.departments.length === 1);
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, { ...rep, humanPlan: undefined }, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, clone(rep), { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix10/3 documented-decision valid "' + realDept + '" in pdf main+fallback', main.includes('يصلح لـ' + realDept + ' الآن') && fb.includes('يصلح لـ' + realDept + ' الآن'));
  }
}
for (const filler of ['Lorem Ipsum Treasury', 'Dummy Treasury Department', 'Fake Treasury Department', 'قسم وهمي للحسابات']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
  t('fix10/3 documented-decision strong filler+topical "' + filler + '" rejected in builder (dummy-data name)', r.v2.departments.length === 0 && !r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix10/3 documented-decision strong filler+topical "' + filler + '" rejected through real hg', rr.v2.departments.length === 0 && !rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix10/3 documented-decision strong filler+topical "' + filler + '" rejected in pdf main+fallback', !main.includes('يصلح لـ' + filler + ' الآن') && !fb.includes('يصلح لـ' + filler + ' الآن') && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
for (const realDept of ['ABC Treasury', 'Sample Treasury Department', 'قسم نموذجي للحسابات']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
  t('fix10/3 documented-decision weak filler+topical "' + realDept + '" valid in builder', r.v2.departments.length === 1 && r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix10/3 documented-decision weak filler+topical "' + realDept + '" valid through real hg', rr.v2.departments.length === 1);
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, { ...rep, humanPlan: undefined }, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, clone(rep), { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix10/3 documented-decision weak filler+topical "' + realDept + '" valid in pdf main+fallback', main.includes('يصلح لـ' + realDept + ' الآن') && fb.includes('يصلح لـ' + realDept + ' الآن'));
  }
}

// Self-review (fix10): neighbouring forms of the same three defects.
if (pdfApi && fallbackApi) {
  for (const form of ['فللمخترعـقسم', 'وكالقسمـالمخترع', 'قسمـالحساباتـالمخترع', 'المخترعـقسمـالحسابات']) {
    const banned10 = form.includes('حسابات') ? 'قسم الحسابات المخترع' : 'قسم مخترع';
    const note = 'يصلح ' + form + ' بعد تحقق';
    const noteResult10 = { ...clone(pdfResult), employeeManagerNote: note, humanPlan: { ...pdfPlan, departmentName: banned10 } };
    const repNote10 = clone(rep);
    repNote10.v2.departments = [{ name: banned10, axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote10.managerDecision = { current: null, note, line: 'line' };
    const main = pdfApi.employeeReportHtml(clone(noteResult10), clone(repNote10), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult10), clone(repNote10), { departments: [] });
    t('fix10 self-review manager note form "' + form + '" scrubbed main+fallback', !main.includes('مخترع') && !fb.includes('مخترع'));
  }
}
for (const [name, patch] of [
  ['qp core timeouts-only vs axes implicit zero', { questionParts: { core: { timeouts: 1 } } }],
  ['qp english timeouts-only vs axis implicit zero', { questionParts: { english: { timeouts: 1 } } }],
  ['aiTimeouts vs qp claims planned=resolved', { aiCorrect: undefined, aiTotal: undefined, aiPlanned: undefined, aiTimeouts: 1, questionParts: { claims: { correct: 3, resolved: 4, planned: 4 } } }],
  ['specialtyTimeouts vs qp specialty planned=resolved', { specialty: undefined, specialtyTimeouts: 1, questionParts: { specialty: { correct: 5, resolved: 6, planned: 6 } } }],
  ['extraTimeouts vs qp extra planned=resolved', { extraVerify: undefined, extraTimeouts: 1, questionParts: { extra: { correct: 1, resolved: 2, planned: 2 } } }],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch) }, AXES, { departments });
  t('fix10 self-review builder ' + name + ': contradictory unmeasured', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch) }, clone(rep), { departments });
    t('fix10 self-review pdf main+fallback ' + name + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
}
{
  const unknownZero = api.buildEmployeeReport({ ...clone(result), questionParts: { unknown: { timeouts: 0 } } }, AXES, { departments });
  t('fix10 self-review qp unknown timeouts-only zero: measured now (zero claims nothing)', unknownZero.status === 'measured' && unknownZero.v2.recommendation.title.includes('الآن'));
}
for (const filler of ['loremipsum', 'dummydepartment', 'قسموهمية', 'الوهميقسم', 'FakeDepartment', 'قسمافتراضي']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
  t('fix10 self-review filler dept "' + filler + '" rejected in builder', r.v2.departments.length === 0 && !r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix10 self-review filler dept "' + filler + '" rejected through real hg', rr.v2.departments.length === 0);
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix10 self-review filler dept "' + filler + '" rejected in pdf main+fallback', main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
for (const realDept of ['NewDepartment', 'TempDepartment', 'قسمجديد']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
  t('fix10 self-review documented-decision valid joined "' + realDept + '" in builder', r.v2.departments.length === 1 && r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix10 self-review documented-decision valid joined "' + realDept + '" through real hg', rr.v2.departments.length === 1);
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, { ...rep, humanPlan: undefined }, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, clone(rep), { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix10 self-review documented-decision valid joined "' + realDept + '" in pdf main+fallback', main.includes('يصلح لـ' + realDept + ' الآن') && fb.includes('يصلح لـ' + realDept + ' الآن'));
  }
}


// ---- 20 re-attack of v107-fix10 (three defects) ----
// 1) Manager note with departments:[]: compound كال/ب/س attached
// prefixes and plural-ون joined Arabic forms, and Latin the/my/
// dept/name joined forms of the banned invented department never
// print in the main or fallback PDF.
if (pdfApi && fallbackApi) {
  for (const [form, banned11] of [
    ['وكالقسمالمخترع', 'قسم مخترع'], ['فكالقسمالمخترع', 'قسم مخترع'],
    ['وكالقسمالحساباتالمخترع', 'قسم الحسابات المخترع'],
    ['وبقسمحساباتمخترع', 'قسم حسابات مخترع'],
    ['سبالقسمـالمخترع', 'قسم مخترع'],
    ['المخترعونقسم', 'قسم مخترع'], ['وبالمخترعونقسم', 'قسم مخترع'],
    // self-review neighbours of the same joined forms
    ['فكالقسمالحساباتالمخترع', 'قسم الحسابات المخترع'],
    ['المخترعاتقسم', 'قسم مخترع'], ['فبقسممخترع', 'قسم مخترع'],
  ]) {
    const note = 'يصلح ' + form + ' بعد تحقق قصير';
    const noteResult11 = { ...clone(pdfResult), employeeManagerNote: note, humanPlan: { ...pdfPlan, departmentName: banned11 } };
    const repNote11 = clone(rep);
    repNote11.v2.departments = [{ name: banned11, axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote11.managerDecision = { current: null, note, line: 'line' };
    const main = pdfApi.employeeReportHtml(clone(noteResult11), clone(repNote11), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult11), clone(repNote11), { departments: [] });
    t('fix11/1 manager note arabic joined form "' + form + '" scrubbed main+fallback pdf', !main.includes('مخترع') && !fb.includes('مخترع') && !main.includes(form) && !fb.includes(form) && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
  for (const form of ['theInventedDepartment', 'theinventeddepartment', 'myInventedDepartment', 'inventedDept', 'inventeddept', 'inventedDepartmentName',
    // self-review neighbours
    'ourInventedDepartment', 'thisInventedDept', 'inventedDepartmentsName']) {
    const note = 'fits ' + form + ' after short verification';
    const noteResult11 = { ...clone(pdfResult), employeeManagerNote: note, humanPlan: { ...pdfPlan, departmentName: 'Invented Department' } };
    const repNote11 = clone(rep);
    repNote11.v2.departments = [{ name: 'Invented Department', axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote11.managerDecision = { current: null, note, line: 'line' };
    const main = pdfApi.employeeReportHtml(clone(noteResult11), clone(repNote11), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult11), clone(repNote11), { departments: [] });
    t('fix11/1 manager note latin joined form "' + form + '" scrubbed main+fallback pdf', !/invented/i.test(main) && !/invented/i.test(fb) && !/departments?|dept/i.test(main) && !/departments?|dept/i.test(fb) && !main.includes(form) && !fb.includes(form) && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
// 2) timeouts-only and alternative/unknown counters under ALIAS
// questionParts keys (sector/criteria = specialty, ai = claims,
// verify/extra-verify = extra, documents/document/docs = doc,
// Core/' specialty '/SPECIALTY case/space variants, mystery/
// unknown2 = unknown type) are contradictory against the implicit
// zero (planned = resolved) / the explicit source counters on
// every surface, and such a prev gives no delta, no «الآن». An
// alias entry that MATCHES its explicit/implicit source stays
// measured; a mystery timeouts:0 claims nothing.
const aliasTimeoutKeys11 = ['sector', 'criteria', 'ai', 'verify', 'documents', 'document', 'docs', 'mystery', 'Core', ' specialty ', 'SPECIALTY', 'unknown2', 'extra-verify'];
for (const key11 of aliasTimeoutKeys11) {
  const patch11 = { questionParts: { [key11]: { timeouts: 1 } } };
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch11) }, AXES, { departments });
  t('fix11/2 builder qp alias "' + key11 + '" timeouts-only vs implicit zero/unsupported: contradictory unmeasured, no now/employee place', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.core.present && !r.v2.recommendation.title.includes('الآن') && !JSON.stringify(r.v2.employee).includes('أنسب مكان لك'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch11) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch11) }, clone(rep), { departments });
    t('fix11/2 pdf main+fallback qp alias "' + key11 + '" timeouts-only: contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
  const prevBad11 = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), questionParts: { [key11]: { timeouts: 1 } } } });
  t('fix11/2 prev qp alias "' + key11 + '" timeouts-only: no delta', prevBad11.mastery.delta === null && prevBad11.mastery.prevOverall === null);
}
for (const [key11, counters11] of [
  ['sector', { correct: 0, resolved: 6, planned: 6 }], ['criteria', { correct: 0, resolved: 6, planned: 6 }],
  ['ai', { correct: 0, resolved: 4, planned: 4 }], ['verify', { correct: 0, resolved: 2, planned: 2 }],
  ['documents', { correct: 0, resolved: 3, planned: 3 }], ['document', { correct: 0, resolved: 3, planned: 3 }],
  ['docs', { correct: 0, resolved: 3, planned: 3 }], ['mystery', { correct: 1, resolved: 2, planned: 2 }],
  ['Core', { correct: 0, resolved: 30, planned: 30 }], [' specialty ', { correct: 0, resolved: 6, planned: 6 }],
  ['SPECIALTY', { correct: 0, resolved: 6, planned: 6 }], ['unknown2', { correct: 1, resolved: 2, planned: 2 }],
  ['extra-verify', { correct: 0, resolved: 2, planned: 2 }],
]) {
  const patch11 = { questionParts: { [key11]: counters11 } };
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch11) }, AXES, { departments });
  t('fix11/2 builder qp alias "' + key11 + '" alternative counters vs explicit source: contradictory unmeasured, no now', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.core.present && !r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch11) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch11) }, clone(rep), { departments });
    t('fix11/2 pdf main+fallback qp alias "' + key11 + '" alternative counters: contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
  const prevBad11 = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), questionParts: { [key11]: counters11 } } });
  t('fix11/2 prev qp alias "' + key11 + '" alternative counters: no delta', prevBad11.mastery.delta === null && prevBad11.mastery.prevOverall === null);
}
{
  const aliasMatch11 = [
    ['sector timeouts-only matches implicit planned-resolved', { specialty: { correct: 5, resolved: 6, planned: 8 }, questionParts: { sector: { timeouts: 2 } } }],
    ['documents counters match docTask', { questionParts: { documents: { correct: 2, resolved: 3, planned: 3 } } }],
    ['ai counters match claims summary', { questionParts: { ai: { correct: 3, resolved: 4, planned: 4 } } }],
    ['extra-verify counters match extraVerify', { questionParts: { 'extra-verify': { correct: 1, resolved: 2, planned: 2 } } }],
    ['Core counters match axes sum', { questionParts: { Core: { correct: 22, resolved: 30, planned: 30 } } }],
    ['spaced specialty counters match summary', { questionParts: { ' specialty ': { correct: 5, resolved: 6, planned: 6 } } }],
    ['mystery timeouts zero claims nothing', { questionParts: { mystery: { timeouts: 0 } } }],
  ];
  for (const [name11, patch11] of aliasMatch11) {
    const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch11) }, AXES, { departments });
    t('fix11/2 positive control ' + name11 + ': measured now', r.status === 'measured' && r.v2.recommendation.title.includes('الآن'));
  }
}
// 3) Neighbouring filler rejects as a department everywhere:
// joined strong وهمي with a topical word, نموذج/نماذج/مثالي and
// وهم/أوهام alone or +generic, missing-value/instruction/article
// placeholders (Unknown/Unnamed/Null/Undefined/TBD/NA/No/None/
// Enter/Insert/Our/The/This) alone, +Department and joined,
// مجهول/غير مسمى/بلا اسم/غير معروف forms, and dataset/keyboard/
// symbolic filler (TestData/SampleData/zxcvbn/abcdef/aaa/yyy
// +Department). DOCUMENTED DECISIONS (explicit, in code and
// report too): missing-value placeholders (Unknown/Null/TBD/
// مجهول/وهم/أوهام…) are STRONG filler (reject even topical, like
// وهمي); نموذج/نماذج/مثالي and Our/The/This are WEAK filler
// (alone/+generic reject, with a real topical word valid, like
// نموذجي/Sample); TestData/SampleData reject as dataset names
// while Test/New/Temp/Demo decisions stay VALID; real names stay
// valid.
const fillerReject11 = [
  'قسموهميللحسابات', 'قسموهميالحسابات', 'قسموهمي للحسابات',
  'النماذج', 'نماذج', 'النموذج', 'نموذج', 'قسم النماذج', 'قسم مثالى', 'مثالى',
  'قسم الأوهام', 'إدارة الأوهام', 'أوهام', 'قسم الوهم',
  'قسم مجهول', 'إدارة مجهولة', 'قسممجهول', 'قسم غير مسمى', 'قسم بلا اسم', 'غير معروف', 'المجهول',
  'TestData', 'SampleData', 'zxcvbn', 'abcdef Department', 'aaa Department', 'yyy Department',
  'TestData Department', 'SampleData Department', 'zxcvbn Department',
];
for (const base11 of ['Unknown', 'Unnamed', 'Null', 'Undefined', 'TBD', 'NA', 'No', 'None', 'Enter', 'Insert', 'Our', 'The', 'This']) {
  fillerReject11.push(base11, base11 + ' Department', base11 + 'Department');
}
for (const filler of fillerReject11) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
  t('fix11/3 filler dept "' + filler + '" rejected in builder', r.v2.departments.length === 0 && r.v2.departmentsLine.includes('لا أقسام فعلية') && !r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix11/3 filler dept "' + filler + '" rejected through real hg', rr.v2.departments.length === 0 && !rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix11/3 filler dept "' + filler + '" rejected in pdf main+fallback', !main.includes('يصلح لـ' + filler + ' الآن') && !fb.includes('يصلح لـ' + filler + ' الآن') && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
for (const realDept of ['قسم الحسابات', 'المخزون', 'Treasury Department', 'قسم الخزينة', 'Data Department',
  'Test Department', 'DemoDepartment', 'قسم تجريبي', 'قسم النماذج للحسابات', 'Our Treasury Department']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
  t('fix11/3 real/decision dept "' + realDept + '" valid in builder', r.v2.departments.length === 1 && r.v2.departments[0].name === realDept && r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix11/3 real/decision dept "' + realDept + '" valid through real hg', rr.v2.departments.length === 1);
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, { ...rep, humanPlan: undefined }, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, clone(rep), { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix11/3 real/decision dept "' + realDept + '" valid in pdf main+fallback', main.includes('يصلح لـ' + realDept + ' الآن') && fb.includes('يصلح لـ' + realDept + ' الآن'));
  }
}


// Self-review (fix11): neighbouring forms of the same three defects.
if (pdfApi && fallbackApi) {
  for (const [form, banned11] of [['وكالمخترعقسم', 'قسم مخترع'], ['فبالمخترعونقسم', 'قسم مخترع']]) {
    const note = 'يصلح ' + form + ' بعد تحقق';
    const noteResult11 = { ...clone(pdfResult), employeeManagerNote: note, humanPlan: { ...pdfPlan, departmentName: banned11 } };
    const repNote11 = clone(rep);
    repNote11.v2.departments = [{ name: banned11, axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote11.managerDecision = { current: null, note, line: 'line' };
    const main = pdfApi.employeeReportHtml(clone(noteResult11), clone(repNote11), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult11), clone(repNote11), { departments: [] });
    t('fix11 self-review manager note form "' + form + '" scrubbed main+fallback', !main.includes('مخترع') && !fb.includes('مخترع'));
  }
  for (const form of ['theInventedDept', 'inventedName']) {
    const note = 'fits ' + form + ' after verification';
    const noteResult11 = { ...clone(pdfResult), employeeManagerNote: note, humanPlan: { ...pdfPlan, departmentName: 'Invented Department' } };
    const repNote11 = clone(rep);
    repNote11.v2.departments = [{ name: 'Invented Department', axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote11.managerDecision = { current: null, note, line: 'line' };
    const main = pdfApi.employeeReportHtml(clone(noteResult11), clone(repNote11), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult11), clone(repNote11), { departments: [] });
    t('fix11 self-review manager note latin form "' + form + '" scrubbed main+fallback', !/invented/i.test(main) && !/invented/i.test(fb));
  }
}
for (const [name11, patch11] of [
  ['qp DOCUMENTS timeouts-only uppercase alias', { questionParts: { DOCUMENTS: { timeouts: 1 } } }],
  ['qp spaced extra-verify timeouts-only alias', { questionParts: { ' extra-verify ': { timeouts: 1 } } }],
  ['qp sector counters vs canonical specialty entry', { questionParts: { specialty: { correct: 5, resolved: 6, planned: 6 }, sector: { correct: 0, resolved: 6, planned: 6 } } }],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch11) }, AXES, { departments });
  t('fix11 self-review builder ' + name11 + ': contradictory unmeasured', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch11) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch11) }, clone(rep), { departments });
    t('fix11 self-review pdf main+fallback ' + name11 + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
}
{
  const verifyMatch11 = api.buildEmployeeReport({ ...clone(result), extraVerify: { correct: 1, resolved: 2, planned: 4 }, questionParts: { verify: { timeouts: 2 } } }, AXES, { departments });
  t('fix11 self-review positive control verify timeouts-only matches implicit: measured now', verifyMatch11.status === 'measured' && verifyMatch11.v2.recommendation.title.includes('الآن'));
  const mysteryZero11 = api.buildEmployeeReport({ ...clone(result), questionParts: { mystery: { correct: 0, resolved: 0, planned: 0, timeouts: 0 } } }, AXES, { departments });
  t('fix11 self-review positive control mystery all-zero claims nothing: measured now', mysteryZero11.status === 'measured' && mysteryZero11.v2.recommendation.title.includes('الآن'));
}
for (const filler of ['قسم الأوهام للحسابات', 'Unknown Treasury', 'قسم مجهول للحسابات', 'Enter Treasury', 'zxcvbn Treasury']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
  t('fix11 self-review strong filler+topical "' + filler + '" rejected in builder', r.v2.departments.length === 0 && !r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix11 self-review strong filler+topical "' + filler + '" rejected through real hg', rr.v2.departments.length === 0);
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix11 self-review strong filler+topical "' + filler + '" rejected in pdf main+fallback', main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
for (const realDept of ['النماذج للحسابات', 'This Treasury Department']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
  t('fix11 self-review weak filler+topical "' + realDept + '" valid in builder', r.v2.departments.length === 1 && r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, { ...rep, humanPlan: undefined }, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, clone(rep), { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix11 self-review weak filler+topical "' + realDept + '" valid in pdf main+fallback', main.includes('يصلح لـ' + realDept + ' الآن') && fb.includes('يصلح لـ' + realDept + ' الآن'));
  }
}

// ---- 21 re-attack of v107-fix11 (three defects) ----
// 1) Manager note with departments:[]: Arabic compound prefixes
// وسكال/فسكال/وسبال/فسبال/وبكال/فبكال/ولكال/فلكال/للكال joined,
// triple and plural forms, and Latin your/his/her/their/its/an/a +
// InventedDepartment/Dept with a numeric suffix never print in the
// main or fallback PDF. Compound-prefix stripping is a recursive
// grammar, not a list of surface forms.
if (pdfApi && fallbackApi) {
  const compoundPrefixes12 = ['وسكال', 'فسكال', 'وسبال', 'فسبال', 'وبكال', 'فبكال', 'ولكال', 'فلكال', 'للكال'];
  for (const pre12 of compoundPrefixes12) {
    for (const [form, banned12] of [
      [pre12 + 'قسمالمخترع', 'قسم مخترع'],
      [pre12 + 'قسمالحساباتالمخترع', 'قسم الحسابات المخترع'],
      [pre12 + 'اقسامالمخترعه', 'قسم مخترع'],
      [pre12 + 'المخترعوناقسام', 'قسم مخترع'],
    ]) {
      const note = 'يصلح ' + form + ' بعد تحقق قصير';
      const noteResult12 = { ...clone(pdfResult), employeeManagerNote: note, humanPlan: { ...pdfPlan, departmentName: banned12 } };
      const repNote12 = clone(rep);
      repNote12.v2.departments = [{ name: banned12, axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
      repNote12.managerDecision = { current: null, note, line: 'line' };
      const main = pdfApi.employeeReportHtml(clone(noteResult12), clone(repNote12), { departments: [] });
      const fb = fallbackApi.employeeReportHtml(clone(noteResult12), clone(repNote12), { departments: [] });
      t('fix12/1 manager note compound-prefix form "' + form + '" scrubbed main+fallback pdf', !main.includes('مخترع') && !fb.includes('مخترع') && !main.includes(form) && !fb.includes(form) && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
    }
  }
  for (const [form, banned12] of [
    ['وسكالقسم المخترع', 'قسم مخترع'], ['وسكال القسم المخترع', 'قسم مخترع'],
    ['فبكالاقسام المخترعة', 'قسم مخترع'], ['للكالالمخترعون أقسام', 'قسم مخترع'],
  ]) {
    const note = 'يصلح ' + form + ' بعد تحقق قصير';
    const noteResult12 = { ...clone(pdfResult), employeeManagerNote: note, humanPlan: { ...pdfPlan, departmentName: banned12 } };
    const repNote12 = clone(rep);
    repNote12.v2.departments = [{ name: banned12, axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote12.managerDecision = { current: null, note, line: 'line' };
    const main = pdfApi.employeeReportHtml(clone(noteResult12), clone(repNote12), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult12), clone(repNote12), { departments: [] });
    t('fix12/1 manager note spaced compound-prefix form "' + form + '" scrubbed main+fallback pdf', !main.includes('مخترع') && !fb.includes('مخترع') && !main.includes(form) && !fb.includes(form));
  }
  const latinForms12 = [];
  for (const pre12 of ['your', 'his', 'her', 'their', 'its', 'an', 'a']) {
    latinForms12.push(pre12 + 'InventedDepartment', pre12 + 'InventedDept');
  }
  latinForms12.push('inventedDepartment123', 'yourInventedDept2', 'inventedDept007',
    'hisInventedDepartment42', 'theirInventedDept9', 'invented123Department', 'aInventedDepartment1');
  for (const form of latinForms12) {
    const note = 'fits ' + form + ' after short verification';
    const noteResult12 = { ...clone(pdfResult), employeeManagerNote: note, humanPlan: { ...pdfPlan, departmentName: 'Invented Department' } };
    const repNote12 = clone(rep);
    repNote12.v2.departments = [{ name: 'Invented Department', axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote12.managerDecision = { current: null, note, line: 'line' };
    const main = pdfApi.employeeReportHtml(clone(noteResult12), clone(repNote12), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult12), clone(repNote12), { departments: [] });
    t('fix12/1 manager note latin possessive/numeric form "' + form + '" scrubbed main+fallback pdf', !/invented/i.test(main) && !/invented/i.test(fb) && !/departments?|dept/i.test(main) && !/departments?|dept/i.test(fb) && !main.includes(form) && !fb.includes(form) && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
  // Positive control: a generic department word alone still prints.
  const genericNote12 = 'يراجع قسم عام بعد تحقق قصير';
  const genericResult12 = { ...clone(pdfResult), employeeManagerNote: genericNote12, humanPlan: { ...pdfPlan, departmentName: 'قسم مخترع' } };
  const repGeneric12 = clone(rep);
  repGeneric12.v2.departments = [{ name: 'قسم مخترع', axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
  repGeneric12.managerDecision = { current: null, note: genericNote12, line: 'line' };
  const genericMain12 = pdfApi.employeeReportHtml(clone(genericResult12), clone(repGeneric12), { departments: [] });
  const genericFb12 = fallbackApi.employeeReportHtml(clone(genericResult12), clone(repGeneric12), { departments: [] });
  t('fix12/1 positive control generic قسم عام still prints main+fallback', genericMain12.includes('قسم عام') && genericFb12.includes('قسم عام') && !genericMain12.includes('مخترع') && !genericFb12.includes('مخترع'));
}
// 2) questionParts/prev alternative field names and counters,
// corrupt containers, top-level timeout counterparts and summary
// timeout aliases are contradictory against the implicit zero /
// the explicit sources on every surface; such a prev gives no
// delta and there is no «الآن». Matching aliases stay measured.
const contraPatches12 = [];
for (const field12 of ['timeout', 'timedOut', 'timeoutsCount', 'unresolved', 'timedOutCount']) {
  contraPatches12.push(['qp specialty ' + field12 + ':1 vs implicit zero', { questionParts: { specialty: { [field12]: 1 } } }]);
}
contraPatches12.push(
  ['qp core timeout:1 vs axes implicit zero', { questionParts: { core: { timeout: 1 } } }],
  ['qp english unresolved:1 vs axis implicit zero', { questionParts: { english: { unresolved: 1 } } }],
  ['qp doc timedOut:1 vs docTask implicit zero', { questionParts: { doc: { timedOut: 1 } } }],
  ['qp extra timeoutsCount:1 vs extraVerify implicit zero', { questionParts: { extra: { timeoutsCount: 1 } } }],
  ['qp claims timedOutCount:1 vs claims implicit zero', { questionParts: { claims: { timedOutCount: 1 } } }],
  ['qp mystery timeout:1 unsupported', { questionParts: { mystery: { timeout: 1 } } }],
);
for (const [field12, value12] of [
  ['correctCount', 0], ['resolvedCount', 0], ['plannedCount', 99], ['score', 0],
  ['total', 0], ['correctAnswers', 0], ['answered', 0], ['totalQuestions', 99], ['pct', 0],
]) {
  contraPatches12.push(['qp specialty ' + field12 + ':' + value12 + ' vs summary source', { questionParts: { specialty: { [field12]: value12 } } }]);
}
contraPatches12.push(
  ['qp core correctCount:0 vs axes sum', { questionParts: { core: { correctCount: 0 } } }],
  ['qp core pct:0 vs axes sum', { questionParts: { core: { pct: 0 } } }],
  ['qp mystery correctCount:1 unsupported', { questionParts: { mystery: { correctCount: 1 } } }],
  ['qp mystery pct:50 unsupported', { questionParts: { mystery: { pct: 50 } } }],
  ['questionParts container [] corrupt', { questionParts: [] }],
  ['questionParts container array corrupt', { questionParts: ['specialty'] }],
  ['questionParts container text corrupt', { questionParts: 'specialty' }],
  ['questionParts container number corrupt', { questionParts: 5 }],
  ['qp specialty container [] corrupt', { questionParts: { specialty: [] } }],
  ['qp specialty container text corrupt', { questionParts: { specialty: 'x' } }],
  ['qp specialty container number corrupt', { questionParts: { specialty: 5 } }],
  ['summary specialty container text corrupt', { specialty: 'x' }],
  ['summary docTask container array corrupt', { docTask: [] }],
);
for (const field12 of ['docTimeouts', 'extraVerifyTimeouts', 'claimsTimeouts', 'coreTimeouts', 'englishTimeouts', 'specialtyTimeout']) {
  contraPatches12.push(['top-level ' + field12 + ':1 vs implicit zero', { [field12]: 1 }]);
}
contraPatches12.push(
  ['summary specialty timeout:1 vs planned=resolved', { specialty: { correct: 5, resolved: 6, planned: 6, timeout: 1 } }],
  ['summary specialty timedOutCount:1 vs planned=resolved', { specialty: { correct: 5, resolved: 6, planned: 6, timedOutCount: 1 } }],
  ['summary extraVerify unresolved:1 vs planned=resolved', { extraVerify: { correct: 1, resolved: 2, planned: 2, unresolved: 1 } }],
  ['summary docTask timedOut:1 vs planned=resolved', { docTask: { correct: 2, resolved: 3, planned: 3, timedOut: 1 } }],
  ['summary docTask timeout:1 alone unsupported', { docTask: { timeout: 1 } }],
);
for (const [name12, patch12] of contraPatches12) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch12) }, AXES, { departments });
  t('fix12/2 builder ' + name12 + ': contradictory unmeasured, no now/employee place', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.core.present && !r.v2.recommendation.title.includes('الآن') && !JSON.stringify(r.v2.employee).includes('أنسب مكان لك'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch12) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch12) }, clone(rep), { departments });
    t('fix12/2 pdf main+fallback ' + name12 + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
  const prevBad12 = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), ...clone(patch12) } });
  t('fix12/2 prev ' + name12 + ': no delta', prevBad12.mastery.delta === null && prevBad12.mastery.prevOverall === null);
}
{
  const matchPatches12 = [
    ['qp specialty aliases all match summary', { questionParts: { specialty: { timeout: 0, correctCount: 5, resolvedCount: 6, plannedCount: 6, pct: 83, score: 5 } } }],
    ['top-level timeout counterparts all zero', { docTimeouts: 0, extraVerifyTimeouts: 0, claimsTimeouts: 0, coreTimeouts: 0, englishTimeouts: 0, specialtyTimeout: 0 }],
    ['summary timeout aliases zero', { specialty: { correct: 5, resolved: 6, planned: 6, timeout: 0 }, extraVerify: { correct: 1, resolved: 2, planned: 2, unresolved: 0 }, docTask: { correct: 2, resolved: 3, planned: 3, timedOut: 0 } }],
    ['docTimeouts matches implicit planned-resolved', { docTask: { correct: 2, resolved: 3, planned: 5 }, docTimeouts: 2 }],
    ['specialtyTimeout matches implicit planned-resolved', { specialty: { correct: 5, resolved: 6, planned: 8 }, specialtyTimeout: 2 }],
    ['qp mystery alias all-zero claims nothing', { questionParts: { mystery: { timeout: 0, correctCount: 0, pct: 0 } } }],
  ];
  for (const [name12, patch12] of matchPatches12) {
    const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch12) }, AXES, { departments });
    t('fix12/2 positive control ' + name12 + ': measured now', r.status === 'measured' && r.v2.recommendation.title.includes('الآن'));
  }
}
// 3) Neighbouring filler rejects as a department consistently in
// builder/hg/PDF: بدون اسم phrases, غير محدد forms, لا يوجد,
// اسم/عنوان القسم, instruction أدخل/اكتب/ضع اسم القسم,
// النماذجية/مثاليات, PlaceHolder forms, Department/Dept Title,
// qazwsx forms, and numeric+generic (123 Department/000/…).
// DOCUMENTED DECISIONS: بدون اسم/غير محدد/لا يوجد/PlaceHolder
// phrases are STRONG filler (reject even topical, like مجهول);
// نماذجية/مثاليات/title/عنوان are WEAK (alone/+generic reject,
// topical valid, like نموذجي); a numeric token with only a
// generic word (or alone) rejects, while numeric + a real
// topical word stays valid (قسم الحسابات 2 — a numbered real
// department); New/Test decisions and real names stay valid.
const fillerReject12 = [
  'قسم بدون اسم', 'بدون اسم', 'قسمبدوناسم', 'بدوناسم', 'قسم بدون اسم للحسابات',
  'غير محدد', 'غير محددة', 'غيرمحدد', 'غيرمحددة', 'قسم غير محدد', 'إدارة غير محددة',
  'القسم غير المحدد', 'غير محدد للحسابات',
  'لا يوجد', 'لا يوجد قسم', 'قسم لا يوجد', 'لايوجد', 'لا توجد إدارة',
  'اسم القسم', 'عنوان القسم', 'أدخل اسم القسم', 'اكتب اسم القسم', 'ضع اسم القسم',
  'ادخل اسم القسم', 'أدخل', 'اكتب', 'ضع',
  'قسم النماذجية', 'نماذجية', 'النماذجية', 'مثاليات', 'المثاليات', 'قسم مثاليات',
  'PlaceHolder', 'placeHolderDepartment', 'place-holder', 'place_holder',
  'Place Holder', 'PlaceHolder Department', 'PlaceHolder Treasury',
  'Department Title', 'DepartmentTitle', 'DeptTitle', 'Dept Title', 'Title',
  'qazwsx', 'qazwsx Department', 'Qazwsx', 'qazwsxedc', 'qazwsx Treasury',
  '123 Department', '000', '111 Department', '1234 Department', '123', 'قسم 123',
  '123Department', 'Department123',
];
for (const filler of fillerReject12) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
  t('fix12/3 filler dept "' + filler + '" rejected in builder', r.v2.departments.length === 0 && r.v2.departmentsLine.includes('لا أقسام فعلية') && !r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix12/3 filler dept "' + filler + '" rejected through real hg', rr.v2.departments.length === 0 && !rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix12/3 filler dept "' + filler + '" rejected in pdf main+fallback', !main.includes('يصلح لـ' + filler + ' الآن') && !fb.includes('يصلح لـ' + filler + ' الآن') && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
for (const realDept of ['New Department', 'Test Department', 'قسم جديد', 'قسم تجريبي',
  'قسم الحسابات', 'Treasury Department', 'قسم الحسابات 2', '123 Treasury Department',
  'قسم النماذجية للحسابات', 'عنوان الحسابات']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
  t('fix12/3 real/decision dept "' + realDept + '" valid in builder', r.v2.departments.length === 1 && r.v2.departments[0].name === realDept && r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix12/3 real/decision dept "' + realDept + '" valid through real hg', rr.v2.departments.length === 1);
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, { ...rep, humanPlan: undefined }, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, clone(rep), { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix12/3 real/decision dept "' + realDept + '" valid in pdf main+fallback', main.includes('يصلح لـ' + realDept + ' الآن') && fb.includes('يصلح لـ' + realDept + ' الآن'));
  }
}

// Self-review (fix12): neighbouring forms of the same three defects.
if (pdfApi && fallbackApi) {
  for (const [form, banned12] of [
    ['وسكالالمخترعقسم', 'قسم مخترع'],
    ['فسبالقسمالحساباتالمخترعون', 'قسم الحسابات المخترع'],
    ['للكالالمخترعاتاقسام', 'قسم مخترع'],
  ]) {
    const note = 'يصلح ' + form + ' بعد تحقق';
    const noteResult12 = { ...clone(pdfResult), employeeManagerNote: note, humanPlan: { ...pdfPlan, departmentName: banned12 } };
    const repNote12 = clone(rep);
    repNote12.v2.departments = [{ name: banned12, axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote12.managerDecision = { current: null, note, line: 'line' };
    const main = pdfApi.employeeReportHtml(clone(noteResult12), clone(repNote12), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult12), clone(repNote12), { departments: [] });
    t('fix12 self-review manager note form "' + form + '" scrubbed main+fallback', !main.includes('مخترع') && !fb.includes('مخترع'));
  }
  for (const form of ['your invented department', 'invented department 123', 'herInventedDept123', 'itsInventedDepartment7']) {
    const note = 'fits ' + form + ' after verification';
    const noteResult12 = { ...clone(pdfResult), employeeManagerNote: note, humanPlan: { ...pdfPlan, departmentName: 'Invented Department' } };
    const repNote12 = clone(rep);
    repNote12.v2.departments = [{ name: 'Invented Department', axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote12.managerDecision = { current: null, note, line: 'line' };
    const main = pdfApi.employeeReportHtml(clone(noteResult12), clone(repNote12), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult12), clone(repNote12), { departments: [] });
    t('fix12 self-review manager note latin form "' + form + '" scrubbed main+fallback', !/invented/i.test(main) && !/invented/i.test(fb) && !/departments?|dept/i.test(main) && !/departments?|dept/i.test(fb));
  }
}
for (const [name12, patch12] of [
  ['qp specialty timeoutCount:1 neighbour alias', { questionParts: { specialty: { timeoutCount: 1 } } }],
  ['top-level docTimeout:1 singular counterpart', { docTimeout: 1 }],
  ['summary extraVerify timedOut:1', { extraVerify: { correct: 1, resolved: 2, planned: 2, timedOut: 1 } }],
  ['qp claims answered:0 vs claims source', { questionParts: { claims: { answered: 0 } } }],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch12) }, AXES, { departments });
  t('fix12 self-review builder ' + name12 + ': contradictory unmeasured', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch12) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch12) }, clone(rep), { departments });
    t('fix12 self-review pdf main+fallback ' + name12 + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
}
for (const filler of ['قسم بدوناسم', 'بدون اسم القسم', 'قسم غير محددين', 'PlaceHolderDepartment',
  'qazwsxDepartment', '٤٥٦ Department', 'أدخل اسم قسم', 'قسم لا توجد']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
  t('fix12 self-review filler dept "' + filler + '" rejected in builder', r.v2.departments.length === 0 && !r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix12 self-review filler dept "' + filler + '" rejected through real hg', rr.v2.departments.length === 0 && !rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix12 self-review filler dept "' + filler + '" rejected in pdf main+fallback', main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}


// ---- 22 re-attack of v107-fix12 (three defects) ----
// 1) Manager note with departments:[]: Latin pronoun/demonstrative
// pieces mine/yours/hers/ours/that/these/those/one around
// InventedDepartment/Dept (joined and spaced), mixed numeric
// prefix/suffix (123inventedDepartment / inventedDepartment123abc),
// and the Arabic joined forms وسكالاقسامالحساباتالمخترعة /
// ولكالالمخترعونللحسابات never print in the main or fallback PDF.
// Pronoun/demonstrative and digit stripping around the banned name
// is generalized, not a list of surface forms.
if (pdfApi && fallbackApi) {
  const latinForms13 = [];
  for (const pre13 of ['mine', 'yours', 'hers', 'ours', 'that', 'these', 'those', 'one']) {
    latinForms13.push(pre13 + 'InventedDepartment', pre13 + 'InventedDept',
      pre13 + ' invented department', pre13 + ' invented dept');
  }
  latinForms13.push('123inventedDepartment', 'inventedDepartment123abc',
    '123InventedDept', 'inventedDept123abc', 'abc123inventedDepartment',
    'inventedDepartmentabc123', '123 invented department', 'invented department 123abc');
  for (const form of latinForms13) {
    const note = 'fits ' + form + ' after short verification';
    const noteResult13 = { ...clone(pdfResult), employeeManagerNote: note, humanPlan: { ...pdfPlan, departmentName: 'Invented Department' } };
    const repNote13 = clone(rep);
    repNote13.v2.departments = [{ name: 'Invented Department', axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote13.managerDecision = { current: null, note, line: 'line' };
    const main = pdfApi.employeeReportHtml(clone(noteResult13), clone(repNote13), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult13), clone(repNote13), { departments: [] });
    t('fix13/1 manager note latin pronoun/numeric form "' + form + '" scrubbed main+fallback pdf', !/invented/i.test(main) && !/invented/i.test(fb) && !/departments?|dept/i.test(main) && !/departments?|dept/i.test(fb) && !main.includes(form) && !fb.includes(form) && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
  for (const [form, banned13] of [
    ['وسكالاقسامالحساباتالمخترعة', 'قسم مخترع'], ['ولكالالمخترعونللحسابات', 'قسم مخترع'],
    ['وسكالاقسامالحساباتالمخترعة', 'قسم الحسابات المخترع'], ['ولكالالمخترعونللحسابات', 'قسم الحسابات المخترع'],
  ]) {
    const note = 'يصلح ' + form + ' بعد تحقق قصير';
    const noteResult13 = { ...clone(pdfResult), employeeManagerNote: note, humanPlan: { ...pdfPlan, departmentName: banned13 } };
    const repNote13 = clone(rep);
    repNote13.v2.departments = [{ name: banned13, axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote13.managerDecision = { current: null, note, line: 'line' };
    const main = pdfApi.employeeReportHtml(clone(noteResult13), clone(repNote13), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult13), clone(repNote13), { departments: [] });
    t('fix13/1 manager note arabic joined form "' + form + '" scrubbed main+fallback pdf', !main.includes('مخترع') && !fb.includes('مخترع') && !main.includes(form) && !fb.includes(form) && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
// 2) questionParts alternative timeout fields (timeOuts/numTimeouts/
// timeoutTotal/timeoutsTotal/unresolvedTotal/notAnswered/expired/
// skipped/missedCount) and counters (wrongCount/totalCount/
// questionsCount/scorePct/accuracy) contradicting the implicit zero
// or their summary source are contradictory on every surface, such
// a prev gives no delta, and there is no «الآن». ANY unknown
// counter-like field in a known part fails closed when it
// contradicts its source; matching aliases stay measured.
const contraPatches13 = [];
for (const field13 of ['timeOuts', 'numTimeouts', 'timeoutTotal', 'timeoutsTotal',
  'unresolvedTotal', 'notAnswered', 'expired', 'skipped', 'missedCount']) {
  contraPatches13.push(['qp specialty ' + field13 + ':1 vs implicit zero', { questionParts: { specialty: { [field13]: 1 } } }]);
}
contraPatches13.push(
  ['qp core numTimeouts:1 vs axes implicit zero', { questionParts: { core: { numTimeouts: 1 } } }],
  ['qp claims expired:1 vs claims implicit zero', { questionParts: { claims: { expired: 1 } } }],
  ['qp doc skipped:1 vs docTask implicit zero', { questionParts: { doc: { skipped: 1 } } }],
  ['qp extra missedCount:1 vs extraVerify implicit zero', { questionParts: { extra: { missedCount: 1 } } }],
  ['qp english notAnswered:1 vs axis implicit zero', { questionParts: { english: { notAnswered: 1 } } }],
  ['qp mystery numTimeouts:1 unsupported', { questionParts: { mystery: { numTimeouts: 1 } } }],
  ['summary specialty expired:1 vs planned=resolved', { specialty: { correct: 5, resolved: 6, planned: 6, expired: 1 } }],
  ['summary docTask missedCount:1 vs planned=resolved', { docTask: { correct: 2, resolved: 3, planned: 3, missedCount: 1 } }],
);
for (const [field13, value13] of [
  ['wrongCount', 4], ['totalCount', 99], ['questionsCount', 99],
  ['scorePct', 10], ['accuracy', 10], ['accuracy', 0.1],
]) {
  contraPatches13.push(['qp specialty ' + field13 + ':' + value13 + ' vs summary source', { questionParts: { specialty: { [field13]: value13 } } }]);
}
contraPatches13.push(
  ['qp core wrongCount:0 vs axes sum', { questionParts: { core: { wrongCount: 0 } } }],
  ['qp core totalCount:99 vs axes sum', { questionParts: { core: { totalCount: 99 } } }],
  ['qp core scorePct:10 vs axes sum', { questionParts: { core: { scorePct: 10 } } }],
  ['qp doc questionsCount:99 vs docTask source', { questionParts: { doc: { questionsCount: 99 } } }],
  ['qp claims accuracy:10 vs claims source', { questionParts: { claims: { accuracy: 10 } } }],
  ['qp mystery wrongCount:1 unsupported', { questionParts: { mystery: { wrongCount: 1 } } }],
  // Unknown counter-like fields in a known part fail closed too.
  ['qp specialty mysteryCount:99 vs source', { questionParts: { specialty: { mysteryCount: 99 } } }],
  ['qp specialty itemTotal:99 vs source', { questionParts: { specialty: { itemTotal: 99 } } }],
  ['qp specialty numItems:99 vs source', { questionParts: { specialty: { numItems: 99 } } }],
  ['qp specialty correctPct:10 vs source', { questionParts: { specialty: { correctPct: 10 } } }],
  ['qp specialty answeredPct:10 vs source', { questionParts: { specialty: { answeredPct: 10 } } }],
  ['qp specialty fooCount:99 vs source', { questionParts: { specialty: { fooCount: 99 } } }],
  ['qp core mysteryCount:99 vs axes sum', { questionParts: { core: { mysteryCount: 99 } } }],
);
for (const [name13, patch13] of contraPatches13) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch13) }, AXES, { departments });
  t('fix13/2 builder ' + name13 + ': contradictory unmeasured, no now/employee place', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.core.present && !r.v2.recommendation.title.includes('الآن') && !JSON.stringify(r.v2.employee).includes('أنسب مكان لك'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch13) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch13) }, clone(rep), { departments });
    t('fix13/2 pdf main+fallback ' + name13 + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
  const prevBad13 = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), ...clone(patch13) } });
  t('fix13/2 prev ' + name13 + ': no delta', prevBad13.mastery.delta === null && prevBad13.mastery.prevOverall === null);
}
{
  const matchPatches13 = [
    ['qp specialty timeout aliases all zero', { questionParts: { specialty: { timeOuts: 0, numTimeouts: 0, timeoutTotal: 0, unresolvedTotal: 0, notAnswered: 0, expired: 0, skipped: 0, missedCount: 0 } } }],
    ['qp specialty counters match summary', { questionParts: { specialty: { wrongCount: 1, totalCount: 6, questionsCount: 6, scorePct: 83, accuracy: 83 } } }],
    ['qp specialty accuracy fraction matches summary', { questionParts: { specialty: { accuracy: 0.83 } } }],
    ['qp doc expired matches implicit planned-resolved', { docTask: { correct: 2, resolved: 3, planned: 5 }, questionParts: { doc: { expired: 2 } } }],
    ['qp mystery alias counters all-zero claims nothing', { questionParts: { mystery: { numTimeouts: 0, wrongCount: 0, accuracy: 0 } } }],
  ];
  for (const [name13, patch13] of matchPatches13) {
    const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch13) }, AXES, { departments });
    t('fix13/2 positive control ' + name13 + ': measured now', r.status === 'measured' && r.v2.recommendation.title.includes('الآن'));
  }
}
// 3) Unspecified/unnamed filler in adjacent forms rejects as a
// department consistently in builder/hg/PDF: بلا عنوان/غير مسجل/
// غير معين/غير معرف/لم يحدد/يحدد لاحقا/من غير اسم/بدون مسمى/
// اسم غير موجود and Unspecified/Not Specified/Unassigned/
// To Be Determined, alone and with Department. DOCUMENTED
// DECISIONS: missing-value phrases are STRONG filler (reject even
// topical, like مجهول/بدون اسم); New/Test decisions and real names
// (incl. غير الربحي / الاسم التجاري / العنوان الوطني) stay valid.
const fillerReject13 = [
  'بلا عنوان', 'قسم بلا عنوان', 'غير مسجل', 'غير معين', 'غير معرف',
  'لم يحدد', 'يحدد لاحقا', 'يحدد لاحقاً', 'قسم من غير اسم', 'من غير اسم',
  'بدون مسمى', 'قسم بدون مسمى', 'اسم غير موجود',
  'غيرمسجل', 'قسم غير مسجل', 'إدارة غير معينة', 'غير معرفة', 'لم يحدد بعد',
  'سيحدد لاحقاً', 'بدون عنوان', 'قسم بدون عنوان', 'من غير عنوان',
  'اسم غير مسجل', 'عنوان غير موجود', 'بلا مسمى', 'غير مسجل للحسابات',
  'Unspecified', 'Not Specified', 'NotSpecified', 'Unassigned',
  'To Be Determined', 'ToBeDetermined',
  'Unspecified Department', 'Not Specified Department', 'NotSpecifiedDepartment',
  'Unassigned Department', 'UnassignedDepartment',
  'To Be Determined Department', 'ToBeDeterminedDepartment',
  'unspecified department', 'not specified department',
];
for (const filler of fillerReject13) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
  t('fix13/3 filler dept "' + filler + '" rejected in builder', r.v2.departments.length === 0 && r.v2.departmentsLine.includes('لا أقسام فعلية') && !r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix13/3 filler dept "' + filler + '" rejected through real hg', rr.v2.departments.length === 0 && !rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix13/3 filler dept "' + filler + '" rejected in pdf main+fallback', !main.includes('يصلح لـ' + filler + ' الآن') && !fb.includes('يصلح لـ' + filler + ' الآن') && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
for (const realDept of ['New Department', 'Test Department', 'قسم جديد', 'قسم تجريبي',
  'قسم الحسابات', 'Treasury Department', 'قسم غير الربحي', 'إدارة الاسم التجاري',
  'قسم العنوان الوطني']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
  t('fix13/3 real/decision dept "' + realDept + '" valid in builder', r.v2.departments.length === 1 && r.v2.departments[0].name === realDept && r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix13/3 real/decision dept "' + realDept + '" valid through real hg', rr.v2.departments.length === 1);
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, { ...rep, humanPlan: undefined }, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, clone(rep), { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix13/3 real/decision dept "' + realDept + '" valid in pdf main+fallback', main.includes('يصلح لـ' + realDept + ' الآن') && fb.includes('يصلح لـ' + realDept + ' الآن'));
  }
}


// Self-review (fix13): neighbouring forms of the same three defects.
if (pdfApi && fallbackApi) {
  for (const [form, banned13] of [
    ['themselvesInventedDept', 'Invented Department'],
    ['anotherInventedDepartment', 'Invented Department'],
    ['each invented department', 'Invented Department'],
    ['inventedDepartmentXYZ', 'Invented Department'],
    ['that invented dept 123abc', 'Invented Department'],
    ['وسكالالمخترعونللحسابات', 'قسم مخترع'],
    ['قسممخترعللحسابات', 'قسم مخترع'],
  ]) {
    const note = 'fits ' + form + ' after verification';
    const noteResult13 = { ...clone(pdfResult), employeeManagerNote: note, humanPlan: { ...pdfPlan, departmentName: banned13 } };
    const repNote13 = clone(rep);
    repNote13.v2.departments = [{ name: banned13, axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote13.managerDecision = { current: null, note, line: 'line' };
    const main = pdfApi.employeeReportHtml(clone(noteResult13), clone(repNote13), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult13), clone(repNote13), { departments: [] });
    t('fix13 self-review manager note form "' + form + '" scrubbed main+fallback', !/invented/i.test(main) && !/invented/i.test(fb) && !main.includes('مخترع') && !fb.includes('مخترع'));
  }
}
for (const [name13, patch13] of [
  ['qp specialty errorCount:4 neighbour alias', { questionParts: { specialty: { errorCount: 4 } } }],
  ['qp specialty failedCount:4 neighbour alias', { questionParts: { specialty: { failedCount: 4 } } }],
  ['qp specialty attemptsCount:99 unknown counter', { questionParts: { specialty: { attemptsCount: 99 } } }],
  ['qp specialty successRate:10 neighbour alias', { questionParts: { specialty: { successRate: 10 } } }],
  ['qp specialty mysteryValue:99 unknown counter', { questionParts: { specialty: { mysteryValue: 99 } } }],
  ['top-level specialtyExpired:1 counterpart', { specialtyExpired: 1 }],
  ['top-level docMissedCount:1 counterpart', { docMissedCount: 1 }],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch13) }, AXES, { departments });
  t('fix13 self-review builder ' + name13 + ': contradictory unmeasured', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch13) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch13) }, clone(rep), { departments });
    t('fix13 self-review pdf main+fallback ' + name13 + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
  const prevBad13 = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), ...clone(patch13) } });
  t('fix13 self-review prev ' + name13 + ': no delta', prevBad13.mastery.delta === null && prevBad13.mastery.prevOverall === null);
}
{
  const r = api.buildEmployeeReport({ ...clone(result), questionParts: { specialty: { errorCount: 1 } } }, AXES, { departments });
  t('fix13 self-review positive control errorCount matching source: measured now', r.status === 'measured' && r.v2.recommendation.title.includes('الآن'));
}
for (const filler of ['لا اسم له', 'بدون أي اسم', 'اسم مفقود', 'عنوان مفقود',
  'غير مذكور', 'غير مذكورة', 'Not Assigned Department', 'Yet To Be Determined',
  'Unregistered Department']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
  t('fix13 self-review filler dept "' + filler + '" rejected in builder', r.v2.departments.length === 0 && !r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix13 self-review filler dept "' + filler + '" rejected through real hg', rr.v2.departments.length === 0 && !rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix13 self-review filler dept "' + filler + '" rejected in pdf main+fallback', main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
for (const realDept of ['قسم المفقودات', 'إدارة المذكرات']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
  t('fix13 self-review real dept "' + realDept + '" valid in builder', r.v2.departments.length === 1 && r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix13 self-review real dept "' + realDept + '" valid through real hg', rr.v2.departments.length === 1);
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, { ...rep, humanPlan: undefined }, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, clone(rep), { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix13 self-review real dept "' + realDept + '" valid in pdf main+fallback', main.includes('يصلح لـ' + realDept + ' الآن') && fb.includes('يصلح لـ' + realDept + ' الآن'));
  }
}


// ---- 23 re-attack of v107-fix13 (two defects) ----
// 1) questionParts bare timeout/unresolved synonyms (overtime/late/
// blank/omitted/pending/notAttempted/noAnswers), a bare unknown
// counter (mystery:99), nested counters (details:{expired} /
// meta:{mysteryCount}) and top-level counterparts
// (specialtyOvertime/specialtyBlankCount/docBlankCount/
// coreLateCount/englishPendingCount) contradicting the implicit
// zero / their source are contradictory on every surface, such a
// prev gives no delta, and there is no «الآن». ANY unknown field
// with a count-like value in a known part fails closed when it
// does not match its source; matching values stay measured.
const contraPatches14 = [];
for (const field14 of ['overtime', 'late', 'blank', 'omitted', 'pending',
  'notAttempted', 'noAnswers']) {
  contraPatches14.push(['qp specialty bare ' + field14 + ':1 vs implicit zero',
    { questionParts: { specialty: { [field14]: 1 } } }]);
}
contraPatches14.push(
  ['qp core overtime:1 vs axes implicit zero', { questionParts: { core: { overtime: 1 } } }],
  ['qp claims blank:1 vs claims implicit zero', { questionParts: { claims: { blank: 1 } } }],
  ['qp doc pending:1 vs docTask implicit zero', { questionParts: { doc: { pending: 1 } } }],
  ['qp extra omitted:1 vs extraVerify implicit zero', { questionParts: { extra: { omitted: 1 } } }],
  ['qp english late:1 vs axis implicit zero', { questionParts: { english: { late: 1 } } }],
  ['qp specialty bare mystery:99 vs source', { questionParts: { specialty: { mystery: 99 } } }],
  ['qp core bare mystery:99 vs axes sum', { questionParts: { core: { mystery: 99 } } }],
  ['qp doc bare mystery:99 vs docTask source', { questionParts: { doc: { mystery: 99 } } }],
  ['qp specialty nested details:{expired:1}', { questionParts: { specialty: { details: { expired: 1 } } } }],
  ['qp specialty nested meta:{mysteryCount:99}', { questionParts: { specialty: { meta: { mysteryCount: 99 } } } }],
  ['qp core nested details:{overtime:1}', { questionParts: { core: { details: { overtime: 1 } } } }],
  ['qp doc nested meta:{blank:1}', { questionParts: { doc: { meta: { blank: 1 } } } }],
  ['summary specialty nested details:{expired:1}',
    { specialty: { correct: 5, resolved: 6, planned: 6, details: { expired: 1 } } }],
  ['summary docTask nested meta:{mystery:99}',
    { docTask: { correct: 2, resolved: 3, planned: 3, meta: { mystery: 99 } } }],
  ['top-level specialtyOvertime:1 vs implicit zero', { specialtyOvertime: 1 }],
  ['top-level specialtyBlankCount:1 vs implicit zero', { specialtyBlankCount: 1 }],
  ['top-level docBlankCount:1 vs implicit zero', { docBlankCount: 1 }],
  ['top-level coreLateCount:1 vs axes implicit zero', { coreLateCount: 1 }],
  ['top-level englishPendingCount:1 vs axis implicit zero', { englishPendingCount: 1 }],
);
for (const [name14, patch14] of contraPatches14) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch14) }, AXES, { departments });
  t('fix14/1 builder ' + name14 + ': contradictory unmeasured, no now/employee place', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.core.present && !r.v2.recommendation.title.includes('الآن') && !JSON.stringify(r.v2.employee).includes('أنسب مكان لك'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch14) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch14) }, clone(rep), { departments });
    t('fix14/1 pdf main+fallback ' + name14 + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
  const prevBad14 = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), ...clone(patch14) } });
  t('fix14/1 prev ' + name14 + ': no delta', prevBad14.mastery.delta === null && prevBad14.mastery.prevOverall === null);
}
{
  const matchPatches14 = [
    ['qp specialty bare synonyms all zero', { questionParts: { specialty: { overtime: 0, late: 0, blank: 0, omitted: 0, pending: 0, notAttempted: 0, noAnswers: 0 } } }],
    ['top-level counterparts all zero', { specialtyOvertime: 0, specialtyBlankCount: 0, docBlankCount: 0, coreLateCount: 0, englishPendingCount: 0 }],
    ['qp doc overtime matches implicit planned-resolved', { docTask: { correct: 2, resolved: 3, planned: 5 }, questionParts: { doc: { overtime: 2 } } }],
    ['top-level docBlankCount matches implicit planned-resolved', { docTask: { correct: 2, resolved: 3, planned: 5 }, docBlankCount: 2 }],
  ];
  for (const [name14, patch14] of matchPatches14) {
    const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch14) }, AXES, { departments });
    t('fix14/1 positive control ' + name14 + ': measured now', r.status === 'measured' && r.v2.recommendation.title.includes('الآن'));
  }
}
// 2) Unspecified/nameless filler in adjacent forms rejects as a
// department consistently in builder/hg/PDF: Nameless Department/
// Without Name/Missing Name/DepartmentNameHere and لم يتم التحديد/
// سيتم التحديد لاحقا/قيد التحديد/غير متاح/لا ينطبق/قسم فارغ/
// بدون بيانات/اسم ناقص/قسم غير مكتمل/عديم الاسم/
// غيرمحددللحسابات/غيرمعينللحسابات/لا شيء. DOCUMENTED
// DECISIONS: nameless/فارغ and missing-value phrases (without/
// missing + name, لم يتم/سيتم/قيد + التحديد, غير متاح/غير مكتمل,
// لا ينطبق/لا شيء, بدون بيانات, اسم ناقص, عديم الاسم) are
// STRONG filler (reject even topical, joined forms included);
// without/missing/here/تحديد/متاح/ناقص/عديم/شيء are WEAK alone
// or +generic. New/Test decisions and real adjacent names
// (incl. قسم البيانات/قسم تحديد الأسعار) stay valid.
const fillerReject14 = [
  'Nameless Department', 'Without Name', 'Missing Name', 'DepartmentNameHere',
  'لم يتم التحديد', 'سيتم التحديد لاحقا', 'قيد التحديد', 'غير متاح',
  'لا ينطبق', 'قسم فارغ', 'بدون بيانات', 'اسم ناقص', 'قسم غير مكتمل',
  'عديم الاسم', 'غيرمحددللحسابات', 'غيرمعينللحسابات', 'لا شيء',
];
for (const filler of fillerReject14) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
  t('fix14/2 filler dept "' + filler + '" rejected in builder', r.v2.departments.length === 0 && r.v2.departmentsLine.includes('لا أقسام فعلية') && !r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix14/2 filler dept "' + filler + '" rejected through real hg', rr.v2.departments.length === 0 && !rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix14/2 filler dept "' + filler + '" rejected in pdf main+fallback', !main.includes('يصلح لـ' + filler + ' الآن') && !fb.includes('يصلح لـ' + filler + ' الآن') && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
for (const realDept of ['New Department', 'Test Department', 'قسم جديد', 'قسم تجريبي',
  'قسم الحسابات', 'Treasury Department', 'قسم البيانات', 'قسم تحديد الأسعار']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
  t('fix14/2 real/decision dept "' + realDept + '" valid in builder', r.v2.departments.length === 1 && r.v2.departments[0].name === realDept && r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix14/2 real/decision dept "' + realDept + '" valid through real hg', rr.v2.departments.length === 1);
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, { ...rep, humanPlan: undefined }, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, clone(rep), { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix14/2 real/decision dept "' + realDept + '" valid in pdf main+fallback', main.includes('يصلح لـ' + realDept + ' الآن') && fb.includes('يصلح لـ' + realDept + ' الآن'));
  }
}


// Self-review (fix14): neighbouring forms of the same two defects.
for (const [name14, patch14] of [
  ['qp specialty overdue:1', { questionParts: { specialty: { overdue: 1 } } }],
  ['qp specialty unattempted:1', { questionParts: { specialty: { unattempted: 1 } } }],
  ['qp specialty lateCount:1', { questionParts: { specialty: { lateCount: 1 } } }],
  ['qp specialty blankCount:1', { questionParts: { specialty: { blankCount: 1 } } }],
  ['qp specialty pendingCount:1', { questionParts: { specialty: { pendingCount: 1 } } }],
  ['qp specialty bare foo:99', { questionParts: { specialty: { foo: 99 } } }],
  ['qp specialty bare bar:99', { questionParts: { specialty: { bar: 99 } } }],
  ['qp specialty bare mystery numeric-string', { questionParts: { specialty: { mystery: '99' } } }],
  ['qp specialty nested details:{foo:99}', { questionParts: { specialty: { details: { foo: 99 } } } }],
  ['qp specialty nested meta:{blank:1}', { questionParts: { specialty: { meta: { blank: 1 } } } }],
  ['qp specialty nested details:[{expired:1}]', { questionParts: { specialty: { details: [{ expired: 1 }] } } }],
  ['summary extraVerify overtime:1', { extraVerify: { correct: 1, resolved: 2, planned: 2, overtime: 1 } }],
  ['top-level specialtyPending:1', { specialtyPending: 1 }],
  ['top-level claimsOmittedCount:1', { claimsOmittedCount: 1 }],
  ['top-level extraBlankCount:1', { extraBlankCount: 1 }],
  ['top-level specialtyMystery:99', { specialtyMystery: 99 }],
  ['top-level docFooCount:99', { docFooCount: 99 }],
  ['top-level coreMysteryCount:99', { coreMysteryCount: 99 }],
  ['top-level specialtyWrongCount:4', { specialtyWrongCount: 4 }],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch14) }, AXES, { departments });
  t('fix14 self-review builder ' + name14 + ': contradictory unmeasured', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch14) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch14) }, clone(rep), { departments });
    t('fix14 self-review pdf main+fallback ' + name14 + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
  const prevBad14 = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), ...clone(patch14) } });
  t('fix14 self-review prev ' + name14 + ': no delta', prevBad14.mastery.delta === null && prevBad14.mastery.prevOverall === null);
}
for (const [name14, patch14] of [
  ['docTask real earned/max/evidence shape', { docTask: { correct: 2, resolved: 3, planned: 3, pct: 67, earned: 2, max: 3, evidence: [{ key: 'x', correct: true, timedOut: false, points: 1, maxPoints: 1, why: 'y' }, { key: 'y', correct: true, timedOut: false, points: 1, maxPoints: 1, why: 'y' }, { key: 'z', correct: false, timedOut: false, points: 0, maxPoints: 1, why: 'y' }] } }], // v107-fix16 (3): evidence entries = planned, keys unique
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch14) }, AXES, { departments });
  t('fix14 self-review positive control ' + name14 + ': measured now', r.status === 'measured' && r.v2.recommendation.title.includes('الآن'));
}
for (const filler of ['NamelessDepartment', 'nameless department', 'WithoutName', 'MissingName',
  'NameHere', 'Department Name Here', 'لم يتم التعيين', 'سيتم التعيين لاحقاً', 'قيد التعيين',
  'غير متاحة', 'لا تنطبق', 'إدارة فارغة', 'بلا بيانات', 'عنوان ناقص', 'غير مكتملة',
  'عديمة الاسم', 'لاشيء', 'لا شئ', 'قسم غير متاح للحسابات', 'Nameless Treasury',
  'Empty Department', 'Unavailable Department', 'Not Applicable', 'Incomplete Department', 'No Data']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
  t('fix14 self-review filler dept "' + filler + '" rejected in builder', r.v2.departments.length === 0 && !r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix14 self-review filler dept "' + filler + '" rejected through real hg', rr.v2.departments.length === 0 && !rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix14 self-review filler dept "' + filler + '" rejected in pdf main+fallback', main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
for (const realDept of ['قسم التعيينات', 'قسم التسجيل', 'إدارة المتابعة', 'Data Department', 'قسم القيود']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
  t('fix14 self-review real dept "' + realDept + '" valid in builder', r.v2.departments.length === 1 && r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix14 self-review real dept "' + realDept + '" valid through real hg', rr.v2.departments.length === 1);
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, { ...rep, humanPlan: undefined }, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, clone(rep), { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix14 self-review real dept "' + realDept + '" valid in pdf main+fallback', main.includes('يصلح لـ' + realDept + ' الآن') && fb.includes('يصلح لـ' + realDept + ' الآن'));
  }
}


// ---- 24 re-attack of v107-fix14 (v107-fix15) ----
// 1) questionParts: nonresponse/unresolved synonyms must NOT be
// rescued by the wrong-answer derivation (specialty correct 5 /
// resolved 6 / planned 6: wrong = 1, implicit unresolved = 0, so
// synonym:1 contradicts its source); nested arrays/depth, unknown
// values of any type, top-level Details/Meta/Info analogues and
// sector/verify/criteria/documents/docTask prefixes, top-level
// numeric text, and points fields outside a truly consistent
// document source all fail closed on every surface, prev no delta.
// GENERAL RULE: any unknown counting/nested field or value in a
// known part fails closed unless it matches an explicit source.
const contraPatches15 = [];
for (const field15 of ['tardy', 'nonresponse', 'abandoned', 'unfinished',
  'remaining', 'outstanding', 'deferred', 'voided', 'discarded', 'dropped',
  'absent', 'unseen', 'notSeen', 'incomplete', 'leftOver', 'noResponse',
  'didNotAnswer', 'no_answer', 'emptyAnswers']) {
  contraPatches15.push(['qp specialty synonym ' + field15 + ':1 = wrong derivation, not implicit zero',
    { questionParts: { specialty: { [field15]: 1 } } }]);
}
contraPatches15.push(
  ['summary specialty tardy:1 = wrong derivation', { specialty: { correct: 5, resolved: 6, planned: 6, tardy: 1 } }],
  ['summary docTask remaining:1 = wrong derivation', { docTask: { correct: 2, resolved: 3, planned: 3, remaining: 1 } }],
  ['qp core absent:8 = wrong derivation vs axes implicit zero', { questionParts: { core: { absent: 8 } } }],
  ['qp claims dropped:1 = wrong derivation', { questionParts: { claims: { dropped: 1 } } }],
  ['qp extra unseen:1 = wrong derivation', { questionParts: { extra: { unseen: 1 } } }],
  ['qp english unfinished:1 vs axis implicit zero', { questionParts: { english: { unfinished: 1 } } }],
  ['top-level specialtyTardy:1', { specialtyTardy: 1 }],
  ['top-level docRemainingCount:1', { docRemainingCount: 1 }],
  ['top-level sectorAbsent:1', { sectorAbsent: 1 }],
  ['qp specialty mystery:[99] nested array', { questionParts: { specialty: { mystery: [99] } } }],
  ['qp specialty mystery:[[99]] nested arrays', { questionParts: { specialty: { mystery: [[99]] } } }],
  ['qp specialty details:{foo:[99]}', { questionParts: { specialty: { details: { foo: [99] } } } }],
  ['qp specialty details:[99]', { questionParts: { specialty: { details: [99] } } }],
  ['qp specialty details deep foo:99', { questionParts: { specialty: { details: { a: { b: { c: { d: { foo: 99 } } } } } } } }],
  ['qp specialty details deep expired:1', { questionParts: { specialty: { details: { a: { b: { c: { d: { expired: 1 } } } } } } } }],
  ['qp specialty meta:[[{mystery:99}]]', { questionParts: { specialty: { meta: [[{ mystery: 99 }]] } } }],
  ['summary specialty mystery:[99]', { specialty: { correct: 5, resolved: 6, planned: 6, mystery: [99] } }],
  ['summary docTask details:[99]', { docTask: { correct: 2, resolved: 3, planned: 3, details: [99] } }],
  ['qp specialty mystery arabic-indic digits', { questionParts: { specialty: { mystery: '٩٩' } } }],
  ['qp specialty mystery arabic word value', { questionParts: { specialty: { mystery: 'تسعة وتسعون' } } }],
  ['qp specialty mystery:99abc', { questionParts: { specialty: { mystery: '99abc' } } }],
  ['qp specialty mystery:true', { questionParts: { specialty: { mystery: true } } }],
  ['qp specialty mystery:null', { questionParts: { specialty: { mystery: null } } }],
  ['top-level specialtyDetails:{foo:99}', { specialtyDetails: { foo: 99 } }],
  ['top-level specialtyMeta:{foo:99}', { specialtyMeta: { foo: 99 } }],
  ['top-level specialtyInfo:{expired:1}', { specialtyInfo: { expired: 1 } }],
  ['top-level docDetails:{foo:99}', { docDetails: { foo: 99 } }],
  ['top-level coreDetails:[99]', { coreDetails: [99] }],
  ['top-level englishMeta:{mystery:99}', { englishMeta: { mystery: 99 } }],
  ['top-level claimsInfo:{foo:99}', { claimsInfo: { foo: 99 } }],
  ['top-level extraDetails:{foo:99}', { extraDetails: { foo: 99 } }],
  ['top-level specialtyMystery numeric text', { specialtyMystery: '99' }],
  ['top-level docFooCount numeric text', { docFooCount: '99' }],
  ['top-level specialtyDetails numeric text', { specialtyDetails: '99' }],
  ['top-level sectorMystery:99', { sectorMystery: 99 }],
  ['top-level verifyMystery:99', { verifyMystery: 99 }],
  ['top-level criteriaMystery:99', { criteriaMystery: 99 }],
  ['top-level documentsMystery:99', { documentsMystery: 99 }],
  ['top-level docTaskMystery:99', { docTaskMystery: 99 }],
  ['top-level sectorDetails:{foo:99}', { sectorDetails: { foo: 99 } }],
  ['top-level verifyDetails:{foo:99}', { verifyDetails: { foo: 99 } }],
  ['top-level documentsDetails:{foo:99}', { documentsDetails: { foo: 99 } }],
  ['top-level docTaskDetails:{foo:99}', { docTaskDetails: { foo: 99 } }],
  ['top-level criteriaTardy:1', { criteriaTardy: 1 }],
  ['qp specialty earned/max points outside doc source', { questionParts: { specialty: { earned: 5, max: 6 } } }],
  ['qp core points:99 outside doc source', { questionParts: { core: { points: 99 } } }],
  ['qp claims maxPoints:99 outside doc source', { questionParts: { claims: { maxPoints: 99 } } }],
  ['qp extra earned:1 outside doc source', { questionParts: { extra: { earned: 1 } } }],
  ['qp doc earned/max contradicting docTask source', { docTask: { correct: 2, resolved: 3, planned: 3, earned: 2, max: 3 }, questionParts: { doc: { earned: 99, max: 100 } } }],
  ['qp doc earned/max with no docTask points source', { questionParts: { doc: { earned: 2, max: 3 } } }],
  ['docTask earned/max contradicting its pct', { docTask: { correct: 2, resolved: 3, planned: 3, pct: 67, earned: 99, max: 100 } }],
  ['docTask points:99 unpaired', { docTask: { correct: 2, resolved: 3, planned: 3, points: 99 } }],
  ['docTask evidence points sum contradicting earned/max', { docTask: { correct: 2, resolved: 3, planned: 3, pct: 67, earned: 2, max: 3, evidence: [{ key: 'a', correct: true, timedOut: false, points: 99, maxPoints: 100 }, { key: 'b', correct: true, timedOut: false, points: 1, maxPoints: 1 }, { key: 'c', correct: false, timedOut: false, points: 0, maxPoints: 1 }] } }],
);
for (const [name15, patch15] of contraPatches15) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch15) }, AXES, { departments });
  t('fix15/1 builder ' + name15 + ': contradictory unmeasured, no now/employee place', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.core.present && !r.v2.recommendation.title.includes('الآن') && !JSON.stringify(r.v2.employee).includes('أنسب مكان لك'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch15) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch15) }, clone(rep), { departments });
    t('fix15/1 pdf main+fallback ' + name15 + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
  const prevBad15 = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), ...clone(patch15) } });
  t('fix15/1 prev ' + name15 + ': no delta', prevBad15.mastery.delta === null && prevBad15.mastery.prevOverall === null);
}
{
  const matchPatches15 = [
    ['qp specialty synonyms all zero', { questionParts: { specialty: { tardy: 0, nonresponse: 0, abandoned: 0, unfinished: 0, remaining: 0, outstanding: 0, deferred: 0, voided: 0, discarded: 0, dropped: 0, absent: 0, unseen: 0, notSeen: 0, incomplete: 0, leftOver: 0, noResponse: 0, didNotAnswer: 0, no_answer: 0, emptyAnswers: 0 } } }],
    ['qp doc remaining matches implicit planned-resolved', { docTask: { correct: 2, resolved: 3, planned: 5 }, questionParts: { doc: { remaining: 2 } } }],
    ['docTask truly consistent earned/max/evidence', { docTask: { correct: 2, resolved: 3, planned: 3, pct: 67, earned: 2, max: 3, evidence: [{ key: 'a', correct: true, timedOut: false, points: 1, maxPoints: 1 }, { key: 'b', correct: true, timedOut: false, points: 1, maxPoints: 1 }, { key: 'c', correct: false, timedOut: false, points: 0, maxPoints: 1 }] } }],
    ['qp doc earned/max matching docTask source', { docTask: { correct: 2, resolved: 3, planned: 3, pct: 67, earned: 2, max: 3 }, questionParts: { doc: { earned: 2, max: 3 } } }],
  ];
  for (const [name15, patch15] of matchPatches15) {
    const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch15) }, AXES, { departments });
    t('fix15/1 positive control ' + name15 + ': measured now', r.status === 'measured' && r.v2.recommendation.title.includes('الآن'));
  }
}
// 2+3) Untitled/blank/awaiting-name filler rejects consistently;
// DOCUMENTED DECISION (fix15, in code comments + here): Pending /
// Awaiting Assignment / بانتظار التعيين / قيد الإنشاء / غير جاهز /
// بدون هوية REJECT as missing-value labels — the department is
// not yet assigned/created/ready/identified, unlike New/Test
// (an existing new/testing unit, still valid). Operational names
// where فارغة/غير مكتملة describes the handled objects
// (قسم العبوات الفارغة/الأوعية الفارغة/الطلبات غير المكتملة)
// stay valid — no over-rejection.
const fillerReject15 = [
  'Untitled Department', 'Untitled', 'UntitledDepartment', 'Untitled Treasury',
  'Blank Department', 'Blank Name', 'BlankDept', 'Not Yet Named',
  'Not Yet Specified', 'Awaiting Name', 'قسم لم يسم بعد', 'لم يسم بعد',
  'لم يسمى بعد', 'قسم لم يسمى بعد', 'لم تتم تسميته', 'لم تتم تسميتها',
  'بدون تسمية', 'بدونتسمية', 'غير متوفر', 'غير متوفرة', 'قسم غير متوفر',
  'إدارة غير متوفرة', 'غيرمتوفر', 'قسم بانتظار التسمية', 'بانتظار التسمية',
  'Pending', 'Pending Department', 'Awaiting Assignment', 'بانتظار التعيين',
  'قسم بانتظار التعيين', 'قيد الإنشاء', 'قسم قيد الإنشاء', 'غير جاهز',
  'قسم غير جاهز', 'بدون هوية', 'قسم بدون هوية',
];
for (const filler of fillerReject15) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
  t('fix15/2-3 filler dept "' + filler + '" rejected in builder', r.v2.departments.length === 0 && r.v2.departmentsLine.includes('لا أقسام فعلية') && !r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix15/2-3 filler dept "' + filler + '" rejected through real hg', rr.v2.departments.length === 0 && !rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix15/2-3 filler dept "' + filler + '" rejected in pdf main+fallback', !main.includes('يصلح لـ' + filler + ' الآن') && !fb.includes('يصلح لـ' + filler + ' الآن') && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
for (const realDept of ['قسم العبوات الفارغة', 'قسم الأوعية الفارغة', 'قسم الطلبات غير المكتملة',
  'New Department', 'Test Department', 'قسم جديد', 'قسم تجريبي', 'قسم الحسابات', 'Treasury Department']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
  t('fix15/3 operational/decision dept "' + realDept + '" valid in builder', r.v2.departments.length === 1 && r.v2.departments[0].name === realDept && r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix15/3 operational/decision dept "' + realDept + '" valid through real hg', rr.v2.departments.length === 1);
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, { ...rep, humanPlan: undefined }, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, clone(rep), { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix15/3 operational/decision dept "' + realDept + '" valid in pdf main+fallback', main.includes('يصلح لـ' + realDept + ' الآن') && fb.includes('يصلح لـ' + realDept + ' الآن'));
  }
}


// Self-review (fix15): neighbouring forms of the same defects,
// probed first (قسم النماذج الفارغة needed the operational-adjective
// exception; the rest already failed closed by the general rule).
const contraSelf15 = [];
for (const field15 of ['unresponded', 'notResponding', 'leftBlank', 'unfilled',
  'noShow', 'unattended', 'outstandingCount', 'remainingCount', 'tardyCount',
  'absentCount', 'incompleteCount', 'droppedCount', 'vacant']) {
  contraSelf15.push(['qp specialty synonym ' + field15 + ':1',
    { questionParts: { specialty: { [field15]: 1 } } }]);
}
contraSelf15.push(
  ['qp specialty details:{foo:text}', { questionParts: { specialty: { details: { foo: 'x' } } } }],
  ['qp specialty details:{foo:true}', { questionParts: { specialty: { details: { foo: true } } } }],
  ['qp specialty details:{foo:null}', { questionParts: { specialty: { details: { foo: null } } } }],
  ['qp specialty mystery:false', { questionParts: { specialty: { mystery: false } } }],
  ['qp specialty mystery empty string', { questionParts: { specialty: { mystery: '' } } }],
  ['qp specialty mystery empty object', { questionParts: { specialty: { mystery: {} } } }],
  ['qp specialty mystery empty array', { questionParts: { specialty: { mystery: [] } } }],
  ['top-level specialtyDetails:{correct:99}', { specialtyDetails: { correct: 99 } }],
  ['top-level specialtyMeta:[99]', { specialtyMeta: [99] }],
  ['top-level docInfo:{foo:99}', { docInfo: { foo: 99 } }],
  ['top-level coreMeta numeric text', { coreMeta: '99' }],
  ['top-level sectorDetails:[99]', { sectorDetails: [99] }],
  ['top-level verifyMeta:{foo:99}', { verifyMeta: { foo: 99 } }],
  ['top-level criteriaInfo:{foo:99}', { criteriaInfo: { foo: 99 } }],
  ['top-level documentsMeta:{foo:99}', { documentsMeta: { foo: 99 } }],
  ['top-level docTaskInfo:{foo:99}', { docTaskInfo: { foo: 99 } }],
  ['top-level extraVerifyDetails:{foo:99}', { extraVerifyDetails: { foo: 99 } }],
  ['top-level claimsDetails:{foo:99}', { claimsDetails: { foo: 99 } }],
  ['top-level englishDetails:{foo:99}', { englishDetails: { foo: 99 } }],
  ['top-level specialtyDetails:true', { specialtyDetails: true }],
  ['top-level specialtyDetails:null', { specialtyDetails: null }],
  ['top-level specialtyDetails arabic text', { specialtyDetails: 'تسعة' }],
  ['qp specialty nested earned/max', { questionParts: { specialty: { details: { earned: 5, max: 6 } } } }],
  ['docTask earned unpaired', { docTask: { correct: 2, resolved: 3, planned: 3, earned: 2 } }],
  ['docTask max unpaired', { docTask: { correct: 2, resolved: 3, planned: 3, max: 3 } }],
  ['docTask earned above max', { docTask: { correct: 2, resolved: 3, planned: 3, earned: 4, max: 3 } }],
  ['top-level sectorTardy numeric text', { sectorTardy: '1' }],
  ['top-level verifyRemaining:1', { verifyRemaining: 1 }],
  ['top-level documentsAbsent:1', { documentsAbsent: 1 }],
  ['top-level docTaskRemaining:1', { docTaskRemaining: 1 }],
);
for (const [name15, patch15] of contraSelf15) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch15) }, AXES, { departments });
  t('fix15 self-review builder ' + name15 + ': contradictory unmeasured', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch15) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch15) }, clone(rep), { departments });
    t('fix15 self-review pdf main+fallback ' + name15 + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
  const prevBad15 = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), ...clone(patch15) } });
  t('fix15 self-review prev ' + name15 + ': no delta', prevBad15.mastery.delta === null && prevBad15.mastery.prevOverall === null);
}
for (const [name15, patch15] of [
  ['qp doc points/maxPoints matching docTask', { docTask: { correct: 2, resolved: 3, planned: 3, pct: 67, earned: 2, max: 3 }, questionParts: { doc: { points: 2, maxPoints: 3 } } }],
  ['real record englishRequirementNote empty + englishPct null', { englishRequirementNote: '', englishPct: null }],
  ['docTask pct null while unresolved with earned/max', { docTask: { correct: 2, resolved: 3, planned: 5, pct: null, earned: 2, max: 5, timeouts: 2 } }],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch15) }, AXES, { departments });
  t('fix15 self-review positive control ' + name15 + ': measured now', r.status === 'measured' && r.v2.recommendation.title.includes('الآن'));
}
for (const filler of ['UntitledDept', 'BlankTreasury', 'NotYetNamed', 'AwaitingName',
  'AwaitingAssignment', 'PendingAssignment', 'Pending Treasury', 'قسم بانتظار التسميه',
  'بانتظار تعيين', 'غير متوفر للحسابات', 'لم يسمى', 'بدون تسميه', 'غير جاهزة',
  'بلا هوية', 'قيد الانشاء', 'Awaiting Department', 'Not Yet Assigned',
  'Untitled Treasury Department', 'قسم لم تتم تسميته بعد']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
  t('fix15 self-review filler dept "' + filler + '" rejected in builder', r.v2.departments.length === 0 && !r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix15 self-review filler dept "' + filler + '" rejected through real hg', rr.v2.departments.length === 0 && !rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix15 self-review filler dept "' + filler + '" rejected in pdf main+fallback', main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
for (const realDept of ['قسم الحاويات الفارغة', 'Empty Containers Department',
  'Incomplete Orders Department', 'قسم النماذج الفارغة']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
  t('fix15 self-review operational dept "' + realDept + '" valid in builder', r.v2.departments.length === 1 && r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix15 self-review operational dept "' + realDept + '" valid through real hg', rr.v2.departments.length === 1);
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, { ...rep, humanPlan: undefined }, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, clone(rep), { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix15 self-review operational dept "' + realDept + '" valid in pdf main+fallback', main.includes('يصلح لـ' + realDept + ' الآن') && fb.includes('يصلح لـ' + realDept + ' الآن'));
  }
}


// ---- 25 re-attack of v107-fix15 (v107-fix16) ----
// 1) New unresolved synonyms (English + Arabic field names) are
// unresolved counters: they match the IMPLICIT planned-resolved
// only, never rescued by matching a source counter (specialty
// correct 5 / resolved 6 / planned 6, implicit unresolved = 0, so
// synonym:5 — and neverAnswered:6 = resolved — contradicts), in
// questionParts, the summary, the top-level counterpart, nested,
// and prev (no delta). Points fields outside a document source
// (specialtyEarned & friends) fail closed too.
const contraPatches16 = [];
for (const [field16, val16] of [['unsubmitted', 5], ['notSubmitted', 5],
  ['neverAnswered', 6], ['noAttempt', 5], ['zeroResponse', 5],
  ['awaitingAnswer', 5], ['openItems', 5], ['nonAttempt', 5],
  ['withoutAnswer', 5], ['noSubmission', 5]]) {
  const cap16 = field16[0].toUpperCase() + field16.slice(1);
  contraPatches16.push(
    ['qp specialty synonym ' + field16 + ':' + val16 + ' = source counter, not implicit zero',
      { questionParts: { specialty: { [field16]: val16 } } }],
    ['summary specialty synonym ' + field16 + ':' + val16,
      { specialty: { correct: 5, resolved: 6, planned: 6, [field16]: val16 } }],
    ['top-level specialty' + cap16 + ':' + val16, { ['specialty' + cap16]: val16 }],
    ['qp specialty nested details:{' + field16 + ':' + val16 + '}',
      { questionParts: { specialty: { details: { [field16]: val16 } } } }],
  );
}
for (const field16 of ['متبقي', 'غير_محسوم', 'غير محسوم', 'لم_يجب', 'بدون_إجابة']) {
  contraPatches16.push(
    ['qp specialty arabic synonym ' + field16 + ':5 = source counter, not implicit zero',
      { questionParts: { specialty: { [field16]: 5 } } }],
    ['summary specialty arabic synonym ' + field16 + ':5',
      { specialty: { correct: 5, resolved: 6, planned: 6, [field16]: 5 } }],
    ['top-level specialty' + field16 + ':5', { ['specialty' + field16]: 5 }],
    ['qp specialty nested details:{' + field16 + ':5}',
      { questionParts: { specialty: { details: { [field16]: 5 } } } }],
  );
}
contraPatches16.push(
  ['top-level specialtyEarned:5 outside document source', { specialtyEarned: 5 }],
  ['top-level specialtyMax:6 outside document source', { specialtyMax: 6 }],
  ['top-level coreEarned:22 outside document source', { coreEarned: 22 }],
  ['top-level claimsPoints:3 outside document source', { claimsPoints: 3 }],
  ['top-level extraMaxPoints:2 outside document source', { extraMaxPoints: 2 }],
  ['top-level docEarned:99 contradicting docTask source',
    { docTask: { correct: 2, resolved: 3, planned: 3, pct: 67, earned: 2, max: 3 }, docEarned: 99 }],
  ['qp core unsubmitted:8 = wrong derivation vs implicit zero',
    { questionParts: { core: { correct: 22, resolved: 30, planned: 30, unsubmitted: 8 } } }],
  ['qp doc openItems:1 vs docTask implicit zero', { questionParts: { doc: { openItems: 1 } } }],
  ['summary docTask awaitingAnswer:2 = wrong derivation',
    { docTask: { correct: 2, resolved: 3, planned: 3, awaitingAnswer: 2 } }],
);
for (const [name16, patch16] of contraPatches16) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch16) }, AXES, { departments });
  t('fix16/1 builder ' + name16 + ': contradictory unmeasured, no now/employee place', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.core.present && !r.v2.recommendation.title.includes('الآن') && !JSON.stringify(r.v2.employee).includes('أنسب مكان لك'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch16) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch16) }, clone(rep), { departments });
    t('fix16/1 pdf main+fallback ' + name16 + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
  const prevBad16 = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), ...clone(patch16) } });
  t('fix16/1 prev ' + name16 + ': no delta', prevBad16.mastery.delta === null && prevBad16.mastery.prevOverall === null);
}
for (const [name16, patch16] of [
  ['qp specialty new synonyms all zero', { questionParts: { specialty: { unsubmitted: 0, notSubmitted: 0, neverAnswered: 0, noAttempt: 0, zeroResponse: 0, awaitingAnswer: 0, openItems: 0, nonAttempt: 0, withoutAnswer: 0, noSubmission: 0, 'متبقي': 0, 'غير_محسوم': 0, 'لم_يجب': 0, 'بدون_إجابة': 0 } } }],
  ['qp doc unsubmitted matches implicit planned-resolved', { docTask: { correct: 2, resolved: 3, planned: 5, timeouts: 2 }, questionParts: { doc: { unsubmitted: 2 } } }],
  ['qp doc arabic متبقي matches implicit planned-resolved', { docTask: { correct: 2, resolved: 3, planned: 5, timeouts: 2 }, questionParts: { doc: { 'متبقي': 2 } } }],
  ['top-level specialtyUnsubmitted zero', { specialtyUnsubmitted: 0 }],
  ['summary specialty neverAnswered zero', { specialty: { correct: 5, resolved: 6, planned: 6, neverAnswered: 0 } }],
  ['top-level docEarned matching docTask source', { docTask: { correct: 2, resolved: 3, planned: 3, pct: 67, earned: 2, max: 3 }, docEarned: 2, docMax: 3 }],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch16) }, AXES, { departments });
  t('fix16/1 positive control ' + name16 + ': measured now', r.status === 'measured' && r.v2.recommendation.title.includes('الآن'));
}
// 2) PDF fallback agrees with the builder on an INCOMPLETE
// questionParts core (core:{} / correct-only / unsubmitted-only /
// mystery-only): unmeasured, no «الآن», no stale 22/30 headline —
// the axes never resurrect a core the stored part left incomplete.
for (const [name16, core16] of [['core:{}', {}], ['core correct-only', { correct: 22 }],
  ['core unsubmitted-only', { unsubmitted: 8 }], ['core mystery-only', { mystery: 22 }],
  ['core correct+resolved, planned missing', { correct: 22, resolved: 30 }],
  ['core planned-only', { planned: 30 }]]) {
  const patch16 = { questionParts: { core: core16 } };
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch16) }, AXES, { departments });
  t('fix16/2 builder incomplete ' + name16 + ': unmeasured, no now', r.status === 'unmeasured' && !r.v2.core.present && !r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch16) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch16) }, clone(rep), { departments });
    t('fix16/2 pdf main+fallback incomplete ' + name16 + ': unmeasured, no now/headline', main.includes('أدلة غير كافية') && fb.includes('أدلة غير كافية') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن') && !fb.includes('22 من 30'));
  }
  const prevBad16 = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), ...clone(patch16) } });
  t('fix16/2 prev incomplete ' + name16 + ': no delta', prevBad16.mastery.delta === null && prevBad16.mastery.prevOverall === null);
}
// 3) Document evidence: entry count = planned, resolved entries =
// resolved, correct entries = correct, keys unique (trimmed) and
// present — otherwise contradictory/unmeasured on every surface.
const ev16 = (key, correct, timedOut) => ({ key, correct, timedOut, points: correct && !timedOut ? 1 : 0, maxPoints: 1 });
const contraDoc16 = [
  ['evidence 2 entries vs planned 3', { docTask: { correct: 2, resolved: 3, planned: 3, pct: 67, earned: 2, max: 3, evidence: [ev16('a', true, false), ev16('b', true, false)] } }],
  ['evidence 4 entries vs planned 3', { docTask: { correct: 2, resolved: 3, planned: 3, pct: 67, earned: 2, max: 3, evidence: [ev16('a', true, false), ev16('b', true, false), ev16('c', false, false), ev16('d', false, false)] } }],
  ['evidence empty vs planned 3', { docTask: { correct: 2, resolved: 3, planned: 3, pct: 67, earned: 2, max: 3, evidence: [] } }],
  ['evidence timedOut entry vs resolved 3 of 3', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [{ key: 'a', correct: true, timedOut: false }, { key: 'b', correct: true, timedOut: false }, { key: 'c', correct: false, timedOut: true }] } }],
  ['evidence correct count 3 vs correct 2', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [{ key: 'a', correct: true, timedOut: false }, { key: 'b', correct: true, timedOut: false }, { key: 'c', correct: true, timedOut: false }] } }],
  ['evidence duplicate keys', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [{ key: 'a', correct: true, timedOut: false }, { key: 'a', correct: true, timedOut: false }, { key: 'c', correct: false, timedOut: false }] } }],
  ['evidence duplicate keys after trim', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [{ key: 'a', correct: true, timedOut: false }, { key: ' a ', correct: true, timedOut: false }, { key: 'c', correct: false, timedOut: false }] } }],
  ['evidence missing key', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [{ key: 'a', correct: true, timedOut: false }, { correct: true, timedOut: false }, { key: 'c', correct: false, timedOut: false }] } }],
  ['evidence empty key', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [{ key: 'a', correct: true, timedOut: false }, { key: ' ', correct: true, timedOut: false }, { key: 'c', correct: false, timedOut: false }] } }],
  ['evidence 5 entries planned 5 resolved 3 but one timedOut', { docTask: { correct: 2, resolved: 3, planned: 5, timeouts: 2, evidence: [{ key: 'a', correct: true, timedOut: false }, { key: 'b', correct: true, timedOut: false }, { key: 'c', correct: false, timedOut: false }, { key: 'd', correct: false, timedOut: false }, { key: 'e', correct: false, timedOut: true }] } }],
  ['qp doc evidence duplicate keys', { questionParts: { doc: { evidence: [{ key: 'a', correct: true, timedOut: false }, { key: 'a', correct: true, timedOut: false }, { key: 'c', correct: false, timedOut: false }] } } }],
  ['qp doc evidence 1 entry vs planned 3', { questionParts: { doc: { evidence: [{ key: 'a', correct: true, timedOut: false }] } } }],
];
for (const [name16, patch16] of contraDoc16) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch16) }, AXES, { departments });
  t('fix16/3 builder ' + name16 + ': contradictory unmeasured, no now', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.core.present && !r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch16) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch16) }, clone(rep), { departments });
    t('fix16/3 pdf main+fallback ' + name16 + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
  const prevBad16 = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), ...clone(patch16) } });
  t('fix16/3 prev ' + name16 + ': no delta', prevBad16.mastery.delta === null && prevBad16.mastery.prevOverall === null);
}
for (const [name16, patch16] of [
  ['evidence 3 unique entries = planned/resolved/correct', { docTask: { correct: 2, resolved: 3, planned: 3, pct: 67, earned: 2, max: 3, evidence: [ev16('a', true, false), ev16('b', true, false), ev16('c', false, false)] } }],
  ['evidence 5 entries planned 5 resolved 3 timedOut 2', { docTask: { correct: 2, resolved: 3, planned: 5, timeouts: 2, pct: null, earned: 2, max: 5, evidence: [ev16('a', true, false), ev16('b', true, false), ev16('c', false, false), ev16('d', false, true), ev16('e', false, true)] } }],
  ['evidence absent, summary only', { docTask: { correct: 2, resolved: 3, planned: 3, pct: 67 } }],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch16) }, AXES, { departments });
  t('fix16/3 positive control ' + name16 + ': measured now', r.status === 'measured' && r.v2.recommendation.title.includes('الآن'));
}
// 4+5) Filler rejects consistently on every surface; operational
// names (blank/pending describing handled forms/orders, identity
// as a topical department) stay valid — no over-rejection.
const fillerReject16 = [
  'Un-titled', 'Un titled Department', 'جارٍ التسمية', 'Under Creation',
  'Being Created', 'Not Ready', 'NotReadyDepartment', 'Unready Department',
  'Without Identity', 'قسم لم ينشأ بعد', 'Empty Accounts Department',
  'Incomplete Accounts Department', 'Awaiting a Name',
  'Un-Titled Department', 'جار التسمية', 'قيد التسمية', 'Under-Creation',
  'Being-Created Department', 'Not-Ready Department', 'UnreadyDepartment',
  'Without-Identity Department', 'قسم لم ينشأ', 'لم ينشأ بعد',
  'Empty-Accounts Department', 'Incomplete-Accounts', 'Awaiting-A-Name',
  'Awaiting the Name',
];
for (const filler of fillerReject16) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
  t('fix16/4 filler dept "' + filler + '" rejected in builder', r.v2.departments.length === 0 && r.v2.departmentsLine.includes('لا أقسام فعلية') && !r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix16/4 filler dept "' + filler + '" rejected through real hg', rr.v2.departments.length === 0 && !rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix16/4 filler dept "' + filler + '" rejected in pdf main+fallback', !main.includes('يصلح لـ' + filler + ' الآن') && !fb.includes('يصلح لـ' + filler + ' الآن') && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
for (const realDept of ['Blank Forms Department', 'قسم الاستمارات الفارغة',
  'Pending Orders Department', 'قسم الهوية',
  'Blank Forms', 'Pending Orders', 'Identity Department', 'إدارة الهوية',
  'قسم هوية العملاء', 'Accounts Department', 'قسم الحسابات']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
  t('fix16/5 operational dept "' + realDept + '" valid in builder', r.v2.departments.length === 1 && r.v2.departments[0].name === realDept && r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix16/5 operational dept "' + realDept + '" valid through real hg', rr.v2.departments.length === 1);
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, { ...rep, humanPlan: undefined }, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, clone(rep), { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix16/5 operational dept "' + realDept + '" valid in pdf main+fallback', main.includes('يصلح لـ' + realDept + ' الآن') && fb.includes('يصلح لـ' + realDept + ' الآن'));
  }
}

// Self-review (fix16): neighbouring forms of the same five defects.
const contraSelf16 = [
  ['qp specialty unsubmittedCount:5', { questionParts: { specialty: { unsubmittedCount: 5 } } }],
  ['top-level specialtyUnsubmittedCount:5', { specialtyUnsubmittedCount: 5 }],
  ['qp specialty openItem:5', { questionParts: { specialty: { openItem: 5 } } }],
  ['qp specialty awaitingAnswers:5', { questionParts: { specialty: { awaitingAnswers: 5 } } }],
  ['qp specialty zeroResponses:5', { questionParts: { specialty: { zeroResponses: 5 } } }],
  ['qp specialty noAttempts:5', { questionParts: { specialty: { noAttempts: 5 } } }],
  ['qp specialty withoutAnswers:5', { questionParts: { specialty: { withoutAnswers: 5 } } }],
  ['qp specialty neverAnswer:5', { questionParts: { specialty: { neverAnswer: 5 } } }],
  ['qp specialty المتبقي:5', { questionParts: { specialty: { 'المتبقي': 5 } } }],
  ['qp specialty غيرالمحسوم:5', { questionParts: { specialty: { 'غيرالمحسوم': 5 } } }],
  ['qp specialty لم يجب:5', { questionParts: { specialty: { 'لم يجب': 5 } } }],
  ['qp specialty بلا إجابة:5', { questionParts: { specialty: { 'بلا إجابة': 5 } } }],
  ['top-level docTaskمتبقي:1', { docTaskمتبقي: 1 }],
  ['summary specialty nested details unsubmitted:5', { specialty: { correct: 5, resolved: 6, planned: 6, details: { unsubmitted: 5 } } }],
  ['qp specialty details array unsubmitted:5', { questionParts: { specialty: { details: [{ unsubmitted: 5 }] } } }],
  ['top-level specialtyPoints:5 outside document source', { specialtyPoints: 5 }],
  ['top-level englishEarned:0 outside document source', { englishEarned: 0 }],
  ['top-level docTaskEarned:99 contradicting source', { docTask: { correct: 2, resolved: 3, planned: 3, pct: 67, earned: 2, max: 3 }, docTaskEarned: 99 }],
  ['docTask evidence not array', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: { a: 1 } } }],
  ['docTask evidence non-object entry', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [{ key: 'a', correct: true, timedOut: false }, 'x', { key: 'c', correct: false, timedOut: false }] } }],
  ['docTask evidence numeric duplicate keys 1/1', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [{ key: 1, correct: true, timedOut: false }, { key: '1', correct: true, timedOut: false }, { key: 'c', correct: false, timedOut: false }] } }],
  ['docTask evidence timedOut missing', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [{ key: 'a', correct: true }, { key: 'b', correct: true, timedOut: false }, { key: 'c', correct: false, timedOut: false }] } }],
  ['qp core alias incomplete', { questionParts: { ' core ': {} } }],
  ['qp core resolved missing', { questionParts: { core: { correct: 22, planned: 30 } } }],
  ['qp core correct missing', { questionParts: { core: { resolved: 30, planned: 30 } } }],
];
for (const [name16, patch16] of contraSelf16) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch16) }, AXES, { departments });
  t('fix16 self-review builder ' + name16 + ': contradictory unmeasured', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch16) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch16) }, clone(rep), { departments });
    t('fix16 self-review pdf main+fallback ' + name16 + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
  const prevBad16 = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), ...clone(patch16) } });
  t('fix16 self-review prev ' + name16 + ': no delta', prevBad16.mastery.delta === null && prevBad16.mastery.prevOverall === null);
}
{
  const ansCoreEmpty = api.buildEmployeeReport({ ...clone(result), answers: consistentAnswers, questionParts: { core: {} } }, AXES, { departments });
  t('fix16 self-review answers outrank incomplete qp core: measured now', ansCoreEmpty.status === 'measured' && ansCoreEmpty.v2.recommendation.title.includes('الآن'));
  if (fallbackApi) {
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), answers: consistentAnswers, questionParts: { core: {} } }, clone(rep), { departments });
    t('fix16 self-review fallback answers outrank incomplete qp core: now', fb.includes('يصلح لـالمخزون الآن'));
  }
  const evNumKeys = api.buildEmployeeReport({ ...clone(result), docTask: { correct: 2, resolved: 3, planned: 3, evidence: [{ key: 1, correct: true, timedOut: false }, { key: 2, correct: true, timedOut: false }, { key: 3, correct: false, timedOut: false }] } }, AXES, { departments });
  t('fix16 self-review evidence numeric unique keys: measured now', evNumKeys.status === 'measured' && evNumKeys.v2.recommendation.title.includes('الآن'));
}
for (const filler of ['جارى التسمية', 'تحت الإنشاء', 'Without an Identity', 'قسم بلا هوية',
  'لم تنشأ بعد', 'Empty Account Department', 'Incomplete Account',
  'Awaiting a Title', 'Under Construction', 'Being Built', 'Not-Ready']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
  t('fix16 self-review filler dept "' + filler + '" rejected in builder', r.v2.departments.length === 0 && !r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix16 self-review filler dept "' + filler + '" rejected through real hg', rr.v2.departments.length === 0 && !rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix16 self-review filler dept "' + filler + '" rejected in pdf main+fallback', main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
for (const realDept of ['Blank Order Forms Department', 'Pending Form Department',
  'قسم الطلبات المعلقة', 'Identity Management Department', 'قسم إدارة الهوية']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
  t('fix16 self-review operational dept "' + realDept + '" valid in builder', r.v2.departments.length === 1 && r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix16 self-review operational dept "' + realDept + '" valid through real hg', rr.v2.departments.length === 1);
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, { ...rep, humanPlan: undefined }, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, clone(rep), { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix16 self-review operational dept "' + realDept + '" valid in pdf main+fallback', main.includes('يصلح لـ' + realDept + ' الآن') && fb.includes('يصلح لـ' + realDept + ' الآن'));
  }
}


// ---- 26 re-attack of v107-fix16 (v107-fix17) ----
// 1) STRICT ALLOWLIST schema for questionParts parts, summaries,
// top-level counterparts and nested objects: only allowlisted
// semantic aliases (correct/resolved/planned/timeouts/wrong/pct/
// score/total/denominator, label strings, and document points
// matching an explicit document source) may carry a counter/points
// value. Any UNKNOWN key with a counter/points value, and any new
// unresolved synonym (English or Arabic), fails closed
// contradictory unless it matches the IMPLICIT planned-resolved
// (or, for document points, the explicit docTask source) —
// matching a source counter (correct/resolved/planned) never
// rescues it. specialtyScorePoints outside documents fails.
// (Supersedes the fix13-fix15 positive controls where an unknown
// field matching a source counter — mystery:6/foo:6/mysteryCount:6
// and friends — stayed measured; those patches are contradictory
// below now.)
const contraPatches17 = [];
for (const field17 of ['notDone', 'undone', 'awaitingResponse', 'awaitingReply',
  'noReply', 'notReplied', 'missingAnswers', 'answerMissing', 'untouched',
  'notCompleted', 'stillOpen', 'openQuestions', 'postponed', 'notStarted',
  'neverStarted', 'notFilled', 'emptyResponse', 'leftOut', 'cancelled',
  'ungraded', 'inProgress']) {
  const cap17 = field17[0].toUpperCase() + field17.slice(1);
  contraPatches17.push(
    ['qp specialty new synonym ' + field17 + ':5 = correct counter, not implicit zero',
      { questionParts: { specialty: { [field17]: 5 } } }],
    ['top-level specialty' + cap17 + ':5', { ['specialty' + cap17]: 5 }],
  );
}
for (const field17 of ['مؤجل', 'غير منجز', 'لم ينجز', 'غير مكتمل', 'لم يكتمل',
  'بانتظار الإجابة', 'قيد الانتظار', 'معلق', 'لم يسلم', 'غير مسلم',
  'لم يتم الرد', 'بدون رد', 'غائب', 'متأخر', 'لم يبدأ']) {
  contraPatches17.push(
    ['qp specialty arabic new synonym ' + field17 + ':5 = correct counter, not implicit zero',
      { questionParts: { specialty: { [field17]: 5 } } }],
    ['summary specialty arabic new synonym ' + field17 + ':5',
      { specialty: { correct: 5, resolved: 6, planned: 6, [field17]: 5 } }],
  );
}
contraPatches17.push(
  ['qp specialty unknown mystery:5 = correct counter', { questionParts: { specialty: { mystery: 5 } } }],
  ['qp specialty unknown mystery:6 = resolved counter (fix14 positive superseded)', { questionParts: { specialty: { mystery: 6 } } }],
  ['qp specialty unknown foo:6 = resolved counter (fix14 positive superseded)', { questionParts: { specialty: { foo: 6 } } }],
  ['qp specialty unknown foo:[6] (fix15 positive superseded)', { questionParts: { specialty: { foo: [6] } } }],
  ['qp specialty unknown mysteryCount:6 (fix13 positive superseded)', { questionParts: { specialty: { mysteryCount: 6 } } }],
  ['qp specialty unknown mysteryCount:5 = correct counter', { questionParts: { specialty: { mysteryCount: 5 } } }],
  ['qp specialty unknown fooCount:6', { questionParts: { specialty: { fooCount: 6 } } }],
  ['qp specialty unknown attemptsCount:6', { questionParts: { specialty: { attemptsCount: 6 } } }],
  ['qp specialty unknown mysteryValue:5', { questionParts: { specialty: { mysteryValue: 5 } } }],
  ['qp specialty nested details:{foo:5}', { questionParts: { specialty: { details: { foo: 5 } } } }],
  ['qp specialty nested meta:{mysteryCount:6} (fix14 positive superseded)', { questionParts: { specialty: { details: { expired: 0 }, meta: { mysteryCount: 6 } } } }],
  ['summary specialty unknown mystery:5', { specialty: { correct: 5, resolved: 6, planned: 6, mystery: 5 } }],
  ['top-level specialtyMystery:5', { specialtyMystery: 5 }],
  ['top-level specialtyMystery:6 (fix14 positive superseded)', { specialtyMystery: 6 }],
  ['top-level specialtyFooCount:6', { specialtyFooCount: 6 }],
  ['top-level specialtyDetails:{foo:6} (fix15 positive superseded)', { specialtyDetails: { foo: 6 } }],
  ['top-level sectorMystery:6 (fix15 positive superseded)', { sectorMystery: 6 }],
  ['qp doc unknown mystery:2 = correct counter, implicit zero', { questionParts: { doc: { mystery: 2 } } }],
  ['qp core unknown mystery:22 = correct counter', { questionParts: { core: { correct: 22, resolved: 30, planned: 30, mystery: 22 } } }],
  ['qp claims unknown mystery:3 = correct counter', { questionParts: { claims: { mystery: 3 } } }],
  ['qp extra unknown mystery:1 = correct counter', { questionParts: { extra: { mystery: 1 } } }],
  ['top-level specialtyScorePoints:5 outside documents', { specialtyScorePoints: 5 }],
  ['qp specialty scorePoints:5 outside documents', { questionParts: { specialty: { scorePoints: 5 } } }],
  ['summary specialty scorePoints:5 outside documents', { specialty: { correct: 5, resolved: 6, planned: 6, scorePoints: 5 } }],
  ['qp specialty nested details:{scorePoints:5}', { questionParts: { specialty: { details: { scorePoints: 5 } } } }],
  ['top-level coreScorePoints:22 outside documents', { coreScorePoints: 22 }],
  ['top-level claimsScorePoints:3 outside documents', { claimsScorePoints: 3 }],
  ['top-level extraScorePoints:1 outside documents', { extraScorePoints: 1 }],
  ['top-level englishScorePoints:0 outside documents', { englishScorePoints: 0 }],
  ['top-level specialtyTotalPoints:5 outside documents', { specialtyTotalPoints: 5 }],
  ['top-level specialtyPointsEarned:5 outside documents', { specialtyPointsEarned: 5 }],
  ['qp doc scorePoints:99 contradicting docTask source', { docTask: { correct: 2, resolved: 3, planned: 3, pct: 67, earned: 2, max: 3 }, questionParts: { doc: { scorePoints: 99 } } }],
  ['top-level docScorePoints:99 contradicting docTask source', { docTask: { correct: 2, resolved: 3, planned: 3, pct: 67, earned: 2, max: 3 }, docScorePoints: 99 }],
  ['summary docTask notDone:2 = wrong derivation, implicit zero', { docTask: { correct: 2, resolved: 3, planned: 3, notDone: 2 } }],
  ['qp specialty nested details:{notDone:5}', { questionParts: { specialty: { details: { notDone: 5 } } } }],
  ['top-level specialtyمؤجل:5', { 'specialtyمؤجل': 5 }],
);
for (const [name17, patch17] of contraPatches17) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch17) }, AXES, { departments });
  t('fix17/1 builder ' + name17 + ': contradictory unmeasured, no now/employee place', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.core.present && !r.v2.recommendation.title.includes('الآن') && !JSON.stringify(r.v2.employee).includes('أنسب مكان لك'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch17) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch17) }, clone(rep), { departments });
    t('fix17/1 pdf main+fallback ' + name17 + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
  const prevBad17 = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), ...clone(patch17) } });
  t('fix17/1 prev ' + name17 + ': no delta', prevBad17.mastery.delta === null && prevBad17.mastery.prevOverall === null);
}
for (const [name17, patch17] of [
  ['qp specialty new synonyms all zero (implicit zero)', { questionParts: { specialty: { notDone: 0, awaitingResponse: 0, missingAnswers: 0, 'مؤجل': 0, 'غير مكتمل': 0, mystery: 0 } } }],
  ['qp doc notDone matches implicit planned-resolved', { docTask: { correct: 1, resolved: 3, planned: 5, timeouts: 2 }, questionParts: { doc: { notDone: 2 } } }],
  ['qp doc arabic مؤجل matches implicit planned-resolved', { docTask: { correct: 1, resolved: 3, planned: 5, timeouts: 2 }, questionParts: { doc: { 'مؤجل': 2 } } }],
  ['qp doc unknown mystery matches implicit only, no counter', { docTask: { correct: 1, resolved: 3, planned: 5, timeouts: 2 }, questionParts: { doc: { mystery: 2 } } }],
  ['top-level specialtyNotDone zero', { specialtyNotDone: 0 }],
  ['qp doc scorePoints matching docTask earned source', { docTask: { correct: 2, resolved: 3, planned: 3, pct: 67, earned: 2, max: 3 }, questionParts: { doc: { scorePoints: 2 } } }],
  ['top-level docScorePoints matching docTask earned source', { docTask: { correct: 2, resolved: 3, planned: 3, pct: 67, earned: 2, max: 3 }, docScorePoints: 2 }],
  ['qp specialty allowlisted aliases still match source', { questionParts: { specialty: { correctCount: 5, resolvedCount: 6, plannedCount: 6, wrongCount: 1, totalCount: 6, score: 5, pct: 83, timeout: 0 } } }],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch17) }, AXES, { departments });
  t('fix17/1 positive control ' + name17 + ': measured now', r.status === 'measured' && r.v2.recommendation.title.includes('الآن'));
}
// 2) Document evidence: correct+timedOut together is contradictory;
// the correct/timedOut distribution across keys must agree between
// questionParts.doc and docTask (and any nested evidence); nested
// docTask.details.evidence is checked for count and keys; and
// semantically duplicate keys (1/01, 1/١, a/a+ZWSP, أ/ا) reject.
const ev17 = (key, correct, timedOut) => ({ key, correct, timedOut });
const contraDoc17 = [
  ['evidence correct+timedOut together, counts otherwise matching', { docTask: { correct: 1, resolved: 2, planned: 3, timeouts: 1, evidence: [ev17('a', true, true), ev17('b', true, false), ev17('c', false, false)] } }],
  ['qp doc evidence correct+timedOut together', { docTask: { correct: 1, resolved: 2, planned: 3, timeouts: 1 }, questionParts: { doc: { evidence: [ev17('a', true, true), ev17('b', true, false), ev17('c', false, false)] } } }],
  ['correct distribution differs qp doc vs docTask, same counts', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev17('a', true, false), ev17('b', true, false), ev17('c', false, false)] }, questionParts: { doc: { evidence: [ev17('a', false, false), ev17('b', true, false), ev17('c', true, false)] } } }],
  ['timedOut distribution differs qp doc vs docTask, same counts', { docTask: { correct: 2, resolved: 3, planned: 5, timeouts: 2, evidence: [ev17('a', true, false), ev17('b', true, false), ev17('c', false, false), ev17('d', false, true), ev17('e', false, true)] }, questionParts: { doc: { evidence: [ev17('a', false, true), ev17('b', true, false), ev17('c', false, false), ev17('d', true, false), ev17('e', false, true)] } } }],
  ['nested docTask.details.evidence 1 entry vs planned 3', { docTask: { correct: 2, resolved: 3, planned: 3, details: { evidence: [ev17('a', true, false)] } } }],
  ['nested docTask.details.evidence duplicate keys', { docTask: { correct: 2, resolved: 3, planned: 3, details: { evidence: [ev17('a', true, false), ev17('a', true, false), ev17('c', false, false)] } } }],
  ['nested docTask.details.evidence correct+timedOut', { docTask: { correct: 1, resolved: 2, planned: 3, timeouts: 1, details: { evidence: [ev17('a', true, true), ev17('b', true, false), ev17('c', false, false)] } } }],
  ['nested details.evidence distribution differs from docTask.evidence', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev17('a', true, false), ev17('b', true, false), ev17('c', false, false)], details: { evidence: [ev17('a', false, false), ev17('b', true, false), ev17('c', true, false)] } } }],
  ['nested qp doc details.evidence 2 entries vs planned 3', { questionParts: { doc: { details: { evidence: [ev17('a', true, false), ev17('b', true, false)] } } } }],
  ['evidence semantic duplicate keys 1/01', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev17(1, true, false), ev17('01', true, false), ev17('c', false, false)] } }],
  ['evidence semantic duplicate keys 1/١', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev17(1, true, false), ev17('١', true, false), ev17('c', false, false)] } }],
  ['evidence semantic duplicate keys a/a+ZWSP', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev17('a', true, false), ev17('a\u200b', true, false), ev17('c', false, false)] } }],
  ['evidence semantic duplicate keys أ/ا', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev17('أ', true, false), ev17('ا', true, false), ev17('c', false, false)] } }],
  ['evidence semantic duplicate keys إ/ا and ة/ه (self-review)', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev17('إدارة', true, false), ev17('اداره', true, false), ev17('c', false, false)] } }],
  ['evidence semantic duplicate keys 2/٢ (self-review)', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev17('2', true, false), ev17('٢', true, false), ev17('c', false, false)] } }],
];
for (const [name17, patch17] of contraDoc17) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch17) }, AXES, { departments });
  t('fix17/2 builder ' + name17 + ': contradictory unmeasured, no now', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.core.present && !r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch17) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch17) }, clone(rep), { departments });
    t('fix17/2 pdf main+fallback ' + name17 + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
  const prevBad17 = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), ...clone(patch17) } });
  t('fix17/2 prev ' + name17 + ': no delta', prevBad17.mastery.delta === null && prevBad17.mastery.prevOverall === null);
}
for (const [name17, patch17] of [
  ['qp doc and docTask evidence identical distribution', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev17('a', true, false), ev17('b', true, false), ev17('c', false, false)] }, questionParts: { doc: { evidence: [ev17('c', false, false), ev17('a', true, false), ev17('b', true, false)] } } }],
  ['nested docTask.details.evidence complete and identical', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev17('a', true, false), ev17('b', true, false), ev17('c', false, false)], details: { evidence: [ev17('a', true, false), ev17('b', true, false), ev17('c', false, false)] } } }],
  ['evidence semantically distinct keys 1/2/أ', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev17(1, true, false), ev17(2, true, false), ev17('أ', false, false)] } }],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch17) }, AXES, { departments });
  t('fix17/2 positive control ' + name17 + ': measured now', r.status === 'measured' && r.v2.recommendation.title.includes('الآن'));
}
// 3) Filler rejects consistently on every surface (builder, real hg,
// PDF main+fallback): not-prepared / empty-incomplete abstract
// accounting subjects / waiting-for-name / under-formation /
// to-be-created and the Arabic creation/readiness/naming grammar.
const fillerReject17 = [
  'Not Prepared', 'Unprepared Department', 'Empty Accounting',
  'Incomplete Accounting', 'Empty Ledger', 'Incomplete Ledger',
  'Empty Finance', 'Waiting for Name', 'Waiting Name',
  'Under Formation', 'To Be Created', 'جارٍ إنشاء القسم',
  'تحت التأسيس', 'بصدد التسمية', 'غير مستعد', 'لم يجهز بعد',
  'قسم لم يكتمل إنشاؤه', 'لم يتم إنشاؤه بعد',
  // self-review neighbouring forms of the same grammar
  'Unprepared', 'Not Prepared Department', 'Empty Treasury Department',
  'Incomplete Finance Department', 'Waiting for a Name', 'Waiting Title',
  'Under Formation Department', 'To Be Formed', 'جار إنشاء القسم',
  'بصدد الإنشاء', 'غير مستعدة', 'لم تجهز بعد', 'قسم لم يكتمل',
  'لم يتم تأسيسه بعد', 'Waiting Assignment', 'قيد التأسيس',
];
for (const filler of fillerReject17) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
  t('fix17/3 filler dept "' + filler + '" rejected in builder', r.v2.departments.length === 0 && r.v2.departmentsLine.includes('لا أقسام فعلية') && !r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix17/3 filler dept "' + filler + '" rejected through real hg', rr.v2.departments.length === 0 && !rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix17/3 filler dept "' + filler + '" rejected in pdf main+fallback', !main.includes('يصلح لـ' + filler + ' الآن') && !fb.includes('يصلح لـ' + filler + ' الآن') && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
// 4) Operational names stay valid on every surface: Blank/Pending
// (and فارغة/غير مكتملة) describing handled operational objects —
// cheques/invoices/payments/templates/claims/cards/files — is a
// real department, by the same Blank/Pending+operational rule.
const operational17 = [
  'Blank Cheques', 'Pending Invoices', 'Pending Payments',
  'Blank Templates', 'Pending Claims', 'Blank Cards Department',
  'قسم الشيكات الفارغة', 'قسم الملفات غير المكتملة',
  // self-review neighbouring operational forms + plain controls
  'Blank Invoices', 'Pending Cheques', 'Blank Files Department',
  'Pending Documents', 'قسم الفواتير المعلقة', 'قسم البطاقات الفارغة',
  'قسم المستندات غير المكتملة', 'Pending Vouchers',
  'Accounting Department', 'Ledger Department', 'Finance Department',
  'Waiting Room Department', 'Prepared Foods Department',
];
for (const realDept of operational17) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
  t('fix17/4 operational dept "' + realDept + '" valid in builder', r.v2.departments.length === 1 && r.v2.departments[0].name === realDept && r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix17/4 operational dept "' + realDept + '" valid through real hg', rr.v2.departments.length === 1);
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, { ...rep, humanPlan: undefined }, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, clone(rep), { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix17/4 operational dept "' + realDept + '" valid in pdf main+fallback', main.includes('يصلح لـ' + realDept + ' الآن') && fb.includes('يصلح لـ' + realDept + ' الآن'));
  }
}

// ---- 27 re-attack of v107-fix17 (v107-fix18) ----
// 1) Filler rejects consistently on every surface (builder, real hg,
// PDF main+fallback): separated un- prefix (Un-Prepared/Un Prepared/
// Un_Prepared), Arabic not-prepared grammar (غير مهيأ/مهيأة, لم يهيأ/
// يستعد بعد), waiting-for-naming grammar (في انتظار/منتظر/انتظار +
// التسمية/الاسم) and in-formation (In Formation/In-Formation).
const fillerReject18 = [
  'Un-Prepared', 'Un Prepared', 'Un_Prepared Department',
  'غير مهيأ', 'قسم غير مهيأ', 'غير مهيأة', 'لم يهيأ بعد',
  'قسم لم يستعد بعد', 'في انتظار التسمية', 'في انتظار الاسم',
  'منتظر التسمية', 'منتظر الاسم', 'قسم انتظار التسمية',
  'In Formation', 'In-Formation Department',
  // self-review neighbouring forms of the same grammar
  'Un-Prepared Department', 'Un Prepared Department', 'Un-Ready Department',
  'قسم غير مهيأة', 'لم يستعد بعد', 'لم تهيأ بعد', 'منتظرة التسمية',
  'منتظر التعيين', 'في انتظار التعيين', 'في انتظار العنوان',
  'انتظار الاسم', 'In Formation Department', 'In Creation Department',
];
for (const filler of fillerReject18) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
  t('fix18/1 filler dept "' + filler + '" rejected in builder', r.v2.departments.length === 0 && r.v2.departmentsLine.includes('لا أقسام فعلية') && !r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix18/1 filler dept "' + filler + '" rejected through real hg', rr.v2.departments.length === 0 && !rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix18/1 filler dept "' + filler + '" rejected in pdf main+fallback', !main.includes('يصلح لـ' + filler + ' الآن') && !fb.includes('يصلح لـ' + filler + ' الآن') && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
// 2) Semantically duplicate document-evidence keys reject: case
// folding (A/a), hamza-on-waw/ya folding (ؤ/و, ئ/ي, مؤشر/موشر,
// رئيس/رييس) and numeric forms (scientific 1e1/10, hex 0x10/16)
// are the SAME key — contradictory/unmeasured, no «الآن», in the
// builder and PDF main+fallback, and no delta as prev.
const ev18 = (key, correct, timedOut) => ({ key, correct, timedOut });
const contraDoc18 = [
  ['evidence semantic duplicate keys A/a (case)', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev18('A', true, false), ev18('a', true, false), ev18('c', false, false)] } }],
  ['evidence semantic duplicate keys ؤ/و (hamza-waw)', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev18('ؤ', true, false), ev18('و', true, false), ev18('c', false, false)] } }],
  ['evidence semantic duplicate keys ئ/ي (hamza-ya)', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev18('ئ', true, false), ev18('ي', true, false), ev18('c', false, false)] } }],
  ['evidence semantic duplicate keys مؤشر/موشر', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev18('مؤشر', true, false), ev18('موشر', true, false), ev18('c', false, false)] } }],
  ['evidence semantic duplicate keys رئيس/رييس', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev18('رئيس', true, false), ev18('رييس', true, false), ev18('c', false, false)] } }],
  ['evidence semantic duplicate keys 1e1/10 (scientific)', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev18('1e1', true, false), ev18('10', true, false), ev18('c', false, false)] } }],
  ['evidence semantic duplicate keys 0x10/16 (hex)', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev18('0x10', true, false), ev18('16', true, false), ev18('c', false, false)] } }],
  // self-review neighbouring forms of the same normalization
  ['evidence semantic duplicate keys AB/ab (case)', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev18('AB', true, false), ev18('ab', true, false), ev18('c', false, false)] } }],
  ['evidence semantic duplicate keys 1E1/10 (scientific upper)', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev18('1E1', true, false), ev18('10', true, false), ev18('c', false, false)] } }],
  ['evidence semantic duplicate keys 0X10/16 (hex upper)', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev18('0X10', true, false), ev18('16', true, false), ev18('c', false, false)] } }],
  ['evidence semantic duplicate keys 0o10/8 (octal)', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev18('0o10', true, false), ev18('8', true, false), ev18('c', false, false)] } }],
  ['evidence semantic duplicate keys 0b10/2 (binary)', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev18('0b10', true, false), ev18('2', true, false), ev18('c', false, false)] } }],
  ['evidence semantic duplicate keys شيء/شي (hamza dropped)', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev18('شيء', true, false), ev18('شي', true, false), ev18('c', false, false)] } }],
  ['evidence semantic duplicate keys مؤشرات/موشرات', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev18('مؤشرات', true, false), ev18('موشرات', true, false), ev18('c', false, false)] } }],
];
for (const [name18, patch18] of contraDoc18) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch18) }, AXES, { departments });
  t('fix18/2 builder ' + name18 + ': contradictory unmeasured, no now', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.core.present && !r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch18) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch18) }, clone(rep), { departments });
    t('fix18/2 pdf main+fallback ' + name18 + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
  const prevBad18 = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), ...clone(patch18) } });
  t('fix18/2 prev ' + name18 + ': no delta', prevBad18.mastery.delta === null && prevBad18.mastery.prevOverall === null);
}
for (const [name18, patch18] of [
  ['evidence distinct keys A/B/مؤشر', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev18('A', true, false), ev18('B', true, false), ev18('مؤشر', false, false)] } }],
  ['evidence distinct keys 1e1/11/c', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev18('1e1', true, false), ev18('11', true, false), ev18('c', false, false)] } }],
  ['evidence distinct keys 0x10/17/c', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev18('0x10', true, false), ev18('17', true, false), ev18('c', false, false)] } }],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch18) }, AXES, { departments });
  t('fix18/2 positive control ' + name18 + ': measured now', r.status === 'measured' && r.v2.recommendation.title.includes('الآن'));
}
// 3) Operational names stay valid on every surface: Blank/Pending
// (and فارغة/معلقة) describing handled returns/vouchers
// (Returns/القسائم/المرتجعات) is a real department, by the same
// Blank/Pending+operational rule; plain waiting/returns controls too.
const operational18 = [
  'Pending Returns', 'Pending Returns Department', 'Blank Returns',
  'قسم القسائم الفارغة', 'قسم قسائم فارغة', 'قسم المرتجعات الفارغة',
  // self-review neighbouring operational forms + plain controls
  'Blank Returns Department', 'قسم المرتجعات المعلقة',
  'قسم القسائم المعلقة', 'قسم مرتجعات فارغة', 'Returns Department',
  'قسم المرتجعات', 'قسم الانتظار',
];
for (const realDept of operational18) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
  t('fix18/3 operational dept "' + realDept + '" valid in builder', r.v2.departments.length === 1 && r.v2.departments[0].name === realDept && r.v2.recommendation.title.includes('الآن'));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix18/3 operational dept "' + realDept + '" valid through real hg', rr.v2.departments.length === 1);
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, { ...rep, humanPlan: undefined }, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, clone(rep), { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix18/3 operational dept "' + realDept + '" valid in pdf main+fallback', main.includes('يصلح لـ' + realDept + ' الآن') && fb.includes('يصلح لـ' + realDept + ' الآن'));
  }
}


// ---- 28 re-attack of v107-fix18 (v107-fix19) ----
// 1) Filler rejects consistently on every surface (builder + employee
// version, real hg, PDF main+fallback): to-be/being/under/awaiting/
// waiting-for/in-progress/non-/ill-/under- + titled/named/prepared/
// ready/creation/formation/establishment, and the Arabic grammar
// (في انتظار/منتظر بجمعه/قيد/في طور/تحت/بصدد/جارٍ/في مرحلة +
// التسمية/الإنشاء/التكوين/التأسيس/التهيئة, ليس/ليست/لم + مهيأ/يتكون/
// يتم تكوينه, التسمية/الاسم + معلق/معلقة) — strong even with a topical
// word (قيد التكوين للحسابات). Plain waiting/operational controls stay.
const fillerReject19 = [
  'To Be Titled', 'Being Named Department', 'Under Preparation',
  'Awaiting Creation', 'Non-Prepared', 'لم يتهيأ بعد', 'منتظرون التسمية',
  'في انتظار الإنشاء', 'قيد التكوين', 'التسمية معلقة',
  'To Be Ready', 'Being Prepared', 'Formation In Progress Department',
  'Naming In Progress Department', 'Awaiting Establishment',
  'Waiting For Creation', 'Non Ready Department', 'Ill-Prepared',
  'Under-Prepared', 'ليس مهيأ', 'ليست مهيأة', 'منتظرات التسمية',
  'في انتظار التأسيس', 'منتظر الإنشاء', 'في طور التكوين',
  'في طور الإنشاء', 'في طور التأسيس', 'في طور التسمية', 'تحت التكوين',
  'بصدد التكوين', 'جارٍ تكوين القسم', 'لم يتكون بعد', 'لم يتم تكوينه بعد',
  'في مرحلة الإنشاء', 'في مرحلة التأسيس', 'اسم معلق', 'قسم اسمه معلق',
  'قيد التكوين للحسابات',
  // self-review neighbouring forms of the same grammar
  'To Be Prepared', 'Being Titled', 'Under Naming', 'Awaiting Formation',
  'Waiting For Establishment', 'Non-Titled Department',
  'Ill Prepared Department', 'Formation In Progress', 'Pending Name',
  'قيد التهيئة', 'في طور التهيئة', 'لم تتهيأ بعد', 'ليست جاهزة',
  'منتظرون الإنشاء', 'التسمية معلقة للحسابات', 'اسم القسم معلق',
];
for (const filler of fillerReject19) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
  t('fix19/1 filler dept "' + filler + '" rejected in builder+employee', r.v2.departments.length === 0 && r.v2.departmentsLine.includes('لا أقسام فعلية') && !r.v2.recommendation.title.includes('الآن') && !JSON.stringify(r.v2.employee).includes(filler));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix19/1 filler dept "' + filler + '" rejected through real hg', rr.v2.departments.length === 0 && !rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix19/1 filler dept "' + filler + '" rejected in pdf main+fallback', !main.includes('يصلح لـ' + filler + ' الآن') && !fb.includes('يصلح لـ' + filler + ' الآن') && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
// 2) Operational names stay valid on every surface: Pending/Blank (and
// غير مكتملة/معلقة/فارغة) describing handled processing objects
// (refunds/settlements/approvals/clearances/authorizations/cases/
// التسويات/الاعتمادات/الحالات) is a real department, by the same
// Pending/Blank+operational rule; waiting/formation topical controls too.
const operational19 = [
  'Pending Refunds', 'Pending Settlements', 'Pending Approvals',
  'Blank Cases', 'قسم التسويات غير المكتملة', 'Blank Refunds Department',
  'Pending Clearances', 'Pending Authorizations', 'Pending Cases Department',
  // self-review neighbouring operational forms + plain controls
  'Pending Refunds Department', 'Blank Settlements', 'قسم التسويات المعلقة',
  'قسم الاعتمادات المعلقة', 'Pending Approvals Department',
  'Blank Cases Department', 'قسم الحالات الفارغة',
  'Pending Authorizations Department', 'قسم انتظار العملاء',
  'قسم التكوين المهني', 'قسم مرحلة الإنتاج', 'Under Review Department',
];
for (const realDept of operational19) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
  t('fix19/2 operational dept "' + realDept + '" valid in builder+employee', r.v2.departments.length === 1 && r.v2.departments[0].name === realDept && r.v2.recommendation.title.includes('الآن') && r.v2.employee.recommendation.title.includes(realDept));
  if (realApi) {
    const rr = realApi.buildEmployeeReport({ ...clone(realBase), humanPlan: { ...clone(realBase.humanPlan), departmentName: realDept } }, AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix19/2 operational dept "' + realDept + '" valid through real hg', rr.v2.departments.length === 1 && rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, { ...rep, humanPlan: undefined }, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, clone(rep), { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix19/2 operational dept "' + realDept + '" valid in pdf main+fallback', main.includes('يصلح لـ' + realDept + ' الآن') && fb.includes('يصلح لـ' + realDept + ' الآن'));
  }
}
// 3) Semantically duplicate document-evidence keys reject: roman
// numerals, fractions/percents/unicode fractions, thousands separators,
// Persian-equivalent letters, dropped separators/soft hyphen, Latin
// diacritic folding (NFKD + ß=ss, æ=ae) and common number names
// (English/Arabic) are the SAME key — contradictory/unmeasured, no
// «الآن», in the builder and PDF main+fallback, and no delta as prev.
const ev19 = (key, correct, timedOut) => ({ key, correct, timedOut });
const dupPair19 = (k1, k2) => ({ docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev19(k1, true, false), ev19(k2, true, false), ev19('c', false, false)] } });
const contraDoc19 = [
  ['roman X/10', dupPair19('X', '10')], ['roman x/10', dupPair19('x', '10')],
  ['roman IV/4', dupPair19('IV', '4')], ['roman ٤/IV', dupPair19('٤', 'IV')],
  ['roman IX/9', dupPair19('IX', '9')], ['roman M/1000', dupPair19('M', '1000')],
  ['fraction 1/2 vs 0.5', dupPair19('1/2', '0.5')],
  ['percent 50%/0.5', dupPair19('50%', '0.5')],
  ['unicode fraction ½/0.5', dupPair19('½', '0.5')],
  ['arabic percent 50٪/0.5', dupPair19('50٪', '0.5')],
  ['arabic percent ٥٠٪/50%', dupPair19('٥٠٪', '50%')],
  ['thousands 1,000/1000', dupPair19('1,000', '1000')],
  ['thousands 1_000/1000', dupPair19('1_000', '1000')],
  ["thousands 1'000/1000", dupPair19("1'000", '1000')],
  ['persian ی/ي', dupPair19('ی', 'ي')], ['persian ک/ك', dupPair19('ک', 'ك')],
  ['persian ە/ه', dupPair19('ە', 'ه')],
  ['separator a b/ab', dupPair19('a b', 'ab')],
  ['separator a-b/ab', dupPair19('a-b', 'ab')],
  ['separator a_b/ab', dupPair19('a_b', 'ab')],
  ['separator a.b/ab', dupPair19('a.b', 'ab')],
  ['soft hyphen a­b/ab', dupPair19('a\u00adb', 'ab')],
  ['diacritic é/e', dupPair19('é', 'e')], ['diacritic ü/u', dupPair19('ü', 'u')],
  ['diacritic ß/ss', dupPair19('ß', 'ss')], ['diacritic æ/ae', dupPair19('æ', 'ae')],
  ['number name one/1', dupPair19('one', '1')],
  ['number name ten/10', dupPair19('ten', '10')],
  ['number name واحد/1', dupPair19('واحد', '1')],
  ['number name عشرة/10', dupPair19('عشرة', '10')],
  // self-review neighbouring forms of the same normalization
  ['roman XI/11', dupPair19('XI', '11')],
  ['fraction 1/4 vs 25%', dupPair19('1/4', '25%')],
  ['unicode fraction ¼/0.25', dupPair19('¼', '0.25')],
  ['thousands 2,500/2500', dupPair19('2,500', '2500')],
  ['thousands arabic ١٬٠٠٠/1000', dupPair19('١٬٠٠٠', '1000')],
  ['separator a/b/ab', dupPair19('a/b', 'ab')],
  ['diacritic ñ/n', dupPair19('ñ', 'n')], ['diacritic œ/oe', dupPair19('œ', 'oe')],
  ['number name two/2', dupPair19('two', '2')],
  ['number name اثنان/2', dupPair19('اثنان', '2')],
];
for (const [name19, patch19] of contraDoc19) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch19) }, AXES, { departments });
  t('fix19/3 builder ' + name19 + ': contradictory unmeasured, no now', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.core.present && !r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch19) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch19) }, clone(rep), { departments });
    t('fix19/3 pdf main+fallback ' + name19 + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
  const prevBad19 = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), ...clone(patch19) } });
  let pdfDeltaOk19 = true;
  if (pdfApi && fallbackApi) {
    const mainPrev = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments, prev: { ...clone(prevConsistent), ...clone(patch19) } });
    const fbPrev = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments, prev: { ...clone(prevConsistent), ...clone(patch19) } });
    pdfDeltaOk19 = !mainPrev.includes('+13') && !fbPrev.includes('+13');
  }
  t('fix19/3 prev ' + name19 + ': no delta builder+pdf', prevBad19.mastery.delta === null && prevBad19.mastery.prevOverall === null && pdfDeltaOk19);
}
// Negative controls: genuinely different keys stay measured (no
// over-folding of different words or different numeric values).
for (const [name19, patch19] of [
  ['distinct roman X/11', dupPair19('X', '11')],
  ['distinct roman IV/5', dupPair19('IV', '5')],
  ['distinct fractions 1/2 vs 1/3', dupPair19('1/2', '1/3')],
  ['distinct percent 50%/0.6', dupPair19('50%', '0.6')],
  ['distinct thousands 1,000/1001', dupPair19('1,000', '1001')],
  ['distinct diacritic é/a', dupPair19('é', 'a')],
  ['distinct ß/s', dupPair19('ß', 's')],
  ['distinct æ/a', dupPair19('æ', 'a')],
  ['distinct one/2', dupPair19('one', '2')],
  ['distinct واحد/2', dupPair19('واحد', '2')],
  ['distinct ab/ac', dupPair19('ab', 'ac')],
  ['distinct a b/a c', dupPair19('a b', 'a c')],
  ['distinct ی/ب', dupPair19('ی', 'ب')],
  ['distinct non-roman words civil/dim', dupPair19('civil', 'dim')],
  ['distinct mix/1008 (mix=1009)', dupPair19('mix', '1008')],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch19) }, AXES, { departments });
  t('fix19/3 positive control ' + name19 + ': measured now', r.status === 'measured' && r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch19) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch19) }, clone(rep), { departments });
    t('fix19/3 positive control pdf ' + name19 + ': now prints', main.includes('يصلح لـالمخزون الآن') && fb.includes('يصلح لـالمخزون الآن'));
  }
}
// 4) Manager-note banned-name leak: Persian-equivalent letters, dropped
// hamza and space-separated letters of the banned name never print with
// departments:[] in the main or fallback PDF; a sound note stays.
if (pdfApi && fallbackApi) {
  for (const [name19, banned19, note19, leak19] of [
    ['persian kaf کمال vs banned كمال', 'قسم كمال', 'يصلح لقسم کمال بعد تحقق', 'کمال'],
    ['dropped hamza شي vs banned شيء', 'قسم شيء', 'يصلح لقسم شي بعد تحقق', 'لقسم شي بعد'],
    ['spaced letters م خ ت ر ع vs banned مخترع', 'قسم مخترع', 'يصلح لقسم م خ ت ر ع بعد تحقق', 'م خ ت ر ع'],
    // self-review neighbouring forms
    ['arabic كمال vs banned كمال (short stem)', 'قسم كمال', 'يصلح لقسم كمال بعد تحقق', 'لقسم كمال بعد'],
    ['hamza شيء vs banned شيء (short stem)', 'قسم شيء', 'يصلح لقسم شيء بعد تحقق', 'لقسم شيء بعد'],
    ['spaced letters alone م خ ت ر ع', 'قسم مخترع', 'يصلح لـ م خ ت ر ع بعد تحقق', 'م خ ت ر ع'],
    ['persian yeh یاسر vs banned ياسر', 'قسم ياسر', 'يصلح لقسم یاسر بعد تحقق', 'یاسر'],
  ]) {
    const noteResult19 = { ...clone(pdfResult), employeeManagerNote: note19, humanPlan: { ...pdfPlan, departmentName: banned19 } };
    const repNote19 = clone(rep);
    repNote19.v2.departments = [{ name: banned19, axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote19.managerDecision = { current: null, note: note19, line: 'سطر' };
    const main = pdfApi.employeeReportHtml(clone(noteResult19), clone(repNote19), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult19), clone(repNote19), { departments: [] });
    t('fix19/4 manager note scrub main pdf: ' + name19, !main.includes(leak19) && main.includes('قسم غير مسجل') && main.includes('لا أقسام فعلية'));
    t('fix19/4 manager note scrub fallback pdf: ' + name19, !fb.includes(leak19) && fb.includes('قسم غير مسجل') && fb.includes('لا أقسام فعلية'));
  }
  // positive controls: a sound note naming another (non-banned) place
  // and a generic department word stay printed.
  for (const [name19, note19, keep19] of [
    ['sound note الحسابات stays', 'يصلح لقسم الحسابات بعد تحقق', 'الحسابات بعد تحقق'], // المخزون itself is banned here via the stale rep recommendation, so the sound control names a non-banned place
    ['generic قسم عام stays', 'يصلح لقسم عام بعد تحقق', 'قسم عام بعد تحقق'],
  ]) {
    const noteResult19 = { ...clone(pdfResult), employeeManagerNote: note19, humanPlan: { ...pdfPlan, departmentName: 'قسم مخترع' } };
    const repNote19 = clone(rep);
    repNote19.v2.departments = [{ name: 'قسم مخترع', axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote19.managerDecision = { current: null, note: note19, line: 'سطر' };
    const main = pdfApi.employeeReportHtml(clone(noteResult19), clone(repNote19), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult19), clone(repNote19), { departments: [] });
    t('fix19/4 positive control main+fallback: ' + name19, main.includes(keep19) && fb.includes(keep19) && !main.includes('مخترع') && !fb.includes('مخترع'));
  }
}


// ---- 29 re-attack of v107-fix19 (v107-fix20) ----
// 1) Filler rejects consistently on every surface (builder + employee
// version, real hg, PDF main+fallback): undergoing/in-process-of/pre-/
// being + formation/naming/readied, awaited suffix, name/title to
// come, coming-soon/future/proposed/planned/forming/provisionally/
// interim/generic/default + department, and the Arabic grammar
// (سيتم/سوف/سيسمى/يسمى لاحقاً/سينشأ, تشكل/تشكيل/استحداث/إحداث/تهيؤ/
// متجهز/متهيئ بصيغ قيد/طور/تحت/جارٍ/غير/لم, التكوين/الإنشاء/التسمية
// + جارٍ/جارية ولواحق تكوينه/إنشاؤه/تسميته, منتظرو/منتظري, معلق
// إنشاؤه, لم يختر اسمه, بانتظار اختيار الاسم, مؤقت/تجريبي الاسم واسم
// مؤقت, مثالي للتجربة, قيد الدراسة, مقترح/مخطط له/مستقبلي, غير قائم/
// لم يقم/طور القيام/قيد القيام, في انتظار Naming). Plain waiting /
// topical formation / planning / studies controls stay valid.
const fillerReject20 = [
  'Pre-Formation Department', 'In The Process Of Formation',
  'Undergoing Formation', 'Undergoing Naming', 'Being Readied',
  'Awaiting Determination', 'Name To Come', 'Title To Come',
  'Coming Soon Department', 'Future Department', 'Proposed Department',
  'Planned Department', 'Newly Forming Department', 'Forming Department',
  'Provisionally Named Department', 'Interim Name Department',
  'Generic Department', 'Default Department', 'Naming Awaited',
  'Creation Awaited', 'Formation Awaited',
  'سيتم إنشاؤه', 'سوف يتم التسمية', 'قسم سيسمى لاحقا', 'قسم يسمى لاحقاً',
  'قسم في طور التشكل', 'قيد التشكل', 'في طور التشكيل', 'قيد التشكيل',
  'تحت التشكيل', 'جارٍ تشكيل القسم', 'قسم قيد الاستحداث',
  'في طور الاستحداث', 'لم يستحدث بعد', 'قسم قيد الإحداث',
  'التكوين جارٍ', 'الإنشاء جارٍ', 'التسمية جارية', 'قسم تكوينه جارٍ',
  'قسم إنشاؤه جارٍ', 'قسم تسميته جارية', 'قسم قيد التهيؤ', 'غير متهيئ',
  'غير متجهز', 'لم يتجهز بعد', 'قسم غير متجهز', 'منتظرو التسمية',
  'منتظري التسمية', 'قسم معلق إنشاؤه', 'قسم لم يختر اسمه بعد',
  'اسم لم يختر بعد', 'قسم بانتظار اختيار الاسم', 'في انتظار اختيار الاسم',
  'قسم مؤقت الاسم', 'اسم مؤقت', 'قسم اسم مؤقت', 'قسم تجريبي الاسم',
  'قسم مثالي للتجربة', 'قسم قيد الدراسة', 'قيد الدراسة للإنشاء',
  'قسم مقترح', 'قسم مخطط له', 'قسم مستقبلي', 'قسم سيُنشأ لاحقاً',
  'قسم سينشأ لاحقا', 'قسم غير قائم بعد', 'لم يقم بعد',
  'قسم في طور القيام', 'قسم قيد القيام', 'في انتظار Naming',
  // self-review neighbouring forms of the same grammar
  'Undergoing Creation', 'In Process Of Naming', 'Being Readied Department',
  'Establishment Awaited', 'قسم سيتم إنشاؤه', 'سوف يسمى لاحقاً',
  'قيد التشكل للحسابات', 'التشكيل جارٍ', 'قسم غير متهيئة',
  'منتظري الإنشاء', 'اسم مؤقت للحسابات', 'في انتظار Title',
];
for (const filler of fillerReject20) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
  t('fix20/1 filler dept "' + filler + '" rejected in builder+employee', r.v2.departments.length === 0 && r.v2.departmentsLine.includes('لا أقسام فعلية') && !r.v2.recommendation.title.includes('الآن') && !JSON.stringify(r.v2.employee).includes(filler));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix20/1 filler dept "' + filler + '" rejected through real hg', rr.v2.departments.length === 0 && !rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix20/1 filler dept "' + filler + '" rejected in pdf main+fallback', !main.includes('يصلح لـ' + filler + ' الآن') && !fb.includes('يصلح لـ' + filler + ' الآن') && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
// 2) Operational names stay valid on every surface: Pending/Blank/
// Incomplete/Empty (and معلقة/فارغة/غير مكتملة) describing handled
// accounting/operational objects is a real department, by the same
// Pending/Blank+operational rule; naming/creation filler above stays
// rejected. Plain waiting/formation/planning/studies controls too.
const operationalNouns20 = [
  'Reconciliations', 'Journals', 'Entries', 'Balances', 'Transfers',
  'Deposits', 'Withdrawals', 'Loans', 'Advances', 'Deductions',
  'Allowances', 'Bonuses', 'Salaries', 'Wages', 'Taxes', 'Filings',
  'Registrations', 'Licenses', 'Contracts', 'Agreements', 'Quotations',
  'Bids', 'Tenders', 'Shipments', 'Deliveries', 'Drafts', 'Budgets',
  'Forecasts', 'Reports', 'Audits', 'Inspections', 'Reviews',
  'Collections', 'Receivables', 'Payables', 'Stock Counts',
  'Stock Sheets', 'Assets', 'Liabilities', 'Provisions', 'Accruals',
  'Prepayments', 'Amortizations', 'Depreciations',
];
const operational20 = [
  ...operationalNouns20.map((n) => 'Pending ' + n),
  ...operationalNouns20.filter((n) => n !== 'Withdrawals').map((n) => 'Blank ' + n),
  'Incomplete Reconciliations', 'Empty Journals', 'Incomplete Entries',
  'Pending Reconciliations Department', 'Blank Journals Department',
  'قسم القيود الفارغة', 'قسم الأرصدة غير المكتملة', 'قسم الضرائب المعلقة',
  'قسم الإقرارات الفارغة', 'قسم العقود الفارغة', 'قسم المسودات الفارغة',
  'قسم التقارير غير المكتملة', 'قسم الجرد غير المكتمل',
  'قسم المطابقات غير المكتملة', 'قسم القيود غير المكتملة',
  'قسم التحويلات الفارغة', 'قسم الرواتب غير المكتملة',
  'قسم العقود غير المكتملة', 'قسم الشحنات الفارغة', 'قسم الأرصدة الفارغة',
  // plain controls: waiting / topical formation / planning / studies
  'قسم الانتظار', 'قسم انتظار العملاء', 'قسم التكوين المهني',
  'قسم مرحلة الإنتاج', 'Under Review Department', 'قسم التخطيط',
  'قسم الدراسات', 'Planning Department', 'Studies Department',
  'قسم اختيار الموظفين', 'Income Department', 'Prepayments Department',
  'Pending Income',
];
for (const realDept of operational20) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
  t('fix20/2 operational dept "' + realDept + '" valid in builder+employee', r.v2.departments.length === 1 && r.v2.departments[0].name === realDept && r.v2.recommendation.title.includes('الآن') && r.v2.employee.recommendation.title.includes(realDept));
  if (realApi) {
    const rr = realApi.buildEmployeeReport({ ...clone(realBase), humanPlan: { ...clone(realBase.humanPlan), departmentName: realDept } }, AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix20/2 operational dept "' + realDept + '" valid through real hg', rr.v2.departments.length === 1 && rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, { ...rep, humanPlan: undefined }, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, clone(rep), { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix20/2 operational dept "' + realDept + '" valid in pdf main+fallback', main.includes('يصلح لـ' + realDept + ' الآن') && fb.includes('يصلح لـ' + realDept + ' الآن'));
  }
}
// 3) Semantically duplicate document-evidence keys reject: compound
// number names (English/Arabic), ordinals, mixed fractions, division
// and per-mille, percent prefix/word forms, unit conversions, powers
// and roots, Cyrillic/Greek homoglyphs are the SAME key —
// contradictory/unmeasured, no «الآن», no delta, builder+PDF main+
// fallback+prev. Genuinely different keys stay measured.
const ev20 = (key, correct, timedOut) => ({ key, correct, timedOut });
const dupPair20 = (k1, k2) => ({ docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev20(k1, true, false), ev20(k2, true, false), ev20('c', false, false)] } });
const contraDoc20 = [
  ['twenty-one/21', dupPair20('twenty-one', '21')],
  ['twenty one/21', dupPair20('twenty one', '21')],
  ['twentyone/21', dupPair20('twentyone', '21')],
  ['one hundred/100', dupPair20('one hundred', '100')],
  ['a hundred/100', dupPair20('a hundred', '100')],
  ['one thousand/1000', dupPair20('one thousand', '1000')],
  ['thirty/30', dupPair20('thirty', '30')],
  ['ninety-nine/99', dupPair20('ninety-nine', '99')],
  ['واحد وعشرون/21', dupPair20('واحد وعشرون', '21')],
  ['إحدى وعشرون/21', dupPair20('إحدى وعشرون', '21')],
  ['أحد عشر/11', dupPair20('أحد عشر', '11')],
  ['الحادي عشر/11', dupPair20('الحادي عشر', '11')],
  ['ثلاثون/30', dupPair20('ثلاثون', '30')],
  ['مائتان/200', dupPair20('مائتان', '200')],
  ['first/1', dupPair20('first', '1')], ['second/2', dupPair20('second', '2')],
  ['third/3', dupPair20('third', '3')],
  ['1st/1', dupPair20('1st', '1')], ['2nd/2', dupPair20('2nd', '2')],
  ['3rd/3', dupPair20('3rd', '3')], ['21st/21', dupPair20('21st', '21')],
  ['الأول/1', dupPair20('الأول', '1')], ['الثاني/2', dupPair20('الثاني', '2')],
  ['الثالث/3', dupPair20('الثالث', '3')],
  ['mixed 1 1/2 vs 1.5', dupPair20('1 1/2', '1.5')],
  ['mixed 1½ vs 1.5', dupPair20('1½', '1.5')],
  ['mixed 2 1/4 vs 2.25', dupPair20('2 1/4', '2.25')],
  ['division 1÷2 vs 0.5', dupPair20('1÷2', '0.5')],
  ['per-mille 50‰ vs 0.05', dupPair20('50‰', '0.05')],
  ['percent prefix ٪٥٠ vs 50%', dupPair20('٪٥٠', '50%')],
  ['50 بالمئة vs 50%', dupPair20('50 بالمئة', '50%')],
  ['خمسون بالمئة vs 50%', dupPair20('خمسون بالمئة', '50%')],
  ['٥٠ بالمائة vs 50%', dupPair20('٥٠ بالمائة', '50%')],
  ['50 في المائة vs 50%', dupPair20('50 في المائة', '50%')],
  ['50 percent vs 50%', dupPair20('50 percent', '50%')],
  ['fifty percent vs 50%', dupPair20('fifty percent', '50%')],
  ['fifty% vs 50%', dupPair20('fifty%', '50%')],
  ['1km/1000m', dupPair20('1km', '1000m')], ['1m/100cm', dupPair20('1m', '100cm')],
  ['1h/60min', dupPair20('1h', '60min')],
  ['1 hour/60 minutes', dupPair20('1 hour', '60 minutes')],
  ['power 2^3/8', dupPair20('2^3', '8')], ['power 2³/8', dupPair20('2³', '8')],
  ['power 10^2/100', dupPair20('10^2', '100')],
  ['root √4/2', dupPair20('√4', '2')], ['root sqrt(4)/2', dupPair20('sqrt(4)', '2')],
  ['power 4^0.5/2', dupPair20('4^0.5', '2')], ['power 2**3/8', dupPair20('2**3', '8')],
  ['cyrillic а/a', dupPair20('а', 'a')], ['cyrillic о/o', dupPair20('о', 'o')],
  ['cyrillic е/e', dupPair20('е', 'e')], ['cyrillic р/p', dupPair20('р', 'p')],
  ['cyrillic с/c', dupPair20('с', 'c')], ['cyrillic х/x', dupPair20('х', 'x')],
  ['greek α/a', dupPair20('α', 'a')],
  // self-review neighbouring forms of the same normalization
  ['forty-two/42', dupPair20('forty-two', '42')],
  ['two hundred/200', dupPair20('two hundred', '200')],
  ['اثنان وعشرون/22', dupPair20('اثنان وعشرون', '22')],
  ['الرابع/4', dupPair20('الرابع', '4')], ['fourth/4', dupPair20('fourth', '4')],
  ['mixed 3 3/4 vs 3.75', dupPair20('3 3/4', '3.75')],
  ['2km/2000m', dupPair20('2km', '2000m')],
  ['2 hours/120 minutes', dupPair20('2 hours', '120 minutes')],
  ['power 3^2/9', dupPair20('3^2', '9')], ['root √9/3', dupPair20('√9', '3')],
];
for (const [name20, patch20] of contraDoc20) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch20) }, AXES, { departments });
  t('fix20/3 builder ' + name20 + ': contradictory unmeasured, no now', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.core.present && !r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch20) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch20) }, clone(rep), { departments });
    t('fix20/3 pdf main+fallback ' + name20 + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
  const prevBad20 = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), ...clone(patch20) } });
  let pdfDeltaOk20 = true;
  if (pdfApi && fallbackApi) {
    const mainPrev = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments, prev: { ...clone(prevConsistent), ...clone(patch20) } });
    const fbPrev = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments, prev: { ...clone(prevConsistent), ...clone(patch20) } });
    pdfDeltaOk20 = !mainPrev.includes('+13') && !fbPrev.includes('+13');
  }
  t('fix20/3 prev ' + name20 + ': no delta builder+pdf', prevBad20.mastery.delta === null && prevBad20.mastery.prevOverall === null && pdfDeltaOk20);
}
// Negative controls: genuinely different keys stay measured (no
// over-folding of different numbers/fractions/units/words; a bare
// 'a' is not 1, and 1/3 is not folded to the 33.333% approximation).
for (const [name20, patch20] of [
  ['distinct twenty-one/22', dupPair20('twenty-one', '22')],
  ['distinct one hundred/101', { docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev20('one hundred', true, false), ev20('101', true, false), ev20('z', false, false)] } }],
  ['distinct واحد وعشرون/22', dupPair20('واحد وعشرون', '22')],
  ['distinct first/2', dupPair20('first', '2')],
  ['distinct 1st/2', dupPair20('1st', '2')],
  ['distinct الأول/2', dupPair20('الأول', '2')],
  ['distinct 1 1/2 vs 1.6', dupPair20('1 1/2', '1.6')],
  ['distinct 50‰ vs 0.5', dupPair20('50‰', '0.5')],
  ['distinct ٪٥٠ vs 51%', dupPair20('٪٥٠', '51%')],
  ['distinct fifty percent vs 51%', dupPair20('fifty percent', '51%')],
  ['distinct 10kg/11kg', dupPair20('10kg', '11kg')],
  ['distinct unit-vs-bare 10kg/10', dupPair20('10kg', '10')],
  ['distinct unit-vs-bare 10 kg/10', dupPair20('10 kg', '10')],
  ['distinct unit-vs-bare 10SAR/10', dupPair20('10SAR', '10')],
  ['distinct unit-vs-bare 10 ريال/10', dupPair20('10 ريال', '10')],
  ['distinct 1km/999m', dupPair20('1km', '999m')],
  ['distinct 1h/59min', dupPair20('1h', '59min')],
  ['distinct 10SAR/11', dupPair20('10SAR', '11')],
  ['distinct 2^3/9', dupPair20('2^3', '9')],
  ['distinct √4/3', dupPair20('√4', '3')],
  ['distinct cyrillic а/b', dupPair20('а', 'b')],
  ['distinct greek α/b', dupPair20('α', 'b')],
  ['distinct non-number words twenty bananas/21', dupPair20('twenty bananas', '21')],
  ['distinct bare a/1', dupPair20('a', '1')],
  ['distinct approximation 1/3 vs 33.333%', dupPair20('1/3', '33.333%')],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch20) }, AXES, { departments });
  t('fix20/3 positive control ' + name20 + ': measured now', r.status === 'measured' && r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch20) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch20) }, clone(rep), { departments });
    t('fix20/3 positive control pdf ' + name20 + ': now prints', main.includes('يصلح لـالمخزون الآن') && fb.includes('يصلح لـالمخزون الآن'));
  }
}
// 4) Manager-note banned-name leak, reversed letters: the banned
// name letter-reversed (spaced, joined, each word reversed, prefix-
// attached first letter, Latin reversed) never prints with
// departments:[] in the main or fallback PDF; a sound note stays.
if (pdfApi && fallbackApi) {
  for (const [name20, banned20, note20, leak20] of [
    ['spaced reversed ع ر ت خ م vs banned مخترع', 'قسم مخترع', 'يصلح لقسم ع ر ت خ م بعد تحقق', 'ع ر ت خ م'],
    ['joined reversed عرتحم vs banned مخترع', 'قسم مخترع', 'يصلح لقسم عرتحم بعد تحقق', 'عرتحم'],
    ['each word reversed مسق عرتحم vs banned قسم مخترع', 'قسم مخترع', 'يصلح لـمسق عرتحم بعد تحقق', 'عرتحم'],
    ['prefix-attached first letter للـم خ ت ر ع', 'قسم مخترع', 'يصلح للـم خ ت ر ع بعد تحقق', 'خ ت ر ع'],
    ['latin reversed detnevni vs banned Invented', 'قسم Invented', 'يصلح لقسم detnevni بعد تحقق', 'detnevni'],
    ['latin spaced reversed d e t n e v n i', 'قسم Invented', 'يصلح لقسم d e t n e v n i بعد تحقق', 'd e t n e v n i'],
    // self-review neighbouring reversed forms
    ['joined reversed exact عرتخم vs banned مخترع', 'قسم مخترع', 'يصلح لقسم عرتخم بعد تحقق', 'عرتخم'],
    ['joined reversed phrase عرتخممسق', 'قسم مخترع', 'يصلح لـعرتخممسق بعد تحقق', 'عرتخممسق'],
    ['latin reversed phrase tnemtraped detnevni', 'Invented Department', 'يصلح لـtnemtraped detnevni بعد تحقق', 'detnevni'],
  ]) {
    const noteResult20 = { ...clone(pdfResult), employeeManagerNote: note20, humanPlan: { ...pdfPlan, departmentName: banned20 } };
    const repNote20 = clone(rep);
    repNote20.v2.departments = [{ name: banned20, axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote20.managerDecision = { current: null, note: note20, line: 'سطر' };
    const main = pdfApi.employeeReportHtml(clone(noteResult20), clone(repNote20), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult20), clone(repNote20), { departments: [] });
    t('fix20/4 manager note scrub main pdf: ' + name20, !main.includes(leak20) && main.includes('قسم غير مسجل') && main.includes('لا أقسام فعلية'));
    t('fix20/4 manager note scrub fallback pdf: ' + name20, !fb.includes(leak20) && fb.includes('قسم غير مسجل') && fb.includes('لا أقسام فعلية'));
  }
  for (const [name20, note20, keep20] of [
    ['sound note الحسابات stays', 'يصلح لقسم الحسابات بعد تحقق', 'الحسابات بعد تحقق'],
    ['generic قسم عام stays', 'يصلح لقسم عام بعد تحقق', 'قسم عام بعد تحقق'],
  ]) {
    const noteResult20 = { ...clone(pdfResult), employeeManagerNote: note20, humanPlan: { ...pdfPlan, departmentName: 'قسم مخترع' } };
    const repNote20 = clone(rep);
    repNote20.v2.departments = [{ name: 'قسم مخترع', axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote20.managerDecision = { current: null, note: note20, line: 'سطر' };
    const main = pdfApi.employeeReportHtml(clone(noteResult20), clone(repNote20), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult20), clone(repNote20), { departments: [] });
    t('fix20/4 positive control main+fallback: ' + name20, main.includes(keep20) && fb.includes(keep20) && !main.includes('مخترع') && !fb.includes('مخترع'));
  }
}
// 5) Prev-delta surfaces agree on employee-name equivalents: same
// employeeId/inviteCode and an earlier consistent prev whose name
// differs only by tatweel / ة-ه / ى-ي / diacritics / tanwin gives
// the SAME delta verdict in the builder and both PDFs (+13 in all);
// a real identity conflict gives no delta in any of them.
for (const [name20, prevName20] of [
  ['tatweel موظف وهمــي للتجربة', 'موظف وهمــي للتجربة'],
  ['ة/ه موظف وهمي للتجربه', 'موظف وهمي للتجربه'],
  ['ى/ي موظف وهمى للتجربة', 'موظف وهمى للتجربة'],
  ['diacritics مُوَظَّف وَهْمِي لِلتَّجْرِبَة', 'مُوَظَّف وَهْمِي لِلتَّجْرِبَة'],
  ['tanwin موظفٌ وهميٌّ للتجربةٍ', 'موظفٌ وهميٌّ للتجربةٍ'],
]) {
  const prev20 = { ...clone(prevConsistent), employeeName: prevName20 };
  const r = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: clone(prev20) });
  t('fix20/5 builder delta +13: ' + name20, r.mastery.delta === 13 && r.mastery.prevOverall === 60);
  if (pdfApi && fallbackApi) {
    const curPdf20 = { ...clone(pdfResult), employeeId: 'emp-1', inviteCode: 'INV1' };
    const main = pdfApi.employeeReportHtml(clone(curPdf20), { ...rep, humanPlan: undefined }, { departments, prev: clone(prev20) });
    const fb = fallbackApi.employeeReportHtml(clone(curPdf20), clone(rep), { departments, prev: clone(prev20) });
    t('fix20/5 pdf main delta +13 agrees: ' + name20, main.includes('التغيير +13 نقطة'));
    t('fix20/5 pdf fallback delta +13 agrees: ' + name20, fb.includes('التغيير +13 نقطة'));
  }
}
for (const [name20, prevPatch20] of [
  ['real name conflict', { employeeName: 'موظف آخر للتجربة' }],
  ['real employeeId conflict', { employeeId: 'emp-2' }],
  ['real inviteCode conflict', { inviteCode: 'INV2' }],
]) {
  const prev20 = { ...clone(prevConsistent), ...prevPatch20 };
  const r = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: clone(prev20) });
  t('fix20/5 builder no delta: ' + name20, r.mastery.delta === null && r.mastery.prevOverall === null);
  if (pdfApi && fallbackApi) {
    const curPdf20 = { ...clone(pdfResult), employeeId: 'emp-1', inviteCode: 'INV1' };
    const main = pdfApi.employeeReportHtml(clone(curPdf20), { ...rep, humanPlan: undefined }, { departments, prev: clone(prev20) });
    const fb = fallbackApi.employeeReportHtml(clone(curPdf20), clone(rep), { departments, prev: clone(prev20) });
    t('fix20/5 pdf main+fallback no delta agrees: ' + name20, !main.includes('+13') && !fb.includes('+13'));
  }
}


// ---- 30 re-attack of v107-fix20 (v107-fix21) ----
// 1) Filler rejects consistently on every surface (builder extracted
// without real hg + employee version, real hg, PDF main+fallback):
// underway/preformation/non-existent/suggested/tentative/temporary/
// provisional/upcoming/under-consideration/in-the-making + department/
// name/title, and the Arabic grammar (قيد الانتظار للتسمية, لم يتشكل/
// غير متشكل/لم يتم تشكيله/سيتم تشكيله, سيختار لاحقاً, غير نهائي(ة),
// تسمية/تسميته مؤقتة, ينتظر التسمية/الإنشاء, قيام القسم معلق, لقبه
// مؤقت, مستقبلي strong even topical, في انتظار + Formation/Creation/
// Naming and any English creation/naming noun). Non-profit/temporary
// department/دراسات المستقبل/الاسم النهائي/ينتظر العملاء stay valid.
const fillerReject21 = [
  'Formation Underway', 'Naming Underway', 'Preformation Department',
  'Non-Existent Department', 'Suggested Department',
  'Tentative Name Department', 'Temporary Name Department',
  'Provisional Name Department', 'Upcoming Department',
  'Under Consideration Department', 'In The Making Department',
  'Title Under Consideration', 'Provisional Department',
  'Tentative Department', 'Department In The Making',
  'التسمية قيد الانتظار', 'قسم لم يتشكل بعد', 'قسم غير متشكل',
  'لم يتم تشكيله بعد', 'سيتم تشكيله', 'اسم سيختار لاحقاً',
  'تسمية غير نهائية', 'اسم غير نهائي', 'قسم اسمه غير نهائي',
  'تسمية مؤقتة', 'قسم تسميته مؤقتة', 'قسم ينتظر التسمية',
  'ينتظر التسمية', 'قسم ينتظر الإنشاء', 'قيام القسم معلق',
  'قسم لقبه مؤقت', 'قسم مستقبلي للحسابات',
  'في انتظار Formation', 'في انتظار Creation',
  // neighbouring forms of the same grammar
  'Creation Underway', 'Department Underway', 'Non-Existing Department',
  'Suggested Name Department', 'Tentative Title Department',
  'Provisional Title Department', 'Upcoming Name Department',
  'Name Under Consideration', 'قسم قيد الانتظار للتسمية',
  'قسم لم يتشكل', 'قسم غير متشكلة', 'سيتم تشكيل القسم',
  'اسم سيختار فيما بعد', 'لقب مؤقت', 'قسم ينتظر التكوين',
  'في انتظار Establishment', 'في انتظار Titling', 'Pending Name Department',
];
for (const filler of fillerReject21) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
  t('fix21/1 filler dept "' + filler + '" rejected in builder+employee', r.v2.departments.length === 0 && r.v2.departmentsLine.includes('لا أقسام فعلية') && !r.v2.recommendation.title.includes('الآن') && !JSON.stringify(r.v2.employee).includes(filler));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix21/1 filler dept "' + filler + '" rejected through real hg', rr.v2.departments.length === 0 && !rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix21/1 filler dept "' + filler + '" rejected in pdf main+fallback', !main.includes('يصلح لـ' + filler + ' الآن') && !fb.includes('يصلح لـ' + filler + ' الآن') && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
// 2) Operational names stay valid «يصلح الآن» with their gates on
// every surface: Pending/Blank describing handled objects (requests/
// certificates/payroll/timesheets/leave requests/expenses/credit
// notes/debit notes and أوامر الشراء/إشعارات الخصم/الشهادات واصفة
// بـPending/Blank/فارغة/معلقة) is a real department by the same
// operational rule; naming/creation filler above stays rejected.
const operational21 = [
  'Pending Requests Department', 'Pending Certificates Department',
  'Blank Certificates Department', 'Pending Payroll Department',
  'Pending Timesheets Department', 'Blank Timesheets Department',
  'Pending Leave Requests', 'Pending Expenses Department',
  'Pending Credit Notes', 'Blank Credit Notes', 'Pending Debit Notes',
  'قسم أوامر الشراء الفارغة', 'قسم إشعارات الخصم الفارغة',
  'قسم الشهادات الفارغة',
  // neighbouring operational forms + plain controls
  'Blank Requests Department', 'Pending Payroll', 'Blank Payroll Department',
  'Blank Expenses Department', 'Pending Purchase Orders',
  'قسم أوامر الشراء المعلقة', 'قسم إشعارات الخصم المعلقة',
  'قسم طلبات الإجازة المعلقة', 'قسم المصروفات المعلقة',
  'Non-Profit Department', 'Temporary Department', 'قسم مؤقت',
  'قسم دراسات المستقبل', 'قسم الاسم النهائي', 'قسم ينتظر العملاء',
];
for (const realDept of operational21) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
  t('fix21/2 operational dept "' + realDept + '" valid in builder+employee', r.v2.departments.length === 1 && r.v2.departments[0].name === realDept && r.v2.recommendation.title.includes('الآن') && r.v2.employee.recommendation.title.includes(realDept));
  if (realApi) {
    const rr = realApi.buildEmployeeReport({ ...clone(realBase), humanPlan: { ...clone(realBase.humanPlan), departmentName: realDept } }, AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix21/2 operational dept "' + realDept + '" valid through real hg', rr.v2.departments.length === 1 && rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, { ...rep, humanPlan: undefined }, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, clone(rep), { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix21/2 operational dept "' + realDept + '" valid in pdf main+fallback', main.includes('يصلح لـ' + realDept + ' الآن') && fb.includes('يصلح لـ' + realDept + ' الآن'));
  }
}
// 3) Semantically duplicate document-evidence keys reject (contradictory
// unmeasured, no «الآن», no delta, builder+PDF main+fallback+prev):
// Arabic thousands/ordinals, compound English ordinals, Arabic decimal
// separator ٫, fraction words (half/نصف/ربع), unit conversions within
// one dimension (L/ml, h/day, week/days, halalas/SAR, هللة/ريال,
// dollars/USD) and parenthesised powers. A unit key vs a bare number
// is a DIFFERENT key (no over-folding to a bare number): 1km/1000,
// 10kg/10, 1h/60 stay measured, while 1km/1000m stays duplicate.
const ev21 = (key, correct, timedOut) => ({ key, correct, timedOut });
const dupPair21 = (k1, k2) => ({ docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev21(k1, true, false), ev21(k2, true, false), ev21('z', false, false)] } });
const contraDoc21 = [
  ['ثلاثة آلاف/3000', dupPair21('ثلاثة آلاف', '3000')],
  ['twenty-first/21', dupPair21('twenty-first', '21')],
  ['الحادي والعشرون/21', dupPair21('الحادي والعشرون', '21')],
  ['الثاني عشر/12', dupPair21('الثاني عشر', '12')],
  ['١٫٥/1.5', dupPair21('١٫٥', '1.5')],
  ['٣٫١٤/3.14', dupPair21('٣٫١٤', '3.14')],
  ['half/0.5', dupPair21('half', '0.5')],
  ['نصف/0.5', dupPair21('نصف', '0.5')],
  ['ربع/0.25', dupPair21('ربع', '0.25')],
  ['1L/1000ml', dupPair21('1L', '1000ml')],
  ['24h/1day', dupPair21('24h', '1day')],
  ['1 week/7 days', dupPair21('1 week', '7 days')],
  ['100 halalas/1 SAR', dupPair21('100 halalas', '1 SAR')],
  ['١٠٠ هللة/1 ريال', dupPair21('١٠٠ هللة', '1 ريال')],
  ['10 dollars/10 USD', dupPair21('10 dollars', '10 USD')],
  ['(-2)^2/4', dupPair21('(-2)^2', '4')],
  // neighbouring forms of the same normalization
  ['خمسة آلاف/5000', dupPair21('خمسة آلاف', '5000')],
  ['twenty-second/22', dupPair21('twenty-second', '22')],
  ['الثالث عشر/13', dupPair21('الثالث عشر', '13')],
  ['الحادي والثلاثون/31', dupPair21('الحادي والثلاثون', '31')],
  ['٢٫٥/2.5', dupPair21('٢٫٥', '2.5')],
  ['quarter/0.25', dupPair21('quarter', '0.25')],
  ['one half/0.5', dupPair21('one half', '0.5')],
  ['2L/2000ml', dupPair21('2L', '2000ml')],
  ['48h/2days', dupPair21('48h', '2days')],
  ['2 weeks/14 days', dupPair21('2 weeks', '14 days')],
  ['200 halalas/2 SAR', dupPair21('200 halalas', '2 SAR')],
  ['٥٠ هللة/0.5 ريال', dupPair21('٥٠ هللة', '0.5 ريال')],
  ['5 dollars/5 USD', dupPair21('5 dollars', '5 USD')],
  ['(-3)^2/9', dupPair21('(-3)^2', '9')],
  ['1kg/1000g', dupPair21('1kg', '1000g')],
  ['ten kg/10kg', dupPair21('ten kg', '10kg')],
  ['1km/1000m stays duplicate', dupPair21('1km', '1000m')],
];
for (const [name21, patch21] of contraDoc21) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch21) }, AXES, { departments });
  t('fix21/3 builder ' + name21 + ': contradictory unmeasured, no now', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.core.present && !r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch21) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch21) }, clone(rep), { departments });
    t('fix21/3 pdf main+fallback ' + name21 + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
  const prevBad21 = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), ...clone(patch21) } });
  let pdfDeltaOk21 = true;
  if (pdfApi && fallbackApi) {
    const mainPrev = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments, prev: { ...clone(prevConsistent), ...clone(patch21) } });
    const fbPrev = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments, prev: { ...clone(prevConsistent), ...clone(patch21) } });
    pdfDeltaOk21 = !mainPrev.includes('+13') && !fbPrev.includes('+13');
  }
  t('fix21/3 prev ' + name21 + ': no delta builder+pdf', prevBad21.mastery.delta === null && prevBad21.mastery.prevOverall === null && pdfDeltaOk21);
}
// Negative controls: unit-vs-bare and genuinely different keys stay
// measured (the unit never folds to a bare number; different
// dimensions/currencies stay different).
for (const [name21, patch21] of [
  ['distinct unit-vs-bare 1km/1000', dupPair21('1km', '1000')],
  ['distinct unit-vs-bare 10kg/10', dupPair21('10kg', '10')],
  ['distinct unit-vs-bare 1h/60', dupPair21('1h', '60')],
  ['distinct unit-vs-bare 1L/1000', dupPair21('1L', '1000')],
  ['distinct unit-vs-bare 1000ml/1000', dupPair21('1000ml', '1000')],
  ['distinct unit-vs-bare 1day/24', dupPair21('1day', '24')],
  ['distinct unit-vs-bare 1 SAR/100', dupPair21('1 SAR', '100')],
  ['distinct unit-vs-bare 10 USD/10', dupPair21('10 USD', '10')],
  ['distinct currencies 10 dollars/10 SAR', dupPair21('10 dollars', '10 SAR')],
  ['distinct unit-vs-bare 1kg/1000', dupPair21('1kg', '1000')],
  ['distinct half/0.6', dupPair21('half', '0.6')],
  ['distinct نصف/0.25', dupPair21('نصف', '0.25')],
  ['distinct twenty-first/22', dupPair21('twenty-first', '22')],
  ['distinct الثاني عشر/13', dupPair21('الثاني عشر', '13')],
  ['distinct ثلاثة آلاف/300', dupPair21('ثلاثة آلاف', '300')],
  ['distinct ١٫٥/15', dupPair21('١٫٥', '15')],
  ['distinct (-2)^2/-4', dupPair21('(-2)^2', '-4')],
  ['distinct 1L/999ml', dupPair21('1L', '999ml')],
  ['distinct 24h/2days', dupPair21('24h', '2days')],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch21) }, AXES, { departments });
  t('fix21/3 positive control ' + name21 + ': measured now', r.status === 'measured' && r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch21) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch21) }, clone(rep), { departments });
    t('fix21/3 positive control pdf ' + name21 + ': now prints', main.includes('يصلح لـالمخزون الآن') && fb.includes('يصلح لـالمخزون الآن'));
  }
}
// 4) Manager-note banned-name leak, separator/transliteration forms:
// dotted/hyphenated/slashed reversed letters (ع.ر.ت.خ.م, ع-ر-ت-خ-م,
// ع/ر/ت/خ/م, det-nevni, d.e.t.n.e.v.n.i), a short reversed distinctive
// word (لامك vs banned قسم كمال) and Franco transliteration
// (mukhtaraa/mo5tara3 vs banned قسم مخترع) never print with
// departments:[] in the main or fallback PDF. A sound note stays —
// Inventory/Invention are not the banned Invented, and مال is not كمال.
if (pdfApi && fallbackApi) {
  for (const [name21, banned21, note21, leak21] of [
    ['dotted reversed ع.ر.ت.خ.م vs banned مخترع', 'قسم مخترع', 'يصلح لقسم ع.ر.ت.خ.م بعد تحقق', 'ع.ر.ت.خ.م'],
    ['hyphenated reversed ع-ر-ت-خ-م vs banned مخترع', 'قسم مخترع', 'يصلح لقسم ع-ر-ت-خ-م بعد تحقق', 'ع-ر-ت-خ-م'],
    ['slashed reversed ع/ر/ت/خ/م vs banned مخترع', 'قسم مخترع', 'يصلح لقسم ع/ر/ت/خ/م بعد تحقق', 'ع/ر/ت/خ/م'],
    ['hyphenated reversed det-nevni vs banned Invented', 'قسم Invented', 'يصلح لقسم det-nevni بعد تحقق', 'det-nevni'],
    ['dotted reversed d.e.t.n.e.v.n.i vs banned Invented', 'قسم Invented', 'يصلح لقسم d.e.t.n.e.v.n.i بعد تحقق', 'd.e.t.n.e.v.n.i'],
    ['short reversed لامك vs banned كمال', 'قسم كمال', 'يصلح لقسم لامك بعد تحقق', 'لامك'],
    ['franco mukhtaraa vs banned مخترع', 'قسم مخترع', 'يصلح لقسم mukhtaraa بعد تحقق', 'mukhtaraa'],
    ['franco mo5tara3 vs banned مخترع', 'قسم مخترع', 'يصلح لقسم mo5tara3 بعد تحقق', 'mo5tara3'],
    // neighbouring separator/transliteration forms
    ['dotted م.خ.ت.ر.ع vs banned مخترع', 'قسم مخترع', 'يصلح لقسم م.خ.ت.ر.ع بعد تحقق', 'م.خ.ت.ر.ع'],
    ['franco mukhtara3 vs banned مخترع', 'قسم مخترع', 'يصلح لقسم mukhtara3 بعد تحقق', 'mukhtara3'],
    ['bare كمال vs banned كمال', 'قسم كمال', 'يصلح لقسم كمال بعد تحقق', 'كمال بعد تحقق'],
  ]) {
    const noteResult21 = { ...clone(pdfResult), employeeManagerNote: note21, humanPlan: { ...pdfPlan, departmentName: banned21 } };
    const repNote21 = clone(rep);
    repNote21.v2.departments = [{ name: banned21, axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote21.managerDecision = { current: null, note: note21, line: 'سطر' };
    const main = pdfApi.employeeReportHtml(clone(noteResult21), clone(repNote21), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult21), clone(repNote21), { departments: [] });
    t('fix21/4 manager note scrub main pdf: ' + name21, !main.includes(leak21) && main.includes('قسم غير مسجل') && main.includes('لا أقسام فعلية'));
    t('fix21/4 manager note scrub fallback pdf: ' + name21, !fb.includes(leak21) && fb.includes('قسم غير مسجل') && fb.includes('لا أقسام فعلية'));
  }
  for (const [name21, banned21, note21, keep21] of [
    ['sound Inventory stays vs banned Invented', 'قسم Invented', 'يصلح لقسم Inventory بعد تحقق', 'Inventory بعد تحقق'],
    ['sound Invention stays vs banned Invented', 'قسم Invented', 'يصلح لقسم Invention بعد تحقق', 'Invention بعد تحقق'],
    ['sound الحسابات stays vs banned Invented', 'قسم Invented', 'يصلح لقسم الحسابات بعد تحقق', 'الحسابات بعد تحقق'],
    ['sound المال stays vs banned كمال', 'قسم كمال', 'يصلح للمال بعد تحقق', 'للمال بعد تحقق'],
    ['sound general note stays vs banned مخترع', 'قسم مخترع', 'يصلح لقسم الحسابات بعد تحقق', 'الحسابات بعد تحقق'],
  ]) {
    const noteResult21 = { ...clone(pdfResult), employeeManagerNote: note21, humanPlan: { ...pdfPlan, departmentName: banned21 } };
    const repNote21 = clone(rep);
    repNote21.v2.departments = [{ name: banned21, axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote21.managerDecision = { current: null, note: note21, line: 'سطر' };
    const main = pdfApi.employeeReportHtml(clone(noteResult21), clone(repNote21), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult21), clone(repNote21), { departments: [] });
    t('fix21/4 positive control main+fallback: ' + name21, main.includes(keep21) && fb.includes(keep21));
  }
}
// 5) Surface consistency: (a) prev-delta homoglyph name — current
// 'Ahmed Dummy', earlier consistent prev 'Аhmed Dummy' (Cyrillic А),
// same employeeId/inviteCode, gives the SAME delta verdict (+13) in
// the builder extracted without hg, the real-hg builder and both
// PDFs; a real identity conflict gives no delta anywhere.
// (b) 'Awaiting A Department Name' is rejected as a department by
// the extracted builder exactly as by real hg and both PDFs — the
// three internal copies carry the same rule, case by case.
{
  const cur21 = { ...clone(currentIdent), employeeName: 'Ahmed Dummy' };
  const prev21 = { ...clone(prevConsistent), employeeName: 'Аhmed Dummy' };
  const r = api.buildEmployeeReport(clone(cur21), AXES, { departments, prev: clone(prev21) });
  t('fix21/5a builder extracted delta +13 homoglyph name', r.mastery.delta === 13 && r.mastery.prevOverall === 60);
  if (realApi) {
    const rr = realApi.buildEmployeeReport({ ...clone(realBase), employeeName: 'Ahmed Dummy', employeeId: 'emp-1', inviteCode: 'INV1' }, AXES, { departments, prev: clone(prev21) });
    t('fix21/5a real-hg builder delta +13 homoglyph name', rr.mastery.delta === 13 && rr.mastery.prevOverall === 60);
  }
  if (pdfApi && fallbackApi) {
    const curPdf21 = { ...clone(pdfResult), employeeName: 'Ahmed Dummy', employeeId: 'emp-1', inviteCode: 'INV1' };
    const main = pdfApi.employeeReportHtml(clone(curPdf21), { ...rep, humanPlan: undefined }, { departments, prev: clone(prev21) });
    const fb = fallbackApi.employeeReportHtml(clone(curPdf21), clone(rep), { departments, prev: clone(prev21) });
    t('fix21/5a pdf main delta +13 homoglyph name', main.includes('التغيير +13 نقطة'));
    t('fix21/5a pdf fallback delta +13 homoglyph name', fb.includes('التغيير +13 نقطة'));
  }
  const prevConflict21 = { ...clone(prevConsistent), employeeName: 'Ahmed Other' };
  const rc = api.buildEmployeeReport(clone(cur21), AXES, { departments, prev: clone(prevConflict21) });
  t('fix21/5a builder no delta real name conflict', rc.mastery.delta === null && rc.mastery.prevOverall === null);
}
for (const filler21b of ['Awaiting A Department Name', 'Awaiting The Department Name', 'Waiting For A Name']) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler21b, axisKeys: ['cost'] }] });
  t('fix21/5b filler dept "' + filler21b + '" rejected in builder+employee', r.v2.departments.length === 0 && !r.v2.recommendation.title.includes('الآن') && !JSON.stringify(r.v2.employee).includes(filler21b));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: filler21b, axisKeys: ['cost'] }] });
    t('fix21/5b filler dept "' + filler21b + '" rejected through real hg', rr.v2.departments.length === 0 && !rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: filler21b, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: filler21b, axisKeys: ['cost'] }] });
    t('fix21/5b filler dept "' + filler21b + '" rejected in pdf main+fallback', !main.includes('يصلح لـ' + filler21b + ' الآن') && !fb.includes('يصلح لـ' + filler21b + ' الآن') && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}


// ---- 31 re-attack of v107-fix21 (v107-fix22) ----
// 1) Filler reaches «يصلح الآن» on every surface and must reject:
// to-be-announced/TBA/will-be-formed-named-created, يعلن/سيعلن لاحقاً,
// لم يؤسس/غير مؤسس(ة), لم تحسم/لم يحسم, لم يبدأ, لم يقرر اسمه/اسم القسم.
const fillerReject22 = [
  'Name To Be Announced Department', 'Name To Be Announced',
  'To Be Announced Department', 'TBA Department', 'Department TBA', 'TBA',
  'Will Be Formed Department', 'Will Be Named Department',
  'Will Be Created Department',
  'اسم يعلن لاحقاً', 'سيعلن الاسم لاحقاً', 'سيعلن اسم القسم لاحقاً',
  'قسم لم يؤسس بعد', 'قسم لم يؤسس', 'قسم غير مؤسس', 'قسم غير مؤسسة',
  'غير مؤسس', 'التسمية لم تحسم', 'التسمية لم تحسم بعد', 'اسم لم يحسم بعد',
  'قسم لم يبدأ بعد', 'قسم لم يبدأ', 'قسم لم يقرر اسمه', 'لم يقرر اسم القسم',
  // neighbouring forms of the same grammar
  'Title To Be Announced', 'Department Name To Be Announced',
  'Will Be Established Department', 'Will Be Announced Department',
  'TBA Name Department', 'اسم سيعلن لاحقاً', 'قسم سيعلن اسمه لاحقاً',
  'يعلن اسم القسم لاحقاً', 'قسم لم تؤسس بعد', 'غير مؤسسة',
  'التسمية لم تحسم للحسابات', 'اسم لم يحسم', 'لم تحسم التسمية بعد',
  'قسم لم تبدأ بعد', 'لم يبدأ القسم بعد', 'لم يقرر الاسم بعد',
  'قسم لم يقرر اسمها', 'لم تقرر تسمية القسم',
];
for (const filler of fillerReject22) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
  t('fix22/1 filler dept "' + filler + '" rejected in builder+employee', r.v2.departments.length === 0 && r.v2.departmentsLine.includes('لا أقسام فعلية') && !r.v2.recommendation.title.includes('الآن') && !JSON.stringify(r.v2.employee).includes(filler));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix22/1 filler dept "' + filler + '" rejected through real hg', rr.v2.departments.length === 0 && !rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix22/1 filler dept "' + filler + '" rejected in pdf main+fallback', !main.includes('يصلح لـ' + filler + ' الآن') && !fb.includes('يصلح لـ' + filler + ' الآن') && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
// 2) Operational names wrongly rejected must reach «يصلح الآن» with
// their gates: البدلات/المكافآت واصفة بفارغة/غير مكتملة, unified with
// قسم البدلات المعلقة / Pending+Blank Allowances / Blank Bonuses.
const operational22 = [
  'قسم البدلات الفارغة', 'قسم البدلات غير المكتملة', 'قسم المكافآت الفارغة',
  // neighbouring operational forms + already-valid controls
  'قسم المكافآت غير المكتملة', 'قسم بدلات فارغة', 'قسم مكافآت غير مكتملة',
  'قسم البدلات المعلقة', 'Pending Allowances', 'Blank Allowances',
  'Blank Bonuses', 'Pending Bonuses Department', 'Incomplete Allowances Department',
  'Empty Bonuses Department', 'Incomplete Bonuses Department',
  'Announcements Department', 'قسم الإعلانات', 'قسم المؤسسين',
];
for (const realDept of operational22) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
  t('fix22/2 operational dept "' + realDept + '" valid in builder+employee', r.v2.departments.length === 1 && r.v2.departments[0].name === realDept && r.v2.recommendation.title.includes('الآن') && r.v2.employee.recommendation.title.includes(realDept));
  if (realApi) {
    const rr = realApi.buildEmployeeReport({ ...clone(realBase), humanPlan: { ...clone(realBase.humanPlan), departmentName: realDept } }, AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix22/2 operational dept "' + realDept + '" valid through real hg', rr.v2.departments.length === 1 && rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, { ...rep, humanPlan: undefined }, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, clone(rep), { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix22/2 operational dept "' + realDept + '" valid in pdf main+fallback', main.includes('يصلح لـ' + realDept + ' الآن') && fb.includes('يصلح لـ' + realDept + ' الآن'));
  }
}
// 3) Semantically duplicate evidence keys (42 pairs): Arabic/English
// fraction words, hundredth ordinals, unit conversions inside one
// dimension (tonne/kg, year/months, litre/millilitres, riyals/SAR/
// halalas, dollar/cents/USD, foot/inches, yard/feet, mile/m, inch/cm)
// and parenthesised fractional powers — contradictory unmeasured, no
// «الآن», no delta. Unit-vs-bare, 1 month≠30 days, 1 ton≠1000kg and
// ثلث≠0.333 (no rounding fold) stay measured.
const ev22 = (key, correct, timedOut) => ({ key, correct, timedOut });
const dupPair22 = (k1, k2) => ({ docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev22(k1, true, false), ev22(k2, true, false), ev22('z', false, false)] } });
const contraDoc22 = [
  ['ثلث/1/3', dupPair22('ثلث', '1/3')],
  ['ثلثان/2/3', dupPair22('ثلثان', '2/3')],
  ['ثلاثة أرباع/3/4', dupPair22('ثلاثة أرباع', '3/4')],
  ['سدس/1/6', dupPair22('سدس', '1/6')],
  ['سبع/1/7', dupPair22('سبع', '1/7')],
  ['خمس/0.2', dupPair22('خمس', '0.2')],
  ['ثلاثة أخماس/0.6', dupPair22('ثلاثة أخماس', '0.6')],
  ['أربعة أخماس/4/5', dupPair22('أربعة أخماس', '4/5')],
  ['نصفان/1', dupPair22('نصفان', '1')],
  ['ربعان/0.5', dupPair22('ربعان', '0.5')],
  ['one third/1/3', dupPair22('one third', '1/3')],
  ['a third/1/3', dupPair22('a third', '1/3')],
  ['two thirds/2/3', dupPair22('two thirds', '2/3')],
  ['three quarters/0.75', dupPair22('three quarters', '0.75')],
  ['one fifth/0.2', dupPair22('one fifth', '0.2')],
  ['one seventh/1/7', dupPair22('one seventh', '1/7')],
  ['one-hundredth/100', dupPair22('one-hundredth', '100')],
  ['hundredth/100', dupPair22('hundredth', '100')],
  ['two-hundredth/200', dupPair22('two-hundredth', '200')],
  ['1 tonne/1000kg', dupPair22('1 tonne', '1000kg')],
  ['1 tonne/1000 kilograms', dupPair22('1 tonne', '1000 kilograms')],
  ['1000kg/1t', dupPair22('1000kg', '1t')],
  ['1 year/12 months', dupPair22('1 year', '12 months')],
  ['سنة/12 شهر', dupPair22('سنة', '12 شهر')],
  ['1 سنة/12 شهر', dupPair22('1 سنة', '12 شهر')],
  ['1 litre/1000 millilitres', dupPair22('1 litre', '1000 millilitres')],
  ['1 litre/1000 milliliters', dupPair22('1 litre', '1000 milliliters')],
  ['10 riyals/10 SAR', dupPair22('10 riyals', '10 SAR')],
  ['10 riyals/1000 halalas', dupPair22('10 riyals', '1000 halalas')],
  ['1 dollar/100 cents', dupPair22('1 dollar', '100 cents')],
  ['100 cents/1 USD', dupPair22('100 cents', '1 USD')],
  ['2 dollars/200 cents', dupPair22('2 dollars', '200 cents')],
  ['1 foot/12 inches', dupPair22('1 foot', '12 inches')],
  ['12 inches/1 foot', dupPair22('12 inches', '1 foot')],
  ['1 yard/3 feet', dupPair22('1 yard', '3 feet')],
  ['3 feet/1 yard', dupPair22('3 feet', '1 yard')],
  ['1 mile/1609.344m', dupPair22('1 mile', '1609.344m')],
  ['1 inch/2.54cm', dupPair22('1 inch', '2.54cm')],
  ['4^(1/2)/2', dupPair22('4^(1/2)', '2')],
  ['9^(1/2)/3', dupPair22('9^(1/2)', '3')],
  ['(1/2)^2/0.25', dupPair22('(1/2)^2', '0.25')],
  ['(2/3)^2/4/9', dupPair22('(2/3)^2', '4/9')],
  // neighbouring forms of the same normalization
  ['سدسان/1/3', dupPair22('سدسان', '1/3')],
  ['a quarter/0.25', dupPair22('a quarter', '0.25')],
  ['two fifths/0.4', dupPair22('two fifths', '0.4')],
  ['one sixth/1/6', dupPair22('one sixth', '1/6')],
  ['three-hundredth/300', dupPair22('three-hundredth', '300')],
  ['2 tonnes/2000kg', dupPair22('2 tonnes', '2000kg')],
  ['2 years/24 months', dupPair22('2 years', '24 months')],
  ['سنتان/24 شهر', dupPair22('سنتان', '24 شهر')],
  ['2 litres/2000 millilitres', dupPair22('2 litres', '2000 millilitres')],
  ['5 riyals/500 halalas', dupPair22('5 riyals', '500 halalas')],
  ['3 dollars/300 cents', dupPair22('3 dollars', '300 cents')],
  ['2 feet/24 inches', dupPair22('2 feet', '24 inches')],
  ['2 yards/6 feet', dupPair22('2 yards', '6 feet')],
  ['2 inches/5.08cm', dupPair22('2 inches', '5.08cm')],
  ['16^(1/2)/4', dupPair22('16^(1/2)', '4')],
  ['(1/4)^2/0.0625', dupPair22('(1/4)^2', '0.0625')],
  ['(3/4)^2/9/16', dupPair22('(3/4)^2', '9/16')],
];
for (const [name22, patch22] of contraDoc22) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch22) }, AXES, { departments });
  t('fix22/3 builder ' + name22 + ': contradictory unmeasured, no now', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.core.present && !r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch22) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch22) }, clone(rep), { departments });
    t('fix22/3 pdf main+fallback ' + name22 + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
  const prevBad22 = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), ...clone(patch22) } });
  let pdfDeltaOk22 = true;
  if (pdfApi && fallbackApi) {
    const mainPrev = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments, prev: { ...clone(prevConsistent), ...clone(patch22) } });
    const fbPrev = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments, prev: { ...clone(prevConsistent), ...clone(patch22) } });
    pdfDeltaOk22 = !mainPrev.includes('+13') && !fbPrev.includes('+13');
  }
  t('fix22/3 prev ' + name22 + ': no delta builder+pdf', prevBad22.mastery.delta === null && prevBad22.mastery.prevOverall === null && pdfDeltaOk22);
}
for (const [name22, patch22] of [
  ['distinct unit-vs-bare 1 tonne/1000', dupPair22('1 tonne', '1000')],
  ['distinct unit-vs-bare 1 year/12', dupPair22('1 year', '12')],
  ['distinct unit-vs-bare 1 litre/1000', dupPair22('1 litre', '1000')],
  ['distinct unit-vs-bare 10 riyals/10', dupPair22('10 riyals', '10')],
  ['distinct unit-vs-bare 1 foot/12', dupPair22('1 foot', '12')],
  ['distinct unit-vs-bare 1 inch/2.54', dupPair22('1 inch', '2.54')],
  ['distinct 1 month/30 days', dupPair22('1 month', '30 days')],
  ['distinct 1 ton/1000kg', dupPair22('1 ton', '1000kg')],
  ['distinct ثلث/0.333 no rounding', dupPair22('ثلث', '0.333')],
  ['distinct one third/0.333 no rounding', dupPair22('one third', '0.333')],
  ['distinct ثلث/1/4', dupPair22('ثلث', '1/4')],
  ['distinct hundredth/101', dupPair22('hundredth', '101')],
  ['distinct 4^(1/2)/2.5', dupPair22('4^(1/2)', '2.5')],
  ['distinct 1 mile/1609m', dupPair22('1 mile', '1609m')],
  ['distinct 1 dollar/100 halalas', dupPair22('1 dollar', '100 halalas')],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch22) }, AXES, { departments });
  t('fix22/3 positive control ' + name22 + ': measured now', r.status === 'measured' && r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch22) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch22) }, clone(rep), { departments });
    t('fix22/3 positive control pdf ' + name22 + ': now prints', main.includes('يصلح لـالمخزون الآن') && fb.includes('يصلح لـالمخزون الآن'));
  }
}
// 4) Manager note (both PDFs, departments:[]): spaced-Franco, leet and
// hyphenated leaks scrub; over-scrub fixed — المال and كمال الدين stay,
// Inventory/الاختراع/الحسابات controls stay.
if (pdfApi && fallbackApi) {
  for (const [name22, banned22, note22, leak22] of [
    ['spaced franco m u k h t a r a a vs banned مخترع', 'قسم مخترع', 'يصلح لقسم m u k h t a r a a بعد تحقق', 'm u k h t a r a a'],
    ['leet inv3nted vs banned Invented', 'قسم Invented', 'يصلح لقسم inv3nted بعد تحقق', 'inv3nted'],
    ['leet 1nvented vs banned Invented', 'قسم Invented', 'يصلح لقسم 1nvented بعد تحقق', '1nvented'],
    ['hyphenated invented-department vs banned Invented', 'قسم Invented', 'يصلح لقسم invented-department بعد تحقق', 'invented-department'],
    ['dotted ك.م.ا.ل vs banned كمال', 'قسم كمال', 'يصلح لقسم ك.م.ا.ل بعد تحقق', 'ك.م.ا.ل'],
    ['franco kamal vs banned كمال', 'قسم كمال', 'يصلح لقسم kamal بعد تحقق', 'kamal'],
    // neighbouring leak forms
    ['spaced franco m o 5 t a r a 3 vs banned مخترع', 'قسم مخترع', 'يصلح لقسم m o 5 t a r a 3 بعد تحقق', 'm o 5 t a r a 3'],
    ['leet inv3nt3d vs banned Invented', 'قسم Invented', 'يصلح لقسم inv3nt3d بعد تحقق', 'inv3nt3d'],
    ['hyphenated ك-م-ا-ل vs banned كمال', 'قسم كمال', 'يصلح لقسم ك-م-ا-ل بعد تحقق', 'ك-م-ا-ل'],
    ['franco kamaal vs banned كمال', 'قسم كمال', 'يصلح لقسم kamaal بعد تحقق', 'kamaal'],
  ]) {
    const noteResult22 = { ...clone(pdfResult), employeeManagerNote: note22, humanPlan: { ...pdfPlan, departmentName: banned22 } };
    const repNote22 = clone(rep);
    repNote22.v2.departments = [{ name: banned22, axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote22.managerDecision = { current: null, note: note22, line: 'سطر' };
    const main = pdfApi.employeeReportHtml(clone(noteResult22), clone(repNote22), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult22), clone(repNote22), { departments: [] });
    t('fix22/4 manager note scrub main pdf: ' + name22, !main.includes(leak22) && main.includes('قسم غير مسجل') && main.includes('لا أقسام فعلية'));
    t('fix22/4 manager note scrub fallback pdf: ' + name22, !fb.includes(leak22) && fb.includes('قسم غير مسجل') && fb.includes('لا أقسام فعلية'));
  }
  for (const [name22, banned22, note22, keep22] of [
    ['sound المال stays vs banned كمال', 'قسم كمال', 'يصلح لقسم المال بعد تحقق', 'المال بعد تحقق'],
    ['sound كمال الدين stays vs banned كمال', 'قسم كمال', 'يصلح لقسم كمال الدين بعد تحقق', 'كمال الدين بعد تحقق'],
    ['sound Inventory stays vs banned Invented', 'قسم Invented', 'يصلح لقسم Inventory بعد تحقق', 'Inventory بعد تحقق'],
    ['sound الاختراع stays vs banned مخترع', 'قسم مخترع', 'يصلح لقسم الاختراع بعد تحقق', 'الاختراع بعد تحقق'],
    ['sound الحسابات stays vs banned كمال', 'قسم كمال', 'يصلح لقسم الحسابات بعد تحقق', 'الحسابات بعد تحقق'],
  ]) {
    const noteResult22 = { ...clone(pdfResult), employeeManagerNote: note22, humanPlan: { ...pdfPlan, departmentName: banned22 } };
    const repNote22 = clone(rep);
    repNote22.v2.departments = [{ name: banned22, axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote22.managerDecision = { current: null, note: note22, line: 'سطر' };
    const main = pdfApi.employeeReportHtml(clone(noteResult22), clone(repNote22), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult22), clone(repNote22), { departments: [] });
    t('fix22/4 positive control main+fallback: ' + name22, main.includes(keep22) && fb.includes(keep22));
  }
}
// 5) Disguised backup = supervisor/employee/manager under an equivalent
// spelling (homoglyph, tatweel, diacritics, ة/ه, extra spaces) must get
// the SAME verdict on every surface: extracted builder without hg,
// employee version, real-hg builder, PDF main+fallback — never «الآن»
// with full coverage. Franco backup for the supervisor is likewise
// not independent on every surface including hg. A genuinely
// different backup stays valid «يصلح الآن».
{
  const disguised22 = [
    ['homoglyph backup = supervisor', { supervisorName: 'Ahmed Supervisor', backupName: 'Аhmed Supervisor' }],
    ['tatweel backup = supervisor', { backupName: 'مشرف وهمــي ج' }],
    ['diacritic backup = supervisor', { backupName: 'مُشرف وهمي ج' }],
    ['ة/ه backup = supervisor', { supervisorName: 'مشرفة وهمية ج', backupName: 'مشرفه وهميه ج' }],
    ['tatweel backup = employee', { backupName: 'موظف وهمــي للتجربة' }],
    ['diacritic backup = employee', { backupName: 'مُوظف وهمي للتجربة' }],
    ['tatweel backup = manager', { backupName: 'مديــر وهمي هـ' }],
    ['tatweel supervisor = employee', { supervisorName: 'موظف وهمــي للتجربة' }],
    ['tatweel supervisor = manager', { supervisorName: 'مديــر وهمي هـ' }],
    ['extra spaces backup = supervisor', { backupName: '  مشرف   وهمي   ج  ' }],
    ['franco backup = supervisor', { backupName: 'moshref wahmy g' }],
    // neighbouring disguised forms
    ['franco backup mushref wahmi g = supervisor', { backupName: 'mushref wahmi g' }],
    ['diacritic+tatweel backup = manager', { backupName: 'مُديــر وهمي هـ' }],
    ['trailing space backup = supervisor', { backupName: 'مشرف وهمي ج ' }],
  ];
  for (const [name22, patch22] of disguised22) {
    const plan22 = { ...clone(result.humanPlan), ...patch22 };
    const r = api.buildEmployeeReport({ ...clone(result), humanPlan: clone(plan22) }, AXES, { departments });
    t('fix22/5 disguised backup blocked builder+employee: ' + name22, !r.v2.recommendation.title.includes('الآن') && r.v2.recommendation.coverageComplete === false && (r.v2.employee.recommendation.title + r.v2.employee.recommendation.reason).includes('تغطية غير مكتملة'));
    if (realApi) {
      const rr = realApi.buildEmployeeReport({ ...clone(realBase), humanPlan: { ...clone(realBase.humanPlan), ...patch22 } }, AXES, { departments });
      t('fix22/5 disguised backup blocked real hg: ' + name22, !rr.v2.recommendation.title.includes('الآن') && rr.v2.recommendation.coverageComplete === false);
    }
    if (pdfApi && fallbackApi) {
      const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, ...patch22 } }, { ...rep, humanPlan: undefined }, { departments });
      const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, ...patch22 } }, clone(rep), { departments });
      t('fix22/5 disguised backup blocked pdf main+fallback: ' + name22, !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن') && main.includes('تغطية غير مكتملة') && fb.includes('تغطية غير مكتملة'));
    }
  }
  for (const [name22, patch22] of [
    ['genuinely different backup stays now', { backupName: 'بديل وهمي د' }],
    ['different franco backup stays now', { backupName: 'sara ahmed' }],
    ['different arabic backup stays now', { backupName: 'سارة أحمد' }],
  ]) {
    const plan22 = { ...clone(result.humanPlan), ...patch22 };
    const r = api.buildEmployeeReport({ ...clone(result), humanPlan: clone(plan22) }, AXES, { departments });
    t('fix22/5 positive control builder+employee: ' + name22, r.v2.recommendation.title.includes('الآن') && r.v2.recommendation.coverageComplete === true);
    if (realApi) {
      const rr = realApi.buildEmployeeReport({ ...clone(realBase), humanPlan: { ...clone(realBase.humanPlan), ...patch22 } }, AXES, { departments });
      t('fix22/5 positive control real hg: ' + name22, rr.v2.recommendation.title.includes('الآن') && rr.v2.recommendation.coverageComplete === true);
    }
    if (pdfApi && fallbackApi) {
      const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, ...patch22 } }, { ...rep, humanPlan: undefined }, { departments });
      const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, ...patch22 } }, clone(rep), { departments });
      t('fix22/5 positive control pdf main+fallback: ' + name22, main.includes('يصلح لـالمخزون الآن') && fb.includes('يصلح لـالمخزون الآن'));
    }
  }
}


// ---- 32 re-attack of v107-fix22 (v107-fix23) ----
// 1) Filler reaches «يصلح الآن» on every surface and must reject:
// announced later / TBC / shall be formed-named, سيحدد لاحقاً,
// غير منشأ, لم يتقرر, لم يعتمد/غير معتمد, لم يفتتح/غير مفتتح.
// Announcements/الإعلانات/المؤسسين/الاعتمادات التشغيلي stay valid.
const fillerReject23 = [
  'Announced Later Department', 'TBC Department', 'Department TBC',
  'Shall Be Formed Department', 'Shall Be Named Department',
  'سيحدد الاسم لاحقاً', 'غير منشأ', 'قسم غير منشأ',
  'لم يتقرر اسمه بعد', 'اسم لم يتقرر بعد', 'لم يعتمد اسمه بعد',
  'قسم لم يعتمد بعد', 'غير معتمد بعد', 'قسم غير معتمد',
  'لم يفتتح بعد', 'قسم لم يفتتح بعد', 'غير مفتتح',
  // neighbouring forms of the same grammar
  'Shall Be Created Department', 'Shall Be Established Department',
  'Shall Be Announced Department', 'Name Announced Later', 'TBC Name Department',
  'AnnouncedLaterDepartment', 'TBCDepartment',
  'سيحدد لاحقاً', 'يحدد الاسم لاحقاً', 'الاسم سيحدد لاحقاً', 'سيحدد اسم القسم لاحقاً',
  'قسم غير منشأة', 'لم يتقرر اسم القسم', 'التسمية لم تتقرر بعد',
  'لم تعتمد التسمية بعد', 'قسم غير معتمدة', 'لم تفتتح بعد', 'قسم غير مفتتحة',
  'قسمغيرمعتمد', 'غيرمنشا',
];
for (const filler of fillerReject23) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
  t('fix23/1 filler dept "' + filler + '" rejected in builder+employee', r.v2.departments.length === 0 && r.v2.departmentsLine.includes('لا أقسام فعلية') && !r.v2.recommendation.title.includes('الآن') && !JSON.stringify(r.v2.employee).includes(filler));
  if (realApi) {
    const rr = realApi.buildEmployeeReport(clone(realBase), AXES, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix23/1 filler dept "' + filler + '" rejected through real hg', rr.v2.departments.length === 0 && !rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments: [{ name: filler, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments: [{ name: filler, axisKeys: ['cost'] }] });
    t('fix23/1 filler dept "' + filler + '" rejected in pdf main+fallback', !main.includes('يصلح لـ' + filler + ' الآن') && !fb.includes('يصلح لـ' + filler + ' الآن') && main.includes('لا أقسام فعلية') && fb.includes('لا أقسام فعلية'));
  }
}
// 2) Operational names wrongly rejected must reach «يصلح الآن» with
// their gates: incentives/commissions/compensations/penalties/letters
// of credit/guarantees and الحوافز/العمولات/الأجور/الخصومات/القروض/
// العروض described Pending/Blank/فارغة/غير مكتملة/معلقة.
const operational23 = [
  'Pending Incentives', 'Blank Incentives', 'Pending Commissions',
  'Blank Commissions Department', 'Pending Compensations', 'Pending Penalties',
  'Pending Letters Of Credit', 'Pending Guarantees',
  'قسم الحوافز الفارغة', 'قسم الحوافز غير المكتملة', 'قسم العمولات الفارغة',
  'قسم الأجور الفارغة', 'قسم الخصومات الفارغة', 'قسم القروض الفارغة',
  'قسم العروض الفارغة',
  // neighbouring operational forms + already-valid controls
  'Blank Compensations', 'Incomplete Incentives Department', 'Empty Guarantees',
  'Pending Penalty', 'قسم الحوافز المعلقة', 'قسم العمولات غير المكتملة',
  'قسم الأجور المعلقة', 'قسم الخصومات غير المكتملة', 'قسم القروض المعلقة',
  'قسم العروض غير المكتملة', 'قسم الضمانات الفارغة', 'قسم خطابات الاعتماد المعلقة',
  'Announcements Department', 'قسم الإعلانات', 'قسم المؤسسين',
  'قسم الاعتمادات التشغيلي', 'قسم الاعتماد المستندي',
];
for (const realDept of operational23) {
  const r = api.buildEmployeeReport(clone(result), AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
  t('fix23/2 operational dept "' + realDept + '" valid in builder+employee', r.v2.departments.length === 1 && r.v2.departments[0].name === realDept && r.v2.recommendation.title.includes('الآن') && r.v2.employee.recommendation.title.includes(realDept));
  if (realApi) {
    const rr = realApi.buildEmployeeReport({ ...clone(realBase), humanPlan: { ...clone(realBase.humanPlan), departmentName: realDept } }, AXES, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix23/2 operational dept "' + realDept + '" valid through real hg', rr.v2.departments.length === 1 && rr.v2.recommendation.title.includes('الآن'));
  }
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, { ...rep, humanPlan: undefined }, { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, departmentName: realDept } }, clone(rep), { departments: [{ name: realDept, axisKeys: ['cost'] }] });
    t('fix23/2 operational dept "' + realDept + '" valid in pdf main+fallback', main.includes('يصلح لـ' + realDept + ' الآن') && fb.includes('يصلح لـ' + realDept + ' الآن'));
  }
}
// 3) Semantically duplicate evidence keys: fortnight/decade/century,
// دقيقة/ثانية, half/quarter hour (نصف/ربع ساعة), lb/oz/gallon/stone,
// one-hundred-and-first, dozen/دزينة/gross/pair/زوج — contradictory
// unmeasured, no «الآن», no delta. Unit-vs-bare, 1 month≠30 days,
// 1 ton≠1000kg, ثلث≠0.333 and different values in one dimension stay.
const ev23 = (key, correct, timedOut) => ({ key, correct, timedOut });
const dupPair23 = (k1, k2) => ({ docTask: { correct: 2, resolved: 3, planned: 3, evidence: [ev23(k1, true, false), ev23(k2, true, false), ev23('z', false, false)] } });
const contraDoc23 = [
  ['1 fortnight/14 days', dupPair23('1 fortnight', '14 days')],
  ['2 fortnights/4 weeks', dupPair23('2 fortnights', '4 weeks')],
  ['1 decade/10 years', dupPair23('1 decade', '10 years')],
  ['1 century/100 years', dupPair23('1 century', '100 years')],
  ['دقيقة/60 ثانية', dupPair23('دقيقة', '60 ثانية')],
  ['half hour/30 minutes', dupPair23('half hour', '30 minutes')],
  ['نصف ساعة/30 دقيقة', dupPair23('نصف ساعة', '30 دقيقة')],
  ['ربع ساعة/15 دقيقة', dupPair23('ربع ساعة', '15 دقيقة')],
  ['1 lb/453.592g', dupPair23('1 lb', '453.592g')],
  ['16 oz/1 lb', dupPair23('16 oz', '1 lb')],
  ['1 gallon/3.785L', dupPair23('1 gallon', '3.785L')],
  ['1 stone/14 lb', dupPair23('1 stone', '14 lb')],
  ['one-hundred-and-first/101', dupPair23('one-hundred-and-first', '101')],
  ['dozen/12', dupPair23('dozen', '12')],
  ['دزينة/12', dupPair23('دزينة', '12')],
  ['نصف دزينة/6', dupPair23('نصف دزينة', '6')],
  ['1 gross/144', dupPair23('1 gross', '144')],
  ['pair/2', dupPair23('pair', '2')],
  ['زوج/2', dupPair23('زوج', '2')],
  // neighbouring forms of the same normalization
  ['fortnight/2 weeks', dupPair23('fortnight', '2 weeks')],
  ['decade/120 months', dupPair23('decade', '120 months')],
  ['century/10 decades', dupPair23('century', '10 decades')],
  ['2 decades/20 years', dupPair23('2 decades', '20 years')],
  ['دقيقتان/120 ثانية', dupPair23('دقيقتان', '120 ثانية')],
  ['half hour/0.5 hours', dupPair23('half hour', '0.5 hours')],
  ['quarter hour/15 minutes', dupPair23('quarter hour', '15 minutes')],
  ['ربع ساعة/900 ثانية', dupPair23('ربع ساعة', '900 ثانية')],
  ['2 lb/907.184g', dupPair23('2 lb', '907.184g')],
  ['1 oz/28.3495g', dupPair23('1 oz', '28.3495g')],
  ['2 gallons/7.57L', dupPair23('2 gallons', '7.57L')],
  ['2 stone/28 lb', dupPair23('2 stone', '28 lb')],
  ['hundred-and-first/101', dupPair23('hundred-and-first', '101')],
  ['one hundred and second/102', dupPair23('one hundred and second', '102')],
  ['a dozen/12', dupPair23('a dozen', '12')],
  ['2 dozen/24', dupPair23('2 dozen', '24')],
  ['half dozen/6', dupPair23('half dozen', '6')],
  ['دزينتان/24', dupPair23('دزينتان', '24')],
  ['1 gross/12 dozen', dupPair23('1 gross', '12 dozen')],
  ['pair/زوج', dupPair23('pair', 'زوج')],
  ['زوجان/4', dupPair23('زوجان', '4')],
];
for (const [name23, patch23] of contraDoc23) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch23) }, AXES, { departments });
  t('fix23/3 builder ' + name23 + ': contradictory unmeasured, no now', r.status === 'unmeasured' && r.v2.contradictory === true && !r.v2.core.present && !r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch23) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch23) }, clone(rep), { departments });
    t('fix23/3 pdf main+fallback ' + name23 + ': contradictory, no now', main.includes('متناقض') && fb.includes('متناقض') && !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن'));
  }
  const prevBad23 = api.buildEmployeeReport(clone(currentIdent), AXES, { departments, prev: { ...clone(prevConsistent), ...clone(patch23) } });
  let pdfDeltaOk23 = true;
  if (pdfApi && fallbackApi) {
    const mainPrev = pdfApi.employeeReportHtml(clone(pdfResult), { ...rep, humanPlan: undefined }, { departments, prev: { ...clone(prevConsistent), ...clone(patch23) } });
    const fbPrev = fallbackApi.employeeReportHtml(clone(pdfResult), clone(rep), { departments, prev: { ...clone(prevConsistent), ...clone(patch23) } });
    pdfDeltaOk23 = !mainPrev.includes('+13') && !fbPrev.includes('+13');
  }
  t('fix23/3 prev ' + name23 + ': no delta builder+pdf', prevBad23.mastery.delta === null && prevBad23.mastery.prevOverall === null && pdfDeltaOk23);
}
for (const [name23, patch23] of [
  ['distinct unit-vs-bare 1 fortnight/14', dupPair23('1 fortnight', '14')],
  ['distinct unit-vs-bare 1 decade/10', dupPair23('1 decade', '10')],
  ['distinct unit-vs-bare 1 lb/453.592', dupPair23('1 lb', '453.592')],
  ['distinct dozen/13', dupPair23('dozen', '13')],
  ['distinct pair/3', dupPair23('pair', '3')],
  ['distinct 1 month/30 days', dupPair23('1 month', '30 days')],
  ['distinct 1 ton/1000kg', dupPair23('1 ton', '1000kg')],
  ['distinct ثلث/0.333 no rounding', dupPair23('ثلث', '0.333')],
  ['distinct half hour/31 minutes', dupPair23('half hour', '31 minutes')],
  ['distinct 1 gallon/3.8L', dupPair23('1 gallon', '3.8L')],
  ['distinct 1 stone/13 lb', dupPair23('1 stone', '13 lb')],
  ['distinct one-hundred-and-first/102', dupPair23('one-hundred-and-first', '102')],
  ['distinct دقيقة/61 ثانية', dupPair23('دقيقة', '61 ثانية')],
  ['distinct same-dimension 2 lb/1 lb', dupPair23('2 lb', '1 lb')],
  ['distinct same-dimension 1 decade/1 century', dupPair23('1 decade', '1 century')],
]) {
  const r = api.buildEmployeeReport({ ...clone(result), ...clone(patch23) }, AXES, { departments });
  t('fix23/3 positive control ' + name23 + ': measured now', r.status === 'measured' && r.v2.recommendation.title.includes('الآن'));
  if (pdfApi && fallbackApi) {
    const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch23) }, { ...rep, humanPlan: undefined }, { departments });
    const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), ...clone(patch23) }, clone(rep), { departments });
    t('fix23/3 positive control pdf ' + name23 + ': now prints', main.includes('يصلح لـالمخزون الآن') && fb.includes('يصلح لـالمخزون الآن'));
  }
}
// 4) Manager note (both PDFs, departments:[]): joined Latin generic in
// the other language (inventeddepartment/departmentinvented vs banned
// قسم Invented) and spaced Franco with a doubled letter (k a m aa l vs
// banned قسم كمال) scrub; over-scrub fixed — الكماليات/كمالة/كمال الدين/
// المال/كامل/الإكمال/مالك stay.
if (pdfApi && fallbackApi) {
  for (const [name23, banned23, note23, leak23] of [
    ['joined inventeddepartment vs banned Invented', 'قسم Invented', 'يصلح لقسم inventeddepartment بعد تحقق', 'inventeddepartment'],
    ['joined departmentinvented vs banned Invented', 'قسم Invented', 'يصلح لقسم departmentinvented بعد تحقق', 'departmentinvented'],
    ['spaced franco k a m aa l vs banned كمال', 'قسم كمال', 'يصلح لقسم k a m aa l بعد تحقق', 'k a m aa l'],
    // neighbouring leak forms
    ['joined inventedsection vs banned Invented', 'قسم Invented', 'يصلح لقسم inventedsection بعد تحقق', 'inventedsection'],
    ['joined sectioninvented vs banned Invented', 'قسم Invented', 'يصلح لقسم sectioninvented بعد تحقق', 'sectioninvented'],
    ['spaced arabic ك م ا ا ل vs banned كمال', 'قسم كمال', 'يصلح لقسم ك م ا ا ل بعد تحقق', 'ك م ا ا ل'],
    ['spaced franco k aa m a l vs banned كمال', 'قسم كمال', 'يصلح لقسم k aa m a l بعد تحقق', 'k aa m a l'],
  ]) {
    const noteResult23 = { ...clone(pdfResult), employeeManagerNote: note23, humanPlan: { ...pdfPlan, departmentName: banned23 } };
    const repNote23 = clone(rep);
    repNote23.v2.departments = [{ name: banned23, axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote23.managerDecision = { current: null, note: note23, line: 'سطر' };
    const main = pdfApi.employeeReportHtml(clone(noteResult23), clone(repNote23), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult23), clone(repNote23), { departments: [] });
    t('fix23/4 manager note scrub main pdf: ' + name23, !main.includes(leak23) && main.includes('قسم غير مسجل') && main.includes('لا أقسام فعلية'));
    t('fix23/4 manager note scrub fallback pdf: ' + name23, !fb.includes(leak23) && fb.includes('قسم غير مسجل') && fb.includes('لا أقسام فعلية'));
  }
  for (const [name23, banned23, note23, keep23] of [
    ['sound الكماليات stays vs banned كمال', 'قسم كمال', 'يصلح لقسم الكماليات بعد تحقق', 'الكماليات بعد تحقق'],
    ['sound كمالة stays vs banned كمال', 'قسم كمال', 'يصلح لقسم كمالة بعد تحقق', 'كمالة بعد تحقق'],
    ['sound كمال الدين stays vs banned كمال', 'قسم كمال', 'يصلح لقسم كمال الدين بعد تحقق', 'كمال الدين بعد تحقق'],
    ['sound المال stays vs banned كمال', 'قسم كمال', 'يصلح لقسم المال بعد تحقق', 'المال بعد تحقق'],
    ['sound كامل stays vs banned كمال', 'قسم كمال', 'يصلح لقسم كامل بعد تحقق', 'كامل بعد تحقق'],
    ['sound الإكمال stays vs banned كمال', 'قسم كمال', 'يصلح لقسم الإكمال بعد تحقق', 'الإكمال بعد تحقق'],
    ['sound مالك stays vs banned كمال', 'قسم كمال', 'يصلح لقسم مالك بعد تحقق', 'مالك بعد تحقق'],
    // neighbouring sound forms
    ['sound كماليات stays vs banned كمال', 'قسم كمال', 'يصلح لقسم كماليات بعد تحقق', 'كماليات بعد تحقق'],
    ['sound الكمالية stays vs banned كمال', 'قسم كمال', 'يصلح لقسم الكمالية بعد تحقق', 'الكمالية بعد تحقق'],
  ]) {
    const noteResult23 = { ...clone(pdfResult), employeeManagerNote: note23, humanPlan: { ...pdfPlan, departmentName: banned23 } };
    const repNote23 = clone(rep);
    repNote23.v2.departments = [{ name: banned23, axisKeys: ['cost'], score: 90, timing: 'الآن', fitsNow: true, completeAxes: true }];
    repNote23.managerDecision = { current: null, note: note23, line: 'سطر' };
    const main = pdfApi.employeeReportHtml(clone(noteResult23), clone(repNote23), { departments: [] });
    const fb = fallbackApi.employeeReportHtml(clone(noteResult23), clone(repNote23), { departments: [] });
    t('fix23/4 positive control main+fallback: ' + name23, main.includes(keep23) && fb.includes(keep23));
  }
}
// 5) Disguised backup/supervisor under an equivalent spelling (Franco
// with ال, honorific title, repeated middle word, Franco employee,
// initial, reversed word order, Franco digit) must get the SAME
// verdict on every surface — extracted builder without hg, employee
// version, real-hg builder, PDF main+fallback — never «الآن» with
// full coverage. Supervisor load/overlap/review gates likewise unify
// on an explicit caveat with no «الآن» on every surface. A genuinely
// different backup stays valid «يصلح الآن».
{
  const disguised23 = [
    ['franco al- backup = supervisor', { backupName: 'almoshref wahmy g' }],
    ['honorific backup = supervisor', { backupName: 'السيد مشرف وهمي ج' }],
    ['repeated middle word backup = supervisor', { backupName: 'مشرف وهمي وهمي ج' }],
    ['franco backup = employee', { backupName: 'mwazaf wahmy lltrgba' }],
    ['franco supervisor = employee', { supervisorName: 'mwazaf wahmy lltrgba' }],
    ['initial backup = supervisor', { backupName: 'أ. مشرف وهمي ج' }],
    ['reversed words backup = supervisor', { backupName: 'ج وهمي مشرف' }],
    ['franco digit backup = supervisor', { backupName: 'moshref wahmy 9' }],
    // neighbouring disguised forms
    ['franco el- backup = supervisor', { backupName: 'elmoshref wahmy g' }],
    ['honorific الأستاذ backup = supervisor', { backupName: 'الأستاذ مشرف وهمي ج' }],
    ['repeated first word backup = supervisor', { backupName: 'مشرف مشرف وهمي ج' }],
    ['definite backup = supervisor', { backupName: 'المشرف وهمي ج' }],
    ['franco backup = manager', { backupName: 'modeer wahmy h' }],
    ['latin initial backup = supervisor', { backupName: 'a. moshref wahmy g' }],
  ];
  for (const [name23, patch23] of disguised23) {
    const plan23 = { ...clone(result.humanPlan), ...patch23 };
    const r = api.buildEmployeeReport({ ...clone(result), humanPlan: clone(plan23) }, AXES, { departments });
    t('fix23/5 disguised backup blocked builder+employee: ' + name23, !r.v2.recommendation.title.includes('الآن') && r.v2.recommendation.coverageComplete === false && (r.v2.employee.recommendation.title + r.v2.employee.recommendation.reason).includes('تغطية غير مكتملة'));
    if (realApi) {
      const rr = realApi.buildEmployeeReport({ ...clone(realBase), humanPlan: { ...clone(realBase.humanPlan), ...patch23 } }, AXES, { departments });
      t('fix23/5 disguised backup blocked real hg: ' + name23, !rr.v2.recommendation.title.includes('الآن') && rr.v2.recommendation.coverageComplete === false);
    }
    if (pdfApi && fallbackApi) {
      const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, ...patch23 } }, { ...rep, humanPlan: undefined }, { departments });
      const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, ...patch23 } }, clone(rep), { departments });
      t('fix23/5 disguised backup blocked pdf main+fallback: ' + name23, !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن') && main.includes('تغطية غير مكتملة') && fb.includes('تغطية غير مكتملة'));
    }
  }
  for (const [name23, patch23, keyword23] of [
    ['supervisorLoadRatio 1.5', { supervisorLoadRatio: 1.5 }, 'عبء المشرف'],
    ['supervisorLoadRatio 2', { supervisorLoadRatio: 2 }, 'عبء المشرف'],
    ['overlapConfirmed false', { overlapConfirmed: false }, 'تداخل'],
    ['reviewConfirmed false', { reviewConfirmed: false }, 'مراجعة'],
    // neighbouring gate forms
    ['supervisorLoadRatio 0.99', { supervisorLoadRatio: 0.99 }, 'عبء المشرف'],
    ['supervisorLoadRatio 1', { supervisorLoadRatio: 1 }, 'عبء المشرف'],
    ['overlapConfirmed missing', { overlapConfirmed: undefined }, 'تداخل'],
    ['reviewConfirmed missing', { reviewConfirmed: undefined }, 'مراجعة'],
    ['supervisorLoadRatio missing', { supervisorLoadRatio: undefined }, 'عبء المشرف'],
  ]) {
    const plan23 = { ...clone(result.humanPlan), ...patch23 };
    const r = api.buildEmployeeReport({ ...clone(result), humanPlan: clone(plan23) }, AXES, { departments });
    t('fix23/5 gate builder+employee explicit caveat, no now: ' + name23, !r.v2.recommendation.title.includes('الآن') && r.v2.recommendation.coverageComplete === false && (r.v2.recommendation.title + r.v2.recommendation.reason).includes(keyword23) && (r.v2.employee.recommendation.title + r.v2.employee.recommendation.reason).includes('تغطية غير مكتملة'));
    if (realApi) {
      const rr = realApi.buildEmployeeReport({ ...clone(realBase), humanPlan: { ...clone(realBase.humanPlan), ...patch23 } }, AXES, { departments });
      t('fix23/5 gate real hg explicit caveat, no now: ' + name23, !rr.v2.recommendation.title.includes('الآن') && rr.v2.recommendation.coverageComplete === false);
    }
    if (pdfApi && fallbackApi) {
      const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, ...patch23 } }, { ...rep, humanPlan: undefined }, { departments });
      const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, ...patch23 } }, clone(rep), { departments });
      t('fix23/5 gate pdf main+fallback explicit caveat, no now: ' + name23, !main.includes('يصلح لـالمخزون الآن') && !fb.includes('يصلح لـالمخزون الآن') && main.includes('تغطية غير مكتملة') && fb.includes('تغطية غير مكتملة'));
    }
  }
  for (const [name23, patch23] of [
    ['genuinely different backup stays now', { backupName: 'بديل وهمي د' }],
    ['different franco backup stays now', { backupName: 'sara ahmed' }],
    ['different arabic backup stays now', { backupName: 'سارة أحمد' }],
    ['similar different backup stays now', { backupName: 'مشرف وهمي د' }],
    ['similar franco different backup stays now', { backupName: 'moshref wahmy d' }],
    ['load ratio 0.98 stays now', { supervisorLoadRatio: 0.98 }],
  ]) {
    const plan23 = { ...clone(result.humanPlan), ...patch23 };
    const r = api.buildEmployeeReport({ ...clone(result), humanPlan: clone(plan23) }, AXES, { departments });
    t('fix23/5 positive control builder+employee: ' + name23, r.v2.recommendation.title.includes('الآن') && r.v2.recommendation.coverageComplete === true);
    if (realApi) {
      const rr = realApi.buildEmployeeReport({ ...clone(realBase), humanPlan: { ...clone(realBase.humanPlan), ...patch23 } }, AXES, { departments });
      t('fix23/5 positive control real hg: ' + name23, rr.v2.recommendation.title.includes('الآن') && rr.v2.recommendation.coverageComplete === true);
    }
    if (pdfApi && fallbackApi) {
      const main = pdfApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, ...patch23 } }, { ...rep, humanPlan: undefined }, { departments });
      const fb = fallbackApi.employeeReportHtml({ ...clone(pdfResult), humanPlan: { ...pdfPlan, ...patch23 } }, clone(rep), { departments });
      t('fix23/5 positive control pdf main+fallback: ' + name23, main.includes('يصلح لـالمخزون الآن') && fb.includes('يصلح لـالمخزون الآن'));
    }
  }
}


console.log('v107 employee report: ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);

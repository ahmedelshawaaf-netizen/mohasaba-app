// v93 ضمانات القرار — اختبار الدمج في App.js (بيانات وهمية فقط)
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'App.js'), 'utf8');
let pass = 0, fail = 0;
const check = (name, cond) => { if (cond) { pass++; console.log('PASS', name); } else { fail++; console.log('FAIL', name); } };

check('APP_VERSION v98', /const APP_VERSION = 'v105'/.test(src));
check('hg module embedded', src.includes('// HUMAN_GUARANTEES_START') && src.includes('// HUMAN_GUARANTEES_END'));
check('no banned placement term in hg module', !src.slice(src.indexOf('HUMAN_GUARANTEES_START'), src.indexOf('HUMAN_GUARANTEES_END')).includes('تسكين'));
check('charter in candidate+employee journeys', (src.match(/<HumanCharterCard /g) || []).length >= 3);
check('manager queue card', src.includes('تحتاج مراجعة بشرية'));
check('team balance card', src.includes('تفاصيل التغطية والعبء'));
check('appeal freeze wired', src.includes('الطعن المفتوح يجمّد القرار السلبي النهائي') && src.includes('طعن مفتوح: القرار السلبي النهائي موقوف'));
check('override fields wired', src.includes('HumanOverrideFields') && src.includes('لم يُحفظ القرار — ناقص'));
check('NO-GO honesty note', src.includes('مفاتيح إجابة التوظيف ما زالت في العميل') && src.includes('عزل الشركات حياً غير مثبت'));
check('guest closed + company creation disabled unchanged', src.includes('const GUEST_STORAGE = false') && src.includes('const COMPANY_CREATION_DISABLED = true'));
check('45s question unchanged', src.includes('const STANDARD_QUESTION_SECONDS = 45'));
check('calibration 10 note', src.includes('المعايرة الحالية 10 حالات') && !src.includes('7 حالات'));

// Extract pure module + adapters with stubs
const mod = src.slice(src.indexOf('// HUMAN_GUARANTEES_START'), src.indexOf('// HUMAN_GUARANTEES_END'));
const isFinitePct = (v) => typeof v === 'number' && isFinite(v);
const englishRequiredEffective = () => false;
const api = new Function('isFinitePct', 'englishRequiredEffective', mod + '\nreturn { hgCandidatePlan, hgEmployeePlan, hgPracticalLines, hgValidateOverride, hgAppealState, hgTeamBalance, hgManagerReviewQueue, hgNearThreshold, hgPhaseInitial, hgPhaseNotifyState, hgPhaseReceiptState };')(isFinitePct, englishRequiredEffective);

const candBase = { humanCharterAck: { ack: true, purpose: 'hiring', who: 'candidate', appealRouteShown: true, confidentialChannelShown: true, respectfulNotice: true, nextStepCommunicated: true }, candidateName: 'مرشح وهمي أ', roleName: 'محاسب مالي', decision: 'accept', overall: 95, depth: 95, consistency: 96, practical: 94, fitScore: 95, measurementComplete: true, resolvedCount: 25, minResolved: 20, totalQuestions: 30, fingerprint: { code: 'X' } };
const blocked = api.hgCandidatePlan(candBase);
check('candidate accept blocked without real supervision/vacancy', blocked.status === 'no_safe_department' && !blocked.supervision);
check('blocked practical lines order dept>work>supervision>prohibited>next', (() => { const l = api.hgPracticalLines(blocked, 'candidate'); return l[1].startsWith('القسم المناسب') && l[2].startsWith('يعمل الآن') && l[3].startsWith('بإشراف') && l[4].startsWith('ممنوع') && l[5].startsWith('الخطوة الجاية'); })());

const withSup = api.hgCandidatePlan({ ...candBase, humanPlan: { departmentName: 'الحسابات المالية', vacancyConfirmed: true, supervisorName: 'مشرف وهمي ج', supervisorQualified: true, supervisorIndependent: true, requiredHours: 2, capacityHours: 4, backupName: 'بديل وهمي د', backupQualified: true, backupCapacityHours: 3, managerName: 'مدير وهمي هـ', supervisorLoadRatio: 0.6, overlapConfirmed: true, reviewConfirmed: true } });
check('candidate plan recommended with real supervision+backup', withSup.status === 'plan_recommended' && withSup.supervision.real && withSup.recommendedDepartment.nameAr === 'الحسابات المالية');
check('supervisor absence survives via qualified backup', withSup.sensitivity.supervisorAbsence.survives === true);

const fakeSup = api.hgCandidatePlan({ ...candBase, humanPlan: { departmentName: 'الحسابات المالية', vacancyConfirmed: true, supervisorName: 'مشرف اسمي', supervisorQualified: false, supervisorIndependent: false, requiredHours: 2, capacityHours: 0 } });
check('fictitious supervision blocks plan', fakeSup.status === 'no_safe_department');

const near = api.hgCandidatePlan({ ...candBase, overall: 90, depth: 10, consistency: 10, practical: 10, fitScore: 10, humanPlan: { departmentName: 'الحسابات المالية', vacancyConfirmed: true, supervisorName: 'مشرف وهمي ج', supervisorQualified: true, supervisorIndependent: true, requiredHours: 2, capacityHours: 4, backupName: 'بديل وهمي د', backupQualified: true, backupCapacityHours: 3, managerName: 'مدير وهمي هـ', supervisorLoadRatio: 0.6, overlapConfirmed: true, reviewConfirmed: true } });
check('composite: no near label (uncalibrated conversion stopped), evidence conflict -> verification_required', near.nearThreshold.near === false && near.nearThreshold.calibrated === false && near.status === 'verification_required' && api.hgPracticalLines(near, 'candidate').some((l) => l.includes('أدلة متعارضة')));

check('plan exposes no risk number / internal fields', !JSON.stringify(withSup).includes('_riskInternal') && !JSON.stringify(withSup).includes('"z"') && !api.hgPracticalLines(withSup, 'candidate').join(' ').match(/مخاطرة الخطة\s*\d/));

const axes = [{ key: 'basics', name: 'أساسيات' }, { key: 'close', name: 'قوائم وإقفال' }, { key: 'tax', name: 'ضرائب' }];
const emp = { humanCharterAck: { ack: true, purpose: 'team', who: 'employee', appealRouteShown: true, confidentialChannelShown: true, respectfulNotice: true, nextStepCommunicated: true }, firstMeasurement: true, employeeName: 'موظف وهمي ب', employeeRole: 'محاسب فروع', overall: 72, resolvedCount: 25, minResolved: 12, axes: { basics: { pct: 85, total: 6, correct: 5 }, close: { pct: 68, total: 6, correct: 4 }, tax: { pct: 40, total: 5, correct: 2 } } };
const empBlocked = api.hgEmployeePlan(emp, axes);
check('employee expansion blocked without supervision', empBlocked.status === 'no_safe_department' && api.hgPracticalLines(empBlocked, 'employee')[2].includes('لا توسيع'));
const empPlan = api.hgEmployeePlan({ ...emp, humanPlan: { departmentName: 'حسابات الفروع', supervisorName: 'مشرف وهمي ج', supervisorQualified: true, supervisorIndependent: true, requiredHours: 3, capacityHours: 5, backupName: 'بديل وهمي د', backupQualified: true, backupCapacityHours: 3, managerName: 'مدير وهمي هـ', supervisorLoadRatio: 0.6, overlapConfirmed: true, reviewConfirmed: true } }, axes);
check('employee plan with supervision prohibits weak axis solo', empPlan.supervision.real && empPlan.prohibitedTasksAr.some((x) => x.includes('ضرائب')));

const ovBase = { managerName: 'مدير وهمي هـ', decision: 'مناسب نهائياً', reasonCategory: 'دليل عمل مباشر', reasonText: 'أدى مهمة مستندات كاملة بنجاح', evidence: 'مهمة تسوية موقعة', scope: 'قسم واحد', durationDays: 30, conflictDisclosure: false, supervisionReal: true, assignsSupervisedWork: true };
check('override symmetric up ok', api.hgValidateOverride({ ...ovBase, direction: 'higher' }).ok);
check('override symmetric down ok (final negative documented + second approver)', api.hgValidateOverride({ ...ovBase, direction: 'lower', decision: 'غير مناسب نهائياً', secondApprover: 'موافق ثان وهمي', personName: 'مرشح وهمي أ' }).ok);
check('override cannot cancel missing supervision', !api.hgValidateOverride({ ...ovBase, direction: 'higher', supervisionReal: false }).ok);
check('appeal freezes final negative', !api.hgValidateOverride({ ...ovBase, direction: 'lower', decision: 'غير مناسب نهائياً', appealOpen: true, finalNegative: true, explicitAck: true }).ok);
check('near threshold override needs ack+second approver', !api.hgValidateOverride({ ...ovBase, direction: 'higher', nearThreshold: true, sensitive: true }).ok);
check('appeal needs independent reviewer', !api.hgAppealState({ reason: 'technical', reasonText: 'انقطع الاتصال عند السؤال العاشر ولم تظهر بقية الأسئلة حتى انتهى الوقت', reviewer: '' }).ok && api.hgAppealState({ reason: 'data', reasonText: 'انقطع الاتصال عند السؤال العاشر ولم تظهر بقية الأسئلة حتى انتهى الوقت', reviewer: 'مراجع وهمي', decisionMakerName: 'مدير وهمي', actor: 'مدير وهمي', assistedBy: 'مساعد وهمي' }, { personName: 'مرشح وهمي أ', kind: 'candidate', now: '2026-12-14T10:00:00.000Z', record: (() => { const base = { candidateName: 'مرشح وهمي أ', overall: 40, resolvedCount: 25, minResolved: 20, managerDecision: 'غير مناسب نهائياً', completedAt: '2026-12-10T10:00:00.000Z' }; const rec0 = { ...base, reviewPhase: api.hgPhaseInitial('candidate', base.completedAt, base) }; const n = api.hgPhaseNotifyState(rec0, { actor: 'مدير وهمي هـ' }, { kind: 'candidate', now: '2026-12-13T09:00:00.000Z' }); const r = api.hgPhaseReceiptState({ ...rec0, reviewPhase: n.reviewPhase }, { actor: 'مدير وهمي هـ', channel: 'واتساب مسجل', ackRef: 'ack-ref-001' }, { kind: 'candidate', now: '2026-12-13T10:00:00.000Z' }); return { ...rec0, reviewPhase: r.reviewPhase }; })() }).ok);

const heat = { coverage: [{ axis: axes[0], level: 'single', strongCount: 1 }, { axis: axes[1], level: 'safe', strongCount: 3 }, { axis: axes[2], level: 'none', strongCount: 0 }], gapGroups: [{ axis: axes[2], employees: ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح', 'ط', 'ي', 'ك', 'ل', 'م'] }] };
const bal = api.hgTeamBalance(heat, axes, false);
check('team balance flags single-holder + no coverage + burden cap', bal.single.length === 1 && bal.none.length === 1 && bal.overCap === true);

const queue = api.hgManagerReviewQueue([candBase, { ...candBase, overall: 90, depth: 10, consistency: 10, practical: 10, fitScore: 10, humanPlan: { departmentName: 'الحسابات المالية', vacancyConfirmed: true, supervisorName: 'مشرف وهمي ج', supervisorQualified: true, supervisorIndependent: true, requiredHours: 2, capacityHours: 4, backupName: 'بديل وهمي د', backupQualified: true, backupCapacityHours: 3, managerName: 'مدير وهمي هـ', supervisorLoadRatio: 0.6, overlapConfirmed: true, reviewConfirmed: true }, humanAppeal: { status: 'open', reason: 'data', reasonText: 'انقطع الاتصال عند السؤال العاشر ولم تظهر بقية الأسئلة حتى انتهى الوقت', reviewer: 'مراجع وهمي', decisionMakerName: 'مدير وهمي' } }], [emp], axes);
check('manager queue counts verification/supervision/appeal (no composite near)', queue.near === 0 && queue.verification >= 1 && queue.supervision >= 2 && queue.appeals === 1);

console.log(`\n${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);

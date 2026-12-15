// v109 (Ahmed phone find): consent checks instantly on first tap (pending
// consent binds to the name at start; another person's consent never
// passes), 44pt targets + whole label tappable except legal links, and
// the employee name is big on manager/employee report + PDF. Dummy only.
const fs = require('fs');
const path = require('path');
const s = fs.readFileSync(path.join(__dirname, '..', 'App.js'), 'utf8');
let pass = 0, fail = 0;
const t = (n, c) => { if (c) pass++; else { fail++; console.log('FAIL', n); } };
const seg = (a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + a.length); return i >= 0 && j > i ? s.slice(i, j) : ''; };

t('version v109', s.includes("APP_VERSION = 'v109'"));

// ---- pure consent logic, extracted from App.js ----
const stubs = [
  "const LEGAL_UPDATED = 'terms-test';",
  "const HG_CANDIDATE_NOTICE_VERSION = 'notice-test';",
  "const HG_REVIEW_WINDOW_DAYS = 7;",
].join('\n');
const api = new Function(stubs + '\n' + seg('// CONSENT_V109_START', '// CONSENT_V109_END') +
  '\nreturn { consentAckChecked, consentAckPending, consentAckBoundTo, consentAckToggle, consentAckBind, consentStartGate, employeeReportName, consentSameName, consentValidPersonName, consentStrictNormName, consentAcksAfterTabChange };')();

// 1) consent with NO name checks instantly (pending)
const pending = api.consentAckToggle(null, '');
t('consent no name exists + checked instantly', !!pending && api.consentAckChecked(pending) === true);
t('consent no name is pending with empty name', pending.pending === true && pending.name === '');
t('pending not bound to anyone yet', api.consentAckBoundTo(pending, 'موظف وهمي أ') === false);
const pending2 = api.consentAckToggle(null, undefined);
t('consent undefined name also pending+checked', api.consentAckChecked(pending2) && pending2.pending === true);

// 2) typing the name binds the pending consent at start
const gateBound = api.consentStartGate(pending, 'موظف وهمي أ');
t('pending + typed name: start gate ok', gateBound.ok === true && gateBound.missing.length === 0);
t('pending binds to typed name', gateBound.boundAck.name === 'موظف وهمي أ' && gateBound.boundAck.pending === false && !!gateBound.boundAck.boundAt);
t('bound ack keeps original consent time/version', gateBound.boundAck.at === pending.at && gateBound.boundAck.consent === 'terms+privacy' && gateBound.boundAck.termsVersion === 'terms-test');
t('consentAckBind direct', api.consentAckBind(pending, 'مرشح وهمي ب').name === 'مرشح وهمي ب');

// 3) consent tapped WITH a name binds to that name immediately
const named = api.consentAckToggle(null, 'مرشح وهمي ب');
t('consent with name bound at once', named.name === 'مرشح وهمي ب' && named.pending === false && api.consentAckBoundTo(named, 'مرشح وهمي ب'));

// 4) changing the name after consent: never another person's consent
const gateOther = api.consentStartGate(named, 'شخص وهمي آخر');
t('different name blocked', gateOther.ok === false && gateOther.boundAck === null);
t('different name message asks fresh consent', gateOther.missing.some((m) => m.includes('موافقة جديدة باسمك الحالي')) && gateOther.message.includes('لسه ناقص قبل البدء'));
const unchecked = api.consentAckToggle(named, 'شخص وهمي آخر');
t('tap again unchecks (explicit fresh consent path)', unchecked === null && api.consentAckChecked(unchecked) === false);
const fresh = api.consentAckToggle(unchecked, 'شخص وهمي آخر');
t('fresh consent binds to new name', api.consentStartGate(fresh, 'شخص وهمي آخر').ok === true);

// 5) start without name / without consent rejected with exact missing list
const gNoName = api.consentStartGate(pending, '');
t('start pending consent no name rejected, missing=الاسم only', gNoName.ok === false && gNoName.missing.length === 1 && gNoName.missing[0] === 'الاسم' && gNoName.message.includes('الاسم'));
const gNoConsent = api.consentStartGate(null, 'موظف وهمي أ');
t('start name no consent rejected, missing=consent only', gNoConsent.ok === false && gNoConsent.missing.length === 1 && gNoConsent.missing[0].includes('الموافقة على شروط الاستخدام'));
const gNeither = api.consentStartGate(null, '');
t('start neither rejected, both named', gNeither.ok === false && gNeither.missing.length === 2 && gNeither.message.includes('الاسم') && gNeither.message.includes('الموافقة'));
t('start 1-char name rejected as missing name', api.consentStartGate(pending, 'أ').ok === false);

// ---- UI wiring: instant check, 44pt, whole label, links excepted ----
t('old name-gated check gone', !s.includes('ackForThisPerson') && !s.includes('اكتب الاسم الأول عشان الموافقة تتسجل'));
const card = seg("const HumanCharterCard", 'const HumanPlanCard');
t('charter card checked = consentAckChecked (instant)', card.includes('const checked = consentAckChecked(ack)') && card.includes('accessibilityState={{ checked }}'));
t('charter card toggle via consentAckToggle', card.includes('consentAckToggle(p[who], personName)'));
t('charter card 44pt box', card.includes('width: 44, height: 44'));
t('charter whole label tappable', card.includes('<Text onPress={toggleConsent}'));
t('charter pending hint shown', card.includes('الموافقة معلّمة — اكتب الاسم وهتتربط بيه'));
t('charter other-name warning shown', card.includes('الموافقة المسجلة باسم مختلف'));
t('legal links stopPropagation (never toggle)', (s.match(/e\.stopPropagation\(\)/g) || []).length >= 3 && card.includes("link('terms', 'شروط الاستخدام')") && card.includes("link('privacy', 'سياسة الخصوصية')"));
t('both charter uses present candidate+employee', (s.match(/<HumanCharterCard/g) || []).length >= 3 && s.includes("who='employee'") && s.includes("who='candidate'"));
t('start gates use consentStartGate both', s.includes('consentStartGate(hgCharterAck.employee') && s.includes('consentStartGate(hgCharterAck.candidate'));
t('bound ack recorded employee+candidate', s.includes('name: boundEmployeeAck.name') && s.includes('name: ackForRecord.name'));
t('start buttons tappable to show missing (not hard-disabled)', !s.includes('disabled={!ackOk}') && s.includes('gate.message'));

// jobConsent / aiConsent / conflict / helpRequested / notificationAck / conflictDisclosure
t('jobConsent 44pt + whole label tappable', s.includes('setJobConsent(!jobConsent)') && seg("onPress={() => setJobConsent(!jobConsent)} accessibilityRole='checkbox' accessibilityLabel", 'قدّم السيرة').includes('width: 44, height: 44') && s.includes('<Text onPress={() => setJobConsent(!jobConsent)}'));
t('aiConsent checkbox a11y + 44pt', s.includes("accessibilityLabel='موافقة تحليل السيرة'") && s.includes('accessibilityState={{ checked: !!aiConsent }}'));
t('conflict checkbox a11y + 44pt row', s.includes("accessibilityLabel='أؤكد عدم وجود تعارض مصالح مع هذا المرشح'") && s.includes('accessibilityState={{ checked: !!draft.conflict }}'));
t('helpRequested checkbox immediate toggle', s.includes('helpRequested: draft.helpRequested !== true') && s.includes('accessibilityState={{ checked: draft.helpRequested === true }}'));
t('notificationAck checkbox immediate toggle', s.includes('notificationAck: draft.notificationAck !== true') && s.includes('accessibilityState={{ checked: draft.notificationAck === true }}'));
t('conflictDisclosure chips immediate', s.includes('conflictDisclosure: false') && s.includes('conflictDisclosure: true'));
t('chip touch target >=44 (help/notification/conflictDisclosure)', s.includes("minHeight: 44, justifyContent: 'center' }") && /chip: \{[^}]*minHeight: 44/.test(s));
t('no checkbox box smaller than 44 for consents', !/accessibilityRole='checkbox'[^>]*width: (28|30), height: (28|30)/.test(s));

// ---- employee name: manager view, employee view, PDF, fallback ----
t('employeeReportName result first', api.employeeReportName({ employeeName: 'موظف وهمي أ' }, { employeeName: 'اسم آخر' }) === 'موظف وهمي أ');
t('employeeReportName rep fallback', api.employeeReportName({}, { employeeName: 'موظف وهمي ب' }) === 'موظف وهمي ب');
t('employeeReportName unnamed fallback, never invented', api.employeeReportName({}, {}) === 'موظف بدون اسم' && api.employeeReportName(null, null) === 'موظف بدون اسم');
const mgr = seg('const EmployeeReportView', 'مكتبة مكونات محاسبك');
t('manager report big name title', mgr.includes("'تقرير كفاءة الموظف: ' + employeeReportName(result, rep)") && mgr.includes('fontSize: 26'));
const self = seg('const EmployeeSelfView', 'const EmployeeReportView');
t('employee self report big name title', self.includes("'تقرير كفاءة الموظف: ' + employeeReportName(result, rep)") && self.includes('fontSize: 26'));
t('PDF name from employeeReportName', s.includes('const empNamePdf = employeeReportName(result, rep)'));
t('PDF title carries name both branches', (s.match(/title: 'تقرير كفاءة الموظف: ' \+ empNamePdf/g) || []).length === 2);
t('PDF who carries name both branches', (s.match(/who: empNamePdf/g) || []).length === 2);
t('PDF body explicit employee line escaped both branches', (s.match(/<h2>الموظف: ' \+ escReportHtml\(empNamePdf\)/g) || []).length === 2);
t('PDF fallback title + summary carry name', s.includes("safeReportHtml(() => employeeReportHtml(result, rep, { prev, ...companyDepartmentsOption(companyProfile) }), 'تقرير كفاءة الموظف: ' + employeeReportName(result, rep))") && s.includes("\\nالموظف: ' + employeeReportName(result, rep)"));

// ---- v109-fix2 round 2 (error-prover): items 1-5 ----
// 3) strict consent identity: reorder + Franco never pass; hamza/ة/ى/spaces do
const ackA = api.consentAckToggle(null, 'أحمد محمد علي');
t('fix2 reorder blocked at gate', api.consentStartGate(ackA, 'محمد أحمد علي').ok === false && api.consentStartGate(ackA, 'محمد أحمد علي').missing.some((m) => m.includes('موافقة جديدة')));
t('fix2 consentSameName reorder false', api.consentSameName('أحمد محمد علي', 'محمد أحمد علي') === false);
t('fix2 franco blocked at gate', api.consentStartGate(api.consentAckToggle(null, 'أحمد محمد'), 'Ahmed Mohamed').ok === false);
t('fix2 consentSameName franco false', api.consentSameName('أحمد محمد', 'Ahmed Mohamed') === false && api.consentSameName('Ahmed Mohamed', 'Mohamed Ahmed') === false);
t('fix2 hamza/ة/ى/spaces still same person', api.consentStartGate(api.consentAckToggle(null, 'أحمد  فاطمة موسى'), 'احمد فاطمه موسي').ok === true);
t('fix2 hgSameName kept for other uses, absent from consent block', s.includes('const hgSameName =') && !seg('// CONSENT_V109_START', '// CONSENT_V109_END').includes('hgSameName('));
t('fix2 charter otherName strict', s.includes('consentValidPersonName(personName) && !consentSameName(ack.name, personName)'));

// 4) invalid names never start; message never empty when blocked
t('fix2 name 12 blocked + message', (() => { const g = api.consentStartGate(pending, '12'); return g.ok === false && g.missing.includes('الاسم') && g.message.length > 0; })());
t('fix2 bound ack named 12 blocked', api.consentStartGate({ name: '12', pending: false, at: 'x' }, '12').ok === false);
t('fix2 one-word name blocked + message', (() => { const g = api.consentStartGate(pending, 'أحمد'); return g.ok === false && g.missing.includes('الاسم') && g.message.includes('الاسم'); })());
t('fix2 digit word blocked', api.consentStartGate(pending, 'أحمد 12').ok === false && api.consentValidPersonName('أحمد 12') === false);
t('fix2 toggle with 12/one-word stays pending+checked', (() => { const a = api.consentAckToggle(null, '12'); const b = api.consentAckToggle(null, 'أحمد'); return a.pending === true && a.name === '' && api.consentAckChecked(a) && b.pending === true && b.name === ''; })());
t('fix2 valid name predicate', api.consentValidPersonName('أحمد محمد') === true && api.consentValidPersonName('Ahmed Mohamed') === true && api.consentValidPersonName('12') === false && api.consentValidPersonName('') === false);
t('fix2 every blocked gate has non-empty message', [[null, ''], [pending, '12'], [ackA, 'محمد أحمد علي'], [null, 'أحمد محمد']].every(([a, n]) => { const g = api.consentStartGate(a, n); return g.ok === false && g.message.length > 0 && g.missing.length > 0; }));

// 5) placeholder result name never hides real rep name
t('fix2 placeholder result + real rep', api.employeeReportName({ employeeName: 'موظف بدون اسم' }, { employeeName: 'موظف وهمي ج' }) === 'موظف وهمي ج');
t('fix2 placeholder with spaces + real rep', api.employeeReportName({ employeeName: '  موظف   بدون اسم ' }, { employeeName: 'موظف وهمي ج' }) === 'موظف وهمي ج');
t('fix2 placeholder both stays placeholder', api.employeeReportName({ employeeName: 'موظف بدون اسم' }, { employeeName: 'موظف بدون اسم' }) === 'موظف بدون اسم');

// 1) person/CV/invite/account change clears pending+bound consent (wiring)
t('fix2 clearPreviousCandidateForNewCv clears candidate ack', seg('const clearPreviousCandidateForNewCv', 'const applyDetectedCv').includes('clearCandidateCharterAck()'));
t('fix2 applyDetectedCv auto name clears unless strictly bound', seg('const applyDetectedCv', 'const handleAiCvFile').includes('consentAckBoundTo(hgCharterAck.candidate') && seg('const applyDetectedCv', 'const handleAiCvFile').includes('clearCandidateCharterAck()'));
t('fix2 startInviteHere clears employee ack', seg('const startInviteHere', 'const clearPendingInvite').includes('clearEmployeeCharterAck()'));
t('fix2 clearPendingInvite clears employee ack', seg('const clearPendingInvite', 'const readyIdentity').includes('clearEmployeeCharterAck()'));
t('fix2 startCandidateRetest clears candidate ack', seg('const startCandidateRetest', 'const answerExp').includes('clearCandidateCharterAck()'));
t('fix2 sign-out clears all acks', s.includes('resetCandidateForm(); clearAllCharterAcks();'));
t('fix2 account switch (OTP setUser) clears all acks', s.includes("setAppRole('accountant'); clearAllCharterAcks(); setUser(u)"));
t('fix2 safe-exit clears all acks x2', (s.match(/onPress: async \(\) => \{ clearAllCharterAcks\(\); clearHandover\(\);/g) || []).length === 2);
t('fix2 invite auto-name sites clear employee ack', s.includes('clearEmployeeCharterAck(); setPendingInvite(invite); setReadyEmployeeName(invite.name)') && s.includes('clearEmployeeCharterAck(); setPendingInvite(inv); setReadyEmployeeName(inv.name') && s.includes("clearEmployeeCharterAck(); setReadyEmployeeName(user ? user.name : '')"));
t('fix2 blocked-retest auto name clears candidate ack x2', (s.match(/if \(__rec\) \{ clearCandidateCharterAck\(\); setCandidateName\(__rec\.candidateName/g) || []).length === 2);
t('fix2 handover lock/clear clear all acks', seg('const lockHandover', 'const updateHandover').includes('clearAllCharterAcks()') && seg('const clearHandover', 'const [customSystem').includes('clearAllCharterAcks()'));
t('fix2 job entry/exit clears candidate ack', seg('const resetJobApplyState', 'const enterJobLink').includes('clearCandidateCharterAck()') && seg('const exitJobApply', 'const jobReceiptExit').includes('clearCandidateCharterAck()'));
t('fix2 pending binds on first valid typed name (no manual transfer)', s.includes('consentAckPending(hgCharterAck.candidate) && consentValidPersonName(cn)') && s.includes('consentAckPending(hgCharterAck.employee) && consentValidPersonName(en)'));
t('fix2 placeholder with trailing dot + real rep', api.employeeReportName({ employeeName: 'موظف بدون اسم.' }, { employeeName: 'موظف وهمي ج' }) === 'موظف وهمي ج');
t('fix2 cleared (null) ack never starts for next person', api.consentStartGate(null, 'موظف وهمي أ').ok === false);

// 2) job link: no invented consent; examStart checkbox bound to final name
const confirmSeg = seg('const confirmJobCv', 'const startJobExam');
t('fix2 confirmJobCv invents no ack', !confirmSeg.includes('setHgCharterAck') && !confirmSeg.includes('pending: false, at:'));
t('fix2 confirmJobCv rechecks jobConsent + valid name at binding', confirmSeg.includes('if (!jobConsent)') && confirmSeg.includes('consentValidPersonName(name)'));
t('fix2 confirmJobCv keeps only strictly-bound ack, else clears', confirmSeg.includes('if (!consentAckBoundTo(hgCharterAck.candidate, name)) clearCandidateCharterAck();'));
t('fix2 submitJobCv clears candidate ack (new CV person)', seg('const submitJobCv', 'const confirmJobCv').includes('clearCandidateCharterAck()'));
const examSeg = seg("jobStage === 'examStart'", "tab === 'aiCandidate'");
t('fix2 examStart shows confirmed name + consent checkbox', examSeg.includes('الاسم المؤكد للاختبار:') && examSeg.includes("<HumanCharterCard who='candidate' personName={(candidateName || aiName || '').trim()} />"));
t('fix2 examStart gate message shown when missing', examSeg.includes('consentStartGate(hgCharterAck.candidate') && examSeg.includes('gate.message'));
t('fix2 jobConfirm name edit clears consent', s.includes('if (t !== jobConfirm.name) { clearCandidateCharterAck();'));
t('fix2 job CV edit clears consent', s.includes('if (nt !== aiCv) { clearCandidateCharterAck();'));
t('fix2 startJobExam rechecks jobConsent + bound gate', seg('const startJobExam', 'const jobSupervisorExit').includes('if (!jobConsent)') && seg('const startJobExam', 'const jobSupervisorExit').includes('consentStartGate(hgCharterAck.candidate'));
t('fix2 consent bound to final name passes, edited name needs fresh', (() => { const a = api.consentAckToggle(null, 'مرشح وهمي ب'); return api.consentStartGate(a, 'مرشح وهمي ب').ok === true && api.consentStartGate(a, 'مرشح وهمي ج').ok === false; })());

// ---- v109-fix3 round 3 (error-prover): leave / jobConsent / symbolic ----
// 1) leaving pre-test screens clears pending AND bound, both tracks;
//    same-track + terms/privacy detour returning to same screen keep it
const pendC = api.consentAckToggle(null, '');
const boundC = api.consentAckToggle(null, 'مرشح وهمي ب');
const pendE = api.consentAckToggle(null, '');
const boundE = api.consentAckToggle(null, 'موظف وهمي أ');
const both = { candidate: pendC, employee: boundE };
['home', 'measure', 'people', 'edu', 'account', 'settings', 'companySetup', 'login', 'welcome', 'candidates', 'employees', 'calc', 'lessons'].forEach((dest) => {
  const n = api.consentAcksAfterTabChange(both, dest, 'expVerify');
  t('fix3 leave to ' + dest + ' clears pending+bound both', n.candidate === null && n.employee === null);
});
t('fix3 bound candidate cleared on home too', api.consentAcksAfterTabChange({ candidate: boundC, employee: pendE }, 'home', 'ready').candidate === null);
t('fix3 legal detour from expVerify keeps candidate', api.consentAcksAfterTabChange(both, 'legal', 'expVerify').candidate === pendC);
t('fix3 legal detour from aiCandidate keeps candidate', api.consentAcksAfterTabChange(both, 'legal', 'aiCandidate').candidate === pendC);
t('fix3 legal detour from jobApply keeps candidate', api.consentAcksAfterTabChange(both, 'legal', 'jobApply').candidate === pendC);
t('fix3 legal detour from ready keeps employee', api.consentAcksAfterTabChange(both, 'legal', 'ready').employee === boundE);
t('fix3 legal opened from settings keeps nothing', (() => { const n = api.consentAcksAfterTabChange(both, 'legal', 'settings'); return n.candidate === null && n.employee === null; })());
t('fix3 return legal->same candidate screen keeps', api.consentAcksAfterTabChange(both, 'expVerify', 'expVerify').candidate === pendC);
t('fix3 return legal->ready keeps employee', api.consentAcksAfterTabChange(both, 'ready', 'ready').employee === boundE);
t('fix3 escape legal->home clears (no detour laundering)', api.consentAcksAfterTabChange(both, 'home', 'expVerify').candidate === null);
t('fix3 same-track aiCandidate->expVerify keeps candidate', api.consentAcksAfterTabChange(both, 'expVerify', 'welcome').candidate === pendC);
t('fix3 same-track expVerify->aiCandidate keeps candidate', api.consentAcksAfterTabChange(both, 'aiCandidate', 'welcome').candidate === pendC);
t('fix3 candidate screen clears employee track', api.consentAcksAfterTabChange(both, 'expVerify', 'welcome').employee === null);
t('fix3 ready keeps employee, clears candidate', (() => { const n = api.consentAcksAfterTabChange(both, 'ready', 'welcome'); return n.employee === boundE && n.candidate === null; })());
t('fix3 jobApply keeps candidate, clears employee', (() => { const n = api.consentAcksAfterTabChange(both, 'jobApply', 'welcome'); return n.candidate === pendC && n.employee === null; })());
t('fix3 cleared pending never binds to next manual name', api.consentStartGate(api.consentAcksAfterTabChange(both, 'home', 'expVerify').candidate, 'شخص وهمي آخر').ok === false);
t('fix3 tab-change effect wired to helper', s.includes('consentAcksAfterTabChange(p, tab, legalReturn)'));
const exitSeg = seg('const exitPreTest', 'const PreTestExitButton');
t('fix3 exitPreTest manager home branch clears all', exitSeg.includes("clearAllCharterAcks(); setBlockedRetestCard(null); setTab('home')"));
t('fix3 exitPreTest candidateCvMode branch clears all', exitSeg.includes('if (candidateCvMode) { clearAllCharterAcks(); setPreTestExited(true);'));
t('fix3 exitPreTest server-entrant branch clears all', exitSeg.includes("serverRole === 'employee') { clearAllCharterAcks(); setPreTestExited(true);"));
t('fix3 exitPreTest invite-cancel confirm clears all', exitSeg.includes('clearPendingInvite(); clearAllCharterAcks(); setPreTestExited(true);'));
t('fix3 exitPreTest handover PIN path untouched (cancel stays)', exitSeg.includes('if (handoverLock) { supervisorExit(); return; }'));
t('fix3 leave rule documented in code', s.includes('v109-fix3 RULE (leave = consent dies)'));

// 2) jobConsent dies on identity/CV/file/email change + receipt exit
t('fix3 jobConsent cleared on confirm name edit', s.includes('if (t !== jobConfirm.name) { clearCandidateCharterAck(); setJobConsent(false); }'));
t('fix3 jobConsent cleared on job CV text edit', s.includes('if (nt !== aiCv) { clearCandidateCharterAck(); setJobConsent(false); }'));
t('fix3 jobConsent cleared on aiCandidate CV text edit', s.includes('if (t !== aiCv) { clearPreviousCandidateForNewCv(); setJobConsent(false); }'));
t('fix3 jobConsent cleared on new CV file', seg('const handleAiCvFile', 'const pickAiCvFile').includes('clearPreviousCandidateForNewCv(); setJobConsent(false);') && seg('const handleAiCvFile', 'const pickAiCvFile').includes('choosing any new file kills jobConsent at once'));
t('fix3 jobConsent cleared on email edit', s.includes('if (t !== jobEmail) setJobConsent(false);'));
t('fix3 jobConsent+ack cleared on jobReceiptExit', seg('const jobReceiptExit', 'const jobSafeExit').includes('setJobConsent(false); clearCandidateCharterAck();'));
t('fix3 confirm blocked message guides back to checkbox', confirmSeg.includes('من خطوة السيرة (زر «رجوع للسيرة» تحت)'));

// 3) symbolic names rejected, real short names pass
['aa bb', 'aaa bbb', 'aa Mohamed', 'Mohamed bb', 'اا اا', 'مم مم', 'ab cd', 'abc def', 'xyz abc', 'اب تث', 'cba fed', 'asdf qwer', 'aabb ccdd', 'aa-bb cc'].forEach((n) => {
  t('fix3 symbolic name rejected: ' + n, api.consentValidPersonName(n) === false && api.consentStartGate(pendC, n).ok === false);
});
['Li Wei', 'Al Bo', 'Ed Jo', 'Bo Li', 'Jo Mo', 'Cy Ty', 'طه حسن', 'علي نور', 'نور علي', 'أحمد محمد', 'Mohamed Mohamed', 'ليلى حسن', 'Ab Mohamed'].forEach((n) => {
  t('fix3 real short name passes: ' + n, api.consentValidPersonName(n) === true);
});
t('fix3 toggle with aa bb stays pending+checked, never bound', (() => { const a = api.consentAckToggle(null, 'aa bb'); return a.pending === true && a.name === '' && api.consentAckChecked(a); })());

console.log('v109 consent+name: ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);

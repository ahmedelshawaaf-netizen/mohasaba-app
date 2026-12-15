const fs = require('fs');
const s = fs.readFileSync(__dirname + '/../App.js', 'utf8');
let pass = 0, fail = 0;
const t = (n, c) => { if (c) pass++; else { fail++; console.log('FAIL', n); } };

// Pure logic: CV gate/extractor + job-link module (same slices the app runs)
const cvSlice = 'const AR_CHAR=/[\\u0621-\\u064A]/;\n' + s.slice(s.indexOf('const AR_COMMON'), s.indexOf('// JOB_LINK_START'));
const mod = s.slice(s.indexOf('// JOB_LINK_START'), s.indexOf('// JOB_LINK_END'));
const api = new Function(cvSlice + "\n" + mod + "\nconst g=(n)=>{try{return eval(n)}catch(e){return undefined}}; return {stripNonFactClauses:g(\"stripNonFactClauses\"),classifyCvDomain:g(\"classifyCvDomain\"),extractCandidateFromCv:g(\"extractCandidateFromCv\"),JOB_VALID_ROLE_KEYS:g(\"JOB_VALID_ROLE_KEYS\")||[],jobLinkIssue:g(\"jobLinkIssue\"),jobLinkCancel:g(\"jobLinkCancel\"),jobLinkCounters:g(\"jobLinkCounters\"),jobResolveEntrant:g(\"jobResolveEntrant\")||(()=>({stage:\"otp\",entrant:{}})),jobOtpSimulate:g(\"jobOtpSimulate\"),jobOtpVerify:g(\"jobOtpVerify\"),jobCvExtract:g(\"jobCvExtract\"),jobSimpleDecisionApply:g(\"jobSimpleDecisionApply\"),jobWaitlistState:g(\"jobWaitlistState\")||(()=>({state:\"none\"})),jobReviewRecord:g(\"jobReviewRecord\")||(()=>({}))};")();
let seed = 0.54321; const rand = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };

// --- Defect 1: candidate exit never reaches owner home / PIN setup ---
t('1 version v106', s.includes("APP_VERSION = 'v106'"));
t('1 exitJobApply goes to neutral exited stage, keeps entrant', /const exitJobApply = \(\) => \{[^}]*setJobStage\('exited'\)/.test(s) && !/const exitJobApply = \(\) => \{[^}]*setTab\(user \? 'home'/.test(s));
t('1 job-link session taint blocks PIN setup', s.includes('jobLinkSessionRef') && /canSetupPinInline = \(\) =>[^;]*!jobLinkSessionRef\.current/.test(s));
t('1 neutral exited screen exists, supervisor PIN only', s.includes("jobStage === 'exited'") && s.includes('خرجت من خطوات التقديم'));
t('1 receipt back for job entrant is neutral, safe-exit needs supervisor', s.includes('jobReceiptExit') && s.includes('jobSafeExit'));
t('1 exitPreTest job entrant before developer home', s.indexOf('if (jobEntrant || jobLinkSessionRef.current) { exitJobApply()') > s.indexOf('const exitPreTest') && s.indexOf('if (jobEntrant || jobLinkSessionRef.current) { exitJobApply()') < s.indexOf('user.developer) { clearPendingInvite()'));

// --- Defect 2: cancelled/invented hash links ---
const issued = api.jobLinkIssue([], 'محاسب مخزون — الدمام', 'inventory', '2026-12-15T08:00:00.000Z', rand);
const cancelled = api.jobLinkCancel(issued.links, issued.link.code, '2026-12-15T09:00:00.000Z');
const rCancelled = api.jobResolveEntrant({ code: issued.link.code, title: 'عنوان مخترع', roleKey: 'finMgr' }, cancelled.links);
t('2 cancelled known link does not open (hashchange path)', rCancelled.stage === 'cancelled');
const rKnown = api.jobResolveEntrant({ code: issued.link.code, title: 'عنوان مخترع', roleKey: 'finMgr' }, issued.links);
t('2 known link title/role from registry, not hash', rKnown.stage === 'otp' && rKnown.entrant.title === 'محاسب مخزون — الدمام' && rKnown.entrant.roleKey === 'inventory' && !rKnown.entrant.unverified);
const rUnknownOnKnownDevice = api.jobResolveEntrant({ code: 'job-invented1', title: 'وظيفة مخترعة', roleKey: 'finMgr' }, issued.links);
t('2 invented link on device that knows links does not open', rUnknownOnKnownDevice.stage === 'cancelled');
const rUnknownFresh = api.jobResolveEntrant({ code: 'job-invented1', title: 'وظيفة مخترعة', roleKey: 'bogusRole' }, []);
t('2 unknown device: opens unverified, bogus role dropped', rUnknownFresh.stage === 'otp' && rUnknownFresh.entrant.unverified === true && rUnknownFresh.entrant.roleKey === '');
t('2 valid role keys cover senior roles', ['stockController', 'senior', 'chief', 'finMgr'].every(k => api.JOB_VALID_ROLE_KEYS.includes(k)));
t('2 hashchange rechecks registry like full load', s.includes('jobResolveEntrant(jobFromHash') && s.includes("AsyncStorage.getItem('mohasabaJobLinks')"));
t('2 honest cross-device cancellation limit in UI', s.includes('الإلغاء الرسمي عبر أجهزة المرشحين يحتاج خادم P0') && !s.includes('القديم فضل ملغي'));

// --- Defect 3: negation/aspiration never become systems/claims ---
const acctCv = 'مرشح وهمي\nمحاسب تكاليف ومراقب مخزون، خبرة 5 سنوات في السعودية.\nبكالوريوس محاسبة. مسؤول عن جرد المخزون ومطابقة الموردين والتسويات البنكية والإقفال الشهري وميزان المراجعة.\nعمل على Odoo في شركة تجزئة. لا أعرف SAP. أبحث عن تعلم QuickBooks.\nإعداد قيود يومية ودفتر أستاذ وتقارير مالية شهرية وضريبة القيمة المضافة.';
const ext3 = api.jobCvExtract(acctCv, api.extractCandidateFromCv);
t('3 negated SAP not a system/claim', ext3.status === 'accounting' && !ext3.systems.includes('SAP') && !ext3.claims.some(c => c.includes('SAP')));
t('3 aspirational QuickBooks not a system/claim', !ext3.systems.includes('QuickBooks') && !ext3.claims.some(c => c.includes('QuickBooks')));
t('3 real Odoo still extracted', ext3.systems.includes('Odoo'));
t('3 candidate can correct/delete systems in confirm', s.includes('jobConfirm.systems') && s.includes('صحّح الأنظمة أو احذفها'));

// --- Defect 4: nutrition title + accounting stuffing; mixed review queue ---
const stuffed = 'سارة وهمية\nأخصائي تغذية علاجية، خبرة 4 سنوات في عيادة.\nمحاسب تكاليف قيود يومية دفتر أستاذ ميزان مراجعة تسويات بنكية إقفال شهري ضريبة القيمة المضافة.\nمسؤولة عن أنظمة غذائية وحميات علاجية وتقييم تغذوي وسعرات حرارية لمرضى السكري وإنقاص الوزن وخطط وجبات علاجية.';
const gate4 = api.classifyCvDomain(stuffed);
t('4 nutrition title + stuffing in first lines is not accounting', gate4.status !== 'accounting');
const det4 = api.extractCandidateFromCv(stuffed);
t('4 nutrition years not attributed as accounting years', det4.yearsNum === null && det4.role === null);
const mixed = 'ليلى وهمية\nأخصائي تغذية علاجية وبكالوريوس محاسبة.\nخبرة 3 سنوات في عيادة بأنظمة غذائية وحميات علاجية لمرضى السكري.\nعملت محاسباً مالياً مسؤولاً عن قيود يومية وتسويات بنكية وميزان مراجعة وإقفال شهري وضريبة القيمة المضافة ومطابقة الموردين.';
t('4 genuinely mixed CV goes to manager review, not accounting', api.classifyCvDomain(mixed).status === 'needs_manager_review');
const rec4 = api.jobReviewRecord({ name: 'ليلى وهمية', email: 'dummy@example.com', code: issued.link.code, title: 'محاسب مخزون', reason: 'أدلة متعارضة', nowIso: '2026-12-15T10:00:00.000Z' });
t('4 review record shape (name/reason/date, pending)', rec4.status === 'بانتظار مراجعة' && rec4.name === 'ليلى وهمية' && !!rec4.reason && rec4.at.startsWith('2026-12-15'));
t('4 review queue saved + shown to manager, no exam/result', s.includes('mohasabaJobReviewQueue') && s.includes('بانتظار مراجعة السيرة'));

// --- Defect 5: unique counters ---
const link5 = { ...issued.link, entered: 9, enteredEmails: ['a@example.com', 'a@example.com', 'b@example.com'] };
const results5 = [
  { profile: { jobLink: { code: issued.link.code, email: 'a@example.com' } } },
  { profile: { jobLink: { code: issued.link.code, email: 'a@example.com' } } },
  { profile: { jobLink: { code: issued.link.code, email: 'b@example.com' } } },
  { profile: { jobLink: { code: issued.link.code, email: 'c@example.com' } }, exited: true },
];
const c5 = api.jobLinkCounters(link5, results5);
t('5 entered unique per email+link', c5.entered === 2);
t('5 finished unique per email+link', c5.finished === 2);
t('5 entered recorded by email, not raw increment', s.includes('enteredEmails') && !s.includes('entered: (Number(l.entered) || 0) + 1'));

// --- Defect 6: decision guards ---
const base = { candidateName: 'مرشح وهمي', overall: 62, simpleDecisionAudit: [] };
t('6 reason aaa refused', !api.jobSimpleDecisionApply(base, 'قائمة انتظار', 'aaa', { conflictDeclared: true }).ok);
t('6 two-word thin reason refused', !api.jobSimpleDecisionApply(base, 'قائمة انتظار', 'مناسب جداً', { conflictDeclared: true }).ok);
t('6 meaningful reason saves', api.jobSimpleDecisionApply(base, 'قائمة انتظار', 'مناسب مبدئياً والشاغر واحد فقط', { conflictDeclared: true, nowIso: '2026-12-15T08:00:00.000Z' }).ok);
const sens = { ...base, overall: 20 };
t('6 second approver = manager refused', !api.jobSimpleDecisionApply(sens, 'مقبول للمرحلة التالية', 'خبرة عملية نادرة ومثبتة', { conflictDeclared: true, secondApprover: 'مدير وهمي', managerName: 'مدير وهمي' }).ok);
t('6 second approver = candidate refused', !api.jobSimpleDecisionApply(sens, 'مقبول للمرحلة التالية', 'خبرة عملية نادرة ومثبتة', { conflictDeclared: true, secondApprover: 'مرشح وهمي', managerName: 'مدير وهمي' }).ok);
t('6 distinct second approver saves', api.jobSimpleDecisionApply(sens, 'مقبول للمرحلة التالية', 'خبرة عملية نادرة ومثبتة', { conflictDeclared: true, secondApprover: 'موافق ثانٍ وهمي', managerName: 'مدير وهمي' }).ok);
t('6 null score: no accept/reject decision', !api.jobSimpleDecisionApply({ ...base, overall: null }, 'مقبول للمرحلة التالية', 'سبب مكتوب بشكل كافٍ هنا', { conflictDeclared: true }).ok && !api.jobSimpleDecisionApply({ ...base, overall: null }, 'غير مقبول', 'سبب مكتوب بشكل كافٍ هنا', { conflictDeclared: true }).ok);
t('6 NaN score: no accept decision', !api.jobSimpleDecisionApply({ ...base, overall: NaN }, 'مقبول للمرحلة التالية', 'سبب مكتوب بشكل كافٍ هنا', { conflictDeclared: true }).ok);
t('6 null score waitlist still allowed (insufficient evidence)', api.jobSimpleDecisionApply({ ...base, overall: null }, 'قائمة انتظار', 'أدلة غير كافية ونحتاج قياساً مكتملاً', { conflictDeclared: true }).ok);
const wait = api.jobSimpleDecisionApply(base, 'قائمة انتظار', 'مناسب مبدئياً والشاغر واحد فقط', { conflictDeclared: true, nowIso: '2026-12-15T08:00:00.000Z' });
const wlActive = api.jobWaitlistState({ simpleDecision: 'قائمة انتظار', waitlistExpiresAt: wait.patch.waitlistExpiresAt }, '2026-12-20T08:00:00.000Z');
const wlExpired = api.jobWaitlistState({ simpleDecision: 'قائمة انتظار', waitlistExpiresAt: wait.patch.waitlistExpiresAt }, '2027-02-01T08:00:00.000Z');
t('6 waitlist expiry computed + enforced', wlActive.state === 'active' && wlExpired.state === 'expired' && wlExpired.expiresAt === wait.patch.waitlistExpiresAt);
t('6 waitlist expiry shown in manager card', s.includes('تنتهي قائمة الانتظار في') && s.includes('انتهت قائمة الانتظار'));
t('6 decision save + link cancel ask PIN', /saveJobSimpleDecision[\s\S]{0,400}requireManagerPin/.test(s) && /cancelJobLink[\s\S]{0,300}requireManagerPin/.test(s));
t('6 conflict declaration reset after save', s.includes('conflict: false, secondApprover:'));

// --- Defect 7: OTP simulation naming, email saved, resend attempts ---
t('7 simulation named in title and button', s.includes('كود تجريبي داخلي') && s.includes('اعرض الكود التجريبي الداخلي') && !s.includes("'ابعت كود التحقق'"));
t('7 candidate email saved in result + shown to manager', s.includes('candidateEmail') && s.includes('بريد المرشح (داخلي وهمي)'));
const otp1 = api.jobOtpSimulate('dummy@example.com', 1000000, rand);
const wrong = api.jobOtpVerify(otp1, otp1.code === '000000' ? '111111' : '000000', 1001000);
const otp2 = api.jobOtpSimulate('dummy@example.com', 1002000, rand, wrong.state);
t('7 resend does not reset wrong attempts', otp2.ok && otp2.state === undefined && otp2.attempts === 1 || (otp2.ok && otp2.attempts === 1));
let otpN = otp1; let refused = false;
for (let i = 0; i < 8; i++) { const r = api.jobOtpSimulate('dummy@example.com', 1003000 + i, rand, otpN); if (!r.ok) { refused = true; break; } otpN = r; }
t('7 resends are capped', refused);

// --- Defect 8: full lists + years cap ---
t('8 job roles not truncated to 10', s.includes('EXP_ROLES.map(r =>') && !s.includes('EXP_ROLES.slice(0, 10)'));
t('8 years not truncated', !s.includes('EXP_YEARS.slice(0, 12)') && s.includes('EXP_YEARS.map(y =>'));
t('8 countries full list with search', s.includes('EXP_COUNTRIES.filter') && !s.includes("['السعودية', 'مصر'].map"));
const cv40 = 'مرشح وهمي\nمحاسب مالي خبرة 40 سنوات في السعودية.\nبكالوريوس محاسبة. مسؤول عن قيود يومية ودفتر أستاذ وميزان مراجعة وتسويات بنكية وإقفال شهري وضريبة القيمة المضافة ومطابقة الموردين.';
const det40 = api.extractCandidateFromCv(cv40);
t('8 implausible 40 years not silently accepted as fact', det40.yearsNum === null || det40.yearsNeedsConfirm === true);

// --- Defect 9: candidate wording + double issue ---
const jobApplyUi = s.slice(s.indexOf("tab === 'jobApply'"), s.indexOf("tab === 'aiCandidate'"));
t('9 no نتيجة word in candidate job screens', !jobApplyUi.includes('نتيجة'));
t('9 no manager word in candidate job screens', !jobApplyUi.includes('مدير'));
t('9 double-tap issue guarded + form cleared', s.includes('jobIssueLockRef') && s.includes("setJobLinkForm({ title: '', roleKey: jobLinkForm.roleKey })"));
t('9 withdraw alert names no hiring manager', !s.includes('إعادة التقييم باعتماد مسؤول التوظيف فقط'));

console.log('v106 job-link fixes: ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);

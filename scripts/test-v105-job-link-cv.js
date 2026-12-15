const fs = require('fs');
const s = fs.readFileSync(__dirname + '/../App.js', 'utf8');
let pass = 0, fail = 0;
const t = (n, c) => { if (c) pass++; else { fail++; console.log('FAIL', n); } };

t('version v105', s.includes("APP_VERSION = 'v106'"));
t('manager issue button', s.includes('إصدار لينك الاختبار — لينك واحد للوظيفة') && s.includes("setTab('jobLink')"));
t('job title only, no manual candidates', s.includes('مش هتسجل أسماء مرشحين يدوياً'));
t('copy + whatsapp', s.includes('نسخ اللينك') && s.includes('مشاركة واتساب') && s.includes('https://wa.me/?text='));
t('counters entered/finished', s.includes('دخل اللينك') && s.includes('أنهى الاختبار'));
t('cancel + reissue', s.includes('إلغاء اللينك') && s.includes('إعادة إصدار لينك جديد لنفس الوظيفة'));
t('honest local/P0 limit in UI', s.includes('النقل الرسمي بين الأجهزة وعزل الشركات يحتاج خادم P0'));
t('hash job link', s.includes("jobLinkFromUrlParts(window.location.hash") && s.includes("job: (link && link.code)"));
t('otp simulation labelled, no real-send claim', s.includes('محاكاة داخلية للتجربة — لم يُرسل بريد حقيقي'));
t('cv upload pdf + paste', s.includes('رفع ملف السيرة PDF') && s.includes('أو الصق نص السيرة كاملاً'));
t('one-line cv privacy', s.includes('سيرتك الحقيقية تُحلَّل على هذا الجهاز ولا تُرسل خارجياً'));
t('one checkbox terms+privacy', s.includes("accessibilityLabel='أوافق على شروط الاستخدام وسياسة الخصوصية'") && s.includes("openLegal('terms', 'jobApply')"));
t('confirm extracted, missing never invented', s.includes('أكّد بياناتك قبل الاختبار') && s.includes('غير مذكورة') && s.includes('مش هنخترع حاجة عنك'));
t('exam 45s core+specialty/claims', s.includes('نواة ثابتة + جزء من تخصصك وادعاءات سيرتك') && s.includes('45 ثانية'));
t('neutral notice 3-5 + review', s.includes('إشعار موحد خلال 3–5 أيام') && s.includes('مراجعة الإجراء'));
t('simple decision list', s.includes('مقبول للمرحلة التالية') && s.includes('غير مقبول') && s.includes('قائمة انتظار') && s.includes('سبب القرار (وصف قصير)') && s.includes('حفظ القرار'));
t('evidence pdf on tap', s.includes('شوف الدليل والتقرير PDF'));
t('guarantees behind tap', s.includes('ضمانات القرار ‹') && s.includes('تعارض مصالح') && s.includes('سجل التدقيق'));
t('entrant never manager', s.includes('!jobEntrant && !testEntrant') && s.includes('jobEntrant || candidateCvMode'));
t('job candidate skips company profile', s.includes('if (!jobEntrant && !requireCompany()) return;'));
t('result carries jobLink', s.includes('jobLink: jobEntrant ? { code: jobEntrant.code'));
t('no emoji in job screens', !/[\u{1F300}-\u{1FAFF}]/u.test(s.slice(s.indexOf("tab === 'jobLink'"), s.indexOf("tab === 'aiCandidate'"))));

// Pure logic
const mod = s.slice(s.indexOf('// JOB_LINK_START'), s.indexOf('// JOB_LINK_END'));
const api = new Function(mod + '\nreturn {JOB_SIMPLE_DECISIONS,jobLinkIssue,jobLinkCancel,jobLinkReissue,jobLinkCounters,jobLinkFromUrlParts,buildJobLink,jobOtpSimulate,jobOtpVerify,jobCvExtract,jobSimpleDecisionApply};')();
let seed = 0.12345; const rand = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
const issued = api.jobLinkIssue([], 'محاسب مخزون — الدمام', 'inventory', '2026-12-15T08:00:00.000Z', rand);
t('issue ok + code shape', issued.ok && /^job-[a-z0-9]{10}$/.test(issued.link.code) && issued.link.status === 'active');
t('issue rejects empty title', !api.jobLinkIssue([], '  ', 'fin').ok);
const url = api.buildJobLink(issued.link, 'https://example.test/app/', '105');
t('link carries #job=', url.includes('?v=105#job=' + issued.link.code));
const parsed = api.jobLinkFromUrlParts('#job=' + issued.link.code + '&jobTitle=' + encodeURIComponent('محاسب مخزون') + '&jobRole=inventory', '');
t('parse hash roundtrip', parsed && parsed.code === issued.link.code && parsed.roleKey === 'inventory');
t('parse rejects junk', api.jobLinkFromUrlParts('#job=!!', '') === null);
const entered = [{ ...issued.link, entered: 3 }];
const results = [
  { profile: { jobLink: { code: issued.link.code } } },
  { profile: { jobLink: { code: issued.link.code } }, exited: true },
  { profile: { jobLink: { code: 'job-other000' } } },
];
const counters = api.jobLinkCounters(entered[0], results);
t('counters entered/finished (exited excluded)', counters.entered === 3 && counters.finished === 1);
const cancelled = api.jobLinkCancel(entered, issued.link.code, '2026-12-15T09:00:00.000Z');
t('cancel ok', cancelled.ok && cancelled.links[0].status === 'cancelled');
t('cancel again refused', !api.jobLinkCancel(cancelled.links, issued.link.code).ok);
const reissued = api.jobLinkReissue(cancelled.links, issued.link.code, '2026-12-15T10:00:00.000Z', rand);
t('reissue new active code, old stays cancelled', reissued.ok && reissued.link.code !== issued.link.code && reissued.link.status === 'active' && reissued.links.find(l => l.code === issued.link.code).status === 'cancelled' && reissued.link.reissuedFrom === issued.link.code);

const otp = api.jobOtpSimulate('Dummy@Example.com', 1000000, rand);
t('otp simulated + 6 digits', otp.ok && otp.simulated === true && /^\d{6}$/.test(otp.code));
t('otp bad email refused', !api.jobOtpSimulate('not-an-email').ok);
t('otp wrong code counts attempt', (() => { const r = api.jobOtpVerify(otp, '000000' === otp.code ? '111111' : '000000', 1001000); return !r.ok && r.state.attempts === 1; })());
t('otp correct verifies', api.jobOtpVerify(otp, otp.code, 1002000).ok);
t('otp expired refused', !api.jobOtpVerify(otp, otp.code, otp.expiresAt + 1).ok);
t('otp arabic digits accepted', api.jobOtpVerify(otp, otp.code.replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]), 1003000).ok);

// Domain gate via stub extractor (real gate covered by existing suites + browser flow)
const acctExtract = () => ({ name: 'مرشح وهمي', yearsNum: 5, yearsLabel: '5 سنوات', role: 'cost', roleLabel: 'محاسب تكاليف', country: 'السعودية', erp: 'Odoo', domainGate: { status: 'accounting', message: 'ok' } });
const cvText = 'مرشح وهمي\nمحاسب تكاليف خبرة 5 سنوات في السعودية. مسؤول عن جرد المخزون ومطابقة الموردين والإقفال الشهري على Odoo.';
const ext = api.jobCvExtract(cvText, acctExtract);
t('extract accounting fields', ext.status === 'accounting' && ext.name === 'مرشح وهمي' && ext.systems.includes('Odoo'));
t('extract claims from CV clauses', ext.claims.some(c => c.includes('جرد')) && ext.claims.some(c => c.includes('Odoo')));
const nonAcct = api.jobCvExtract('أخصائي تغذية علاجية، أنظمة غذائية وحميات علاجية لمرضى السكري.', () => ({ name: '', yearsNum: null, yearsLabel: null, role: null, roleLabel: null, country: null, erp: null, domainGate: { status: 'non_accounting', message: 'stop' } }));
t('non-accounting stops, no claims, missing labelled', nonAcct.status === 'non_accounting' && nonAcct.claims.length === 0 && nonAcct.yearsLabel === 'غير مذكورة' && nonAcct.roleLabel === 'غير مذكورة');

const baseResult = { candidateName: 'مرشح وهمي', overall: 62, simpleDecisionAudit: [] };
t('decision needs reason', !api.jobSimpleDecisionApply(baseResult, 'قائمة انتظار', '', { conflictDeclared: true }).ok);
t('decision needs conflict declaration', !api.jobSimpleDecisionApply(baseResult, 'قائمة انتظار', 'ينتظر شاغراً', {}).ok);
const wait = api.jobSimpleDecisionApply(baseResult, 'قائمة انتظار', 'مناسب لكن الشاغر واحد', { conflictDeclared: true, nowIso: '2026-12-15T08:00:00.000Z' });
t('waitlist saves + 30d expiry + audit', wait.ok && wait.patch.simpleDecision === 'قائمة انتظار' && wait.patch.waitlistExpiresAt === '2027-01-14T08:00:00.000Z' && wait.patch.simpleDecisionAudit.length === 1);
const sensitive = api.jobSimpleDecisionApply({ ...baseResult, overall: 20 }, 'مقبول للمرحلة التالية', 'خبرة عملية نادرة', { conflictDeclared: true });
t('sensitive override needs second approver', !sensitive.ok && sensitive.sensitive === true);
const sensitiveOk = api.jobSimpleDecisionApply({ ...baseResult, overall: 20 }, 'مقبول للمرحلة التالية', 'خبرة عملية نادرة', { conflictDeclared: true, secondApprover: 'موافق ثانٍ وهمي' });
t('sensitive override with second approver saves', sensitiveOk.ok && sensitiveOk.patch.simpleDecisionAudit[0].secondApprover === 'موافق ثانٍ وهمي');
t('exited result gets no decision', !api.jobSimpleDecisionApply({ ...baseResult, exited: true }, 'غير مقبول', 'خرج من الاختبار', { conflictDeclared: true }).ok);
t('unknown decision refused', !api.jobSimpleDecisionApply(baseResult, 'قبول نهائي', 'سبب', { conflictDeclared: true }).ok);

console.log('v105 job-link-cv: ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);

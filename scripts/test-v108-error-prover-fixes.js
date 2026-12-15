const fs = require('fs');
const s = fs.readFileSync(__dirname + '/../App.js', 'utf8');
let pass = 0, fail = 0;
const t = (n, c) => { if (c) pass++; else { fail++; console.log('FAIL', n); } };
const cvSlice = 'const AR_CHAR=/[\\u0621-\\u064A]/;\n' + s.slice(s.indexOf('const AR_COMMON'), s.indexOf('// JOB_LINK_START'));
const mod = s.slice(s.indexOf('// JOB_LINK_START'), s.indexOf('// JOB_LINK_END'));
const api = new Function(cvSlice + '\n' + mod + "\nreturn {stripNonFactClauses,classifyCvDomain,extractCandidateFromCv,jobCvExtract};")();

t('version v108', s.includes("APP_VERSION = 'v108'"));
// privacy: queue wiped with account, sensitive, state reset, never personal export
const userKeys = s.slice(s.indexOf('const USER_DATA_KEYS'), s.indexOf('const GUEST_LEARNING_KEYS'));
t('review queue in USER_DATA_KEYS (wiped on owner change/delete)', userKeys.includes('mohasabaJobReviewQueue'));
t('job links+queue sensitive (no silent wipe)', /sensitiveKeys = \[[^\]]*'mohasabaJobLinks', 'mohasabaJobReviewQueue'\]/.test(s));
t('state reset on wipe and delete', (s.match(/setJobReviewQueue\(\[\]\); setJobLinks\(\[\]\);/g) || []).length >= 2);
const exportFn = s.slice(s.indexOf('const exportMyData'), s.indexOf('const deleteMyAccount'));
t('personal export skips job links+queue (candidate emails stay out)', exportFn.includes("'mohasabaJobLinks', 'mohasabaJobReviewQueue'"));

// CV: dialect negation / aspiration / other person / ad / future
const base = 'مرشح وهمي\nمحاسب تكاليف ومراقب مخزون، خبرة 5 سنوات في السعودية.\nبكالوريوس محاسبة. مسؤول عن جرد المخزون ومطابقة الموردين والتسويات البنكية والإقفال الشهري وميزان المراجعة.\nعمل على Odoo في شركة تجزئة.\nإعداد قيود يومية ودفتر أستاذ وتقارير مالية شهرية وضريبة القيمة المضافة.';
const poison = [
  ['عمري ما استخدمت SAP ولا اشتغلت عليه', 'SAP'],
  ['ما استخدمتش SAP في شغلي السابق', 'SAP'],
  ['SAP experience: none', 'SAP'],
  ['I am unfamiliar with SAP', 'SAP'],
  ['أتمنى تعلم Oracle قريباً', 'Oracle'],
  ['سأتعلم Oracle العام القادم وأخطط لإتقانه', 'Oracle'],
  ['ناوي أتعلم Oracle وأخد فيه كورس', 'Oracle'],
  ['eager to learn Oracle and plan to master it', 'Oracle'],
  ['Interested in Oracle and hoping to use it', 'Oracle'],
  ['خبرة زميلي في QuickBooks كبيرة ويجيد العمل عليه', 'QuickBooks'],
  ['أخي يعمل على SAP منذ سنوات ويجيده', 'SAP'],
  ['My manager uses SAP daily', 'SAP'],
];
for (const [line, sys] of poison) {
  const ext = api.jobCvExtract(base + '\n' + line, api.extractCandidateFromCv);
  t('poison no system/claim: ' + line, ext.status === 'accounting' && !ext.systems.includes(sys) && !ext.claims.some(c => c.includes(sys)));
}
t('real Odoo kept', api.jobCvExtract(base, api.extractCandidateFromCv).systems.includes('Odoo'));
for (const line of ['عمري ما عملت جرد ولا مسؤول عن المخزون', 'زميلي مسؤول عن تسويات بنكية ويجيد إعدادها', 'سأكون مسؤولاً عن جرد المخزون العام القادم']) {
  const clean = api.stripNonFactClauses(line);
  t('poison clause stripped: ' + line, clean.trim() === '');
}
// gate attribution
const gateCases = [
  'أخي محاسب مالي خبرة 10 سنوات\nمسؤول عن قيود يومية وتسويات بنكية وميزان مراجعة وإقفال شهري وضريبة القيمة المضافة ومطابقة الموردين في شركة تجزئة كبيرة بالرياض.',
  'زميلي محاسب مالي خبرة 12 سنوات\nمسؤول عن قيود يومية وتسويات بنكية وميزان مراجعة وإقفال شهري وضريبة القيمة المضافة ومطابقة الموردين في شركة تجزئة كبيرة بالرياض.',
  'سأعمل محاسبا ماليا العام القادم وستكون خبرة 4 سنوات هدفي\nسأتولى قيود يومية وتسويات بنكية وميزان مراجعة وإقفال شهري وضريبة القيمة المضافة ومطابقة الموردين.',
  'إعلان وظيفة محاسب مطلوب\nمحاسب مالي خبرة 5 سنوات، مسؤول عن قيود يومية وتسويات بنكية وميزان مراجعة وإقفال شهري وضريبة القيمة المضافة ومطابقة الموردين.',
  'فرصة عمل محاسب مالي خبرة 5 سنوات\nمسؤول عن قيود يومية وتسويات بنكية وميزان مراجعة وإقفال شهري وضريبة القيمة المضافة ومطابقة الموردين في الرياض.',
  'نبحث عن محاسب مالي خبرة 7 سنوات\nمسؤول عن قيود يومية وتسويات بنكية وميزان مراجعة وإقفال شهري وضريبة القيمة المضافة ومطابقة الموردين وفروع.',
  'We are hiring a financial accountant with 5 years experience\nResponsible for journal entries, bank reconciliation, trial balance, month-end close, VAT and supplier reconciliation.',
  'my manager has 15 years of experience as a financial accountant\nResponsible for journal entries, bank reconciliation, trial balance, month-end close, VAT and supplier reconciliation daily.',
  'I will work as a financial accountant next year\nI will handle journal entries, bank reconciliation, trial balance, month-end close, VAT and supplier reconciliation.',
  'عمري ما اشتغلت محاسب مالي ولا عندي خبرة 10 سنوات\nما عملتش قيود يومية ولا تسويات بنكية ولا ميزان مراجعة ولا قوائم مالية ولا إقفال شهري أبداً في أي شركة.',
];
for (const cv of gateCases) {
  const det = api.extractCandidateFromCv(cv);
  t('gate not accounting/no attribution: ' + cv.split('\n')[0], det.domainGate.status !== 'accounting' && det.yearsNum === null && det.role === null);
}
const nutri = 'سارة وهمية\nأخصائي تغذية علاجية، خبرة 4 سنوات في عيادة بأنظمة غذائية وحميات علاجية.\nعمري ما استخدمت SAP، وزميلي يعمل على QuickBooks في شركته.\nمسؤولة عن تقييم تغذوي وسعرات حرارية لمرضى السكري وإنقاص الوزن وخطط وجبات.';
const extN = api.jobCvExtract(nutri, api.extractCandidateFromCv);
t('non-accounting CV: no systems attributed', extN.status !== 'accounting' && extN.systems.length === 0 && extN.claims.length === 0);

// EXP_PARALLEL longest-answer bias
const expStart = s.indexOf('const EXP_PARALLEL = {');
const expSlice = s.slice(expStart, s.indexOf('\n};', expStart));
const rows = [...expSlice.matchAll(/\[('(?:[^'\\]|\\.)*'(?:\s*,\s*'(?:[^'\\]|\\.)*'){6})\]/g)]
  .map(m => [...m[1].matchAll(/'((?:[^'\\]|\\.)*)'/g)].map(x => x[1]));
let longest = 0, total = 0;
for (const r of rows) {
  if (r.length !== 7) continue;
  total++;
  const lens = r.slice(2, 6).map(x => x.length);
  if (lens[0] > Math.max(...lens.slice(1))) longest++;
}
t('EXP_PARALLEL parsed 40', total === 40);
t('EXP_PARALLEL correct longest <=30% (' + longest + '/' + total + ')', total > 0 && longest / total <= 0.30);


// round2: neighbouring forms from independent error-prover attack
const poison2 = [
  ['ما بعرف أشتغل على SAP','SAP'],['خبرتي في SAP صفر','SAP'],['أجهل SAP','SAP'],
  ['مش تخصصي SAP','SAP'],['SAP — never touched it','SAP'],['Systems I lack: SAP','SAP'],
  ['حلمي أشتغل على SAP','SAP'],['نفسي أتعلم SAP','SAP'],['هتعلم SAP السنة دي','SAP'],
  ['Aiming to learn SAP','SAP'],['I would love to use SAP','SAP'],['Enrolled in a SAP course','SAP'],
  ['زميلي يستخدم SAP يومياً','SAP'],['والدي يستخدم SAP','SAP'],['الشركة تستخدم SAP وأنا أعمل على Excel فقط','SAP'],
  ['لا أعرف الأنظمة التالية: SAP، Oracle','Oracle'],
];
for (const [line, sys] of poison2) {
  const ext = api.jobCvExtract(base + '\n' + line, api.extractCandidateFromCv);
  t('round2 poison: ' + line, !ext.systems.includes(sys) && !ext.claims.some(c => c.includes(sys)));
}
const listCv = base + '\nأنظمة لا أعرفها:\n- SAP\n- Oracle';
const extList = api.jobCvExtract(listCv, api.extractCandidateFromCv);
t('round2 negation list header poisons items', !extList.systems.includes('SAP') && !extList.systems.includes('Oracle'));
for (const line of ['جرد المخزون مش مسؤوليتي','شريكي مسؤول عن جرد المخزون','زوجتي مسؤولة عن إعداد الرواتب']) {
  t('round2 clause stripped: ' + line, api.stripNonFactClauses(line).trim() === '');
}
for (const cv of [
  'والدي محاسب مالي خبرة 20 سنة\nيستخدم SAP ومسؤول عن قيود يومية وتسويات بنكية وميزان مراجعة وإقفال شهري وضريبة القيمة المضافة ومطابقة الموردين.',
  'زوجتي محاسبة مالية خبرة 9 سنوات\nتستخدم Odoo ومسؤولة عن قيود يومية وتسويات بنكية وميزان مراجعة وإقفال شهري وضريبة القيمة المضافة ومطابقة الموردين.',
  'هبقى محاسب مالي قريباً خبرة 5 سنوات بعد ما أبدأ\nسأتولى قيود يومية وتسويات بنكية وميزان مراجعة وإقفال شهري وضريبة القيمة المضافة ومطابقة الموردين.',
  'انضم لفريقنا كمحاسب مالي خبرة 5 سنوات\nمسؤول عن قيود يومية وتسويات بنكية وميزان مراجعة وإقفال شهري وضريبة القيمة المضافة ومطابقة الموردين. الأنظمة: SAP',
  'Hiring a financial accountant, 5 years experience\nResponsible for journal entries, bank reconciliation, trial balance, month-end close, VAT, supplier reconciliation. Systems: SAP',
  'الوظيفة: محاسب مالي\nالخبرة: 5 سنوات\nالأنظمة: SAP\nالمهام: قيود يومية وتسويات بنكية وميزان مراجعة وإقفال شهري وضريبة القيمة المضافة ومطابقة الموردين في السعودية.',
]) {
  const det = api.extractCandidateFromCv(cv);
  t('round2 gate: ' + cv.split('\n')[0], det.domainGate.status !== 'accounting' && det.yearsNum === null);
}
const backupFn = s.slice(s.indexOf('const exportLocalBackupBeforeWipe'), s.indexOf('const ensureDataOwner'));
t('pre-wipe backup excludes candidate/team keys', backupFn.includes("'mohasabaJobLinks', 'mohasabaJobReviewQueue', 'mohasabaExpVerify'"));

console.log('v108 error-prover fixes: ' + pass + '/' + (pass + fail) + ' (EXP longest ' + longest + '/' + total + ')');
process.exit(fail ? 1 : 0);

// Regression tests for QA v88 rejection fixes (v91). Dummy data only.
const fs = require('fs');
const file = process.argv[2] || (__dirname + '/../App.js');
const src = fs.readFileSync(file, 'utf8');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + name + (extra !== undefined ? ' | ' + extra : '')); cond ? pass++ : fail++; };
function grabFn(name) { const i = src.indexOf('function ' + name + '('); if (i < 0) throw new Error('missing ' + name); let d = 0; const j = src.indexOf('{', i);
  for (let k = j; k < src.length; k++) { if (src[k] === '{') d++; if (src[k] === '}') { d--; if (!d) return src.slice(i, k + 1); } } throw new Error(name); }
function grabLine(prefix) { const i = src.indexOf(prefix); if (i < 0) throw new Error('missing ' + prefix); return src.slice(i, src.indexOf('\n', i)); }
const grabConst = (n) => grabLine('const ' + n).replace('const ' + n, 'global.' + n);

// --- pure helpers segment (english gate, axis evidence, normalize) ---
eval(grabConst('englishDocumentedReason')); eval(grabConst('englishRequiredEffective'));
eval(grabConst('isFinitePct')); eval(grabConst('clampPct')); eval(grabConst('pctText'));
eval(grabConst('isEvidenceCount')); eval(grabConst('hasEvidenceCounters'));
{ const i = src.indexOf('const axisEvidencePct'); const j = src.indexOf('const barWidth'); eval(src.slice(i, j).replace('const axisEvidencePct', 'global.axisEvidencePct')); }
{ const i = src.indexOf('const normalizeMeasuredResult'); const j = src.indexOf('const normalizeMeasuredList'); eval(src.slice(i, j).replace('const normalizeMeasuredResult', 'global.normalizeMeasuredResult')); }
eval(grabConst('resolvedAnswers'));
{ const i = src.indexOf('const teamResultTime'); const j = src.indexOf('function pickLatestByDate'); eval(src.slice(i, j).replace(/const (teamResultTime|measuredAxisSetKey)/g, 'global.$1')); }
eval(grabFn('pickLatestByDate'));
global.EXP_ERP_QS = { Odoo: ['نظام Odoo', 'سؤال ERP واحد؟', 'صح', 'خطأ أ', 'خطأ ب', 'خطأ ج', 'شرح'] };
eval(grabLine('const rShuf').replace('const rShuf', 'global.rShuf'));
eval(grabLine('const rOpts').replace('const rOpts', 'global.rOpts'));
eval(grabFn('expMk')); eval(grabFn('expSystemQuestion')); eval(grabFn('sanitizeAiMcqs'));
{ const e0 = src.indexOf('const CLAIM_TOPIC_DEFS'); const e1 = src.indexOf('\nasync function analyzeCvWithAi');
  eval(src.slice(e0, e1).replace(/const (CLAIM_TOPIC_DEFS|CLAIM_PROFILE_RE|CLAIM_Q_BANK|CLAIM_MAX_MEASURED|CLAIM_STATUS_LABEL|CLAIM_NEGATED_RE)/g, 'global.$1')); }
eval(grabConst('isDummyReportCandidate'));

// 1 privacy
const syncLine = grabLine('const SYNC_KEYS');
ok('1 SYNC_KEYS has no employee/calibration/team/candidate/company keys',
  !/mohasaba(Readiness|Calibration|Team|ExpVerify|Company|SmartCompany|OrDecision)/.test(syncLine), syncLine.slice(0, 80));
ok('1 export skip covers readiness/calibration/team', /'mohasabaReadiness', 'mohasabaCalibration'/.test(src) && src.includes("'mohasabaTeamResults', 'mohasabaTeamRoster'"));
ok('1 applySyncedKey guard', src.includes('if (!SYNC_KEYS.includes(key)) return;'));
ok('1 server purge of leaked keys', src.includes('leakedKeys') && src.includes("method: 'DELETE'"));
ok('1 calibration text export strips notes', !src.includes("+ (r.preNote ?") && !src.includes("+ (r.resultNote ?"));
ok('1 polish: name containing وهمي does NOT unlock', isDummyReportCandidate({ candidateName: 'أحمد وهمي الحقيقي', claims: ['حقيقي'] }) === false);
ok('1 polish: dummy provenance unlocks', isDummyReportCandidate({ candidateName: 'x', profile: { dummyCv: true } }) === true);
ok('1 polish gate throws for non-dummy', src.includes("report-polish-dummy-only-free-tier"));

// 2 claim bank
let longest = 0, total = 0, maxMargin = -99;
for (const qs of Object.values(CLAIM_Q_BANK)) for (const t of qs) { total++;
  const lens = [t[2], t[3], t[4], t[5]].map(x => x.length);
  if (lens[0] === Math.max(...lens)) longest++;
  maxMargin = Math.max(maxMargin, lens[0] - Math.max(lens[1], lens[2], lens[3])); }
ok('2 correct-longest pattern broken (<=6/20)', longest <= 6, longest + '/' + total);
ok('2 correct never longest by >8 chars', maxMargin <= 8, 'margin ' + maxMargin);
const dup = buildLocalClaimMcqs(['مهارة معلنة: تسويات بنكية', 'مهارة معلنة: مطابقة بنكية شهرية', 'نظام مذكور في السيرة: Odoo']);
const qtexts = dup.mcqs.map(m => m.q.replace(/\s+/g, ' ').trim());
ok('2 no literal duplicate questions (dup topic + system)', new Set(qtexts).size === qtexts.length && dup.mcqs.length === 4, dup.mcqs.length + ' qs');
const neg = buildLocalClaimMcqs(['لا خبرة في التسويات البنكية', 'لم يعمل على المخزون والجرد']);
ok('2 negated claims never positive', neg.mcqs.length === 0 && neg.unmeasured.length === 2 && /منفي/.test(neg.unmeasured[0].reason));
const ev02 = buildClaimEvidence(['مهارة معلنة: تسويات بنكية'],
  [{ bucket: 'ai', claim: 'مهارة معلنة: تسويات بنكية', q: 'a', correct: false }, { bucket: 'ai', claim: 'مهارة معلنة: تسويات بنكية', q: 'b', correct: false }], {});
ok('2 conflict needs sufficient evidence: 0/2 unconfirmed', ev02[0].status === 'unconfirmed' && /غير كافية لإعلان تعارض/.test(ev02[0].reason), ev02[0].status);
const ev03 = buildClaimEvidence(['مهارة معلنة: تسويات بنكية'],
  [1, 2, 3].map(i => ({ bucket: 'ai', claim: 'مهارة معلنة: تسويات بنكية', q: 'q' + i, correct: false })), {});
ok('2 conflict at 0/3 resolved', ev03[0].status === 'conflict', ev03[0].status);
const unrelated = bindClaimMcqs(['مهارة معلنة: تسويات بنكية'],
  [{ claim: 'تسويات بنكية', q: 'ما عاصمة فرنسا وأشهر معالمها السياحية؟', options: ['باريس', 'لندن', 'روما', 'مدريد'], answer: 0, why: '' }]);
ok('2 unrelated Gemini question deleted, local fills', !unrelated.mcqs.some(m => /عاصمة فرنسا/.test(m.q)) && unrelated.mcqs.length === 2, unrelated.mcqs.length);
const related = bindClaimMcqs(['مهارة معلنة: تسويات بنكية'],
  [{ claim: 'تسويات بنكية', q: 'في التسوية البنكية، شيك صادر لم يظهر في الكشف كيف يعالج؟', options: ['فرق توقيت', 'مصروف', 'إيراد', 'حذف'], answer: 0, why: '' }]);
ok('2 related Gemini kept, claim totals exactly 2', related.mcqs.filter(m => m.claim === 'مهارة معلنة: تسويات بنكية').length === 2 && related.mcqs.some(m => m.source === 'gemini'));
const tell = sanitizeAiMcqs([{ claim: 'x', q: 'سؤال تحقق طويل بما يكفي للفحص؟', options: ['إجابة صحيحة مفصلة جداً تشرح كل خطوة بالتفصيل الكامل مع التوثيق والاعتماد', 'خطأ', 'خطأ آخر', 'بديل'], answer: 0, why: '' }]);
ok('2 sanitize drops longest-answer tell', tell.length === 0);

// 3 heatmap axis evidence + coverage (source + unit)
ok('3 axisEvidencePct rejects pct100/correct0', axisEvidencePct({ pct: 100, correct: 0, total: 3 }) === null);
ok('3 axisEvidencePct rejects pct0/all correct', axisEvidencePct({ pct: 0, correct: 3, total: 3 }) === null);
ok('3 axisEvidencePct accepts theta pct 64 for 3/3', axisEvidencePct({ pct: 64, correct: 3, total: 3 }) === 64);
ok('3 axisEvidencePct caps total', axisEvidencePct({ pct: 90, correct: 900, total: 1000 }) === null);
ok('3 heatmap cells via axisEvidencePct', src.includes('cells[a.key] = (!englishRequired && a.key === \'english\') ? null : axisEvidencePct(rawAx)'));
ok('3 coverage safe requires unmeasuredCount 0 + partial ranks worse than fragile',
  src.includes("unmeasuredCount > 0 ? 'partial' : 'safe'") && src.includes('covRank'));

// 4 delta same english basis
ok('4 interview delta same documented-English basis + axis set',
  src.includes('englishRequiredEffective(h)===englishRequiredEffective(result)&&measuredAxisSetKey(h)===measuredAxisSetKey(result)'));

// 5 future date
const future = { date: '2999-01-01', overall: 90 }, real = { date: new Date(Date.now() - 864e5).toISOString(), overall: 60 };
ok('5 future date ranks oldest', teamResultTime(future) === 0);
ok('5 latest is real result, not future', pickLatestByDate([future, real], null, null) === real);

// 6 candidate timeout
ok('6 timeout gapSteps not fed to claim evidence', src.includes('gapSteps: (insufficient || unresolvedTimeout) ? null : gapSteps'));
ok('6 fit timeouts never downgrade accept', src.includes('fitScore<60&&fitTimeouts===0'));
ok('6 depth null on chain timeout (existing gate kept)', src.includes('if(x.timedOut&&!optimistic)return null'));

// 7 english gate Arabic-only documented reason
ok('7 Arabic-only documented reason passes', englishDocumentedReason('التعامل اليومي مع عملاء أجانب واجتماعات ومكالمات باللغة الإنجليزية') === true);
ok('7 Arabic placeholder example passes', englishDocumentedReason('الوصف الوظيفي المعتمد يشترط مراسلات إنجليزية مع موردين') === true);
ok('7 vague reason still fails', englishDocumentedReason('نريد إنجليزية قوية جداً للفريق كله دائماً') === false);

// 8 pct/correct consistency + counter caps in normalize
const corrupt = normalizeMeasuredResult({ overall: 100, resolvedCount: 99999, minResolved: 9,
  axes: { basics: { pct: 100, correct: 0, total: 3 }, closing: 150 },
  subCounts: { practical: { correct: 9, total: 2 } },
  aiByClaim: { x: { correct: 5, total: 2, pct: 100 } },
  docTask: { planned: 7, resolved: 7, correct: 9, earned: 500, max: 100, pct: 100 } });
ok('8 inflated resolvedCount = unmeasured overall', corrupt.overall === null && corrupt.measured === false);
ok('8 corrupt axis pct null, raw 150 null not clamped', corrupt.axes.basics.pct === null && corrupt.axes.closing === null);
ok('8 subCounts correct<=total capped', corrupt.subCounts.practical.correct <= corrupt.subCounts.practical.total);
ok('8 aiByClaim pct recomputed/null on corrupt counters', corrupt.aiByClaim.x.pct === null && corrupt.aiByClaim.x.correct === 0);
ok('8 docTask corrupt counters -> pct null, correct<=resolved', corrupt.docTask.pct === null && corrupt.docTask.correct <= corrupt.docTask.resolved);
const good = normalizeMeasuredResult({ overall: 80, resolvedCount: 20, minResolved: 12, totalQuestions: 24,
  axes: { basics: { pct: 74, correct: 3, total: 3 }, closing: { pct: 60, correct: 2, total: 3 }, tax: { pct: 55, correct: 2, total: 3 } },
  docTask: { planned: 7, resolved: 7, correct: 6, earned: 90, max: 100, pct: 55 } });
ok('8 valid result survives, doc pct recomputed from points', good.overall === 80 && good.docTask.pct === 90, good.overall + '/' + good.docTask.pct);

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);

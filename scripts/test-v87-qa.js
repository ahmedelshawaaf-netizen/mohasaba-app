#!/usr/bin/env node
/* v87 QA: v86 rejection fixes.
 * 1) KPI fallback never shows an unattributed / mixed-identity /
 *    name-only result: attributed measured or nothing (kind null).
 * 2) isMeasuredTeamResult + normalizeMeasuredResult enforce evidence
 *    counters + a real minimum, >=3 evidence-backed axes, and
 *    overall/axes inside 0-100 (normalize/display clamp, raw
 *    out-of-range unmeasured, never 150). Missing/corrupt = unmeasured.
 * 3) Latest/prev selection is by DATE, not array order.
 * 4) legacyPreV83 flag on a v83+ result (e.g. v86) never attributes.
 * Run: node scripts/test-v87-qa.js */
'use strict';
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'App.js'), 'utf8');
function slice(from, to) {
  const a = src.indexOf(from); const b = src.indexOf(to, a);
  if (a < 0 || b < 0) { console.error('FAIL markers missing: ' + from); process.exit(1); }
  return src.slice(a, b);
}
const prelude = [
  "const APP_VERSION = 'v88';",
  slice('const englishDocumentedReason', 'const normalizeMeasuredList'),
  slice('const READY_AXES = [', '];\n') + '];',
  slice('const normalizePersonName', '// ---- دعوات الفريق'),
  slice('// TEAM_HELPERS_START', '// TEAM_HELPERS_END'),
].join('\n');
const api = new Function(prelude + `
  return { normalizeMeasuredResult, pctText, clampPct, hasEvidenceCounters,
    isMeasuredTeamResult, isLegacyPreV83Result, legacyNameAttributionSafe,
    teamResultOwnerIndex, teamEmployeeStatus, teamHeatmap,
    teamEfficiencyKpi, latestByDate, pickLatestByDate, teamResultTime };
`)();
const { normalizeMeasuredResult, pctText, isMeasuredTeamResult,
  isLegacyPreV83Result, legacyNameAttributionSafe, teamResultOwnerIndex,
  teamEmployeeStatus, teamHeatmap, teamEfficiencyKpi, latestByDate } = api;

let passed = 0, failed = 0;
function check(name, cond) {
  console.log((cond ? 'PASS ' : 'FAIL ') + name);
  if (cond) passed++; else failed++;
}
const axes = (pct) => Object.fromEntries(
  ['basics', 'cost', 'tax', 'close', 'excel', 'english'].map(k => [k, { pct, correct: 3, total: 6 }]));
let seq = 0;
const result = (over) => Object.assign({
  id: 'r-' + (++seq), employeeName: 'أحمد علي', employeeId: null, inviteCode: null,
  date: '2026-12-14', completedAt: '2026-12-14T00:00:00.000Z', overall: 50,
  axes: axes(50), exited: false, scoreVersion: 4, appVersion: 'v88',
  resolvedCount: 24, minResolved: 18,
}, over);
const empA = { id: 'emp-a', name: 'أحمد علي', inviteCode: 'MH-AAAAAA' };
const empB = { id: 'emp-b', name: 'سارة حسن', inviteCode: 'MH-BBBBBB' };
const roster = [empA, empB];
const forA = (overall, over) => result(Object.assign(
  { employeeId: 'emp-a', inviteCode: 'MH-AAAAAA', employeeName: 'أحمد علي', overall, axes: axes(overall) }, over));
const forB = (overall, over) => result(Object.assign(
  { employeeId: 'emp-b', inviteCode: 'MH-BBBBBB', employeeName: 'سارة حسن', overall, axes: axes(overall) }, over));
const NOW = Date.parse('2026-12-14T12:00:00.000Z');

/* --- 1. KPI fallback: unattributed/mixed/name-only shows NOTHING --- */
const unattributed = [
  ['foreign id', result({ employeeId: 'emp-zzz', overall: 90, axes: axes(90) })],
  ['mixed id A + code B', result({ employeeId: 'emp-a', inviteCode: 'MH-BBBBBB', overall: 90, axes: axes(90) })],
  ['mixed id/code A + name B', result({ employeeId: 'emp-a', inviteCode: 'MH-AAAAAA', employeeName: 'سارة حسن', overall: 90, axes: axes(90) })],
  ['name-only v88', result({ overall: 90, axes: axes(90) })],
  ['name-only legacy flag on v86', result({ overall: 90, axes: axes(90), appVersion: 'v86', legacyPreV83: true })],
  ['name-only legacy flag on v83', result({ overall: 90, axes: axes(90), appVersion: 'v83', legacyPreV83: true })],
];
for (const [label, r] of unattributed) {
  const kpi = teamEfficiencyKpi(roster, [r], {});
  check('KPI fallback ' + label + ': kind null, no value/name/delta',
    kpi.kind === null && kpi.value === null && kpi.last === null
    && kpi.lastEmployeeName === '' && kpi.delta === null && kpi.measuredCount === 0);
  check('KPI fallback ' + label + ': heat measuredCount 0',
    teamHeatmap(roster, [r], {}).measuredCount === 0);
}
{
  // Attributed measured still shows (team kind); unattributed noise ignored.
  const kpi = teamEfficiencyKpi(roster, [unattributed[0][1], forA(80)], {});
  check('KPI attributed measured shows team 80, unattributed ignored',
    kpi.kind === 'team' && kpi.value === 80 && kpi.measuredCount === 1);
  const kpiEmpty = teamEfficiencyKpi([], [forA(80)], {});
  check('KPI empty roster: nothing (no attribution possible)',
    kpiEmpty.kind === null && kpiEmpty.value === null);
  // Genuine pre-v83 name-only + unique roster name still attributes.
  const legacy = result({ overall: 60, axes: axes(60), appVersion: 'v82' });
  const kpiLegacy = teamEfficiencyKpi(roster, [legacy], {});
  check('KPI genuine v82 legacy name-only attributes (team 60)',
    kpiLegacy.kind === 'team' && kpiLegacy.value === 60 && kpiLegacy.measuredCount === 1);
}

/* --- 4. Legacy flag rules --- */
check('legacy flag on v86: not legacy, no attribution',
  isLegacyPreV83Result(result({ appVersion: 'v86', legacyPreV83: true })) === false
  && legacyNameAttributionSafe(result({ appVersion: 'v86', legacyPreV83: true }), roster) === false
  && teamResultOwnerIndex(result({ appVersion: 'v86', legacyPreV83: true }), roster) === -1);
check('legacy flag on V86/v86.1/v87: not legacy',
  ['V86', 'v86.1', 'v87', ' v86 '].every(v => !isLegacyPreV83Result(result({ appVersion: v, legacyPreV83: true }))));
check('legacy flag + corrupt version: fail closed',
  !isLegacyPreV83Result(result({ appVersion: 'banana', legacyPreV83: true })));
check('legacy flag + no version recorded: legacy (explicit mark)',
  isLegacyPreV83Result(result({ appVersion: undefined, legacyPreV83: true })) === true);
check('appVersion v82 without flag: legacy; v83 without flag: not',
  isLegacyPreV83Result(result({ appVersion: 'v82' })) === true
  && isLegacyPreV83Result(result({ appVersion: 'v83' })) === false);

/* --- 2a. isMeasuredTeamResult: counters, minimum, range, axes --- */
check('isMeasured valid attributed-shape result', isMeasuredTeamResult(forA(80)) === true);
const unmeasuredCases = [
  ['missing counters', forA(80, { resolvedCount: undefined, minResolved: undefined })],
  ['null counters', forA(80, { resolvedCount: null, minResolved: null })],
  ['string counters', forA(80, { resolvedCount: '24', minResolved: '18' })],
  ['NaN counter', forA(80, { resolvedCount: NaN })],
  ['float counter', forA(80, { resolvedCount: 24.5 })],
  ['negative counter', forA(80, { resolvedCount: -1 })],
  ['resolved below min', forA(80, { resolvedCount: 10, minResolved: 18 })],
  ['minimum too small (8/8)', forA(80, { resolvedCount: 8, minResolved: 8 })],
  ['forged tiny minimum (24/5)', forA(80, { resolvedCount: 24, minResolved: 5 })],
  ['overall 150', forA(150)],
  ['overall -1', forA(-1)],
  ['overall NaN', forA(NaN)],
  ['overall string', forA('80')],
  ['overall null', forA(null)],
  ['axes missing', forA(80, { axes: undefined })],
  ['axes empty', forA(80, { axes: {} })],
  ['axes array', forA(80, { axes: [80, 80, 80] })],
  ['only 2 measured axes', forA(80, { axes: { basics: { pct: 80, correct: 3, total: 6 }, cost: { pct: 80, correct: 3, total: 6 }, tax: { pct: null, correct: 0, total: 1 } } })],
  ['axis total < 3 is not evidence', forA(80, { axes: { basics: { pct: 80, correct: 1, total: 2 }, cost: { pct: 80, correct: 1, total: 2 }, tax: { pct: 80, correct: 1, total: 2 } } })],
  ['axis correct > total corrupt', forA(80, { axes: { basics: { pct: 80, correct: 9, total: 6 }, cost: { pct: 80, correct: 9, total: 6 }, tax: { pct: 80, correct: 9, total: 6 } } })],
  ['axis pct 150 not evidence', forA(80, { axes: { basics: { pct: 150, correct: 3, total: 6 }, cost: { pct: 80, correct: 3, total: 6 }, tax: { pct: 80, correct: 3, total: 6 } } })],
  ['number-form axis 150 not evidence', forA(80, { axes: { basics: 150, cost: 80, tax: 80 } })],
  ['exited', forA(80, { exited: true })],
  ['measured flag false', forA(80, { measured: false })],
];
for (const [label, r] of unmeasuredCases) {
  check('isMeasured false: ' + label, isMeasuredTeamResult(r) === false);
}
check('isMeasured number-form axes (team summary) valid',
  isMeasuredTeamResult(forA(80, { axes: { basics: 80, cost: 70, tax: 60, close: 90, excel: 50, english: null } })) === true);
check('isMeasured english axis counts only with documented snapshot',
  isMeasuredTeamResult(forA(80, { axes: { basics: { pct: 80, correct: 3, total: 6 }, cost: { pct: 80, correct: 3, total: 6 }, english: { pct: 80, correct: 3, total: 6 } } })) === false
  && isMeasuredTeamResult(forA(80, { englishRequired: true, englishRequirementNote: 'متطلب عميل معتمد في وصف وظيفي رسمي', axes: { basics: { pct: 80, correct: 3, total: 6 }, cost: { pct: 80, correct: 3, total: 6 }, english: { pct: 80, correct: 3, total: 6 } } })) === true);
{
  // One corrupt 150 axis beside valid axes: cell unmeasured (v93-fix7 corrupt, never clamped).
  const r = forA(80, { axes: { basics: { pct: 150, correct: 3, total: 6 }, cost: { pct: 80, correct: 3, total: 6 }, tax: { pct: 80, correct: 3, total: 6 }, close: { pct: 80, correct: 3, total: 6 }, excel: { pct: 80, correct: 3, total: 6 }, english: { pct: null, correct: 0, total: 0 } } });
  const heat = teamHeatmap(roster, [r], {});
  check('heat cell for raw 150 axis unmeasured, never clamped to 100',
    heat.rows[0].cells.basics === null && (heat.axisAverages.basics === null || heat.axisAverages.basics <= 100));
  const kpi150 = teamEfficiencyKpi(roster, [forA(150)], {});
  check('KPI overall 150 raw: nothing shown', kpi150.kind === null && kpi150.value === null);
}

/* --- 2b. normalize: corrupt out-of-range = unmeasured, never clamped (v93-fix7) --- */
{
  const n = normalizeMeasuredResult(forA(150));
  check('normalize overall 150 corrupt -> unmeasured (never clamped to 100)', n.overall === null && n.measured === false);
  check('normalize overall -20 corrupt -> unmeasured (never clamped to 0)', normalizeMeasuredResult(forA(-20)).overall === null);
  const noCounters = normalizeMeasuredResult(forA(80, { resolvedCount: undefined, minResolved: undefined }));
  check('normalize missing counters: unmeasured', noCounters.overall === null && noCounters.measured === false);
  const corrupt = normalizeMeasuredResult(forA(80, { resolvedCount: '24', minResolved: 18 }));
  check('normalize corrupt counters: unmeasured', corrupt.overall === null && corrupt.measured === false);
  const belowMin = normalizeMeasuredResult(forA(80, { resolvedCount: 3, minResolved: 18 }));
  check('normalize resolved below minimum: unmeasured', belowMin.overall === null);
  const tinyMin = normalizeMeasuredResult(forA(80, { resolvedCount: 8, minResolved: 8 }));
  check('normalize minimum too small: unmeasured', tinyMin.overall === null);
  const ax150 = normalizeMeasuredResult(forA(80, { axes: { basics: { pct: 150, correct: 3, total: 6 }, cost: { pct: 80, correct: 3, total: 6 }, tax: { pct: 80, correct: 3, total: 6 } } }));
  check('normalize axis pct 150 corrupt -> axis unmeasured', ax150.axes.basics.pct === null);
  const axWeak = normalizeMeasuredResult(forA(80, { axes: { basics: { pct: 80, correct: 1, total: 2 }, cost: { pct: 80, correct: 3, total: 6 }, tax: { pct: 80, correct: 3, total: 6 }, close: { pct: 80, correct: 3, total: 6 } } }));
  check('normalize axis total<3: axis unmeasured, overall kept (3 axes left)',
    axWeak.axes.basics.pct === null && axWeak.overall === 80);
  const axNoTotal = normalizeMeasuredResult(forA(80, { axes: { basics: { pct: 80 }, cost: { pct: 80 }, tax: { pct: 80 } } }));
  check('normalize axes without evidence totals: overall unmeasured',
    axNoTotal.axes.basics.pct === null && axNoTotal.overall === null);
  const numAx = normalizeMeasuredResult(forA(80, { axes: { basics: 150, cost: 80, tax: 80 } }));
  check('normalize number-form axis 150 corrupt -> unmeasured', numAx.axes.basics === null);
  const allNullAxes = normalizeMeasuredResult(forA(80, { axes: axes(null) }));
  check('normalize all axes unmeasured: overall unmeasured', allNullAxes.overall === null);
  const expShape = normalizeMeasuredResult(result({ overall: 70, axes: {}, resolvedCount: 15, minResolved: 12 }));
  check('normalize no-axes shape (candidate) with counters: overall kept', expShape.overall === 70);
  check('normalize genuine 0% with full evidence stays 0',
    normalizeMeasuredResult(forA(0, { axes: Object.fromEntries(['basics','cost','tax','close','excel','english'].map(k => [k, { pct: 0, correct: 0, total: 6 }])) })).overall === 0);
  check('pctText corrupt out-of-range shows unmeasured, never clamped',
    pctText(150) === 'غير مقاس' && pctText(-5) === 'غير مقاس' && pctText(null) === 'غير مقاس' && pctText(0) === '0%' && pctText(100) === '100%');
  const eng = normalizeMeasuredResult(forA(80, { englishRequired: true, englishRequirementNote: 'متطلب عميل معتمد في وصف وظيفي رسمي', englishPct: 150 }));
  check('normalize englishPct 150 corrupt -> null (documented)', eng.englishPct === null);
  const engOff = normalizeMeasuredResult(forA(80, { englishRequired: true, englishRequirementNote: '', englishPct: 90 }));
  check('normalize englishPct undocumented: null', engOff.englishPct === null && engOff.englishRequired === false);
}

/* --- 3. Latest/prev by date, not array order --- */
{
  // Newer result FIRST in array, older later: latest must be the newer.
  const newer = forA(90, { completedAt: '2026-12-14T00:00:00.000Z', date: '2026-12-14' });
  const older = forA(60, { completedAt: '2026-11-14T00:00:00.000Z', date: '2026-11-14' });
  const st = teamEmployeeStatus(empA, [newer, older], NOW, null, roster);
  check('status last = latest by date (90), prev = older by date (60)',
    st.last === newer && st.prev === older && st.measurements === 2);
  const heat = teamHeatmap(roster, [newer, older, forB(50)], {});
  check('heat/KPI average uses latest-by-date per employee (90+50)/2=70',
    heat.overallAverage === 70 && heat.measuredCount === 2);
  const kpi = teamEfficiencyKpi(roster, [newer, forB(50, { completedAt: '2026-12-01T00:00:00.000Z', date: '2026-12-01' }), older], {});
  check('KPI value 70, delta vs prev-by-date same employee +30',
    kpi.kind === 'team' && kpi.value === 70 && kpi.delta === 30 && kpi.last === newer);
  // Date-only (no completedAt) ordering.
  const dNew = forA(85, { completedAt: null, date: '2026-12-10' });
  const dOld = forA(55, { completedAt: null, date: '2026-11-10' });
  check('latestByDate date-only field', latestByDate([dNew, dOld]) === dNew);
  // Undated/corrupt-dated ranks oldest even when last in array.
  const undated = forA(99, { completedAt: 'not-a-date', date: '' });
  check('latestByDate undated ranks oldest', latestByDate([newer, undated]) === newer);
  // Equal timestamps: later array position wins (insertion signal).
  const t1 = forA(70); const t2 = forA(75);
  check('latestByDate equal timestamps: later position wins', latestByDate([t1, t2]) === t2);
  // Latest-any (exit) by date: newer exit first in array still latest.
  const exitNew = forA(null, { exited: true, measured: false, completedAt: '2026-12-14T00:00:00.000Z', date: '2026-12-14' });
  const measOld = forA(60, { completedAt: '2026-11-14T00:00:00.000Z', date: '2026-11-14' });
  const st2 = teamEmployeeStatus(empA, [exitNew, measOld], NOW, null, roster);
  check('status latestAny exit by date: in_progress despite array order',
    st2.latestAny === exitNew && st2.key === 'in_progress' && st2.last === measOld);
}

/* --- Source guards --- */
check('source APP_VERSION v99', /const APP_VERSION = 'v106'/.test(src));
check('source KPI fallback requires attributed owner',
  src.includes('isMeasuredTeamResult(h) && teamResultOwnerIndex(h, employees) >= 0'));
check('source no measuredHist array-order fallback',
  !src.includes('measuredHist[measuredHist.length - 1]'));
check('source baseline delta attributed + latestByDate',
  src.includes('latestByDate(done, h => teamResultOwnerIndex(h, teamRoster) >= 0)'));
check('source report prev by date (both views), no prevPool',
  !src.includes('prevPool') && (src.match(/pickLatestByDate\(employeeResults/g) || []).length === 2);

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);

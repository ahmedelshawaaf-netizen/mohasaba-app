#!/usr/bin/env node
/* v85 QA: v84 rejection fixes.
 * 1) Team KPI = real average of each attributed employee's latest measured
 *    result, or a clearly labelled last individual measurement; delta only
 *    vs the same employee, never vs another.
 * 2) Mixed employeeId/inviteCode/name identity is attributed to NOBODY:
 *    never two employees, never double measuredCount. sameEmployeeResults
 *    never links different ids via a shared code.
 * 3) Insufficient-evidence result is unmeasured: not done, not measured,
 *    no follow-up, heat cells unmeasured.
 * 4) Displayed version v85; join/OTP race guards present in source.
 * Run: node scripts/test-v85-qa.js */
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
  "const APP_VERSION = 'v85';",
  slice('const englishDocumentedReason', 'const normalizeMeasuredList'), // v87: english gate + evidence helpers live before isFinitePct
  slice('const READY_AXES = [', '];\n') + '];',
  slice('const normalizePersonName', '// ---- دعوات الفريق'),
  slice('// TEAM_HELPERS_START', '// TEAM_HELPERS_END'),
].join('\n');
const api = new Function(prelude + `
  return { normalizeMeasuredResult, pctText, isMeasuredTeamResult,
    teamResultOwnerIndex, teamResultsFor, teamResultsIndex,
    teamEmployeeStatus, teamHeatmap, teamEfficiencyKpi, sameEmployeeResults };
`)();
const { isMeasuredTeamResult, teamResultOwnerIndex, teamResultsFor,
  teamResultsIndex, teamEmployeeStatus, teamHeatmap, teamEfficiencyKpi,
  sameEmployeeResults } = api;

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
  axes: axes(50), exited: false, scoreVersion: 2, appVersion: 'v85', resolvedCount: 24, minResolved: 18, // v87 evidence counters
}, over);
const empA = { id: 'emp-a', name: 'أحمد علي', inviteCode: 'MH-AAAAAA' };
const empB = { id: 'emp-b', name: 'سارة حسن', inviteCode: 'MH-BBBBBB' };
const roster = [empA, empB];
const NOW = Date.parse('2026-12-14T12:00:00.000Z');
const forA = (overall, over) => result(Object.assign(
  { employeeId: 'emp-a', inviteCode: 'MH-AAAAAA', employeeName: 'أحمد علي', overall, axes: axes(overall) }, over));
const forB = (overall, over) => result(Object.assign(
  { employeeId: 'emp-b', inviteCode: 'MH-BBBBBB', employeeName: 'سارة حسن', overall, axes: axes(overall) }, over));

/* --- 1. KPI: real average, same-employee delta only --- */
{
  const hist = [forA(80), forB(50), forA(90)];
  const kpi = teamEfficiencyKpi(roster, hist, {});
  check('KPI average of latest per employee (90+50)/2=70, measured 2/2',
    kpi.kind === 'team' && kpi.value === 70 && kpi.measuredCount === 2 && kpi.rosterCount === 2);
  check('KPI delta vs same employee A: +10', kpi.delta === 10 && kpi.lastEmployeeName === 'أحمد علي');
}
{
  const hist = [forA(80), forB(50)]; // last is B, B has no previous
  const kpi = teamEfficiencyKpi(roster, hist, {});
  check('KPI average 65 and NO delta vs other employee',
    kpi.kind === 'team' && kpi.value === 65 && kpi.delta === null);
}
{
  const hist = [forA(80), forA(70, { scoreVersion: 1 })];
  const kpi = teamEfficiencyKpi(roster, hist, {});
  check('KPI delta requires same scoreVersion', kpi.delta === null);
}
{
  // v87 (supersedes v85 fallback): no roster attribution = KPI shows
  // NOTHING. An unattributed result is never displayed, labelled or not.
  const hist = [result({ employeeId: 'x1', employeeName: 'فردي', overall: 60, axes: axes(60) }),
                result({ employeeId: 'x2', employeeName: 'آخر', overall: 40, axes: axes(40) })];
  const kpi = teamEfficiencyKpi([], hist, {});
  check('KPI fallback unattributed: kind null, no value (v87)',
    kpi.kind === null && kpi.value === null && kpi.delta === null && kpi.measuredCount === 0);
  const hist2 = [hist[0], result({ employeeId: 'x1', employeeName: 'فردي', overall: 75, axes: axes(75) })];
  const kpi2 = teamEfficiencyKpi([], hist2, {});
  check('KPI fallback unattributed same id: still nothing (v87)', kpi2.kind === null && kpi2.value === null);
}
{
  const insuff = forA(null, { axes: axes(90), resolvedCount: 3, minResolved: 12 });
  const kpi = teamEfficiencyKpi(roster, [insuff], {});
  check('KPI ignores insufficient-evidence result (kind null)',
    kpi.kind === null && kpi.value === null);
  const kpi2 = teamEfficiencyKpi(roster, [forA(80), insuff], {});
  check('KPI keeps last MEASURED average after later insufficient attempt',
    kpi2.kind === 'team' && kpi2.value === 80 && kpi2.measuredCount === 1);
}

/* --- 2. Mixed identity: attributed to nobody, never double --- */
const mixedCases = [
  ['id A + code B', result({ employeeId: 'emp-a', inviteCode: 'MH-BBBBBB', employeeName: 'أحمد علي' })],
  ['id A + code B + name B', result({ employeeId: 'emp-a', inviteCode: 'MH-BBBBBB', employeeName: 'سارة حسن' })],
  ['id/code A + name B', result({ employeeId: 'emp-a', inviteCode: 'MH-AAAAAA', employeeName: 'سارة حسن' })],
  ['code A + name B', result({ inviteCode: 'MH-AAAAAA', employeeName: 'سارة حسن' })],
  ['foreign id + code A', result({ employeeId: 'emp-zzz', inviteCode: 'MH-AAAAAA', employeeName: 'أحمد علي' })],
  ['id A + foreign code', result({ employeeId: 'emp-a', inviteCode: 'MH-ZZZZZZ', employeeName: 'أحمد علي' })],
];
for (const [label, r] of mixedCases) {
  const idx = teamResultsIndex(roster, [r]);
  const heat = teamHeatmap(roster, [r], {});
  check(label + ': owner nobody, Index empty, measuredCount 0 (not double)',
    teamResultOwnerIndex(r, roster) === -1
    && idx.every(g => g.length === 0)
    && heat.measuredCount === 0 && heat.overallAverage === null
    && teamResultsFor(empA, [r], roster).length === 0
    && teamResultsFor(empB, [r], roster).length === 0);
}
{
  const dupCode = [empA, { id: 'emp-c', name: 'ليلى عمر', inviteCode: 'MH-AAAAAA' }];
  const r = result({ inviteCode: 'MH-AAAAAA', employeeName: 'أحمد علي' });
  check('duplicated inviteCode on roster: attributed to nobody',
    teamResultOwnerIndex(r, dupCode) === -1
    && teamHeatmap(dupCode, [r], {}).measuredCount === 0);
  const dupId = [empA, { id: 'emp-a', name: 'ليلى عمر', inviteCode: 'MH-CCCCCC' }];
  const r2 = forA(50);
  check('duplicated employeeId on roster: attributed to nobody',
    teamResultOwnerIndex(r2, dupId) === -1);
}
check('agreeing id+code+name attributes to the one owner (regression)',
  teamResultOwnerIndex(forA(50), roster) === 0
  && teamHeatmap(roster, [forA(50), forB(70)], {}).measuredCount === 2);
check('sameEmployee: different ids + shared code NEVER links',
  !sameEmployeeResults(
    result({ employeeId: 'emp-a', inviteCode: 'MH-SHARED', employeeName: 'أحمد علي' }),
    result({ employeeId: 'emp-b', inviteCode: 'MH-SHARED', employeeName: 'سارة حسن' }), roster)
  && !sameEmployeeResults(
    result({ employeeId: 'emp-a', inviteCode: 'MH-SHARED' }),
    result({ employeeId: 'emp-b', inviteCode: 'MH-SHARED' }), []));
check('sameEmployee: mixed identity links to nobody',
  !sameEmployeeResults(forA(50),
    result({ employeeId: 'emp-a', inviteCode: 'MH-BBBBBB', employeeName: 'أحمد علي' }), roster));
check('sameEmployee: same owner links; name-only new does not',
  sameEmployeeResults(forA(50), forA(60), roster)
  && !sameEmployeeResults(result({}), result({}), roster)
  && !sameEmployeeResults(forA(50), forB(50), roster));

/* --- 3. Insufficient evidence: unmeasured everywhere --- */
{
  const insuff = forA(null, { axes: axes(90), resolvedCount: 3, minResolved: 12, measured: false });
  check('isMeasuredTeamResult false for insufficient', !isMeasuredTeamResult(insuff));
  const empStale = Object.assign({}, empA, { followUpDueAt: '2026-11-01T00:00:00.000Z', startedAt: '2026-12-14T00:00:00.000Z' });
  const st = teamEmployeeStatus(empStale, [insuff], NOW + 60 * 86400000, undefined, roster);
  check('insufficient alone: status unmeasured, 0 measurements, no followup (stale stored date ignored)',
    st.key === 'unmeasured' && st.measurements === 0 && !st.last && st.followUpDueAt === null);
  const heat = teamHeatmap(roster, [insuff], {});
  check('insufficient: heat cells all unmeasured, measuredCount 0, averages null, no gaps',
    heat.measuredCount === 0 && heat.overallAverage === null
    && Object.values(heat.rows[0].cells).every(v => v === null)
    && Object.values(heat.axisAverages).every(v => v === null)
    && heat.gapGroups.length === 0);
  const st2 = teamEmployeeStatus(empA, [forA(80), insuff], NOW, undefined, roster);
  check('insufficient after measured: status from measured only (done, 1 measurement, last=80)',
    st2.key === 'done' && st2.measurements === 1 && st2.last.overall === 80);
  const st3 = teamEmployeeStatus(empA, [forA(80), insuff], NOW + 31 * 86400000, undefined, roster);
  check('followup derives from measured result date, not insufficient attempt',
    st3.key === 'followup_due' && st3.followUpDueAt === '2027-01-13');
  const lowResolved = forA(90, { resolvedCount: 5, minResolved: 12 });
  check('finite overall but resolved<min is still unmeasured',
    !isMeasuredTeamResult(lowResolved)
    && teamEmployeeStatus(empA, [lowResolved], NOW, undefined, roster).key === 'unmeasured');
}

/* --- 4. Version + race guards in source --- */
check('APP_VERSION v85+ (v86 after parallel publish), invite/join links follow APP_VERSION, displayed version uses APP_VERSION',
  /const APP_VERSION = 'v(8[5-9]|9\d|10[0-9])'/.test(src)
  && src.includes("'?v=' + APP_VERSION.slice(1) + '#join='")
  && src.includes("'?v=' + APP_VERSION.slice(1) + '#'")
  && src.includes("'محاسبك • الإصدار 1.0 (' + APP_VERSION + ')'")
  && !src.includes("'?v=84"));
{
  const sendAt = src.indexOf('await sendSupabaseOtp');
  const sendGuard = src.indexOf('inviteHashBlocked()', sendAt);
  const otpStepAt = src.indexOf('setOtpStep(true)', sendAt);
  check('OTP send: lock rechecked after send, before OTP step/tab',
    sendAt >= 0 && sendGuard > sendAt && sendGuard < otpStepAt);
  const verifyAt = src.indexOf('await verifySupabaseOtp');
  const verifyGuard = src.indexOf('inviteHashBlocked()', verifyAt);
  const storeAt = src.indexOf('AsyncStorage.multiSet([[SUPABASE_SESSION_KEY', verifyAt);
  const setUserAt = src.indexOf('setUser(u)', verifyAt);
  check('OTP verify: lock rechecked after verify, before storing session/setUser',
    verifyAt >= 0 && verifyGuard > verifyAt && verifyGuard < storeAt && verifyGuard < setUserAt);
  check('OTP verify: final recheck before setUser/setTab home',
    src.lastIndexOf('inviteHashBlocked()', setUserAt) > storeAt);
  const joinAt = src.indexOf('const acceptJoinToken');
  const joinSrc = src.slice(joinAt, src.indexOf('// Accept a pending join link', joinAt));
  check('join: in-flight guard + lock recheck after RPC before setTab',
    joinSrc.includes('joinInFlightRef.current === String(token')
    && joinSrc.indexOf('joinBlockedAfterRpc()', joinSrc.indexOf("supabaseRpc('accept_invite'")) > 0
    && joinSrc.indexOf('joinBlockedAfterRpc()', joinSrc.indexOf("supabaseRpc('accept_invite'")) < joinSrc.indexOf("setTab('ready')"));
  check('join: honest server-membership wording present',
    src.includes('العضوية اتعملت على الخادم'));
  check('recordTeamResult: owner-only patch, followup only when measured',
    src.includes('const ownerIdx = teamResultOwnerIndex(result, teamRoster)')
    && src.includes('isMeasuredTeamResult(result)\n          ? { completedAt:'));
}

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);

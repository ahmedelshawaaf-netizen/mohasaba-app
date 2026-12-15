#!/usr/bin/env node
/* v84 QA simulation + regression.
 * Extracts pure helpers from App.js and simulates the v83 rejection cases:
 * 1) new/unmarked name-only results are never attributed by name in
 *    teamResultsFor/Index/heatmap/status/averages/gaps/followup;
 * 2) two identical roster names get nothing by name (even legacy-marked);
 * 3) legacy results attributed only if explicitly marked pre-v83 AND safe
 *    (unique roster name);
 * 4) exit result is unmeasured (overall null, measured false), never 0%;
 * 5) join race guard present in source: lock rechecked after RPC, before
 *    setTab/local acceptance (source assertions, no browser needed).
 * Run: node scripts/test-v84-qa.js  (exit 1 on any failure) */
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
  "const APP_VERSION = 'v86';",
  slice('const englishDocumentedReason', 'const normalizeMeasuredList'), // v87: english gate + evidence helpers live before isFinitePct
  slice('const READY_AXES = [', '];\n') + '];',
  slice('const normalizePersonName', '// ---- دعوات الفريق'),
  slice('// TEAM_HELPERS_START', '// TEAM_HELPERS_END'),
].join('\n');
const api = new Function(prelude + `
  return { normalizeMeasuredResult, pctText, isLegacyPreV83Result,
    legacyNameAttributionSafe, teamResultsFor, teamResultsIndex,
    teamEmployeeStatus, teamHeatmap, sameEmployeeResults, rosterIdentityFor };
`)();
const { normalizeMeasuredResult, pctText, teamResultsFor, teamResultsIndex,
  teamEmployeeStatus, teamHeatmap, sameEmployeeResults, rosterIdentityFor } = api;

let passed = 0, failed = 0;
function check(name, cond) {
  console.log((cond ? 'PASS ' : 'FAIL ') + name);
  if (cond) passed++; else failed++;
}
const axes = (pct) => Object.fromEntries(
  ['basics', 'cost', 'tax', 'close', 'excel', 'english'].map(k => [k, { pct, correct: 3, total: 6 }]));
const result = (over) => Object.assign({
  id: 'r-' + Math.random(), employeeName: 'أحمد علي', employeeId: null, inviteCode: null,
  date: '2026-12-14', completedAt: '2026-12-14T00:00:00.000Z', overall: 50,
  axes: axes(50), exited: false, resolvedCount: 24, minResolved: 18, // v87 evidence counters
}, over);
const empA = { id: 'emp-a', name: 'أحمد علي', inviteCode: 'MH-AAAAAA' };
const empB = { id: 'emp-b', name: 'سارة حسن', inviteCode: 'MH-BBBBBB' };
const empDup = { id: 'emp-c', name: 'أحمد علي', inviteCode: 'MH-CCCCCC' };
const roster = [empA, empB];
const rosterDup = [empA, empDup, empB];
const NOW = Date.parse('2026-12-14T12:00:00.000Z');

/* --- 1. New/unmarked name-only: no attribution anywhere --- */
for (const [label, r] of [
  ['unmarked', result({})],
  ['v85-marked', result({ appVersion: 'v85' })],
  ['v83-marked', result({ appVersion: 'v83' })],
]) {
  check(label + ' name-only: teamResultsFor empty',
    teamResultsFor(empA, [r], roster).length === 0);
  check(label + ' name-only: teamResultsFor without roster empty (fail-closed)',
    teamResultsFor(empA, [r]).length === 0);
  const idx = teamResultsIndex(roster, [r]);
  check(label + ' name-only: Index empty for everyone', idx.every(g => g.length === 0));
  const heat = teamHeatmap(roster, [r], {});
  check(label + ' name-only: heatmap measuredCount 0, averages null, no gaps',
    heat.measuredCount === 0
    && Object.values(heat.axisAverages).every(v => v === null)
    && heat.gapGroups.length === 0
    && heat.rows.every(row => Object.values(row.cells).every(v => v === null)));
  const st = teamEmployeeStatus(empA, [r], NOW, undefined, roster);
  check(label + ' name-only: status not_started, no followup, 0 measurements',
    st.key === 'not_started' && st.followUpDueAt === null && st.measurements === 0 && !st.last);
}

/* --- 2. Identical names: nothing by name, even legacy-marked --- */
const legacy = result({ legacyPreV83: true });
const legacyV82 = result({ appVersion: 'v82' });
for (const [label, r] of [['legacyPreV83', legacy], ['appVersion v82', legacyV82]]) {
  const idx = teamResultsIndex(rosterDup, [r]);
  check(label + ' + identical names: Index attributes to neither twin',
    idx[0].length === 0 && idx[1].length === 0 && idx[2].length === 0);
  check(label + ' + identical names: teamResultsFor empty for both twins',
    teamResultsFor(empA, [r], rosterDup).length === 0
    && teamResultsFor(empDup, [r], rosterDup).length === 0);
  const heat = teamHeatmap(rosterDup, [r], {});
  check(label + ' + identical names: heatmap measuredCount 0, no gaps/averages',
    heat.measuredCount === 0 && heat.gapGroups.length === 0
    && Object.values(heat.axisAverages).every(v => v === null));
}
check('managerProven + identical names: no identity granted',
  rosterIdentityFor({ employeeName: 'أحمد علي', roster: rosterDup, managerProven: true }) === null);
check('managerProven + unique name: identity granted (regression)',
  (rosterIdentityFor({ employeeName: 'سارة حسن', roster: rosterDup, managerProven: true }) || {}).id === 'emp-b');
check('name alone (not manager, no invite): no identity (regression)',
  rosterIdentityFor({ employeeName: 'سارة حسن', roster, managerProven: false }) === null);

/* --- 3. Legacy explicitly marked pre-v83 + unique name: attributed --- */
for (const [label, r] of [['legacyPreV83', legacy], ['appVersion v82', legacyV82], ['appVersion v69', result({ appVersion: 'v69' })]]) {
  check(label + ' + unique name: teamResultsFor attributes',
    teamResultsFor(empA, [r], roster).length === 1
    && teamResultsFor(empB, [r], roster).length === 0);
  const idx = teamResultsIndex(roster, [r]);
  check(label + ' + unique name: Index attributes to the one employee only',
    idx[0].length === 1 && idx[1].length === 0);
  const heat = teamHeatmap(roster, [r], {});
  check(label + ' + unique name: heatmap measured 1, average 50, gap lists the employee',
    heat.measuredCount === 1 && heat.axisAverages.basics === 50
    && heat.gapGroups.some(g => g.employees.includes('أحمد علي')));
  const st = teamEmployeeStatus(empA, [r], NOW + 31 * 86400000, undefined, roster);
  check(label + ' + unique name: status followup_due after 30 days',
    st.key === 'followup_due' && !!st.followUpDueAt && st.measurements === 1);
}
check('legacy mark but result also has foreign employeeId: not name-attributed',
  teamResultsFor(empA, [result({ legacyPreV83: true, employeeId: 'emp-zzz' })], roster).length === 0);

/* --- Regression: id/code attribution still works, incl. identical names --- */
const byId = result({ employeeId: 'emp-c' });
const byCode = result({ inviteCode: 'MH-AAAAAA', overall: 80, axes: axes(80) });
check('employeeId attributes to the right twin',
  teamResultsFor(empDup, [byId], rosterDup).length === 1
  && teamResultsFor(empA, [byId], rosterDup).length === 0);
check('inviteCode attributes (new v84 result)',
  teamResultsFor(empA, [Object.assign({}, byCode, { appVersion: 'v85' })], roster).length === 1);
{
  const heat = teamHeatmap(roster, [byCode], {});
  check('id/code heatmap regression: measured 1, average 80, no gaps',
    heat.measuredCount === 1 && heat.axisAverages.basics === 80 && heat.gapGroups.length === 0);
}
check('sameEmployeeResults: shared id links, name alone does not',
  sameEmployeeResults(result({ employeeId: 'emp-a' }), result({ employeeId: 'emp-a' }), roster)
  && !sameEmployeeResults(result({ appVersion: 'v85' }), result({ appVersion: 'v85' }), roster)
  && !sameEmployeeResults(result({ employeeId: 'emp-a' }), result({ employeeId: 'emp-c' }), rosterDup));

/* --- 4. Exit: unmeasured, never 0% --- */
const exitRaw = result({ exited: true, overall: 0, measured: true, appVersion: 'v85', employeeId: 'emp-a' });
const exitNorm = normalizeMeasuredResult(exitRaw);
check('exit normalized: overall null, measured false',
  exitNorm.overall === null && exitNorm.measured === false);
check('exit pctText is غير مقاس, not 0%', pctText(exitNorm.overall) === 'غير مقاس');
check('genuine measured 0% stays 0% (regression)',
  normalizeMeasuredResult(result({ overall: 0, employeeId: 'emp-a' })).overall === 0);
{
  const heat = teamHeatmap(roster, [exitNorm], {});
  const st = teamEmployeeStatus(empA, [exitNorm], NOW, undefined, roster);
  check('attributed exit: heatmap unmeasured, status in_progress, no followup from exit',
    heat.measuredCount === 0 && heat.gapGroups.length === 0
    && Object.values(heat.axisAverages).every(v => v === null)
    && st.key === 'in_progress' && st.measurements === 0 && !st.last);
}
check('source: exited ready/exp results created with overall:null',
  src.includes("overall:null,experienceScore:null,measured:false")
  && src.includes("overall:null,measured:false,englishRequired"));
check('source: exit report is unmeasured/no judgement, no 0% line',
  src.includes("status = result.exited ? 'exited'") && src.includes('لا حكم من محاولة غير مكتملة')
  && !src.includes("جاهزية الموظف: ' + pctText(result.overall)"));

/* --- 5. Join race: recheck after RPC before setTab/local acceptance --- */
const joinStart = src.indexOf('const acceptJoinToken');
const joinSrc = src.slice(joinStart, src.indexOf('// Accept a pending join link', joinStart));
const rpcAt = joinSrc.indexOf("supabaseRpc('accept_invite'");
const recheckAt = joinSrc.indexOf('joinBlockedAfterRpc()', rpcAt);
const loadAt = joinSrc.indexOf('loadCompanyContext()', rpcAt);
const setTabAt = joinSrc.indexOf("setTab('ready')", rpcAt);
check('join: lock rechecked after RPC and before loadCompanyContext/setTab',
  rpcAt >= 0 && recheckAt > rpcAt && recheckAt < loadAt && recheckAt < setTabAt);
check('join: recheck again after loadCompanyContext, before setTab',
  joinSrc.indexOf('joinBlockedAfterRpc()', loadAt) > loadAt
  && joinSrc.indexOf('joinBlockedAfterRpc()', loadAt) < setTabAt);
check('join: catch path rechecks lock before setTab(companyAdmin)',
  joinSrc.indexOf('if (inviteHashBlocked()) { await clearPendingJoin(); return false; }') > rpcAt
  && joinSrc.indexOf('if (inviteHashBlocked()) { await clearPendingJoin(); return false; }')
     < joinSrc.indexOf("setTab('companyAdmin')", joinSrc.indexOf('catch')));
check('join: loadCompanyContext local acceptance guarded by inviteHashBlocked',
  src.includes('if (!inviteHashBlocked()) {\n        // Role from the server membership'));
check('active test flag set synchronously at ready/exp/interview start',
  (src.match(/activeTestRef\.current = true;/g) || []).length >= 3);

/* --- Version stamps --- */
check('APP_VERSION v85+ and invite/join links follow APP_VERSION',
  /const APP_VERSION = 'v(8[5-9]|9\d|10[0-9])'/.test(src) && src.includes("'?v=' + APP_VERSION.slice(1) + '#join='") && src.includes("'?v=' + APP_VERSION.slice(1) + '#'"));
check('new ready/exp/team-summary results stamped appVersion',
  src.includes('measured: sc.measured, appVersion: APP_VERSION')
  && src.includes('appVersion: result.appVersion || APP_VERSION'));

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);

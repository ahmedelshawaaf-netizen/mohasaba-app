#!/usr/bin/env node
/* Acceptance + adversarial tests for the in-app Operations Research engine.
 * Extracts the pure JS engine from App.js between OR_ENGINE_START/END and
 * replays the 15 prototype checks (HiGHS MILP, dummy data) plus segregation,
 * fairness, +/-2 sensitivity, timeout/gap and malicious-input fail-closed.
 * Run: node scripts/test-or-engine.js   (exit 1 on any failure) */
'use strict';
const fs = require('fs');
const path = require('path');

const appSrc = fs.readFileSync(path.join(__dirname, '..', 'App.js'), 'utf8');
const start = appSrc.indexOf('// OR_ENGINE_START');
const end = appSrc.indexOf('// OR_ENGINE_END');
if (start < 0 || end < 0 || end <= start) { console.error('FAIL engine markers not found in App.js'); process.exit(1); }
const engineSrc = appSrc.slice(start, end);
const engine = new Function(engineSrc + '\nreturn { orSupervision, orValidateInput, orSolve, orAnalyze, orDummyScenario, orScenarioFromMeasured, orDecisionLines };')();
const { orSupervision, orSolve, orAnalyze, orDummyScenario, orScenarioFromMeasured, orDecisionLines } = engine;

let passed = 0; let failed = 0;
function check(name, cond) {
  console.log((cond ? 'PASS ' : 'FAIL ') + name);
  if (cond) passed++; else failed++;
}
const clone = (x) => JSON.parse(JSON.stringify(x));

/* ---- The 15 prototype checks, replayed against the JS engine ---- */
const analysis = orAnalyze(orDummyScenario(), { timeLimitMs: 5000 });
const best = analysis.best;
const alts = analysis.alternatives;

// v93-fix7 (algorithm expert 7): sensitive primaries are never independent
// from one score (2h review each), so the dummy optimum is 509.6 with 7
// supervision hours (was 525.6/3h when 75+ sensitive meant 0 hours).
check('1 optimality proven, gap 0, objective 509.6 (sensitive review hours charged)',
  best.status === 'optimal' && best.optimalProven && best.gap === 0 && best.objective === 509.6);
check('2 alternatives distinct placements, sorted 509.6 >= 486.6 >= 480',
  alts.length === 3
  && alts[0].objective >= alts[1].objective && alts[1].objective >= alts[2].objective
  && alts[1].objective === 486.6 && alts[2].objective === 480
  && new Set(alts.map((a) => a.signature)).size === 3);
{
  const counts = {};
  best.assignments.forEach((a) => { counts[a.dept] = (counts[a.dept] || 0) + 1; });
  check('3 dept headcount = actual need exactly (inventory2/suppliers/banks/taxes/customers)',
    counts['المخزون'] === 2 && counts['الموردون'] === 1 && counts['البنوك'] === 1
    && counts['الضرائب'] === 1 && counts['العملاء'] === 1 && best.assignments.length === 6);
}
{
  const withPayroll = orDummyScenario();
  withPayroll.departments.push({ id: 'payroll', name: 'الرواتب', need: 0, risk: 2, priority: 1, sensitive: false });
  withPayroll.employees.forEach((e) => { e.scores.payroll = 99; });
  const r = orSolve(withPayroll, { timeLimitMs: 5000 });
  check('4 absent department (need 0) never appears in placement or backups',
    r.status === 'optimal' && r.assignments.every((a) => a.deptId !== 'payroll')
    && r.backups.every((b) => b.deptId !== 'payroll')
    && r.departments.every((d) => d.id !== 'payroll'));
}
check('5 one primary department per employee',
  new Set(best.assignments.map((a) => a.employeeId)).size === best.assignments.length);
check('6 supervision within named capacity (7h of 10h, sensitive review included)',
  best.supervisionHours === 7 && best.supervisionHours <= best.supervisor.capacityHours
  && !!best.supervisor.name);
check('7 sensitive departments have an independent primary >=75',
  ['banks', 'taxes'].every((id) => best.assignments.some((a) => a.deptId === id && a.score >= 75)));
check('8 sensitive backup holds a primary seat in ANOTHER department (never training)',
  alts.every((r) => ['banks', 'taxes'].every((id) => r.backups.some((b) => b.deptId === id
    && r.assignments.some((a) => a.employeeId === b.employeeId && a.deptId !== id)))));
check('9 backup is never the employee own primary department',
  best.backups.every((b) => !best.assignments.some((a) => a.employeeId === b.employeeId && a.deptId === b.deptId)));
check('10 unmeasured forbidden, never zero-filled (emp-b taxes=null, emp-g banks=null)',
  orSupervision(null, 3).allowed === false
  && !best.assignments.some((a) => a.employeeId === 'emp-b' && a.deptId === 'taxes')
  && !best.assignments.some((a) => a.employeeId === 'emp-g' && a.deptId === 'banks'));
check('11 weak <45 forbidden and 45-59 in high-risk forbidden',
  orSupervision(42, 1).allowed === false && orSupervision(50, 3).allowed === false
  && orSupervision(44, 1).allowed === false && orSupervision(59, 3).allowed === false
  && orSupervision(45, 2).allowed === true && orSupervision(60, 3).allowed === true);
check('12 weak employee emp-g not forced into a primary seat (training instead)',
  best.outputs.some((x) => x.employeeId === 'emp-g' && x.type === 'training'));
{
  const absent = orDummyScenario(); absent.absentEmployeeIds = ['emp-c'];
  const r = orSolve(absent, { timeLimitMs: 5000 });
  check('13 absent bank-independent employee -> infeasible declared, no guessing',
    r.status === 'infeasible' && r.assignments.length === 0 && /لا يوجد قسم مناسب بأمان/.test(r.message));
}
{
  const squeezed = orDummyScenario(); squeezed.supervisor.capacityHours = 2;
  const r = orSolve(squeezed, { timeLimitMs: 5000 });
  check('14 supervision capacity squeeze 2h -> infeasible declared', r.status === 'infeasible');
}
{
  const boundary = orDummyScenario(); boundary.supervisor.capacityHours = 7;
  const r = orSolve(boundary, { timeLimitMs: 5000 });
  check('15 supervision exactly 7h -> feasible at the boundary',
    r.status === 'optimal' && r.supervisionHours <= 7 && r.objective === 509.6);
}

/* ---- Segregation of duties ---- */
check('16 segregation: no employee combines banks x suppliers/customers as primary+backup in any alternative',
  alts.every((r) => r.backups.every((b) => {
    const primary = r.assignments.find((a) => a.employeeId === b.employeeId);
    if (!primary) return true;
    const pair = [primary.deptId, b.deptId].sort().join('|');
    return pair !== 'banks|suppliers' && pair !== 'banks|customers';
  })));
{
  // Only possible banks backup is the suppliers primary: segregation must
  // make this infeasible rather than silently allowing the conflict.
  const input = {
    departments: [
      { id: 'banks', name: 'البنوك', need: 1, risk: 3, priority: 1.3, sensitive: true },
      { id: 'suppliers', name: 'الموردون', need: 1, risk: 2, priority: 1, sensitive: false },
    ],
    supervisor: { id: 'mgr', name: 'مدير الحسابات', capacityHours: 10, active: true, qualified: true, independent: true, loadRatio: 0.5 },
    context: { charterAck: true, appealAvailable: true, independentReviewer: true }, // v93-fix8: context required fail-closed
    segregationPairs: [['banks', 'suppliers']],
    employees: [
      { id: 'e1', name: 'أ', currentDeptId: 'banks', scores: { banks: 90, suppliers: 50 } },
      { id: 'e2', name: 'ب', currentDeptId: 'suppliers', scores: { banks: 80, suppliers: 85 } },
    ],
  };
  const r = orSolve(input, { timeLimitMs: 5000 });
  check('17 segregation hard constraint: conflict-only backup -> infeasible, not relaxed',
    r.status === 'infeasible');
  const noSeg = clone(input); noSeg.segregationPairs = [];
  check('17b same input without the pair is feasible (constraint is what binds)',
    orSolve(noSeg, { timeLimitMs: 5000 }).status === 'optimal');
}

/* ---- Fairness floor / every employee has an output ---- */
check('18 fairness: all 8 employees have a declared output with a reason',
  best.outputs.length === 8 && best.outputs.every((x) => x.label && x.reason
    && ['dept', 'training', 'unmeasured', 'absent'].includes(x.type)));
check('19 emp-h seated in inventory so his banks backup is from a real primary seat',
  best.outputs.some((x) => x.employeeId === 'emp-h' && x.type === 'dept'
    && x.deptId === 'inventory' && x.backupDept === 'البنوك')
  && best.outputs.some((x) => x.employeeId === 'emp-e' && x.type === 'training' && /مؤهل/.test(x.reason)));
{
  const withUnmeasured = orDummyScenario();
  withUnmeasured.employees.push({
    id: 'emp-i', name: 'موظف ط', currentDeptId: null,
    scores: { inventory: null, suppliers: null, banks: null, taxes: null, customers: null },
  });
  const r = orSolve(withUnmeasured, { timeLimitMs: 5000 });
  check('20 fully unmeasured employee output is "unmeasured", never placed or judged',
    r.status === 'optimal'
    && r.outputs.some((x) => x.employeeId === 'emp-i' && x.type === 'unmeasured')
    && !r.assignments.some((a) => a.employeeId === 'emp-i')
    && !r.backups.some((b) => b.employeeId === 'emp-i'));
}

/* ---- Sensitivity: +/-2, absence of each sensitive, supervision pressure ---- */
check('21 sensitivity +2 changes the placement under the sensitive-backup rule (declared unstable)',
  analysis.sensitivity.scorePlus.status === 'optimal' && analysis.sensitivity.scorePlus.changed === true);
check('22 sensitivity -2 breaks it (taxes independent 76 -> 74): distribution declared unstable',
  analysis.sensitivity.scoreMinus.status === 'infeasible' && analysis.sensitivity.stable === false
  && /غير مستقر/.test(analysis.sensitivity.stableLabel));
check('23 absence of each sensitive independent (banks emp-c, taxes emp-d) -> no safe placement',
  analysis.sensitivity.absence.length === 2
  && analysis.sensitivity.absence.every((x) => x.result.status === 'infeasible'));
check('24 supervision pressure: 5h infeasible (7h needed), 2h infeasible',
  analysis.sensitivity.supervisionPressure.length === 2
  && analysis.sensitivity.supervisionPressure[0].capacityHours === 5
  && analysis.sensitivity.supervisionPressure[0].result.status === 'infeasible'
  && analysis.sensitivity.supervisionPressure[1].capacityHours === 2
  && analysis.sensitivity.supervisionPressure[1].result.status === 'infeasible');

/* ---- Timeout / budget: best found + gap, never "optimal" ---- */
{
  const r = orSolve(orDummyScenario(), { nodeLimit: 8, timeLimitMs: 60000 });
  check('25 budget exceeded -> best found + positive gap, optimalProven=false',
    r.status === 'timeout_best_found' && r.optimalProven === false
    && r.objective === 509.6 && r.gap > 0 && /غير مثبت/.test(r.message));
}
{
  const r = orSolve(orDummyScenario(), { nodeLimit: 1, timeLimitMs: 60000 });
  check('26 budget exceeded with no solution -> no infeasibility claim either',
    r.status === 'timeout_no_solution' && r.objective === null && /لا ادعاء استحالة/.test(r.message));
}

/* ---- Malicious / invalid input: fail-closed ---- */
function invalidCase(name, mutate) {
  const input = orDummyScenario(); mutate(input);
  const r = orSolve(input, { timeLimitMs: 5000 });
  check(name, r.status === 'invalid' && r.assignments.length === 0 && r.errors.length > 0);
}
invalidCase('27 NaN score -> invalid, no placement', (i) => { i.employees[0].scores.inventory = NaN; });
invalidCase('28 negative score -> invalid', (i) => { i.employees[0].scores.inventory = -5; });
invalidCase('29 score above 100 -> invalid', (i) => { i.employees[0].scores.inventory = 101; });
invalidCase('30 string score -> invalid (no coercion)', (i) => { i.employees[0].scores.inventory = '82'; });
invalidCase('31 duplicate employee id -> invalid', (i) => { i.employees[1].id = i.employees[0].id; });
invalidCase('32 duplicate employee name -> invalid', (i) => { i.employees[1].name = i.employees[0].name; });
invalidCase('33 duplicate department id -> invalid', (i) => { i.departments[1].id = i.departments[0].id; });
invalidCase('34 fake supervisor: zero capacity -> invalid', (i) => { i.supervisor.capacityHours = 0; });
invalidCase('35 fake supervisor: unnamed -> invalid', (i) => { i.supervisor.name = '  '; });
invalidCase('36 fake supervisor: inactive -> invalid', (i) => { i.supervisor.active = false; });
invalidCase('37 self-supervision by name -> invalid', (i) => { i.supervisor.name = i.employees[0].name; });
invalidCase('38 self-supervision by id -> invalid', (i) => { i.supervisor.id = i.employees[0].id; });
invalidCase('39 fractional department need -> invalid', (i) => { i.departments[0].need = 1.5; });
invalidCase('40 negative department need -> invalid', (i) => { i.departments[0].need = -1; });
invalidCase('41 segregation pair with unknown department -> invalid', (i) => { i.segregationPairs = [['banks', 'payroll']]; });
invalidCase('42 absent unknown employee -> invalid', (i) => { i.absentEmployeeIds = ['nobody']; });
invalidCase('43 need larger than available employees -> invalid', (i) => { i.departments[0].need = 20; });

/* ---- Independent objective recomputation ---- */
{
  const input = orDummyScenario();
  const deptById = {}; input.departments.forEach((d) => { deptById[d.id] = d; });
  const empById = {}; input.employees.forEach((e) => { empById[e.id] = e; });
  let total = 0;
  best.assignments.forEach((a) => {
    const d = deptById[a.deptId]; const sup = orSupervision(a.score, d.risk, d.sensitive, false);
    total += a.score * d.priority - 4 * sup.hours
      - (empById[a.employeeId].currentDeptId !== a.deptId ? 6 : 0)
      - Math.max(0, 70 - a.score) * d.risk * 0.4;
  });
  best.backups.forEach((b) => { total += deptById[b.deptId].sensitive ? 18 : 6; });
  check('44 reported objective recomputes independently from assignments+backups',
    Math.abs(Math.round(total * 10) / 10 - best.objective) < 1e-9);
}

/* ---- Brute-force cross-check of exactness (dummy + random small cases) ---- */
function bruteForce(input) {
  const depts = input.departments.filter((d) => d.need > 0);
  const emps = input.employees;
  const absent = new Set(input.absentEmployeeIds || []);
  const supOf = (score, risk, sensitive) => {
    if (score === null || score === undefined) return null;
    if (score >= 75) return sensitive ? 2 : 0; // v93-fix7: sensitive never independent from one score
    if (score >= 60) return 1 + risk + (sensitive ? 1 : 0);
    if (score >= 45 && risk < 3 && !sensitive) return 3 + risk;
    return null;
  };
  const conflicts = new Set((input.segregationPairs || []).map((p) => p.slice().sort().join('|')));
  let bestObj = null;
  const primary = new Array(emps.length).fill(-1);
  const backup = new Array(emps.length).fill(-1);
  function evalBackups(primaryProfit) {
    function rec(e, usedMask, bonus) {
      if (e === emps.length) {
        for (let d = 0; d < depts.length; d++) {
          if (depts[d].sensitive && !(usedMask & (1 << d))) return;
        }
        const total = primaryProfit + bonus;
        if (bestObj === null || total > bestObj) bestObj = total;
        return;
      }
      backup[e] = -1; rec(e + 1, usedMask, bonus);
      if (absent.has(emps[e].id)) return;
      for (let d = 0; d < depts.length; d++) {
        if (usedMask & (1 << d)) continue;
        if (primary[e] === d) continue;
        if (depts[d].sensitive && primary[e] < 0) continue; // sensitive backup: real primary elsewhere, never training
        if (primary[e] >= 0 && conflicts.has([depts[primary[e]].id, depts[d].id].sort().join('|'))) continue;
        const s = emps[e].scores[depts[d].id];
        if (s === null || s === undefined || s < 60) continue;
        backup[e] = d;
        rec(e + 1, usedMask | (1 << d), bonus + (depts[d].sensitive ? 18 : 6));
      }
      backup[e] = -1;
    }
    rec(0, 0, 0);
  }
  function recPrimary(e, counts, indep, hours, profit) {
    if (e === emps.length) {
      for (let d = 0; d < depts.length; d++) {
        if (counts[d] !== depts[d].need) return;
        if (depts[d].sensitive && indep[d] < 1) return;
      }
      evalBackups(profit);
      return;
    }
    primary[e] = -1; recPrimary(e + 1, counts, indep, hours, profit);
    if (absent.has(emps[e].id)) return;
    for (let d = 0; d < depts.length; d++) {
      if (counts[d] >= depts[d].need) continue;
      const s = emps[e].scores[depts[d].id];
      const h = supOf(s, depts[d].risk, depts[d].sensitive);
      if (h === null || hours + h > input.supervisor.capacityHours) continue;
      const move = emps[e].currentDeptId && emps[e].currentDeptId !== depts[d].id ? 6 : 0;
      const p = s * depts[d].priority - 4 * h - move - Math.max(0, 70 - s) * depts[d].risk * 0.4;
      counts[d]++; if (s >= 75) indep[d]++; primary[e] = d;
      recPrimary(e + 1, counts, indep, hours + h, profit + p);
      counts[d]--; if (s >= 75) indep[d]--; primary[e] = -1;
    }
  }
  recPrimary(0, depts.map(() => 0), depts.map(() => 0), 0, 0);
  return bestObj;
}
check('45 brute-force enumeration agrees with branch-and-bound on the dummy scenario',
  Math.abs(bruteForce(orDummyScenario()) - best.objective) < 0.051);
{
  let seed = 20261214;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  let agree = 0; const trials = 14;
  for (let t = 0; t < trials; t++) {
    const depts = [
      { id: 'd1', name: 'قسم1', need: 1 + Math.floor(rnd() * 2), risk: 1 + Math.floor(rnd() * 3), priority: 1, sensitive: false },
      { id: 'd2', name: 'قسم2', need: 1, risk: 3, priority: 1.3, sensitive: true },
      { id: 'd3', name: 'قسم3', need: 1, risk: 2, priority: 0.9, sensitive: false },
    ];
    const employees = [];
    for (let e = 0; e < 6; e++) {
      const scores = {};
      depts.forEach((d) => { scores[d.id] = rnd() < 0.15 ? null : 38 + Math.floor(rnd() * 60); });
      employees.push({ id: 'e' + e, name: 'موظف' + e, currentDeptId: depts[Math.floor(rnd() * 3)].id, scores });
    }
    const input = {
      departments: depts, employees,
      supervisor: { id: 'mgr', name: 'مدير الحسابات', capacityHours: [3, 6, 10][Math.floor(rnd() * 3)], active: true, qualified: true, independent: true, loadRatio: 0.5 },
      context: { charterAck: true, appealAvailable: true, independentReviewer: true },
      segregationPairs: [['d2', 'd3']],
    };
    const expected = bruteForce(input);
    const got = orSolve(input, { timeLimitMs: 10000 });
    const ok = expected === null
      ? got.status === 'infeasible'
      : got.status === 'optimal' && Math.abs(got.objective - Math.round(expected * 10) / 10) < 0.051;
    if (ok) agree++;
    else console.log('  mismatch trial ' + t + ': brute=' + expected + ' solver=' + got.status + '/' + got.objective);
  }
  check('46 brute-force agreement on ' + trials + ' deterministic random small instances (' + agree + '/' + trials + ')',
    agree === trials);
}

/* ---- Measured-input mapping and decision lines ---- */
{
  const measured = orScenarioFromMeasured([
    { id: 'm1', name: 'أحمد', axes: { basics: 80, cost: 70, tax: 65, close: 75 } },
  ]);
  check('47 measured mapping is declared approximate with scenario needs/supervision',
    measured.employees[0].scores.inventory === 70 && measured.employees[0].scores.taxes === 65
    && measured.employees[0].scores.banks === 80 && /تقريبية/.test(measured.sourceLabel)
    && /لا عزل شركات مثبت/.test(measured.sourceLabel));
  check('48 dummy scenario is labelled dummy, not real company data',
    /وهمية/.test(orDummyScenario().sourceLabel));
}
{
  const lines = orDecisionLines(best);
  check('49 decision card: three lines (where / supervision / forbidden)',
    /المخزون/.test(lines.work) && /10 ساعة/.test(lines.supervision) && /فصل مهام/.test(lines.forbidden)
    && /فجوة 0/.test(lines.title));
  const stop = orDecisionLines({ status: 'infeasible', message: "لا يوجد قسم مناسب بأمان حالياً" });
  check('50 infeasible decision card is a safe stop, no placement lines',
    /لا يوجد قسم مناسب بأمان/.test(stop.title) && /لا تخفيف صامت/.test(stop.supervision));
}

/* ---- QA v81 fixes ---- */
invalidCase('51 sensitive as string "true" -> invalid (boolean only, no coercion)',
  (i) => { i.departments[2].sensitive = 'true'; });
invalidCase('52 sensitive as 1 -> invalid', (i) => { i.departments[2].sensitive = 1; });
invalidCase('53 sensitive missing -> invalid', (i) => { delete i.departments[0].sensitive; });
invalidCase('54 supervisor active as "yes" -> invalid (boolean only)',
  (i) => { i.supervisor.active = 'yes'; });
invalidCase('55 supervisor active missing -> invalid', (i) => { delete i.supervisor.active; });
invalidCase('56 self-supervision evaded by extra spaces -> invalid after name normalization',
  (i) => { i.supervisor.name = '  موظف   أ  '; });
invalidCase('57 duplicate employee name differing only by extra spaces -> invalid',
  (i) => { i.employees[1].name = 'موظف  أ'; });
{
  // Only possible sensitive backup is unseated/training: must be infeasible.
  const input = {
    departments: [
      { id: 'banks', name: 'البنوك', need: 1, risk: 3, priority: 1.3, sensitive: true },
      { id: 'inventory', name: 'المخزون', need: 1, risk: 2, priority: 1, sensitive: false },
    ],
    supervisor: { id: 'mgr', name: 'مدير الحسابات', capacityHours: 10, active: true, qualified: true, independent: true, loadRatio: 0.5 },
    context: { charterAck: true, appealAvailable: true, independentReviewer: true }, // v93-fix8: context required fail-closed
    segregationPairs: [],
    employees: [
      { id: 'e1', name: 'أ', currentDeptId: 'banks', scores: { banks: 90, inventory: 40 } },
      { id: 'e2', name: 'ب', currentDeptId: 'inventory', scores: { banks: 40, inventory: 85 } },
      { id: 'e3', name: 'ج', currentDeptId: null, scores: { banks: 80, inventory: 40 } },
    ],
  };
  const r = orSolve(input, { timeLimitMs: 5000 });
  check('58 sensitive backup only from training seat -> infeasible, rule not relaxed',
    r.status === 'infeasible' && r.outputs.length === 3);
  const seated = clone(input); seated.employees[2].scores.inventory = 70;
  seated.departments[1].need = 2;
  const r2 = orSolve(seated, { timeLimitMs: 5000 });
  check('58b same backup seated primarily elsewhere -> feasible',
    r2.status === 'optimal' && r2.backups.some((b) => b.deptId === 'banks'
      && r2.assignments.some((a) => a.employeeId === b.employeeId && a.deptId === 'inventory')));
}
{
  const absent = orDummyScenario(); absent.absentEmployeeIds = ['emp-c'];
  const r = orSolve(absent, { timeLimitMs: 5000 });
  check('59 infeasible: declared output for every one of the 8 employees',
    r.status === 'infeasible' && r.outputs.length === 8
    && r.outputs.every((x) => x.label && x.reason)
    && r.outputs.some((x) => x.employeeId === 'emp-c' && x.type === 'absent'));
  const bad = orDummyScenario(); bad.employees[0].scores.inventory = NaN;
  bad.employees.push({ id: 'emp-z', name: 'موظف ي', currentDeptId: null,
    scores: { inventory: null, suppliers: null, banks: null, taxes: null, customers: null } });
  const ri = orSolve(bad, { timeLimitMs: 5000 });
  check('60 invalid: output per employee, fully unmeasured labelled غير مقاس',
    ri.status === 'invalid' && ri.outputs.length === 9
    && ri.outputs.some((x) => x.employeeId === 'emp-z' && x.type === 'unmeasured' && x.label === 'غير مقاس'));
  const rt = orSolve(orDummyScenario(), { nodeLimit: 1, timeLimitMs: 60000 });
  check('61 timeout_no_solution: output per employee, no silent disappearance',
    rt.status === 'timeout_no_solution' && rt.outputs.length === 8);
  const lines = orDecisionLines(r);
  check('62 infeasible decision card lists every employee output',
    /مخرج كل موظف/.test(lines.work) && /موظف ح/.test(lines.work));
}
{
  const scenario = orScenarioFromMeasured([
    { id: 'm1', name: 'أحمد', axes: { basics: 80, cost: 70, tax: 65, close: 75 } },
    { id: 'm2', name: 'سارة', axes: null },
    { id: 'm3', name: 'عمر' },
  ]);
  check('63 measured source keeps unmeasured members with null scores (not dropped)',
    scenario.employees.length === 3
    && Object.values(scenario.employees[1].scores).every((v) => v === null)
    && Object.values(scenario.employees[2].scores).every((v) => v === null));
  const r = orSolve(scenario, { timeLimitMs: 5000 });
  check('64 unmeasured in measured source surface with غير مقاس output',
    r.outputs.some((x) => x.employeeId === 'm2' && x.type === 'unmeasured')
    && r.outputs.some((x) => x.employeeId === 'm3' && x.type === 'unmeasured'));
}
{
  let sorted = true; let bestIsMax = true;
  [7, 10, 13, 24, 27, 36, 45].forEach((n) => {
    const a = orAnalyze(orDummyScenario(), { nodeLimit: n, timeLimitMs: 60000 });
    for (let i = 1; i < a.alternatives.length; i++) {
      if (a.alternatives[i - 1].objective < a.alternatives[i].objective) sorted = false;
    }
    if (a.alternatives.length && a.best !== a.alternatives[0]) bestIsMax = false;
    if (a.alternatives.length && a.best.objective !== Math.max(...a.alternatives.map((x) => x.objective))) bestIsMax = false;
  });
  check('65 under node budgets displayed solutions are sorted by objective desc, actual best first',
    sorted && bestIsMax);
}
{
  // UI guards live outside the pure engine: assert them in the app source.
  check('66 reviewer is view-only on the OR card (guard + hidden decide + clear message)',
    /orReviewerOnly = serverRole === 'reviewer'/.test(appSrc)
    && /if \(orReviewerOnly\) \{ setOrDecisionMsg\('مراجع — عرض فقط/.test(appSrc)
    && /\{!orReviewerOnly && \(/.test(appSrc)
    && /مراجع — عرض فقط: تقدر تشوف توصية القسم المناسب/.test(appSrc));
  check('67 adopt label is dynamic: proven optimum vs best-found-unproven',
    /best\.optimalProven \? 'اعتمد الحل الأمثل' : 'اعتمد أفضل ما وُجد \(غير مثبت الأمثلية\)'/.test(appSrc)
    && !/label: 'اعتمد الحل الأمثل' \}\]/.test(appSrc));
  check('68 no mandatory reason for higher-objective alternative over unproven best',
    /reasonOptional = !!\(chosen && best && !best\.optimalProven && chosen\.objective > best\.objective\)/.test(appSrc));
  check('69 stale draft alternative is declared/stopped, never silently adopts best',
    /البديل اللي اخترته في المسودة مش موجود/.test(appSrc)
    && !/decisionChoices\.some\(c => c\.key === orDecisionDraft\.choice\) \? orDecisionDraft\.choice : decisionChoices\[0\]\.key/.test(appSrc));
  check('70 measured UI source includes every roster member (unmeasured not filtered out)',
    /heat\.rows\.map\(r => \(\{ id: r\.emp\.id/.test(appSrc)
    && !/const measured = heat\.rows\.filter/.test(appSrc));
}

console.log('\n' + passed + '/' + (passed + failed) + ' passed');
process.exit(failed ? 1 : 0);

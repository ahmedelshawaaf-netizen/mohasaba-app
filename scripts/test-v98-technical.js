// v98 technical regressions (dummy data only, zero cost, unpublished).
const fs = require('fs');
const path = require('path');
const s = fs.readFileSync(path.join(__dirname, '..', 'App.js'), 'utf8');
let pass = 0, fail = 0;
const t = (name, cond) => { cond ? pass++ : (fail++, console.log('FAIL', name)); };
const has = (x) => s.includes(x);
const seg = (a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + a.length); return i >= 0 && j > i ? s.slice(i, j) : ''; };

t('APP_VERSION v98', has("const APP_VERSION = 'v106'"));

// 1 stable inner-component identity (focus loss root cause)
t('stableComp helper exists', has('const stableComp = (name, impl)'));
t('stable identity cached once', has('if (!stableCompsRef.current[name])'));
t('latest closure always used (no stale)', has('stableImplsRef.current[name] = impl'));
const wrapped = (s.match(/stableComp\('/g) || []).length;
t('all inner components wrapped (>=30, got ' + wrapped + ')', wrapped >= 30);
['ExpDrop', 'TextField', 'IncidentReportBox', 'HumanPlanCard', 'NeutralReceiptCard'].forEach(n =>
  t(n + ' identity stable', has("const " + n + " = stableComp('" + n + "'")));
// simulate the wrapper: identity stable across renders, impl fresh
{
  const impls = {}, comps = {};
  const stableComp = (name, impl) => { impls[name] = impl; if (!comps[name]) { const S = (p) => impls[name](p); comps[name] = S; } return comps[name]; };
  let typed = '';
  const render = () => stableComp('Field', () => typed);
  const first = render();
  typed = 'أ'; const second = render();
  typed = 'أح'; const third = render();
  typed = 'أحمد'; const fourth = render();
  t('multi-char typing: same component identity every render', first === second && second === third && third === fourth);
  t('multi-char typing: latest closure value, not stale', fourth() === 'أحمد');
}

// 2 neutral supervisor exit
t('supervisorExit neutral PIN', has("requireManagerPin(() => { setTab('people'); }, { neutral: true })"));
t('receipt/preview exit label', (s.match(/تسليم الجهاز للمشرف/g) || []).length >= 2);
const receiptSeg = seg('const NeutralReceiptCard', 'const HumanAppealCard');
t('receipt has no manager word', receiptSeg.length > 0 && !receiptSeg.includes('مدير'));
t('receipt exit not gated by !testEntrant', receiptSeg.includes('supervisorExit'));
t('neutral PIN prompt wording', has('رمز المشرف السري — لإنهاء التسليم والرجوع للوحة'));

// 3 invite start/cancel locks session + role
const startSeg = seg('const startInviteHere', 'const clearPendingInvite');
t('startInviteHere locks managerUnlocked', startSeg.includes('setManagerUnlocked(false)'));
t('startInviteHere locks role', startSeg.includes("saveSettings({ role: 'accountant' })"));
const clearSeg = seg('const clearPendingInvite', 'const readyIdentity');
t('clearPendingInvite locks managerUnlocked', clearSeg.includes('setManagerUnlocked(false)'));
t('clearPendingInvite locks role', clearSeg.includes("saveSettings({ role: 'accountant' })"));

// 4 owner wipe guard
t('owner wipe sensitive check', has('hasSensitive') && has('underInvite'));
t('owner wipe export-before-wipe', has('exportLocalBackupBeforeWipe'));
t('owner wipe cancel option', has('إلغاء — ما تمسحش حاجة'));
t('owner wipe confirmed flag', has('ownerWipeConfirmedRef'));
t('startup respects owner block', has("if (!(await ensureDataOwner(u.id, local)))"));
t('no wipe under invite text', has('مش هنمسح أي بيانات ولا هنبدّل الحساب دلوقتي'));

// 5 corrupt reports + XSS (executed builders, dummy data)
{
  const code = seg('function buildManagerReport', 'async function shareReportPdf');
  const fnSeg = (name) => seg('function ' + name, '\nfunction ');
  const stubs = 'const MOHASABAK_LOGO="data:image/png;base64,x"; const pctText=(v)=>String(Math.round(Number(v)||0))+"٪"; const READY_AXES=[]; const EXP_AXES=[]; const isFinitePct=(v)=>typeof v==="number"&&isFinite(v)&&v>=0&&v<=100; const barWidth=(v)=>isFinitePct(v)?v:0; const CLAIM_STATUS_LABEL={};\n'
    + seg('const reportSafeObj', 'function makeInviteCode') + '\n' + fnSeg('buildClaimEvidence') + '\n' + seg('const HG_INTERNAL_LABEL', '// v93-fix7 (error-prover 5)') + '\n';
  let api = null;
  try { api = new Function(stubs + code + '; return {candidateReportHtml, employeeReportHtml, teamReportHtml, orReportHtml, safeReportHtml, buildManagerReport};')(); } catch (e) { console.log('report extract error', e.message); }
  t('report builders extract', !!api);
  if (api) {
    const payload = '<script>alert(1)</script>';
    const corrupt = [null, undefined, 42, 'x', [], { subCounts: 'bad', flags: 'bad', aiByClaim: [1], claimEvidence: [null, 7], profile: 'x', candidateName: payload, date: payload }];
    corrupt.forEach((c, i) => {
      let ok = true, html = '';
      try { html = api.candidateReportHtml(c); } catch (e) { ok = false; console.log('candidate corrupt err', i, e.message); }
      t('candidateReportHtml corrupt #' + i + ' no crash', ok && typeof html === 'string');
      t('candidateReportHtml corrupt #' + i + ' no raw script', !String(html).includes('<script>alert'));
    });
    // v98 QA blocker: STRING containers must not crash buildManagerReport
    const stringy = { candidateName: 'وهمي', roleName: 'محاسب', date: '2026-12-14', overall: 80, experienceScore: 80, consistency: 90, practical: 90, depth: 90, decision: 'accept', measured: true,
      subCounts: 'bad', docTask: 'bad', companyFit: 'bad', profile: 'bad', flags: 'bad', verify: 'bad', incompleteReasons: 'bad', claimEvidence: 'bad', aiByClaim: 'bad', exitInfo: 'bad', fitScore: 70 };
    let mgrOk = true, mgrText = '';
    try { mgrText = api.buildManagerReport(stringy); } catch (e) { mgrOk = false; console.log('buildManagerReport stringy err', e.message); }
    t('buildManagerReport string containers no crash', mgrOk && typeof mgrText === 'string' && mgrText.includes('تقرير مدير'));
    t('buildManagerReport string docTask = unmeasured not fabricated', mgrText.includes('مهمة المستندات العملية: غير مقاسة'));
    const partial = { ...stringy, subCounts: { consistency: 'bad', practical: { correct: 3, total: 4 } }, docTask: { correct: 2, resolved: 3, planned: 4, earned: 2, max: 4, pct: 50, evidence: 'bad' }, companyFit: { label: 'ملاءمة', reasons: 'bad', gaps: 'bad', perActivity: 'bad' } };
    let partOk = true, partText = '';
    try { partText = api.buildManagerReport(partial); } catch (e) { partOk = false; console.log('buildManagerReport partial err', e.message); }
    t('buildManagerReport partial corrupt containers no crash', partOk && partText.includes('3/4'));
    [[null, null], [{}, {}], ['x', []], [{ axes: 'bad' }, { mastery: 'bad', plan: null }]].forEach((pair, i) => {
      let ok = true; try { api.employeeReportHtml(pair[0], pair[1]); } catch (e) { ok = false; console.log('employee corrupt err', i, e.message); }
      t('employeeReportHtml corrupt #' + i, ok);
    });
    [null, {}, { rows: 'bad', coverage: [null], gapGroups: [{ employees: 'x' }] }].forEach((h, i) => {
      let ok = true; try { api.teamReportHtml(h, 'bad', false); } catch (e) { ok = false; console.log('team corrupt err', i, e.message); }
      t('teamReportHtml corrupt #' + i, ok);
    });
    [null, {}, { assignments: [null], backups: 'x' }].forEach((b, i) => {
      let ok = true; try { api.orReportHtml(b, null, payload); } catch (e) { ok = false; console.log('or corrupt err', i, e.message); }
      t('orReportHtml corrupt #' + i, ok);
    });
    const fb = api.safeReportHtml(() => { throw new Error('boom'); }, payload);
    t('safeReportHtml fallback honest', fb.includes('بيانات تالفة أو ناقصة') && !fb.includes('<script>alert'));
    t('buildManagerReport corrupt honest', String(api.buildManagerReport(null)).includes('تالف'));
  }
}
t('interview date escaped', has("esc(result.date || '')"));
t('scan uri whitelist', has('data:image\\/') && has("['A4', 'A5', 'Letter'].includes(scanPageSize)"));
t('expenses title escaped', has("esc(expMonth)"));

// 6 CDN timeout/retry (SRI intentionally not invented)
t('CDN 15s timeout', has('setTimeout(fail, 15000)'));
t('CDN retry message', has('دوس اختيار الملف تاني للمحاولة من جديد'));
t('tesseract uses timed loader', has("await loadCdnScript('https://cdn.jsdelivr.net/npm/tesseract.js"));
t('no invented SRI hash', !/integrity\s*=\s*['"]sha/.test(s));

// 7 migration hardening sealed
{
  const mig = fs.readFileSync(path.join(__dirname, '..', 'supabase/migrations/20261214_sql_injection_hardening.sql'), 'utf8');
  t('hardening stub raises disabled', mig.includes("raise exception 'company-creation-disabled'"));
  t('hardening no create_company grant', !mig.includes('grant execute on function public.create_company'));
  t('hardening revokes authenticated', (mig.match(/revoke all on function public\.create_company\(text\) from public, anon, authenticated/g) || []).length >= 3);
  t('hardening no companies insert', !mig.includes('insert into public.companies'));
}

// 8 calibration actual-manager only + whitelist export
t('calib guard', has('const calibEditGuard'));
['addCalibRecord', 'saveCalibResult', 'deleteCalibRecord', 'exportCalibRegister'].forEach(fn => {
  const body = seg('const ' + fn, '\n  const ');
  t(fn + ' guarded', body.includes('calibEditGuard()'));
});
t('calib export whitelist', has('v98 whitelist: no notes/axes/ids/free text'));
t('calib export no spread leak', !has("records: calibRegister.map(r => ({ ...r"));
t('calib text export no axes', !seg('const calibExportText', 'const exportCalibRegister').includes('programAxes'));
t('reviewer view-only UI', has('مراجع — عرض فقط: الإضافة والحفظ والتصدير للمدير الفعلي فقط'));

// 9 orphan keys
['mohasabaHandoverLock', 'mohasabaPendingEmailCode', 'mohasabaPendingInvite', 'mohasabaPendingJoin'].forEach(k =>
  t('USER_DATA_KEYS includes ' + k, seg('const USER_DATA_KEYS', '];').includes(k)));
t('delete account removes handover/pending email', has("'mohasabaHandoverLock', 'mohasabaPendingEmailCode']"));

// 10 active test incident/ack persistence
t('persistActiveTestPatch', has('const persistActiveTestPatch'));
t('ready incident persisted', has('persistActiveTestPatch({ incidentReports: v.incidentReports, humanCharterAck:'));
t('exp incident persisted', has('persistActiveTestPatch({ incidentReports: v.incidentReports })'));
t('answer keeps ack+first+incident', has('humanCharterAck: readyTest.humanCharterAck || null, firstMeasurement: readyTest.firstMeasurement === true, incidentReports: readyTest.incidentReports'));
t('restore passes incident+ack', has('incidentReports: Array.isArray(active.incidentReports)') && has('humanCharterAck: active.humanCharterAck || null'));

// 11 local invite expiry/consume/no code display
{
  const code = seg('const LOCAL_INVITE_DAYS', '// v83: an EXISTING roster identity');
  let api = null;
  try { api = new Function('const normalizePersonName=(v)=>String(v||"").trim();' + code + '; return {localInviteState, ensureInviteExpiry, inviteMatchesRoster, LOCAL_INVITE_DAYS};')(); } catch (e) { console.log('invite extract error', e.message); }
  t('invite helpers extract', !!api);
  if (api) {
    const now = Date.now();
    const active = { id: 'e1', name: 'موظف وهمي', inviteCode: 'ABC123', inviteExpiresAt: new Date(now + 86400000).toISOString(), inviteUsedAt: null };
    const expired = { ...active, inviteExpiresAt: new Date(now - 1000).toISOString() };
    const used = { ...active, inviteUsedAt: new Date(now).toISOString() };
    t('invite active', api.localInviteState(active, now) === 'active');
    t('invite expired', api.localInviteState(expired, now) === 'expired');
    t('invite used', api.localInviteState(used, now) === 'used');
    t('expired does not match roster', !api.inviteMatchesRoster({ employeeId: 'e1', inviteCode: 'ABC123', name: 'موظف وهمي' }, [expired]));
    t('used does not match roster', !api.inviteMatchesRoster({ employeeId: 'e1', inviteCode: 'ABC123', name: 'موظف وهمي' }, [used]));
    t('active matches roster', api.inviteMatchesRoster({ employeeId: 'e1', inviteCode: 'ABC123', name: 'موظف وهمي' }, [active]));
    const legacy = api.ensureInviteExpiry({ id: 'e2', inviteCode: 'XYZ', createdAt: new Date(now - 30 * 86400000).toISOString() });
    t('legacy invite gets expiry and expires', !!legacy.inviteExpiresAt && api.localInviteState(legacy, now) === 'expired');
  }
}
t('invite consumed after measured', has('inviteUsedAt: new Date().toISOString()') && has('sc.measured && readyTest.employeeId'));
t('invite reissue exists', has('const reissueInvite'));
t('no invite code displayed on team card', !has("'كود الدعوة: ' + emp.inviteCode"));
t('no invite code in message', !has('كود الدعوة: \' + emp.inviteCode'));
t('no pending invite code displayed', !has("'كود الدعوة: ' + pendingInvite.inviteCode"));

// 12 file limits + debounce
t('PDF pages cap', has('pdf.numPages > PDF_PAGES_MAX'));
t('PDF text cap', has('totalChars > CV_TEXT_MAX'));
t('DOCX uncompressed cap', has('uncompressed > DOCX_UNCOMPRESSED_MAX'));
t('DOCX entries cap', has('entries.length > 200'));
t('TXT cap', has('rawTxt.length > CV_TEXT_MAX'));
t('CV input maxLength+debounce', has('maxLength={60000}') && has('aiCvDetectTimerRef.current = setTimeout(() => applyDetectedCv(t), 350)'));

// 13 OTP
t('OTP cooldown not bypassed by email edit', has('if (otpSentAt && waitSec > 0)') && !has('if (isResend && waitSec > 0)'));
t('OTP network does not burn attempt', has('const codeRejected') && has('محاولتك ما اتحسبتش'));
t('OTP owner block does not burn', has("e.code !== 'data-owner-blocked'"));

// 14 doc task real transposition (executed, dummy)
{
  const code = seg('function buildDocTaskQuestions', '\nfunction ');
  let fn = null;
  try { fn = new Function('const docFmt=(n)=>Math.round(n).toLocaleString("en-US"); const rShuf=(a)=>a.slice(); const DOC_RUBRIC={};' + code + '; return buildDocTaskQuestions;')(); } catch (e) { console.log('doc extract error', e.message); }
  t('doc task extracts', !!fn);
  if (fn) {
    let allOk = true, checked = 0;
    for (let i = 0; i < 300 && allOk; i++) {
      const qs = fn(['السعودية', 'مصر', 'أخرى'][i % 3]);
      const tq = qs.find(q => q.docKey === 'transposition');
      const pair = tq && String(tq.q).match(/([\d,]{5,7})\D{0,40}?([\d,]{5,7})/);
      if (pair) { pair[1] = pair[1].replace(/,/g, ''); pair[2] = pair[2].replace(/,/g, ''); }
      if (pair) {
        checked++;
        const a = pair[1], b = pair[2];
        const perm = a.split('').sort().join('') === b.split('').sort().join('');
        const diff = Math.abs(Number(a) - Number(b));
        if (!(perm && diff >= 180 && diff % 9 === 0)) allOk = false;
      }
    }
    t('doc transposition always real permutation >=180 div9 (checked ' + checked + ')', allOk && checked > 50);
    t('no fake +180 fallback', !s.includes('receipt + 180'));
  }
}

// 15 changed-only sync + fetch timeouts
t('sync changed-only push', has('changed-only push') && has('meta[key].hash === cleanHash'));
t('sync pulled not echo-pushed', has('never echo-pushed'));
t('fetchWithTimeout used', has('async function fetchWithTimeout') && (s.match(/fetchWithTimeout\(/g) || []).length >= 3);

// 15b v98 QA blockers: CSP inputs in code + expReport guard + easy fixes
t('youtube iframe host in code', has('https://www.youtube.com/embed/'));
t('tesseract langPath explicit in code', has("langPath: 'https://tessdata.projectnaptha.com/4.0.0'"));
t('normalizeReportContainers exists', has('function normalizeReportContainers'));
t('buildManagerReport normalizes', has('result = normalizeReportContainers(result);'));
t('expReport normalizes', has('const result = normalizeReportContainers(rawResult);'));
t('expReport summary safe fallback', has('const summary = safeReportText(() => ('));
t('export backup returns failure', has('if (shared && shared.action === Share.dismissedAction) return false;') && has('} catch (e) { return false; }'));
t('export failure does not confirm wipe', has('const exported = await exportLocalBackupBeforeWipe(); if (!exported)') && has('ما اتسجلش أي تأكيد مسح'));
t('hasSensitive wider than name/onboarded', has('any real content in a sensitive key blocks silent wipe'));
t('expired invite card wording actionable', has('الدعوة دي انتهت صلاحيتها ومش هتشتغل — جدّدها (رابط جديد) قبل الإرسال'));
t('legacy invite expiry persisted', has('persist derived legacy invite expiry') && has("AsyncStorage.setItem('mohasabaTeamRoster', JSON.stringify(rosterLoaded))"));
t('otpBusy guard in send', seg('const sendEmailCode', 'const verifyEmailCode').includes('if (otpBusy) return false;'));
t('otpBusy guard in verify', seg('const verifyEmailCode', 'const openLegal').includes('if (otpBusy) return;'));

// 16 docs shell is asserted after build if present
{
  const docsPath = path.join(__dirname, '..', 'docs', 'index.html');
  if (fs.existsSync(docsPath)) {
    const docs = fs.readFileSync(docsPath, 'utf8');
    t('docs noscript', docs.includes('<noscript>'));
    t('docs loading fallback', docs.includes('بنجهّز البرنامج'));
    t('docs dvh fallback', docs.includes('height:100vh;height:100dvh'));
    t('docs CSP', docs.includes('Content-Security-Policy'));
    t('docs CSP frame-src youtube', docs.includes('frame-src https://www.youtube.com'));
    t('docs CSP connect-src tessdata', /connect-src[^"]*https:\/\/tessdata\.projectnaptha\.com/.test(docs));
    t('docs CSP no wildcard connect/frame', !/connect-src[^"]*\*/.test(docs.replace('https://*.supabase.co', '')) && !docs.includes('frame-src *'));
    t('docs contains v99', docs.includes('v99'));
  } else t('docs exists', false);
}

console.log('v98 technical: ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);

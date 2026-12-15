// v94 appeal amended decision (dummy data only): request preserves the
// right + snapshot immediately; freeze/review/capacity only after a
// classified reason + valid short explanation or documented help.
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'App.js'), 'utf8');
let pass = 0, fail = 0; const check = (n, c) => { c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n); };
const mod = src.slice(src.indexOf('// HUMAN_GUARANTEES_START'), src.indexOf('// HUMAN_GUARANTEES_END'));
const api = new Function('isFinitePct', 'englishRequiredEffective', mod + '\nreturn {hgAppealState,hgAppealRequestState,hgAppealCompleteState,hgAppealCloseIncompleteState,hgAppealAssignState,hgAppealAssistedState,hgAppealEscalateState,hgAppealResolveState,hgSanitizeAppeal,hgAppealLines,hgAppealOpen,hgAppealRequested,hgAppealBlocksFinal,hgAppealReasonTextOk,hgAppealTextCheck,hgAppealAuditLinesAr,hgValidateOverride,hgDecisionGate,hgSupervisorLedger,hgEmployeeLegacyId,hgApplyEmployeePatch,hgMaskNegativeText,hgAppealAuditRecoverState,hgAppealCorrectSubmittedByState,hgAppealPressPreview,hgAppealManagerCounts,hgAppealLocalTime,hgAppealRemainingAr,hgAppealSnapshotCheck,hgAppealRemedyBlock,hgAppealChain,hgManagerReviewQueue,hgCandidatePlan,hgEmployeePlan,hgPhaseInitial,hgPhaseInfo,hgPhaseNotifyState,hgPhaseReceiptState,hgPhaseDelayState,hgIncidentReportState,hgIncidentValidate,hgSanitizePhase,hgAppealSnapshot,hgRetentionInfo,hgWaitExpiryInfo,hgParseUserDateTimeIso,hgFindCandidateByReceiptCode,hgPhaseRenotifyCount,hgPhaseNotifyDeadlineMs,hgAppealCleanText,hgNormName,hgSanitizeCharter,HG_CANDIDATE_PRE_TEST_NOTICE_AR,HG_CANDIDATE_RECEIPT_AR,HG_EMPLOYEE_RECEIPT_AR,HG_NOTIFICATION_CLOSURE_AR,HG_NOTIFICATION_NEXT_AR,HG_EMPLOYEE_NOTIFICATION_AR,HG_PERSON_APPEAL_NEUTRAL_AR,HG_NOTIFICATION_UNIFIED_AR,HG_REVIEW_BUTTON_AR,HG_RETENTION_PROPOSED_AR,HG_INTERNAL_LABEL,HG_LEGAL_REVIEW_NOTE,HG_CANDIDATE_NOTICE_VERSION,HG_EVIDENCE_RETENTION_MONTHS,HG_APPEAL_LOG_RETENTION_MONTHS};')((v) => typeof v === 'number' && isFinite(v), () => false);
const good = 'انقطع الاتصال عند السؤال العاشر ولم تظهر بقية الأسئلة حتى انتهى الوقت';
const notifiedPhase = (kind, record, times) => {
  const t = times || {};
  const notifiedAt = t.notifiedAt || '2026-12-13T09:00:00.000Z';
  const receiptAt = t.receiptAt || '2026-12-13T10:00:00.000Z';
  const endsAt = new Date(Date.parse(receiptAt) + 7 * 86400e3).toISOString();
  const snap = api.hgAppealSnapshot(record, notifiedAt);
  return { phase: 'notified-review-window', kind, receiptNumber: 'إيصال-TEST0001', completedAt: t.completedAt || '2026-12-10T10:00:00.000Z', notificationChannel: 'قناة التواصل المسجلة لدى الشركة', notificationStatus: 'receipted', notificationDueAt: t.dueAt || '2026-12-15T10:00:00.000Z', notificationMaxAt: t.maxAt || '2026-12-17T10:00:00.000Z', reviewWindowDays: 7, notifiedAt, notifiedBy: 'مدير وهمي هـ', receiptAt, reviewWindowEndsAt: endsAt, reminderAt: new Date(Date.parse(endsAt) - 48 * 3600e3).toISOString(), receiptDocumentedBy: 'مدير وهمي هـ', receiptChannel: 'واتساب مسجل', receiptAckRef: 'ack-ref-001', delayNotices: [], notificationSnapshot: snap, phaseLog: [{ event: 'test_completed_receipt_issued', at: t.completedAt || '2026-12-10T10:00:00.000Z', actor: '' }, { event: 'result_notified', at: notifiedAt, actor: 'مدير وهمي هـ', channel: 'قناة التواصل المسجلة لدى الشركة', snapshotFingerprint: snap.fingerprint }, { event: 'notification_receipted_review_window_opened', at: receiptAt, actor: 'مدير وهمي هـ', channel: 'واتساب مسجل', ackRef: 'ack-ref-001' }] };
};
const candBase = { id: 'cand-test-1', date: '2026-12-10', completedAt: '2026-12-10T10:00:00.000Z', candidateName: 'مرشح وهمي أ', decision: 'reject', overall: 40, managerDecision: 'غير مناسب نهائياً', resolvedCount: 25, minResolved: 20, totalQuestions: 30 };
const empBase = { id: 'emp-test-1', date: '2026-12-10', completedAt: '2026-12-10T10:00:00.000Z', employeeName: 'موظف وهمي ب', overall: 55, employeeManagerDecision: 'لا توسيع مسؤوليات حالياً', resolvedCount: 20, minResolved: 12, totalQuestions: 30 };
const cand = { ...candBase, reviewPhase: notifiedPhase('candidate', candBase) };
const emp = { ...empBase, reviewPhase: notifiedPhase('employee', empBase) };
const T0 = '2026-12-14T10:00:00.000Z';
const plusH = (h) => new Date(Date.parse(T0) + h * 3600e3).toISOString();
check('version v99', src.includes("const APP_VERSION = 'v105'"));

// --- incomplete request preserves right, no freeze/capacity/final ---
const req = api.hgAppealRequestState({ submittedBy: 'self' }, { personName: cand.candidateName, record: cand, now: T0 });
check('incomplete request saved as requested with snapshot+fingerprint+audit time', req.ok && req.requested && req.appeal.status === 'requested' && req.appeal.snapshot.fingerprint && req.appeal.requestedAt === T0 && req.appeal.auditTrail[0].event === 'appeal_requested' && req.appeal.auditTrail[0].at === T0 && req.appeal.auditTrail[0].snapshotFingerprint === req.appeal.snapshot.fingerprint);
const reqRec = { ...cand, humanAppeal: req.appeal };
check('requested: effect NOT frozen (no mask, not open)', !api.hgAppealOpen(reqRec) && api.hgAppealRequested(reqRec) && api.hgMaskNegativeText(reqRec, 'غير مناسب نهائياً') === 'غير مناسب نهائياً');
check('requested: no reviewer capacity reserved / assign refused', !req.appeal.reviewer && !api.hgAppealAssignState(req.appeal, { reviewer: 'مراجع وهمي ز', decisionMakerName: 'مدير وهمي هـ' }, { personName: cand.candidateName }).ok);
check('requested: no new final-negative (gate + override), positive + wait allowed (QA)', api.hgAppealBlocksFinal(reqRec) && !api.hgDecisionGate({ status: 'plan_recommended', appealRequested: true }, 'غير مناسب نهائياً').ok && api.hgDecisionGate({ status: 'plan_recommended', appealRequested: true }, 'مناسب نهائياً').ok && api.hgDecisionGate({ status: 'plan_recommended', appealRequested: true }, 'انتظار').ok && api.hgValidateOverride({ direction: 'agree', decision: 'مناسب نهائياً', appealRequested: true }).ok && !api.hgValidateOverride({ direction: 'agree', decision: 'غير مناسب نهائياً', appealRequested: true }).ok);
check('requested: ledger does not hold capacity (final-negative released)', (() => { const rec = { ...cand, humanPlan: { departmentName: 'قسم الحسابات', supervisorName: 'مشرف وهمي ج', supervisorQualified: true, requiredHours: 2, capacityHours: 4 } }; const held = api.hgSupervisorLedger([{ ...rec, humanAppeal: { reason: 'technical', reasonText: good, status: 'open', reviewer: 'مراجع وهمي ز', decisionMakerName: 'مدير وهمي هـ' } }], []); const notHeld = api.hgSupervisorLedger([{ ...rec, humanAppeal: req.appeal }], []); return held[0].appealHeldPlans === 1 && notHeld[0].appealHeldPlans === 0 && notHeld[0].releasedPlans === 1; })());
check('requested lines declare snapshot/72h/no-freeze', (() => { const l = api.hgAppealLines(reqRec).join(' '); return l.includes('محفوظ الحق') && l.includes('72 ساعة') && l.includes('لم يتجمد أثر القرار'); })());
check('resolve refused while requested', !api.hgAppealResolveState(req.appeal, { outcome: 'rejected', resolutionCategory: 'no_error_found', resolutionReason: 'راجعت سجل الجلسة كاملا', resolvedBy: 'مراجع وهمي ز', conflictDisclosure: false }, { personName: cand.candidateName }).ok);
check('second request while requested refused (one completion path)', !api.hgAppealRequestState({ submittedBy: 'self' }, { personName: cand.candidateName, record: cand, existing: req.appeal, now: plusH(1) }).ok);

// --- explanation floor: short specific w/ number passes, long generic fails ---
check('short specific with number/question ref accepted', api.hgAppealReasonTextOk('انقطع عند سؤال 10') && api.hgAppealTextCheck('انقطع عند سؤال 10').hasRef);
check('long generic filler rejected however long', !api.hgAppealReasonTextOk('أرجو إعادة النظر في الموضوع بالكامل لأني غير راض عن النتيجة وأطلب المراجعة العامة الشاملة الكاملة جدا جدا جدا'));
check('dismissive generic rejected', !api.hgAppealReasonTextOk('عندي مشكلة عامة وأريد مراجعة النتيجة والقرار كاملا جدا'));
check('repeated word rejected', !api.hgAppealReasonTextOk('انقطع انقطع انقطع انقطع انقطع انقطع'));
check('over 600 chars rejected with counter feedback', (() => { const c = api.hgAppealTextCheck(good + ' ' + 'تفاصيل إضافية محددة '.repeat(40)); return !c.ok && c.length > 600 && c.missing.join(' ').includes('600'); })());
check('live feedback names what is missing', api.hgAppealTextCheck('').missing.length > 0 && api.hgAppealTextCheck(good).ok);
check('expanded categories scoring/process accepted, bogus not', api.hgAppealRequestState({ reason: 'scoring', reasonText: 'ظهرت درجتي 40 رغم إجابات صحيحة موثقة في المحور', submittedBy: 'self' }, { personName: cand.candidateName, record: cand, now: T0 }).appeal.status === 'open' && api.hgAppealRequestState({ reason: 'bogus', reasonText: good, submittedBy: 'self' }, { personName: cand.candidateName, record: cand, now: T0 }).requested);

// --- one completion within 72h; after that explicit incomplete closure ---
const comp = api.hgAppealCompleteState(req.appeal, { reason: 'technical', reasonText: good }, { personName: cand.candidateName, record: cand, now: plusH(47) });
check('one completion within 72h sends review + freezes + 7d deadline', comp.ok && comp.appeal.status === 'open' && comp.appeal.completionUsed && comp.appeal.resolveDeadline === plusH(47 + 7 * 24) && api.hgAppealOpen({ ...cand, humanAppeal: comp.appeal }));
check('second completion refused', !api.hgAppealCompleteState(comp.appeal, { reason: 'data', reasonText: good }, { personName: cand.candidateName, now: plusH(48) }).ok);
check('completion after 72h refused as expired', (() => { const v = api.hgAppealCompleteState(req.appeal, { reason: 'technical', reasonText: good }, { personName: cand.candidateName, now: plusH(73) }); return !v.ok && v.expired; })());
check('incomplete closure before 72h refused; after, explicit recorded only', !api.hgAppealCloseIncompleteState(req.appeal, { closedBy: 'مدير وهمي هـ', closeReason: 'انتهت المهلة دون شرح محدد', notificationAck: true }, { personName: cand.candidateName, now: plusH(10) }).ok && (() => { const v = api.hgAppealCloseIncompleteState(req.appeal, { closedBy: 'مدير وهمي هـ', closeReason: 'انتهت المهلة دون شرح محدد من الشخص', notificationAck: true }, { personName: cand.candidateName, now: plusH(73) }); return v.ok && v.appeal.status === 'closed-incomplete' && api.hgSanitizeAppeal(v.appeal, { personName: cand.candidateName }).status === 'closed-incomplete'; })());
check('no new appeal after incomplete closure (one per decision)', (() => { const v = api.hgAppealCloseIncompleteState(req.appeal, { closedBy: 'مدير وهمي هـ', closeReason: 'انتهت المهلة دون شرح محدد من الشخص', notificationAck: true }, { personName: cand.candidateName, now: plusH(73) }); return !api.hgAppealRequestState({ reason: 'technical', reasonText: good, submittedBy: 'self' }, { personName: cand.candidateName, record: cand, existing: v.appeal, now: plusH(74) }).ok; })());

// --- help request: sends review, assisted explanation before resolve ---
const helpReq = api.hgAppealRequestState({ reason: 'access', helpRequested: true, submittedBy: 'self' }, { personName: emp.employeeName, record: emp, now: T0 });
check('employee help request sends review + freezes without explanation', helpReq.ok && helpReq.appeal.status === 'open' && helpReq.appeal.helpRequested && api.hgAppealOpen({ ...emp, humanAppeal: helpReq.appeal }));
const helpAsg = api.hgAppealAssignState(helpReq.appeal, { reviewer: 'مراجع وهمي ز', decisionMakerName: 'مدير وهمي هـ' }, { personName: emp.employeeName, record: emp, now: plusH(2) });
check('resolve blocked until assisted explanation recorded', helpAsg.ok && !api.hgAppealResolveState(helpAsg.appeal, { outcome: 'rejected', resolutionCategory: 'no_error_found', resolutionReason: 'راجعت سجل الجلسة والترتيبات كاملة', resolvedBy: 'مراجع وهمي ز', conflictDisclosure: false }, { personName: emp.employeeName }).ok);
const assisted = api.hgAppealAssistedState(helpAsg.appeal, { reasonText: 'لم تصلني نظارتي الطبية يوم الجلسة فتعذر قراءة الأسئلة', assistedBy: 'مساعد وهمي ك' }, { personName: emp.employeeName, now: plusH(3) });
check('assisted explanation labelled + original preserved in audit', assisted.ok && assisted.appeal.assistedExplanation && assisted.appeal.auditTrail.some((e) => e.event === 'appeal_assisted_explanation' && e.assisted === true && e.reasonText.includes('نظارتي')));
check('manager cannot re-assist/rewrite after assisted recorded', !api.hgAppealAssistedState(assisted.appeal, { reasonText: good, assistedBy: 'مدير وهمي هـ' }, { personName: emp.employeeName }).ok);

// --- reviewer reason: closed category + non-generic + remedy, no score raise ---
const resOk = api.hgAppealResolveState(assisted.appeal, { outcome: 'accepted', resolutionCategory: 'process_breach', resolutionReason: 'ثبت غياب ترتيبات الوصول الموثقة يوم الجلسة', remedy: 'equivalent_retest', resolvedBy: 'مراجع وهمي ز', conflictDisclosure: false }, { personName: emp.employeeName, record: emp, now: plusH(30) });
check('accept with category+reason+remedy resolves; closed sanitize valid (audit mandatory satisfied)', resOk.ok && resOk.appeal.status === 'closed-accepted' && api.hgSanitizeAppeal(resOk.appeal, { personName: emp.employeeName }).status === 'closed-accepted');
check('no new appeal after resolution', !api.hgAppealRequestState({ reason: 'data', reasonText: good, submittedBy: 'self' }, { personName: emp.employeeName, record: emp, existing: resOk.appeal, now: plusH(60) }).ok);
check('manual score raise refused outright', !api.hgAppealResolveState(assisted.appeal, { outcome: 'accepted', resolutionCategory: 'error_confirmed', resolutionReason: 'ثبت خطأ الحساب في الدرجة النهائية', remedy: 'data_correction_recalc', manualScore: 80, resolvedBy: 'مراجع وهمي ز', conflictDisclosure: false }, { personName: emp.employeeName }).ok);
check('resolve without category / generic reason / remedy mismatch / conflict refused', !api.hgAppealResolveState(assisted.appeal, { outcome: 'accepted', resolutionReason: 'ثبت غياب الترتيبات يوم الجلسة فعلا', remedy: 'equivalent_retest', resolvedBy: 'مراجع وهمي ز', conflictDisclosure: false }, { personName: emp.employeeName }).ok
  && !api.hgAppealResolveState(assisted.appeal, { outcome: 'rejected', resolutionCategory: 'no_error_found', resolutionReason: 'أرجو إعادة النظر في الموضوع بالكامل عامة شاملة', resolvedBy: 'مراجع وهمي ز', conflictDisclosure: false }, { personName: emp.employeeName }).ok
  && !api.hgAppealResolveState(assisted.appeal, { outcome: 'rejected', resolutionCategory: 'no_error_found', resolutionReason: 'راجعت سجل الجلسة والترتيبات كاملة', remedy: 'equivalent_retest', resolvedBy: 'مراجع وهمي ز', conflictDisclosure: false }, { personName: emp.employeeName }).ok
  && !api.hgAppealResolveState(assisted.appeal, { outcome: 'rejected', resolutionCategory: 'no_error_found', resolutionReason: 'راجعت سجل الجلسة والترتيبات كاملة', resolvedBy: 'مراجع وهمي ز', conflictDisclosure: true }, { personName: emp.employeeName }).ok
  && !api.hgAppealResolveState(assisted.appeal, { outcome: 'rejected', resolutionCategory: 'no_error_found', resolutionReason: 'راجعت سجل الجلسة والترتيبات كاملة', resolvedBy: 'مراجع وهمي ز' }, { personName: emp.employeeName }).ok);

// --- algorithm-expert fixtures ---
check('falsy present humanAppeal = corrupt open, never null', [false, 0, ''].every((v) => { const a = api.hgSanitizeAppeal(v, { personName: cand.candidateName }); return a && a.status === 'open' && a.corruptStored && api.hgAppealOpen({ ...cand, humanAppeal: v }); }) && api.hgSanitizeAppeal(null) === null && api.hgSanitizeAppeal(undefined) === null);
check('closed without audit invalid/open (audit mandatory)', api.hgSanitizeAppeal({ reason: 'technical', reasonText: good, status: 'closed-rejected', reviewer: 'مراجع وهمي ز', decisionMakerName: 'مدير وهمي هـ', resolutionCategory: 'no_error_found', resolutionReason: 'راجعت سجل الجلسة كاملا بدقة', resolvedBy: 'مراجع وهمي ز', conflictDisclosure: false, submittedBy: 'self' }, { personName: cand.candidateName }).status === 'open');
check('forged audit event / bad at / oversize text = corrupt, closed invalid', (() => { const base = { ...resOk.appeal }; const forged = { ...base, auditTrail: [...base.auditTrail, { event: 'appeal_forged_event', at: plusH(31), actor: 'مراجع وهمي ز' }] }; const badAt = { ...base, auditTrail: base.auditTrail.map((e, i) => i === 0 ? { ...e, at: 'not-a-date' } : e) }; const big = { ...base, auditTrail: [...base.auditTrail, { event: 'appeal_escalated', at: plusH(31), actor: 'مدير وهمي هـ', reasonText: 'x'.repeat(700) }] }; return [forged, badAt, big].every((a) => { const s = api.hgSanitizeAppeal(a, { personName: emp.employeeName }); return s.status === 'open' && s.invalidStored && s.auditCorrupt; }); })());
check('audit over limit marked corrupt, not silently truncated', (() => { const many = { reason: 'technical', reasonText: good, status: 'open', reviewer: 'مراجع وهمي ز', decisionMakerName: 'مدير وهمي هـ', submittedBy: 'self', auditTrail: Array.from({ length: 45 }, (_, i) => ({ event: 'appeal_escalated', at: plusH(i), actor: 'مدير وهمي هـ', reasonText: good })) }; const s = api.hgSanitizeAppeal(many, { personName: cand.candidateName }); return s.auditCorrupt && s.auditCorruptReasons.join(' ').includes('فوق الحد'); })());
check('resolution audit event carries outcome+category+reason', resOk.appeal.auditTrail.some((e) => e.event === 'appeal_resolved' && e.outcome === 'accepted' && e.resolutionCategory === 'process_breach' && e.resolutionReason.includes('ترتيبات')));
check('corrupt submittedBy marked, never whitened to manager; resolve blocked', (() => { const a = api.hgSanitizeAppeal({ reason: 'technical', reasonText: good, status: 'open', reviewer: 'مراجع وهمي ز', decisionMakerName: 'مدير وهمي هـ', submittedBy: 'bogus-123' }, { personName: cand.candidateName }); return a.submittedBy === '' && a.submittedByInvalid === true && !api.hgAppealResolveState(a, { outcome: 'rejected', resolutionCategory: 'no_error_found', resolutionReason: 'راجعت سجل الجلسة كاملا بدقة', resolvedBy: 'مراجع وهمي ز', conflictDisclosure: false }, { personName: cand.candidateName }).ok; })());
check('hgAppealState manager path rejects without personName', !api.hgAppealState({ reason: 'technical', reasonText: good, reviewer: 'مراجع وهمي ز', decisionMakerName: 'مدير وهمي هـ' }).ok && !api.hgAppealState({ reason: 'technical', reasonText: good, reviewer: 'مراجع وهمي ز', decisionMakerName: 'مدير وهمي هـ' }, {}).ok);
check('reviewer/maker swap records before/after; plain swap of complete open refused', (() => { const asg = api.hgAppealAssignState(comp.appeal, { reviewer: 'مراجع وهمي ز', decisionMakerName: 'مدير وهمي هـ' }, { personName: cand.candidateName, record: cand, now: plusH(48) }); const plain = api.hgAppealAssignState(asg.appeal, { reviewer: 'مراجع آخر وهمي', decisionMakerName: 'مدير وهمي هـ' }, { personName: cand.candidateName, record: cand, now: plusH(49) }); const documented = api.hgAppealAssignState(asg.appeal, { reviewer: 'مراجع آخر وهمي', decisionMakerName: 'مدير وهمي هـ', swapCategory: 'reviewer_conflict', swapReason: 'أفصح المراجع عن قرابة موثقة بالشخص' }, { personName: cand.candidateName, record: cand, now: plusH(49) }); return asg.ok && !plain.ok && documented.ok && documented.appeal.auditTrail.some((e) => e.event === 'appeal_reviewer_changed' && e.before === 'مراجع وهمي ز' && e.after === 'مراجع آخر وهمي'); })());
check('escalation explicit with reason, extends declared deadline, no unfreeze', (() => { const v = api.hgAppealEscalateState(comp.appeal, { actor: 'مدير وهمي هـ', reasonText: 'تعذر المراجع أسبوعا لظرف موثق' }, { personName: cand.candidateName, now: plusH(300) }); return v.ok && v.appeal.status === 'open' && v.appeal.auditTrail.some((e) => e.event === 'appeal_escalated'); })());
check('incomplete request never downgrades corrupt frozen original', !api.hgAppealRequestState({ submittedBy: 'self' }, { personName: cand.candidateName, record: cand, existing: { status: 'open', reason: 'bogus' }, now: T0 }).ok);
check('candidate + employee complete self request freezes both', api.hgAppealOpen({ ...cand, humanAppeal: api.hgAppealRequestState({ reason: 'question', reasonText: good, submittedBy: 'self' }, { personName: cand.candidateName, record: cand, now: T0 }).appeal }) && api.hgAppealOpen({ ...emp, humanAppeal: api.hgAppealRequestState({ reason: 'process', reasonText: 'قرر مديري المباشر وحده رغم تعارض موثق معي', submittedBy: 'self' }, { personName: emp.employeeName, record: emp, now: T0 }).appeal }));

// --- QA additions ---
check('QA1 legacy employee id matches historical index; actual save patch lands', (() => { const hist = [{ employeeName: 'موظف قديم أ', date: '2026-01-01' }, { employeeName: 'موظف وهمي ب', date: '2026-02-02', completedAt: '2026-02-02T10:00:00Z' }]; const id = api.hgEmployeeLegacyId(hist, { employeeName: 'موظف وهمي ب', date: '2026-02-02', completedAt: '2026-02-02T10:00:00Z' }); const applied = api.hgApplyEmployeePatch(hist, id, { humanAppeal: req.appeal }); const missing = api.hgApplyEmployeePatch(hist, 'legacy-emp--1', { humanAppeal: req.appeal }); return id === 'legacy-emp-1' && applied.ok && applied.next[1].humanAppeal.status === 'requested' && !missing.ok && api.hgEmployeeLegacyId(hist, { employeeName: 'غير موجود أ', date: '2026-03-03' }) === null; })());
check('QA2 EmployeeReportView passes selfMode when not manager; manager addressing separated', src.includes("selfMode={!canPrintManagerReport}") && src.includes('للمدير/المراجع — مراحل الإشعار ومراجعة إجراء القياس') && src.includes('لا تظهر للمرشح/الموظف على جهازه'));
check('QA3 in-flight double-tap guard + reviewer swap guard wired', src.includes('hgAppealInFlightRef') && src.includes('لا إرسال مكرر بنقرتين سريعتين') && src.includes('حارس فعل: لا تبديل لمراجع طعن مفتوح مكتمل'));
check('QA4 corrupt/closed original snapshot before completion keeps resolutionReason/resolvedBy', (() => { const corruptClosed = { reason: 'bogus', reasonText: '', status: 'closed-rejected', reviewer: 'مراجع وهمي ز', decisionMakerName: 'مدير وهمي هـ', resolutionReason: 'سبب حسم أصلي محفوظ هنا', resolvedBy: 'مراجع وهمي ز', submittedBy: 'self', at: T0 }; const v = api.hgAppealCompleteState(corruptClosed, { reason: 'technical', reasonText: good, recoveryReason: 'أصل مغلق فاسد بلا حدث طلب موثق راجعته مع الشخص', recoveryActor: 'مدير وهمي هـ' }, { personName: cand.candidateName, record: cand, now: plusH(5) }); return v.ok && v.appeal.originalSnapshot.resolutionReason.includes('أصلي') && v.appeal.originalSnapshot.resolvedBy === 'مراجع وهمي ز' && v.appeal.auditTrail.some((e) => e.event === 'appeal_original_snapshot'); })());
check('QA5 bidi controls stripped from reasonText', (() => { const v = api.hgAppealRequestState({ reason: 'technical', reasonText: '\u202Eانقطع الاتصال\u2066 عند السؤال العاشر ولم تظهر الأسئلة', submittedBy: 'self' }, { personName: cand.candidateName, record: cand, now: T0 }); return v.appeal.status === 'open' && !/[\u202A-\u202E\u2066-\u2069\u200E\u200F]/.test(v.appeal.reasonText); })());
check('QA6 conflict ack in UI + honest internal-audit/minimum labels', src.includes('إقرار المراجع: لا تعارض مصالح') && src.includes('سجل التدقيق (داخلي بأسماء مكتوبة، لا هوية خادم بعد)') && src.includes('حد أدنى للشرح فقط، لا حكم على صدقه'));
check('UI steps أولاً..رابعاً, full reasons with ✓, live counter, privacy', src.includes('أولاً: اختر فئة سبب مراجعة إجراء القياس') && src.includes('ثانياً: اكتب شرحاً قصيراً محدداً') && src.includes('ثالثاً: أو اطلب مساعدة موثقة') && src.includes('رابعاً: المراجع المستقل وصاحب القرار') && src.includes("draft.reason === r.key ? '✓ '") && src.includes("check.length + '/600 حرف") && src.includes('سبب الطعن المكتوب (للمدير والمراجع فقط)'));
check('audit display arabized incl. closed', api.hgAppealAuditLinesAr(resOk.appeal).includes('حُسم الطعن') && api.hgAppealAuditLinesAr(resOk.appeal).includes('طُلبت مساعدة') && !api.hgAppealAuditLinesAr(resOk.appeal).includes('appeal_'));
check('shared lines hide explanation text', (() => { const l = api.hgAppealLines({ ...cand, humanAppeal: comp.appeal }).join(' '); return !l.includes('انقطع الاتصال') && l.includes('للمراجع والمدير فقط'); })());

// ===== v94-fix review blockers A-F =====
// --- A: help without category is preserved, never lost ---
const helpNoCat = api.hgAppealRequestState({ helpRequested: true, submittedBy: 'self' }, { personName: cand.candidateName, record: cand, now: T0 });
check('A help-no-category saved requested + helpRequested + labelled', helpNoCat.ok && helpNoCat.requested && helpNoCat.appeal.status === 'requested' && helpNoCat.appeal.helpRequested === true && helpNoCat.label.includes('مساعدة مطلوبة تنقص الفئة') && helpNoCat.missing.join(' ').includes('مساعدة مطلوبة تنقص الفئة'));
check('A help-no-category sanitize stays requested (not corrupt/lost)', (() => { const a = api.hgSanitizeAppeal(helpNoCat.appeal, { personName: cand.candidateName, now: plusH(1) }); return a.status === 'requested' && a.helpRequested && !a.corruptStored; })());
check('A help-no-category lines: label + local deadline + remaining, no raw ISO', (() => { const l = api.hgAppealLines({ ...cand, humanAppeal: helpNoCat.appeal }, plusH(1)).join(' '); return l.includes('مساعدة مطلوبة تنقص الفئة') && l.includes('بالتوقيت المحلي') && l.includes('متبقٍ') && !l.includes(T0) && !/T\d\d:\d\d/.test(l); })());
check('A live press preview names the outcome above the button', api.hgAppealPressPreview({ helpRequested: true }, 'request').includes('مساعدة مطلوبة تنقص الفئة') && api.hgAppealPressPreview({ reason: 'technical', reasonText: good }, 'request').includes('لا يتجمد أي أثر إيجابي') && api.hgAppealPressPreview({}, 'request').includes('يُحفظ حقك') && src.includes('hgAppealPressPreview(draft, \'request\')') && src.indexOf('hgAppealPressPreview(draft, \'request\')') < src.indexOf('selfMode ? HG_REVIEW_BUTTON_AR'));
const helpCatDone = api.hgAppealCompleteState(helpNoCat.appeal, { reason: 'access' }, { personName: cand.candidateName, record: cand, now: plusH(10) });
check('A completing help-no-category with category only sends help review', helpCatDone.ok && helpCatDone.appeal.status === 'open' && helpCatDone.appeal.helpRequested && helpCatDone.appeal.auditTrail.some((e) => e.event === 'appeal_help_requested'));
check('A manager counters incomplete/overdue72/help-missing + queue highlight fields', (() => { const counts = api.hgAppealManagerCounts([{ ...cand, humanAppeal: helpNoCat.appeal }, { ...cand, humanAppeal: req.appeal }], plusH(73)); const q = api.hgManagerReviewQueue([{ ...cand, humanAppeal: helpNoCat.appeal }], [], []); return counts.incomplete === 2 && counts.overdue48 === 2 && counts.overdueComplete === 2 && counts.helpMissingCategory === 1 && q.incompleteAppeals === 1 && q.helpMissingCategory === 1 && src.includes('طلبات مراجعة ناقصة محفوظة الحق') && src.includes('متجاوزة مهلة الاستكمال 72 ساعة'); })());
check('A/F exact +72h: completion accepts, closure at exact instant refused, after only', api.hgAppealCompleteState(req.appeal, { reason: 'technical', reasonText: good }, { personName: cand.candidateName, record: cand, now: plusH(72) }).ok
  && !api.hgAppealCloseIncompleteState(req.appeal, { closedBy: 'مدير وهمي هـ', closeReason: 'انتهت المهلة دون شرح محدد من الشخص', notificationAck: true }, { personName: cand.candidateName, now: plusH(72) }).ok
  && api.hgAppealCloseIncompleteState(req.appeal, { closedBy: 'مدير وهمي هـ', closeReason: 'انتهت المهلة دون شرح محدد من الشخص', notificationAck: true }, { personName: cand.candidateName, now: new Date(Date.parse(T0) + 72 * 3600e3 + 60e3).toISOString() }).ok);
check('A incomplete closure needs recorded notification ack; UI disabled-with-reason before deadline', !api.hgAppealCloseIncompleteState(req.appeal, { closedBy: 'مدير وهمي هـ', closeReason: 'انتهت المهلة دون شرح محدد من الشخص' }, { personName: cand.candidateName, now: plusH(49) }).ok
  && src.includes('إقرار إبلاغ مسجل: أُبلغ الشخص') && src.includes('إغلاق النقص معطل قبل انتهاء المهلة') && src.includes('disabled={!incompleteOverdue}'));
check('A escalation: only after 7d, once, actor not person, shown to person with reason+new local deadline', (() => {
  const early = api.hgAppealEscalateState(comp.appeal, { actor: 'مدير وهمي هـ', reasonText: 'تعذر المراجع أسبوعا لظرف موثق' }, { personName: cand.candidateName, now: plusH(100) });
  const byPerson = api.hgAppealEscalateState(comp.appeal, { actor: cand.candidateName, reasonText: 'تعذر المراجع أسبوعا لظرف موثق' }, { personName: cand.candidateName, now: plusH(300) });
  const okEsc = api.hgAppealEscalateState(comp.appeal, { actor: 'مدير وهمي هـ', reasonText: 'تعذر المراجع أسبوعا لظرف موثق' }, { personName: cand.candidateName, now: plusH(300) });
  const second = okEsc.ok && api.hgAppealEscalateState(okEsc.appeal, { actor: 'مدير وهمي هـ', reasonText: 'تعذر آخر موثق للمراجع أيضا' }, { personName: cand.candidateName, now: plusH(500) });
  const lines = okEsc.ok ? api.hgAppealLines({ ...cand, humanAppeal: okEsc.appeal }, plusH(301)).join(' ') : '';
  return !early.ok && !byPerson.ok && okEsc.ok && !second.ok && okEsc.label.includes('تعذر المراجع') && okEsc.label.includes('الموعد الجديد') && okEsc.label.includes('بالتوقيت المحلي') && lines.includes('صُعّد مرة واحدة') && lines.includes('تعذر المراجع') && src.includes('التصعيد معطل قبل تجاوز مهلة 7 أيام');
})());

// --- B: snapshot stores full evidence, tamper-evident, verified ---
const richBase = { ...candBase, depth: 70, consistency: 65, practical: 60, fitScore: 55, axes: { basics: { pct: 80, correct: 8, total: 10 }, tax: { pct: 50, correct: 5, total: 10 } }, humanPlan: { departmentName: 'الحسابات المالية', supervisorName: 'مشرف وهمي ج', backupName: 'بديل وهمي د', managerName: 'مدير وهمي هـ', requiredHours: 2, capacityHours: 4, vacancyConfirmed: true, supervisorQualified: true } };
const rich = { ...richBase, reviewPhase: notifiedPhase('candidate', richBase) };
const richReq = api.hgAppealRequestState({ submittedBy: 'self' }, { personName: cand.candidateName, record: rich, now: T0 });
check('B snapshot stores axes/sections/counters/plan-supervisor in range', richReq.appeal.snapshot.core.axes.basics.pct === 80 && richReq.appeal.snapshot.core.axes.basics.correct === 8 && richReq.appeal.snapshot.core.sections.depth.pct === 70 && richReq.appeal.snapshot.core.counters.resolvedCount === 25 && richReq.appeal.snapshot.core.plan.supervisorName === 'مشرف وهمي ج' && richReq.appeal.snapshot.planFingerprint);
check('B out-of-range values stored null+corrupt flag, never raw/clamped', (() => { const v = api.hgAppealRequestState({ submittedBy: 'self' }, { personName: cand.candidateName, record: (() => { const rb = { ...richBase, overall: 820, axes: { basics: { pct: 150, correct: 99, total: 10 } } }; return { ...rb, reviewPhase: notifiedPhase('candidate', rb) }; })(), now: T0 }); const core = v.appeal.snapshot.core; return core.overall === null && core.overallCorrupt && core.axes.basics.pct === null && core.axes.basics.pctCorrupt && core.axes.basics.correct === null; })());
check('B tampered snapshot core fails sanitize (fingerprint recomputes)', (() => { const t = JSON.parse(JSON.stringify(richReq.appeal)); t.snapshot.core.overall = 99; const a = api.hgSanitizeAppeal(t, { personName: cand.candidateName, now: plusH(1) }); return a.snapshotInvalid && a.corruptStored && a.status === 'open'; })());
check('B complete/assign/resolve reject changed decision/score; plan change reported not rejected', (() => {
  const changedScore = api.hgAppealCompleteState(richReq.appeal, { reason: 'technical', reasonText: good }, { personName: cand.candidateName, record: { ...rich, overall: 41 }, now: plusH(5) });
  const planOnly = api.hgAppealCompleteState(richReq.appeal, { reason: 'technical', reasonText: good }, { personName: cand.candidateName, record: { ...rich, humanPlan: { ...rich.humanPlan, supervisorName: 'مشرف آخر وهمي' } }, now: plusH(5) });
  const asgChanged = planOnly.ok && api.hgAppealAssignState(planOnly.appeal, { reviewer: 'مراجع وهمي ز', decisionMakerName: 'مدير وهمي هـ' }, { personName: cand.candidateName, record: { ...rich, managerDecision: 'انتظار' }, now: plusH(6) });
  const asg = planOnly.ok && api.hgAppealAssignState(planOnly.appeal, { reviewer: 'مراجع وهمي ز', decisionMakerName: 'مدير وهمي هـ' }, { personName: cand.candidateName, record: rich, now: plusH(6) });
  const resChanged = asg.ok && api.hgAppealResolveState(asg.appeal, { outcome: 'rejected', resolutionCategory: 'no_error_found', resolutionReason: 'راجعت سجل الجلسة كاملا بدقة', resolvedBy: 'مراجع وهمي ز', conflictDisclosure: false }, { personName: cand.candidateName, record: { ...rich, decision: 'accept' }, now: plusH(30) });
  return !changedScore.ok && planOnly.ok && planOnly.planChanged === true && !asgChanged.ok && asg.ok && !resChanged.ok;
})());

// --- C: remedy executed + category link ---
check('C category-remedy link enforced', (() => { const base = { outcome: 'accepted', resolutionReason: 'ثبت خطأ بيانات الهوية فعلاً هنا', resolvedBy: 'مراجع وهمي ز', conflictDisclosure: false }; return !api.hgAppealResolveState(assisted.appeal, { ...base, resolutionCategory: 'data_error', remedy: 'equivalent_retest' }, { personName: emp.employeeName, record: emp, now: plusH(30) }).ok && !api.hgAppealResolveState(assisted.appeal, { ...base, resolutionCategory: 'measurement_invalid', remedy: 'data_correction_recalc' }, { personName: emp.employeeName, record: emp, now: plusH(30) }).ok; })());
const cancelFlow = (() => { const r = api.hgAppealRequestState({ reason: 'technical', reasonText: good, submittedBy: 'self' }, { personName: cand.candidateName, record: cand, now: T0 }); const a = api.hgAppealAssignState(r.appeal, { reviewer: 'مراجع وهمي ز', decisionMakerName: 'مدير وهمي هـ' }, { personName: cand.candidateName, record: cand, now: plusH(2) }); return api.hgAppealResolveState(a.appeal, { outcome: 'accepted', resolutionCategory: 'measurement_invalid', resolutionReason: 'ثبت انقطاع الجلسة وضياع بقية الأسئلة', remedy: 'measurement_cancelled', resolvedBy: 'مراجع وهمي ز', conflictDisclosure: false }, { personName: cand.candidateName, record: cand, now: plusH(30) }); })();
check('C cancelled measurement stops any new final from same measurement (gate+override+blocksFinal, wait allowed)', (() => { const rec = { ...cand, managerDecision: null, humanAppeal: cancelFlow.appeal }; const plan = api.hgCandidatePlan(rec); return cancelFlow.ok && plan.appealRemedyBlock && api.hgAppealBlocksFinal(rec) && !api.hgDecisionGate(plan, 'غير مناسب نهائياً').ok && !api.hgDecisionGate(plan, 'مناسب نهائياً').ok && api.hgDecisionGate(plan, 'انتظار').ok && !api.hgValidateOverride({ direction: 'agree', decision: 'مناسب نهائياً', appealRemedyBlock: true }).ok; })());
check('C employee equivalent-retest remedy blocks final too; UI executes retest+clears decision both kinds', (() => { const rec = { ...emp, employeeManagerDecision: null, humanAppeal: resOk.appeal }; const plan = api.hgEmployeePlan(rec, []); return plan.appealRemedyBlock && !api.hgDecisionGate(plan, 'اعتماد بإشراف محدد').ok && api.hgDecisionGate(plan, 'إعادة قياس قبل التوسيع').ok && src.includes('patch.retestAllowed = v.appeal.remedy') && src.includes('patch.employeeManagerDecision = null') && src.includes('patch.managerDecision = null'); })());
check('C data-correction blocks until evidence actually differs from snapshot', (() => { const r = api.hgAppealRequestState({ reason: 'data', reasonText: good, submittedBy: 'self' }, { personName: cand.candidateName, record: rich, now: T0 }); const a = api.hgAppealAssignState(r.appeal, { reviewer: 'مراجع وهمي ز', decisionMakerName: 'مدير وهمي هـ' }, { personName: cand.candidateName, record: rich, now: plusH(2) }); const v = api.hgAppealResolveState(a.appeal, { outcome: 'accepted', resolutionCategory: 'data_error', resolutionReason: 'ثبت خطأ بيانات الهوية فعلاً هنا', remedy: 'data_correction_recalc', resolvedBy: 'مراجع وهمي ز', conflictDisclosure: false }, { personName: cand.candidateName, record: rich, now: plusH(30) }); const same = { ...rich, managerDecision: null, humanAppeal: v.appeal }; const corrected = { ...rich, managerDecision: null, overall: 62, humanAppeal: v.appeal }; return v.ok && api.hgAppealRemedyBlock(same).blocked && !api.hgAppealRemedyBlock(corrected).blocked; })());

// --- D: no audit washing ---
check('D resolve without real chain refused; original_snapshot alone never a submission', (() => {
  const legacy = { reason: 'data', reasonText: good, status: 'open', reviewer: 'مراجع وهمي ز', decisionMakerName: 'مدير وهمي هـ', submittedBy: 'self' };
  const snapOnly = { ...legacy, auditTrail: [{ event: 'appeal_original_snapshot', reason: 'data', reasonText: '', submittedBy: 'self', actor: 'مدير وهمي هـ', at: T0 }] };
  const res = { outcome: 'rejected', resolutionCategory: 'no_error_found', resolutionReason: 'راجعت سجل الجلسة كاملا بدقة', resolvedBy: 'مراجع وهمي ز', conflictDisclosure: false };
  return !api.hgAppealResolveState(legacy, res, { personName: cand.candidateName, record: cand, now: plusH(30) }).ok && !api.hgAppealResolveState(snapOnly, res, { personName: cand.candidateName, record: cand, now: plusH(30) }).ok && api.hgSanitizeAppeal(legacy, { personName: cand.candidateName }).chainMissing === true;
})());
check('D chainMissing confirmation builds real chain, then assign+resolve succeed', (() => {
  const legacy = { reason: 'data', reasonText: good, status: 'open', reviewer: '', decisionMakerName: '', submittedBy: 'self' };
  const noRecovery = api.hgAppealCompleteState(legacy, { reason: 'data', reasonText: good }, { personName: cand.candidateName, record: cand, now: plusH(5) });
  const conf = api.hgAppealCompleteState(legacy, { reason: 'data', reasonText: good, recoveryReason: 'طعن قديم بلا سلسلة موثقة أكده الشخص الآن', recoveryActor: 'مدير وهمي هـ' }, { personName: cand.candidateName, record: cand, now: plusH(5) });
  const asg = conf.ok && api.hgAppealAssignState(conf.appeal, { reviewer: 'مراجع وهمي ز', decisionMakerName: 'مدير وهمي هـ' }, { personName: cand.candidateName, record: cand, now: plusH(6) });
  const res = asg.ok && api.hgAppealResolveState(asg.appeal, { outcome: 'rejected', resolutionCategory: 'no_error_found', resolutionReason: 'راجعت سجل الجلسة كاملا بدقة', resolvedBy: 'مراجع وهمي ز', conflictDisclosure: false }, { personName: cand.candidateName, record: cand, now: plusH(30) });
  return !noRecovery.ok && conf.ok && conf.appeal.auditTrail.some((e) => e.event === 'appeal_recovery_recorded') && conf.appeal.auditTrail.some((e) => e.event === 'appeal_completed') && res.ok && api.hgSanitizeAppeal(res.appeal, { personName: cand.candidateName }).status === 'closed-rejected';
})());
check('D forged closed: fingerprint mismatch / resolvedAt mismatch / out-of-order / late-no-escalation invalid', (() => {
  const base = JSON.parse(JSON.stringify(cancelFlow.appeal));
  const fpBad = JSON.parse(JSON.stringify(base)); fpBad.auditTrail[0].snapshotFingerprint = 'deadbeef00';
  const atBad = JSON.parse(JSON.stringify(base)); atBad.resolvedAt = plusH(31);
  const orderBad = JSON.parse(JSON.stringify(base)); orderBad.auditTrail.reverse();
  const lateBad = JSON.parse(JSON.stringify(base)); const lateAt = plusH(24 * 9); lateBad.resolvedAt = lateAt; lateBad.auditTrail = lateBad.auditTrail.map((e) => e.event === 'appeal_resolved' ? { ...e, at: lateAt } : e);
  return [fpBad, atBad, orderBad, lateBad].every((a) => { const s = api.hgSanitizeAppeal(a, { personName: cand.candidateName }); return s.status === 'open' && s.invalidStored; });
})());
check('D late resolve transition refused until recorded escalation, then succeeds', (() => {
  const r = api.hgAppealRequestState({ reason: 'technical', reasonText: good, submittedBy: 'self' }, { personName: cand.candidateName, record: cand, now: T0 });
  const a = api.hgAppealAssignState(r.appeal, { reviewer: 'مراجع وهمي ز', decisionMakerName: 'مدير وهمي هـ' }, { personName: cand.candidateName, record: cand, now: plusH(2) });
  const res = { outcome: 'rejected', resolutionCategory: 'no_error_found', resolutionReason: 'راجعت سجل الجلسة كاملا بدقة', resolvedBy: 'مراجع وهمي ز', conflictDisclosure: false };
  const late = api.hgAppealResolveState(a.appeal, res, { personName: cand.candidateName, record: cand, now: plusH(24 * 9) });
  const esc = api.hgAppealEscalateState(a.appeal, { actor: 'مدير وهمي هـ', reasonText: 'تعذر المراجع أسبوعا لظرف موثق' }, { personName: cand.candidateName, now: plusH(24 * 9) });
  const after = esc.ok && api.hgAppealResolveState(esc.appeal, res, { personName: cand.candidateName, record: cand, now: plusH(24 * 10) });
  return !late.ok && esc.ok && after.ok && api.hgSanitizeAppeal(after.appeal, { personName: cand.candidateName }).status === 'closed-rejected';
})());
check('D 600 cap in sanitize even with help (request stays requested, stored open corrupt)', (() => {
  const long = good + ' ' + 'تفاصيل محددة إضافية '.repeat(40);
  const v = api.hgAppealRequestState({ reason: 'access', reasonText: long, helpRequested: true, submittedBy: 'self' }, { personName: cand.candidateName, record: cand, now: T0 });
  const stored = api.hgSanitizeAppeal({ reason: 'access', reasonText: long, helpRequested: true, status: 'open', submittedBy: 'self' }, { personName: cand.candidateName });
  return v.requested && v.appeal.status === 'requested' && api.hgSanitizeAppeal(v.appeal, { personName: cand.candidateName, now: plusH(1) }).reasonTextTooLong === true && stored.corruptStored === true;
})());
check('D corrupt original stale/no-time completion needs recorded recovery, no pass after years', (() => {
  const stale = { status: 'open', reason: 'bogus', reasonText: '', submittedBy: 'self', auditTrail: [{ event: 'appeal_requested', reason: '', reasonText: '', submittedBy: 'self', actor: cand.candidateName, at: '2020-01-01T10:00:00.000Z' }] };
  const noRec = api.hgAppealCompleteState(stale, { reason: 'technical', reasonText: good }, { personName: cand.candidateName, record: cand, now: T0 });
  const withRec = api.hgAppealCompleteState(stale, { reason: 'technical', reasonText: good, recoveryReason: 'أصل قديم فاسد راجعته مع الشخص الآن', recoveryActor: 'مدير وهمي هـ' }, { personName: cand.candidateName, record: cand, now: T0 });
  return !noRec.ok && withRec.ok && withRec.appeal.auditTrail.some((e) => e.event === 'appeal_recovery_recorded');
})());

// --- E: actor=writer, audit cap recovery, bidi ---
check('E/B1 manager writing for person assisted+assistedBy or refused; actor is writer', (() => {
  const noAssist = api.hgAppealRequestState({ reason: 'technical', reasonText: good, submittedBy: 'manager', actor: 'مدير وهمي هـ' }, { personName: cand.candidateName, record: cand, now: T0 });
  const assistedReq = api.hgAppealRequestState({ reason: 'technical', reasonText: good, submittedBy: 'manager', actor: 'مدير وهمي هـ', assistedBy: 'مساعد وهمي ك' }, { personName: cand.candidateName, record: cand, now: T0 });
  const selfReq = api.hgAppealRequestState({ reason: 'technical', reasonText: good, submittedBy: 'self' }, { personName: cand.candidateName, record: cand, now: T0 });
  const mgrCompleteNoAssist = api.hgAppealCompleteState(req.appeal, { reason: 'technical', reasonText: good, byManager: true }, { personName: cand.candidateName, record: cand, now: plusH(5) });
  const mgrComplete = api.hgAppealCompleteState(req.appeal, { reason: 'technical', reasonText: good, byManager: true, assistedBy: 'مساعد وهمي ك' }, { personName: cand.candidateName, record: cand, now: plusH(5) });
  return !noAssist.ok && assistedReq.ok && assistedReq.appeal.assistedExplanation && assistedReq.appeal.auditTrail.every((e) => e.actor === 'مساعد وهمي ك' && e.assisted) && selfReq.appeal.auditTrail.every((e) => e.actor === cand.candidateName) && !mgrCompleteNoAssist.ok && mgrComplete.ok && mgrComplete.appeal.auditTrail[1].actor === 'مساعد وهمي ك';
})());
check('E/B2 audit cap: no append past cap, explicit archive recovery, then work continues', (() => {
  const padded = { ...comp.appeal, auditTrail: [...comp.appeal.auditTrail, ...Array.from({ length: 38 }, (_, i) => ({ event: 'appeal_reviewer_assigned', reason: 'technical', reasonText: '', submittedBy: 'self', actor: 'مدير وهمي هـ', at: plusH(48 + i), before: '', after: 'مراجع وهمي ز' }))] };
  const asg = api.hgAppealAssignState(padded, { reviewer: 'مراجع وهمي ز', decisionMakerName: 'مدير وهمي هـ' }, { personName: cand.candidateName, record: cand, now: plusH(100) });
  const rec = api.hgAppealAuditRecoverState(padded, { actor: 'مدير وهمي هـ', reasonText: 'بلغ سجل التدقيق حده وأرشفته محفوظا' }, { personName: cand.candidateName, now: plusH(101) });
  const asgAfter = rec.ok && api.hgAppealAssignState(rec.appeal, { reviewer: 'مراجع وهمي ز', decisionMakerName: 'مدير وهمي هـ' }, { personName: cand.candidateName, record: cand, now: plusH(102) });
  return padded.auditTrail.length === 40 && !asg.ok && asg.auditFull && rec.ok && rec.appeal.auditArchive.length === 40 && rec.appeal.auditTrail.length === 1 && rec.appeal.auditTrail[0].event === 'appeal_audit_recovered' && asgAfter.ok && api.hgSanitizeAppeal(asgAfter.appeal, { personName: cand.candidateName }).status === 'open';
})());
check('E/B2 assign/escalate check auditCorrupt; recovery quarantines forged, real chain still resolves', (() => {
  const forged = { ...assisted.appeal, auditTrail: [...assisted.appeal.auditTrail, { event: 'appeal_forged_event', at: plusH(4), actor: 'مراجع وهمي ز' }] };
  const asg = api.hgAppealAssignState(forged, { reviewer: 'مراجع وهمي ز', decisionMakerName: 'مدير وهمي هـ' }, { personName: emp.employeeName, record: emp, now: plusH(5) });
  const esc = api.hgAppealEscalateState(forged, { actor: 'مدير وهمي هـ', reasonText: 'تعذر المراجع أسبوعا لظرف موثق' }, { personName: emp.employeeName, now: plusH(300) });
  const rec = api.hgAppealAuditRecoverState(forged, { actor: 'مدير وهمي هـ', reasonText: 'حدث مزور في التدقيق عزلته بالأرشفة' }, { personName: emp.employeeName, now: plusH(6) });
  const res = rec.ok && api.hgAppealResolveState(rec.appeal, { outcome: 'accepted', resolutionCategory: 'process_breach', resolutionReason: 'ثبت غياب ترتيبات الوصول الموثقة يوم الجلسة', remedy: 'equivalent_retest', resolvedBy: 'مراجع وهمي ز', conflictDisclosure: false }, { personName: emp.employeeName, record: emp, now: plusH(30) });
  return !asg.ok && !esc.ok && rec.ok && rec.appeal.auditArchive.some((e) => e.corruptEntry) && res.ok;
})());
check('E/B3 bidi/format stripped from names, actors, closeReason, reasonText', (() => {
  const bidi = /[\u202A-\u202E\u2066-\u2069\u2060\u200B\uFEFF]/;
  const v = api.hgAppealRequestState({ reason: 'technical', reasonText: '\u202Eانقطع\u2060 الاتصال\u200B عند السؤال العاشر\uFEFF ولم تظهر الأسئلة\u2066', submittedBy: 'self' }, { personName: cand.candidateName, record: cand, now: T0 });
  const asg = api.hgAppealAssignState(v.appeal, { reviewer: '\u202Eمراجع وهمي ز\u2060', decisionMakerName: 'مدير وهمي هـ\u200B' }, { personName: cand.candidateName, record: cand, now: plusH(2) });
  const closedInc = api.hgAppealCloseIncompleteState(req.appeal, { closedBy: '\u202Eمدير وهمي هـ', closeReason: '\u2066انتهت المهلة دون شرح محدد من الشخص\uFEFF', notificationAck: true }, { personName: cand.candidateName, now: plusH(73) });
  const stored = api.hgSanitizeAppeal({ reason: 'technical', reasonText: good, status: 'open', submittedBy: 'self', reviewer: '\u202Eمراجع وهمي ز', decisionMakerName: 'مدير وهمي هـ', auditTrail: [{ event: 'appeal_submitted', reason: 'technical', reasonText: good, submittedBy: 'self', actor: '\u2060' + cand.candidateName + '\u200B', at: T0 }] }, { personName: cand.candidateName });
  return v.ok && !bidi.test(v.appeal.reasonText) && asg.ok && !bidi.test(asg.appeal.reviewer) && !bidi.test(asg.appeal.decisionMakerName) && closedInc.ok && !bidi.test(closedInc.appeal.closeReason) && !bidi.test(closedInc.appeal.closedBy) && !bidi.test(closedInc.appeal.auditTrail[1].closeReason) && !bidi.test(stored.reviewer) && !bidi.test(stored.auditTrail[0].actor);
})());

// --- F ---
check('F requested without appeal_requested event or future time = corrupt marked', (() => {
  const noEvent = { ...req.appeal, auditTrail: [] };
  const a = api.hgSanitizeAppeal(noEvent, { personName: cand.candidateName, now: plusH(1) });
  const future = api.hgSanitizeAppeal(req.appeal, { personName: cand.candidateName, now: '2026-12-13T10:00:00.000Z' });
  return a.corruptStored && a.status === 'open' && a.requestedCorruptReasons.join(' ').includes('appeal_requested') && future.corruptStored && future.requestedCorruptReasons.join(' ').includes('المستقبل');
})());
check('F resolve requires personName; no assign for corrupt-incomplete', !api.hgAppealResolveState(assisted.appeal, { outcome: 'rejected', resolutionCategory: 'no_error_found', resolutionReason: 'راجعت سجل الجلسة كاملا بدقة', resolvedBy: 'مراجع وهمي ز', conflictDisclosure: false }, { record: emp, now: plusH(30) }).ok
  && !api.hgAppealAssignState({ status: 'open', reason: 'bogus' }, { reviewer: 'مراجع وهمي ز', decisionMakerName: 'مدير وهمي هـ' }, { personName: cand.candidateName, record: cand, now: plusH(2) }).ok);
check('F corrupt submittedBy at creation marked not whitened; reasoned correction sends review', (() => {
  const v = api.hgAppealRequestState({ reason: 'technical', reasonText: good, submittedBy: 'bogus-123' }, { personName: cand.candidateName, record: cand, now: T0 });
  const noReason = v.ok && api.hgAppealCorrectSubmittedByState(v.appeal, { submittedBy: 'self', actor: 'مدير وهمي هـ' }, { personName: cand.candidateName, now: plusH(2) });
  const fixed = v.ok && api.hgAppealCorrectSubmittedByState(v.appeal, { submittedBy: 'self', actor: 'مدير وهمي هـ', correctionReason: 'تحققنا من الشخص أنه قدمه بنفسه' }, { personName: cand.candidateName, now: plusH(2) });
  return v.ok && v.requested && v.appeal.submittedBy === '' && v.appeal.submittedByInvalid === true && !noReason.ok && fixed.ok && fixed.appeal.status === 'open' && fixed.appeal.submittedBy === 'self' && api.hgSanitizeAppeal(fixed.appeal, { personName: cand.candidateName }).status === 'open';
})());
check('F submittedBy correction in assign needs reason', (() => {
  const openInvalid = { ...comp.appeal, submittedBy: '', submittedByInvalid: true };
  const noReason = api.hgAppealAssignState(openInvalid, { reviewer: 'مراجع وهمي ز', decisionMakerName: 'مدير وهمي هـ', submittedBy: 'self' }, { personName: cand.candidateName, record: cand, now: plusH(50) });
  const withReason = api.hgAppealAssignState(openInvalid, { reviewer: 'مراجع وهمي ز', decisionMakerName: 'مدير وهمي هـ', submittedBy: 'self', swapReason: 'تحققنا من الشخص أنه قدمه بنفسه' }, { personName: cand.candidateName, record: cand, now: plusH(50) });
  return !noReason.ok && withReason.ok && withReason.appeal.submittedBy === 'self';
})());
check('F closed-incomplete verifies closedBy + event reason/ack', (() => {
  const closedInc = api.hgAppealCloseIncompleteState(req.appeal, { closedBy: 'مدير وهمي هـ', closeReason: 'انتهت المهلة دون شرح محدد من الشخص', notificationAck: true }, { personName: cand.candidateName, now: plusH(73) });
  const byMismatch = { ...closedInc.appeal, closedBy: 'شخص آخر تماما' };
  const reasonMismatch = JSON.parse(JSON.stringify(closedInc.appeal)); reasonMismatch.auditTrail[1].closeReason = 'سبب مختلف تماما عن المسجل';
  const noAck = JSON.parse(JSON.stringify(closedInc.appeal)); delete noAck.auditTrail[1].notificationAck;
  return closedInc.ok && api.hgSanitizeAppeal(closedInc.appeal, { personName: cand.candidateName }).status === 'closed-incomplete'
    && [byMismatch, reasonMismatch, noAck].every((a) => api.hgSanitizeAppeal(a, { personName: cand.candidateName }).corruptStored === true);
})());
check('UI wiring: recovery/correction/ack/escalation-disabled/counters present', src.includes('استرداد سجل التدقيق الصريح') && src.includes('تصحيح مصدر التقديم بسبب مسجل') && src.includes('audit-recover') && src.includes('correct-submitted') && src.includes('disabled={!escalationDue}'));


check('mixed writers: manager-registered help-no-category completed by person keeps sound chain', (() => { const reg = api.hgAppealRequestState({ helpRequested: true, submittedBy: 'manager', assistedBy: 'مساعد وهمي ك' }, { personName: cand.candidateName, record: cand, now: T0 }); const done = reg.ok && api.hgAppealCompleteState(reg.appeal, { reason: 'access' }, { personName: cand.candidateName, record: cand, now: plusH(5) }); return reg.ok && reg.requested && done.ok && api.hgAppealChain(done.appeal, cand.candidateName).ok && api.hgSanitizeAppeal(done.appeal, { personName: cand.candidateName }).status === 'open'; })());
check('wait-save cannot change frozen manager decision during appeal (static)', src.includes('لا يتغير قرار المدير المجمد في نسخة الطلب'));

// ===== v94 re-attack blockers 1-9 + phases/legal/QA =====
const clone = (x) => JSON.parse(JSON.stringify(x));
const openAsg = (() => { const r = api.hgAppealRequestState({ reason: 'technical', reasonText: good, submittedBy: 'self' }, { personName: cand.candidateName, record: cand, now: T0 }); const a = api.hgAppealAssignState(r.appeal, { reviewer: 'مراجع وهمي ز', decisionMakerName: 'مدير وهمي هـ' }, { personName: cand.candidateName, record: cand, now: plusH(2) }); return a.appeal; })();
check('R1 wait/retest save cannot change frozen null decision; positive during requested allowed', src.includes("MANAGER_DECISION_LABEL(h.managerDecision || '') !== v") && src.includes("(result.employeeManagerDecision || '') !== v") && !src.includes("v === 'انتظار' && h.managerDecision") && api.hgAppealSnapshotCheck(req.appeal, { ...cand, managerDecision: 'مناسب نهائياً' }).positiveSuperseded === true && api.hgAppealSnapshotCheck(req.appeal, { ...cand, managerDecision: 'مناسب نهائياً' }).ok && !api.hgAppealSnapshotCheck(req.appeal, { ...cand, managerDecision: 'انتظار' }).ok);
check('R2 snapshot check compares id/date/fingerprintCode', (() => { const base0 = { ...candBase, fingerprint: { code: 'FP-1' } }; const base = { ...base0, reviewPhase: notifiedPhase('candidate', base0) }; const r = api.hgAppealRequestState({ submittedBy: 'self' }, { personName: cand.candidateName, record: base, now: T0 }); return r.ok && api.hgAppealSnapshotCheck(r.appeal, base).ok && !api.hgAppealSnapshotCheck(r.appeal, { ...base, id: 'cand-other' }).ok && !api.hgAppealSnapshotCheck(r.appeal, { ...base, date: '2026-12-11' }).ok && !api.hgAppealSnapshotCheck(r.appeal, { ...base, fingerprint: { code: 'FP-2' } }).ok; })());
check('R3 resolve checks reviewerInvalid + maker/reviewer name validity', (() => { const res = { outcome: 'rejected', resolutionCategory: 'no_error_found', resolutionReason: 'راجعت سجل الجلسة كاملا بدقة', resolvedBy: 'مراجع وهمي ز', conflictDisclosure: false }; const badMaker = { ...clone(openAsg), decisionMakerName: '11 22' }; const badReviewer = { ...clone(openAsg), reviewer: 'س ص' }; return !api.hgAppealResolveState({ ...clone(openAsg), reviewerInvalid: true }, res, { personName: cand.candidateName, record: cand, now: plusH(30) }).ok && !api.hgAppealResolveState(badMaker, res, { personName: cand.candidateName, record: cand, now: plusH(30) }).ok && !api.hgAppealResolveState(badReviewer, { ...res, resolvedBy: 'س ص' }, { personName: cand.candidateName, record: cand, now: plusH(30) }).ok; })());
check('R4 escalate on corrupt/invalid refused; prior escalation is not recovery', (() => {
  const esc = { actor: 'مدير وهمي هـ', reasonText: 'تعذر المراجع أسبوعا لظرف موثق' };
  const corrupt = { ...clone(openAsg), auditTrail: [...clone(openAsg).auditTrail, { event: 'appeal_forged_event', at: plusH(3), actor: 'مراجع وهمي ز' }] };
  const stale = { status: 'open', reason: 'bogus', reasonText: '', submittedBy: 'self', auditTrail: [{ event: 'appeal_requested', reason: '', reasonText: '', submittedBy: 'self', actor: cand.candidateName, at: '2020-01-01T10:00:00.000Z' }, { event: 'appeal_escalated', reason: '', reasonText: 'تعذر المراجع أسبوعا لظرف موثق', submittedBy: 'self', actor: 'مدير وهمي هـ', at: '2020-01-10T10:00:00.000Z', newDeadline: '2020-01-17T10:00:00.000Z' }] };
  return !api.hgAppealEscalateState(corrupt, esc, { personName: cand.candidateName, now: plusH(300) }).ok
    && !api.hgAppealEscalateState({ status: 'open', reason: 'bogus' }, esc, { personName: cand.candidateName, now: plusH(300) }).ok
    && !api.hgAppealCompleteState(stale, { reason: 'technical', reasonText: good }, { personName: cand.candidateName, record: cand, now: T0 }).ok;
})());
check('R5 chain read: escalated actor/reason/after-deadline/newDeadline<=at+7d', (() => {
  const late = api.hgAppealEscalateState(openAsg, { actor: 'مدير وهمي هـ', reasonText: 'تعذر المراجع أسبوعا لظرف موثق' }, { personName: cand.candidateName, now: plusH(24 * 9) }).appeal;
  const byPerson = clone(late); byPerson.auditTrail = byPerson.auditTrail.map((e) => e.event === 'appeal_escalated' ? { ...e, actor: cand.candidateName } : e); byPerson.escalatedBy = cand.candidateName;
  const badReason = clone(late); badReason.auditTrail = badReason.auditTrail.map((e) => e.event === 'appeal_escalated' ? { ...e, reasonText: 'عام' } : e); badReason.escalationReason = 'عام';
  const tooFar = clone(late); tooFar.auditTrail = tooFar.auditTrail.map((e) => e.event === 'appeal_escalated' ? { ...e, newDeadline: plusH(24 * 30) } : e); tooFar.resolveDeadline = plusH(24 * 30);
  const early = clone(late); early.auditTrail = early.auditTrail.map((e) => e.event === 'appeal_escalated' ? { ...e, at: plusH(24), newDeadline: plusH(24 * 8) } : e); early.escalatedAt = plusH(24); early.resolveDeadline = plusH(24 * 8);
  return api.hgAppealChain(late, cand.candidateName).ok && [byPerson, badReason, tooFar, early].every((a) => !api.hgAppealChain(a, cand.candidateName).ok);
})());
check('R5 chain read: top reason/text/reviewer/maker bound to last events', (() => {
  const cases = [
    { ...clone(openAsg), reason: 'data' },
    { ...clone(openAsg), reasonText: 'شرح مختلف تماما عن المسجل في الحدث' },
    { ...clone(openAsg), reviewer: 'مراجع آخر وهمي' },
    { ...clone(openAsg), decisionMakerName: 'مدير آخر وهمي' },
    { ...clone(openAsg), reviewer: 'مراجع وهمي ز', auditTrail: clone(openAsg).auditTrail.filter((e) => e.event !== 'appeal_reviewer_assigned') },
  ];
  return api.hgAppealChain(openAsg, cand.candidateName).ok && cases.every((a) => !api.hgAppealChain(a, cand.candidateName).ok);
})());
check('R5 chain read: actors vs submittedBy/assisted; duplicates; resolved-in-open; requested reviewer; assistedExplanation event', (() => {
  const dupReq = clone(openAsg); dupReq.auditTrail = [dupReq.auditTrail[0], { ...dupReq.auditTrail[0], at: plusH(1) }, ...dupReq.auditTrail.slice(1)];
  const dupSubmit = clone(openAsg); dupSubmit.auditTrail = [...dupSubmit.auditTrail.slice(0, 2), { ...dupSubmit.auditTrail[1], at: plusH(1) }, ...dupSubmit.auditTrail.slice(2)];
  const resolvedInOpen = clone(openAsg); resolvedInOpen.auditTrail = [...resolvedInOpen.auditTrail, { event: 'appeal_resolved', reason: 'technical', reasonText: good, submittedBy: 'self', actor: 'مراجع وهمي ز', at: plusH(30), outcome: 'rejected', resolutionCategory: 'no_error_found', resolutionReason: 'راجعت سجل الجلسة كاملا بدقة', conflictDisclosure: false, snapshotFingerprint: openAsg.snapshot.fingerprint }];
  const reqReviewer = clone(req.appeal); reqReviewer.auditTrail = [{ ...reqReviewer.auditTrail[0], reviewer: 'مراجع وهمي ز' }];
  const reqTopReviewer = { ...clone(req.appeal), reviewer: 'مراجع وهمي ز' };
  const fakeAssisted = { ...clone(openAsg), assistedExplanation: true };
  const wrongActor = clone(openAsg); wrongActor.auditTrail = wrongActor.auditTrail.map((e) => e.event === 'appeal_submitted' ? { ...e, actor: 'شخص آخر وهمي' } : e);
  return [dupReq, dupSubmit, resolvedInOpen, fakeAssisted, wrongActor].every((a) => !api.hgAppealChain(a, cand.candidateName).ok)
    && api.hgSanitizeAppeal(reqReviewer, { personName: cand.candidateName, now: plusH(1) }).corruptStored === true
    && api.hgSanitizeAppeal(reqTopReviewer, { personName: cand.candidateName, now: plusH(1) }).corruptStored === true
    && api.hgSanitizeAppeal(resolvedInOpen, { personName: cand.candidateName }).chainReasons.join(' ').includes('حسم سابق');
})());
check('R6 over-600 with help: completion rejected, original preserved, no truncation', (() => {
  const long = good + ' ' + 'تفاصيل محددة إضافية '.repeat(40);
  const v = api.hgAppealRequestState({ reason: 'access', reasonText: long, helpRequested: true, submittedBy: 'self' }, { personName: cand.candidateName, record: cand, now: T0 });
  const done = v.ok && api.hgAppealCompleteState(v.appeal, { reason: 'access' }, { personName: cand.candidateName, record: cand, now: plusH(5) });
  const draftLong = api.hgAppealCompleteState(req.appeal, { reason: 'access', reasonText: long, helpRequested: true }, { personName: cand.candidateName, record: cand, now: plusH(5) });
  return v.ok && v.appeal.reasonText.length > 600 && !done.ok && done.errors.join(' ').includes('لا اقتطاع صامت') && !draftLong.ok;
})());
check('R7 assistedBy never reviewer/maker/resolver; corrupt source actor neutral', (() => {
  const assistedReq = api.hgAppealRequestState({ reason: 'technical', reasonText: good, submittedBy: 'manager', actor: 'مدير وهمي هـ', assistedBy: 'مساعد وهمي ك' }, { personName: cand.candidateName, record: cand, now: T0 });
  const asReviewer = assistedReq.ok && api.hgAppealAssignState(assistedReq.appeal, { reviewer: 'مساعد وهمي ك', decisionMakerName: 'مدير وهمي هـ' }, { personName: cand.candidateName, record: cand, now: plusH(2) });
  const asMaker = assistedReq.ok && api.hgAppealAssignState(assistedReq.appeal, { reviewer: 'مراجع وهمي ز', decisionMakerName: 'مساعد وهمي ك' }, { personName: cand.candidateName, record: cand, now: plusH(2) });
  const corruptSrc = api.hgAppealRequestState({ reason: 'technical', reasonText: good, submittedBy: 'bogus-123' }, { personName: cand.candidateName, record: cand, now: T0 });
  return assistedReq.ok && assistedReq.appeal.assistedBy === 'مساعد وهمي ك' && !asReviewer.ok && !asMaker.ok
    && corruptSrc.ok && corruptSrc.appeal.auditTrail[0].actor === 'مصدر تقديم فاسد موسوم' && corruptSrc.appeal.auditTrail[0].actor !== cand.candidateName;
})());
check('R8 auditArchiveCorrupt blocks transitions; recovery over 5000 rejected honestly', (() => {
  const archiveBad = { ...clone(openAsg), auditArchive: [{ event: 'appeal_forged_event', at: T0, actor: 'مراجع وهمي ز' }] };
  const asg = api.hgAppealAssignState(archiveBad, { reviewer: 'مراجع آخر وهمي', decisionMakerName: 'مدير وهمي هـ', swapCategory: 'reviewer_conflict', swapReason: 'أفصح المراجع عن قرابة موثقة بالشخص' }, { personName: cand.candidateName, record: cand, now: plusH(5) });
  const esc = api.hgAppealEscalateState(archiveBad, { actor: 'مدير وهمي هـ', reasonText: 'تعذر المراجع أسبوعا لظرف موثق' }, { personName: cand.candidateName, now: plusH(300) });
  const huge = { ...clone(openAsg), auditArchive: Array.from({ length: 5001 }, (_, i) => ({ event: 'appeal_reviewer_assigned', reason: 'technical', reasonText: '', submittedBy: 'self', actor: 'مدير وهمي هـ', at: plusH(i % 100), after: 'مراجع وهمي ز' })) };
  const rec = api.hgAppealAuditRecoverState(huge, { actor: 'مدير وهمي هـ', reasonText: 'أرشيف ضخم يحتاج تقسيما موثقا' }, { personName: cand.candidateName, now: plusH(400) });
  return api.hgSanitizeAppeal(archiveBad, { personName: cand.candidateName }).auditArchiveCorrupt === true && !asg.ok && !esc.ok && !rec.ok && rec.errors.join(' ').includes('500') && rec.errors.join(' ').includes('لا اقتطاع');
})());
check('R9 invisible set unified with hgNormName (206A-206F,180E,00AD,034F,200C/D,2061-2064,FFF9-FFFB,tags)', (() => {
  const chars = ['\u206A', '\u206F', '\u180E', '\u00AD', '\u034F', '\u200C', '\u200D', '\u2061', '\u2064', '\uFFF9', '\uFFFB', '\u{E0001}', '\u{E0020}', '\u{E007F}', '\uFE0F'];
  return chars.every((ch) => api.hgAppealCleanText('مراجع' + ch + ' وهمي') === 'مراجع وهمي' && !api.hgNormName('مراجع' + ch + ' وهمي').includes(ch));
})());

// --- phases ---
const awaitingCand = { ...cand, reviewPhase: api.hgPhaseInitial('candidate', cand.completedAt, cand) };
check('PHASE receipt only before notification: request refused, manager register does not burn', (() => {
  const self = api.hgAppealRequestState({ reason: 'technical', reasonText: good, submittedBy: 'self' }, { personName: cand.candidateName, record: awaitingCand, kind: 'candidate', now: T0 });
  const mgr = api.hgAppealRequestState({ reason: 'technical', reasonText: good, submittedBy: 'manager', actor: 'مدير وهمي هـ', assistedBy: 'مساعد وهمي ك' }, { personName: cand.candidateName, record: awaitingCand, kind: 'candidate', now: T0 });
  return !self.ok && !mgr.ok && api.hgPhaseInfo(awaitingCand, T0).phase === 'completed-awaiting-notification' && awaitingCand.reviewPhase.receiptNumber.startsWith('إيصال-') && !!awaitingCand.reviewPhase.notificationDueAt && !!awaitingCand.reviewPhase.notificationMaxAt;
})());
check('PHASE notify freezes snapshot, window from receipt evidence not sending, renotify resets, reminder 48h', (() => {
  const noDecision = api.hgPhaseNotifyState({ ...awaitingCand, managerDecision: null }, { actor: 'مدير وهمي هـ' }, { kind: 'candidate', now: T0 });
  const delay = api.hgPhaseDelayState({ ...awaitingCand, managerDecision: null }, { actor: 'مدير وهمي هـ', reasonText: 'مراجعة الشركة لم تكتمل بعد داخليا' }, { kind: 'candidate', now: T0 });
  const notified = api.hgPhaseNotifyState(awaitingCand, { actor: 'مدير وهمي هـ' }, { kind: 'candidate', now: T0 });
  const rec1 = { ...awaitingCand, reviewPhase: notified.reviewPhase };
  const receiptNoEvidence = api.hgPhaseReceiptState(rec1, {}, { kind: 'candidate', now: plusH(24) });
  const receipt = notified.ok && api.hgPhaseReceiptState(rec1, { actor: 'مدير وهمي هـ', channel: 'واتساب مسجل', ackRef: 'ack-ref-009' }, { kind: 'candidate', now: plusH(24) });
  const rec2 = { ...awaitingCand, reviewPhase: receipt.reviewPhase };
  const renotifyNoReason = api.hgPhaseNotifyState(rec2, { actor: 'مدير وهمي هـ' }, { kind: 'candidate', now: plusH(30) });
  const renotify = api.hgPhaseNotifyState(rec2, { actor: 'مدير وهمي هـ', reasonText: 'أعدنا الإشعار لقناة الشخص الموثقة' }, { kind: 'candidate', now: plusH(30) });
  const info = api.hgPhaseInfo(rec2, plusH(24 + 24 * 6));
  return !noDecision.ok && delay.ok && delay.label.includes('لا قرار بعد') && notified.ok && !!notified.reviewPhase.notificationSnapshot.fingerprint
    && !receiptNoEvidence.ok && receipt.ok && receipt.reviewPhase.reviewWindowEndsAt === plusH(24 + 24 * 7)
    && !renotifyNoReason.ok && renotify.ok && renotify.reviewPhase.receiptAt === '' && renotify.reviewPhase.reviewWindowEndsAt === ''
    && info.phase === 'notified-review-window' && info.phaseAr.includes('نافذة') && info.reminderDue === true;
})());
check('PHASE expired window refused except documented recovery or preserved incident', (() => {
  const expiredRec = { ...cand, reviewPhase: notifiedPhase('candidate', candBase, { completedAt: '2026-11-25T10:00:00.000Z', dueAt: '2026-11-30T10:00:00.000Z', maxAt: '2026-12-02T10:00:00.000Z', notifiedAt: '2026-11-30T09:00:00.000Z', receiptAt: '2026-12-01T10:00:00.000Z' }) };
  const plain = api.hgAppealRequestState({ submittedBy: 'self' }, { personName: cand.candidateName, record: expiredRec, kind: 'candidate', now: T0 });
  const recovered = api.hgAppealRequestState({ submittedBy: 'self', windowRecoveryReason: 'تأخر وصول الإشعار لقناة الشخص موثقا', windowRecoveryActor: 'مدير وهمي هـ' }, { personName: cand.candidateName, record: expiredRec, kind: 'candidate', now: T0 });
  return api.hgPhaseInfo(expiredRec, T0).phase === 'expired' && !plain.ok && recovered.ok && recovered.appeal.auditTrail.some((e) => e.event === 'appeal_window_recovered');
})());
check('PHASE request opens for every notified person; wait/archived/wrong-type/empty refused', (() => {
  const mk = (base, patch, kind) => { const b = { ...base, ...patch }; const rec = { ...b, reviewPhase: notifiedPhase(kind || 'candidate', b) }; return api.hgAppealRequestState({ reason: 'technical', reasonText: good, submittedBy: 'self' }, { personName: cand.candidateName, record: rec, kind: kind || 'candidate', now: T0 }); };
  return mk(candBase, { managerDecision: 'مناسب نهائياً' }).ok && !mk(candBase, { managerDecision: 'انتظار' }).ok
    && mk(candBase, { managerDecision: null, exited: true, measured: false }).ok && !mk(candBase, { archived: true }).ok
    && mk(candBase, { managerDecision: null, resolvedCount: 3, measurementComplete: false }).ok && !mk(candBase, {}, 'employee').ok
    && !api.hgAppealRequestState({ reason: 'technical', reasonText: good, submittedBy: 'self' }, { now: T0 }).ok;
})());
check('PHASE incident report consumes nothing and converts without re-explanation', (() => {
  const inc = api.hgIncidentReportState(awaitingCand, { fact: good, reporter: 'مشرف وهمي ج' }, { personName: cand.candidateName, now: '2026-12-10T11:00:00.000Z' });
  const withInc = { ...cand, incidentReports: inc.incidentReports };
  const converted = inc.ok && api.hgAppealRequestState({ submittedBy: 'self', incidentId: inc.incident.id }, { personName: cand.candidateName, record: withInc, kind: 'candidate', now: T0 });
  return inc.ok && !inc.incidentReports[0].consumesReview && converted.ok && converted.appeal.status === 'open' && converted.appeal.reasonText === good && converted.appeal.auditTrail.some((e) => e.event === 'appeal_incident_converted');
})());
check('PHASE decision change after notification needs new notification/window', (() => {
  const notified = api.hgPhaseNotifyState(awaitingCand, { actor: 'مدير وهمي هـ' }, { kind: 'candidate', now: T0 });
  const receipt = api.hgPhaseReceiptState({ ...awaitingCand, reviewPhase: notified.reviewPhase }, { actor: 'مدير وهمي هـ', channel: 'واتساب مسجل', ackRef: 'ack-ref-010' }, { kind: 'candidate', now: plusH(2) });
  const changed = { ...awaitingCand, managerDecision: 'انتظار', reviewPhase: receipt.reviewPhase };
  const reqChanged = api.hgAppealRequestState({ submittedBy: 'self' }, { personName: cand.candidateName, record: changed, kind: 'candidate', now: plusH(3) });
  const renotifyNoReason = api.hgPhaseNotifyState(changed, { actor: 'مدير وهمي هـ' }, { kind: 'candidate', now: plusH(3) });
  const renotify = api.hgPhaseNotifyState({ ...changed, managerDecision: 'غير مناسب نهائياً', overall: 41 }, { actor: 'مدير وهمي هـ', reasonText: 'صححنا درجة محور بعد مراجعة داخلية موثقة' }, { kind: 'candidate', now: plusH(3) });
  return !reqChanged.ok && !renotifyNoReason.ok && renotify.ok && renotify.reviewPhase.receiptAt === '' && renotify.reviewPhase.reviewWindowEndsAt === '';
})());
check('PHASE employee private result only after receipt; UI receipt-only screens', src.includes('if (!hgPhaseInfo(result).receipted) return <NeutralReceiptCard') && src.includes('<NeutralReceiptCard record={expTest.result}') && !src.includes("HumanAppealCard record={expTest.result} kind='candidate' selfMode={true}") && src.includes('NeutralReceiptCard') && !src.includes('هيتواصل معاك لو في خطوة جاية'));
check('LEGAL pre-test/receipt/closure texts, no judgement words to candidate, legal-review label', (() => {
  const banned = /ناجح|راسب|مقبول|مرفوض/;
  const texts = [api.HG_CANDIDATE_PRE_TEST_NOTICE_AR, api.HG_CANDIDATE_RECEIPT_AR, api.HG_EMPLOYEE_RECEIPT_AR, api.HG_NOTIFICATION_CLOSURE_AR, api.HG_NOTIFICATION_NEXT_AR, api.HG_EMPLOYEE_NOTIFICATION_AR, api.HG_PERSON_APPEAL_NEUTRAL_AR];
  return texts.every((t) => !banned.test(t))
    && api.HG_CANDIDATE_PRE_TEST_NOTICE_AR.includes('مرحلة تقييم') && api.HG_CANDIDATE_PRE_TEST_NOTICE_AR.includes('لا ينشئ حقاً في الوظيفة') && api.HG_CANDIDATE_PRE_TEST_NOTICE_AR.includes('قد تختار الشركة شخصاً آخر أو تغلق الشاغر')
    && api.HG_CANDIDATE_RECEIPT_AR.includes('استلام فقط') && api.HG_NOTIFICATION_CLOSURE_AR === api.HG_NOTIFICATION_NEXT_AR && api.HG_NOTIFICATION_CLOSURE_AR.includes('مراجعة إجراء القياس') && api.HG_CANDIDATE_PRE_TEST_NOTICE_AR.includes('إيجابياً كان القرار أو سلبياً أو منسحباً أو غير مكتمل') && api.HG_CANDIDATE_PRE_TEST_NOTICE_AR.includes('الانتظار تأخير')
    && api.HG_LEGAL_REVIEW_NOTE.includes('مراجعة قانونية سعودية/مصرية') && api.HG_LEGAL_REVIEW_NOTE.includes('ممنوع قول');
})());
check('LEGAL charter ack carries name/time/version/window; unknown version rejected', (() => {
  const ack = { ack: true, purpose: 'hiring', who: 'candidate', name: cand.candidateName, at: T0, noticeVersion: api.HG_CANDIDATE_NOTICE_VERSION, reviewWindowDays: 7, appealRouteShown: true, confidentialChannelShown: true, respectfulNotice: true, nextStepCommunicated: true };
  const okAck = api.hgSanitizeCharter(ack, { purpose: 'hiring', who: 'candidate' });
  return okAck && okAck.name === cand.candidateName && okAck.at === T0 && okAck.noticeVersion === api.HG_CANDIDATE_NOTICE_VERSION && okAck.reviewWindowDays === 7
    && api.hgSanitizeCharter({ ...ack, noticeVersion: 'unknown-v9' }, { purpose: 'hiring', who: 'candidate' }) === null
    && src.includes('يصفّر بين المرشحين');
})());
check('LEGAL retention 6mo evidence / 12mo appeal log, dispute hold, wait expiry', (() => {
  const ret = api.hgRetentionInfo({ ...cand, humanAppeal: openAsg }, T0);
  const wait = api.hgWaitExpiryInfo({ ...cand, managerDecision: 'انتظار', waitUntil: '2026-12-01T00:00:00.000Z' }, T0);
  return api.HG_EVIDENCE_RETENTION_MONTHS === 6 && api.HG_APPEAL_LOG_RETENTION_MONTHS === 12 && ret.disputeHold && ret.label.includes('مقترح غير معتمد بمراجعة قانونية') && ret.label.includes('لا ادعاء تنفيذ حذف') && wait.expired && wait.label.includes('الانتظار تأخير لا إغلاق نهائي');
})());
check('QA audience split: neutral before resolution; after, category+effect+neutral procedural reason, no score/hiring-reason/reviewer/fingerprint', (() => {
  const resolved = api.hgAppealResolveState(openAsg, { outcome: 'rejected', resolutionCategory: 'no_error_found', resolutionReason: 'راجعت سجل الجلسة كاملا بدقة', resolvedBy: 'مراجع وهمي ز', conflictDisclosure: false }, { personName: cand.candidateName, record: cand, now: plusH(30) }).appeal;
  const personOpen = api.hgAppealLines({ ...cand, humanAppeal: openAsg }, plusH(31), 'person').join(' ');
  const personClosed = api.hgAppealLines({ ...cand, humanAppeal: resolved }, plusH(31), 'person').join(' ');
  const managerClosed = api.hgAppealLines({ ...cand, humanAppeal: resolved }, plusH(31), 'manager').join(' ');
  return personOpen === api.HG_PERSON_APPEAL_NEUTRAL_AR && personClosed.includes('فئة الحسم:') && personClosed.includes('سبب إجرائي مختصر:') && personClosed.includes('الأثر:')
    && !personClosed.includes('مراجع وهمي') && !personClosed.includes('راجعت سجل') && !personClosed.includes(openAsg.snapshot.fingerprint) && !personClosed.includes('40')
    && managerClosed.includes('راجعت سجل');
})());
check('QA internal decision reason + wait expiry enforced in override validation', (() => {
  const base = { direction: 'lower', decision: 'غير مناسب نهائياً', reasonCategory: 'تحقق مستندات منظم', reasonText: 'تحقق المستندات أظهر نقصا موثقا واضحا', evidence: 'مستندات ناقصة موثقة بالملف', scope: 'هذا الشاغر فقط', durationDays: 30, conflictDisclosure: false, managerName: 'مدير وهمي هـ', secondApprover: 'موافق وهمي ط', personName: cand.candidateName, sensitive: true, explicitAck: true };
  return !api.hgValidateOverride({ ...base, requiresInternalReason: true }).ok
    && api.hgValidateOverride({ ...base, requiresInternalReason: true, internalReasonCategory: 'أُغلق الشاغر' }).ok
    && !api.hgValidateOverride({ direction: 'wait', decision: 'انتظار', requiresWaitUntil: true }).ok
    && api.hgValidateOverride({ direction: 'wait', decision: 'انتظار', requiresWaitUntil: true, waitUntil: '2099-01-01T00:00:00.000Z' }).ok;
})());


// --- v94 final blockers (receipt/incident/sanitize/delay/all-notified) ---
const receiptEvidence = { actor: 'مدير وهمي هـ', channel: 'واتساب مسجل', ackRef: 'ack-ref-002' };
const buildNotified = (base, kind, at) => {
  const rec0 = { ...base, reviewPhase: api.hgPhaseInitial(kind, base.completedAt, base) };
  const n = api.hgPhaseNotifyState(rec0, { actor: 'مدير وهمي هـ' }, { kind, now: at || T0 });
  const r = n.ok && api.hgPhaseReceiptState({ ...rec0, reviewPhase: n.reviewPhase }, receiptEvidence, { kind, now: plusH(2) });
  return { rec0, notified: n, receipt: r, rec: r && r.ok ? { ...rec0, reviewPhase: r.reviewPhase } : null };
};
check('BLOCKER1 receipt: valid actor + person ack evidence required, manager alone opens no counter, no default attribution', (() => {
  const { rec0, notified } = buildNotified(candBase, 'candidate');
  const recN = { ...rec0, reviewPhase: notified.reviewPhase };
  const noActor = api.hgPhaseReceiptState(recN, { channel: 'واتساب مسجل', ackRef: 'ack-1' }, { now: plusH(2) });
  const badActor = api.hgPhaseReceiptState(recN, { actor: 'مدير', channel: 'واتساب مسجل', ackRef: 'ack-1' }, { now: plusH(2) });
  const managerAlone = api.hgPhaseReceiptState(recN, { actor: 'مدير وهمي هـ' }, { now: plusH(2) });
  const noRef = api.hgPhaseReceiptState(recN, { actor: 'مدير وهمي هـ', channel: 'واتساب مسجل' }, { now: plusH(2) });
  const ok = api.hgPhaseReceiptState(recN, receiptEvidence, { now: plusH(2) });
  const selfBad = api.hgPhaseReceiptState(recN, { selfAck: true, receiptCode: 'إيصال-WRONG' }, { now: plusH(2) });
  const selfOk = api.hgPhaseReceiptState(recN, { selfAck: true, receiptCode: notified.reviewPhase.receiptNumber }, { now: plusH(2) });
  return notified.ok && !noActor.ok && !badActor.ok && !managerAlone.ok && managerAlone.errors.join(' ').includes('المدير وحده بلا دليل') && !noRef.ok
    && ok.ok && ok.reviewPhase.receiptDocumentedBy === 'مدير وهمي هـ' && ok.reviewPhase.receiptAckRef === 'ack-ref-002'
    && !selfBad.ok && selfOk.ok && selfOk.reviewPhase.receiptDocumentedBy === cand.candidateName && selfOk.reviewPhase.receiptChannel === 'داخل التطبيق';
})());
check('BLOCKER3/4 sanitize fail-closed: order, window=7 only, ends=receipt+7, log chain, snapshot mandatory; snapshot deletion stays frozen; renotify resets', (() => {
  const goodPhase = cand.reviewPhase;
  const variants = [
    { ...goodPhase, reviewWindowDays: 14 },
    { ...goodPhase, reviewWindowEndsAt: '2026-12-19T10:00:00.000Z', reminderAt: '2026-12-17T10:00:00.000Z' },
    { ...goodPhase, reviewWindowEndsAt: '2026-12-13T09:00:00.000Z', reminderAt: '2026-12-11T09:00:00.000Z' },
    { ...goodPhase, receiptAt: '2026-12-13T08:00:00.000Z', reviewWindowEndsAt: '2026-12-20T08:00:00.000Z', reminderAt: '2026-12-18T08:00:00.000Z' },
    { ...goodPhase, notificationSnapshot: null },
    { ...goodPhase, phaseLog: [...goodPhase.phaseLog, { event: 'bogus_event', at: '2026-12-13T11:00:00.000Z', actor: 'مدير وهمي هـ' }] },
    { ...goodPhase, phaseLog: [goodPhase.phaseLog[1], goodPhase.phaseLog[0], goodPhase.phaseLog[2]] },
    { ...goodPhase, receiptAckRef: '' },
    { ...goodPhase, notificationStatus: 'sent' },
  ];
  const allCorrupt = variants.every((ph) => { const info = api.hgPhaseInfo({ ...cand, reviewPhase: ph }, T0); return info.corrupt && info.frozen && !info.windowOpen && !info.receipted && info.phase === 'corrupt-frozen'; });
  const deletedSnap = { ...cand, reviewPhase: { ...goodPhase, notificationSnapshot: null } };
  const reqDeleted = api.hgAppealRequestState({ reason: 'technical', reasonText: good, submittedBy: 'self' }, { personName: cand.candidateName, record: deletedSnap, kind: 'candidate', now: T0 });
  const renotifyNoReason = api.hgPhaseNotifyState(deletedSnap, { actor: 'مدير وهمي هـ' }, { kind: 'candidate', now: T0 });
  const renotify = api.hgPhaseNotifyState(deletedSnap, { actor: 'مدير وهمي هـ', reasonText: 'حذفت لقطة الإشعار من السجل موثقا' }, { kind: 'candidate', now: T0 });
  const renotifySound = api.hgPhaseNotifyState(cand, { actor: 'مدير وهمي هـ', reasonText: 'أعدنا الإشعار لقناة الشخص الموثقة' }, { kind: 'candidate', now: T0 });
  return allCorrupt && !reqDeleted.ok && reqDeleted.errors.join(' ').includes('لا فك تجميد بحذف لقطة') && !renotifyNoReason.ok
    && renotify.ok && renotify.reviewPhase.receiptAt === '' && renotify.reviewPhase.reviewWindowEndsAt === '' && !!renotify.reviewPhase.notificationSnapshot.fingerprint
    && renotifySound.ok && renotifySound.reviewPhase.receiptAt === '' && renotifySound.reviewPhase.reviewWindowEndsAt === ''
    && api.hgCandidatePlan(deletedSnap).reviewWindowOpen === true
    && (() => { const bogusLog = { ...cand, reviewPhase: variants[5] }; const rn = api.hgPhaseNotifyState(bogusLog, { actor: 'مدير وهمي هـ', reasonText: 'سجل مرحلة فاسد يحتاج إعادة إشعار' }, { kind: 'candidate', now: T0 }); return rn.ok && rn.reviewPhase.receiptAt === '' && !!rn.reviewPhase.corruptPhaseLogQuarantined; })();
})());
check('BLOCKER5 delay: one only, total cap max+5 business days, due inside cap', (() => {
  const waitBase = { ...candBase, managerDecision: 'انتظار' };
  const rec0 = { ...waitBase, reviewPhase: api.hgPhaseInitial('candidate', waitBase.completedAt, waitBase) };
  const notifyWait = api.hgPhaseNotifyState(rec0, { actor: 'مدير وهمي هـ' }, { kind: 'candidate', now: T0 });
  const overCap = api.hgPhaseDelayState(rec0, { actor: 'مدير وهمي هـ', reasonText: 'مراجعة الشركة لم تكتمل بعد داخليا', newDueAt: '2027-02-01T10:00:00.000Z' }, { kind: 'candidate', now: T0 });
  const delay1 = api.hgPhaseDelayState(rec0, { actor: 'مدير وهمي هـ', reasonText: 'مراجعة الشركة لم تكتمل بعد داخليا' }, { kind: 'candidate', now: T0 });
  const delay2 = delay1.ok && api.hgPhaseDelayState({ ...rec0, reviewPhase: delay1.reviewPhase }, { actor: 'مدير وهمي هـ', reasonText: 'تأخر إضافي آخر موثق داخليا' }, { kind: 'candidate', now: plusH(24) });
  const reqWait = api.hgAppealRequestState({ reason: 'technical', reasonText: good, submittedBy: 'self' }, { personName: cand.candidateName, record: { ...rec0, reviewPhase: delay1.reviewPhase }, kind: 'candidate', now: plusH(3) });
  return !notifyWait.ok && notifyWait.errors.join(' ').includes('الانتظار تأخير') && !overCap.ok && overCap.errors.join(' ').includes('السقف')
    && delay1.ok && delay1.reviewPhase.notificationDueAt === '2026-12-24T10:00:00.000Z' && !delay2.ok && !reqWait.ok;
})());
check('BLOCKER6 five cases: positive/negative/withdrawn/incomplete/employee review opens; positive effect not frozen; unified notice+button', (() => {
  const cases = [
    { base: { ...candBase, id: 'c-pos', managerDecision: 'مناسب نهائياً' }, kind: 'candidate', name: cand.candidateName, positive: true },
    { base: { ...candBase, id: 'c-neg' }, kind: 'candidate', name: cand.candidateName },
    { base: { ...candBase, id: 'c-exit', managerDecision: null, exited: true, measured: false }, kind: 'candidate', name: cand.candidateName },
    { base: { ...candBase, id: 'c-inc', managerDecision: null, measurementComplete: false, incompleteReasons: ['أدلة ناقصة'], resolvedCount: 3 }, kind: 'candidate', name: cand.candidateName },
    { base: { ...empBase }, kind: 'employee', name: emp.employeeName },
  ];
  const results = cases.map(({ base, kind, name, positive }) => {
    const { rec, notified } = buildNotified(base, kind);
    const req = rec && api.hgAppealRequestState({ reason: 'technical', reasonText: good, submittedBy: 'self' }, { personName: name, record: rec, kind, now: plusH(3) });
    return { notified, req, positive, rec };
  });
  const allOpen = results.every(({ notified, req }) => notified.ok && notified.label.includes(api.HG_NOTIFICATION_UNIFIED_AR) && req.ok && req.appeal.status === 'open');
  const pos = results[0];
  return allOpen && pos.req.freezesFinalNegative === false && pos.req.blocksFinal === false
    && !api.hgAppealBlocksFinal({ ...pos.rec, humanAppeal: pos.req.appeal })
    && api.HG_NOTIFICATION_CLOSURE_AR === api.HG_NOTIFICATION_NEXT_AR && api.HG_NOTIFICATION_NEXT_AR === api.HG_EMPLOYEE_NOTIFICATION_AR
    && api.HG_NOTIFICATION_UNIFIED_AR.includes(api.HG_REVIEW_BUTTON_AR) && src.includes('selfMode ? HG_REVIEW_BUTTON_AR');
})());
check('BLOCKER2 incident: future/corrupt/chainless refused without consuming; conversion cap ends+72h only', (() => {
  const future = api.hgIncidentReportState(cand, { fact: good, reporter: 'مشرف وهمي ج', occurredAt: '2027-01-01T10:00:00.000Z' }, { personName: cand.candidateName, now: T0 });
  const noReporter = api.hgIncidentReportState(cand, { fact: good }, { personName: cand.candidateName, now: T0 });
  const noPerson = api.hgIncidentReportState({}, { fact: good, reporter: 'مشرف وهمي ج' }, { now: T0 });
  const bogusReason = api.hgIncidentReportState(cand, { fact: good, reporter: 'مشرف وهمي ج', reason: 'bogus' }, { personName: cand.candidateName, now: T0 });
  const inc = api.hgIncidentReportState(cand, { fact: good, reporter: 'مشرف وهمي ج', occurredAt: '2026-12-10T10:30:00.000Z' }, { personName: cand.candidateName, now: '2026-12-10T11:00:00.000Z' });
  const corruptInc = { ...inc.incident, fact: 'مشكلة عامة' };
  const convCorrupt = api.hgAppealRequestState({ submittedBy: 'self', incidentId: corruptInc.id }, { personName: cand.candidateName, record: { ...cand, incidentReports: [corruptInc] }, kind: 'candidate', now: T0 });
  const chainless = { ...inc.incident, id: 'incident-forged00' };
  const convChainless = api.hgAppealRequestState({ submittedBy: 'self', incidentId: chainless.id }, { personName: cand.candidateName, record: { ...cand, incidentReports: [chainless] }, kind: 'candidate', now: T0 });
  // window ends 2026-12-20T10:00; +72h = 2026-12-23T10:00
  const atCap = api.hgAppealRequestState({ submittedBy: 'self', incidentId: inc.incident.id }, { personName: cand.candidateName, record: { ...cand, incidentReports: inc.incidentReports }, kind: 'candidate', now: '2026-12-23T10:00:00.000Z' });
  const afterCap = api.hgAppealRequestState({ submittedBy: 'self', incidentId: inc.incident.id }, { personName: cand.candidateName, record: { ...cand, incidentReports: inc.incidentReports }, kind: 'candidate', now: '2026-12-23T10:00:01.000Z' });
  const yearsLater = api.hgAppealRequestState({ submittedBy: 'self', incidentId: inc.incident.id, windowRecoveryReason: 'تأخر وصول الإشعار لقناة الشخص موثقا', windowRecoveryActor: 'مدير وهمي هـ' }, { personName: cand.candidateName, record: { ...cand, incidentReports: inc.incidentReports }, kind: 'candidate', now: '2029-12-23T10:00:00.000Z' });
  return !future.ok && !noReporter.ok && !noPerson.ok && !bogusReason.ok && inc.ok
    && !convCorrupt.ok && convCorrupt.errors.join(' ').includes('دون استهلاك') && !convChainless.ok
    && atCap.ok && atCap.appeal.status === 'open' && !afterCap.ok && !yearsLater.ok;
})());
check('BLOCKER7 candidate self button inside app after documented notice, not manager details only', src.includes('أقر باستلام الإشعار الموحد برمز الإيصال')
  && src.includes("action: 'phase-receipt-self'") && src.includes('onReceipt={(d) => hgAppealAction(\'candidate\', expTest.result')
  && src.includes('info.receipted && onAppeal') && src.includes('لا في التفاصيل الداخلية فقط'));
check('BLOCKER8/9/10 retention proposed everywhere + due alert + person disclosure + internal label + arabized phase + softened resolve', (() => {
  const retDue = api.hgRetentionInfo(cand, '2027-08-01T10:00:00.000Z');
  const counts = api.hgAppealManagerCounts([cand], '2027-08-01T10:00:00.000Z');
  return api.HG_RETENTION_PROPOSED_AR.includes('مقترح غير معتمد بمراجعة قانونية') && api.HG_RETENTION_PROPOSED_AR.includes('6 أشهر') && api.HG_RETENTION_PROPOSED_AR.includes('12 شهراً')
    && api.HG_CANDIDATE_PRE_TEST_NOTICE_AR.includes(api.HG_RETENTION_PROPOSED_AR) && src.includes('الاحتفاظ مقترح غير معتمد بمراجعة قانونية: أدلة القياس/القرار 6 أشهر')
    && retDue.retentionDue && retDue.label.includes('تنبيه استحقاق داخلي') && retDue.label.includes('لم يُنفذ حذف') && counts.retentionDue === 1
    && api.HG_CANDIDATE_PRE_TEST_NOTICE_AR.includes('فئة الحسم وأثره وسبباً إجرائياً مختصراً محايداً')
    && api.HG_CANDIDATE_PRE_TEST_NOTICE_AR.includes(api.HG_INTERNAL_LABEL) && api.HG_CANDIDATE_RECEIPT_AR.includes(api.HG_INTERNAL_LABEL)
    && src.includes('phaseInfo.phaseAr') && !src.includes("'المرحلة: ' + phaseInfo.phase +")
    && src.includes('حسم لصالح سبب المراجعة بالأثر المختار') && !src.includes("{'قبول الطعن بالأثر المختار'}") && !src.includes("{'رفض الطعن بفئة وسبب'}");
})());



// ===== v94 blockers round 2: receipt secret / return screen / date guards / phase caps =====
check('R2-1 receipt secret hidden from manager panel + ack card after notification; shown once at completion', (() => {
  const notified = api.hgPhaseNotifyState(awaitingCand, { actor: 'مدير وهمي هـ' }, { kind: 'candidate', now: T0 });
  const code = notified.reviewPhase.receiptNumber;
  const mgrAckWithCode = api.hgPhaseReceiptState({ ...awaitingCand, reviewPhase: notified.reviewPhase }, { actor: 'مدير وهمي هـ', channel: 'واتساب مسجل', ackRef: code }, { kind: 'candidate', now: plusH(2) });
  const selfAck = api.hgPhaseReceiptState({ ...awaitingCand, reviewPhase: notified.reviewPhase }, { selfAck: true, receiptCode: code }, { kind: 'candidate', now: plusH(2) });
  return !mgrAckWithCode.ok && mgrAckWithCode.errors.join(' ').includes('سر إقرار الشخص')
    && selfAck.ok && selfAck.reviewPhase.receiptAckRef !== code
    && !JSON.stringify(selfAck.reviewPhase.phaseLog).includes(code)
    && src.includes('showReceiptCode') && src.includes('يظهر مرة واحدة الآن')
    && src.includes('رمز الإيصال سر إقرار الشخص لا يظهر للمدير/المراجع')
    && !src.includes("' • رقم الإيصال: ' + phaseInfo.receiptNumber")
    && !src.includes("placeholder={'مرجع إقرار استلام الشخص (رمز إيصال");
})());
check('R2-2 candidate return by receipt code opens neutral card from expHistory after session closed', (() => {
  const found = api.hgFindCandidateByReceiptCode([emp, cand], 'إيصال-test0001');
  const wrong = api.hgFindCandidateByReceiptCode([cand], 'إيصال-WRONG00');
  const legacy = { ...candBase, id: 'cand-legacy-9' };
  const legacyCode = api.hgPhaseInitial('candidate', legacy.completedAt, legacy).receiptNumber;
  return found === cand && wrong === null
    && api.hgFindCandidateByReceiptCode([legacy], legacyCode) === legacy
    && api.hgFindCandidateByReceiptCode([cand], '') === null
    && src.includes('عودة مرشح برقم الإيصال')
    && src.includes('hgFindCandidateByReceiptCode(expHistory, hgReturnCode)')
    && src.includes('<NeutralReceiptCard record={rec} kind=\'candidate\'')
    && src.includes('cand-return-appeal') && src.includes('hideReceiptCode={true}');
})());
check('R2-3 incident/delay date parsing never throws RangeError; garbage rejected not substituted', (() => {
  let threw = false; let out = [];
  try { out = ['abc', '2026-02-30', '2026-13-01', '2026-12-10 25:99', '10/12/2026'].map((v) => api.hgParseUserDateTimeIso(v)); } catch (e) { threw = true; }
  const delayBad = api.hgPhaseDelayState({ ...awaitingCand, managerDecision: 'انتظار' }, { actor: 'مدير وهمي هـ', reasonText: 'مراجعة الشركة لم تكتمل بعد داخليا', newDueAt: 'not-a-date' }, { kind: 'candidate', now: T0 });
  return !threw && out.every((v) => v === null)
    && api.hgParseUserDateTimeIso('') === ''
    && !!api.hgParseUserDateTimeIso('2026-12-10 10:30')
    && !!api.hgParseUserDateTimeIso('2026-12-24', true)
    && !delayBad.ok && delayBad.errors.join(' ').includes('غير صالح')
    && src.includes('اختر بالأسهم، بلا كتابة تاريخ') && src.includes('occurredUntil')
    && src.includes('hgParseUserDateTimeIso(draft.phaseNewDue, true)')
    && !src.includes("new Date(draft.occurredAt.replace")
    && !src.includes("new Date(draft.phaseNewDue +");
})());
check('R2-4a incident occurredAt: not future, not before measurement beyond 48h allowance', (() => {
  const mk = (occurredAt) => api.hgIncidentReportState(cand, { fact: good, reporter: 'مشرف وهمي ج', occurredAt }, { personName: cand.candidateName, now: '2026-12-10T11:00:00.000Z' });
  const atBound = mk('2026-12-08T10:00:00.000Z');
  const tooOld = mk('2026-12-08T09:59:00.000Z');
  const ancient = mk('2026-01-01T10:00:00.000Z');
  const mutated = atBound.ok ? { ...atBound.incident, occurredAt: '2026-01-01T10:00:00.000Z' } : null;
  return atBound.ok && !tooOld.ok && !ancient.ok
    && tooOld.errors.join(' ').includes('قبل القياس')
    && api.hgIncidentValidate(mutated, cand).join(' ').includes('قبل القياس');
})());
check('R2-4b future receipt/notified phase is corrupt; window never opens before receipt', (() => {
  const beforeReceipt = api.hgPhaseInfo(cand, '2026-12-13T09:30:00.000Z');
  const beforeNotify = api.hgPhaseInfo(cand, '2026-12-13T08:00:00.000Z');
  const reqBefore = api.hgAppealRequestState({ submittedBy: 'self' }, { personName: cand.candidateName, record: cand, kind: 'candidate', now: '2026-12-13T09:30:00.000Z' });
  const atReceipt = api.hgPhaseInfo(cand, '2026-12-13T10:00:00.000Z');
  return beforeReceipt.corrupt && !beforeReceipt.windowOpen && !beforeReceipt.receipted
    && beforeReceipt.corruptReasons.join(' ').includes('مستقبلي')
    && beforeNotify.corrupt && !reqBefore.ok
    && !atReceipt.corrupt && atReceipt.windowOpen;
})());
check('R2-4c re-notification capped at one; stored second renotify corrupt', (() => {
  const n1 = api.hgPhaseNotifyState(awaitingCand, { actor: 'مدير وهمي هـ' }, { kind: 'candidate', now: T0 });
  const r1 = api.hgPhaseNotifyState({ ...awaitingCand, reviewPhase: n1.reviewPhase }, { actor: 'مدير وهمي هـ', reasonText: 'أعدنا الإشعار لقناة الشخص الموثقة' }, { kind: 'candidate', now: plusH(30) });
  const r2 = r1.ok && api.hgPhaseNotifyState({ ...awaitingCand, reviewPhase: r1.reviewPhase }, { actor: 'مدير وهمي هـ', reasonText: 'إعادة أخرى لقناة الشخص الموثقة' }, { kind: 'candidate', now: plusH(40) });
  const forged = r1.ok ? { ...r1.reviewPhase, phaseLog: [...r1.reviewPhase.phaseLog, { event: 'result_renotified_decision_changed', at: plusH(35), actor: 'مدير وهمي هـ', reasonText: 'إعادة ثانية مخزنة بلا سقف' }] } : null;
  const san = forged ? api.hgSanitizePhase({ ...awaitingCand, reviewPhase: forged }, plusH(50)) : null;
  return r1.ok && r1.reviewPhase.renotifyCount === 1 && api.hgPhaseRenotifyCount(r1.reviewPhase) === 1
    && !r2.ok && r2.renotifyCapReached === true
    && san.corrupt && san.reasons.join(' ').includes('فوق السقف الواحد');
})());
check('R2-4d late issuance after max/delay rejected unless documented escalation; stored silent late corrupt', (() => {
  const late = api.hgPhaseNotifyState(awaitingCand, { actor: 'مدير وهمي هـ' }, { kind: 'candidate', now: '2026-12-18T10:00:00.000Z' });
  const escSameActor = api.hgPhaseNotifyState(awaitingCand, { actor: 'مدير وهمي هـ', lateEscalationReason: 'تأخر اعتماد القرار من الإدارة العليا موثقا', lateEscalatedBy: 'مدير وهمي هـ' }, { kind: 'candidate', now: '2026-12-18T10:00:00.000Z' });
  const esc = api.hgPhaseNotifyState(awaitingCand, { actor: 'مدير وهمي هـ', lateEscalationReason: 'تأخر اعتماد القرار من الإدارة العليا موثقا', lateEscalatedBy: 'مدير أعلى وهمي' }, { kind: 'candidate', now: '2026-12-18T10:00:00.000Z' });
  const silentStored = esc.ok ? { ...esc.reviewPhase } : null; if (silentStored) delete silentStored.lateNotificationEscalation;
  const sanSilent = silentStored ? api.hgSanitizePhase({ ...awaitingCand, reviewPhase: silentStored }, '2026-12-18T11:00:00.000Z') : null;
  const delay = api.hgPhaseDelayState({ ...awaitingCand, managerDecision: 'انتظار' }, { actor: 'مدير وهمي هـ', reasonText: 'مراجعة الشركة لم تكتمل بعد داخليا' }, { kind: 'candidate', now: T0 });
  const afterDelayDue = delay.ok && api.hgPhaseNotifyState({ ...awaitingCand, reviewPhase: delay.reviewPhase }, { actor: 'مدير وهمي هـ' }, { kind: 'candidate', now: '2026-12-25T10:00:00.000Z' });
  const insideDelay = delay.ok && api.hgPhaseNotifyState({ ...awaitingCand, reviewPhase: delay.reviewPhase }, { actor: 'مدير وهمي هـ' }, { kind: 'candidate', now: '2026-12-20T10:00:00.000Z' });
  return !late.ok && late.errors.join(' ').includes('تصعيد موثق')
    && !escSameActor.ok
    && esc.ok && esc.lateEscalated === true && !!esc.reviewPhase.lateNotificationEscalation
    && sanSilent.corrupt && sanSilent.reasons.join(' ').includes('بلا تصعيد موثق')
    && delay.ok && !afterDelayDue.ok && insideDelay.ok && !insideDelay.lateEscalated;
})());
check('R2-4e window recovery capped at announced window-end + 7 days', (() => {
  const expiredRec = { ...cand, reviewPhase: notifiedPhase('candidate', candBase, { completedAt: '2026-11-25T10:00:00.000Z', dueAt: '2026-11-30T10:00:00.000Z', maxAt: '2026-12-02T10:00:00.000Z', notifiedAt: '2026-11-30T09:00:00.000Z', receiptAt: '2026-12-01T10:00:00.000Z' }) };
  const draft = { submittedBy: 'self', windowRecoveryReason: 'تأخر وصول الإشعار لقناة الشخص موثقا', windowRecoveryActor: 'مدير وهمي هـ' };
  const atCap = api.hgAppealRequestState(draft, { personName: cand.candidateName, record: expiredRec, kind: 'candidate', now: '2026-12-15T10:00:00.000Z' });
  const afterCap = api.hgAppealRequestState(draft, { personName: cand.candidateName, record: expiredRec, kind: 'candidate', now: '2026-12-15T10:00:01.000Z' });
  return atCap.ok && !afterCap.ok && afterCap.errors.join(' ').includes('سقفه الزمني المعلن')
    && api.HG_CANDIDATE_PRE_TEST_NOTICE_AR.includes('استرداد نافذة منتهية موثقاً بحد أقصى 7 أيام')
    && api.HG_NOTIFICATION_UNIFIED_AR.includes('استرداد نافذة منتهية موثقاً بحد أقصى 7 أيام')
    && api.hgPhaseInfo(expiredRec, T0).windowRecoveryEndsAt === '2026-12-15T10:00:00.000Z';
})());
check('R2-4f delay after breach does not retro-legalize; stored post-breach delay corrupt', (() => {
  const waitRec = { ...awaitingCand, managerDecision: 'انتظار' };
  const afterBreach = api.hgPhaseDelayState(waitRec, { actor: 'مدير وهمي هـ', reasonText: 'مراجعة الشركة لم تكتمل بعد داخليا' }, { kind: 'candidate', now: '2026-12-18T10:00:00.000Z' });
  const notExtending = api.hgPhaseDelayState(waitRec, { actor: 'مدير وهمي هـ', reasonText: 'مراجعة الشركة لم تكتمل بعد داخليا', newDueAt: '2026-12-16T10:00:00.000Z' }, { kind: 'candidate', now: T0 });
  const storedPhase = { ...awaitingCand.reviewPhase, notificationStatus: 'delayed', notificationDueAt: '2026-12-24T10:00:00.000Z',
    delayNotices: [{ at: '2026-12-18T10:00:00.000Z', actor: 'مدير وهمي هـ', reasonText: 'مراجعة الشركة لم تكتمل بعد داخليا', newDueAt: '2026-12-24T10:00:00.000Z' }],
    phaseLog: [...awaitingCand.reviewPhase.phaseLog, { event: 'notification_delayed_no_decision_yet', at: '2026-12-18T10:00:00.000Z', actor: 'مدير وهمي هـ', newDueAt: '2026-12-24T10:00:00.000Z' }] };
  const san = api.hgSanitizePhase({ ...waitRec, reviewPhase: storedPhase }, '2026-12-19T10:00:00.000Z');
  return !afterBreach.ok && afterBreach.errors.join(' ').includes('لا يقنن الخرق رجعياً')
    && !notExtending.ok
    && san.corrupt && san.reasons.join(' ').includes('لا يقنن الخرق رجعياً')
    && api.hgPhaseNotifyDeadlineMs(storedPhase) === Date.parse('2026-12-17T10:00:00.000Z');
})());


console.log(`\n${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);

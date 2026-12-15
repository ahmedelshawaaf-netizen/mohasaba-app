#!/usr/bin/env node
/* v89: unified simple question UI. Question/options/time first;
 * company profile/scenario/document folded behind one tap. */
'use strict';
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'App.js'), 'utf8');
let fail = 0;
const check = (name, ok) => { console.log((ok ? 'PASS ' : 'FAIL ') + name); if (!ok) fail++; };
check('APP_VERSION v89+', /const APP_VERSION = 'v(89|9[0-9]|10[0-6])'/.test(src));
check('candidate context folded by default', src.includes("const ctxKey = 'exp-context-' + expTest.idx") && src.includes('{ctxOpen && (<View>'));
check('candidate compact summary + tap label', src.includes('بيانات الشركة والسيناريو ‹') && src.includes('شوف المستندين ‹'));
check('no giant candidate timer card', !src.includes("fontSize: 44, fontWeight: '900', color: danger"));
check('compact timers ready/interview/candidate', (src.match(/ثانية'\}/g) || []).length >= 3);
check('active headers hidden ready/interview/candidate/coach',
  ['{!readyTest && (<View>', '{!intTest && (<View>', '{!expTest && (<View>', '{!coachPractice && (<View>'].every(s => src.includes(s)));
check('english navigator folded', src.includes("toggleDetails('eng-nav')"));
check('question before context details in candidate render',
  src.indexOf('بيانات الشركة والسيناريو ‹') < src.indexOf('{cur.q}</Text></View>') &&
  src.indexOf('{ctxOpen && (<View>') < src.indexOf('{cur.q}</Text></View>'));
check('no banned term', !src.includes('تسكين'));
process.exit(fail ? 1 : 0);

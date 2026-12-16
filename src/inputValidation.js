// Mohasabak phase 10 (2026-12-16): first gradual extraction from the giant
// App.js. Input-validation primitives, moved verbatim (no behaviour change).
// Contract: scripts/test-phase10-input-validation-contract.js in mohasaba-repo.
// User input is data only: UUID shape, bounded trimmed text without control
// characters, and a typed invalid-input error (code + HTTP-style status 400).
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const isUuid = (v) => typeof v === 'string' && UUID_RE.test(v);
const boundedText = (v, max, allowEmpty) => {
  if (typeof v !== 'string') return null;
  const t = v.trim();
  if ((!allowEmpty && !t) || t.length > max || /[\u0000-\u001f\u007f]/.test(t)) return null;
  return t;
};
const invalidInput = (code) => { const e = new Error(code || 'invalid-input'); e.code = code || 'invalid-input'; e.status = 400; return e; };

export { isUuid, boundedText, invalidInput };

// Evaluate structured scheme rules against a member. One source of truth for
// both the "am I eligible" check and the AI assistant.

function memberValue(member, field) {
  if (field === 'age') {
    if (!member.dob) return null;
    return Math.floor((Date.now() - new Date(member.dob)) / (365.25 * 24 * 3600 * 1000));
  }
  return member[field];
}

function passRule(member, rule) {
  const v = memberValue(member, rule.field);
  if (v == null) return false;
  switch (rule.op) {
    case 'lte': return v <= rule.value;
    case 'gte': return v >= rule.value;
    case 'eq': return v === rule.value;
    case 'in': return Array.isArray(rule.value) && rule.value.includes(v);
    default: return false;
  }
}

// Returns { eligible, reasons: [{ label, pass }] } — reasons drive the UI + AI explanation.
export function checkEligibility(member, scheme) {
  const reasons = (scheme.eligibility || []).map((rule) => ({
    label: rule.label || `${rule.field} ${rule.op} ${rule.value}`,
    pass: passRule(member, rule),
  }));
  return { eligible: reasons.every((r) => r.pass), reasons };
}

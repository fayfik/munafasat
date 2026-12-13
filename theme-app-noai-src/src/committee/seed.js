// Committee stage after Etimad publish (design-review Epics C5–F) on the demo request.
// Each committee task opens with what the earlier steps produced (as in design-review),
// and its own work is kept per task in the store (useRfp(task.id)).
import { newOpening, etimadSession, ETIMAD_BIDDERS, vendorFrom, ALTERNATES, DOC_ITEMS } from './committee.js';
import { classified } from './offerDocs.js';
import { becSeats, becPerson, TECH_MANAGER } from './evaluation.js';

const iso = (d, h) => { const x = new Date(); x.setDate(x.getDate() + d); x.setHours(h, 0, 0, 0); return x.toISOString(); };

/** What design-review calls the RfpDetail the committee rules read. */
export const COMMITTEE_RFP = {
  etimad: { ref: '260139001234', closingDate: iso(-1, 13).slice(0, 10) },
  procMethod: { contractType: 'tender', envelope: 'two' },
  evaluation: [
    { criterionEn: 'Methodology & implementation approach', criterionAr: 'المنهجية وأسلوب التطبيق', weight: 30, descEn: 'SAP Activate plan, phasing, risks and cut-over strategy' },
    { criterionEn: 'Team qualifications & certifications', criterionAr: 'مؤهلات الفريق والشهادات', weight: 25, descEn: 'Certified consultants per module, Saudi nationals on the team' },
    { criterionEn: 'Relevant experience', criterionAr: 'الخبرة ذات الصلة', weight: 25, descEn: 'Comparable S/4HANA public-sector deliveries in the last 5 years' },
    { criterionEn: 'Support & SLA model', criterionAr: 'نموذج الدعم والخدمة', weight: 20, descEn: 'Hypercare, AMS model, response and resolution times' },
  ],
  techPassing: 70,
};

const sg = (role, en, d, h) => ({ by: becPerson(role), role: { en, ar: en }, committee: { en: 'Bid Evaluation Committee', ar: 'لجنة فحص العروض' }, at: iso(d, h) });
function evalSeed(n) {
  const tech = {
    v1: { touched: true, scores: { 0: { score: 85 }, 1: { score: 80 }, 2: { score: 90, why: 'Three comparable S/4HANA public-sector go-lives in the last four years.' }, 3: { score: 75 } }, sig: sg('technical', 'Technical member', -4, 10) },
    v2: { touched: true, scores: { 0: { score: 75 }, 1: { score: 70 }, 2: { score: 80 }, 3: { score: 70 } }, sig: sg('technical', 'Technical member', -4, 11) },
    v3: { touched: true, scores: { 0: { score: 60 }, 1: { score: 55, why: 'Only two certified FI/CO consultants proposed.' }, 2: { score: 65 }, 3: { score: 50, why: 'No Arabic-speaking L2 support; SLA 8h response.' } }, sig: sg('technical', 'Technical member', -4, 12) },
  };
  // The technical member's own requirement ticks (sample data).
  const ticks = { v1: ['met', 'met', 'met', 'met', 'met', 'met', 'partial'], v2: ['met', 'partial', 'partial', 'met', 'partial', 'met', 'met'], v3: ['partial', 'gap', 'gap', 'gap', 'partial', 'gap', 'gap'] };
  Object.keys(tech).forEach((k) => { tech[k].reqs = Object.fromEntries(ticks[k].map((x, i) => [i, x])); });
  const ev = { sheets: { technical: tech } };
  if (n >= 23) ev.techReport = { sig: { by: TECH_MANAGER, role: { en: 'Technical report approver', ar: '' }, committee: { en: 'Bid Evaluation Committee', ar: '' }, at: iso(-3, 9) } };
  const allPass = { cr: 'pass', zakat: 'pass', gosi: 'pass', saudization: 'pass', bond: 'pass' };
  if (n >= 25) ev.sheets.legal = { v1: { touched: true, checks: { ...allPass }, compliant: true, sig: sg('legal', 'Legal member', -1, 10) }, v2: { touched: true, checks: { ...allPass }, compliant: true, sig: sg('legal', 'Legal member', -1, 11) } };
  if (n >= 26) ev.sheets.finance = {
    v1: { touched: true, evalPrice: 9620000, localContent: 45, lcSource: 'LCGPA certificate', sig: sg('finance', 'Finance member', 0, 9) },
    v2: { touched: true, evalPrice: 8975000, localContent: 20, lcSource: 'Vendor declaration', sme: true, smeSource: 'Monsha’at SME certificate', sig: sg('finance', 'Finance member', 0, 9) },
  };
  if (n >= 27) ev.verified = { v1: true, v2: true, v3: true };
  return ev;
}

/** Files placed in their slots by the secretary — no confidence scores, each with who filed it and when. */
export const filedBySecretary = (v, at) => ({ ...v, files: (v.files || []).map(({ conf, ...f }) => ({ ...f, confirmed: true, by: 'Hessa Al-Mutairi', at })) });

/** The opening as step n receives it. */
export function seedOpening(n) {
  if (n <= 16) return newOpening('boc');
  const o = { ...newOpening('boc'), ...etimadSession(), source: { kind: 'manual', reportFile: 'Etimad_opening_report_260139001234.pdf', at: iso(0, 9) }, vendors: ETIMAD_BIDDERS.map(vendorFrom) };
  if (n >= 19) { o.recordedAt = iso(0, 11); o.vendors = o.vendors.map((v) => filedBySecretary(classified(v), iso(0, 10))); o.filed = { at: iso(0, 10), files: o.vendors.reduce((a, v) => a + (v.files?.length ?? 0), 0) }; }
  if (n >= 20) o.seats = o.seats.map((st) => (st.role === 'chairman' || st.role === 'secretary' ? st : { ...st, coi: true, approval: 'approved', approvalAt: iso(0, 12) }));
  if (n >= 21) { o.momAt = iso(-5, 13); o.chairmanNote = 'Three bidders, all documents present; one Zakat certificate expired — noted for Legal.'; o.bec = becSeats(); }
  if (n >= 22) o.eval = evalSeed(n);
  if (n >= 23) o.vendors = o.vendors.map((v, i) => ({ ...v, techPass: i !== 2 }));
  if (n >= 24) { o.financial = { momAt: iso(-2, 11), note: 'Financial offers of the two passing bidders opened; Khaleej Information Systems stays sealed.' }; o.vendors = o.vendors.map((v, i) => (i === 2 ? v : { ...v, price: ETIMAD_BIDDERS[i].price })); }
  return o;
}

export const stepNo = (task) => Number(task.id.match(/-(\d+)$/)?.[1] ?? 0);
export const isDp = (task) => task.req === 'REQ-4490';
const taskId = (task, n) => `${task.id.replace(/-\d+$/, '')}-${n}`;

/* ── Direct purchase #4490 at the DP Evaluation Committee (special: urgent, > SAR 100K) ── */
export const DP_RFP = {
  etimad: { ref: '260139004490', closingDate: iso(-1, 13).slice(0, 10) },
  procMethod: { contractType: 'direct', envelope: 'one', priority: 'critical', directJustification: 'Urgent: UPS batteries at end of life; failure risk for the data centre.' },
  evaluation: [], techPassing: 70,
};
export const DP_BIDDERS = [
  { name: 'Schneider Electric Saudi Arabia', cr: '1010123456', price: 412000 },
  { name: 'Vertiv Arabia', cr: '1010654321', price: 398500 },
  { name: 'Alfanar Power', cr: '1010987654', price: 441000 },
];
function seedDp(n) {
  const o = { ...newOpening('dpec'), dp: { special: true, specialWhy: { en: 'Urgent · SAR 420,000', ar: '' } } };
  if (n >= 17) { o.source = { kind: 'manual', reportFile: `Etimad_offers_report_${DP_RFP.etimad.ref}.pdf`, at: iso(0, 9) }; o.vendors = DP_BIDDERS.map(vendorFrom); }
  if (n >= 18) o.seats = [...o.seats, { role: 'technical', person: ALTERNATES.technical[1], attending: true }];
  if (n >= 19) { o.recordedAt = iso(0, 11); o.vendors = o.vendors.map((v, i) => ({ ...v, price: DP_BIDDERS[i].price, docs: Object.fromEntries(DOC_ITEMS.filter((d) => d.required).map((d) => [d.id, 'valid'])), techPass: i !== 2, techNote: i === 2 ? 'Battery chemistry not compatible with the installed UPS frames.' : 'Meets the specification.' })); }
  return o;
}
/** design-review's task shape for the committee rules: committee kind, rfp with the opening, entity. */
export const ctask = (task, request, opening) => ({
  id: task.id, committee: task.type, amount: request.amount,
  entity: { ref: request.id, titleEn: request.projectEn || request.project },
  rfp: { ...(isDp(task) ? DP_RFP : COMMITTEE_RFP), opening },
});

/** The opening a committee task works on: its own saved copy, else what the previous step handed over once done, else the seed. */
export function openingFor(task, state) {
  const n = stepNo(task);
  const own = state.rfp[task.id]?.opening;
  if (own) return own;
  for (let k = n - 1; k >= 16; k--) {
    const id = taskId(task, k);
    if (state.rfp[id]?.opening && (state.done[id] || state.rfp[id].reopened)) return state.rfp[id].opening;
    if (state.rfp[id]?.opening) break; // the step before was worked on but not finished — fall back to the seed
  }
  return isDp(task) ? seedDp(n) : seedOpening(n);
}

/** What completing a step writes onto the opening (design-review's committee hand-offs). */
export function finalizeOpening(task, o) {
  const at = new Date().toISOString();
  switch (task.type) {
    case 'record': case 'dp-evaluate': return { ...o, recordedAt: at };
    case 'dp-select': return { ...o, dp: { ...(o.dp ?? {}), at: o.dp?.at ?? at } };
    case 'mom': return { ...o, momAt: at, bec: o.bec ?? becSeats(), eval: o.eval ?? { sheets: {} } };
    case 'tech-report': {
      const ev = o.eval ?? { sheets: {} };
      const pass = (v) => techTotalOf(ev.sheets.technical?.[v.id]) >= COMMITTEE_RFP.techPassing;
      return { ...o, vendors: o.vendors.map((v) => ({ ...v, techPass: pass(v) })), eval: { ...ev, techReport: { sig: { by: TECH_MANAGER, role: { en: 'Technical report approver', ar: '' }, committee: { en: 'Bid Evaluation Committee', ar: '' }, at } } } };
    }
    case 'fin-opening': return { ...o, financial: { ...(o.financial ?? {}), momAt: at } };
    default: return o;
  }
}
const techTotalOf = (s) => {
  const cs = COMMITTEE_RFP.evaluation; const w = cs.reduce((a, c) => a + c.weight, 0);
  return cs.reduce((a, c, i) => a + (s?.scores?.[i]?.score ?? 0) * c.weight, 0) / w;
};

const person = (id, name, nameAr, role, roleAr, dept, deptAr) => ({ id, name, nameAr, role, roleAr, dept, deptAr });
const BEC_ROSTER = [
  { role: "chairman", person: person("u-khalidz", "Khalid Al-Zahrani", "\u062E\u0627\u0644\u062F \u0627\u0644\u0632\u0647\u0631\u0627\u0646\u064A", "Bid Evaluation Committee Chairman", "\u0631\u0626\u064A\u0633 \u0644\u062C\u0646\u0629 \u0641\u062D\u0635 \u0627\u0644\u0639\u0631\u0648\u0636", "Procurement", "\u0627\u0644\u0645\u0634\u062A\u0631\u064A\u0627\u062A") },
  { role: "legal", person: person("u-reem", "Reem Al-Saleh", "\u0631\u064A\u0645 \u0627\u0644\u0635\u0627\u0644\u062D", "Legal member", "\u0627\u0644\u0639\u0636\u0648 \u0627\u0644\u0642\u0627\u0646\u0648\u0646\u064A", "Legal", "\u0627\u0644\u0634\u0624\u0648\u0646 \u0627\u0644\u0642\u0627\u0646\u0648\u0646\u064A\u0629") },
  { role: "finance", person: person("u-abdulrahman", "Abdulrahman Al-Qahtani", "\u0639\u0628\u062F\u0627\u0644\u0631\u062D\u0645\u0646 \u0627\u0644\u0642\u062D\u0637\u0627\u0646\u064A", "Finance member", "\u0627\u0644\u0639\u0636\u0648 \u0627\u0644\u0645\u0627\u0644\u064A", "Finance", "\u0627\u0644\u0645\u0627\u0644\u064A\u0629") },
  { role: "procurement", person: person("u-yasser", "Yasser Al-Ghamdi", "\u064A\u0627\u0633\u0631 \u0627\u0644\u063A\u0627\u0645\u062F\u064A", "Procurement member", "\u0639\u0636\u0648 \u0627\u0644\u0645\u0634\u062A\u0631\u064A\u0627\u062A", "Procurement", "\u0627\u0644\u0645\u0634\u062A\u0631\u064A\u0627\u062A") },
  { role: "technical", person: person("u-sara", "Sara Al-Zahrani", "\u0633\u0627\u0631\u0629 \u0627\u0644\u0632\u0647\u0631\u0627\u0646\u064A", "Technical member", "\u0627\u0644\u0639\u0636\u0648 \u0627\u0644\u0641\u0646\u064A", "IT & Digital", "\u062A\u0642\u0646\u064A\u0629 \u0627\u0644\u0645\u0639\u0644\u0648\u0645\u0627\u062A \u0648\u0627\u0644\u062A\u062D\u0648\u0644 \u0627\u0644\u0631\u0642\u0645\u064A") }
];
const TECH_MANAGER = person("u-ahmedm", "Ahmed Al-Mansour", "\u0623\u062D\u0645\u062F \u0627\u0644\u0645\u0646\u0635\u0648\u0631", "Director, IT & Digital", "\u0645\u062F\u064A\u0631 \u062A\u0642\u0646\u064A\u0629 \u0627\u0644\u0645\u0639\u0644\u0648\u0645\u0627\u062A \u0648\u0627\u0644\u062A\u062D\u0648\u0644 \u0627\u0644\u0631\u0642\u0645\u064A", "IT & Digital", "\u062A\u0642\u0646\u064A\u0629 \u0627\u0644\u0645\u0639\u0644\u0648\u0645\u0627\u062A \u0648\u0627\u0644\u062A\u062D\u0648\u0644 \u0627\u0644\u0631\u0642\u0645\u064A");
const becSeats = () => BEC_ROSTER.map((s) => ({ role: s.role, person: s.person, attending: true }));
const becPerson = (role) => BEC_ROSTER.find((s) => s.role === role).person;
const ROLE_LABEL = {
  legal: { en: "Legal member", ar: "\u0627\u0644\u0639\u0636\u0648 \u0627\u0644\u0642\u0627\u0646\u0648\u0646\u064A" },
  technical: { en: "Technical member", ar: "\u0627\u0644\u0639\u0636\u0648 \u0627\u0644\u0641\u0646\u064A" },
  finance: { en: "Finance member", ar: "\u0627\u0644\u0639\u0636\u0648 \u0627\u0644\u0645\u0627\u0644\u064A" }
};
const BEC = { en: "Bid Evaluation Committee", ar: "\u0644\u062C\u0646\u0629 \u0641\u062D\u0635 \u0627\u0644\u0639\u0631\u0648\u0636" };
const LEGAL_CHECKS = [
  { id: "cr", doc: "cr", en: "Commercial register", ar: "\u0627\u0644\u0633\u062C\u0644 \u0627\u0644\u062A\u062C\u0627\u0631\u064A" },
  { id: "zakat", doc: "zakat", en: "Zakat certificate", ar: "\u0634\u0647\u0627\u062F\u0629 \u0627\u0644\u0632\u0643\u0627\u0629" },
  { id: "gosi", doc: "gosi", en: "GOSI certificate", ar: "\u0634\u0647\u0627\u062F\u0629 \u0627\u0644\u062A\u0623\u0645\u064A\u0646\u0627\u062A" },
  { id: "saudization", doc: "saudization", en: "Saudization certificate", ar: "\u0634\u0647\u0627\u062F\u0629 \u0627\u0644\u0633\u0639\u0648\u062F\u0629" },
  { id: "bond", doc: "bank", en: "Bid bond", ar: "\u0627\u0644\u0636\u0645\u0627\u0646 \u0627\u0644\u0627\u0628\u062A\u062F\u0627\u0626\u064A" }
];
const LEGAL_REASONS = [
  { code: "L-01", en: "Bid bond missing or below 1\u20132%", ar: "\u0627\u0644\u0636\u0645\u0627\u0646 \u0627\u0644\u0627\u0628\u062A\u062F\u0627\u0626\u064A \u063A\u064A\u0631 \u0645\u0631\u0641\u0642 \u0623\u0648 \u0623\u0642\u0644 \u0645\u0646 \u0627\u0644\u0646\u0633\u0628\u0629" },
  { code: "L-02", en: "Expired mandatory certificate", ar: "\u0634\u0647\u0627\u062F\u0629 \u0625\u0644\u0632\u0627\u0645\u064A\u0629 \u0645\u0646\u062A\u0647\u064A\u0629" },
  { code: "L-03", en: "Offer validity shorter than required", ar: "\u0645\u062F\u0629 \u0633\u0631\u064A\u0627\u0646 \u0627\u0644\u0639\u0631\u0636 \u0623\u0642\u0644 \u0645\u0646 \u0627\u0644\u0645\u0637\u0644\u0648\u0628" },
  { code: "L-04", en: "Offer not signed or stamped", ar: "\u0627\u0644\u0639\u0631\u0636 \u063A\u064A\u0631 \u0645\u0648\u0642\u0639 \u0623\u0648 \u063A\u064A\u0631 \u0645\u062E\u062A\u0648\u0645" },
  { code: "L-05", en: "Conflicts with tender conditions", ar: "\u0645\u062E\u0627\u0644\u0641\u0629 \u0644\u0634\u0631\u0648\u0637 \u0627\u0644\u0645\u0646\u0627\u0641\u0633\u0629" }
];
const VARIANCE_FLAG = 0.2;
const PREF_SOURCES = [
  { en: "LCGPA certificate", ar: "\u0634\u0647\u0627\u062F\u0629 \u0647\u064A\u0626\u0629 \u0627\u0644\u0645\u062D\u062A\u0648\u0649 \u0627\u0644\u0645\u062D\u0644\u064A" },
  { en: "Monsha\u2019at SME certificate", ar: "\u0634\u0647\u0627\u062F\u0629 \u0645\u0646\u0634\u0622\u062A" },
  { en: "Vendor declaration", ar: "\u0625\u0642\u0631\u0627\u0631 \u0627\u0644\u0645\u0648\u0631\u062F" }
];
const emptyEval = () => ({ sheets: {} });
const sheetOf = (o, role, vid) => o?.eval?.sheets[role]?.[vid] ?? {};
const signed = (s) => !!s?.sig;
const riyadh = (iso, isAr = false) => new Date(iso).toLocaleString(isAr ? "ar-SA-u-ca-gregory" : "en-GB", { timeZone: "Asia/Riyadh", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
const techCriteria = (r) => (r?.evaluation ?? []).map((c, i) => ({ key: String(i), en: c.criterionEn, ar: c.criterionAr, weight: c.weight, descEn: c.descEn, descAr: c.descAr }));
const techPassing = (r) => r?.techPassing ?? 70;
function techTotal(s, r) {
  const cs = techCriteria(r);
  const w = cs.reduce((a, c) => a + c.weight, 0) || 1;
  return Math.round(cs.reduce((a, c) => a + (s.scores?.[c.key]?.score ?? 0) * c.weight, 0) / w * 10) / 10;
}
const needsWhy = (score) => score != null && (score < 60 || score >= 90);
function evalVendors(o, role) {
  const vs = o?.vendors ?? [];
  if (role === "technical") return vs;
  const pass = vs.filter((v) => v.techPass);
  if (role === "legal") return pass;
  return pass.filter((v) => sheetOf(o, "legal", v.id).compliant !== false);
}
function sheetMissing(role, s, r, v, estimate) {
  const m = [];
  if (role === "technical") {
    const cs = techCriteria(r);
    if (!cs.every((c) => s.scores?.[c.key]?.score != null)) m.push({ en: "Score every criterion", ar: "\u0642\u064A\u0651\u0645 \u0643\u0644 \u0645\u0639\u064A\u0627\u0631" });
    if (cs.some((c) => needsWhy(s.scores?.[c.key]?.score) && !s.scores?.[c.key]?.why?.trim())) m.push({ en: "Justify scores below 60 or 90 and above", ar: "\u0628\u0631\u0651\u0631 \u0627\u0644\u062F\u0631\u062C\u0627\u062A \u0623\u0642\u0644 \u0645\u0646 60 \u0623\u0648 90 \u0641\u0623\u0639\u0644\u0649" });
  } else if (role === "legal") {
    if (!LEGAL_CHECKS.every((c) => s.checks?.[c.id])) m.push({ en: "Check every document", ar: "\u062A\u062D\u0642\u0642 \u0645\u0646 \u0643\u0644 \u0645\u0633\u062A\u0646\u062F" });
    if (s.compliant == null) m.push({ en: "Mark the offer compliant or not", ar: "\u062D\u062F\u062F \u0645\u0637\u0627\u0628\u0642\u0629 \u0627\u0644\u0639\u0631\u0636" });
    if (s.compliant === false && !s.reasonCode) m.push({ en: "Choose a reason code", ar: "\u0627\u062E\u062A\u0631 \u0631\u0645\u0632 \u0627\u0644\u0633\u0628\u0628" });
  } else {
    if (!((s.evalPrice ?? v.price ?? 0) > 0)) m.push({ en: "Enter the evaluated price", ar: "\u0623\u062F\u062E\u0644 \u0627\u0644\u0633\u0639\u0631 \u0627\u0644\u0645\u0642\u064A\u0651\u0645" });
    if ((s.localContent ?? 0) > 0 && !s.lcSource) m.push({ en: "Give the local content source", ar: "\u062D\u062F\u062F \u0645\u0635\u062F\u0631 \u0627\u0644\u0645\u062D\u062A\u0648\u0649 \u0627\u0644\u0645\u062D\u0644\u064A" });
    if (s.sme && !s.smeSource) m.push({ en: "Give the SME source", ar: "\u062D\u062F\u062F \u0645\u0635\u062F\u0631 \u0627\u0644\u0645\u0646\u0634\u0623\u0629 \u0627\u0644\u0635\u063A\u064A\u0631\u0629" });
    if (isFlagged(s.evalPrice ?? v.price, estimate) && !s.flagNote?.trim()) m.push({ en: "Comment on the flagged price", ar: "\u0639\u0644\u0651\u0642 \u0639\u0644\u0649 \u0627\u0644\u0633\u0639\u0631 \u0627\u0644\u0645\u0624\u0634\u0631" });
  }
  return m;
}
const variance = (price, estimate) => price && estimate ? (price - estimate) / estimate : void 0;
const isFlagged = (price, estimate) => {
  const x = variance(price, estimate);
  return x != null && Math.abs(x) > VARIANCE_FLAG;
};
const prefPct = (s) => Math.min(0.2, (s.localContent ?? 0) / 100 * 0.1 + (s.sme ? 0.1 : 0));
const adjusted = (s, v) => Math.round((s.evalPrice ?? v.price ?? 0) * (1 - prefPct(s)));
function ranking(o) {
  const vs = evalVendors(o, "finance");
  const rows = vs.map((v) => ({ v, s: sheetOf(o, "finance", v.id) })).map((x) => ({ ...x, adj: adjusted(x.s, x.v) }));
  const ready = rows.length > 0 && rows.every((x) => signed(x.s));
  const auto = [...rows].sort((a, b) => a.adj - b.adj);
  const ov = o?.eval?.rankOverride;
  const ordered = ov ? ov.order.map((id) => rows.find((x) => x.v.id === id)).filter(Boolean) : auto;
  return { ready, auto, ordered, overridden: !!ov && ov.order.join() !== auto.map((x) => x.v.id).join() };
}
const roleOfStep = (c) => c === "tech-eval" ? "technical" : c === "legal-eval" ? "legal" : c === "fin-rank" ? "finance" : void 0;
function evalNeeds(task, need) {
  const o = task.rfp?.opening;
  const r = task.rfp;
  const role = roleOfStep(task.committee);
  if (role) {
    const vs = evalVendors(o, role);
    const n = vs.filter((v) => signed(sheetOf(o, role, v.id))).length;
    need(vs.length > 0 && n === vs.length, `Sign every vendor (${n} of ${vs.length} signed)`, `\u0648\u0642\u0651\u0639 \u0644\u0643\u0644 \u0645\u0648\u0631\u062F (${n} \u0645\u0646 ${vs.length})`);
    if (role === "finance") {
      const rk = ranking(o);
      if (rk.overridden) need(!!o?.eval?.rankOverride?.reason.trim(), "Give a reason for changing the ranking", "\u0627\u0630\u0643\u0631 \u0633\u0628\u0628 \u062A\u0639\u062F\u064A\u0644 \u0627\u0644\u062A\u0631\u062A\u064A\u0628");
    }
    return;
  }
  if (task.committee === "tech-report") {
    const vs = evalVendors(o, "technical");
    need(vs.length > 0 && vs.every((v) => signed(sheetOf(o, "technical", v.id))), "Every vendor sheet is signed by the Technical member", "\u0643\u0644 \u0623\u0648\u0631\u0627\u0642 \u0627\u0644\u062A\u0642\u064A\u064A\u0645 \u0645\u0648\u0642\u0639\u0629 \u0645\u0646 \u0627\u0644\u0639\u0636\u0648 \u0627\u0644\u0641\u0646\u064A");
  }
  if (task.committee === "proc-verify") {
    const vs = o?.vendors ?? [];
    need(vs.every((v) => verifyRow(o, r, v).ok), "Every step complete for every vendor", "\u0627\u0643\u062A\u0645\u0627\u0644 \u0643\u0644 \u0627\u0644\u062E\u0637\u0648\u0627\u062A \u0644\u0643\u0644 \u0645\u0648\u0631\u062F");
    need(vs.every((v) => o?.eval?.verified?.[v.id]), "Tick every vendor as verified", "\u0623\u0643\u0651\u062F \u0627\u0644\u062A\u062D\u0642\u0642 \u0645\u0646 \u0643\u0644 \u0645\u0648\u0631\u062F");
  }
  if (task.committee === "bec-select") {
    need(!!o?.eval?.selection?.vendor, "Select the vendor", "\u0627\u062E\u062A\u0631 \u0627\u0644\u0645\u0648\u0631\u062F");
    need(!!o?.eval?.selection?.reason?.trim(), "Give the selection reason", "\u0627\u0630\u0643\u0631 \u0633\u0628\u0628 \u0627\u0644\u0627\u062E\u062A\u064A\u0627\u0631");
  }
}
function verifyRow(o, r, v) {
  const tech = sheetOf(o, "technical", v.id), legal = sheetOf(o, "legal", v.id), fin = sheetOf(o, "finance", v.id);
  const score = techTotal(tech, r);
  const pass = score >= techPassing(r);
  const inLegal = evalVendors(o, "legal").some((x) => x.id === v.id);
  const inFin = evalVendors(o, "finance").some((x) => x.id === v.id);
  const rk = ranking(o).ordered.findIndex((x) => x.v.id === v.id);
  const items = [
    { key: "technical", ok: signed(tech), applies: true },
    { key: "legal", ok: !inLegal || signed(legal), applies: inLegal },
    { key: "finance", ok: !inFin || signed(fin), applies: inFin }
  ];
  return { tech, legal, fin, score, pass, rank: rk >= 0 ? rk + 1 : void 0, items, ok: items.every((i) => i.ok) };
}
const sign = (by, role) => ({ by, role, committee: BEC, at: (/* @__PURE__ */ new Date()).toISOString() });
const fmtPct = (x) => x == null ? "\u2014" : `${x > 0 ? "+" : ""}${(x * 100).toFixed(1)}%`;
export {
  BEC,
  BEC_ROSTER,
  LEGAL_CHECKS,
  LEGAL_REASONS,
  PREF_SOURCES,
  ROLE_LABEL,
  TECH_MANAGER,
  VARIANCE_FLAG,
  adjusted,
  becPerson,
  becSeats,
  emptyEval,
  evalNeeds,
  evalVendors,
  fmtPct,
  isFlagged,
  needsWhy,
  prefPct,
  ranking,
  riyadh,
  roleOfStep,
  sheetMissing,
  sheetOf,
  sign,
  signed,
  techCriteria,
  techPassing,
  techTotal,
  variance,
  verifyRow
};

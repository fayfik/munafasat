import { evalNeeds } from './evaluation.js';
const person = (id, name, nameAr, role, roleAr, dept, deptAr) => ({ id, name, nameAr, role, roleAr, dept, deptAr });
const BOC_ROSTER = [
  { role: "chairman", person: person("u-mansour", "Mansour Al-Harbi", "\u0645\u0646\u0635\u0648\u0631 \u0627\u0644\u062D\u0631\u0628\u064A", "Bid Opening Committee Chairman", "\u0631\u0626\u064A\u0633 \u0644\u062C\u0646\u0629 \u0641\u062A\u062D \u0627\u0644\u0639\u0631\u0648\u0636", "Procurement", "\u0627\u0644\u0645\u0634\u062A\u0631\u064A\u0627\u062A") },
  { role: "secretary", person: person("u-hessa", "Hessa Al-Mutairi", "\u062D\u0635\u0629 \u0627\u0644\u0645\u0637\u064A\u0631\u064A", "Committee Secretary", "\u0623\u0645\u064A\u0646\u0629 \u0627\u0644\u0644\u062C\u0646\u0629", "Procurement", "\u0627\u0644\u0645\u0634\u062A\u0631\u064A\u0627\u062A") },
  { role: "legal", person: person("u-omar", "Omar Al-Shehri", "\u0639\u0645\u0631 \u0627\u0644\u0634\u0647\u0631\u064A", "Legal member", "\u0627\u0644\u0639\u0636\u0648 \u0627\u0644\u0642\u0627\u0646\u0648\u0646\u064A", "Legal", "\u0627\u0644\u0634\u0624\u0648\u0646 \u0627\u0644\u0642\u0627\u0646\u0648\u0646\u064A\u0629") },
  { role: "finance", person: person("u-nawaf", "Nawaf Al-Otaibi", "\u0646\u0648\u0627\u0641 \u0627\u0644\u0639\u062A\u064A\u0628\u064A", "Finance member", "\u0627\u0644\u0639\u0636\u0648 \u0627\u0644\u0645\u0627\u0644\u064A", "Finance", "\u0627\u0644\u0645\u0627\u0644\u064A\u0629") },
  { role: "procurement", person: person("u-yasser", "Yasser Al-Ghamdi", "\u064A\u0627\u0633\u0631 \u0627\u0644\u063A\u0627\u0645\u062F\u064A", "Procurement member", "\u0639\u0636\u0648 \u0627\u0644\u0645\u0634\u062A\u0631\u064A\u0627\u062A", "Procurement", "\u0627\u0644\u0645\u0634\u062A\u0631\u064A\u0627\u062A") }
];
const DPEC_ROSTER = [
  { role: "chairman", person: person("u-fahad", "Fahad Al-Rasheed", "\u0641\u0647\u062F \u0627\u0644\u0631\u0634\u064A\u062F", "DP Evaluation Committee Chairman", "\u0631\u0626\u064A\u0633 \u0644\u062C\u0646\u0629 \u062A\u0642\u064A\u064A\u0645 \u0627\u0644\u0634\u0631\u0627\u0621 \u0627\u0644\u0645\u0628\u0627\u0634\u0631", "Procurement", "\u0627\u0644\u0645\u0634\u062A\u0631\u064A\u0627\u062A") },
  { role: "secretary", person: person("u-lina", "Lina Al-Shammari", "\u0644\u064A\u0646\u0627 \u0627\u0644\u0634\u0645\u0631\u064A", "Committee Officer", "\u0623\u062E\u0635\u0627\u0626\u064A\u0629 \u0627\u0644\u0644\u062C\u0646\u0629", "Procurement", "\u0627\u0644\u0645\u0634\u062A\u0631\u064A\u0627\u062A") },
  { role: "procurement", person: person("u-yasser", "Yasser Al-Ghamdi", "\u064A\u0627\u0633\u0631 \u0627\u0644\u063A\u0627\u0645\u062F\u064A", "Procurement member", "\u0639\u0636\u0648 \u0627\u0644\u0645\u0634\u062A\u0631\u064A\u0627\u062A", "Procurement", "\u0627\u0644\u0645\u0634\u062A\u0631\u064A\u0627\u062A") }
];
const ALTERNATES = {
  secretary: [person("u-dana", "Dana Al-Subaie", "\u062F\u0627\u0646\u0629 \u0627\u0644\u0633\u0628\u064A\u0639\u064A", "Committee Secretary", "\u0623\u0645\u064A\u0646\u0629 \u0627\u0644\u0644\u062C\u0646\u0629", "Procurement", "\u0627\u0644\u0645\u0634\u062A\u0631\u064A\u0627\u062A")],
  legal: [person("u-rana", "Rana Al-Qahtani", "\u0631\u0646\u0627 \u0627\u0644\u0642\u062D\u0637\u0627\u0646\u064A", "Legal member", "\u0627\u0644\u0639\u0636\u0648 \u0627\u0644\u0642\u0627\u0646\u0648\u0646\u064A", "Legal", "\u0627\u0644\u0634\u0624\u0648\u0646 \u0627\u0644\u0642\u0627\u0646\u0648\u0646\u064A\u0629")],
  finance: [person("u-bader", "Bader Al-Dossari", "\u0628\u062F\u0631 \u0627\u0644\u062F\u0648\u0633\u0631\u064A", "Finance member", "\u0627\u0644\u0639\u0636\u0648 \u0627\u0644\u0645\u0627\u0644\u064A", "Finance", "\u0627\u0644\u0645\u0627\u0644\u064A\u0629")],
  procurement: [person("u-hind", "Hind Al-Harbi", "\u0647\u0646\u062F \u0627\u0644\u062D\u0631\u0628\u064A", "Procurement member", "\u0639\u0636\u0648 \u0627\u0644\u0645\u0634\u062A\u0631\u064A\u0627\u062A", "Procurement", "\u0627\u0644\u0645\u0634\u062A\u0631\u064A\u0627\u062A")],
  technical: [
    person("u-sara", "Sara Al-Zahrani", "\u0633\u0627\u0631\u0629 \u0627\u0644\u0632\u0647\u0631\u0627\u0646\u064A", "Technical member", "\u0627\u0644\u0639\u0636\u0648 \u0627\u0644\u0641\u0646\u064A", "IT & Digital", "\u062A\u0642\u0646\u064A\u0629 \u0627\u0644\u0645\u0639\u0644\u0648\u0645\u0627\u062A \u0648\u0627\u0644\u062A\u062D\u0648\u0644 \u0627\u0644\u0631\u0642\u0645\u064A"),
    person("u-majedt", "Majed Al-Otaibi", "\u0645\u0627\u062C\u062F \u0627\u0644\u0639\u062A\u064A\u0628\u064A", "Technical member", "\u0627\u0644\u0639\u0636\u0648 \u0627\u0644\u0641\u0646\u064A", "IT Infrastructure", "\u0627\u0644\u0628\u0646\u064A\u0629 \u0627\u0644\u062A\u062D\u062A\u064A\u0629"),
    person("u-amal", "Amal Al-Shehri", "\u0623\u0645\u0644 \u0627\u0644\u0634\u0647\u0631\u064A", "Technical member", "\u0627\u0644\u0639\u0636\u0648 \u0627\u0644\u0641\u0646\u064A", "Facilities", "\u0627\u0644\u0645\u0631\u0627\u0641\u0642")
  ]
};
const REPLACE_REASONS = [
  { en: "Conflict of interest", ar: "\u062A\u0639\u0627\u0631\u0636 \u0645\u0635\u0627\u0644\u062D" },
  { en: "On leave", ar: "\u0641\u064A \u0625\u062C\u0627\u0632\u0629" },
  { en: "Workload", ar: "\u0636\u063A\u0637 \u0627\u0644\u0639\u0645\u0644" },
  { en: "Other", ar: "\u0623\u062E\u0631\u0649" }
];
const SEAT_LABEL = {
  chairman: { en: "Chairman", ar: "\u0627\u0644\u0631\u0626\u064A\u0633" },
  secretary: { en: "Secretary", ar: "\u0627\u0644\u0623\u0645\u064A\u0646" },
  legal: { en: "Legal", ar: "\u0642\u0627\u0646\u0648\u0646\u064A" },
  finance: { en: "Finance", ar: "\u0645\u0627\u0644\u064A" },
  procurement: { en: "Procurement", ar: "\u0627\u0644\u0645\u0634\u062A\u0631\u064A\u0627\u062A" },
  technical: { en: "Technical", ar: "\u0641\u0646\u064A" }
};
const COMMITTEE_LABEL = {
  boc: { en: "Bid Opening Committee", ar: "\u0644\u062C\u0646\u0629 \u0641\u062A\u062D \u0627\u0644\u0639\u0631\u0648\u0636" },
  dpec: { en: "DP Evaluation Committee", ar: "\u0644\u062C\u0646\u0629 \u062A\u0642\u064A\u064A\u0645 \u0627\u0644\u0634\u0631\u0627\u0621 \u0627\u0644\u0645\u0628\u0627\u0634\u0631" },
  bec: { en: "Bid Evaluation Committee", ar: "\u0644\u062C\u0646\u0629 \u0641\u062D\u0635 \u0627\u0644\u0639\u0631\u0648\u0636" }
};
const DOC_ITEMS = [
  { id: "tech-offer", en: "Technical offer", ar: "\u0627\u0644\u0639\u0631\u0636 \u0627\u0644\u0641\u0646\u064A", required: true },
  { id: "fin-offer", en: "Financial offer", ar: "\u0627\u0644\u0639\u0631\u0636 \u0627\u0644\u0645\u0627\u0644\u064A", required: true },
  { id: "bank", en: "Bank guarantee", ar: "\u0627\u0644\u0636\u0645\u0627\u0646 \u0627\u0644\u0628\u0646\u0643\u064A", required: true },
  { id: "cr", en: "Commercial register / licences", ar: "\u0627\u0644\u0633\u062C\u0644 \u0627\u0644\u062A\u062C\u0627\u0631\u064A / \u0627\u0644\u062A\u0631\u0627\u062E\u064A\u0635", required: true },
  { id: "zakat", en: "Zakat or tax certificate", ar: "\u0634\u0647\u0627\u062F\u0629 \u0627\u0644\u0632\u0643\u0627\u0629 \u0623\u0648 \u0627\u0644\u0636\u0631\u064A\u0628\u0629", required: true },
  { id: "gosi", en: "GOSI certificate", ar: "\u0634\u0647\u0627\u062F\u0629 \u0627\u0644\u062A\u0623\u0645\u064A\u0646\u0627\u062A \u0627\u0644\u0627\u062C\u062A\u0645\u0627\u0639\u064A\u0629", required: true },
  { id: "chamber", en: "Chamber of Commerce membership", ar: "\u0639\u0636\u0648\u064A\u0629 \u0627\u0644\u063A\u0631\u0641\u0629 \u0627\u0644\u062A\u062C\u0627\u0631\u064A\u0629", required: true },
  { id: "saudization", en: "Saudization certificate", ar: "\u0634\u0647\u0627\u062F\u0629 \u0627\u0644\u0633\u0639\u0648\u062F\u0629", required: true },
  { id: "sme", en: "SME certificate (if applicable)", ar: "\u0634\u0647\u0627\u062F\u0629 \u0627\u0644\u0645\u0646\u0634\u0622\u062A \u0627\u0644\u0635\u063A\u064A\u0631\u0629 \u0648\u0627\u0644\u0645\u062A\u0648\u0633\u0637\u0629 (\u0625\u0646 \u0648\u062C\u062F\u062A)", required: false },
  { id: "other", en: "Other documents", ar: "\u0645\u0633\u062A\u0646\u062F\u0627\u062A \u0623\u062E\u0631\u0649", required: false }
];
const DOC_STATUS = [
  { id: "valid", en: "Valid", ar: "\u0633\u0627\u0631\u064D", cls: "text-success-700", on: "bg-success-50 text-success-700 ring-success-300" },
  { id: "expired", en: "Expired", ar: "\u0645\u0646\u062A\u0647\u064D", cls: "text-warning-700", on: "bg-warning-50 text-warning-800 ring-warning-300" },
  { id: "missing", en: "Missing", ar: "\u063A\u064A\u0631 \u0645\u0631\u0641\u0642", cls: "text-error-700", on: "bg-error-50 text-error-700 ring-error-300" }
];
const ETIMAD_BIDDERS = [
  { name: "Najd Digital Solutions", cr: "1010216853", price: 962e4, bidNo: "BID-260139-0007", submitted: "-2T10:42", validity: 90, files: 11, bond: { bank: "Saudi National Bank", amount: 192400, days: 120 } },
  { name: "Rawabi Tech Systems", cr: "1010459472", price: 8975e3, bidNo: "BID-260139-0011", submitted: "-2T13:05", validity: 90, files: 10, bond: { bank: "Al Rajhi Bank", amount: 179500, days: 120 } },
  { name: "Khaleej Information Systems", cr: "1010074863", price: 1024e4, bidNo: "BID-260139-0015", submitted: "-1T09:18", validity: 60, files: 8, bond: { bank: "Riyad Bank", amount: 102400, days: 90 } }
];
const ETIMAD_WITHDRAWN = [{ name: "Tamkeen Cloud Services", cr: "1010558120" }];
const rel = (spec) => {
  const [d, hm] = spec.split("T");
  const x = /* @__PURE__ */ new Date();
  x.setDate(x.getDate() + Number(d));
  const [h, m] = hm.split(":").map(Number);
  x.setHours(h, m, 0, 0);
  return x.toISOString();
};
const plusDays = (n) => {
  const x = /* @__PURE__ */ new Date();
  x.setDate(x.getDate() + n);
  return x.toISOString().slice(0, 10);
};
const envelopeOf = (r) => r?.procMethod?.envelope === "two" ? "two" : "one";
const priceSealed = (o, r) => o.committee === "boc" && envelopeOf(r) === "two" && !o.momAt;
function seatsFrom(kind) {
  return (kind === "boc" ? BOC_ROSTER : DPEC_ROSTER).map((s) => ({ role: s.role, person: s.person, attending: true }));
}
function newOpening(kind) {
  return { committee: kind, vendors: [], seats: seatsFrom(kind), openingDate: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) };
}
const vendorFrom = (b, i) => ({
  id: `v${i + 1}`,
  name: b.name,
  cr: b.cr,
  docs: {},
  price: void 0,
  ...b.bidNo ? { bidNo: b.bidNo, submittedAt: rel(b.submitted), validityDays: b.validity, fileCount: b.files, bond: { bank: b.bond.bank, amount: b.bond.amount, validUntil: plusDays(b.bond.days) } } : {}
});
const etimadSession = () => ({
  openingTime: "10:00",
  mode: "etimad",
  location: "Committee room 3, HQ",
  formationNo: "CF-2026-014",
  formationDate: "2026-01-05",
  withdrawn: ETIMAD_WITHDRAWN.map((w) => ({ ...w, at: rel("-1T16:30") }))
});
const members = (o) => o.seats.filter((s) => s.role !== "chairman" && s.role !== "secretary");
const attending = (o) => members(o).filter((s) => s.attending);
const seatOf = (o, role) => o.seats.find((s) => s.role === role);
function vendorDocs(v) {
  const req = DOC_ITEMS.filter((d) => d.required);
  const set = req.filter((d) => v.docs[d.id]).length;
  const issues = DOC_ITEMS.filter((d) => v.docs[d.id] && v.docs[d.id] !== "valid").length;
  return { set, total: req.length, issues, done: set === req.length };
}
function vendorReady(v, o, r) {
  const needPrice = !priceSealed(o, r);
  return vendorDocs(v).done && (!needPrice || (v.price ?? 0) > 0) && (o.committee !== "dpec" || v.techPass != null);
}
const lowestPassing = (o) => [...o.vendors].filter((v) => v.techPass !== false && v.price).sort((a, b) => (a.price ?? 0) - (b.price ?? 0))[0];
const suggestedVendor = lowestPassing;
const specialDp = (o) => !!o?.dp?.special;
function committeeNeeds(task) {
  const o = task.rfp?.opening;
  const r = task.rfp;
  const out = { done: 0, total: 0, missing: [] };
  const need = (ok, en, ar) => {
    out.total++;
    if (ok) out.done++;
    else out.missing.push({ en, ar });
  };
  switch (task.committee) {
    case "raise-opening":
      need(!!o?.source, "Upload the Etimad opening report or choose manual entry", "\u0627\u0631\u0641\u0639 \u062A\u0642\u0631\u064A\u0631 \u0641\u062A\u062D \u0627\u0644\u0639\u0631\u0648\u0636 \u0645\u0646 \u0627\u0639\u062A\u0645\u0627\u062F \u0623\u0648 \u0627\u062E\u062A\u0631 \u0627\u0644\u0625\u062F\u062E\u0627\u0644 \u0627\u0644\u064A\u062F\u0648\u064A");
      need(!!o?.vendors.length && o.vendors.every((v) => v.name.trim() && v.cr.trim()), "Add every bidder with its commercial register number", "\u0623\u0636\u0641 \u0643\u0644 \u0645\u0648\u0631\u062F \u0645\u0639 \u0631\u0642\u0645 \u0627\u0644\u0633\u062C\u0644 \u0627\u0644\u062A\u062C\u0627\u0631\u064A");
      need(!!o?.openingDate, "Set the opening date", "\u062D\u062F\u062F \u062A\u0627\u0631\u064A\u062E \u0627\u0644\u0641\u062A\u062D");
      break;
    case "assign":
      need(!!o && !!seatOf(o, "secretary"), "Assign the Secretary", "\u0623\u0633\u0646\u062F \u0623\u0645\u064A\u0646 \u0627\u0644\u0644\u062C\u0646\u0629");
      if (o?.committee === "dpec") need(!!o && !!seatOf(o, "technical"), "Nominate the Technical member", "\u0631\u0634\u0651\u062D \u0627\u0644\u0639\u0636\u0648 \u0627\u0644\u0641\u0646\u064A");
      need(!!o && attending(o).length >= 2, "At least two members attending", "\u0639\u0636\u0648\u0627\u0646 \u062D\u0627\u0636\u0631\u0627\u0646 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644");
      break;
    case "record":
    case "dp-evaluate":
      need(!!o?.vendors.length && o.vendors.every((v) => vendorReady(v, o, r)), task.committee === "dp-evaluate" ? "Check documents, price and technical result for every vendor" : "Check every vendor\u2019s documents", task.committee === "dp-evaluate" ? "\u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u0645\u0633\u062A\u0646\u062F\u0627\u062A \u0648\u0627\u0644\u0633\u0639\u0631 \u0648\u0627\u0644\u0646\u062A\u064A\u062C\u0629 \u0627\u0644\u0641\u0646\u064A\u0629 \u0644\u0643\u0644 \u0645\u0648\u0631\u062F" : "\u062A\u062D\u0642\u0642 \u0645\u0646 \u0645\u0633\u062A\u0646\u062F\u0627\u062A \u0643\u0644 \u0645\u0648\u0631\u062F");
      break;
    case "verify":
      need(!!o && attending(o).every((s) => s.coi), "Every attending member declares no conflict of interest", "\u064A\u0642\u0631 \u0643\u0644 \u0639\u0636\u0648 \u062D\u0627\u0636\u0631 \u0628\u0639\u062F\u0645 \u0648\u062C\u0648\u062F \u062A\u0639\u0627\u0631\u0636 \u0645\u0635\u0627\u0644\u062D");
      need(!!o && attending(o).every((s) => s.approval === "approved"), "Every attending member approves the opening", "\u064A\u0639\u062A\u0645\u062F \u0643\u0644 \u0639\u0636\u0648 \u062D\u0627\u0636\u0631 \u0645\u062D\u0636\u0631 \u0627\u0644\u0641\u062A\u062D");
      break;
    case "mom":
      need(!!o?.chairmanNote?.trim(), "Add the Chairman\u2019s comments for the MoM", "\u0623\u0636\u0641 \u0645\u0644\u0627\u062D\u0638\u0627\u062A \u0627\u0644\u0631\u0626\u064A\u0633 \u0644\u0644\u0645\u062D\u0636\u0631");
      break;
    case "fin-opening": {
      const pass = o?.vendors.filter((v) => v.techPass) ?? [];
      need(pass.length > 0 && pass.every((v) => (v.price ?? 0) > 0), "Enter the price for every technically passing vendor", "\u0623\u062F\u062E\u0644 \u0627\u0644\u0633\u0639\u0631 \u0644\u0643\u0644 \u0645\u0648\u0631\u062F \u0645\u062C\u062A\u0627\u0632 \u0641\u0646\u064A\u0627\u064B");
      break;
    }
    case "dp-select":
      need(!!o?.dp?.selected, "Select the vendor", "\u0627\u062E\u062A\u0631 \u0627\u0644\u0645\u0648\u0631\u062F");
      if (o?.dp?.selected && o.dp.selected !== suggestedVendor(o)?.id) need(!!o.dp.reason?.trim(), "Give a reason for not choosing the lowest passing offer", "\u0627\u0630\u0643\u0631 \u0633\u0628\u0628 \u0639\u062F\u0645 \u0627\u062E\u062A\u064A\u0627\u0631 \u0623\u0642\u0644 \u0639\u0631\u0636 \u0645\u062C\u062A\u0627\u0632");
      break;
    default:
      evalNeeds(task, need);
  }
  return out;
}
const fmtSar = (n) => n == null ? "\u2014" : `SAR ${n.toLocaleString("en-US")}`;
export {
  ALTERNATES,
  BOC_ROSTER,
  COMMITTEE_LABEL,
  DOC_ITEMS,
  DOC_STATUS,
  DPEC_ROSTER,
  ETIMAD_BIDDERS,
  ETIMAD_WITHDRAWN,
  REPLACE_REASONS,
  SEAT_LABEL,
  attending,
  committeeNeeds,
  envelopeOf,
  etimadSession,
  fmtSar,
  members,
  newOpening,
  priceSealed,
  seatOf,
  seatsFrom,
  specialDp,
  suggestedVendor,
  vendorDocs,
  vendorFrom,
  vendorReady
};

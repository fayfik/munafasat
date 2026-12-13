// Standard content library for the non-AI build. In production an Admin role
// manages these in the backend (versioned, on/off); the prototype ships a
// sample set. Every insert is a starting point the requester edits.
import { AI_PAYMENTS, AI_TECH_REQ, AI_EVAL, AI_TECH_DOCS } from './newRequest.js';

export const LIBRARY_VERSION = 'Standard library v2026.1 · managed by Procurement';

/* Placeholders the requester must replace — [like this]. */
export const PLACEHOLDER_RX = /\[[^\]\n]{2,60}\]/g;
export const placeholdersIn = (text) => (String(text || '').match(PLACEHOLDER_RX) || []);

/* ── Scope of work templates, by delivery type ───────────────────────────── */
export const SCOPE_TEMPLATES = [
  { id: 'software', title: 'Software & systems', desc: 'Implementation, configuration, integration and support of a system',
    text: `This request covers the [supply / subscription], implementation and support of [system name] for [department].

Deliverables:
1. [Licences or subscription for N users, and for how long].
2. Design, configuration and testing of [modules or functions].
3. Integration with [SAP ECC / other systems].
4. Data migration of [which data] from [current system].
5. Training for [N] users and [N] administrators, with documentation.

Location: [where the work happens]; all data is hosted in the Kingdom of Saudi Arabia.
The vendor is responsible for: project management, delivery to the agreed plan, and warranty support for [N] months after go-live.
Out of scope: [anything the vendor does not provide].` },
  { id: 'services', title: 'Professional or managed services', desc: 'People-based services over a period, with service levels',
    text: `This request covers [service] for [department] for [duration].

Deliverables:
1. [Service activity] at [frequency], reported [monthly].
2. A named team of [N] [roles], working [on site / remotely].
3. Service levels: [response and resolution times], with penalties for misses.

Location: [where the work happens].
The vendor is responsible for: staffing, tools, quality checks and monthly reporting.
Out of scope: [anything the vendor does not provide].` },
  { id: 'goods', title: 'Supply of goods', desc: 'Equipment or materials delivered and installed',
    text: `This request covers the supply and delivery of [items] to [location].

Deliverables:
1. [Quantity] × [item], to the specifications in the bill of quantities.
2. Delivery to [location] by [date or weeks after the purchase order].
3. Installation and testing of [items, if any].
4. Warranty of [N] months, with on-site replacement within [N] business days.

The vendor is responsible for: delivery, unloading, installation and removal of packaging.
Out of scope: [anything the vendor does not provide].` },
  { id: 'works', title: 'Works & fit-out', desc: 'Construction, renovation or fit-out on site',
    text: `This request covers [works] at [building, floor and area].

Deliverables:
1. Site survey and detailed design for approval.
2. [Works], to the drawings and the bill of quantities.
3. Health and safety plan, permits and site supervision.
4. Handover with as-built drawings and a [N]-month defects liability period.

The vendor is responsible for: materials, labour, equipment, waste removal and keeping the site safe.
Out of scope: [anything the vendor does not provide].` },
];

/* ── Standard clauses for scope-specific terms ───────────────────────────── */
export const CLAUSES = [
  { id: 'nca', title: 'NCA cybersecurity controls', text: 'The vendor complies with the National Cybersecurity Authority Essential Cybersecurity Controls (ECC-1:2018) and all applicable cybersecurity regulations.' },
  { id: 'residency', title: 'Data residency', text: 'All data is stored and processed within the Kingdom of Saudi Arabia. No data is transferred outside the Kingdom without written approval.' },
  { id: 'confidentiality', title: 'Confidentiality', text: 'The vendor keeps all information received under this contract confidential during the contract and for five years after it ends.' },
  { id: 'warranty', title: 'Warranty', text: 'The vendor warrants all deliverables for 12 months from final acceptance and fixes defects at no extra cost.' },
  { id: 'subcontracting', title: 'Subcontracting', text: 'The vendor does not subcontract any part of the work without written approval, and stays responsible for subcontracted work.' },
  { id: 'saudization', title: 'Saudization and local content', text: 'The vendor meets the Saudization percentage for its sector and the local content requirements of the Local Content and Government Procurement Authority.' },
  { id: 'exit', title: 'Exit and handover', text: 'On expiry or termination, the vendor hands over all data in an open format and supports the transition for up to 90 days.' },
];

/* ── Organisation locations ──────────────────────────────────────────────── */
export const LOCATIONS = [
  'Head office — King Fahd Road, Riyadh',
  'Data center — Riyadh (primary)',
  'Disaster recovery site — Dammam',
  'Jeddah branch — Al-Andalus District',
  'Vendor premises, with data kept in the Kingdom',
];

/* ── Payment schedules ───────────────────────────────────────────────────── */
export const PAY_SCHEDULES = [
  { id: 'project', title: 'Project delivery · 6 stages', desc: '15 · 20 · 25 · 20 · 15 · 5 — tied to design, build, UAT and go-live', rows: AI_PAYMENTS },
  { id: 'services', title: 'Services over a period · 3 stages', desc: '15 · 55 · 30 — mobilisation, delivery period, final acceptance', rows: [
    { stageName: 'Mobilisation', durationDays: 30, itemsDeliverables: 'Team on board, service plan approved', percentage: 15 },
    { stageName: 'Service delivery', durationDays: 300, itemsDeliverables: 'Monthly service reports meeting the service levels', percentage: 55 },
    { stageName: 'Final acceptance', durationDays: 30, itemsDeliverables: 'Final report, handover and acceptance certificate', percentage: 30 },
  ] },
  { id: 'goods', title: 'Supply of goods · 4 stages', desc: '10 · 40 · 30 · 20 — order, delivery, installation, acceptance', rows: [
    { stageName: 'Order confirmation', durationDays: 14, itemsDeliverables: 'Order confirmation and delivery plan', percentage: 10 },
    { stageName: 'Delivery', durationDays: 60, itemsDeliverables: 'Delivered items, delivery notes and serial numbers', percentage: 40 },
    { stageName: 'Installation', durationDays: 30, itemsDeliverables: 'Installed and tested items, installation report', percentage: 30 },
    { stageName: 'Final acceptance', durationDays: 30, itemsDeliverables: 'Acceptance certificate and warranty documents', percentage: 20 },
  ] },
];

/* ── Technical documents vendors submit ──────────────────────────────────── */
export const DOC_SETS = [
  { id: 'software', title: 'Software & systems', docs: AI_TECH_DOCS },
  { id: 'services', title: 'Professional or managed services', docs: ['Service delivery methodology', 'Proposed team CVs and certifications', 'Service level commitments and reporting samples', 'Client references for similar services'] },
  { id: 'goods', title: 'Supply of goods', docs: ['Product datasheets and specifications', 'Manufacturer authorisation letter', 'Delivery and installation plan', 'Warranty terms'] },
];

/* ── Technical requirements by topic ─────────────────────────────────────── */
export const REQ_LIBRARY = [
  { id: 'cyber', title: 'Cybersecurity', rows: [
    AI_TECH_REQ[5],
    { requirement: 'Penetration testing', description: 'Independent penetration test before go-live and yearly; critical findings fixed within 30 days.' },
    { requirement: 'Security event logging', description: 'Administrative and access events are logged and sent to the organisation SIEM for 12 months.' },
  ] },
  { id: 'hosting', title: 'Hosting & data', rows: [AI_TECH_REQ[6], { requirement: 'Backup and restore', description: 'Daily backups kept for 30 days; restore tested twice a year.' }] },
  { id: 'sla', title: 'Service levels & performance', rows: [AI_TECH_REQ[1], AI_TECH_REQ[7], AI_TECH_REQ[0]] },
  { id: 'integration', title: 'Integration & compliance', rows: [AI_TECH_REQ[4], AI_TECH_REQ[3]] },
  { id: 'language', title: 'Language & accessibility', rows: [AI_TECH_REQ[2], { requirement: 'Accessibility', description: 'User interface meets WCAG 2.1 AA.' }] },
  { id: 'training', title: 'Training & handover', rows: [
    { requirement: 'User training', description: 'Role-based training for all users, with materials in Arabic and English.' },
    { requirement: 'Knowledge transfer', description: 'Administrator training and full documentation handed over before project closure.' },
  ] },
];

/* ── Evaluation criteria sets ────────────────────────────────────────────── */
export const CRITERIA_SETS = [
  { id: 'impl', title: 'System implementation', desc: '30 · 25 · 20 · 15 · 10 — approach, team, samples, plan, support', rows: AI_EVAL },
  { id: 'services', title: 'Services', desc: '40 · 30 · 20 · 10 — methodology, team, service levels, references', rows: [
    { description: 'Service methodology', howApplied: 'Scored on how clearly the vendor explains how the service is run, measured and improved.', weight: 40 },
    { description: 'Team experience', howApplied: 'Scored on CVs, certifications and years of experience in similar services.', weight: 30 },
    { description: 'Service level commitments', howApplied: 'Scored on response and resolution times offered and the reporting model.', weight: 20 },
    { description: 'References', howApplied: 'Scored on at least two references for similar services in the last three years.', weight: 10 },
  ] },
  { id: 'goods', title: 'Supply of goods', desc: '50 · 25 · 25 — compliance with specification, delivery plan, warranty', rows: [
    { description: 'Compliance with the specification', howApplied: 'Scored line by line against the specification in the bill of quantities.', weight: 50 },
    { description: 'Delivery and installation plan', howApplied: 'Scored on realism of the delivery dates and the installation approach.', weight: 25 },
    { description: 'Warranty and after-sales support', howApplied: 'Scored on warranty length, replacement times and local support.', weight: 25 },
  ] },
];

/* ── Scoring guide shown to BEC technical members (replaces suggested scores) ── */
export const SCORING_GUIDE = [
  { band: '90–100', label: 'Exceeds', text: 'Meets every point in the criterion with evidence, and adds clear value beyond it.' },
  { band: '70–89', label: 'Meets', text: 'Meets the criterion with evidence; minor gaps that don’t affect delivery.' },
  { band: '50–69', label: 'Partly meets', text: 'Meets some points; gaps need clarification or add delivery risk.' },
  { band: '0–49', label: 'Does not meet', text: 'Missing or unsupported; the criterion is not addressed.' },
];

/* ── Standard reviewer comments (qualification above the typical range) ──── */
export const stdQualComment = (name, value, typical) => `${name}: ${value} is above the typical range (${typical}) for this project profile. Please lower it to the typical range or explain why it is needed.`;

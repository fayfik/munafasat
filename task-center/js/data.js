/* Studies Task Center — sample data (all names, clients and figures are illustrative) */
(function () {
  const DAY = 864e5;
  const T0 = new Date(); T0.setHours(9, 0, 0, 0);
  const D = (off, h) => { const d = new Date(T0.getTime() + off * DAY); if (h != null) d.setHours(h, 0, 0, 0); return d.toISOString(); };

  const PEOPLE = {
    'u-noura':  { name: 'Noura Al-Harbi', ar: 'نورة الحربي', role: 'officer', dept: 'PSD', title: 'Technical Officer', titleAr: 'أخصائية فنية', team: 'u-khalid', cap: 6, skills: ['FTR', 'Investment review', 'Opinions'] },
    'u-omar':   { name: 'Omar Al-Shehri', ar: 'عمر الشهري', role: 'officer', dept: 'PSD', title: 'Civil Officer', titleAr: 'أخصائي مدني', team: 'u-khalid', cap: 5, skills: ['Civil', 'Conditions'] },
    'u-yousef': { name: 'Yousef Al-Dosari', ar: 'يوسف الدوسري', role: 'officer', dept: 'PSD', title: 'Safety Officer', titleAr: 'أخصائي سلامة', team: 'u-khalid', cap: 5, skills: ['Safety', 'Site visits'], leave: [3, 7] },
    'u-faisal': { name: 'Faisal Al-Mutairi', ar: 'فيصل المطيري', role: 'officer', dept: 'MSD', title: 'Market Analyst', titleAr: 'محلل أسواق', team: 'u-reem', cap: 6, skills: ['FMR', 'IT report', 'Opinions'] },
    'u-lama':   { name: 'Lama Al-Qahtani', ar: 'لمى القحطاني', role: 'officer', dept: 'MSD', title: 'Market Analyst', titleAr: 'محللة أسواق', team: 'u-reem', cap: 5, skills: ['Product report', 'Economic impact'] },
    'u-khalid': { name: 'Khalid Al-Ghamdi', ar: 'خالد الغامدي', role: 'tl', dept: 'PSD', title: 'Team Leader · PSD Div. 2', titleAr: 'قائد فريق · إدارة الدراسات الفنية' },
    'u-reem':   { name: 'Reem Al-Otaibi', ar: 'ريم العتيبي', role: 'tl', dept: 'MSD', title: 'Team Leader · MSD Div. 1', titleAr: 'قائدة فريق · إدارة الدراسات التسويقية' },
    'u-ahmed':  { name: 'Ahmed Al-Zahrani', ar: 'أحمد الزهراني', role: 'dm', dept: 'PSD', title: 'Division Manager · PSD', titleAr: 'مدير قسم · الدراسات الفنية' },
    'u-huda':   { name: 'Huda Al-Saleh', ar: 'هدى الصالح', role: 'dm', dept: 'MSD', title: 'Division Manager · MSD', titleAr: 'مديرة قسم · الدراسات التسويقية' },
    'u-sara':   { name: 'Dr. Sara Al-Rashid', ar: 'د. سارة الراشد', role: 'director', dept: 'ALL', title: 'Director, Studies', titleAr: 'مديرة الدراسات' },
    'u-faraj':  { name: 'Mohammed Al-Faraj', ar: 'محمد الفرج', role: 'rm', dept: 'Credit', title: 'Relationship Manager', titleAr: 'مدير علاقة' },
    'u-sudairi':{ name: 'Abdullah Al-Sudairi', ar: 'عبدالله السديري', role: 'rm', dept: 'Credit', title: 'Portfolio Manager', titleAr: 'مدير محفظة' },
  };
  const ACTING = ['u-noura', 'u-faisal', 'u-khalid', 'u-reem', 'u-ahmed', 'u-huda', 'u-sara'];

  const TYPES = {
    ftr:       { en: 'Full Technical Report', ar: 'التقرير الفني الشامل', short: 'FTR', dept: 'PSD', sla: 15, director: true, tpl: 'ftr' },
    rftr:      { en: 'Revised FTR', ar: 'تقرير فني معدّل', short: 'R-FTR', dept: 'PSD', sla: 7, tpl: 'ftr' },
    civil:     { en: 'Civil Study Report', ar: 'تقرير الدراسة المدنية', short: 'Civil', dept: 'PSD', sla: 10, tpl: 'civil' },
    safety:    { en: 'Safety Report', ar: 'تقرير السلامة', short: 'Safety', dept: 'PSD', sla: 8, tpl: 'generic' },
    ir:        { en: 'Investment Review', ar: 'مراجعة استثمارية', short: 'IR', dept: 'PSD', sla: 10, director: true, tpl: 'generic' },
    prescreen: { en: 'Pre-screening', ar: 'فحص أولي', short: 'Pre-screen', dept: 'PSD', sla: 3, tpl: 'opinion' },
    fmr:       { en: 'Full Marketing Report', ar: 'التقرير التسويقي الشامل', short: 'FMR', dept: 'MSD', sla: 12, director: true, tpl: 'fmr' },
    product:   { en: 'Product Report', ar: 'تقرير المنتج', short: 'Product', dept: 'MSD', sla: 8, tpl: 'fmr' },
    it:        { en: 'IT Report', ar: 'تقرير IT', short: 'IT', dept: 'MSD', sla: 6, tpl: 'generic' },
    econ:      { en: 'Economic Impact Report', ar: 'تقرير الأثر الاقتصادي', short: 'Econ.', dept: 'MSD', sla: 6, tpl: 'generic' },
    opinion:   { en: 'Opinion Request', ar: 'طلب رأي', short: 'Opinion', dept: 'ANY', sla: 3, tpl: 'opinion' },
    condition: { en: 'Condition Fulfilment', ar: 'استيفاء شرط', short: 'Condition', dept: 'ANY', sla: 4, tpl: 'opinion' },
  };

  const CLIENTS = [
    { en: 'Yanbu Green Cement Co.', ar: 'شركة ينبع للأسمنت الأخضر', sector: 'Building materials', city: 'Yanbu Industrial City', loan: 420, la: 'LA-2026-0412', hs: '2523.29' },
    { en: 'Jubail Advanced Polymers Co.', ar: 'شركة الجبيل للبوليمرات المتقدمة', sector: 'Petrochemicals', city: 'Jubail Industrial City', loan: 610, la: 'LA-2026-0388', hs: '3901.10' },
    { en: 'Tabuk Food Processing Co.', ar: 'شركة تبوك للصناعات الغذائية', sector: 'Food processing', city: 'Tabuk', loan: 145, la: 'LA-2026-0431', hs: '2008.99' },
    { en: 'Riyadh Smart Packaging Industries', ar: 'مصانع الرياض للتغليف الذكي', sector: 'Packaging', city: 'Riyadh 2nd Industrial City', loan: 88, la: 'LA-2026-0447', hs: '4819.10' },
    { en: 'Dammam Steel Pipes Co.', ar: 'شركة الدمام للأنابيب الفولاذية', sector: 'Metals', city: 'Dammam 3rd Industrial City', loan: 260, la: 'LA-2026-0395', hs: '7306.30' },
    { en: 'Qassim Dates Processing Plant', ar: 'مصنع القصيم لتصنيع التمور', sector: 'Food processing', city: 'Buraidah', loan: 72, la: 'LA-2026-0402', hs: '0804.10' },
    { en: 'Rabigh Pharmaceutical Industries', ar: 'شركة رابغ للصناعات الدوائية', sector: 'Pharmaceuticals', city: 'Rabigh', loan: 330, la: 'LA-2026-0374', hs: '3004.90' },
    { en: 'Hail Dairy Products Co.', ar: 'شركة حائل لمنتجات الألبان', sector: 'Food processing', city: 'Hail', loan: 190, la: 'LA-2026-0360', hs: '0402.21' },
    { en: 'Jeddah Aluminium Extrusion Co.', ar: 'شركة جدة لبثق الألمنيوم', sector: 'Metals', city: 'Jeddah 3rd Industrial City', loan: 155, la: 'LA-2026-0455', hs: '7604.29' },
    { en: 'Sudair Solar Glass Manufacturing', ar: 'شركة سدير لتصنيع الزجاج الشمسي', sector: 'Renewables', city: 'Sudair Industrial City', loan: 540, la: 'LA-2026-0419', hs: '7007.19' },
  ];

  const STEPS = [
    { k: 'received', who: 'system', en: 'Request received', ar: 'استلام الطلب', sla: 0 },
    { k: 'triage', who: 'dm', en: 'Triage & assign TL', ar: 'الفرز والإسناد لقائد الفريق', sla: 1 },
    { k: 'assign', who: 'tl', en: 'Assign officer', ar: 'الإسناد للأخصائي', sla: 1 },
    { k: 'prepare', who: 'officer', en: 'Prepare report', ar: 'إعداد التقرير', sla: null },
    { k: 'tlreview', who: 'tl', en: 'Team Lead review', ar: 'مراجعة قائد الفريق', sla: 2 },
    { k: 'dmapprove', who: 'dm', en: 'Division Manager approval', ar: 'اعتماد مدير القسم', sla: 2 },
    { k: 'director', who: 'director', en: 'Director sign-off', ar: 'اعتماد المديرة', sla: 2 },
    { k: 'publish', who: 'system', en: 'Published to Tamkeen+', ar: 'نشر في تمكين+', sla: 0 },
  ];

  // [id, type, client, dept, officer, status, stage, receivedOffset, priority, progress, extra]
  const ROWS = [
    ['PSD-FTR-2611', 'ftr', 0, 'PSD', 'u-noura', 'inprogress', 3, -11, 'high', 55, { deps: ['MSD-FMR-2603'], flagship: true }],
    ['PSD-RFTR-2598', 'rftr', 1, 'PSD', 'u-noura', 'returned', 3, -5, 'critical', 70, { returned: 1 }],
    ['PSD-CIV-2620', 'civil', 2, 'PSD', 'u-omar', 'inprogress', 3, -4, 'medium', 30],
    ['PSD-SAF-2617', 'safety', 4, 'PSD', 'u-yousef', 'draft', 3, -6, 'medium', 65],
    ['PSD-OPN-2624', 'opinion', 6, 'PSD', 'u-noura', 'onhold', 3, -2, 'high', 20, { hold: 'Awaiting RM — updated machinery quotations' }],
    ['PSD-FTR-2605', 'ftr', 9, 'PSD', 'u-noura', 'review', 4, -14, 'high', 100],
    ['PSD-CND-2627', 'condition', 3, 'PSD', null, 'received', 1, 0, 'medium', 0],
    ['PSD-IR-2590', 'ir', 7, 'PSD', 'u-noura', 'review', 5, -9, 'medium', 100],
    ['PSD-PRE-2629', 'prescreen', 8, 'PSD', null, 'assigned', 2, -1, 'low', 0],
    ['PSD-FTR-2570', 'ftr', 5, 'PSD', 'u-noura', 'approved', 7, -40, 'medium', 100],
    ['PSD-CIV-2601', 'civil', 1, 'PSD', 'u-omar', 'review', 5, -11, 'medium', 100],
    ['PSD-SAF-2588', 'safety', 0, 'PSD', 'u-yousef', 'approved', 7, -30, 'low', 100],
    ['PSD-FTR-2630', 'ftr', 8, 'PSD', null, 'received', 1, 0, 'high', 0],
    ['PSD-OPN-2615', 'opinion', 2, 'PSD', 'u-noura', 'inprogress', 3, -3, 'medium', 40],
    ['PSD-IR-2609', 'ir', 4, 'PSD', 'u-noura', 'inprogress', 3, -12, 'high', 45],
    ['MSD-FMR-2603', 'fmr', 0, 'MSD', 'u-faisal', 'approved', 7, -22, 'high', 100],
    ['MSD-FMR-2612', 'fmr', 9, 'MSD', 'u-faisal', 'inprogress', 3, -7, 'high', 50],
    ['MSD-PRD-2619', 'product', 6, 'MSD', 'u-lama', 'draft', 3, -4, 'medium', 60],
    ['MSD-IT-2622', 'it', 3, 'MSD', 'u-faisal', 'review', 4, -5, 'medium', 100],
    ['MSD-ECO-2614', 'econ', 7, 'MSD', 'u-lama', 'inprogress', 3, -6, 'low', 35],
    ['MSD-OPN-2626', 'opinion', 5, 'MSD', null, 'received', 1, -1, 'medium', 0],
    ['MSD-PRD-2607', 'product', 1, 'MSD', 'u-lama', 'review', 5, -8, 'high', 100],
    ['MSD-FMR-2595', 'fmr', 4, 'MSD', 'u-faisal', 'review', 6, -13, 'high', 100],
    ['MSD-CND-2628', 'condition', 8, 'MSD', null, 'assigned', 2, -1, 'medium', 0],
    ['MSD-FMR-2580', 'fmr', 2, 'MSD', 'u-lama', 'approved', 7, -35, 'medium', 100],
    ['MSD-IT-2618', 'it', 1, 'MSD', 'u-faisal', 'onhold', 3, -4, 'medium', 25, { hold: 'Awaiting client — 3-year import invoices' }],
  ];

  const DESC = {
    ftr: 'Prepare the Full Technical Report for the proposed facility: verify the sponsor\'s technical submission, capital and operating costs, manufacturing process, installed capacity and implementation plan, and give recommendations for the MC submission.',
    rftr: 'The sponsor revised the capex and machinery list after the first FTR. Update the affected sections only and highlight what changed versus the approved version.',
    civil: 'Conduct the civil study for the project site: land details, buildings and sub-areas, implementation status and construction costs, ahead of the MC submission.',
    safety: 'Assess the fire, health and environmental safety plan against Civil Defence and Saudi standards, and list conditions for disbursement.',
    ir: 'Proactive investment review of an existing project showing early warning signs. Compare actual vs. planned production costs and recommend actions.',
    prescreen: 'Pre-screen the client\'s project information: confirm the submission is complete enough to start a full technical evaluation.',
    fmr: 'Prepare the Full Marketing Report: market demand and supply, imports for the last 3 years, competitors, pricing and a 5-year sales forecast for the proposed products.',
    product: 'Create the Product Report for the products proposed by the client (by HS code) and feed the results to the FMR.',
    it: 'Prepare the IT report: import-cost table per product, with data imported from previous versions where available.',
    econ: 'Prepare the Economic Impact Report: jobs, local content, import substitution and contribution to Vision 2030 targets.',
    opinion: 'The Relationship Manager requests the department\'s opinion on the client\'s latest submission before the credit committee.',
    condition: 'Review the evidence the client submitted to fulfil a loan condition and confirm whether the condition is met.',
  };

  function stepDates(rec, stage, slaDays, status) {
    const out = [];
    let t = rec;
    for (let i = 0; i < STEPS.length; i++) {
      if (i < stage || (status === 'approved' && i <= 7)) {
        out.push(Math.min(t, 0));
        const s = STEPS[i].sla == null ? Math.max(2, Math.round(slaDays * 0.6)) : Math.max(0.3, STEPS[i].sla * 0.6);
        t += s;
      } else out.push(null);
    }
    return out;
  }

  const TASKS = ROWS.map(r => {
    const [id, type, ci, dept, officer, status, stage, rec, priority, progress, extra = {}] = r;
    const ty = TYPES[type];
    const c = CLIENTS[ci];
    const isPSD = dept === 'PSD';
    const tl = isPSD ? 'u-khalid' : 'u-reem';
    const dm = isPSD ? 'u-ahmed' : 'u-huda';
    const director = !!ty.director;
    const due = rec + ty.sla;
    const dates = stepDates(rec, stage, ty.sla, status);
    const t = {
      id, type, dept, client: ci, officer, tl: stage >= 2 ? tl : null, tlPlanned: tl, dm, director, status, stage, priority, progress,
      received: D(rec, 8), due: D(due, 15), slaDays: ty.sla, stepDates: dates.map(x => x == null ? null : D(x, 10)),
      requester: ci % 2 ? 'u-sudairi' : 'u-faraj', origin: 'Tamkeen+ · ' + c.la,
      phase: ['ftr', 'civil', 'safety', 'fmr', 'product', 'it', 'econ', 'prescreen'].includes(type) ? 'Appraisal' : (type === 'ir' ? 'Loan maintenance' : 'Approval'),
      desc: DESC[type], hold: extra.hold || null, returned: extra.returned || 0, deps: extra.deps || [], flagship: !!extra.flagship,
      version: status === 'received' || status === 'assigned' ? null : ('v0.' + Math.max(1, Math.round(progress / 25))),
      tags: [ty.short, c.sector],
      checklist: [], comments: [], activity: [], docs: [],
    };
    if (status === 'approved') t.version = 'v1.0';
    return t;
  });

  // Checklists
  const CHK = {
    ftr: ['Verify sponsor submission completeness', 'Validate capital cost (land, B&CW, M&E, EPC)', 'Validate operating cost (raw materials, manpower, utilities)', 'Check standards & licences (SASO, MODON)', 'Assess technical risk', 'Draft recommendations & loan conditions'],
    fmr: ['Pull 3-year imports by HS code', 'Local producers & capacity', 'Demand / supply balance', 'Pricing benchmark', '5-year sales forecast', 'Conclusion on market viability'],
    civil: ['Land & lease documents', 'Buildings & sub-areas schedule', 'Construction cost check', 'Implementation status from site visit'],
    generic: ['Review client submission', 'Analyse & benchmark', 'Write findings', 'Recommendations'],
    opinion: ['Read RM request & context', 'Check submission', 'Write opinion', 'Send to requester'],
  };
  TASKS.forEach(t => {
    const list = CHK[TYPES[t.type].tpl] || CHK.generic;
    const doneN = Math.round(list.length * t.progress / 100);
    t.checklist = list.map((x, i) => ({ t: x, done: i < doneN }));
  });

  // Documents
  function docs(t) {
    const c = CLIENTS[t.client];
    const slug = c.en.split(' ')[0];
    const base = [
      { n: 'Feasibility study — ' + c.en + '.pdf', k: 'pdf', s: '4.2 MB', src: 'Client portal', v: 'v3', d: -9 },
      { n: 'Capex quotations (machinery).xlsx', k: 'xlsx', s: '880 KB', src: 'Client portal', v: 'v2', d: -6 },
      { n: 'Land lease contract — MODON.pdf', k: 'pdf', s: '1.1 MB', src: 'Client portal', v: 'v1', d: -12 },
      { n: 'Technical assistance opinion.docx', k: 'docx', s: '240 KB', src: 'Opinions', v: 'v1', d: -15 },
      { n: 'Site visit photos & notes.pdf', k: 'pdf', s: '6.8 MB', src: 'Site visit', v: 'v1', d: -5 },
    ];
    if (t.type === 'fmr' || t.type === 'product' || t.type === 'it' || t.type === 'econ') {
      base.splice(1, 2, { n: 'Import statistics 2023-2025 (GASTAT).xlsx', k: 'xlsx', s: '1.4 MB', src: 'Library', v: 'v1', d: -8 }, { n: 'Sales & capacity plan.xlsx', k: 'xlsx', s: '310 KB', src: 'Client portal', v: 'v2', d: -6 });
    }
    if (t.version) base.unshift({ n: TYPES[t.type].short + '_' + slug + '_' + t.version + '.docx', k: 'docx', s: '1.9 MB', src: 'Report', v: t.version, d: 0, report: true });
    return base.map((x, i) => ({ ...x, id: t.id + '-d' + i, date: D(Math.max(x.d, -20)), by: x.src === 'Report' ? t.officer : (x.src === 'Client portal' ? 'client' : 'u-faraj') }));
  }
  TASKS.forEach(t => { t.docs = docs(t); });

  // Activity log (audit)
  TASKS.forEach(t => {
    const who = { system: 'system', dm: t.dm, tl: t.tl || t.tlPlanned, officer: t.officer, director: 'u-sara' };
    t.stepDates.forEach((d, i) => {
      if (!d) return;
      if (STEPS[i].k === 'director' && !t.director) return;
      const msgs = ['Request received from ' + t.origin, 'Assigned to ' + PEOPLE[t.tlPlanned].name, 'Assigned to ' + (t.officer ? PEOPLE[t.officer].name : '—'), 'Submitted for review (' + (t.version || 'v1.0') + ')', 'Approved by Team Lead', 'Approved by Division Manager', 'Signed off by Director', 'Published to Tamkeen+ and report library'];
      t.activity.push({ at: d, by: who[STEPS[i].who] || 'system', text: msgs[i] });
    });
    if (t.stage >= 3 && t.officer) t.activity.push({ at: D(-1, 14), by: t.officer, text: 'Saved ' + (t.version || 'draft') + ' in Word (AutoSave)' });
    if (t.hold) t.activity.push({ at: D(-1, 11), by: t.officer, text: 'SLA paused — ' + t.hold });
    t.activity.sort((a, b) => a.at < b.at ? 1 : -1);
  });

  // Comments
  const byId = Object.fromEntries(TASKS.map(t => [t.id, t]));
  byId['PSD-FTR-2611'].comments = [
    { by: 'u-faraj', at: D(-3, 10), text: 'Sponsor confirmed the kiln supplier is FLSmidth; updated quotation uploaded to the client portal.', kind: 'qa' },
    { by: 'u-noura', at: D(-3, 12), text: 'Thanks — I will reconcile the M&E line with the new quotation. Can you confirm whether the waste-heat recovery unit is in scope?', kind: 'qa' },
    { by: 'u-faraj', at: D(-2, 9), text: 'Yes, in scope for phase 1 (SAR 38M).', kind: 'qa' },
    { by: 'u-khalid', at: D(-1, 16), text: '@Noura please benchmark the clinker capacity against the Yanbu 2022 FTR before drafting recommendations.', kind: 'comment' },
  ];
  byId['PSD-RFTR-2598'].comments = [
    { by: 'u-khalid', at: D(-1, 13), text: 'Changes requested: Capex table does not reconcile with the revised machinery list (difference SAR 12.4M). Please update section C and explain the variance in the summary.', kind: 'return' },
  ];
  byId['PSD-OPN-2624'].comments = [
    { by: 'u-noura', at: D(-1, 11), text: 'Requesting updated machinery quotations — the submitted ones expired in September. SLA paused until received.', kind: 'qa' },
  ];
  byId['MSD-IT-2618'].comments = [{ by: 'u-faisal', at: D(-2, 10), text: 'Client to provide 3-year import invoices for the resin inputs.', kind: 'qa' }];

  // Report repository
  const LIB = [
    ['FTR', 'Yanbu Cement Expansion — Line 2', 0, '2022', 'u-noura', 96],
    ['FTR', 'Northern Clinker Plant', 0, '2021', 'u-omar', 91],
    ['FMR', 'White Cement — Saudi market 2025', 0, '2025', 'u-faisal', 88],
    ['FTR', 'Polypropylene Compounding Plant', 1, '2024', 'u-noura', 72],
    ['Product', 'Flexible Packaging Films (HS 3920)', 3, '2025', 'u-lama', 65],
    ['Civil', 'Dammam Pipe Mill — Site & Buildings', 4, '2023', 'u-omar', 60],
    ['Safety', 'Pharma Clean-room Fire Strategy', 6, '2024', 'u-yousef', 58],
    ['FMR', 'UHT Milk & Laban — Northern Region', 7, '2023', 'u-lama', 55],
    ['IR', 'Aluminium Billet Cast-house Review', 8, '2025', 'u-noura', 53],
    ['Econ.', 'Solar Glass Localisation Impact', 9, '2025', 'u-lama', 50],
    ['FTR', 'Date Paste & Syrup Plant', 5, '2022', 'u-noura', 47],
    ['Product', 'Generic Oral Solid Dosage (HS 3004)', 6, '2024', 'u-faisal', 44],
    ['FMR', 'Steel Pipes — GCC demand outlook', 4, '2024', 'u-faisal', 42],
    ['Civil', 'Food Park Warehouses — Tabuk', 2, '2025', 'u-omar', 40],
  ].map((r, i) => ({ id: 'LIB-' + (3100 + i), type: r[0], title: r[1], sector: CLIENTS[r[2]].sector, client: r[2], year: r[3], by: r[4], rel: r[5], approved: D(-(60 + i * 37)), ver: 'v1.' + (i % 3) }));

  // Report templates (sections). {f:..} = content control bound to Tamkeen+ data
  const TPL = {
    ftr: [
      ['h1', 'A. Project summary'],
      ['p', 'The sponsor, {f:client}, requests SIDF financing of {f:loan} for a new facility in {f:city}. The project is in the {f:phase} phase under loan application {f:la}.'],
      ['h1', 'B. Project evaluation'],
      ['h2', 'B.1 Products and application'],
      ['p', 'Main product: {f:product} (HS {f:hs}). Installed capacity: {f:capacity}.'],
      ['h2', 'B.2 Manufacturing process'],
      ['ai', 'Describe the manufacturing process, technology licensor and key equipment.'],
      ['h2', 'B.3 Saudi & international standards'],
      ['p', 'The plant design references SASO and ISO standards listed in the sponsor submission. Licences: MODON industrial licence, Civil Defence pre-approval.'],
      ['h1', 'C. Capital cost'],
      ['table', 'capex'],
      ['h1', 'D. Operating cost'],
      ['ai', 'Summarise raw materials, manpower, utilities and maintenance costs per year.'],
      ['h1', 'E. Technical risk'],
      ['ai', 'Assess technology, supply, implementation and utility risks.'],
      ['h1', 'F. Recommendations'],
      ['ai', 'Recommend project cost, operation cost and loan conditions.'],
    ],
    fmr: [
      ['h1', '1. Executive summary'],
      ['ai', 'Summarise market viability for the proposed products.'],
      ['h1', '2. Product definition'],
      ['p', 'Product: {f:product} — HS code {f:hs}. Client: {f:client}, {f:city}.'],
      ['h1', '3. Market demand and supply'],
      ['table', 'market'],
      ['h1', '4. Competition and pricing'],
      ['ai', 'List local producers, capacities and price benchmarks.'],
      ['h1', '5. Sales forecast (5 years)'],
      ['ai', 'Build the sales forecast and compare with the sponsor plan.'],
      ['h1', '6. Conclusion'],
      ['ai', 'State whether the product is viable in the Saudi market.'],
    ],
    civil: [
      ['h1', '1. Site and land'],
      ['p', 'Site: {f:city}. Lease: MODON, 25 years. Client: {f:client}.'],
      ['h1', '2. Buildings and sub-areas'],
      ['table', 'capex'],
      ['h1', '3. Implementation status'],
      ['ai', 'Summarise implementation status from the site visit.'],
      ['h1', '4. Recommendations'],
      ['ai', 'Recommend civil-related conditions.'],
    ],
    generic: [
      ['h1', '1. Purpose'],
      ['p', 'This report responds to {f:origin} for {f:client}.'],
      ['h1', '2. Analysis'],
      ['ai', 'Analyse the submission and benchmark against previous studies.'],
      ['h1', '3. Findings'],
      ['ai', 'List key findings.'],
      ['h1', '4. Recommendation'],
      ['ai', 'Give the department\'s recommendation.'],
    ],
    opinion: [
      ['h1', 'Opinion'],
      ['p', 'Request {f:origin} — {f:client}.'],
      ['ai', 'Write the department\'s opinion in 3-5 short paragraphs.'],
      ['h1', 'Conditions / next steps'],
      ['ai', 'List any conditions or follow-ups.'],
    ],
  };

  const PRODUCTS = { 'Building materials': ['Ordinary Portland & low-carbon cement', '2.1 Mt clinker / yr'], 'Petrochemicals': ['Polypropylene compounds', '180 kt / yr'], 'Food processing': ['Processed foods', '45 kt / yr'], 'Packaging': ['Smart corrugated packaging', '60 kt / yr'], 'Metals': ['Welded & extruded products', '220 kt / yr'], 'Pharmaceuticals': ['Oral solid dosage forms', '1.2 bn units / yr'], 'Renewables': ['Solar float glass', '320 kt / yr'] };

  const I18N = {
    en: {},
    ar: {
      'Home': 'الرئيسية', 'Task Center': 'مركز المهام', 'Reports library': 'مكتبة التقارير', 'Analytics': 'التحليلات', 'Team & workload': 'الفريق وعبء العمل', 'Settings': 'الإعدادات',
      'List': 'قائمة', 'Board': 'لوحة', 'Table': 'جدول', 'Gantt': 'جانت', 'Calendar': 'تقويم', 'Workload': 'عبء العمل',
      'New task': 'مهمة جديدة', 'Search tasks, clients, reports…': 'ابحث في المهام والعملاء والتقارير…', 'Assigned to me': 'المسندة إليّ', 'All visible': 'كل المهام',
      'Group by': 'تجميع حسب', 'Status': 'الحالة', 'Type': 'النوع', 'Assignee': 'المسؤول', 'Department': 'الإدارة', 'Priority': 'الأولوية', 'Due': 'الاستحقاق', 'SLA': 'مستوى الخدمة', 'Client': 'العميل', 'Stage': 'المرحلة', 'Progress': 'الإنجاز', 'Received': 'تاريخ الاستلام', 'Requester': 'مقدم الطلب',
      'received': 'مستلمة', 'assigned': 'مسندة', 'inprogress': 'قيد التنفيذ', 'draft': 'مسودة', 'onhold': 'معلقة', 'review': 'قيد المراجعة', 'returned': 'مطلوب تعديلات', 'approved': 'معتمدة',
      'critical': 'حرجة', 'high': 'عالية', 'medium': 'متوسطة', 'low': 'منخفضة',
      'Overview': 'نظرة عامة', 'Client & project': 'العميل والمشروع', 'Documents': 'المستندات', 'Report versions': 'إصدارات التقرير', 'Activity': 'السجل',
      'Process': 'سير العمل', 'AI Copilot': 'المساعد الذكي', 'Comments': 'التعليقات',
      'Open in Word': 'فتح في Word', 'Save as draft': 'حفظ كمسودة', 'Submit for review': 'إرسال للمراجعة', 'Approve': 'اعتماد', 'Request changes': 'طلب تعديلات', 'Assign to Team Lead': 'إسناد لقائد الفريق', 'Assign to Officer': 'إسناد للأخصائي', 'Pause SLA': 'إيقاف مؤقت', 'Resume': 'استئناف', 'Review in Word': 'المراجعة في Word', 'Download': 'تنزيل', 'Archive': 'أرشفة',
      'Good morning': 'صباح الخير', 'Good afternoon': 'مساء الخير', 'Good evening': 'مساء الخير',
      'Open tasks': 'المهام المفتوحة', 'Due in 3 days': 'تستحق خلال 3 أيام', 'At risk / breached': 'معرضة للتأخير / متأخرة', 'Awaiting my action': 'بانتظار إجرائي', 'SLA met (30 days)': 'الالتزام بمستوى الخدمة (30 يوماً)',
      'My priorities': 'أولوياتي', 'Recent activity': 'آخر النشاطات', 'View all': 'عرض الكل', 'Back': 'رجوع', 'Cancel': 'إلغاء', 'Confirm': 'تأكيد', 'Send': 'إرسال',
      'Ask AI…': 'اسأل المساعد الذكي…', 'Sources': 'المصادر', 'Upload': 'رفع', 'Add from library': 'إضافة من المكتبة', 'Notifications': 'الإشعارات', 'Switch person': 'تبديل المستخدم',
      'days left': 'أيام متبقية', 'overdue': 'متأخرة', 'paused': 'موقوفة', 'Today': 'اليوم',
    },
  };

  window.STC = { PEOPLE, ACTING, TYPES, CLIENTS, STEPS, TASKS, LIB, TPL, PRODUCTS, I18N, T0, DAY, D };
})();

/* Word workspace — mimics Word for the web, backed (in production) by SharePoint Embedded + an Office add-in */
const DRAFT = {
  'B.2': 'The plant uses a proven, continuous production line supplied under a fixed-price contract. The technology licensor provides performance guarantees for output, yield and specific energy consumption, backed by a 24-month warranty.',
  'D.': 'Annual operating cost at full capacity is estimated at SAR 162M: raw materials and fuel 54%, electricity 18%, manpower (298 FTE) 12%, maintenance 8% and other costs 8%. Fuel cost assumes the regulated industrial tariff.',
  'E.': 'Technology risk is low (proven process). Supply risk is medium: two long-lead items are imported. Implementation risk is medium given the 26-month schedule. Utility risk is low — MODON confirmed power and water connections.',
  'F.': 'We recommend accepting a total project cost of SAR 609M and annual operating cost of SAR 162M, subject to: (1) signed EPC contract before first disbursement; (2) Civil Defence final approval before commissioning; (3) quarterly implementation reports.',
  '1.': 'Saudi demand for the proposed product grew 6.4% a year over 2023-2025, while local supply grew 3.1%. Imports cover the gap and fell 9% after recent tariff changes, supporting local substitution.',
  '4.': 'Four local producers hold 71% of capacity; average utilisation is 82%. Ex-factory prices range SAR 210-245 per tonne; the sponsor\'s price assumption (SAR 228) is within range.',
  '5.': 'We forecast sales of 62% of capacity in year 1, rising to 85% by year 4. The sponsor plan (78% in year 1) is optimistic; we adjusted it in the base case.',
  '6.': 'The product is viable in the Saudi market under the base case. Sensitivities on price (-10%) and volume (-15%) keep DSCR above 1.25x.',
  '2.': 'The submission is complete and consistent with the approved FMR. Benchmarks against three comparable SIDF studies show costs within ±6%.',
  '3.': 'Key findings: capacity and costs are reasonable; implementation schedule is tight; one licence (NCEC) is pending.',
  'Opinion': 'The department has no technical objection to the requested amendment. The revised machinery list increases capacity by 4% without changing the process route. Costs reconcile with quotations within 2%.',
};
function fieldVals(tk) { const c = CLIENTS[tk.client], pr = PRODUCTS[c.sector] || ['Industrial products', '—']; return { client: c.en, loan: 'SAR ' + c.loan + 'M', city: c.city, phase: tk.phase, la: c.la, product: pr[0], hs: c.hs, capacity: pr[1], origin: tk.origin }; }
function docHTML(tk) {
  if (S.docs[tk.id]) return S.docs[tk.id];
  const tpl = TPL[TYPES[tk.type].tpl] || TPL.generic, F = fieldVals(tk), c = CLIENTS[tk.client];
  const slots = tpl.filter(x => x[0] === 'ai').length, fill = tk.status === 'received' || tk.status === 'assigned' ? 0 : Math.round(slots * Math.min(1, tk.progress / 100 + (tk.stage >= 4 ? 1 : 0)));
  let k = 0, lastH = '';
  const rv = tk.stage >= 4 || tk.status === 'returned';
  const body = tpl.map(([kind, v]) => {
    if (kind === 'h1' || kind === 'h2') { lastH = v; return `<${kind}>${esc(v)}</${kind}>`; }
    if (kind === 'p') return `<p>${esc(v).replace(/\{f:(\w+)\}/g, (_, f) => `<span class="cc" contenteditable="false" title="Tamkeen+ field · ${f}">${esc(F[f])}</span>`)}</p>`;
    if (kind === 'table') {
      if (v === 'market') return `<table><thead><tr><th>Year</th><th>Demand (kt)</th><th>Local supply (kt)</th><th>Imports (kt)</th></tr></thead><tbody>${[[2023, 812, 640, 172], [2024, 861, 659, 202], [2025, 919, 681, 238]].map(r => `<tr><td>${r[0]}</td><td class="n">${r[1]}</td><td class="n">${r[2]}</td><td class="n">${r[3]}</td></tr>`).join('')}</tbody></table><p style="font-size:12px;color:#777">Source: <span class="cc" contenteditable="false" title="Library · GASTAT">GASTAT import statistics, HS ${esc(c.hs)}</span></p>`;
      const tot = Math.round(c.loan * 1.45); const R = [['Land & site preparation', .06], ['Buildings & civil works', .22], ['Machinery & equipment', .44], ['EPC & PMC', .08], ['Industrial safety', .03], ['Transport & installation', .05], ['IT & furniture', .02], ['Pre-operating costs', .1]];
      return `<table><thead><tr><th>Item</th><th>Sponsor (SAR M)</th><th>SIDF assessed (SAR M)</th></tr></thead><tbody>${R.map((r, i) => `<tr><td>${r[0]}</td><td class="n">${(tot * r[1]).toFixed(1)}</td><td class="n">${rv && i === 2 ? `<del class="tc">${(tot * r[1]).toFixed(1)}</del> <ins class="tc">${(tot * r[1] * 0.96).toFixed(1)}</ins>` : (tot * r[1] * (i === 2 ? 0.96 : 1)).toFixed(1)}</td></tr>`).join('')}<tr><th>Total</th><th class="n">${tot.toFixed(1)}</th><th class="n">${(tot * 0.982).toFixed(1)}</th></tr></tbody></table>`;
    }
    if (kind === 'ai') {
      const idx = k++; const key = Object.keys(DRAFT).find(d => lastH.startsWith(d)) || (lastH.includes('Opinion') ? 'Opinion' : '2.');
      if (idx < fill) return `<div class="ai-gen"><p>${rv && idx === 0 ? `${esc(DRAFT[key].split('. ')[0])}. <span class="mark-c" data-cmt="seed">${esc(DRAFT[key].split('. ').slice(1).join('. '))}</span>` : esc(DRAFT[key])}</p></div>`;
      return `<div class="ai-slot" contenteditable="false" data-slot="${idx}" data-key="${esc(key)}" data-instr="${esc(v)}">${SPARK(16)}<span class="q"><b>${esc(lastH)}</b> — ${esc(v)}</span><button class="btn sm aifill" data-draft>${isAr() ? 'صياغة بالذكاء الاصطناعي' : 'Draft with AI'}</button><button class="btn sm" data-write>${isAr() ? 'سأكتبها بنفسي' : 'I\'ll write it'}</button></div>`;
    }
    return '';
  }).join('');
  return `<div class="doc-t">${esc(TYPES[tk.type].en)}</div><div class="doc-s">${esc(c.en)} · ${esc(c.la)} · ${tk.id} · ${esc(tk.version || 'v0.1')}</div>${body}`;
}
function wcomments(tk) {
  if (!S.wcomments[tk.id]) { S.wcomments[tk.id] = (tk.stage >= 4 || tk.status === 'returned') ? [{ id: 'c1', by: tk.tl || tk.tlPlanned, at: new Date(Date.now() - 864e5).toISOString(), text: 'Source for these figures? Please cite the quotation or benchmark study.', quote: 'seed', res: false }] : []; }
  return S.wcomments[tk.id];
}
function canEditDoc(tk) { return canAct(tk) && tk.status !== 'approved'; }
function wordPage(tk) {
  const ed = canEditDoc(tk), reviewer = ed && tk.stage >= 4, c = CLIENTS[tk.client], fn = TYPES[tk.type].short + '_' + c.en.split(' ')[0] + '_' + (tk.version || 'v0.1') + '.docx';
  const tabs = [['file', 'File'], ['home', 'Home'], ['insert', 'Insert'], ['review', 'Review'], ['ai', '✦ AI']];
  return `<div class="ww" id="ww"><div class="w-title"><button class="wb" data-wback title="Back to task">${ic(isAr() ? 'right' : 'back')}</button><span class="wlogo">W</span><span class="fn">${esc(fn)}</span><span class="sv" id="wsv">${ed ? (isAr() ? 'محفوظ في SharePoint' : 'Saved to SharePoint') : (isAr() ? 'للقراءة فقط' : 'Read-only')}</span><span class="grow"></span>
    <span class="avs">${av(tk.officer, 'sm')}${tk.stage >= 4 ? av(tk.tl || tk.tlPlanned, 'sm') : ''}</span>
    <button class="wb" data-wdesk>${ic('out', 's')}${isAr() ? 'فتح في تطبيق سطح المكتب' : 'Open in desktop app'}</button>
    ${ed && tk.stage === 3 ? `<button class="wb solid" data-dact="submit">${ic('send', 's')}${esc(t('Submit for review'))}</button>` : reviewer ? `<button class="wb" data-dact="changes">${esc(t('Request changes'))}</button><button class="wb solid" data-dact="approve">${ic('check', 's')}${esc(t('Approve'))}</button>` : `<span class="wb">${ic('lock', 's')}${tk.status === 'approved' ? (isAr() ? 'نهائي' : 'Final') : (isAr() ? 'لدى ' : 'With ') + esc(nm(owner(tk)))}</span>`}</div>
    <div class="w-tabs">${tabs.map(x => `<button data-wtab="${x[0]}" class="${S.wordTab === x[0] ? 'on' : ''} ${x[0] === 'ai' ? 'aitab ai-text' : ''}">${esc(x[1])}</button>`).join('')}<span class="grow"></span><button data-wside="ai" class="${S.wtab !== 'cmts' ? 'on' : ''}">${SPARK(12)} Copilot</button><button data-wside="cmts" class="${S.wtab === 'cmts' ? 'on' : ''}">${ic('msg', 's')} ${isAr() ? 'التعليقات' : 'Comments'} (${wcomments(tk).filter(x => !x.res).length})</button></div>
    <div class="ribbon">${ribbon(tk, ed)}</div>
    <div class="w-body"><nav class="w-nav" id="wnav"></nav>
      <div class="w-canvas" id="wcv">${tk.status === 'returned' ? `<div class="banner err" style="max-width:794px;margin:0 auto 12px">${ic('refresh')}<span class="t tiny">${esc((tk.comments.filter(x => x.kind === 'return').slice(-1)[0] || {}).text || '')}</span></div>` : ''}<article class="wpage" id="wpage" contenteditable="${ed}" spellcheck="true" dir="ltr">${docHTML(tk)}</article></div>
      <aside class="w-side"><div class="panel" style="width:auto;height:100%">${S.wtab === 'cmts' ? wCmtPanel(tk, ed) : panelHead(isAr() ? 'المساعد الذكي' : 'Tamkeen AI Copilot', true) + copilot(tk, 'word')}</div></aside></div>
    <div class="w-status"><span id="wpg">Page 1</span><span id="wwc">0 words</span><span>English (Saudi Arabia)</span>${S.track && canAct(tk) && tk.stage >= 4 ? `<span style="color:#185ABD">● ${isAr() ? 'تعقب التغييرات مفعّل' : 'Track changes on'}</span>` : ''}<span class="sp"></span><span>${isAr() ? 'الحفظ التلقائي' : 'AutoSave'} ● SharePoint · SIDF Studies / ${esc(tk.id)}</span><span>100%</span></div></div>`;
}
function ribbon(tk, ed) {
  const dis = ed ? '' : 'disabled';
  const R = {
    file: `<div class="rg"><div class="rr"><button class="rb big" data-w="savever" ${dis}>${ic('save')}Save version</button><button class="rb big" data-w="docx">${ic('file')}Download .docx</button><button class="rb big" data-w="pdf">${ic('pdf')}Export PDF</button><button class="rb big" data-wdesk>${ic('out')}Open in desktop</button></div><div class="rt">File</div></div><div class="rg"><div class="rr"><button class="rb big" data-w="history">${ic('clock')}Version history</button><button class="rb big" data-w="compare">${ic('cmp')}Compare</button></div><div class="rt">Versions</div></div>`,
    home: `<div class="rg"><div class="rr"><button class="rb" data-x="undo" title="Undo" ${dis}>${ic('undo')}</button><button class="rb" data-x="redo" title="Redo" ${dis}>${ic('redo')}</button></div><div class="rt">Undo</div></div>
      <div class="rg"><div class="rr"><select class="rsel" data-fmt ${dis}><option value="p">Normal</option><option value="h1">Heading 1</option><option value="h2">Heading 2</option></select><select class="rsel" ${dis}><option>Calibri</option><option>Times New Roman</option><option>IBM Plex Sans Arabic</option></select></div><div class="rr"><button class="rb" data-x="bold" title="Bold" ${dis}>${ic('bold')}</button><button class="rb" data-x="italic" title="Italic" ${dis}>${ic('italic')}</button><button class="rb" data-x="underline" title="Underline" ${dis}>${ic('under')}</button><button class="rb" data-x="strikeThrough" title="Strikethrough" ${dis}>${ic('strike')}</button><button class="rb" data-x="hiliteColor" data-v="#FFF59D" title="Highlight" ${dis}>${ic('hl')}</button></div><div class="rt">Font</div></div>
      <div class="rg"><div class="rr"><button class="rb" data-x="insertUnorderedList" ${dis}>${ic('ul')}</button><button class="rb" data-x="insertOrderedList" ${dis}>${ic('ol')}</button><button class="rb" data-rtl ${dis} title="Right-to-left paragraph">${ic('rtl')}</button></div><div class="rr"><button class="rb" data-x="justifyLeft" ${dis}>${ic('al')}</button><button class="rb" data-x="justifyCenter" ${dis}>${ic('ac')}</button><button class="rb" data-x="justifyRight" ${dis}>${ic('ar')}</button></div><div class="rt">Paragraph</div></div>
      <div class="rg"><div class="rr"><button class="rb big aib" data-w="draftnext" ${dis}>${ic('wand')}Draft next section</button><button class="rb big aib" data-w="improve">${ic('spark')}Improve</button></div><div class="rt">Copilot</div></div>`,
    insert: `<div class="rg"><div class="rr"><button class="rb big" data-w="table" ${dis}>${ic('tbl')}Table</button><button class="rb big" data-w="field" ${dis}>${ic('link')}Tamkeen+ field</button><button class="rb big" data-w="ref" ${dis}>${ic('lib')}Library excerpt</button></div><div class="rt">Insert</div></div>`,
    review: `<div class="rg"><div class="rr"><button class="rb big ${S.track ? 'on' : ''}" data-w="track">${ic('refresh')}Track changes</button><button class="rb big" data-w="cmt">${ic('cmt')}New comment</button></div><div class="rt">Tracking</div></div><div class="rg"><div class="rr"><button class="rb big" data-w="acceptall" ${dis}>${ic('ok')}Accept all</button><button class="rb big" data-w="rejectall" ${dis}>${ic('no')}Reject all</button><button class="rb big" data-w="compare">${ic('cmp')}Compare</button></div><div class="rt">Changes</div></div><div class="rg"><div class="rr"><button class="rb big" data-w="translate">${ic('translate')}Translate</button></div><div class="rt">Language</div></div>`,
    ai: `<div class="rg"><div class="rr"><button class="rb big aib" data-w="draftnext" ${dis}>${ic('wand')}Draft next section</button><button class="rb big aib" data-w="rewrite" ${dis}>${ic('spark')}Rewrite selection</button><button class="rb big aib" data-w="shorten" ${dis}>${ic('al')}Make concise</button><button class="rb big aib" data-w="translate">${ic('translate')}To Arabic</button></div><div class="rt">Write</div></div>
      <div class="rg"><div class="rr"><button class="rb big aib" data-w="summary">${ic('layers')}Summarise</button><button class="rb big aib" data-w="validate">${ic('check')}Validate</button><button class="rb big aib" data-w="consist">${ic('cmp')}Check vs FMR</button><button class="rb big aib" data-w="fill" ${dis}>${ic('link')}Refresh fields</button></div><div class="rt">Check</div></div><div class="rg"><div class="rr"><button class="rb big aib" data-w="mc">${ic('file')}MC draft</button><button class="rb big aib" data-w="pdf">${ic('pdf')}Generate PDF</button></div><div class="rt">Output</div></div>`,
  };
  return R[S.wordTab] || R.home;
}
function wCmtPanel(tk, ed) {
  const L = wcomments(tk);
  return panelHead(isAr() ? 'تعليقات المستند' : 'Document comments') + `<div class="panel-b"><div class="cmt-list">${L.map(c => `<div class="cmt-card ${c.res ? 'res' : ''}"><div class="row between"><span class="row">${av(c.by, 'sm')}<b>${esc(nm(c.by))}</b></span><span class="tiny muted">${rel(c.at)}</span></div><div style="margin:6px 0">${esc(c.text)}</div><div class="row">${c.res ? `<span class="tiny muted">${isAr() ? 'تم الحل' : 'Resolved'}</span>` : `<button class="btn sm" data-cres="${c.id}">${ic('check', 's')}${isAr() ? 'حل' : 'Resolve'}</button><button class="btn sm ghost ai" data-cfix="${c.id}">${SPARK(12)}${isAr() ? 'اقترح إصلاحاً' : 'Suggest fix'}</button>`}</div></div>`).join('') || `<div class="empty tiny">${isAr() ? 'حدد نصاً واضغط "تعليق جديد"' : 'Select text and choose "New comment"'}</div>`}</div></div>`;
}
function wordAfter(tk) {
  const pg = $('#wpage'); if (!pg) return; const ed = canEditDoc(tk);
  const outline = () => { $('#wnav').innerHTML = `<h4>${isAr() ? 'التنقل' : 'Navigation'}</h4>` + $$('h1,h2', pg).map((h, i) => `<button class="${h.tagName.toLowerCase()}" data-nav="${i}">${esc(h.textContent)}</button>`).join(''); };
  const stats = () => { const w = (pg.innerText.match(/\S+/g) || []).length; $('#wwc').textContent = w + ' words'; $('#wpg').textContent = 'Page 1 of ' + Math.max(1, Math.ceil(pg.scrollHeight / 1123)); };
  outline(); stats(); bindCopilot(tk, 'word');
  let tmr; pg.addEventListener('input', () => { $('#wsv').textContent = isAr() ? 'جارٍ الحفظ…' : 'Saving…'; clearTimeout(tmr); tmr = setTimeout(() => { S.docs[tk.id] = pg.innerHTML; $('#wsv').textContent = (isAr() ? 'محفوظ في SharePoint · ' : 'Saved to SharePoint · ') + new Intl.DateTimeFormat(loc(), { hour: '2-digit', minute: '2-digit' }).format(new Date()); outline(); stats(); }, 700); });
  $('#wnav').addEventListener('click', e => { const b = e.target.closest('[data-nav]'); if (b) $$('h1,h2', pg)[+b.dataset.nav].scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  const fmt = $('[data-fmt]'); fmt && fmt.addEventListener('change', () => { pg.focus(); document.execCommand('formatBlock', false, fmt.value); });
  pg.addEventListener('mouseup', () => setTimeout(() => selBar(tk, ed), 10));
  pg.addEventListener('click', e => {
    const m = e.target.closest('.mark-c'); if (m) { S.wtab = 'cmts'; refreshSide(tk); }
    const dr = e.target.closest('[data-draft]'); if (dr) draftSlot(tk, dr.closest('.ai-slot'));
    const wr = e.target.closest('[data-write]'); if (wr) { const s = wr.closest('.ai-slot'); const p = document.createElement('p'); p.innerHTML = '<br>'; s.replaceWith(p); placeCaret(p); save(); }
  });
  $('#wcv').addEventListener('scroll', () => $$('.selbar').forEach(x => x.remove()));
}
function save() { const pg = $('#wpage'); if (pg) pg.dispatchEvent(new Event('input')); }
function placeCaret(el) { const r = document.createRange(); r.selectNodeContents(el); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); el.focus && el.focus(); }
function refreshSide(tk) { const p = $('.w-side .panel'); if (!p) return; p.innerHTML = S.wtab === 'cmts' ? wCmtPanel(tk, canEditDoc(tk)) : panelHead(isAr() ? 'المساعد الذكي' : 'Tamkeen AI Copilot', true) + copilot(tk, 'word'); $$('[data-wside]').forEach(b => b.classList.toggle('on', b.dataset.wside === (S.wtab === 'cmts' ? 'cmts' : 'ai'))); }
async function draftSlot(tk, slot) {
  if (!slot) return; const key = slot.dataset.key; slot.innerHTML = `${SPARK(16)}<span class="q">${isAr() ? 'جارٍ الصياغة من المصادر المحددة…' : 'Drafting from your selected sources…'}</span><span class="typing"><i></i><i></i><i></i></span>`;
  const out = document.createElement('div'); out.className = 'ai-gen';
  const txt = await askAI(tk, 'Draft the report section "' + slot.dataset.instr + '" as 1-2 concise professional paragraphs for the SIDF study. Text only.', x => { out.innerHTML = '<p></p>'; out.firstChild.textContent = x; }, 'draft');
  const final = S.ai ? txt : (DRAFT[key] || txt);
  out.innerHTML = '<p></p>'; out.firstChild.textContent = final; slot.replaceWith(out);
  const tag = document.createElement('div'); tag.contentEditable = 'false'; tag.className = 'tiny'; tag.style.cssText = 'color:#5636B0;margin:-6px 0 10px'; tag.innerHTML = SPARK(11) + ' ' + (isAr() ? 'مسودة بالذكاء الاصطناعي — راجعها قبل الإرسال' : 'AI draft — review before submitting'); out.after(tag);
  log(tk, 'Drafted a section with AI Copilot'); save();
}
function insertAI(tk, text) {
  const pg = $('#wpage'); if (!pg) return; if (!canEditDoc(tk)) { toast(isAr() ? 'المستند للقراءة فقط' : 'This document is read-only for you', 'lock'); return; }
  const d = document.createElement('div'); d.className = 'ai-gen'; text.split(/\n{2,}/).forEach(par => { const p = document.createElement('p'); p.textContent = par.trim(); d.appendChild(p); });
  const sel = getSelection(); if (sel.rangeCount && pg.contains(sel.anchorNode)) { const r = sel.getRangeAt(0); let n = r.startContainer; while (n && n.parentNode !== pg) n = n.parentNode; n ? n.after(d) : pg.appendChild(d); } else { const slot = $('.ai-slot', pg); slot ? slot.replaceWith(d) : pg.appendChild(d); }
  d.scrollIntoView({ behavior: 'smooth', block: 'center' }); toast(isAr() ? 'أُدرج في المستند' : 'Inserted into the document'); save();
}
function selBar(tk, ed) {
  $$('.selbar').forEach(x => x.remove()); const s = getSelection(); if (!s.rangeCount || s.isCollapsed) return; const pg = $('#wpage'); if (!pg.contains(s.anchorNode)) return;
  const r = s.getRangeAt(0).getBoundingClientRect(), cv = $('#wcv').getBoundingClientRect(), b = document.createElement('div'); b.className = 'selbar';
  b.innerHTML = `${ed ? `<button class="btn sm ai" data-sb="rewrite">${SPARK(12)}${isAr() ? 'إعادة صياغة' : 'Rewrite'}</button><button class="btn sm ai" data-sb="shorten">${isAr() ? 'اختصار' : 'Shorten'}</button>` : ''}<button class="btn sm ai" data-sb="translate">${isAr() ? 'للعربية' : 'Arabic'}</button><button class="btn sm" data-sb="cmt">${ic('cmt', 's')}${isAr() ? 'تعليق' : 'Comment'}</button>`;
  $('#wcv').appendChild(b); b.style.top = (r.top - cv.top + $('#wcv').scrollTop - 44) + 'px'; b.style.left = Math.max(8, r.left - cv.left) + 'px';
  const range = s.getRangeAt(0).cloneRange();
  b.addEventListener('mousedown', e => e.preventDefault());
  b.addEventListener('click', e => { const k = e.target.closest('[data-sb]'); if (!k) return; b.remove(); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(range); wAct(tk, k.dataset.sb, range); });
}
async function rewriteRange(tk, range, mode) {
  const src = range.toString(); if (!src.trim()) { toast(isAr() ? 'حدد نصاً أولاً' : 'Select some text first', 'info'); return; }
  const span = document.createElement('span'); span.style.background = '#EEE8FF'; span.textContent = src; range.deleteContents(); range.insertNode(span);
  const prompt = mode === 'translate' ? 'Translate to formal Arabic: ' + src : mode === 'shorten' ? 'Make this concise, keep facts: ' + src : 'Rewrite this in a clear, formal SIDF report style, keep all facts: ' + src;
  const fb = mode === 'translate' ? canned(tk, 'translate') : mode === 'shorten' ? src.split(/[.;]/)[0].trim() + '.' : src.replace(/approximately /gi, '').replace(/\bwe think\b/gi, 'the assessment indicates');
  const out = S.ai ? await askAI(tk, prompt, x => { span.textContent = x; }, 'rewrite') : fb;
  if (S.track && canAct(tk) && tk.stage >= 4) { span.outerHTML = `<del class="tc">${esc(src)}</del> <ins class="tc">${esc(out)}</ins>`; } else { span.textContent = out; span.style.background = ''; if (mode === 'translate') span.dir = 'rtl'; }
  save();
}
function addComment(tk, range) {
  modal(`${mh(isAr() ? 'تعليق جديد' : 'New comment')}<div class="modal-b">${range && range.toString() ? `<p class="tiny muted" style="margin-top:0">"${esc(range.toString().slice(0, 140))}"</p>` : ''}<textarea class="in" id="wc" autofocus></textarea></div><div class="modal-f"><button class="btn" data-close>${esc(t('Cancel'))}</button><button class="btn pri" id="wcok">${isAr() ? 'إضافة' : 'Comment'}</button></div>`);
  $('#wcok').onclick = () => { const v = $('#wc').value.trim(); if (!v) return; const id = 'c' + Date.now(); if (range && range.toString()) { try { const m = document.createElement('span'); m.className = 'mark-c'; m.dataset.cmt = id; range.surroundContents(m); } catch (e) {} } wcomments(tk).push({ id, by: S.me, at: nowISO(), text: v, res: false }); closeModal(); S.wtab = 'cmts'; refreshSide(tk); save(); toast(isAr() ? 'أُضيف التعليق' : 'Comment added'); };
}
function wAct(tk, a, range) {
  const pg = $('#wpage'), sel = getSelection(), rg = range || (sel.rangeCount && pg && pg.contains(sel.anchorNode) ? sel.getRangeAt(0) : null);
  const need = () => { if (!rg || !rg.toString().trim()) { toast(isAr() ? 'حدد نصاً في المستند أولاً' : 'Select text in the document first', 'info'); return false; } return true; };
  const toCp = (kind, label) => { S.wtab = 'ai'; refreshSide(tk); bindCopilot(tk, 'word'); cpAsk(tk, label, kind, 'word'); };
  ({
    rewrite: () => need() && rewriteRange(tk, rg, 'rewrite'), shorten: () => need() && rewriteRange(tk, rg, 'shorten'), translate: () => need() && rewriteRange(tk, rg, 'translate'),
    cmt: () => addComment(tk, rg), draftnext: () => { const s = $('.ai-slot', pg); s ? (s.scrollIntoView({ behavior: 'smooth', block: 'center' }), draftSlot(tk, s)) : toast(isAr() ? 'كل الأقسام مكتوبة' : 'Every section already has content'); },
    improve: () => toCp('improve', 'Improve document quality'), summary: () => toCp('summary', 'Summarise this report'), validate: () => toCp('validate', 'Validate submission completeness'), consist: () => toCp('compare', 'Check consistency with the approved FMR and previous submissions'), mc: () => toCp('mc', 'Generate MC submission draft'),
    pdf: () => { S.wtab = 'ai'; refreshSide(tk); bindCopilot(tk, 'word'); cpAsk(tk, 'Generate PDF', 'pdf', 'word'); },
    fill: () => { $$('.cc', pg).forEach(x => { x.style.background = '#D6F5DF'; setTimeout(() => x.style.background = '', 900); }); toast(isAr() ? 'تم تحديث حقول تمكين+' : 'Tamkeen+ fields refreshed — 0 changes'); },
    track: () => { S.track = !S.track; $$('[data-w="track"]').forEach(b => b.classList.toggle('on', S.track)); toast(S.track ? 'Track changes on' : 'Track changes off'); },
    acceptall: () => { $$('del.tc', pg).forEach(x => x.remove()); $$('ins.tc', pg).forEach(x => x.replaceWith(document.createTextNode(x.textContent))); toast(isAr() ? 'قُبلت كل التغييرات' : 'All changes accepted'); save(); },
    rejectall: () => { $$('ins.tc', pg).forEach(x => x.remove()); $$('del.tc', pg).forEach(x => x.replaceWith(document.createTextNode(x.textContent))); toast(isAr() ? 'رُفضت كل التغييرات' : 'All changes rejected'); save(); },
    compare: () => diffModal(tk), history: () => { closeWordTo(tk, 'versions'); },
    table: () => { pg.focus(); document.execCommand('insertHTML', false, '<table><thead><tr><th>Item</th><th>Value</th><th>Source</th></tr></thead><tbody><tr><td>&nbsp;</td><td class="n">&nbsp;</td><td>&nbsp;</td></tr><tr><td>&nbsp;</td><td class="n">&nbsp;</td><td>&nbsp;</td></tr></tbody></table><p><br></p>'); save(); },
    field: () => fieldPicker(tk), ref: () => { const x = LIB.find(l => l.sector === CLIENTS[tk.client].sector) || LIB[0]; insertAI(tk, 'Excerpt from ' + x.type + ' — ' + x.title + ' (' + x.year + '): "Specific energy consumption and yield were verified at the performance test; we used these benchmarks for the present assessment."'); },
    savever: () => { bumpVer(tk); log(tk, 'Saved version ' + tk.version); S.docs[tk.id] = pg.innerHTML; toast((isAr() ? 'حُفظ الإصدار ' : 'Saved version ') + tk.version); $('#wsv').textContent = (isAr() ? 'محفوظ · ' : 'Saved · ') + tk.version; },
    docx: () => exportDocx(tk),
  })[a]?.();
}
function fieldPicker(tk) {
  const F = fieldVals(tk);
  modal(`${mh(isAr() ? 'إدراج حقل من تمكين+' : 'Insert Tamkeen+ field')}<div class="modal-b"><div class="menu">${Object.keys(F).map(k => `<button data-fld="${k}"><span class="cc">${esc(F[k])}</span><span class="tiny muted" style="margin-inline-start:auto">${k}</span></button>`).join('')}</div></div>`);
  $$('[data-fld]').forEach(b => b.onclick = () => { closeModal(); const pg = $('#wpage'); pg.focus(); document.execCommand('insertHTML', false, `<span class="cc" contenteditable="false" title="Tamkeen+ field · ${b.dataset.fld}">${esc(F[b.dataset.fld])}</span>&nbsp;`); save(); });
}
function closeWordTo(tk, tab) { S.tab = tab || 'overview'; go('task-' + tk.id); }
document.addEventListener('click', e => {
  if (route().name !== 'word') return; const tk = byId(route().id); if (!tk) return;
  const b = e.target.closest('[data-wback],[data-wtab],[data-wside],[data-x],[data-w],[data-rtl],[data-wdesk],[data-cres],[data-cfix]'); if (!b) return; const d = b.dataset;
  if (d.wback != null) { closeWordTo(tk); return; }
  if (d.wtab) { S.wordTab = d.wtab; $$('[data-wtab]').forEach(x => x.classList.toggle('on', x === b)); $('.ribbon').innerHTML = ribbon(tk, canEditDoc(tk)); const fmt = $('[data-fmt]'); fmt && fmt.addEventListener('change', () => { $('#wpage').focus(); document.execCommand('formatBlock', false, fmt.value); }); return; }
  if (d.wside) { S.wtab = d.wside; refreshSide(tk); bindCopilot(tk, 'word'); return; }
  if (d.x) { $('#wpage').focus(); document.execCommand(d.x, false, d.v || null); save(); return; }
  if (d.rtl != null) { const s = getSelection(); let n = s.anchorNode; while (n && n.parentNode && n.parentNode.id !== 'wpage') n = n.parentNode; if (n && n.nodeType === 1) { n.dir = n.dir === 'rtl' ? 'ltr' : 'rtl'; save(); } return; }
  if (d.wdesk != null) { modal(`${mh(isAr() ? 'فتح في Word لسطح المكتب' : 'Open in Word desktop')}<div class="modal-b"><p style="margin-top:0">${isAr() ? 'في الإنتاج، يفتح هذا الزر الملف المخزّن في SharePoint Embedded داخل Word لسطح المكتب مع التأليف المشترك والحفظ التلقائي، وتظهر لوحة "تمكين+" (إضافة Office) بجانب المستند مع نفس المساعد الذكي.' : 'In production this opens the file stored in SharePoint Embedded in Word desktop, with co-authoring and AutoSave. The Tamkeen+ Office add-in shows the same Copilot, fields and Submit button in Word\'s task pane.'}</p><div class="kv"><div><small>Launch</small><b>ms-word:ofe|u|https://…/SIDF-Studies/${esc(tk.id)}.docx</b></div><div><small>Storage</small><b>SharePoint Embedded container · ${esc(tk.id)}</b></div><div><small>Add-in</small><b>Tamkeen+ Studies (Word task pane)</b></div></div></div><div class="modal-f"><button class="btn" data-close>${isAr() ? 'متابعة في المتصفح' : 'Keep working here'}</button></div>`); return; }
  if (d.cres) { const c = wcomments(tk).find(x => x.id === d.cres); c.res = true; const m = $(`.mark-c[data-cmt="${c.quote || c.id}"]`); m && m.classList.remove('mark-c'); refreshSide(tk); save(); return; }
  if (d.cfix) { S.wtab = 'ai'; refreshSide(tk); bindCopilot(tk, 'word'); cpAsk(tk, 'Suggest a fix for this reviewer comment: ' + wcomments(tk).find(x => x.id === d.cfix).text, 'improve', 'word'); return; }
  if (d.w) wAct(tk, d.w);
});

/* ---------- export ---------- */
function loadScript(src) { return new Promise((res, rej) => { if ($(`script[src="${src}"]`)) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('load')); document.head.appendChild(s); }); }
function plainDoc(tk) { const d = document.createElement('div'); d.innerHTML = $('#wpage') && route().id === tk.id ? $('#wpage').innerHTML : docHTML(tk); $$('.ai-slot', d).forEach(s => s.replaceWith(Object.assign(document.createElement('p'), { textContent: '[' + s.dataset.instr + ']' }))); return d; }
async function saveFile(name, data) {
  if (!S.dl) { toast(isAr() ? 'التنزيل غير متاح في هذا العرض' : 'Downloads aren\'t available in this view', 'alert'); return; }
  try { await S.dl.save({ filename: name, data }); toast((isAr() ? 'تم حفظ ' : 'Saved ') + name, 'dl'); } catch (e) { if (e && e.code !== 'declined') toast((isAr() ? 'تعذّر الحفظ: ' : 'Could not save: ') + (e.message || e.code), 'alert'); }
}
async function exportPDF(tk, name) {
  name = name || TYPES[tk.type].short + '_' + CLIENTS[tk.client].en.split(' ')[0] + '_' + (tk.version || 'v0.1') + '.pdf';
  try { await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'); } catch (e) { toast(isAr() ? 'تعذّر تحميل مولّد PDF' : 'Could not load the PDF generator', 'alert'); return; }
  const { jsPDF } = window.jspdf, doc = new jsPDF({ unit: 'pt', format: 'a4' }), d = plainDoc(tk); let y = 64; const W = 467;
  doc.setFillColor(105, 152, 67); doc.rect(0, 0, 595, 8, 'F'); doc.setFontSize(9); doc.setTextColor(110); doc.text('SIDF · Studies Department · ' + tk.id + ' · ' + (tk.version || 'v0.1'), 64, 36);
  [...d.children].forEach(n => {
    const tag = n.tagName, txt = (n.innerText || n.textContent || '').replace(/\s+\n/g, '\n').trim(); if (!txt) return;
    const sz = n.classList.contains('doc-t') ? 20 : tag === 'H1' ? 14 : tag === 'H2' ? 12 : 10.5; doc.setFontSize(sz); doc.setTextColor(tag === 'H1' || tag === 'H2' || n.classList.contains('doc-t') ? 31 : 34, tag === 'H1' || n.classList.contains('doc-t') ? 78 : 34, tag === 'H1' || n.classList.contains('doc-t') ? 121 : 34);
    if (tag === 'TABLE') { [...n.rows].forEach(r => { const cells = [...r.cells].map(c => c.textContent.trim()); if (y > 780) { doc.addPage(); y = 64; } cells.forEach((c, i) => doc.text(c.slice(0, 40), 64 + i * (W / cells.length), y)); y += 15; }); y += 8; return; }
    doc.splitTextToSize(txt, W).forEach(l => { if (y > 780) { doc.addPage(); y = 64; } doc.text(l, 64, y); y += sz * 1.45; }); y += sz * .6;
  });
  await saveFile(name, doc.output('blob'));
}
async function exportDocx(tk) {
  const name = TYPES[tk.type].short + '_' + CLIENTS[tk.client].en.split(' ')[0] + '_' + (tk.version || 'v0.1') + '.docx';
  try { await loadScript('https://cdn.jsdelivr.net/npm/html-docx-js@0.3.1/dist/html-docx.js'); } catch (e) { toast(isAr() ? 'تعذّر تحميل مولّد Word' : 'Could not load the Word generator', 'alert'); return; }
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:Calibri,Arial;font-size:11pt}h1{color:#1F4E79;font-size:16pt}h2{color:#2E74B5;font-size:13pt}table{border-collapse:collapse}td,th{border:1px solid #999;padding:4px 6px}th{background:#DEEAF6}</style></head><body>${plainDoc(tk).innerHTML}</body></html>`;
  try { await saveFile(name, window.htmlDocx.asBlob(html)); } catch (e) { toast('Word export failed', 'alert'); }
}
function reportPreview(tk, pdfName) {
  modal(`${mh(pdfName || (TYPES[tk.type].short + ' — ' + CLIENTS[tk.client].en))}<div class="modal-b"><div class="prev"><div class="pg wpage" style="min-height:0;padding:40px;width:auto">${plainDoc(tk).innerHTML}</div></div></div><div class="modal-f"><span class="tiny muted grow">${esc(tk.version || 'v0.1')}</span><button class="btn" data-xdocx>${ic('file')}.docx</button><button class="btn pri" data-xpdf>${ic('dl')}PDF</button></div>`, 'wide');
  $('[data-xpdf]').onclick = () => exportPDF(tk, pdfName); $('[data-xdocx]').onclick = () => exportDocx(tk);
}

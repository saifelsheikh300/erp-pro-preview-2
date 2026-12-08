/* ============================================================
   pos219.js — شاشات نقاط البيع اللي بقت على ميجريشن 219:
   فواتير نقاط البيع (rpc_pos_invoices_list) + سجل الدمج (pos_invoice_merges)
   + ملاحظات الفاتورة في شاشة البيع (p_notes).
   ملف مستقل عشان تعديلاته ترفع لوحدها من غير ما نلمس live.js.
   ============================================================ */
(function () {
  'use strict';

  function sb() { return window.__sb; }
  function ic(n, s) { try { return (typeof window.icon === 'function') ? window.icon(n, s) : ''; } catch (e) { return ''; } }
  function bt(label, iconName, cls, attr) {
    try { if (typeof window.btn === 'function') return window.btn(label, iconName, cls, attr); } catch (e) { }
    return '<button class="btn ' + (cls || '') + '" ' + (attr || '') + '>' + (label || '') + '</button>';
  }
  function n2(v) { var n = Number(v || 0); return '<bdi dir="ltr">' + n.toLocaleString('en-US', { maximumFractionDigits: 2 }) + '</bdi>'; }
  function tx(v) { return (v === null || v === undefined || v === '') ? '—' : String(v); }
  function tg(t, c) { return '<span class="tag2 ' + (c || '') + '">' + (t || '—') + '</span>'; }
  function dt(v) {
    if (!v) return '—';
    try {
      var d = new Date(v); if (isNaN(d.getTime())) return String(v);
      var p = function (x) { return (x < 10 ? '0' : '') + x; };
      return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + String(d.getFullYear()).slice(2) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
    } catch (e) { return String(v); }
  }
  function stat(i, c, v, l) { return '<div class="card stat"><span class="chip ' + c + '">' + ic(i, 13) + '</span><b>' + v + '</b><span class="l">' + l + '</span></div>'; }
  function head(t, s, a) { return '<div class="phead"><div class="ptitle"><div><h2>' + t + '</h2><small>' + s + '</small></div></div><div class="acts">' + (a || '') + '</div></div>'; }
  function empty(i, t, d) { return '<div class="empty2"><span class="chip">' + ic(i, 18) + '</span><b>' + t + '</b>' + d + '</div>'; }
  function fail(e, fb) { var m = (e && (e.message || e.hint || e.details)) || fb; return '<div style="padding:18px;color:var(--red)">' + m + '</div>'; }

  /* ---------------- فواتير نقاط البيع ---------------- */
  function invHtml() {
    setTimeout(invLoad, 30);
    return head('فواتير نقاط البيع', 'مبيعات نقاط البيع من rpc_pos_invoices_list — داتابيز مباشرة', bt('تحديث', 'rotate-ccw', 'g', 'data-p219="inv"')) +
      '<div class="stats" id="p219-inv-stats">' +
        stat('file-chart-column', 'violet', '—', 'عدد الفواتير') +
        stat('banknote', 'green', '—', 'كاش') +
        stat('clock', 'blue', '—', 'آجل') +
        stat('circle-check', 'orange', '—', 'الإجمالي') +
      '</div>' +
      '<div class="card"><div class="cardhead">' + ic('file-chart-column', 14) + 'الفواتير<span class="mut" id="p219-inv-cnt" style="margin-inline-start:auto;font-weight:400"></span></div>' +
      '<div id="p219-inv-body"><div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div></div></div>';
  }
  async function invLoad() {
    var box = document.getElementById('p219-inv-body'); if (!box) return;
    box.innerHTML = '<div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div>';
    var res;
    try { res = await sb().rpc('rpc_pos_invoices_list', { p_page: 1, p_size: 200 }); }
    catch (e) { box.innerHTML = fail(e, 'مقدرتش أحمّل فواتير نقاط البيع، جرّب تاني'); return; }
    if (res.error) { box.innerHTML = fail(res.error, 'مقدرتش أحمّل فواتير نقاط البيع، جرّب تاني'); return; }
    var d = res.data || {}, rows = d.rows || [], tt = d.totals || {};
    var st = document.getElementById('p219-inv-stats');
    if (st) st.innerHTML =
      stat('file-chart-column', 'violet', String(tt.invoices == null ? rows.length : tt.invoices), 'عدد الفواتير') +
      stat('banknote', 'green', n2(tt.cash_total), 'كاش') +
      stat('clock', 'blue', n2(tt.credit_total), 'آجل') +
      stat('circle-check', 'orange', n2(tt.grand_total), 'الإجمالي');
    var cnt = document.getElementById('p219-inv-cnt');
    if (cnt) cnt.textContent = rows.length + ' فاتورة' + (tt.voided ? ' · ملغاة ' + tt.voided : '') + (tt.merged ? ' · مدمجة ' + tt.merged : '');
    if (!rows.length) {
      box.innerHTML = empty('file-chart-column', 'لا توجد سجلات', 'مفيش فواتير نقاط بيع لسه — أول فاتورة تتباع من شاشة البيع تظهر هنا.');
      return;
    }
    var body = rows.map(function (x) {
      return '<tr><td class="k"><bdi dir="ltr">' + tx(x.saleNumber) + '</bdi></td>' +
        '<td>' + tx(x.customerName || 'عميل نقدي') + '</td>' +
        '<td style="white-space:normal;height:auto;line-height:1.4;padding:6px 14px">' + tx(dt(x.saleDate)) + '</td>' +
        '<td>' + tx(x.terminalName) + '</td>' +
        '<td class="k"><bdi dir="ltr">' + tx(x.shiftNo) + '</bdi></td>' +
        '<td>' + tx(x.paymentMethod) + '</td>' +
        '<td>' + (x.isVoided ? tg('ملغاة', 'red') : tg(tx(x.docStatus || 'مرحّلة'), 'green')) + '</td>' +
        '<td>' + n2(x.total) + '</td>' +
        '<td>' + n2(x.totalNet) + '</td>' +
        '<td>' + n2(x.itemsCount) + '</td>' +
        '<td class="k"><bdi dir="ltr">' + tx(x.mergeNumber) + '</bdi></td></tr>';
    }).join('');
    box.innerHTML = '<div class="tw" style="margin:0"><table style="min-width:1060px;width:100%"><thead><tr>' +
      '<th>الفاتورة</th><th>العميل</th><th style="min-width:95px">التاريخ</th><th>الجهاز</th><th>الوردية</th><th>الدفع</th><th>الحالة</th><th>الإجمالي</th><th>الصافي</th><th>أصناف</th><th>الدمج</th>' +
      '</tr></thead><tbody>' + body + '</tbody></table></div>';
  }

  /* ---------------- سجل دمج الفواتير ---------------- */
  function mrgHtml() {
    setTimeout(mrgLoad, 30);
    return head('سجل دمج الفواتير', 'كل عمليات الدمج: المصادر اللي اتلغت والبيعة الجديدة', bt('تحديث', 'rotate-ccw', 'g', 'data-p219="mrg"')) +
      '<div class="stats" id="p219-mrg-stats">' +
        stat('boxes', 'violet', '—', 'عمليات الدمج') +
        stat('banknote', 'green', '—', 'إجمالي المبالغ') +
      '</div>' +
      '<div class="card"><div class="cardhead">' + ic('boxes', 14) + 'سجل الدمج<span class="mut" id="p219-mrg-cnt" style="margin-inline-start:auto;font-weight:400"></span></div>' +
      '<div id="p219-mrg-body"><div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div></div></div>';
  }
  async function mrgLoad() {
    var box = document.getElementById('p219-mrg-body'); if (!box) return;
    box.innerHTML = '<div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div>';
    var res;
    try { res = await sb().from('pos_invoice_merges').select('*').is('deleted_at', null).order('merged_at', { ascending: false }).limit(200); }
    catch (e) { box.innerHTML = fail(e, 'مقدرتش أحمّل سجل الدمج، جرّب تاني'); return; }
    if (res.error) { box.innerHTML = fail(res.error, 'مقدرتش أحمّل سجل الدمج، جرّب تاني'); return; }
    var rows = res.data || [];
    var tot = rows.reduce(function (a, x) { return a + Number(x.total || 0); }, 0);
    var st = document.getElementById('p219-mrg-stats');
    if (st) st.innerHTML =
      stat('boxes', 'violet', String(rows.length), 'عمليات الدمج') +
      stat('banknote', 'green', n2(tot), 'إجمالي المبالغ');
    var cnt = document.getElementById('p219-mrg-cnt'); if (cnt) cnt.textContent = rows.length + ' عملية';
    if (!rows.length) {
      box.innerHTML = empty('boxes', 'لا توجد سجلات', 'مفيش عمليات دمج فواتير لسه — أول دمج يتم يظهر هنا.');
      return;
    }
    var body = rows.map(function (x) {
      return '<tr><td class="k"><bdi dir="ltr">' + tx(x.merge_number) + '</bdi></td>' +
        '<td style="white-space:normal;height:auto;line-height:1.4;padding:6px 14px">' + tx(dt(x.merged_at)) + '</td>' +
        '<td>' + n2(x.sources_count) + '</td>' +
        '<td><b>' + n2(x.total) + '</b></td>' +
        '<td>' + tx(x.payment_method) + '</td>' +
        '<td class="k"><bdi dir="ltr">' + tx(x.new_sale_number) + '</bdi></td>' +
        '<td class="k"><bdi dir="ltr">' + tx(x.new_invoice_number) + '</bdi></td></tr>';
    }).join('');
    box.innerHTML = '<div class="tw" style="margin:0"><table style="min-width:880px;width:100%"><thead><tr>' +
      '<th>رقم الدمج</th><th style="min-width:95px">التاريخ</th><th>عدد المصادر</th><th>الإجمالي</th><th>الدفع</th><th>البيعة الجديدة</th><th>الفاتورة الجديدة</th>' +
      '</tr></thead><tbody>' + body + '</tbody></table></div>';
  }

  /* ---------------- ملاحظات الفاتورة في شاشة البيع ---------------- */
  var rpcWrapped = false;
  function wrapRpc() {
    if (rpcWrapped || !window.__sb || !window.__sb.rpc) return;
    var orig = window.__sb.rpc.bind(window.__sb);
    window.__sb.rpc = function (fn, args) {
      if (fn === 'rpc_pos_sale') {
        args = args || {};
        if (args.p_notes === undefined) {
          var el = document.getElementById('p219-sale-notes');
          args.p_notes = (el && el.value) ? el.value : null;
        }
      }
      return orig(fn, args);
    };
    rpcWrapped = true;
  }
  function injectNotes() {
    var box = document.getElementById('sale-msg');
    if (!box || document.getElementById('p219-sale-notes')) return;
    var wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex;gap:10px;padding:0 18px 12px;align-items:end';
    wrap.innerHTML = '<div style="flex:1"><div class="mut" style="font-size:11px;margin-bottom:4px">ملاحظات الفاتورة (اختياري)</div>' +
      '<input class="in" id="p219-sale-notes" placeholder="ملاحظة تتحفظ مع البيعة" style="width:100%" /></div>';
    box.parentNode.insertBefore(wrap, box);
  }

  function apply() {
    try {
      if (typeof PAGES === 'undefined' || !PAGES) return;
      PAGES['pos-invoices'] = { t: 'فواتير نقاط البيع', sec: 'نقاط البيع', html: invHtml };
      PAGES['pos-merges'] = { t: 'سجل دمج الفواتير', sec: 'نقاط البيع', html: mrgHtml };
      window.__pos219 = true;
    } catch (e) { console.warn('pos219 apply', e); }
    wrapRpc();
    injectNotes();
  }

  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var b = t.closest('[data-p219]');
    if (b) { e.preventDefault(); e.stopPropagation(); if (b.getAttribute('data-p219') === 'inv') invLoad(); else mrgLoad(); return; }
    setTimeout(function () { if (typeof ROUTE !== 'undefined' && ROUTE === 'pos-sale') { wrapRpc(); injectNotes(); } }, 60);
  }, true);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(apply, 1200); });
  else setTimeout(apply, 1200);
  setTimeout(apply, 3500);
})();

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
    return '<button class="b ' + (cls || '') + '" ' + (attr || '') + '>' + (label || '') + '</button>';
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


  /* ---------------- شاشة البيع (نسخة pos219) ---------------- */
  var CART = [];
  var PROD = [];
  function saleHtml() {
    setTimeout(function () { saleSearch(); }, 30);
    return head('شاشة البيع', 'ابحث بالاسم أو امسح الباركود، ضيف للسلة، واقفل الفاتورة', bt('تفريغ السلة', 'rotate-ccw', 'g', 'data-p219="cartclear"')) +
      '<div class="stats" id="p219-sale-stats">' +
        stat('boxes', 'violet', '0', 'أصناف في السلة') +
        stat('banknote', 'green', '0', 'الإجمالي') +
        stat('circle-check', 'blue', '0', 'الصافي') +
      '</div>' +
      '<div class="card"><div class="cardhead">' + ic('search', 14) + 'الأصناف<span class="mut" id="p219-sale-cnt" style="margin-inline-start:auto;font-weight:400"></span></div>' +
        '<div style="display:flex;gap:8px;padding:0 18px 12px;flex-wrap:wrap">' +
          '<input class="in" id="p219-sale-q" placeholder="ابحث بالاسم أو الكود" style="flex:1;min-width:200px" />' +
          '<input class="in" id="p219-sale-bc" placeholder="امسح الباركود" style="width:190px" dir="ltr" />' +
          '<button class="b g" data-p219="search">' + ic('search', 14) + 'بحث</button>' +
        '</div>' +
        '<div id="p219-sale-list"><div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div></div></div>' +
      '<div class="card"><div class="cardhead">' + ic('shopping-bag', 14) + 'السلة<span class="mut" id="p219-cart-cnt" style="margin-inline-start:auto;font-weight:400"></span></div>' +
        '<div id="p219-cart-body"><div style="padding:18px;color:var(--mut)">السلة فاضية — ضيف صنف من فوق.</div></div>' +
        '<div style="display:flex;gap:10px;padding:14px 18px;flex-wrap:wrap;align-items:flex-end;border-top:1px solid var(--line)">' +
          '<div style="flex:0 0 104px"><div class="mut" style="font-size:11px;margin-bottom:4px">الخصم</div><input class="in" id="p219-disc" value="0" dir="ltr" style="width:100%" /></div>' +
          '<div style="flex:0 0 116px"><div class="mut" style="font-size:11px;margin-bottom:4px">المبلغ المستلم</div><input class="in" id="p219-recv" value="" dir="ltr" placeholder="0" style="width:100%" /></div>' +
          '<div style="flex:0 0 116px"><div class="mut" style="font-size:11px;margin-bottom:4px">طريقة الدفع</div><select class="in" id="p219-pay" style="width:100%"><option value="كاش">كاش</option><option value="آجل">آجل</option></select></div>' +
          '<div style="flex:1 1 170px;min-width:150px"><div class="mut" style="font-size:11px;margin-bottom:4px">اسم العميل (اختياري)</div><input class="in" id="p219-cust" placeholder="عميل نقدي" style="width:100%" /></div>' +
          '<div style="flex:1 1 190px;min-width:150px"><div class="mut" style="font-size:11px;margin-bottom:4px">ملاحظات (اختياري)</div><input class="in" id="p219-notes" placeholder="ملاحظة تتحفظ مع البيعة" style="width:100%" /></div>' +
          '<button class="b p" data-p219="submit" style="height:34px;min-width:138px;padding:0 16px;white-space:nowrap;flex:0 0 auto">' + ic('circle-check', 14) + 'إتمام البيع</button>' +
        '</div>' +
        '<div id="p219-sale-msg" style="padding:0 18px 14px"></div></div>';
  }
  async function saleSearch() {
    var box = document.getElementById('p219-sale-list'); if (!box) return;
    box.innerHTML = '<div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div>';
    var q = (document.getElementById('p219-sale-q') || {}).value || '';
    var bc = (document.getElementById('p219-sale-bc') || {}).value || '';
    var res;
    try { res = await sb().rpc('rpc_pos_products_list', { p_search: q || null, p_barcode: bc || null, p_page: 1, p_size: 100 }); }
    catch (e) { box.innerHTML = fail(e, 'مقدرتش أحمّل الأصناف، جرّب تاني'); return; }
    if (res.error) { box.innerHTML = fail(res.error, 'مقدرتش أحمّل الأصناف، جرّب تاني'); return; }
    var rows = (res.data && res.data.rows) || [];
    PROD = rows;
    var cnt = document.getElementById('p219-sale-cnt'); if (cnt) cnt.textContent = rows.length + ' صنف';
    if (!rows.length) { box.innerHTML = empty('boxes', 'لا توجد سجلات', 'مفيش أصناف مطابقة للبحث.'); return; }
    var body = rows.map(function (x, i) {
      return '<tr><td style="white-space:normal;height:auto;line-height:1.45;padding:6px 14px"><b>' + tx(x.name) + '</b>' + (x.label ? '<div class="mut" style="font-size:12px">' + tx(x.label) + '</div>' : '') + '</td>' +
        '<td class="k"><bdi dir="ltr">' + tx(x.variantCode || x.productCode) + '</bdi></td>' +
        '<td><b>' + n2(x.price) + '</b></td>' +
        '<td>' + (Number(x.quantity || 0) > 0 ? tg(n2(x.quantity), 'green') : tg('0', 'red')) + '</td>' +
        '<td>' + tx(x.uom) + '</td>' +
        '<td><button class="b g" data-p219="add" data-i="' + i + '" style="height:26px;padding:0 10px">' + ic('plus', 12) + 'ضيف</button></td></tr>';
    }).join('');
    box.innerHTML = '<div class="tw" style="margin:0;max-height:320px"><table style="min-width:800px;width:100%"><thead><tr>' +
      '<th style="min-width:250px">الصنف</th><th>الكود</th><th>السعر</th><th>المتاح</th><th>الوحدة</th><th></th>' +
      '</tr></thead><tbody>' + body + '</tbody></table></div>';
  }
  function cartRender() {
    var box = document.getElementById('p219-cart-body'); if (!box) return;
    var sub = CART.reduce(function (a, x) { return a + (Number(x.qty || 0) * Number(x.price || 0)); }, 0);
    var discEl = document.getElementById('p219-disc');
    var disc = Number((discEl || {}).value || 0) || 0;
    var capped = false;
    if (disc > sub) { disc = sub; capped = true; if (discEl) discEl.value = String(sub); }
    if (disc < 0) { disc = 0; if (discEl) discEl.value = '0'; }
    var net = Math.round((sub - disc) * 100) / 100;
    var recvEl = document.getElementById('p219-recv');
    var recv = recvEl && recvEl.value !== '' ? Number(recvEl.value) : null;
    var change = (recv === null || isNaN(recv)) ? null : Math.round((recv - net) * 100) / 100;
    var st = document.getElementById('p219-sale-stats');
    if (st) st.innerHTML =
      stat('boxes', 'violet', String(CART.length), 'أصناف في السلة') +
      stat('banknote', 'green', n2(sub), 'الإجمالي') +
      stat('circle-check', 'blue', n2(disc), 'الخصم') +
      stat('circle-check', 'blue', n2(net), 'الصافي') +
      (change === null ? '' : stat('banknote', change < 0 ? 'red' : 'green', n2(Math.max(0, change)), 'الباقي'));
    var warn = document.getElementById('p219-sale-warn');
    if (!warn) {
      var host = document.getElementById('p219-sale-msg');
      if (host && host.parentNode) {
        warn = document.createElement('div');
        warn.id = 'p219-sale-warn';
        warn.style.cssText = 'font-size:12px;margin-top:6px';
        host.parentNode.insertBefore(warn, host);
      }
    }
    if (warn) {
      var problems = [];
      if (capped) problems.push('الخصم أكبر من الإجمالي — اتحدد بالإجمالي ' + n2(sub));
      if (net <= 0) problems.push('صافي الفاتورة صفر — زوّد صنف أو قلّل الخصم قبل البيع');
      if (change !== null && change < 0) problems.push('المبلغ المستلم أقل من الصافي — الباقي بالسالب');
      warn.innerHTML = problems.length ? '<span style="color:var(--red)">' + problems.join(' · ') + '</span>' : '';
    }
    var sbBtn = document.querySelector('[data-p219="submit"]');
    if (sbBtn) {
      var blocked = !CART.length || net <= 0 || (change !== null && change < 0);
      if (blocked) { sbBtn.setAttribute('disabled', 'disabled'); sbBtn.style.opacity = '.55'; sbBtn.style.cursor = 'not-allowed'; }
      else { sbBtn.removeAttribute('disabled'); sbBtn.style.opacity = ''; sbBtn.style.cursor = ''; }
    }
    var cc = document.getElementById('p219-cart-cnt'); if (cc) cc.textContent = CART.length + ' صنف';
    if (!CART.length) { box.innerHTML = '<div style="padding:18px;color:var(--mut)">السلة فاضية — ضيف صنف من فوق.</div>'; return; }
    var body = CART.map(function (x, i) {
      return '<tr><td style="white-space:normal;height:auto;line-height:1.45;padding:6px 14px"><b>' + tx(x.name) + '</b></td>' +
        '<td class="k"><bdi dir="ltr">' + tx(x.code) + '</bdi></td>' +
        '<td><input class="in" data-p219-qty="' + i + '" value="' + x.qty + '" dir="ltr" style="width:70px" /></td>' +
        '<td>' + n2(x.price) + '</td>' +
        '<td><b>' + n2(Number(x.qty || 0) * Number(x.price || 0)) + '</b></td>' +
        '<td><button class="b d" data-p219="del" data-i="' + i + '" style="height:26px;padding:0 10px">' + ic('trash-2', 12) + 'حذف</button></td></tr>';
    }).join('');
    box.innerHTML = '<div class="tw" style="margin:0"><table style="min-width:800px;width:100%"><thead><tr>' +
      '<th style="min-width:240px">الصنف</th><th>الكود</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th><th></th>' +
      '</tr></thead><tbody>' + body + '</tbody></table></div>';
  }
  function cartAdd(i) {
    var p = PROD[i]; if (!p) return;
    var code = p.variantCode || p.productCode;
    var hit = CART.filter(function (x) { return x.code === code; })[0];
    if (hit) hit.qty = Number(hit.qty || 0) + 1;
    else CART.push({ code: code, name: p.name, price: Number(p.price || 0), qty: 1, uom: p.uom || null });
    cartRender();
  }
  async function saleSubmit() {
    var msg = document.getElementById('p219-sale-msg');
    if (!CART.length) { if (msg) msg.innerHTML = '<div style="color:var(--red);font-size:12px">السلة فاضية — ضيف صنف الأول.</div>'; return; }
    var items = CART.map(function (x) { return { variant_code: x.code, qty: Number(x.qty || 0), price: Number(x.price || 0), uom: x.uom }; });
    var subNow = CART.reduce(function (a, x) { return a + (Number(x.qty || 0) * Number(x.price || 0)); }, 0);
    var disc = Number((document.getElementById('p219-disc') || {}).value || 0) || 0;
    if (disc > subNow) disc = subNow;
    if (disc < 0) disc = 0;
    if (subNow - disc <= 0) {
      if (msg) msg.innerHTML = '<div style="color:var(--red);font-size:12px">صافي الفاتورة صفر — البيع متوقف.</div>';
      return;
    }
    var pay = (document.getElementById('p219-pay') || {}).value || 'كاش';
    var cust = (document.getElementById('p219-cust') || {}).value || null;
    var notes = (document.getElementById('p219-notes') || {}).value || null;
    var cfg = await settingsGet();
    var prm = { p_items: items, p_payment_method: pay, p_discount: disc, p_customer_name: cust,
      p_customer_phone: null, p_customer_id: null,
      p_warehouse_id: cfg.defaultWarehouseId || cfg.pos_default_warehouse_id || null,
      p_sale_date: null, p_notes: notes };
    if (msg) msg.innerHTML = '<div class="mut" style="font-size:12px">جارٍ الحفظ…</div>';
    var subBtn = document.querySelector('[data-p219="submit"]');
    if (subBtn) { subBtn.setAttribute('disabled', 'disabled'); subBtn.style.opacity = '.55'; }
    var res;
    try { res = await sb().rpc('rpc_pos_sale', prm); }
    catch (e) { if (subBtn) { subBtn.removeAttribute('disabled'); subBtn.style.opacity = ''; } if (msg) msg.innerHTML = '<div style="color:var(--red);font-size:12px">' + ((e && e.message) || 'فشل حفظ الفاتورة') + '</div>'; return; }
    if (res.error) { if (subBtn) { subBtn.removeAttribute('disabled'); subBtn.style.opacity = ''; } if (msg) msg.innerHTML = '<div style="color:var(--red);font-size:12px">' + res.error.message + '</div>'; return; }
    var d = res.data || {};
    if (msg) msg.innerHTML = '<div style="color:#15803d;font-size:13px">تم حفظ الفاتورة <b>' + tx(d.saleNumber) + '</b> — الإجمالي ' + n2(d.total) + ' · وردية ' + tx(d.shiftNo) + '</div>';
    CART = []; cartRender();
    var rb = document.querySelector('[data-p219="submit"]'); if (rb) { rb.removeAttribute('disabled'); rb.style.opacity = ''; }
  }
  var SETTINGS = null;
  async function settingsGet() {
    if (SETTINGS) return SETTINGS;
    try { var r = await sb().rpc('rpc_pos_settings', {}); if (!r.error && r.data) SETTINGS = r.data; } catch (e) { }
    return SETTINGS || {};
  }


  /* ---------------- إعدادات نقاط البيع ---------------- */
  function setHtml() {
    setTimeout(setLoad, 30);
    return head('إعدادات نقاط البيع', 'الإعدادات المحفوظة في الداتابيز — للعرض فقط', bt('تحديث', 'rotate-ccw', 'g', 'data-p219="set"')) +
      '<div class="card"><div class="cardhead">' + ic('store', 14) + 'الإعدادات<span class="mut" style="margin-inline-start:auto;font-weight:400">من rpc_pos_settings</span></div>' +
      '<div id="p219-set-body"><div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div></div></div>';
  }
  async function setLoad() {
    var box = document.getElementById('p219-set-body'); if (!box) return;
    box.innerHTML = '<div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div>';
    SETTINGS = null;
    var cfg = await settingsGet();
    if (!cfg || !Object.keys(cfg).length) {
      box.innerHTML = empty('store', 'لا توجد سجلات', 'مقدرتش أقرأ إعدادات نقاط البيع من الداتابيز.');
      return;
    }
    var yes = function (v) { return String(v) === 'true' || v === true; };
    var wh = cfg.defaultWarehouseId || cfg.pos_default_warehouse_id;
    var rows = [
      ['العملة', tx(cfg.currency || cfg.pos_currency)],
      ['بادئة فاتورة نقاط البيع', '<bdi dir="ltr">' + tx(cfg.invoicePrefix || cfg.pos_invoice_prefix) + '</bdi>'],
      ['تقريب الكاش', n2(cfg.cashRounding || cfg.pos_cash_rounding)],
      ['طباعة الإيصال', yes(cfg.printReceipt || cfg.pos_print_receipt) ? tg('مفعّلة', 'green') : tg('موقوفة', '')],
      ['السماح بالبيع الآجل', yes(cfg.allowCreditSales || cfg.pos_allow_credit_sales) ? tg('مسموح', 'green') : tg('ممنوع', 'red')],
      ['المخزن الافتراضي', wh ? '<bdi dir="ltr">' + tx(wh) + '</bdi>' : 'غير مسند']
    ].map(function (r) { return '<tr><td style="width:45%">' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('');
    box.innerHTML = '<div class="tw" style="margin:0"><table style="width:100%"><thead><tr><th>الإعداد</th><th>القيمة</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div class="note" style="margin:0;border-radius:0">التعديل من الشاشة محتاج دالة حفظ في الداتابيز — الشاشة دي عرض بس.</div>';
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
      PAGES['pos-sale'] = { t: 'شاشة البيع', sec: 'نقاط البيع', html: saleHtml };
      PAGES['pos-settings'] = { t: 'إعدادات نقاط البيع', sec: 'نقاط البيع', html: setHtml };
      PAGES['pos-invoices'] = { t: 'فواتير نقاط البيع', sec: 'نقاط البيع', html: invHtml };
      PAGES['pos-merges'] = { t: 'سجل دمج الفواتير', sec: 'نقاط البيع', html: mrgHtml };
      window.__pos219 = true;
    } catch (e) { console.warn('pos219 apply', e); }
  }

  document.addEventListener('input', function (e) {
    var t = e.target;
    if (!t || !t.id) return;
    if (t.id === 'p219-recv' || t.id === 'p219-disc') cartRender();
  }, true);
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var b = t.closest('[data-p219]');
    if (b) {
      e.preventDefault(); e.stopPropagation();
      var act = b.getAttribute('data-p219');
      if (act === 'inv') invLoad();
      else if (act === 'mrg') mrgLoad();
      else if (act === 'search') saleSearch();
      else if (act === 'submit') saleSubmit();
      else if (act === 'add') cartAdd(Number(b.getAttribute('data-i')));
      else if (act === 'del') { CART.splice(Number(b.getAttribute('data-i')), 1); cartRender(); }
      else if (act === 'cartclear') { CART = []; cartRender(); }
      else if (act === 'set') setLoad();
      return;
    }
  }, true);

  document.addEventListener('input', function (e) {
    var t = e.target; if (!t || !t.getAttribute) return;
    var qi = t.getAttribute('data-p219-qty');
    if (qi !== null) { var i = Number(qi); if (CART[i]) { CART[i].qty = Number(t.value || 0) || 0; cartRender(); } return; }
    if (t.id === 'p219-disc') cartRender();
  }, true);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(apply, 1200); });
  else setTimeout(apply, 1200);
  setTimeout(apply, 3500);
})();

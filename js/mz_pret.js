/* mz_pret.js v2 — مرتجع شراء. List reads rpc_supplier_returns_list (server search + voided rows);
   cancel per row through rpc_void_supplier_return. Create posts through api.recordSupplierReturn
   -> rpc_record_supplier_return against a purchase order. Read + post, never a direct write. */
(function () {
  var E = window.ERP15 || window.E; if (!E) return;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]; }); }
  function num(v) { return (Number(v) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  function money(v) { return num(v) + ' ج.م.'; }
  function dateAr(d) { if (!d) return '—'; var dt = new Date(d); if (isNaN(dt)) return esc(d);
    try { return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(dt); } catch (e) { return esc(d); } }
  function c() { return (typeof supabaseClient !== 'undefined') ? supabaseClient : window.supabaseClient; }
  function iso(d) { return d.toISOString().slice(0, 10); }

  var state = { rows: null, count: 0, q: '', showVoided: true, open: false, orders: [], picked: null, lines: null, note: '', busy: false, result: null, err: null, cancelFor: null, cancelReason: '' };
  var searchTimer = null;

  function range() {
    var to = new Date(); to.setFullYear(to.getFullYear() + 1);
    return { p_from: '2020-01-01', p_to: iso(to), p_search: (state.q || '').trim() || null, p_include_voided: !!state.showVoided, p_limit: 300, p_offset: 0 };
  }

  async function loadRows() {
    var db = c(); if (!db) throw new Error('لا توجد طبقة اتصال بقاعدة البيانات.');
    var s = await db.auth.getSession();
    if (!s || !s.data || !s.data.session) return { noAuth: true };
    var r = await db.rpc('rpc_supplier_returns_list', range());
    if (r.error) throw r.error;
    var d = r.data || {};
    return { rows: d.returns || [], count: d.count || (d.returns || []).length };
  }

  async function loadOrders() {
    var db = c();
    var po = await db.from('purchase_orders').select('id,order_number,order_date,total,supplier_id,deleted_at').order('order_date', { ascending: false });
    var sp = await db.from('suppliers').select('id,name');
    var nm = {}; (sp.data || []).forEach(function (x) { nm[x.id] = x.name || ''; });
    state.orders = (po.data || []).filter(function (x) { return !x.deleted_at; }).map(function (x) {
      return { id: x.id, number: x.order_number || '—', supplier: nm[x.supplier_id] || '—', date: x.order_date, total: Number(x.total) || 0 };
    });
  }

  function reload() { state.rows = null; render(); }

  async function openOrder(id) {
    state.busy = true; state.err = null; render();
    try {
      var items = await api.getPurchaseOrderItems(id);
      state.lines = items.map(function (i) { return { code: i.code, label: i.label, qty: i.qty, price: i.unitPrice, remaining: i.remaining }; });
      state.picked = (state.orders || []).filter(function (o) { return o.id === id; })[0] || null;
    } catch (e) { state.err = 'تعذّر قراءة أصناف الأمر: ' + ((e && e.message) || e); state.lines = null; }
    state.busy = false; render();
  }

  async function post() {
    var picks = [];
    Array.prototype.forEach.call(document.querySelectorAll('.mz-pret-line'), function (inp) {
      var q = Number(inp.value) || 0;
      if (q > 0) picks.push({ variantCode: inp.getAttribute('data-code'), qty: q });
    });
    if (!picks.length) { state.err = 'اختار كمية لسطر واحد على الأقل.'; render(); return; }
    if (!state.picked) { state.err = 'اختار أمر شراء الأول.'; render(); return; }
    state.busy = true; state.err = null; render();
    try {
      var note = state.note && state.note.trim() ? state.note.trim() : ('مرتجع شراء من ' + state.picked.number);
      var res = await api.recordSupplierReturn(null, state.picked.id, picks, null, note);
      state.result = { order: res.orderNumber || state.picked.number, total: res.returnTotal || 0, payable: res.reducedPayable || 0, cash: res.cashRefund || 0, settlement: res.settlement || '', lines: picks.length };
      state.open = false; state.picked = null; state.lines = null; state.note = '';
    } catch (e) { state.err = 'فشل تسجيل المرتجع: ' + ((e && e.message) || e); }
    state.busy = false; reload();
  }

  async function cancelRow(id) {
    state.busy = true; state.err = null; render();
    try {
      var db = c();
      var r = await db.rpc('rpc_void_supplier_return', { p_return_id: id, p_reason: state.cancelReason || 'إلغاء من شاشة مرتجعات الشراء' });
      if (r.error) throw r.error;
      state.result = { cancelled: true, amount: (r.data && (r.data.amount || r.data.total)) || 0 };
      state.cancelFor = null; state.cancelReason = '';
    } catch (e) { state.err = 'تعذّر إلغاء المرتجع: ' + ((e && e.message) || e); }
    state.busy = false; reload();
  }

  function render() {
    var app = document.getElementById('app'); if (!app) return;
    if (!state.rows) {
      app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="purchasereturns" style="padding:44px;text-align:center;color:#667085;font-size:13px">جارٍ تحميل مرتجعات الشراء…</div>';
      Promise.all([loadRows(), loadOrders()]).then(function (res) {
        var r0 = res[0];
        if (r0 && r0.noAuth) { if (window.MZGateLost) window.MZGateLost(); app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="purchasereturns" style="padding:44px;text-align:center;font-size:13px;color:#b45309">سجّل الدخول لعرض المرتجعات.</div>'; return; }
        state.rows = r0.rows; state.count = r0.count; render();
      }).catch(function (e) { app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="purchasereturns" style="padding:44px;text-align:center;font-size:13px;color:#b91c1c">تعذّر تحميل مرتجعات الشراء: ' + esc(e && e.message || e) + '</div>'; });
      return;
    }
    var all = state.rows || [];
    var live = all.filter(function (r) { return !r.voided; });
    var voided = all.filter(function (r) { return r.voided; });
    var tot = live.reduce(function (s, r) { return s + (Number(r.total) || 0); }, 0);
    var payable = live.reduce(function (s, r) { return s + (Number(r.reducePayable) || 0); }, 0);
    var cash = live.reduce(function (s, r) { return s + (Number(r.cashRefund) || 0); }, 0);

    var panel = '';
    if (state.open) {
      var opts = (state.orders || []).map(function (o) { return '<option value="' + esc(o.id) + '"' + (state.picked && state.picked.id === o.id ? ' selected' : '') + '>' + esc(o.number) + ' — ' + esc(o.supplier) + ' — ' + money(o.total) + '</option>'; }).join('');
      var lr = (state.lines || []).map(function (l) {
        return '<tr><td class="no" style="font-weight:600">' + esc(l.label) + '</td><td dir="ltr" style="text-align:right;color:#667085">' + esc(l.code) + '</td>'
          + '<td>' + num(l.qty) + '</td><td>' + num(l.remaining) + '</td><td>' + money(l.price) + '</td>'
          + '<td><input class="mz-pret-line" type="number" min="0" max="' + l.remaining + '" step="1" value="0" data-code="' + esc(l.code) + '" style="width:88px;padding:6px 8px;border:1px solid #e4e7ec;border-radius:8px"></td></tr>';
      }).join('');
      panel = '<div class="mz-pret-panel" dir="rtl"><div class="h"><b>مرتجع شراء جديد</b><button type="button" class="mz-pret-x" title="إغلاق">×</button></div>'
        + '<div class="row"><select class="mz-pret-sel"><option value="">اختار أمر شراء…</option>' + opts + '</select></div>'
        + '<div class="row"><input class="mz-pret-note" type="text" placeholder="ملاحظة (اختياري)…" value="' + esc(state.note) + '"></div>'
        + (state.lines ? '<div class="meta">' + esc(state.picked ? state.picked.number : '') + ' — ' + esc(state.picked ? state.picked.supplier : '') + ' — ' + dateAr(state.picked ? state.picked.date : null) + '</div>'
          + '<table class="mz-pret-tbl"><thead><tr><th>الصنف</th><th>الكود</th><th>المطلوب</th><th>المتاح للإرجاع</th><th>سعر الوحدة</th><th>كمية الإرجاع</th></tr></thead><tbody>' + lr + '</tbody></table>'
          + '<div class="acts"><button type="button" class="mz-pret-post"' + (state.busy ? ' disabled' : '') + '>' + (state.busy ? 'جارٍ التسجيل…' : 'تسجيل المرتجع') + '</button>'
          + '<span class="hint">المتاح = المطلوب ناقص اللي اترجع قبل كده. الداتابيز هي اللي بتحدّث المستحق والكاش.</span></div>' : '')
        + (state.err ? '<div class="err">' + esc(state.err) + '</div>' : '') + '</div>';
    }

    var confirm = '';
    if (state.cancelFor) {
      var target = all.filter(function (r) { return r.id === state.cancelFor; })[0];
      confirm = '<div class="mz-pret-confirm" dir="rtl"><div class="h"><b>إلغاء المرتجع ' + esc(target ? target.returnNumber : '') + '</b></div>'
        + '<div class="meta">الإلغاء بيرجّع الكميات للمخزون، ويرجّع المبلغ على حساب المورد، ويرجّع الكاش للخزنة اللي اتصرف منها. المرتجع بيفضل في السجل بحالة «ملغي».</div>'
        + '<input class="mz-pret-reason" type="text" placeholder="سبب الإلغاء…" value="' + esc(state.cancelReason) + '">'
        + '<div class="acts"><button type="button" class="mz-pret-docancel"' + (state.busy ? ' disabled' : '') + '>تأكيد الإلغاء</button>'
        + '<button type="button" class="mz-pret-nocancel">رجوع</button></div>'
        + (state.err ? '<div class="err">' + esc(state.err) + '</div>' : '') + '</div>';
    }

    var banner = state.result
      ? (state.result.cancelled
        ? '<div class="mz-pret-ok" dir="rtl">تم إلغاء المرتجع — رجعت الكميات للمخزون واتعكس أثره على المستحق والخزنة.</div>'
        : '<div class="mz-pret-ok" dir="rtl">تم تسجيل مرتجع على <b>' + esc(state.result.order) + '</b> — قيمة المرتجع ' + money(state.result.total)
          + ' — خصم من المستحق ' + money(state.result.payable) + ' — استرداد نقدي ' + money(state.result.cash) + ' على ' + num(state.result.lines) + ' سطر.</div>')
      : '';

    var body = all.map(function (r) {
      var st = r.voided ? '<span class="mz-pret-pill bad" title="' + esc(r.voidReason || '') + '">ملغي</span>' : '<span class="mz-pret-pill good">مسجل</span>';
      var act = r.voided ? '—' : '<button type="button" class="mz-pret-cancel" data-id="' + esc(r.id) + '">إلغاء</button>';
      return '<tr' + (r.voided ? ' class="isvoid"' : '') + '>'
        + '<td dir="ltr" style="text-align:right;font-weight:600">' + esc(r.returnNumber || '—') + '</td>'
        + '<td dir="ltr" style="text-align:right;color:#475467">' + esc(r.orderNumber || '—') + '</td>'
        + '<td class="no">' + esc(r.supplierName || '—') + '</td>'
        + '<td>' + dateAr(r.entryDate) + '</td>'
        + '<td>' + money(r.total) + '</td>'
        + '<td>' + money(r.reducePayable) + '</td>'
        + '<td>' + money(r.cashRefund) + '</td>'
        + '<td>' + esc(r.settlement || '—') + '</td>'
        + '<td>' + num(r.itemsCount) + '</td>'
        + '<td>' + st + '</td><td>' + act + '</td></tr>';
    }).join('');
    var emptyRow = '<tr><td colspan="11" style="text-align:center;color:#98a2b3;padding:26px;font-size:13px">'
      + (state.q ? 'لا يوجد مرتجع مطابق للبحث.' : 'لسه مفيش مرتجعات شراء مسجّلة. أول مرتجع يتسجل هيظهر هنا بقيمته وأثره على المستحق.') + '</td></tr>';

    app.innerHTML = '<style>'
      + 'body.mz .mz-pret-panel,body.mz .mz-pret-confirm{background:#fff;border:1px solid #e4e7ec;border-radius:14px;padding:14px 16px;margin:0 0 14px;max-width:980px}'
      + 'body.mz .mz-pret-panel .h,body.mz .mz-pret-confirm .h{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}'
      + 'body.mz .mz-pret-panel .row{display:flex;gap:8px;margin-bottom:10px}'
      + 'body.mz .mz-pret-panel select,body.mz .mz-pret-panel input,body.mz .mz-pret-confirm input{flex:1;padding:9px 12px;border:1px solid #e4e7ec;border-radius:10px;font-family:inherit;background:#fff}'
      + 'body.mz .mz-pret-panel .mz-pret-post,body.mz .mz-pret-confirm .mz-pret-docancel{background:#7c3aed;color:#fff;border:0;border-radius:10px;padding:9px 16px;font-family:inherit;cursor:pointer}'
      + 'body.mz .mz-pret-confirm .mz-pret-docancel{background:#b42318}'
      + 'body.mz .mz-pret-confirm .mz-pret-nocancel{background:#f2f4f7;color:#344054;border:0;border-radius:10px;padding:9px 16px;font-family:inherit;cursor:pointer}'
      + 'body.mz .mz-pret-panel .mz-pret-x{background:none;border:0;font-size:20px;color:#98a2b3;cursor:pointer}'
      + 'body.mz .mz-pret-panel .meta,body.mz .mz-pret-confirm .meta{font-size:12.5px;color:#475467;margin-bottom:8px}'
      + 'body.mz .mz-pret-tbl{width:100%;border-collapse:collapse;font-size:12.5px}'
      + 'body.mz .mz-pret-tbl th,body.mz .mz-pret-tbl td{padding:8px 10px;border-bottom:1px solid #f2f4f7;text-align:right}'
      + 'body.mz .mz-pret-panel .acts,body.mz .mz-pret-confirm .acts{display:flex;gap:12px;align-items:center;margin-top:12px}'
      + 'body.mz .mz-pret-panel .hint{font-size:11.5px;color:#667085}'
      + 'body.mz .mz-pret-panel .err,body.mz .mz-pret-confirm .err{color:#b91c1c;font-size:12px;margin-top:10px}'
      + 'body.mz .mz-pret-ok{background:#ecfdf3;border:1px solid #a6f4c5;color:#05603a;border-radius:12px;padding:11px 14px;font-size:12.5px;margin:0 0 14px;max-width:980px}'
      + 'body.mz .mz-pret-new{background:#7c3aed;color:#fff;border:0;border-radius:10px;padding:9px 16px;font-family:inherit;cursor:pointer;margin-inline-start:10px}'
      + 'body.mz .mz-pret-pill{display:inline-block;padding:3px 10px;border-radius:999px;font-size:11.5px}'
      + 'body.mz .mz-pret-pill.good{background:#ecfdf3;color:#05603a;border:1px solid #a6f4c5}'
      + 'body.mz .mz-pret-pill.bad{background:#fef3f2;color:#b42318;border:1px solid #fecdca}'
      + 'body.mz .mz-pret-cancel{background:#fff;color:#b42318;border:1px solid #fecdca;border-radius:8px;padding:4px 12px;font-family:inherit;font-size:12px;cursor:pointer}'
      + 'body.mz .mz-pret-list tr.isvoid td{color:#98a2b3}'
      + 'body.mz .mz-pret-toggle{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;color:#475467;margin-inline-start:10px}'
      + '</style>'
      + '<div class="e15-page mz-page mz-inv" data-mzpage="purchasereturns">'
      + '<div class="mz-inv-head"><div class="rh"><h1>مرتجع شراء</h1><span class="cnt">' + num(state.count) + '</span></div>'
      + '<div class="lh"><label class="mz-pret-toggle"><input type="checkbox" class="mz-pret-showvoid"' + (state.showVoided ? ' checked' : '') + '> إظهار الملغاة</label>'
      + '<button type="button" class="mz-pret-new">+ مرتجع شراء جديد</button></div></div>'
      + banner + panel + confirm
      + '<div class="mz-inv-kpis">'
      + '<div class="mz-kcard"><div class="v">' + num(live.length) + '</div><div class="l">مرتجعات مسجّلة</div></div>'
      + '<div class="mz-kcard"><div class="v">' + money(tot) + '</div><div class="l">إجمالي قيمة المرتجعات</div></div>'
      + '<div class="mz-kcard"><div class="v">' + money(payable) + '</div><div class="l">خصم من المستحق</div></div>'
      + '<div class="mz-kcard"><div class="v">' + money(cash) + '</div><div class="l">استرداد نقدي</div></div>'
      + '</div>'
      + '<div class="mz-inv-tools"><div class="mz-isearch"><input type="text" placeholder="بحث برقم المرتجع أو المورد أو أمر الشراء…" value="' + esc(state.q) + '"></div></div>'
      + '<div class="mz-inv-wrap"><table class="mz-inv-tbl mz-pret-list" style="min-width:0;width:100%"><thead><tr>'
      + '<th>رقم المرتجع</th><th>أمر الشراء</th><th>المورد</th><th>التاريخ</th><th>القيمة</th><th>خصم من المستحق</th><th>استرداد كاش</th><th>التسوية</th><th>الأصناف</th><th>الحالة</th><th></th>'
      + '</tr></thead><tbody>' + (body || emptyRow) + '</tbody></table></div></div>';

    var nb = app.querySelector('.mz-pret-new'); if (nb) nb.addEventListener('click', function () { state.open = !state.open; state.err = null; state.lines = null; render(); });
    var x = app.querySelector('.mz-pret-x'); if (x) x.addEventListener('click', function () { state.open = false; state.lines = null; render(); });
    var sel = app.querySelector('.mz-pret-sel'); if (sel) sel.addEventListener('change', function () { if (sel.value) openOrder(sel.value); });
    var nt = app.querySelector('.mz-pret-note'); if (nt) nt.addEventListener('input', function () { state.note = nt.value; });
    var pb = app.querySelector('.mz-pret-post'); if (pb) pb.addEventListener('click', post);
    var sv = app.querySelector('.mz-pret-showvoid'); if (sv) sv.addEventListener('change', function () { state.showVoided = sv.checked; reload(); });
    Array.prototype.forEach.call(app.querySelectorAll('.mz-pret-cancel'), function (b) {
      b.addEventListener('click', function () { state.cancelFor = b.getAttribute('data-id'); state.cancelReason = ''; state.err = null; render(); });
    });
    var rc = app.querySelector('.mz-pret-reason'); if (rc) rc.addEventListener('input', function () { state.cancelReason = rc.value; });
    var dc = app.querySelector('.mz-pret-docancel'); if (dc) dc.addEventListener('click', function () { cancelRow(state.cancelFor); });
    var nc = app.querySelector('.mz-pret-nocancel'); if (nc) nc.addEventListener('click', function () { state.cancelFor = null; state.err = null; render(); });
    var si = app.querySelector('.mz-isearch input');
    if (si) si.addEventListener('input', function () {
      state.q = si.value; var pos = si.selectionStart;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(function () {
        state.rows = null; render();
        setTimeout(function () { var n2 = document.querySelector('.mz-isearch input'); if (n2) { n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (e) {} } }, 0);
      }, 400);
    });
  }

  E.mzPurchaseReturns = render;
  if (window.MZREG) window.MZREG('purchasereturns', render);
})();

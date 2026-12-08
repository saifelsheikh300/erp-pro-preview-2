/* mz_pret.js — مرتجع شراء. List reads supplier_returns; create posts through
   api.recordSupplierReturn (rpc_record_supplier_return) against a purchase order. */
(function () {
  var E = window.ERP15 || window.E; if (!E) return;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]; }); }
  function num(v) { return (Number(v) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  function money(v) { return num(v) + ' ج.م.'; }
  function dateAr(d) { if (!d) return '—'; var dt = new Date(d); if (isNaN(dt)) return esc(d);
    try { return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(dt); } catch (e) { return esc(d); } }
  function c() { return (typeof supabaseClient !== 'undefined') ? supabaseClient : window.supabaseClient; }
  var state = { q: '', rows: null, open: false, orders: [], picked: null, lines: null, busy: false, result: null, err: null };

  async function load() {
    var db = c(); if (!db) throw new Error('لا توجد طبقة اتصال بقاعدة البيانات.');
    var s = await db.auth.getSession();
    if (!s || !s.data || !s.data.session) return { noAuth: true };
    var r = await db.from('supplier_returns').select('*').order('created_at', { ascending: false });
    if (r.error) throw r.error;
    var po = await db.from('purchase_orders').select('id,order_number,order_date,total,supplier_id,deleted_at').order('order_date', { ascending: false });
    var sp = await db.from('suppliers').select('id,name');
    var nm = {}; (sp.data || []).forEach(function (x) { nm[x.id] = x.name || ''; });
    return {
      rows: (r.data || []).map(function (x) { return { id: x.id, supplier: x.supplier_name || '—', total: Number(x.return_total) || 0, settlement: x.settlement || '', at: x.created_at, items: x.items }; }),
      orders: (po.data || []).filter(function (x) { return !x.deleted_at; }).map(function (x) { return { id: x.id, number: x.order_number || '—', supplier: nm[x.supplier_id] || '—', date: x.order_date, total: Number(x.total) || 0 }; })
    };
  }

  async function openOrder(id) {
    state.busy = true; state.err = null; render();
    try {
      var items = await api.getPurchaseOrderItems(id);
      state.lines = items.map(function (i) { return { code: i.code, label: i.label, qty: i.qty, price: i.unitPrice, remaining: i.remaining }; });
      state.picked = (state.orders || []).find(function (o) { return o.id === id; }) || null;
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
    state.busy = true; state.err = null; render();
    try {
      var res = await api.recordSupplierReturn(null, state.picked.id, picks, null, 'تجريبي — مرتجع شراء من ' + state.picked.number);
      state.result = { order: res.orderNumber || state.picked.number, total: res.returnTotal || 0, payable: res.reducedPayable || 0, cash: res.cashRefund || 0, settlement: res.settlement || '', lines: picks.length };
      state.open = false; state.picked = null; state.lines = null; state.rows = null;
    } catch (e) { state.err = 'فشل تسجيل المرتجع: ' + ((e && e.message) || e); }
    state.busy = false; render();
  }

  function render() {
    var app = document.getElementById('app'); if (!app) return;
    if (!state.rows) {
      app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="purchasereturns" style="padding:44px;text-align:center;color:#667085;font-size:13px">جارٍ تحميل مرتجعات الشراء…</div>';
      load().then(function (res) {
        if (res && res.noAuth) { if (window.MZGateLost) window.MZGateLost(); app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="purchasereturns" style="padding:44px;text-align:center;font-size:13px;color:#b45309">سجّل الدخول لعرض المرتجعات.</div>'; return; }
        state.rows = res.rows; state.orders = res.orders; render();
      }).catch(function (e) { app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="purchasereturns" style="padding:44px;text-align:center;font-size:13px;color:#b91c1c">تعذّر تحميل مرتجعات الشراء: ' + esc(e && e.message || e) + '</div>'; });
      return;
    }
    var all = state.rows;
    var rows = all.filter(function (r) { return !state.q || String(r.supplier).toLowerCase().indexOf(state.q.toLowerCase()) >= 0; });
    var tot = all.reduce(function (s, r) { return s + r.total; }, 0);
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
        + (state.lines ? '<div class="meta">' + esc(state.picked ? state.picked.number : '') + ' — ' + esc(state.picked ? state.picked.supplier : '') + ' — ' + dateAr(state.picked ? state.picked.date : null) + '</div>'
          + '<table class="mz-pret-tbl"><thead><tr><th>الصنف</th><th>الكود</th><th>المطلوب</th><th>المتاح للإرجاع</th><th>سعر الوحدة</th><th>كمية الإرجاع</th></tr></thead><tbody>' + lr + '</tbody></table>'
          + '<div class="acts"><button type="button" class="mz-pret-post"' + (state.busy ? ' disabled' : '') + '>' + (state.busy ? 'جارٍ التسجيل…' : 'تسجيل المرتجع') + '</button>'
          + '<span class="hint">المتاح = المطلوب ناقص اللي اترجع قبل كده. الداتابيز هي اللي بتحدّث المستحق والكاش.</span></div>' : '')
        + (state.err ? '<div class="err">' + esc(state.err) + '</div>' : '') + '</div>';
    }
    var banner = state.result ? '<div class="mz-pret-ok" dir="rtl">تم تسجيل مرتجع على <b>' + esc(state.result.order) + '</b> — قيمة المرتجع ' + money(state.result.total)
      + ' — خصم من المستحق ' + money(state.result.payable) + ' — استرداد نقدي ' + money(state.result.cash) + ' على ' + num(state.result.lines) + ' سطر.</div>' : '';
    var body = rows.map(function (r) {
      return '<tr><td class="no" style="font-weight:600">' + esc(r.supplier) + '</td><td>' + money(r.total) + '</td><td>' + esc(r.settlement || '—') + '</td><td>' + dateAr(r.at) + '</td>'
        + '<td dir="ltr" style="text-align:right;color:#667085">' + (Array.isArray(r.items) ? num(r.items.length) : '—') + '</td></tr>';
    }).join('');
    var emptyRow = '<tr><td colspan="5" style="text-align:center;color:#98a2b3;padding:26px;font-size:13px">'
      + (all.length ? 'لا يوجد مرتجع مطابق للبحث.' : 'لسه مفيش مرتجعات شراء مسجّلة. أول مرتجع يتسجل هيظهر هنا بقيمته وأثره على المستحق.') + '</td></tr>';
    app.innerHTML = '<style>'
      + 'body.mz .mz-pret-panel{background:#fff;border:1px solid #e4e7ec;border-radius:14px;padding:14px 16px;margin:0 0 14px;max-width:900px}'
      + 'body.mz .mz-pret-panel .h{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}'
      + 'body.mz .mz-pret-panel .row{display:flex;gap:8px;margin-bottom:10px}'
      + 'body.mz .mz-pret-panel select{flex:1;padding:9px 12px;border:1px solid #e4e7ec;border-radius:10px;font-family:inherit;background:#fff}'
      + 'body.mz .mz-pret-panel .mz-pret-post{background:#7c3aed;color:#fff;border:0;border-radius:10px;padding:9px 16px;font-family:inherit;cursor:pointer}'
      + 'body.mz .mz-pret-panel .mz-pret-x{background:none;border:0;font-size:20px;color:#98a2b3;cursor:pointer}'
      + 'body.mz .mz-pret-panel .meta{font-size:12.5px;color:#475467;margin-bottom:8px}'
      + 'body.mz .mz-pret-tbl{width:100%;border-collapse:collapse;font-size:12.5px}'
      + 'body.mz .mz-pret-tbl th,body.mz .mz-pret-tbl td{padding:8px 10px;border-bottom:1px solid #f2f4f7;text-align:right}'
      + 'body.mz .mz-pret-panel .acts{display:flex;gap:12px;align-items:center;margin-top:12px}'
      + 'body.mz .mz-pret-panel .hint{font-size:11.5px;color:#667085}'
      + 'body.mz .mz-pret-panel .err{color:#b91c1c;font-size:12px;margin-top:10px}'
      + 'body.mz .mz-pret-ok{background:#ecfdf3;border:1px solid #a6f4c5;color:#05603a;border-radius:12px;padding:11px 14px;font-size:12.5px;margin:0 0 14px;max-width:900px}'
      + 'body.mz .mz-pret-new{background:#7c3aed;color:#fff;border:0;border-radius:10px;padding:9px 16px;font-family:inherit;cursor:pointer;margin-inline-start:10px}'
      + '</style>'
      + '<div class="e15-page mz-page mz-inv" data-mzpage="purchasereturns">'
      + '<div class="mz-inv-head"><div class="rh"><h1>مرتجع شراء</h1><span class="cnt">' + all.length + '</span></div><div class="lh"><button type="button" class="mz-pret-new">+ مرتجع شراء جديد</button></div></div>'
      + banner + panel
      + '<div class="mz-inv-kpis"><div class="mz-kcard"><div class="v">' + num(all.length) + '</div><div class="l">مرتجعات مسجّلة</div></div>'
      + '<div class="mz-kcard"><div class="v">' + money(tot) + '</div><div class="l">إجمالي قيمة المرتجعات</div></div></div>'
      + '<div class="mz-inv-tools"><div class="mz-isearch"><input type="text" placeholder="بحث باسم المورد…" value="' + esc(state.q) + '"></div></div>'
      + '<div class="mz-inv-wrap"><table class="mz-inv-tbl mz-pret-list" style="min-width:0;width:100%"><thead><tr>'
      + '<th>المورد</th><th>قيمة المرتجع</th><th>التسوية</th><th>التاريخ</th><th>عدد الأسطر</th></tr></thead><tbody>' + (body || emptyRow) + '</tbody></table></div></div>';
    var nb = app.querySelector('.mz-pret-new'); if (nb) nb.addEventListener('click', function () { state.open = !state.open; state.err = null; state.lines = null; render(); });
    var x = app.querySelector('.mz-pret-x'); if (x) x.addEventListener('click', function () { state.open = false; state.lines = null; render(); });
    var sel = app.querySelector('.mz-pret-sel'); if (sel) sel.addEventListener('change', function () { if (sel.value) openOrder(sel.value); });
    var pb = app.querySelector('.mz-pret-post'); if (pb) pb.addEventListener('click', post);
    var si = app.querySelector('.mz-isearch input');
    if (si) si.addEventListener('input', function () { state.q = si.value; var pos = si.selectionStart; render(); var n2 = app.querySelector('.mz-isearch input'); if (n2) { n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (e) {} } });
  }
  E.mzPurchaseReturns = render;
  if (window.MZREG) window.MZREG('purchasereturns', render);
})();

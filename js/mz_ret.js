/* mz_ret.js v5 — مرتجع بيع. List reads rpc_sale_returns_list (server search + voided rows);
   cancel per row through rpc_void_return. Create posts through api.recordReturn -> rpc_record_return.
   Read + post through the app's own functions, never a direct write. */
(function () {
  var E = window.ERP15 || window.E;
  if (!E) return;
  var PARTIAL_READY = true; /* flips true when the return model that credits the customer instead of refunding cash is live */
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]; }); }
  function num(v) { return (Number(v) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  function money(v) { return num(v) + ' ج.م.'; }
  function dateAr(d) {
    if (!d) return '—';
    var dt = new Date(d); if (isNaN(dt)) return esc(d);
    try { return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(dt); } catch (e) { return esc(d); }
  }
  function c() { return (typeof supabaseClient !== 'undefined') ? supabaseClient : window.supabaseClient; }
  function iso(d) { return d.toISOString().slice(0, 10); }

  var state = { rows: null, count: 0, q: '', showVoided: true, treasuries: [], treasuryId: '', open: false, found: null, search: '', busy: false, result: null, err: null, cancelFor: null, cancelReason: '', note: '', refundFor: null, refundAmount: '', refundMethod: 'كاش' };
  var searchTimer = null;

  function range() {
    var to = new Date(); to.setFullYear(to.getFullYear() + 1);
    return { p_from: '2020-01-01', p_to: iso(to), p_search: (state.q || '').trim() || null, p_include_voided: !!state.showVoided, p_limit: 300, p_offset: 0 };
  }

  async function loadRows() {
    var db = c(); if (!db) throw new Error('لا توجد طبقة اتصال بقاعدة البيانات.');
    var s = await db.auth.getSession();
    if (!s || !s.data || !s.data.session) return { noAuth: true };
    var r = await db.rpc('rpc_sale_returns_list', range());
    if (r.error) throw r.error;
    var d = r.data || {};
    return { rows: d.returns || [], count: d.count || (d.returns || []).length };
  }

  async function loadTreasuries() {
    var db = c();
    var tr = await db.from('treasury_accounts').select('id,name,type,current_balance,active,deleted_at');
    var list = (tr.data || []).filter(function (x) { return !x.deleted_at && x.active !== false; });
    state.treasuries = list;
    if (!state.treasuryId && list[0]) state.treasuryId = list[0].id;
  }

  function reload() {
    state.rows = null; render();
  }

  async function findSale(q) {
    var list = await api.posSearchSaleForReturn(q);
    if (!list || !list.length) return null;
    var s = list[0];
    return {
      uuid: s.id, number: s.sale_number, customer: s.customer_name || '—', date: s.sale_date,
      total: Number(s.total) || 0, status: s.status,
      items: (s.sale_items || []).map(function (it) {
        var v = it.product_variants || {};
        return { variantCode: v.code || '', label: [v.products && v.products.name, v.color, v.size].filter(Boolean).join(' — ') || (v.code || '—'),
          qty: Number(it.qty) || 0, price: Number(it.unit_price || it.price) || 0 };
      })
    };
  }

  async function postReturn() {
    var f = state.found; if (!f) return;
    var picks = [];
    Array.prototype.forEach.call(document.querySelectorAll('.mz-ret-line'), function (inp) {
      var q = Number(inp.value) || 0;
      if (q > 0) picks.push({ variantCode: inp.getAttribute('data-code'), qty: q, price: Number(inp.getAttribute('data-price')) || 0 });
    });
    if (!picks.length) { state.err = 'اختار كمية لسطر واحد على الأقل.'; render(); return; }
    var isFull = picks.length === f.items.length && picks.every(function (p) {
      var src = f.items.filter(function (i) { return i.variantCode === p.variantCode; })[0];
      return src && p.qty === src.qty;
    });
    if (!isFull && !PARTIAL_READY) {
      state.err = 'المرتجع الجزئي هيتفتح لما حساب العميل يتظبط في الداتابيز. دلوقتي سجّل المرتجع كامل، أو رجّع كمية على سطر كامل بس.';
      render(); return;
    }
    state.busy = true; state.err = null; render();
    try {
      var res = await api.recordReturn(null, f.uuid, picks, isFull, null);
      state.result = { ref: res.ref || '', refund: res.refund || 0, cogs: res.cogsReversed || 0, lines: picks.length, customer: f.customer };
      state.open = false; state.found = null; state.search = '';
    } catch (e) {
      state.err = 'فشل تسجيل المرتجع: ' + ((e && e.message) || e);
    }
    state.busy = false; reload();
  }

  async function cancelRow(id, number) {
    state.busy = true; state.err = null; render();
    try {
      var db = c();
      var r = await db.rpc('rpc_void_return', { p_return_id: id, p_reason: state.cancelReason || 'إلغاء من شاشة المرتجعات' });
      if (r.error) throw r.error;
      state.result = { ref: number, cancelled: true, amount: r.data && r.data.amount };
      state.cancelFor = null; state.cancelReason = '';
    } catch (e) {
      state.err = 'تعذّر إلغاء المرتجع: ' + ((e && e.message) || e);
    }
    state.busy = false; reload();
  }


  async function refundRow(row) {
    var amt = Number(state.refundAmount) || 0;
    if (!amt) { state.err = 'اكتب المبلغ اللي هيرجع للعميل.'; render(); return; }
    if (!state.treasuryId) { state.err = 'اختار الخزنة اللي الفلوس هتخرج منها.'; render(); return; }
    var maxCredit = Number(row.remainingCredit) || 0;
    if (amt > maxCredit) { state.err = 'المبلغ أكبر من الرصيد الدائن المتاح (' + money(maxCredit) + ').'; render(); return; }
    state.busy = true; state.err = null; render();
    try {
      var db = c();
      var sr = await db.from('sale_returns').select('customer_id').eq('id', row.id).single();
      if (sr.error) throw sr.error;
      var r = await db.rpc('rpc_customer_refund', {
        p_customer_id: sr.data.customer_id, p_amount: amt, p_treasury_account_id: state.treasuryId,
        p_payment_method: state.refundMethod || 'كاش', p_return_id: row.id,
        p_notes: 'استرداد نقدي على مرتجع ' + row.returnNumber
      });
      if (r.error) throw r.error;
      var d = (Array.isArray(r.data) ? r.data[0] : r.data) || {};
      state.result = { refunded: true, voucherNo: d.voucherNo || d.voucher_no || '', amount: d.amount || amt, ref: row.returnNumber };
      state.refundFor = null; state.refundAmount = '';
    } catch (e) { state.err = 'تعذّر الاسترداد: ' + ((e && e.message) || e); }
    state.busy = false; reload();
  }

  function render() {
    var app = document.getElementById('app'); if (!app) return;
    if (!state.rows) {
      app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="salesreturns" style="padding:44px;text-align:center;color:#667085;font-size:13px">جارٍ تحميل مرتجعات البيع…</div>';
      Promise.all([loadRows(), loadTreasuries()]).then(function (res) {
        var r0 = res[0];
        if (r0 && r0.noAuth) { if (window.MZGateLost) window.MZGateLost(); app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="salesreturns" style="padding:44px;text-align:center;font-size:13px;color:#b45309">سجّل الدخول لعرض المرتجعات.</div>'; return; }
        state.rows = r0.rows; state.count = r0.count; render();
      }).catch(function (e) {
        app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="salesreturns" style="padding:44px;text-align:center;font-size:13px;color:#b91c1c">تعذّر تحميل المرتجعات: ' + esc(e && e.message || e) + '</div>';
      });
      return;
    }
    var all = state.rows || [];
    var live = all.filter(function (r) { return !r.voided; });
    var voided = all.filter(function (r) { return r.voided; });
    var tot = live.reduce(function (s, r) { return s + (Number(r.totalBase) || 0); }, 0);
    var voidedTot = voided.reduce(function (s, r) { return s + (Number(r.totalBase) || 0); }, 0);

    var panel = '';
    if (state.open) {
      var lines = '';
      if (state.found) {
        lines = state.found.items.map(function (it) {
          return '<tr><td class="no" style="font-weight:600">' + esc(it.label) + '</td>'
            + '<td dir="ltr" style="text-align:right;color:#667085">' + esc(it.variantCode) + '</td>'
            + '<td>' + num(it.qty) + '</td><td>' + money(it.price) + '</td>'
            + '<td><input class="mz-ret-line" type="number" min="0" max="' + it.qty + '" step="1" value="0" data-code="' + esc(it.variantCode) + '" data-price="' + it.price + '" style="width:88px;padding:6px 8px;border:1px solid #e4e7ec;border-radius:8px"></td></tr>';
        }).join('');
      }
      panel = '<div class="mz-ret-panel" dir="rtl">'
        + '<div class="h"><b>مرتجع جديد</b><button type="button" class="mz-ret-x" title="إغلاق">×</button></div>'
        + '<div class="row"><input class="mz-ret-q" type="text" placeholder="رقم فاتورة البيع أو اسم العميل…" value="' + esc(state.search) + '">'
        + '<button type="button" class="mz-ret-find">هات الفاتورة</button></div>'
        + (state.found
          ? '<div class="meta">' + esc(state.found.number) + ' — ' + esc(state.found.customer) + ' — ' + dateAr(state.found.date) + ' — ' + money(state.found.total) + '</div>'
            + '<table class="mz-ret-tbl"><thead><tr><th>الصنف</th><th>الكود</th><th>المباع</th><th>السعر</th><th>كمية الإرجاع</th></tr></thead><tbody>' + lines + '</tbody></table>'
            + '<div class="acts"><button type="button" class="mz-ret-post"' + (state.busy ? ' disabled' : '') + '>' + (state.busy ? 'جارٍ التسجيل…' : 'تسجيل المرتجع') + '</button>'
            + '<span class="hint">الكمية القصوى لكل سطر هي الكمية المباعة. المرتجع بيرجّع البضاعة والتكلفة وبيفتح رصيد دائن للعميل، والفلوس بتترد بسند صرف منفصل.</span></div>'
          : '')
        + (state.err ? '<div class="err">' + esc(state.err) + '</div>' : '')
        + '</div>';
    }

    var confirm = '';
    if (state.cancelFor) {
      var target = all.filter(function (r) { return r.id === state.cancelFor; })[0];
      confirm = '<div class="mz-ret-confirm" dir="rtl">'
        + '<div class="h"><b>إلغاء المرتجع ' + esc(target ? target.returnNumber : '') + '</b></div>'
        + '<div class="meta">الإلغاء بيرجّع الكميات للمخزون ويعكس القيود، وبيسيب المرتجع في السجل بحالة «ملغي».</div>'
        + '<input class="mz-ret-reason" type="text" placeholder="سبب الإلغاء…" value="' + esc(state.cancelReason) + '">'
        + '<div class="acts"><button type="button" class="mz-ret-docancel"' + (state.busy ? ' disabled' : '') + '>تأكيد الإلغاء</button>'
        + '<button type="button" class="mz-ret-nocancel">رجوع</button></div>'
        + (state.err ? '<div class="err">' + esc(state.err) + '</div>' : '')
        + '</div>';
    }

    var refundPanel = '';
    if (state.refundFor) {
      var rr = all.filter(function (r) { return r.id === state.refundFor; })[0];
      var avail = rr ? (Number(rr.remainingCredit) || 0) : 0;
      refundPanel = '<div class="mz-ret-confirm" dir="rtl"><div class="h"><b>استرداد نقدي على ' + esc(rr ? rr.returnNumber : '') + '</b></div>'
        + '<div class="meta">المتاح من الرصيد الدائن ' + money(avail) + '. الاسترداد بيسجل سند صرف من الخزنة على حساب العميل.</div>'
        + '<div class="row" style="display:flex;gap:8px;margin-bottom:10px"><input class="mz-ret-refundamt" type="number" min="0" step="0.01" placeholder="المبلغ" value="' + esc(state.refundAmount) + '">'
        + '<select class="mz-ret-refundtre">' + (state.treasuries.length ? state.treasuries.map(function (t) {
            return '<option value="' + esc(t.id) + '"' + (state.treasuryId === t.id ? ' selected' : '') + '>' + esc(t.name) + ' — ' + money(t.current_balance) + '</option>';
          }).join('') : '<option value="">لا يوجد حساب خزنة أو بنك</option>') + '</select></div>'
        + '<div class="acts"><button type="button" class="mz-ret-dorefund"' + (state.busy ? ' disabled' : '') + '>تأكيد الاسترداد</button>'
        + '<button type="button" class="mz-ret-norefund">رجوع</button></div>'
        + (state.err ? '<div class="err">' + esc(state.err) + '</div>' : '') + '</div>';
    }

    var banner = state.result
      ? (state.result.refunded
        ? '<div class="mz-ret-ok" dir="rtl">تم الاسترداد النقدي <b>' + money(state.result.amount) + '</b> للعميل على المرتجع <b>' + esc(state.result.ref) + '</b> — سند الصرف ' + esc(state.result.voucherNo || '') + '.</div>'
        : state.result.cancelled
        ? '<div class="mz-ret-ok" dir="rtl">تم إلغاء المرتجع <b>' + esc(state.result.ref) + '</b> — رجعت الكميات للمخزون واتعكست القيود.</div>'
        : '<div class="mz-ret-ok" dir="rtl">تم تسجيل المرتجع <b>' + esc(state.result.ref) + '</b> للعميل ' + esc(state.result.customer || '') + ' — قيمة المرتجع ' + money(state.result.refund) + ' اتسجلت رصيد دائن للعميل — عكس تكلفة ' + money(state.result.cogs) + ' على ' + num(state.result.lines) + ' سطر.</div>')
      : '';

    var body = all.map(function (r) {
      var st = r.voided
        ? '<span class="mz-ret-pill bad" title="' + esc(r.voidReason || '') + '">ملغي</span>'
        : '<span class="mz-ret-pill good">مسجل</span>';
      var refunded = Number(r.refundedAmount) || 0;
      var credit = Number(r.remainingCredit) || 0;
      var vouchers = r.refundVouchers ? String(r.refundVouchers) : '';
      var refundCell = refunded > 0
        ? '<span title="' + esc(vouchers) + '">مردود ' + money(refunded) + ' من ' + money(r.totalBase) + (vouchers ? ' — ' + esc(vouchers) : '') + '</span>'
        : '—';
      var acts = [];
      if (!r.voided && credit > 0) acts.push('<button type="button" class="mz-ret-refund" data-id="' + esc(r.id) + '">استرداد</button>');
      if (!r.voided && refunded === 0) acts.push('<button type="button" class="mz-ret-cancel" data-id="' + esc(r.id) + '" data-num="' + esc(r.returnNumber) + '">إلغاء</button>');
      var act = acts.length ? acts.join(' ') : '—';
      return '<tr' + (r.voided ? ' class="isvoid"' : '') + '>'
        + '<td dir="ltr" style="text-align:right;font-weight:600">' + esc(r.returnNumber || '—') + '</td>'
        + '<td dir="ltr" style="text-align:right;color:#475467">' + esc(r.saleNumber || '—') + '</td>'
        + '<td class="no">' + esc(r.customerName || '—') + '</td>'
        + '<td>' + dateAr(r.entryDate) + '</td>'
        + '<td>' + money(r.totalBase) + '</td>'
        + '<td>' + refundCell + '</td>'
        + '<td>' + money(credit) + '</td>'
        + '<td>' + num(r.itemsCount) + '</td>'
        + '<td>' + st + '</td>'
        + '<td>' + act + '</td></tr>';
    }).join('');
    var emptyRow = '<tr><td colspan="8" style="text-align:center;color:#98a2b3;padding:26px;font-size:13px">'
      + (state.q ? 'لا يوجد مرتجع مطابق للبحث.' : 'لسه مفيش مرتجعات بيع مسجّلة. أول مرتجع يتسجل هيظهر هنا بقيمته.') + '</td></tr>';

    var box = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M9 14 4 9l5-5"/><path d="M4 9h9a6 6 0 0 1 0 12H8"/></svg>';
    app.innerHTML = '<style>'
      + 'body.mz .mz-ret-panel,body.mz .mz-ret-confirm{background:#fff;border:1px solid #e4e7ec;border-radius:14px;padding:14px 16px;margin:0 0 14px;max-width:900px}'
      + 'body.mz .mz-ret-panel .h,body.mz .mz-ret-confirm .h{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}'
      + 'body.mz .mz-ret-panel .row{display:flex;gap:8px;margin-bottom:10px}'
      + 'body.mz .mz-ret-panel .row input,body.mz .mz-ret-panel .row select,body.mz .mz-ret-confirm input{flex:1;padding:9px 12px;border:1px solid #e4e7ec;border-radius:10px;font-family:inherit;background:#fff}'
      + 'body.mz .mz-ret-panel .mz-ret-find,body.mz .mz-ret-panel .mz-ret-post,body.mz .mz-ret-confirm .mz-ret-docancel{background:#7c3aed;color:#fff;border:0;border-radius:10px;padding:9px 16px;font-family:inherit;cursor:pointer}'
      + 'body.mz .mz-ret-confirm .mz-ret-docancel{background:#b42318}'
      + 'body.mz .mz-ret-confirm .mz-ret-nocancel{background:#f2f4f7;color:#344054;border:0;border-radius:10px;padding:9px 16px;font-family:inherit;cursor:pointer}'
      + 'body.mz .mz-ret-panel .mz-ret-x{background:none;border:0;font-size:20px;color:#98a2b3;cursor:pointer}'
      + 'body.mz .mz-ret-panel .meta,body.mz .mz-ret-confirm .meta{font-size:12.5px;color:#475467;margin-bottom:8px}'
      + 'body.mz .mz-ret-tbl{width:100%;border-collapse:collapse;font-size:12.5px}'
      + 'body.mz .mz-ret-tbl th,body.mz .mz-ret-tbl td{padding:8px 10px;border-bottom:1px solid #f2f4f7;text-align:right}'
      + 'body.mz .mz-ret-panel .acts,body.mz .mz-ret-confirm .acts{display:flex;gap:12px;align-items:center;margin-top:12px}'
      + 'body.mz .mz-ret-panel .hint{font-size:11.5px;color:#667085}'
      + 'body.mz .mz-ret-panel .err,body.mz .mz-ret-confirm .err{color:#b91c1c;font-size:12px;margin-top:10px}'
      + 'body.mz .mz-ret-ok{background:#ecfdf3;border:1px solid #a6f4c5;color:#05603a;border-radius:12px;padding:11px 14px;font-size:12.5px;margin:0 0 14px;max-width:900px}'
      + 'body.mz .mz-ret-new{background:#7c3aed;color:#fff;border:0;border-radius:10px;padding:9px 16px;font-family:inherit;cursor:pointer;margin-inline-start:10px}'
      + 'body.mz .mz-ret-pill{display:inline-block;padding:3px 10px;border-radius:999px;font-size:11.5px}'
      + 'body.mz .mz-ret-pill.good{background:#ecfdf3;color:#05603a;border:1px solid #a6f4c5}'
      + 'body.mz .mz-ret-pill.bad{background:#fef3f2;color:#b42318;border:1px solid #fecdca}'
      + 'body.mz .mz-ret-cancel{background:#fff;color:#b42318;border:1px solid #fecdca;border-radius:8px;padding:4px 12px;font-family:inherit;font-size:12px;cursor:pointer}'
      + 'body.mz .mz-ret-refund{background:#fff;color:#05603a;border:1px solid #a6f4c5;border-radius:8px;padding:4px 12px;font-family:inherit;font-size:12px;cursor:pointer;margin-inline-end:6px}'
      + 'body.mz .mz-ret-list tr.isvoid td{color:#98a2b3}'
      + 'body.mz .mz-ret-toggle{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;color:#475467;margin-inline-start:10px}'
      + '</style>'
      + '<div class="e15-page mz-page mz-inv" data-mzpage="salesreturns">'
      + '<div class="mz-inv-head"><div class="rh"><h1>مرتجع بيع</h1><span class="cnt">' + num(state.count) + '</span><span class="ic">' + box + '</span></div>'
      + '<div class="lh"><label class="mz-ret-toggle"><input type="checkbox" class="mz-ret-showvoid"' + (state.showVoided ? ' checked' : '') + '> إظهار الملغاة</label>'
      + '<button type="button" class="mz-ret-new">+ مرتجع جديد</button></div></div>'
      + banner + panel + confirm + refundPanel
      + '<div class="mz-inv-kpis">'
      + '<div class="mz-kcard"><div class="v">' + num(live.length) + '</div><div class="l">مرتجعات مسجّلة</div></div>'
      + '<div class="mz-kcard"><div class="v">' + money(tot) + '</div><div class="l">قيمة المرتجعات المسجّلة</div></div>'
      + '<div class="mz-kcard"><div class="v">' + num(voided.length) + '</div><div class="l">ملغاة' + (voided.length ? ' — ' + money(voidedTot) : '') + '</div></div>'
      + '</div>'
      + '<div class="mz-inv-tools"><div class="mz-isearch"><input type="text" placeholder="بحث برقم المرتجع أو العميل أو رقم الفاتورة…" value="' + esc(state.q) + '"></div></div>'
      + '<div class="mz-inv-wrap"><table class="mz-inv-tbl mz-ret-list" style="min-width:0;width:100%"><thead><tr>'
      + '<th>رقم المرتجع</th><th>فاتورة البيع</th><th>العميل</th><th>التاريخ</th><th>القيمة</th><th>المردود</th><th>رصيد دائن متبقي</th><th>الأصناف</th><th>الحالة</th><th></th>'
      + '</tr></thead><tbody>' + (body || emptyRow) + '</tbody></table></div></div>';

    var nb = app.querySelector('.mz-ret-new');
    if (nb) nb.addEventListener('click', function () { state.open = !state.open; state.err = null; state.found = null; render(); });
    var x = app.querySelector('.mz-ret-x');
    if (x) x.addEventListener('click', function () { state.open = false; state.found = null; render(); });
    var qi = app.querySelector('.mz-ret-q');
    if (qi) qi.addEventListener('input', function () { state.search = qi.value; });
    var fb = app.querySelector('.mz-ret-find');
    if (fb) fb.addEventListener('click', function () {
      var q = (app.querySelector('.mz-ret-q') || {}).value || '';
      if (!q.trim()) { state.err = 'اكتب رقم الفاتورة أو اسم العميل.'; render(); return; }
      state.busy = true; state.err = null; render();
      findSale(q).then(function (s) {
        state.busy = false;
        if (!s) { state.found = null; state.err = 'مفيش فاتورة مطابقة للرقم ده.'; }
        else { state.found = s; state.err = null; }
        render();
      }).catch(function (e) { state.busy = false; state.err = 'تعذّر البحث: ' + ((e && e.message) || e); render(); });
    });
    var pb = app.querySelector('.mz-ret-post');
    if (pb) pb.addEventListener('click', postReturn);
    var sv = app.querySelector('.mz-ret-showvoid');
    if (sv) sv.addEventListener('change', function () { state.showVoided = sv.checked; reload(); });
    Array.prototype.forEach.call(app.querySelectorAll('.mz-ret-cancel'), function (b) {
      b.addEventListener('click', function () { state.cancelFor = b.getAttribute('data-id'); state.cancelReason = ''; state.err = null; render(); });
    });
    var rc = app.querySelector('.mz-ret-reason');
    if (rc) rc.addEventListener('input', function () { state.cancelReason = rc.value; });
    var dc = app.querySelector('.mz-ret-docancel');
    if (dc) dc.addEventListener('click', function () {
      var b = all.filter(function (r) { return r.id === state.cancelFor; })[0];
      cancelRow(state.cancelFor, b ? b.returnNumber : '');
    });
    Array.prototype.forEach.call(app.querySelectorAll('.mz-ret-refund'), function (b) {
      b.addEventListener('click', function () {
        state.refundFor = b.getAttribute('data-id'); state.refundAmount = ''; state.err = null; render();
      });
    });
    var ra = app.querySelector('.mz-ret-refundamt');
    if (ra) ra.addEventListener('input', function () { state.refundAmount = ra.value; });
    var rt = app.querySelector('.mz-ret-refundtre');
    if (rt) rt.addEventListener('change', function () { state.treasuryId = rt.value; });
    var dr = app.querySelector('.mz-ret-dorefund');
    if (dr) dr.addEventListener('click', function () {
      var row = all.filter(function (r) { return r.id === state.refundFor; })[0];
      if (row) refundRow(row);
    });
    var nr = app.querySelector('.mz-ret-norefund');
    if (nr) nr.addEventListener('click', function () { state.refundFor = null; state.err = null; render(); });
    var nc = app.querySelector('.mz-ret-nocancel');
    if (nc) nc.addEventListener('click', function () { state.cancelFor = null; state.err = null; render(); });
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

  E.mzSalesReturns = render;
  if (window.MZREG) window.MZREG('salesreturns', render);
})();

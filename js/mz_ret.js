/* mz_ret.js — مرتجع بيع. List reads sales rows whose status is «مرتجع»;
   the create flow posts through the app's own function (api.recordReturn -> rpc_record_return),
   which reverses stock and COGS and returns the refund. Read + post, never a direct write. */
(function () {
  var E = window.ERP15 || window.E;
  if (!E) return;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function num(v) { return (Number(v) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  function money(v) { return num(v) + ' ج.م.'; }
  function dateAr(d) {
    if (!d) return '—';
    var dt = new Date(d); if (isNaN(dt)) return esc(d);
    try { return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(dt); } catch (e) { return esc(d); }
  }
  function c() { return (typeof supabaseClient !== 'undefined') ? supabaseClient : window.supabaseClient; }

  var state = { q: '', rows: null, treasuries: [], treasuryId: '', open: false, found: null, search: '', busy: false, result: null, err: null };

  async function load() {
    var db = c(); if (!db) throw new Error('لا توجد طبقة اتصال بقاعدة البيانات.');
    var s = await db.auth.getSession();
    if (!s || !s.data || !s.data.session) return { noAuth: true };
    var r = await db.from('sales')
      .select('id,sale_number,sale_date,total,status,doc_status,customer_name,payment_method,source,deleted_at')
      .in('status', ['مرتجع كلي', 'مرتجع جزئي'])
      .order('sale_date', { ascending: false });
    if (r.error) throw r.error;
    var tr = await db.from('treasury_accounts').select('id,name,type,current_balance,active,deleted_at');
    return {
      rows: (r.data || []).filter(function (x) { return !x.deleted_at; }),
      treasuries: (tr.data || []).filter(function (x) { return !x.deleted_at && x.active !== false; })
    };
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
    if (!state.treasuryId) { state.err = 'اختار الخزنة أو البنك اللي العملية هتتحرك منه.'; render(); return; }
    state.busy = true; state.err = null; render();
    try {
      var isFull = picks.length === f.items.length && picks.every(function (p) {
        var src = f.items.find(function (i) { return i.variantCode === p.variantCode; });
        return src && p.qty === src.qty;
      });
      var res = await api.recordReturn(null, f.uuid, picks, isFull, state.treasuryId);
      state.result = { ref: res.ref || '', refund: res.refund || 0, cogs: res.cogsReversed || 0, lines: picks.length };
      state.open = false; state.found = null; state.search = '';
      state.rows = null;
    } catch (e) {
      state.err = 'فشل تسجيل المرتجع: ' + ((e && e.message) || e);
    }
    state.busy = false; render();
  }

  function render() {
    var app = document.getElementById('app'); if (!app) return;
    if (!state.rows) {
      app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="salesreturns" style="padding:44px;text-align:center;color:#667085;font-size:13px">جارٍ تحميل مرتجعات البيع…</div>';
      load().then(function (res) {
        if (res && res.noAuth) { if (window.MZGateLost) window.MZGateLost(); app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="salesreturns" style="padding:44px;text-align:center;font-size:13px;color:#b45309">سجّل الدخول لعرض المرتجعات.</div>'; return; }
        state.rows = res.rows; state.treasuries = res.treasuries || []; if (!state.treasuryId && state.treasuries[0]) state.treasuryId = state.treasuries[0].id; render();
      }).catch(function (e) {
        app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="salesreturns" style="padding:44px;text-align:center;font-size:13px;color:#b91c1c">تعذّر تحميل المرتجعات: ' + esc(e && e.message || e) + '</div>';
      });
      return;
    }
    var all = state.rows;
    var rows = all.filter(function (r) {
      if (!state.q) return true;
      var q = state.q.toLowerCase();
      return (String(r.sale_number) + ' ' + String(r.customer_name || '')).toLowerCase().indexOf(q) >= 0;
    });
    var tot = all.reduce(function (s, r) { return s + (Number(r.total) || 0); }, 0);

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
        + '<div class="row"><select class="mz-ret-tre">' + (state.treasuries || []).map(function (t) {
            return '<option value="' + esc(t.id) + '"' + (state.treasuryId === t.id ? ' selected' : '') + '>' + esc(t.name) + ' — ' + esc(t.type || '') + ' — ' + money(t.current_balance) + '</option>';
          }).join('') + '</select></div>'
        + (state.found
          ? '<div class="meta">' + esc(state.found.number) + ' — ' + esc(state.found.customer) + ' — ' + dateAr(state.found.date) + ' — ' + money(state.found.total) + '</div>'
            + '<table class="mz-ret-tbl"><thead><tr><th>الصنف</th><th>الكود</th><th>المباع</th><th>السعر</th><th>كمية الإرجاع</th></tr></thead><tbody>' + lines + '</tbody></table>'
            + '<div class="acts"><button type="button" class="mz-ret-post"' + (state.busy ? ' disabled' : '') + '>' + (state.busy ? 'جارٍ التسجيل…' : 'تسجيل المرتجع') + '</button>'
            + '<span class="hint">الكمية القصوى لكل سطر هي الكمية المباعة. الباقي بيتحسب في الداتابيز.</span></div>'
          : '')
        + (state.err ? '<div class="err">' + esc(state.err) + '</div>' : '')
        + '</div>';
    }
    var banner = state.result
      ? '<div class="mz-ret-ok" dir="rtl">تم تسجيل المرتجع <b>' + esc(state.result.ref) + '</b> — قيمة الاسترداد ' + money(state.result.refund) + ' — عكس تكلفة ' + money(state.result.cogs) + ' على ' + num(state.result.lines) + ' سطر.</div>'
      : '';

    var body = rows.map(function (r) {
      return '<tr><td dir="ltr" style="text-align:right;font-weight:600">' + esc(r.sale_number) + '</td>'
        + '<td class="no">' + esc(r.customer_name || '—') + '</td>'
        + '<td>' + dateAr(r.sale_date) + '</td>'
        + '<td>' + money(r.total) + '</td>'
        + '<td>' + esc(r.payment_method || '—') + '</td>'
        + '<td>' + esc(r.status || '—') + '</td></tr>';
    }).join('');
    var emptyRow = '<tr><td colspan="6" style="text-align:center;color:#98a2b3;padding:26px;font-size:13px">'
      + (all.length ? 'لا يوجد مرتجع مطابق للبحث.' : 'لسه مفيش مرتجعات بيع مسجّلة. أول مرتجع يتسجل هيظهر هنا بقيمته.') + '</td></tr>';

    var box = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M9 14 4 9l5-5"/><path d="M4 9h9a6 6 0 0 1 0 12H8"/></svg>';
    app.innerHTML = '<style>'
      + 'body.mz .mz-ret-panel{background:#fff;border:1px solid #e4e7ec;border-radius:14px;padding:14px 16px;margin:0 0 14px;max-width:900px}'
      + 'body.mz .mz-ret-panel .h{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}'
      + 'body.mz .mz-ret-panel .row{display:flex;gap:8px;margin-bottom:10px}'
      + 'body.mz .mz-ret-panel .row input,body.mz .mz-ret-panel .row select{flex:1;padding:9px 12px;border:1px solid #e4e7ec;border-radius:10px;font-family:inherit;background:#fff}'
      + 'body.mz .mz-ret-panel .mz-ret-find,body.mz .mz-ret-panel .mz-ret-post{background:#7c3aed;color:#fff;border:0;border-radius:10px;padding:9px 16px;font-family:inherit;cursor:pointer}'
      + 'body.mz .mz-ret-panel .mz-ret-x{background:none;border:0;font-size:20px;color:#98a2b3;cursor:pointer}'
      + 'body.mz .mz-ret-panel .meta{font-size:12.5px;color:#475467;margin-bottom:8px}'
      + 'body.mz .mz-ret-tbl{width:100%;border-collapse:collapse;font-size:12.5px}'
      + 'body.mz .mz-ret-tbl th,body.mz .mz-ret-tbl td{padding:8px 10px;border-bottom:1px solid #f2f4f7;text-align:right}'
      + 'body.mz .mz-ret-panel .acts{display:flex;gap:12px;align-items:center;margin-top:12px}'
      + 'body.mz .mz-ret-panel .hint{font-size:11.5px;color:#667085}'
      + 'body.mz .mz-ret-panel .err{color:#b91c1c;font-size:12px;margin-top:10px}'
      + 'body.mz .mz-ret-ok{background:#ecfdf3;border:1px solid #a6f4c5;color:#05603a;border-radius:12px;padding:11px 14px;font-size:12.5px;margin:0 0 14px;max-width:900px}'
      + 'body.mz .mz-ret-new{background:#7c3aed;color:#fff;border:0;border-radius:10px;padding:9px 16px;font-family:inherit;cursor:pointer;margin-inline-start:10px}'
      + '</style>'
      + '<div class="e15-page mz-page mz-inv" data-mzpage="salesreturns">'
      + '<div class="mz-inv-head"><div class="rh"><h1>مرتجع بيع</h1><span class="cnt">' + all.length + '</span><span class="ic">' + box + '</span></div>'
      + '<div class="lh"><button type="button" class="mz-ret-new">+ مرتجع جديد</button></div></div>'
      + banner + panel
      + '<div class="mz-inv-kpis">'
      + '<div class="mz-kcard"><div class="v">' + num(all.length) + '</div><div class="l">مرتجعات مسجّلة</div></div>'
      + '<div class="mz-kcard"><div class="v">' + money(tot) + '</div><div class="l">إجمالي قيمة المرتجعات</div></div>'
      + '</div>'
      + '<div class="mz-inv-tools"><div class="mz-isearch"><input type="text" placeholder="بحث برقم المرتجع أو العميل…" value="' + esc(state.q) + '"></div></div>'
      + '<div class="mz-inv-wrap"><table class="mz-inv-tbl mz-ret-list" style="min-width:0;width:100%"><thead><tr>'
      + '<th>رقم المرتجع</th><th>العميل</th><th>التاريخ</th><th>القيمة</th><th>طريقة الدفع</th><th>الحالة</th>'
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
      state.busy = true; render();
      findSale(q).then(function (s) {
        state.busy = false;
        if (!s) { state.found = null; state.err = 'مفيش فاتورة مطابقة للرقم ده.'; }
        else { state.found = s; state.err = null; }
        render();
      }).catch(function (e) { state.busy = false; state.err = 'تعذّر البحث: ' + ((e && e.message) || e); render(); });
    });
    var ts = app.querySelector('.mz-ret-tre');
    if (ts) ts.addEventListener('change', function () { state.treasuryId = ts.value; });
    var pb = app.querySelector('.mz-ret-post');
    if (pb) pb.addEventListener('click', postReturn);
    var si = app.querySelector('.mz-isearch input');
    if (si) si.addEventListener('input', function () { state.q = si.value; var pos = si.selectionStart; render(); var n2 = app.querySelector('.mz-isearch input'); if (n2) { n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (e) {} } });
  }

  E.mzSalesReturns = render;
  if (window.MZREG) window.MZREG('salesreturns', render);
})();

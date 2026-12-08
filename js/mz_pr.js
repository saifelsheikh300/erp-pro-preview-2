/* mz_pr.js — purchase receipts (إذونات الاستلام). ERPNext three-step cycle:
   order (request only) -> receipt (moves stock) -> supplier invoice (records the liability).
   Read-only: nothing here writes received_qty/invoiced_qty. */
(function () {
  var E = window.ERP15 || window.E;
  if (!E) return;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function num(v) { return (Number(v) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  function dateAr(d) {
    if (!d) return '—';
    var dt = new Date(d); if (isNaN(dt)) return esc(d);
    try { return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(dt); }
    catch (e) { return esc(d); }
  }
  var state = { q: '' };
  var LIVE = null;

  async function load() {
    var c = (typeof supabaseClient !== 'undefined') ? supabaseClient : null;
    if (!c) throw new Error('لا توجد طبقة اتصال بقاعدة البيانات.');
    var s = await c.auth.getSession();
    if (!s || !s.data || !s.data.session) return { noAuth: true };
    var r = await c.from('purchase_receipts')
      .select('id,receipt_number,receipt_date,purchase_order_id,supplier_id,doc_status,stock_moved,total_qty,total_base,deleted_at')
      .order('receipt_date', { ascending: false });
    if (r.error) throw r.error;
    var sp = await c.from('suppliers').select('id,name');
    var po = await c.from('purchase_orders').select('id,order_number');
    var nm = {}, on = {};
    (sp.data || []).forEach(function (x) { nm[x.id] = x.name || ''; });
    (po.data || []).forEach(function (x) { on[x.id] = x.order_number || ''; });
    return { rows: (r.data || []).filter(function (x) { return !x.deleted_at; }).map(function (x) {
      return { id: x.id, number: x.receipt_number || '—', date: x.receipt_date || null,
        supplier: nm[x.supplier_id] || '—', order: on[x.purchase_order_id] || '—',
        status: String(x.doc_status || '').toLowerCase(), moved: !!x.stock_moved,
        qty: Number(x.total_qty) || 0, value: Number(x.total_base) || 0 };
    }) };
  }

  function statusChip(s) {
    var map = { posted: ['مرحّل', '#15803d'], draft: ['مسودة', '#b45309'], cancelled: ['ملغي', '#b91c1c'] };
    var m = map[s] || [s || '—', '#667085'];
    return '<span class="mz-chip" style="color:' + m[1] + ';border-color:' + m[1] + '">' + esc(m[0]) + '</span>';
  }

  function render() {
    var app = document.getElementById('app'); if (!app) return;
    if (!LIVE) {
      app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="receipts" style="padding:44px;text-align:center;color:#667085;font-size:13px">جارٍ تحميل إذونات الاستلام من قاعدة البيانات…</div>';
      load().then(function (res) {
        if (res && res.noAuth) { if (window.MZGateLost) window.MZGateLost(); app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="receipts" style="padding:44px;text-align:center;font-size:13px;color:#b45309">سجّل الدخول لعرض إذونات الاستلام.</div>'; return; }
        LIVE = res.rows; render();
      }).catch(function (e) {
        app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="receipts" style="padding:44px;text-align:center;font-size:13px;color:#b91c1c">تعذّر تحميل إذونات الاستلام: ' + esc(e && e.message || e) + '</div>';
      });
      return;
    }
    var all = LIVE;
    var rows = all.filter(function (r) {
      if (!state.q) return true;
      var q = state.q.toLowerCase();
      return (r.number + ' ' + r.supplier + ' ' + r.order).toLowerCase().indexOf(q) >= 0;
    });
    var posted = all.filter(function (r) { return r.status === 'posted'; });
    var moved = all.filter(function (r) { return r.moved; });
    var qtyTot = all.reduce(function (s, r) { return s + r.qty; }, 0);
    var valTot = all.reduce(function (s, r) { return s + r.value; }, 0);

    var box = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 7h13v10H3z"/><path d="M16 10h4l1 3v4h-5z"/><circle cx="7" cy="19" r="1.4"/><circle cx="18" cy="19" r="1.4"/></svg>';
    var mag = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>';
    function kpi(label, val, tint) {
      return '<div class="mz-kcard"><div class="v">' + val + '</div><div class="l">' + label + '</div><span class="kic" style="background:' + tint + '">' + box + '</span></div>';
    }
    var head = '<div class="mz-inv-head"><div class="rh"><h1>إذونات الاستلام</h1><span class="cnt">' + all.length + '</span><span class="ic">' + box + '</span></div><div class="lh"></div></div>';
    var kpis = '<div class="mz-inv-kpis">'
      + kpi('إذونات الاستلام', num(all.length), 'rgba(124,58,237,.12)')
      + kpi('مرحّلة', num(posted.length), 'rgba(22,163,74,.12)')
      + kpi('حرّكت المخزون', num(moved.length), 'rgba(37,99,235,.12)')
      + kpi('إجمالي القيمة', num(valTot) + ' ج.م.', 'rgba(234,138,0,.12)')
      + '</div>';
    var note = '<div class="mz-pr-note" dir="rtl">إذن الاستلام هو الخطوة اللي بتحرّك المخزون فعلاً. أمر الشراء طلب بس، والفاتورة بعد كده بتسجل الالتزام. '
      + 'الكميات اللي بتتحدث هنا (المستلم والمفوتر) بتتكتب من الدوال في الداتابيز — الشاشة بتقراها بس.</div>';
    var tools = '<div class="mz-inv-tools"><div class="mz-isearch">' + mag + '<input type="text" placeholder="بحث برقم الإذن أو المورد…" value="' + esc(state.q) + '"></div></div>';
    var body = rows.map(function (r) {
      return '<tr>'
        + '<td dir="ltr" style="text-align:right;font-weight:600">' + esc(r.number) + '</td>'
        + '<td class="no" style="font-weight:600">' + esc(r.supplier) + '</td>'
        + '<td dir="ltr" style="text-align:right;color:#667085">' + esc(r.order) + '</td>'
        + '<td>' + dateAr(r.date) + '</td>'
        + '<td>' + statusChip(r.status) + '</td>'
        + '<td>' + (r.moved ? 'نعم' : 'لا') + '</td>'
        + '<td>' + num(r.qty) + '</td>'
        + '<td>' + num(r.value) + ' ج.م.</td></tr>';
    }).join('');
    var emptyRow = '<tr><td colspan="8" style="text-align:center;color:#98a2b3;padding:26px;font-size:13px">'
      + (all.length ? 'لا يوجد إذن مطابق للبحث.' : 'لسه مفيش إذونات استلام مسجّلة. أول إذن يتسجل هيظهر هنا بكميته وقيمته.') + '</td></tr>';
    var table = '<div class="mz-inv-wrap"><table class="mz-inv-tbl mz-pr-tbl" style="min-width:0;width:100%"><thead><tr>'
      + '<th>رقم الإذن</th><th>المورد</th><th>أمر الشراء</th><th>التاريخ</th><th>الحالة</th><th>حرّك المخزون</th><th>الكمية</th><th>القيمة</th>'
      + '</tr></thead><tbody>' + (body || emptyRow) + '</tbody></table></div>';
    var fix = '<style>'
      + 'body.mz .mz-inv .mz-pr-tbl{ width:100% !important; min-width:0 !important; table-layout:auto !important }'
      + 'body.mz .mz-inv .mz-pr-tbl th:nth-child(n), body.mz .mz-inv .mz-pr-tbl td:nth-child(n){ width:auto !important; white-space:nowrap }'
      + 'body.mz .mz-pr-note{ background:#f8fafc; border:1px solid #e4e7ec; border-radius:12px; padding:12px 16px; font-size:12.5px; line-height:1.9; color:#344054; margin:0 0 14px; max-width:820px }'
      + '</style>';
    app.innerHTML = fix + '<div class="e15-page mz-page mz-inv" data-mzpage="receipts">' + head + kpis + note + tools + table + '</div>';
    var inp = app.querySelector('.mz-isearch input');
    if (inp) inp.addEventListener('input', function () {
      state.q = inp.value; var pos = inp.selectionStart; render();
      var n2 = app.querySelector('.mz-isearch input'); if (n2) { n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (e) {} }
    });
  }

  E.mzPurchaseReceipts = render;
  if (window.MZREG) window.MZREG('receipts', render);
})();

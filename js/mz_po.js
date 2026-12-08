/* mz_po.js — purchase orders (أوامر الشراء), new Manzuma shell, live from the database. */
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
    var o = await c.from('purchase_orders').select('id,order_number,supplier_id,total,order_date,payment_status,deleted_at').order('order_date', { ascending: false });
    if (o.error) throw o.error;
    var sp = await c.from('suppliers').select('id,name');
    if (sp.error) throw sp.error;
    var nm = {};
    (sp.data || []).forEach(function (x) { nm[x.id] = x.name || ''; });
    return { rows: (o.data || []).map(function (x) {
      return { id: x.id, number: x.order_number || '—', supplier: nm[x.supplier_id] || '—',
        total: Number(x.total) || 0, date: x.order_date || null,
        pay: x.payment_status || '', deleted: !!x.deleted_at };
    }) };
  }

  function paidLike(p) { return /مدفوع|مسدد|paid/i.test(String(p || '')); }

  function render() {
    var app = document.getElementById('app'); if (!app) return;
    if (!LIVE) {
      app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="purchaseorders" style="padding:44px;text-align:center;color:#667085;font-size:13px">جارٍ تحميل أوامر الشراء من قاعدة البيانات…</div>';
      load().then(function (res) {
        if (res && res.noAuth) { if (window.MZGateLost) window.MZGateLost(); app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="purchaseorders" style="padding:44px;text-align:center;font-size:13px;color:#b45309">سجّل الدخول لعرض أوامر الشراء من قاعدة البيانات.</div>'; return; }
        LIVE = res.rows; render();
      }).catch(function (e) {
        app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="purchaseorders" style="padding:44px;text-align:center;font-size:13px;color:#b91c1c">تعذّر تحميل أوامر الشراء: ' + esc(e && e.message || e) + '</div>';
      });
      return;
    }
    var all = LIVE.filter(function (r) { return !r.deleted; });
    var rows = all.filter(function (r) {
      if (!state.q) return true;
      var q = state.q.toLowerCase();
      return (r.number + ' ' + r.supplier).toLowerCase().indexOf(q) >= 0;
    });
    var tot = all.reduce(function (s, r) { return s + r.total; }, 0);
    var unpaid = all.filter(function (r) { return !paidLike(r.pay); });
    var unpaidTot = unpaid.reduce(function (s, r) { return s + r.total; }, 0);
    var now = new Date(); var mo = all.filter(function (r) { var d = r.date ? new Date(r.date) : null; return d && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); });
    var moTot = mo.reduce(function (s, r) { return s + r.total; }, 0);

    var box = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 6h3l2.2 10.4h9.3L21 8H7"/><circle cx="10" cy="19.5" r="1.3"/><circle cx="18" cy="19.5" r="1.3"/></svg>';
    var mag = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>';
    function kpi(label, val, tint) {
      return '<div class="mz-kcard"><div class="v">' + val + '</div><div class="l">' + label + '</div><span class="kic" style="background:' + tint + '">' + box + '</span></div>';
    }
    var head = '<div class="mz-inv-head"><div class="rh"><h1>أوامر الشراء</h1><span class="cnt">' + all.length + '</span><span class="ic">' + box + '</span></div><div class="lh"></div></div>';
    var kpis = '<div class="mz-inv-kpis">'
      + kpi('أوامر الشراء', num(all.length), 'rgba(124,58,237,.12)')
      + kpi('إجمالي القيمة', num(tot) + ' ج.م.', 'rgba(22,163,74,.12)')
      + kpi('غير مسددة', num(unpaid.length) + ' / ' + num(unpaidTot) + ' ج.م.', 'rgba(220,38,38,.12)')
      + kpi('هذا الشهر', num(mo.length) + ' / ' + num(moTot) + ' ج.م.', 'rgba(234,138,0,.12)')
      + '</div>';
    var tools = '<div class="mz-inv-tools"><div class="mz-isearch">' + mag + '<input type="text" placeholder="بحث برقم الأمر أو المورد…" value="' + esc(state.q) + '"></div></div>';
    var body = rows.map(function (r) {
      return '<tr data-poid="' + esc(r.id) + '">'
        + '<td dir="ltr" style="text-align:right;font-weight:600">' + esc(r.number) + '</td>'
        + '<td class="no" style="font-weight:600">' + esc(r.supplier) + '</td>'
        + '<td>' + dateAr(r.date) + '</td>'
        + '<td>' + (r.pay ? esc(r.pay) : '—') + '</td>'
        + '<td>' + num(r.total) + ' ج.م.</td></tr>';
    }).join('');
    var emptyRow = '<tr><td colspan="5" style="text-align:center;color:#98a2b3;padding:26px;font-size:13px">'
      + (all.length ? 'لا يوجد أمر شراء مطابق للبحث.' : 'لا توجد أوامر شراء مسجّلة في قاعدة البيانات بعد.') + '</td></tr>';
    var table = '<div class="mz-inv-wrap"><table class="mz-inv-tbl mz-po-tbl" style="min-width:0;width:100%"><thead><tr>'
      + '<th>رقم الأمر</th><th>المورد</th><th>التاريخ</th><th>حالة الدفع</th><th>الإجمالي</th>'
      + '</tr></thead><tbody>' + (body || emptyRow) + '</tbody></table></div>';
    var fix = '<style>'
      + 'body.mz .mz-inv .mz-po-tbl{ width:100% !important; min-width:0 !important; table-layout:auto !important }'
      + 'body.mz .mz-inv .mz-po-tbl th:nth-child(n), body.mz .mz-inv .mz-po-tbl td:nth-child(n){ width:auto !important; white-space:nowrap }'
      + 'body.mz .mz-inv .mz-po-tbl th:nth-child(2){ width:34% !important }'
      + '</style>';
    app.innerHTML = fix + '<div class="e15-page mz-page mz-inv" data-mzpage="purchaseorders">' + head + kpis + tools + table + '</div>';
    var inp = app.querySelector('.mz-isearch input');
    if (inp) inp.addEventListener('input', function () {
      state.q = inp.value; var pos = inp.selectionStart; render();
      var n2 = app.querySelector('.mz-isearch input'); if (n2) { n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (e) {} }
    });
  }

  E.mzPurchaseOrders = render;
  if (window.MZREG) window.MZREG('purchaseorders', render);
})();

/* mz_sup.js — suppliers (الموردون), new Manzuma shell, live from the database. */
(function () {
  var E = window.ERP15 || window.E;
  if (!E) return;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function num(v) { return (Number(v) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  var state = { q: '' };
  var LIVE = null;

  async function load() {
    var c = (typeof supabaseClient !== 'undefined') ? supabaseClient : null;
    if (!c) throw new Error('لا توجد طبقة اتصال بقاعدة البيانات.');
    var s = await c.auth.getSession();
    if (!s || !s.data || !s.data.session) return { noAuth: true };
    var sp = await c.from('suppliers').select('id,name,contact,notes,deleted_at');
    if (sp.error) throw sp.error;
    var po = await c.from('purchase_orders').select('id,supplier_id,total,payment_status,deleted_at');
    if (po.error) throw po.error;
    var agg = {};
    (po.data || []).forEach(function (x) {
      if (x.deleted_at || !x.supplier_id) return;
      var a = agg[x.supplier_id] || (agg[x.supplier_id] = { orders: 0, total: 0, unpaid: 0 });
      a.orders += 1; a.total += Number(x.total) || 0;
      if (!/مدفوع|مسدد|paid/i.test(String(x.payment_status || ''))) a.unpaid += Number(x.total) || 0;
    });
    return { rows: (sp.data || []).map(function (x) {
      var a = agg[x.id] || { orders: 0, total: 0, unpaid: 0 };
      return { id: x.id, name: x.name || '—', contact: x.contact || '', notes: x.notes || '',
        orders: a.orders, total: a.total, unpaid: a.unpaid, deleted: !!x.deleted_at };
    }) };
  }

  function render() {
    var app = document.getElementById('app'); if (!app) return;
    if (!LIVE) {
      app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="suppliers" style="padding:44px;text-align:center;color:#667085;font-size:13px">جارٍ تحميل الموردين من قاعدة البيانات…</div>';
      load().then(function (res) {
        if (res && res.noAuth) { if (window.MZGateLost) window.MZGateLost(); app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="suppliers" style="padding:44px;text-align:center;font-size:13px;color:#b45309">سجّل الدخول لعرض مورديك من قاعدة البيانات.</div>'; return; }
        LIVE = res.rows; render();
      }).catch(function (e) {
        app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="suppliers" style="padding:44px;text-align:center;font-size:13px;color:#b91c1c">تعذّر تحميل الموردين: ' + esc(e && e.message || e) + '</div>';
      });
      return;
    }
    var all = LIVE.filter(function (r) { return !r.deleted; });
    var rows = all.filter(function (r) {
      if (!state.q) return true;
      var q = state.q.toLowerCase();
      return (r.name + ' ' + r.contact + ' ' + r.notes).toLowerCase().indexOf(q) >= 0;
    }).sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'ar'); });
    var tot = all.reduce(function (s, r) { return s + r.total; }, 0);
    var unpaid = all.reduce(function (s, r) { return s + r.unpaid; }, 0);
    var withOrders = all.filter(function (r) { return r.orders > 0; }).length;

    var truck = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 7h10v9H3z"/><path d="M13 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/></svg>';
    var mag = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>';
    function kpi(label, val, tint) {
      return '<div class="mz-kcard"><div class="v">' + val + '</div><div class="l">' + label + '</div><span class="kic" style="background:' + tint + '">' + truck + '</span></div>';
    }
    var head = '<div class="mz-inv-head"><div class="rh"><h1>الموردون</h1><span class="cnt">' + all.length + '</span><span class="ic">' + truck + '</span></div><div class="lh"></div></div>';
    var kpis = '<div class="mz-inv-kpis">'
      + kpi('إجمالي الموردين', num(all.length), 'rgba(124,58,237,.12)')
      + kpi('لديهم أوامر شراء', num(withOrders), 'rgba(22,163,74,.12)')
      + kpi('إجمالي المشتريات', num(tot) + ' ج.م.', 'rgba(234,138,0,.12)')
      + kpi('غير مسدد', num(unpaid) + ' ج.م.', 'rgba(220,38,38,.12)')
      + '</div>';
    var tools = '<div class="mz-inv-tools"><div class="mz-isearch">' + mag + '<input type="text" placeholder="بحث بالاسم أو جهة الاتصال…" value="' + esc(state.q) + '"></div></div>';
    var body = rows.map(function (r) {
      return '<tr data-sid="' + esc(r.id) + '">'
        + '<td class="no" style="font-weight:600">' + esc(r.name) + '</td>'
        + '<td dir="ltr" style="text-align:right">' + (r.contact ? esc(r.contact) : '—') + '</td>'
        + '<td>' + num(r.orders) + '</td>'
        + '<td>' + num(r.total) + ' ج.م.</td>'
        + '<td' + (r.unpaid > 0 ? ' style="color:#b45309;font-weight:600"' : '') + '>' + num(r.unpaid) + ' ج.م.</td>'
        + '<td><span class="mz-chip" style="color:#15803d;border-color:#15803d">نشط</span></td></tr>';
    }).join('');
    var emptyRow = '<tr><td colspan="6" style="text-align:center;color:#98a2b3;padding:26px;font-size:13px">'
      + (all.length ? 'لا يوجد مورد مطابق للبحث.' : 'لا يوجد موردون مسجّلون في قاعدة البيانات بعد.') + '</td></tr>';
    var table = '<div class="mz-inv-wrap"><table class="mz-inv-tbl mz-sup-tbl" style="min-width:0;width:100%"><thead><tr>'
      + '<th>المورد</th><th>جهة الاتصال</th><th>أوامر الشراء</th><th>إجمالي المشتريات</th><th>غير مسدد</th><th>الحالة</th>'
      + '</tr></thead><tbody>' + (body || emptyRow) + '</tbody></table></div>';
    var fix = '<style>'
      + 'body.mz .mz-inv .mz-sup-tbl{ width:100% !important; min-width:0 !important; table-layout:auto !important }'
      + 'body.mz .mz-inv .mz-sup-tbl th:nth-child(n), body.mz .mz-inv .mz-sup-tbl td:nth-child(n){ width:auto !important; white-space:nowrap }'
      + 'body.mz .mz-inv .mz-sup-tbl th:nth-child(1){ width:32% !important }'
      + '</style>';
    app.innerHTML = fix + '<div class="e15-page mz-page mz-inv" data-mzpage="suppliers">' + head + kpis + tools + table + '</div>';
    var inp = app.querySelector('.mz-isearch input');
    if (inp) inp.addEventListener('input', function () {
      state.q = inp.value; var pos = inp.selectionStart; render();
      var n2 = app.querySelector('.mz-isearch input'); if (n2) { n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (e) {} }
    });
  }

  E.mzSuppliers = render;
  if (window.MZREG) window.MZREG('suppliers', render);
})();

/* mz_it.js — items (الأصناف) list, new Manzuma shell, live from the database. */
(function () {
  var E = window.ERP15 || window.E;
  if (!E) return;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function num(v) { return (Number(v) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  var state = { q: '', lowOnly: false };
  var LIVE = null;

  async function load() {
    var c = (typeof supabaseClient !== 'undefined') ? supabaseClient : null;
    if (!c) throw new Error('لا توجد طبقة اتصال بقاعدة البيانات.');
    var s = await c.auth.getSession();
    if (!s || !s.data || !s.data.session) return { noAuth: true };
    var p = await c.from('products').select('*');
    if (p.error) throw p.error;
    var v = await c.from('product_variants').select('product_id,quantity,cost,reorder_point,low_stock_threshold,deleted_at');
    if (v.error) throw v.error;
    var by = {};
    (v.data || []).forEach(function (x) {
      if (x.deleted_at) return;
      var b = by[x.product_id] || (by[x.product_id] = { qty: 0, cost: null, reorder: 0, variants: 0 });
      b.qty += Number(x.quantity) || 0;
      b.variants += 1;
      var cst = Number(x.cost);
      if (!isNaN(cst) && cst > 0 && (b.cost === null || cst < b.cost)) b.cost = cst;
      var rp = Number(x.reorder_point) || Number(x.low_stock_threshold) || 0;
      if (rp > b.reorder) b.reorder = rp;
    });
    return { rows: (p.data || []).map(function (x) {
      var b = by[x.id] || { qty: 0, cost: null, reorder: 0, variants: 0 };
      return { id: x.id, code: x.code || '', name: x.name || '—', price: Number(x.base_price) || 0,
        cost: b.cost === null ? 0 : b.cost, qty: b.qty, reorder: b.reorder, variants: b.variants, deleted: !!x.deleted_at };
    }) };
  }

  function render() {
    var app = document.getElementById('app'); if (!app) return;
    if (!LIVE) {
      app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="inventory" style="padding:44px;text-align:center;color:#667085;font-size:13px">جارٍ تحميل الأصناف من قاعدة البيانات…</div>';
      load().then(function (res) {
        if (res && res.noAuth) { if (window.MZGateLost) window.MZGateLost(); app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="inventory" style="padding:44px;text-align:center;font-size:13px;color:#b45309">سجّل الدخول لعرض أصنافك من قاعدة البيانات.</div>'; return; }
        LIVE = res.rows; render();
      }).catch(function (e) {
        app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="inventory" style="padding:44px;text-align:center;font-size:13px;color:#b91c1c">تعذّر تحميل الأصناف: ' + esc(e && e.message || e) + '</div>';
      });
      return;
    }
    var all = LIVE.filter(function (r) { return !r.deleted; });
    function low(r) { return r.reorder > 0 && r.qty <= r.reorder; }
    var rows = all.filter(function (r) {
      if (state.lowOnly && !low(r)) return false;
      if (state.q) { var q = state.q.toLowerCase(); return (r.name + ' ' + r.code).toLowerCase().indexOf(q) >= 0; }
      return true;
    }).sort(function (a, b) { return String(a.code).localeCompare(String(b.code)); });

    var lowN = all.filter(low).length;
    var zeroN = all.filter(function (r) { return r.qty <= 0; }).length;
    var stockVal = all.reduce(function (s, r) { return s + r.qty * r.cost; }, 0);
    var box = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/></svg>';
    var mag = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>';
    function kpi(label, val, tint) {
      return '<div class="mz-kcard"><div class="v">' + val + '</div><div class="l">' + label + '</div><span class="kic" style="background:' + tint + '">' + box + '</span></div>';
    }
    var head = '<div class="mz-inv-head"><div class="rh"><h1>الأصناف</h1><span class="cnt">' + all.length + '</span><span class="ic">' + box + '</span></div><div class="lh"></div></div>';
    var kpis = '<div class="mz-inv-kpis">'
      + kpi('إجمالي الأصناف', num(all.length), 'rgba(124,58,237,.12)')
      + kpi('تحت حد الطلب', num(lowN), 'rgba(234,138,0,.12)')
      + kpi('بلا مخزون', num(zeroN), 'rgba(220,38,38,.12)')
      + kpi('قيمة المخزون بالتكلفة', num(stockVal) + ' ج.م.', 'rgba(22,163,74,.12)')
      + '</div>';
    var tools = '<div class="mz-inv-tools">'
      + '<div class="mz-isearch">' + mag + '<input type="text" placeholder="بحث بالاسم أو الكود…" value="' + esc(state.q) + '"></div>'
      + '<button class="mz-tbtn' + (state.lowOnly ? ' on' : '') + '" data-low="1">تحت حد الطلب فقط</button></div>';
    var body = rows.map(function (r) {
      return '<tr data-iid="' + esc(r.id) + '">'
        + '<td class="no" style="font-weight:600">' + esc(r.name) + '</td>'
        + '<td dir="ltr" style="text-align:right">' + esc(r.code) + '</td>'
        + '<td>' + num(r.price) + ' ج.م.</td><td>' + num(r.cost) + ' ج.م.</td>'
        + '<td' + (r.qty <= 0 ? ' style="color:#dc2626;font-weight:600"' : (low(r) ? ' style="color:#b45309;font-weight:600"' : '')) + '>' + num(r.qty) + '</td>'
        + '<td>' + num(r.reorder) + '</td><td>' + num(r.variants) + '</td>'
        + '<td><span class="mz-chip" style="color:' + (low(r) ? '#b45309' : '#15803d') + ';border-color:' + (low(r) ? '#b45309' : '#15803d') + '">' + (low(r) ? 'يحتاج إعادة شراء' : 'متاح') + '</span></td></tr>';
    }).join('');
    var emptyRow = '<tr><td colspan="8" style="text-align:center;color:#98a2b3;padding:26px;font-size:13px">لا يوجد صنف مطابق.</td></tr>';
    var table = '<div class="mz-inv-wrap"><table class="mz-inv-tbl mz-it-tbl"><thead><tr>'
      + '<th>الصنف</th><th>الكود</th><th>سعر البيع</th><th>التكلفة</th><th>المخزون</th><th>حد الطلب</th><th>المتغيرات</th><th>الحالة</th>'
      + '</tr></thead><tbody>' + (body || emptyRow) + '</tbody></table></div>';
    app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="inventory">' + head + kpis + tools + table + '</div>';
    var inp = app.querySelector('.mz-isearch input');
    if (inp) inp.addEventListener('input', function () {
      state.q = inp.value; var pos = inp.selectionStart; render();
      var n2 = app.querySelector('.mz-isearch input'); if (n2) { n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (e) {} }
    });
    var lb = app.querySelector('[data-low]');
    if (lb) lb.addEventListener('click', function () { state.lowOnly = !state.lowOnly; render(); });
  }

  E.mzItems = render;
  if (window.MZREG) window.MZREG('inventory', render);
})();

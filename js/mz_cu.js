/* mz_cu.js — customers list, new Manzuma shell, live from the database. */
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

  var state = { q: '', sort: 'purchases', pop: '' };
  var LIVE = null;

  async function load() {
    var c = (typeof supabaseClient !== 'undefined') ? supabaseClient : null;
    if (!c) throw new Error('لا توجد طبقة اتصال بقاعدة البيانات.');
    var s = await c.auth.getSession();
    if (!s || !s.data || !s.data.session) return { noAuth: true };
    var cu = await c.from('customers').select('*');
    if (cu.error) throw cu.error;
    var iv = await c.from('invoices').select('customer_id,customer_name,total,remaining,doc_status,invoice_date,deleted_at');
    if (iv.error) throw iv.error;
    var by = {}, byName = {};
    var DEAD = { draft: 1, void: 1, cancelled: 1, canceled: 1, deleted: 1 };
    (iv.data || []).forEach(function (x) {
      if (x.deleted_at) return;
      var bucket = x.customer_id ? by : byName;
      var k = x.customer_id ? ('id:' + x.customer_id) : String(x.customer_name || '').trim();
      if (!k) return;
      var posted = !DEAD[String(x.doc_status || '').toLowerCase()];
      var b = bucket[k] || (bucket[k] = { n: 0, purchases: 0, outstanding: 0, last: null });
      b.n += 1;
      if (posted) {
        b.purchases += Number(x.total) || 0;
        b.outstanding += Number(x.remaining) || 0;
      }
      if (x.invoice_date && (!b.last || new Date(x.invoice_date) > new Date(b.last))) b.last = x.invoice_date;
    });
    var NOB = { n: 0, purchases: 0, outstanding: 0, last: null };
    function bucketFor(x) {
      if (x.id && by['id:' + x.id]) return by['id:' + x.id];
      var nm = String(x.name || '').trim();
      if (nm && byName[nm]) return byName[nm];
      return NOB;
    }
    return { rows: (cu.data || []).map(function (x) {
      var b = bucketFor(x);
      return {
        id: x.id, name: x.name || '—', phone: x.phone || '', city: x.address || '',
        invoices: b.n, purchases: b.purchases, outstanding: b.outstanding,
        credit: Number(x.credit_limit) || 0, notes: x.notes || '',
        deleted: !!x.deleted_at, first: x.first_order_at, last: b.last
      };
    }) };
  }

  function render() {
    var app = document.getElementById('app'); if (!app) return;
    if (!LIVE) {
      app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="customers" style="padding:44px;text-align:center;color:#667085;font-size:13px">جارٍ تحميل العملاء من قاعدة البيانات…</div>';
      load().then(function (res) {
        if (res && res.noAuth) { if (window.MZGateLost) window.MZGateLost(); app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="customers" style="padding:44px;text-align:center;font-size:13px;color:#b45309">سجّل الدخول لعرض عملائك من قاعدة البيانات.</div>'; return; }
        LIVE = res.rows; render();
      }).catch(function (e) {
        app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="customers" style="padding:44px;text-align:center;font-size:13px;color:#b91c1c">تعذّر تحميل العملاء: ' + esc(e && e.message || e) + '</div>';
      });
      return;
    }

    var all = LIVE.slice();
    var rows = all.filter(function (r) {
      if (state.q) {
        var q = state.q.toLowerCase();
        return (r.name + ' ' + r.phone + ' ' + r.city).toLowerCase().indexOf(q) >= 0;
      }
      return true;
    });
    if (state.sort === 'name') rows.sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'ar'); });
    else if (state.sort === 'outstanding') rows.sort(function (a, b) { return b.outstanding - a.outstanding; });
    else rows.sort(function (a, b) { return b.purchases - a.purchases; });

    var active = all.filter(function (r) { return !r.deleted; });
    var withDebt = active.filter(function (r) { return r.outstanding > 0; });
    var totPurch = active.reduce(function (s, r) { return s + r.purchases; }, 0);
    var totDebt = active.reduce(function (s, r) { return s + r.outstanding; }, 0);

    var ic = {
      users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="9" cy="9" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M16 6.5a3 3 0 0 1 0 5.6"/><path d="M17.5 19a5.5 5.5 0 0 0-3-4.9"/></svg>',
      plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',
      mag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>',
      sort: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M7 4v16M7 20l-3-3M7 20l3-3"/><path d="M14 7h6M14 12h4M14 17h2"/></svg>',
      cols: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 7h16M4 12h16M4 17h10"/></svg>'
    };

    function kpi(label, val, sub, tint) {
      return '<div class="mz-kcard"><div class="v">' + val + '</div><div class="l">' + label + '</div>'
        + '<span class="kic" style="background:' + tint + '">' + ic.users + '</span></div>';
    }

    var head = '<div class="mz-inv-head"><div class="rh"><h1>العملاء</h1><span class="cnt">' + all.length + '</span>'
      + '<span class="ic">' + ic.users + '</span></div>'
      + '<div class="lh"><button class="mz-btn" data-pop="cols">' + ic.cols + 'الأعمدة</button></div></div>';

    var kpis = '<div class="mz-inv-kpis">'
      + kpi('إجمالي العملاء', num(active.length), active.length ? 'سجلات أساسية' : 'لا يوجد عملاء بعد', 'rgba(124,58,237,.12)')
      + kpi('عليهم مديونية', num(withDebt.length), withDebt.length ? 'تحتاج متابعة' : 'لا توجد مديونيات', 'rgba(220,38,38,.12)')
      + kpi('إجمالي المشتريات', num(totPurch) + ' ج.م.', totPurch ? 'من الفواتير المسجلة' : 'لا توجد مشتريات بعد', 'rgba(22,163,74,.12)')
      + kpi('إجمالي المديونية', num(totDebt) + ' ج.م.', totDebt ? 'متبقي على العملاء' : 'لا يوجد متبقي', 'rgba(234,138,0,.12)')
      + '</div>';

    var sortLab = state.sort === 'name' ? 'الاسم' : (state.sort === 'outstanding' ? 'المديونية' : 'المشتريات');
    var tools = '<div class="mz-inv-tools">'
      + '<div class="mz-isearch">' + ic.mag + '<input type="text" placeholder="بحث بالاسم أو التليفون…" value="' + esc(state.q) + '"></div>'
      + '<div class="mz-popwrap"><button class="mz-tbtn" data-pop="sort">' + ic.sort + 'ترتيب: ' + sortLab + '</button>'
      + (state.pop === 'sort' ? '<div class="mz-pop"><button data-sort="purchases">الأكثر شراءً</button><button data-sort="outstanding">الأكثر مديونية</button><button data-sort="name">الاسم أبجديًا</button></div>' : '')
      + '</div></div>';

    var body = rows.map(function (r) {
      return '<tr data-cid="' + esc(r.id) + '">'
        + '<td class="no" style="font-weight:600">' + esc(r.name) + '</td>'
        + '<td dir="ltr" style="text-align:right">' + (r.phone ? esc(r.phone) : '—') + '</td>'
        + '<td>' + (r.city ? esc(r.city) : '—') + '</td>'
        + '<td>' + num(r.invoices) + '</td>'
        + '<td>' + num(r.purchases) + ' ج.م.</td>'
        + '<td' + (r.outstanding > 0 ? ' style="color:#b45309;font-weight:600"' : '') + '>' + num(r.outstanding) + ' ج.م.</td>'
        + '<td>' + num(r.credit) + ' ج.م.</td>'
        + '<td><span class="mz-chip" style="color:' + (r.deleted ? '#667085' : '#15803d') + ';border-color:' + (r.deleted ? '#667085' : '#15803d') + '">' + (r.deleted ? 'محذوف' : 'نشط') + '</span></td>'
        + '</tr>';
    }).join('');

    var emptyRow = '<tr><td colspan="8" style="text-align:center;color:#98a2b3;padding:26px;font-size:13px">لا يوجد عميل مطابق للبحث.</td></tr>';

    var table = '<div class="mz-inv-wrap"><table class="mz-inv-tbl mz-cu-tbl" style="min-width:0;width:100%"><thead><tr>'
      + '<th>العميل</th><th>التليفون</th><th>المدينة</th><th>فواتير</th><th>إجمالي المشتريات</th><th>المديونية</th><th>حد الائتمان</th><th>الحالة</th>'
      + '</tr></thead><tbody>' + (body || emptyRow) + '</tbody></table></div>';

    var colsPop = state.pop === 'cols' ? '<div class="mz-pop" style="right:auto;left:0;top:44px"><div style="padding:8px 12px;font-size:11.5px;color:#98a2b3">كل الأعمدة ظاهرة</div></div>' : '';

    var fix = '<style>'
      + 'body.mz .mz-inv .mz-cu-tbl{ width:100% !important; min-width:0 !important; table-layout:auto !important }'
      + 'body.mz .mz-inv .mz-cu-tbl th:nth-child(n), body.mz .mz-inv .mz-cu-tbl td:nth-child(n){ width:auto !important; white-space:nowrap }'
      + 'body.mz .mz-inv .mz-cu-tbl th:nth-child(1){ width:34% !important }'
      + '</style>';
    app.innerHTML = fix + '<div class="e15-page mz-page mz-inv" data-mzpage="customers">' + head + kpis + tools + colsPop + table + '</div>';

    var inp = app.querySelector('.mz-isearch input');
    if (inp) inp.addEventListener('input', function () {
      state.q = inp.value; var pos = inp.selectionStart; render();
      var n2 = app.querySelector('.mz-isearch input'); if (n2) { n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (e) {} }
    });
    app.querySelectorAll('[data-pop]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); var p = b.getAttribute('data-pop'); state.pop = state.pop === p ? '' : p; render(); });
    });
    app.querySelectorAll('[data-sort]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); state.sort = b.getAttribute('data-sort'); state.pop = ''; render(); });
    });
    document.addEventListener('click', function close(ev) {
      if (!state.pop) { document.removeEventListener('click', close); return; }
      if (ev.target.closest && (ev.target.closest('[data-pop]') || ev.target.closest('.mz-pop'))) return;
      state.pop = ''; document.removeEventListener('click', close); render();
    });
  }

  E.mzCustomers = render;
  if (window.MZREG) window.MZREG('customers', render);
})();

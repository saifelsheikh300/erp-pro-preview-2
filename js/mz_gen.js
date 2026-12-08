/* mz_gen.js — simple list screens driven by real database tables:
   عروض الأسعار (quotations), أوامر البيع (sales_orders), إذونات التسليم (delivery_notes),
   مراكز التكلفة (cost_centers). Every column shown exists in the table it reads. */
(function () {
  var E = window.ERP15 || window.E;
  if (!E) return;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function num(v) { return (Number(v) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  function dateAr(d) { if (!d) return '—'; var dt = new Date(d); if (isNaN(dt)) return esc(d); try { return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(dt); } catch (e) { return esc(d); } }

  var CFG = {
    quotations: {
      title: 'عروض الأسعار', table: 'quotations', order: 'created_at',
      cols: [['quotation_date', 'التاريخ', 'date'], ['subtotal', 'قبل الضريبة', 'money'], ['total', 'الإجمالي', 'money'], ['status', 'الحالة', 'text'], ['notes', 'ملاحظات', 'text']],
      search: ['status', 'notes'], sum: 'total', dateCol: 'quotation_date',
      empty: 'لا توجد عروض أسعار مسجّلة في قاعدة البيانات بعد.'
    },
    orders: {
      title: 'أوامر البيع', table: 'sales_orders', order: 'order_date',
      cols: [['order_number', 'رقم الأمر', 'text'], ['customer_name', 'العميل', 'text'], ['order_date', 'التاريخ', 'date'], ['subtotal', 'قبل الضريبة', 'money'], ['total', 'الإجمالي', 'money'], ['status', 'الحالة', 'text']],
      search: ['order_number', 'customer_name', 'status'], sum: 'total', dateCol: 'order_date',
      empty: 'لا توجد أوامر بيع مسجّلة في قاعدة البيانات بعد.'
    },
    deliverynotes: {
      title: 'إذونات التسليم', table: 'delivery_notes', order: 'created_at',
      cols: [['customer_name', 'العميل', 'text'], ['status', 'الحالة', 'text'], ['notes', 'ملاحظات', 'text'], ['created_at', 'تاريخ الإنشاء', 'date']],
      search: ['customer_name', 'status', 'notes'], sum: null, dateCol: 'created_at',
      empty: 'لا توجد إذونات تسليم مسجّلة في قاعدة البيانات بعد.'
    },
    costcenters: {
      title: 'مراكز التكلفة', table: 'cost_centers', order: 'name',
      cols: [['name', 'مركز التكلفة', 'text']],
      search: ['name'], sum: null, dateCol: null,
      empty: 'لا توجد مراكز تكلفة مسجّلة في قاعدة البيانات بعد.'
    },
    pricelists: {
      title: 'قوائم الأسعار', table: 'price_lists', order: 'sort_order',
      cols: [['code', 'الكود', 'text'], ['name', 'قائمة الأسعار', 'text'], ['is_default', 'افتراضية', 'flag'], ['is_active', 'نشطة', 'flag'], ['created_at', 'تاريخ الإنشاء', 'date']],
      search: ['code', 'name'], sum: null, dateCol: 'created_at',
      extra: [['is_default', 'قوائم افتراضية'], ['is_active', 'قوائم نشطة']],
      empty: 'لا توجد قوائم أسعار مسجّلة في قاعدة البيانات بعد.'
    },
    partners: {
      title: 'المستفيدون', table: 'partners', order: 'name',
      cols: [['name', 'المستفيد', 'text']],
      search: ['name'], sum: null, dateCol: null,
      empty: 'لا يوجد مستفيدون مسجّلون في قاعدة البيانات بعد.'
    },
    currencies: {
      title: 'العملات وأسعار الصرف', table: 'currencies', order: 'code',
      cols: [['code', 'الكود', 'text'], ['name', 'العملة', 'text'], ['is_base', 'عملة أساسية', 'flag']],
      search: ['code', 'name'], sum: null, dateCol: null,
      extra: [['is_base', 'عملات أساسية']],
      empty: 'لا توجد عملات مسجّلة في قاعدة البيانات بعد.'
    },
    pettycash: {
      title: 'عهد الموظفين', table: 'petty_cash', order: 'type',
      cols: [['type', 'النوع', 'text'], ['description', 'البيان', 'text'], ['amount', 'المبلغ', 'money']],
      search: ['type', 'description'], sum: 'amount', dateCol: null,
      empty: 'لا توجد عهد مسجّلة في قاعدة البيانات بعد.'
    },
    purchaserequests: {
      title: 'طلبات الشراء والموافقات', table: 'purchase_requests', order: 'request_number',
      cols: [['request_number', 'رقم الطلب', 'text'], ['requested_by', 'مقدّم الطلب', 'text'], ['status', 'الحالة', 'text'], ['notes', 'ملاحظات', 'text']],
      search: ['request_number', 'requested_by', 'status', 'notes'], sum: null, dateCol: null,
      empty: 'لا توجد طلبات شراء مسجّلة في قاعدة البيانات بعد.'
    },
    assets: {
      title: 'الأصول', table: 'fixed_assets', order: 'description',
      cols: [['description', 'البيان', 'text'], ['amount', 'القيمة', 'money']],
      search: ['description'], sum: 'amount', dateCol: null,
      empty: 'لا توجد أصول مسجّلة في قاعدة البيانات بعد.'
    }
  };

  var state = {}, LIVE = {};

  async function load(key) {
    var cfg = CFG[key];
    var c = (typeof supabaseClient !== 'undefined') ? supabaseClient : null;
    if (!c) throw new Error('لا توجد طبقة اتصال بقاعدة البيانات.');
    var s = await c.auth.getSession();
    if (!s || !s.data || !s.data.session) return { noAuth: true };
    var r = await c.from(cfg.table).select('*');
    if (r.error) throw r.error;
    return { rows: (r.data || []).filter(function (x) { return !x.deleted_at; }) };
  }

  var ICONS = {
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 3h9l4 4v14H6z"/><path d="M9 12h6M9 16h4"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 6h3l2.2 10.4h9.3L21 8H7"/><circle cx="10" cy="19.5" r="1.3"/><circle cx="18" cy="19.5" r="1.3"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 4h7l9 9-7 7-9-9z"/><circle cx="8" cy="8" r="1.4"/></svg>',
    mag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>'
  };

  function make(key) {
    var cfg = CFG[key];
    if (!state[key]) state[key] = { q: '' };
    return function render() {
      var app = document.getElementById('app'); if (!app) return;
      if (!LIVE[key]) {
        app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="' + key + '" style="padding:44px;text-align:center;color:#667085;font-size:13px">جارٍ تحميل ' + esc(cfg.title) + ' من قاعدة البيانات…</div>';
        load(key).then(function (res) {
          if (res && res.noAuth) { if (window.MZGateLost) window.MZGateLost(); app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="' + key + '" style="padding:44px;text-align:center;font-size:13px;color:#b45309">سجّل الدخول لعرض ' + esc(cfg.title) + ' من قاعدة البيانات.</div>'; return; }
          LIVE[key] = res.rows; render();
        }).catch(function (e) {
          app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="' + key + '" style="padding:44px;text-align:center;font-size:13px;color:#b91c1c">تعذّر تحميل ' + esc(cfg.title) + ': ' + esc(e && e.message || e) + '</div>';
        });
        return;
      }
      var st = state[key];
      var all = LIVE[key];
      var rows = all.filter(function (r) {
        if (!st.q) return true;
        var q = st.q.toLowerCase();
        return cfg.search.some(function (f) { return String(r[f] == null ? '' : r[f]).toLowerCase().indexOf(q) >= 0; });
      });
      if (cfg.dateCol) rows = rows.slice().sort(function (a, b) { return String(b[cfg.dateCol] || '').localeCompare(String(a[cfg.dateCol] || '')); });
      else rows = rows.slice().sort(function (a, b) { return String(a[cfg.cols[0][0]] || '').localeCompare(String(b[cfg.cols[0][0]] || ''), 'ar'); });

      var tot = cfg.sum ? all.reduce(function (s, r) { return s + (Number(r[cfg.sum]) || 0); }, 0) : null;
      var last = cfg.dateCol ? all.map(function (r) { return r[cfg.dateCol]; }).filter(Boolean).sort().slice(-1)[0] : null;

      var ic = ICONS.doc;
      function kpi(label, val, tint) {
        return '<div class="mz-kcard"><div class="v">' + val + '</div><div class="l">' + label + '</div><span class="kic" style="background:' + tint + '">' + ic + '</span></div>';
      }
      var head = '<div class="mz-inv-head"><div class="rh"><h1>' + esc(cfg.title) + '</h1><span class="cnt">' + all.length + '</span><span class="ic">' + ic + '</span></div><div class="lh"></div></div>';
      var kpis = '<div class="mz-inv-kpis">' + kpi('عدد السجلات', num(all.length), 'rgba(124,58,237,.12)');
      if (tot !== null) kpis += kpi('إجمالي القيمة', num(tot) + ' ج.م.', 'rgba(22,163,74,.12)');
      if (cfg.extra) cfg.extra.forEach(function (ex) {
        var n = all.filter(function (r) { return !!r[ex[0]]; }).length;
        kpis += kpi(ex[1], num(n), 'rgba(22,163,74,.12)');
      });
      if (cfg.dateCol) kpis += kpi('آخر تاريخ', last ? dateAr(last) : '—', 'rgba(234,138,0,.12)');
      kpis += '</div>';

      var tools = '<div class="mz-inv-tools"><div class="mz-isearch">' + ICONS.mag + '<input type="text" placeholder="بحث…" value="' + esc(st.q) + '"></div></div>';
      var body = rows.map(function (r) {
        return '<tr data-gid="' + esc(r.id) + '">' + cfg.cols.map(function (cc) {
          var v = r[cc[0]], kind = cc[2];
          var out;
          if (kind === 'money') out = num(v) + ' ج.م.';
          else if (kind === 'date') out = dateAr(v);
          else if (kind === 'flag') out = (v === true || v === 'true') ? '<span class="mz-chip" style="color:#15803d;border-color:#15803d">نعم</span>' : '<span class="mz-chip" style="color:#98a2b3;border-color:#e4e7ec">لا</span>';
          else out = (v == null || v === '') ? '—' : esc(v);
          var style = cc === cfg.cols[0] ? ' style="font-weight:600"' : '';
          return '<td' + style + '>' + out + '</td>';
        }).join('') + '</tr>';
      }).join('');
      var emptyRow = '<tr><td colspan="' + cfg.cols.length + '" style="text-align:center;color:#98a2b3;padding:26px;font-size:13px">'
        + (all.length ? 'لا يوجد سجل مطابق للبحث.' : esc(cfg.empty)) + '</td></tr>';
      var table = '<div class="mz-inv-wrap"><table class="mz-inv-tbl mz-gen-tbl" style="min-width:0;width:100%"><thead><tr>'
        + cfg.cols.map(function (cc) { return '<th>' + esc(cc[1]) + '</th>'; }).join('')
        + '</tr></thead><tbody>' + (body || emptyRow) + '</tbody></table></div>';
      var fix = '<style>'
        + 'body.mz .mz-inv .mz-gen-tbl{ width:100% !important; min-width:0 !important; table-layout:auto !important }'
        + 'body.mz .mz-inv .mz-gen-tbl th:nth-child(n), body.mz .mz-inv .mz-gen-tbl td:nth-child(n){ width:auto !important; white-space:nowrap }'
        + 'body.mz .mz-inv .mz-gen-tbl th:nth-child(1){ width:26% !important }'
        + '</style>';
      app.innerHTML = fix + '<div class="e15-page mz-page mz-inv" data-mzpage="' + key + '">' + head + kpis + tools + table + '</div>';
      var inp = app.querySelector('.mz-isearch input');
      if (inp) inp.addEventListener('input', function () {
        st.q = inp.value; var pos = inp.selectionStart; render();
        var n2 = app.querySelector('.mz-isearch input'); if (n2) { n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (e) {} }
      });
    };
  }

  Object.keys(CFG).forEach(function (k) {
    var fn = make(k);
    if (window.MZREG) window.MZREG(k, fn);
  });
  E.mzGeneric = { CFG: CFG };
})();

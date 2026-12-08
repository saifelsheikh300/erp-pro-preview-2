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
      title: 'العملات وأسعار الصرف',
      tables: [
        { label: 'العملات', table: 'currencies', order: 'code',
          cols: [['code', 'الكود', 'text'], ['name', 'العملة', 'text'], ['is_base', 'عملة أساسية', 'flag']],
          search: ['code', 'name'], empty: 'لا توجد عملات مسجّلة في قاعدة البيانات بعد.' },
        { label: 'أسعار الصرف', table: 'exchange_rates', order: 'rate_date',
          cols: [['currency_code', 'العملة', 'text'], ['rate_date', 'التاريخ', 'date'], ['rate_to_base', 'السعر مقابل العملة الأساسية', 'num']],
          search: ['currency_code'], empty: 'لا توجد أسعار صرف مسجّلة في قاعدة البيانات بعد.' }
      ]
    },
    checks: {
      title: 'الشيكات', table: 'checks', order: 'due_date',
      cols: [['check_number', 'رقم الشيك', 'text'], ['party_name', 'الجهة', 'text'], ['bank_name', 'البنك', 'text'], ['due_date', 'الاستحقاق', 'date'], ['amount', 'المبلغ', 'money'], ['status', 'الحالة', 'text']],
      search: ['check_number', 'party_name', 'bank_name', 'status', 'notes'], sum: 'amount', dateCol: 'due_date',
      empty: 'لا توجد شيكات مسجّلة في قاعدة البيانات بعد.'
    },
    otherrevenue: {
      title: 'الإيرادات الأخرى', table: 'other_revenue', order: 'source',
      cols: [['description', 'البيان', 'text'], ['source', 'المصدر', 'text'], ['amount', 'المبلغ', 'money']],
      search: ['description', 'source'], sum: 'amount', dateCol: null,
      empty: 'لا توجد إيرادات أخرى مسجّلة في قاعدة البيانات بعد.'
    },
    advancesloans: {
      title: 'القروض والسلف',
      tables: [
        { label: 'السلف', table: 'advances', order: 'amount',
          cols: [['notes', 'البيان', 'text'], ['amount', 'المبلغ', 'money']],
          search: ['notes'], empty: 'لا توجد سلف مسجّلة في قاعدة البيانات بعد.' },
        { label: 'القروض', table: 'loans', order: 'name',
          cols: [['name', 'اسم القرض', 'text'], ['created_at', 'تاريخ التسجيل', 'date']],
          search: ['name'], empty: 'لا توجد قروض مسجّلة في قاعدة البيانات بعد.' }
      ]
    },
    openingbalances: {
      title: 'أرصدة أول مدة', table: 'opening_balances', order: 'created_at',
      cols: [['description', 'البيان', 'text'], ['amount', 'المبلغ', 'money'], ['created_at', 'تاريخ التسجيل', 'date']],
      search: ['description'], sum: 'amount', dateCol: 'created_at',
      empty: 'لا توجد أرصدة أول مدة مسجّلة في قاعدة البيانات بعد.'
    },
    promotions: {
      title: 'الترقيات', table: 'promotions', order: 'name',
      cols: [['name', 'الاسم', 'text'], ['notes', 'ملاحظات', 'text'], ['created_at', 'تاريخ التسجيل', 'date']],
      search: ['name', 'notes'], sum: null, dateCol: 'created_at',
      empty: 'لا توجد ترقيات مسجّلة في قاعدة البيانات بعد.'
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
    if (cfg.tables) {
      var out = [];
      for (var i = 0; i < cfg.tables.length; i++) {
        var t = cfg.tables[i];
        var rr = await c.from(t.table).select('*');
        if (rr.error) throw rr.error;
        out.push({ label: t.label, table: t.table, rows: (rr.data || []).filter(function (x) { return !x.deleted_at; }) });
      }
      return { sections: out };
    }
    var r = await c.from(cfg.table).select('*');
    if (r.error) throw r.error;
    return { rows: (r.data || []).filter(function (x) { return !x.deleted_at; }) };
  }

  function cellHtml(v, kind) {
    if (kind === 'money') return num(v) + ' ج.م.';
    if (kind === 'date') return dateAr(v);
    if (kind === 'num') return num(v);
    if (kind === 'flag') return (v === true || v === 'true')
      ? '<span class="mz-chip" style="color:#15803d;border-color:#15803d">نعم</span>'
      : '<span class="mz-chip" style="color:#98a2b3;border-color:#e4e7ec">لا</span>';
    return (v == null || v === '') ? '—' : esc(v);
  }

  function tableHtml(cols, rows, emptyText, colspanEmpty) {
    var body = rows.map(function (r) {
      return '<tr>' + cols.map(function (cc, i) {
        return '<td' + (i === 0 ? ' style="font-weight:600"' : '') + '>' + cellHtml(r[cc[0]], cc[2]) + '</td>';
      }).join('') + '</tr>';
    }).join('');
    var emptyRow = '<tr><td colspan="' + cols.length + '" style="text-align:center;color:#98a2b3;padding:26px;font-size:13px">' + emptyText + '</td></tr>';
    return '<div class="mz-inv-wrap"><table class="mz-inv-tbl mz-gen-tbl" style="min-width:0;width:100%"><thead><tr>'
      + cols.map(function (cc) { return '<th>' + esc(cc[1]) + '</th>'; }).join('')
      + '</tr></thead><tbody>' + (body || emptyRow) + '</tbody></table></div>';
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
          LIVE[key] = res.sections ? res : res.rows; render();
        }).catch(function (e) {
          app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="' + key + '" style="padding:44px;text-align:center;font-size:13px;color:#b91c1c">تعذّر تحميل ' + esc(cfg.title) + ': ' + esc(e && e.message || e) + '</div>';
        });
        return;
      }
      var st = state[key];

      if (cfg.tables) {
        var secs = LIVE[key].sections;
        var ic2 = ICONS.doc;
        var headM = '<div class="mz-inv-head"><div class="rh"><h1>' + esc(cfg.title) + '</h1><span class="cnt">' + secs.reduce(function (n, x) { return n + x.rows.length; }, 0) + '</span><span class="ic">' + ic2 + '</span></div><div class="lh"></div></div>';
        var toolsM = '<div class="mz-inv-tools"><div class="mz-isearch">' + ICONS.mag + '<input type="text" placeholder="بحث…" value="' + esc(st.q) + '"></div></div>';
        var bodyM = secs.map(function (sec, si) {
          var t = cfg.tables[si];
          var rows = sec.rows.filter(function (r) {
            if (!st.q) return true;
            var q = st.q.toLowerCase();
            return t.search.some(function (f) { return String(r[f] == null ? '' : r[f]).toLowerCase().indexOf(q) >= 0; });
          });
          if (t.order) rows = rows.slice().sort(function (a, b) { return String(a[t.order] || '').localeCompare(String(b[t.order] || '')); });
          var total = rows.reduce(function (s2, r) { return s2 + (Number(r.amount != null ? r.amount : (r.rate_to_base || 0)) || 0); }, 0);
          return '<div style="margin:0 0 18px"><div style="display:flex;align-items:center;gap:10px;margin:0 0 8px"><h3 style="margin:0;font-size:15px;font-weight:700">' + esc(sec.label) + '</h3>'
            + '<span class="mz-chip" style="color:#667085;border-color:#e4e7ec">' + sec.rows.length + ' سجل</span>'
            + (sec.table === 'advances' || sec.table === 'loans' ? '' : '')
            + '</div>' + tableHtml(t.cols, rows, esc(t.empty), t.cols.length) + '</div>';
        }).join('');
        var fixM = '<style>'
          + 'body.mz .mz-inv .mz-gen-tbl{ width:100% !important; min-width:0 !important; table-layout:auto !important }'
          + 'body.mz .mz-inv .mz-gen-tbl th:nth-child(n), body.mz .mz-inv .mz-gen-tbl td:nth-child(n){ width:auto !important; white-space:nowrap }'
          + 'body.mz .mz-inv .mz-gen-tbl th:nth-child(1){ width:26% !important }'
          + '</style>';
        app.innerHTML = fixM + '<div class="e15-page mz-page mz-inv" data-mzpage="' + key + '">' + headM + toolsM + bodyM + '</div>';
        var inpM = app.querySelector('.mz-isearch input');
        if (inpM) inpM.addEventListener('input', function () {
          st.q = inpM.value; var pos = inpM.selectionStart; render();
          var n3 = app.querySelector('.mz-isearch input'); if (n3) { n3.focus(); try { n3.setSelectionRange(pos, pos); } catch (e) {} }
        });
        return;
      }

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
      var table = tableHtml(cfg.cols, rows, esc(all.length ? 'لا يوجد سجل مطابق للبحث.' : cfg.empty), cfg.cols.length);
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

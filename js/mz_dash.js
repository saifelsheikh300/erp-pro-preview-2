/* mz_dash.js v6 — dashboard rebuilt on Saif's prototype, figures read live from Supabase (read-only). */
(function () {
  var E = window.ERP15 || window.E; if (!E) return;
  var P = 'this_month';
  var PERIODS = [['this_month', 'هذا الشهر'], ['this_week', 'هذا الأسبوع'], ['this_year', 'هذا العام'], ['all', 'كل الأوقات']];
  var M = function (v) { return (E.money ? E.money(v) : Number(v || 0).toLocaleString('en-US')); };
  var N = function (v) { return Number(v || 0).toLocaleString('en-US'); };
  var esc = E.esc || function (s) { return String(s == null ? '' : s); };

  var ICON = {
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/>',
    box: '<path d="m21 8-9-5-9 5v8l9 5 9-5z"/><path d="M3.3 7.3 12 12l8.7-4.7M12 22V12"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12h11L21 7H6"/>',
    chart: '<path d="M3 3v18h18"/><path d="m7 14 3-4 3 3 4-6"/>',
    up: '<path d="M7 17 17 7M9 7h8v8"/>',
    down: '<path d="M7 7l10 10M15 17H7V9"/>',
    pct: '<path d="M19 5 5 19"/><circle cx="7.5" cy="7.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/>',
    wallet: '<path d="M3 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M16 12h2"/>',
    db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>'
  };
  function ic(n, s) { return '<svg width="' + (s || 14) + '" height="' + (s || 14) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (ICON[n] || '') + '</svg>'; }

  function periodStart() {
    var now = new Date(), d = new Date(now);
    if (P === 'this_week') { d.setDate(now.getDate() - 7); return d; }
    if (P === 'this_month') return new Date(now.getFullYear(), now.getMonth(), 1);
    if (P === 'this_year') return new Date(now.getFullYear(), 0, 1);
    return null;
  }
  function inPeriod(iso) {
    var st = periodStart(); if (!st) return true;
    if (!iso) return false;
    return new Date(iso) >= st;
  }
  function daysOver(due) { var d = new Date(due), n = new Date(); return Math.max(0, Math.round((n - d) / 86400000)); }

  function sb() { return (typeof supabaseClient !== 'undefined') ? supabaseClient : null; }

  /* المستحق للموردين = رصيد حساب المراقبة 2.1.001 من القيود (دائن - مدين).
     مش من بقايا أوامر الشراء: الأمر طلب مش التزام، والفاتورة هي اللي بتنشئ الالتزام. */
  async function payablesFromLedger(c) {
    try {
      var acc = await c.from('accounts').select('id').eq('code', '2.1.001');
      if (acc.error || !acc.data || !acc.data.length) return { total: null, rows: 0, err: 'حساب الموردين 2.1.001 غير موجود' };
      var ids = acc.data.map(function (a) { return a.id; });
      var lines = await c.from('journal_lines').select('debit,credit,deleted_at').in('account_id', ids);
      if (lines.error) return { total: null, rows: 0, err: lines.error.message };
      var rows = (lines.data || []).filter(function (x) { return !x.deleted_at; });
      var total = rows.reduce(function (s2, x) { return s2 + (Number(x.credit) || 0) - (Number(x.debit) || 0); }, 0);
      return { total: total, rows: rows.length, err: null };
    } catch (e) { return { total: null, rows: 0, err: String(e && e.message || e) }; }
  }

  async function loadLive() {
    var c = sb();
    if (!c || typeof api === 'undefined') return { err: 'لا توجد طبقة اتصال بقاعدة البيانات في هذه الصفحة.' };
    var s = await c.auth.getSession();
    if (!s || !s.data || !s.data.session) return { noAuth: true };

    var dash = await api.getDashboardData();
    var invRes = await c.from('invoices').select('*').order('invoice_date', { ascending: false });
    if (invRes.error) throw invRes.error;
    var inv = invRes.data || [];
    var items = await api.getItemsList();
    var custs = await api.listCustomers();
    var sups = await api.getSuppliers();
    var exps = await api.getExpenses();
    var pos = await api.listPurchaseOrders();
    var payLedger = await payablesFromLedger(c);

    var itemsTotal = (items && items.total != null) ? items.total : ((items && items.rows) ? items.rows.length : 0);
    var posted = inv.filter(function (r) { return String(r.doc_status || '') !== 'draft'; });
    var drafts = inv.filter(function (r) { return String(r.doc_status || '') === 'draft'; });
    var inP = inv.filter(function (r) { return inPeriod(r.invoice_date); });
    var postedP = inP.filter(function (r) { return String(r.doc_status || '') !== 'draft'; });
    var sum = function (arr, f) { return arr.reduce(function (s, r) { return s + (Number(f(r)) || 0); }, 0); };

    var revenue = sum(postedP, function (r) { return r.total; });
    var openInv = inP.filter(function (r) { return Number(r.remaining) > 0 || String(r.status || '') !== 'مدفوعة'; });
    var paidInv = inP.filter(function (r) { return String(r.status || '') === 'مدفوعة' || (Number(r.total) > 0 && Number(r.remaining) === 0); });
    var overdueInv = inP.filter(function (r) { return r.due_date && new Date(r.due_date) < new Date() && Number(r.remaining) > 0; });
    var recv = sum(inP, function (r) { return r.remaining; });

    var months = [], series = [];
    for (var k = 5; k >= 0; k--) {
      var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - k);
      var key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
      months.push(d.toLocaleString('ar-EG', { month: 'short' }));
      series.push(sum(posted.filter(function (r) { return String(r.invoice_date || '').slice(0, 7) === key; }), function (r) { return r.total; }));
    }

    var overdueSales = overdueInv.map(function (r) {
      return [r.customer_name || '—', Number(r.remaining) || 0, daysOver(r.due_date)];
    }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 5);

    var lowStock = (dash.lowStockAlerts || []).slice(0, 5).map(function (a) {
      return [a.productName, Number(a.quantity) || 0, Number(a.reorderPoint) || 0];
    });

    var expsInPeriod = (exps || []).filter(function (r) { return inPeriod(r.date || r.expense_date || r.created_at); });
    var opex = expsInPeriod.reduce(function (s, r) { return s + (Number(r.amount || r.total || 0)); }, 0);
    var cogs = postedP.length > 0 ? null : 0;          // no cost source per line yet: unknown once invoices post
    var gross = (cogs === null) ? null : revenue - cogs;
    var net = (gross === null) ? null : gross - opex;

    return {
      at: new Date(),
      revenue: revenue, cogs: cogs, gross: gross, opex: opex, net: net,
      allTimeCogs: Number(dash.expenses && dash.expenses.cogs) || 0,
      allTimeNet: Number(dash.profit && dash.profit.netProfit) || 0,
      receivables: Number(dash.receivables) || 0,
      payables: (payLedger && payLedger.total !== null) ? payLedger.total : null,
      payablesRows: (payLedger && payLedger.rows) || 0,
      payablesErr: (payLedger && payLedger.err) || null,
      invAll: inv.length, postedN: posted.length, draftN: drafts.length,
      openN: openInv.length, paidN: paidInv.length, overdueN: overdueInv.length,
      itemsTotal: itemsTotal, custN: (custs || []).length, supN: (sups || []).length,
      expN: expsInPeriod.length, poN: (pos || []).filter(function (r) { return inPeriod(r.order_date || r.date || r.created_at); }).length,
      lowStockCount: Number(dash.lowStockCount) || 0,
      overdueSales: overdueSales, lowStock: lowStock, months: months, series: series
    };
  }

  function lineChart(el, labels, vals) {
    var w = el.clientWidth || 600, h = el.clientHeight || 200, pad = 28;
    var max = Math.max.apply(null, vals.concat([1]));
    var step = (w - pad * 2) / Math.max(1, labels.length - 1);
    var pts = vals.map(function (v, i) { return [pad + step * i, h - pad - (v / max) * (h - pad * 2)]; });
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
    var grid = '';
    for (var g = 0; g <= 3; g++) { var y = pad + (h - pad * 2) * g / 3; grid += '<line x1="' + pad + '" y1="' + y + '" x2="' + (w - pad) + '" y2="' + y + '" stroke="#eeedf3"/>'; }
    var xl = labels.map(function (l, i) { return '<text x="' + (pad + step * i) + '" y="' + (h - 6) + '" text-anchor="middle">' + l + '</text>'; }).join('');
    el.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">' + grid +
      '<path d="' + d + '" fill="none" stroke="var(--chart)" stroke-width="2"/>' +
      pts.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.6" fill="var(--chart)"/>'; }).join('') + xl + '</svg>';
  }
  function donut(el, items) {
    var w = el.clientWidth || 300, h = el.clientHeight || 200, tot = items.reduce(function (s, i) { return s + i[1]; }, 0) || 1;
    var r = Math.min(w, h) / 2 - 26, len = 2 * Math.PI * r, off = 0, out = '';
    var C = ['var(--chart)', 'var(--chart2)'];
    items.forEach(function (it, i) {
      var part = it[1] / tot * len;
      out += '<circle cx="' + (w / 2) + '" cy="' + (h / 2) + '" r="' + r + '" fill="none" stroke="' + C[i % 2] + '" stroke-width="22" stroke-dasharray="' + Math.max(0, part - 2) + ' ' + (len - part + 2) + '" stroke-dashoffset="' + (-off) + '" transform="rotate(-90 ' + (w / 2) + ' ' + (h / 2) + ')"/>';
      off += part;
    });
    el.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '">' + out + '</svg>';
  }

  function shell(inner) {
    var app = document.getElementById('app'); if (!app) return null;
    app.innerHTML = inner;
    document.body.classList.remove('ex-noside');
    return app;
  }

  function renderState(title, body, tone) {
    return shell('<div class="mz-dash"><div class="card" style="padding:28px;text-align:center">'
      + '<div style="margin-bottom:10px;color:' + (tone || '#7c3aed') + '">' + ic('db', 22) + '</div>'
      + '<h3 style="margin:0 0 6px;font-size:16px">' + title + '</h3>'
      + '<p class="mut" style="margin:0;font-size:12.5px;line-height:1.9">' + body + '</p></div></div>');
  }

  function render(D) {
    var greet = new Date().getHours() < 12 ? 'صباح الخير' : 'مساء الخير';
    var name = 'سيف';
    var company = (window.MZCO && window.MZCO.name) ? window.MZCO.name : 'شركتي';
    var head = function (k, t, d) { return '<div class="head"><div><p class="kicker">' + k + '</p><h3>' + t + '</h3></div><p>' + (d || '') + '</p></div>'; };
    var kpi = function (l, v, s) { return '<div class="card kpi"><span>' + l + '</span><b>' + v + '</b><small>' + (s || '') + '</small></div>'; };
    var list = function (t, rows, empty, sub) {
      return '<div class="card list"><header><b>' + t + '</b><button data-go="invoices">عرض الكل ←</button></header>' +
        (rows.length ? rows.map(function (r) {
          return '<div class="row"><div>' + esc(r[0]) + '<small>' + (sub ? sub(r) : ('متأخرة ' + r[2] + ' يوم')) + '</small></div><b>' + M(r[1]) + '</b></div>';
        }).join('') : '<div class="row"><div>' + empty + '</div></div>') + '</div>';
    };
    var quick = [['doc', 'فاتورة جديدة', 'إنشاء فاتورة مبيعات'], ['chart', 'عرض سعر جديد', 'إنشاء عرض سعر'], ['wallet', 'سند جديد', 'تسجيل سند'], ['cart', 'أمر شراء جديد', 'أمر شراء'], ['users', 'العملاء', 'عرض العملاء']];
    var MODS = [['overview', 'نظرة عامة'], ['sales', 'المبيعات'], ['purchases', 'المشتريات'], ['finance', 'المالية'], ['inventory', 'المخزون']];
    var mods = '<div class="mz-mods">' + MODS.map(function (m, i) {
      return '<button class="mz-mtab' + (i === 0 ? ' on' : '') + '" data-mod="' + m[0] + '"><span class="ic">' + ic(i === 0 ? 'chart' : (i === 1 ? 'up' : (i === 2 ? 'cart' : (i === 3 ? 'wallet' : 'box'))), 13) + '</span>' + m[1] + '</button>';
    }).join('') + '</div>';

    var noPosted = D.postedN === 0;
    var note = function (t) { return '<div class="under"><em>' + t + '</em></div>'; };
    var money = function (v) { return (v === null || v === undefined) ? '—' : M(v); };
    var liveBadge = '<span class="pill" style="display:inline-flex;align-items:center;gap:5px">' + ic('db', 11) + 'بيانات مباشرة من قاعدة البيانات · ' + D.at.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) + '</span>';

    var html = '<div class="mz-dash">'
      + '<div class="hello"><div><p class="kicker">مركز إدارة الأعمال</p><h2>' + greet + '، ' + name + '</h2>'
      + '<p class="mut">' + esc(company) + ' — ملخص مالي وتشغيلي مباشر</p></div>'
      + '<div class="tools"><div class="seg">' + PERIODS.map(function (p) {
          return '<button data-period="' + p[0] + '"' + (P === p[0] ? ' class="on"' : '') + '>' + p[1] + '</button>';
        }).join('') + '</div></div></div>'
      + mods
      + '<div class="card hero"><div><p class="kicker">ابدأ من هنا</p><h3>أنشئ أعمالك اليومية</h3><p class="mut">افتح أكثر السجلات استخداماً دون مغادرة ملخص الأعمال.</p></div>'
      + quick.map(function (q) { return '<button class="quick"><span class="chip">' + ic(q[0], 13) + '</span><span><b>' + q[1] + '</b><small>' + q[2] + '</small></span></button>'; }).join('') + '</div>'
      + '<div class="grid g6">'
      + kpi('الأصناف النشطة', N(D.itemsTotal), D.itemsTotal ? 'مسجلة في المخزون' : 'لا توجد أصناف بعد')
      + kpi('العملاء', N(D.custN), D.custN ? 'سجلات أساسية' : 'لا يوجد عملاء بعد')
      + kpi('الموردون', N(D.supN), D.supN ? 'سجلات أساسية' : 'لا يوجد موردون بعد')
      + kpi('فواتير مفتوحة', N(D.openN), D.openN ? 'تحتاج تحصيل' : 'لا توجد فواتير مفتوحة')
      + kpi('أصناف تحت حد الطلب', N(D.lowStockCount), D.lowStockCount ? 'تحتاج إعادة شراء' : 'المخزون فوق الحد')
      + kpi('أوامر شراء', N(D.poN), D.poN ? 'أوامر مسجلة' : 'لا توجد أوامر بعد')
      + '</div>'
      + '<div class="card"><div class="cardhead">' + ic('chart', 16) + 'الملخص المالي لمالك الشركة' + '<span class="pill">' + (P === 'this_month' ? 'هذا الشهر' : (P === 'this_week' ? 'آخر 7 أيام' : (P === 'this_year' ? 'هذا العام' : 'كل الأوقات'))) + '</span>' + liveBadge + '</div>'
      + '<div class="flow">'
      + '<div class="card fin"><div class="top"><span>إجمالي المبيعات</span><span class="chip">' + ic('up', 13) + '</span></div><div class="val">' + M(D.revenue) + '</div>'
        + (noPosted ? note('لا توجد فواتير مُرحّلة بعد (' + D.draftN + ' مسودة)') : '') + '</div>'
      + '<div class="card fin"><div class="top"><span>تكلفة البضاعة المباعة</span><span class="chip">' + ic('down', 13) + '</span></div><div class="val">' + money(D.cogs) + '</div>'
        + (D.cogs === null ? note('لا تتوفر بيانات تكلفة للفترة') : (D.cogs ? '' : note('لا توجد مبيعات مُرحّلة بعد'))) + '</div>'
      + '<div class="card fin"><div class="top"><span>مجمل الربح</span><span class="chip">' + ic('pct', 13) + '</span></div><div class="val">' + money(D.gross) + '</div>'
        + (D.gross === null ? note('يحتاج بيانات تكلفة للفترة') : (D.gross ? '' : note('لا توجد مبيعات مُرحّلة بعد'))) + '</div>'
      + '<div class="card fin"><div class="top"><span>المصروفات التشغيلية</span><span class="chip">' + ic('wallet', 13) + '</span></div><div class="val">' + M(D.opex) + '</div>'
        + (D.opex ? '' : note('لا توجد مصروفات مسجلة بعد')) + '</div>'
      + '</div>'
      + '<div class="card net"><span class="mut">صافي الربح</span><b>' + money(D.net) + '</b></div></div>'
      + '<div class="grid g4">'
      + kpi('الإيرادات', M(D.revenue), 'فواتير مُرحّلة')
      + kpi('المصروفات', M(D.opex), D.expN ? 'خلال الفترة' : 'لا توجد مصروفات مسجلة')
      + kpi('صافي الدخل', money(D.net), D.net === null ? 'يحتاج بيانات التكلفة' : 'من قاعدة البيانات')
      + kpi('فواتير مفتوحة', N(D.openN), 'تحتاج تحصيل')
      + kpi('فواتير مسددة', N(D.paidN), 'مسددة بالكامل')
      + kpi('فواتير متأخرة', N(D.overdueN), 'تجاوزت الاستحقاق')
      + kpi('المستحقات القائمة', M(D.receivables), 'غير محصلة')
      + kpi('المستحق للموردين', D.payables === null ? '—' : M(D.payables), D.payables === null ? (D.payablesErr || 'تعذّر قراءة رصيد حساب الموردين') : ('رصيد حساب الموردين من ' + N(D.payablesRows) + ' قيد'))
      + kpi('أوامر شراء', N(D.poN), 'خلال الفترة')
      + '</div>'
      + head('ذكاء الأعمال', 'تقارير الأداء', 'اتجاهات ومقارنات من فواتيرك خلال آخر ستة أشهر.')
      + '<div class="grid g2">'
      + '<div class="card chart"><span class="tag">الاتجاه</span><h4>اتجاه الأعمال</h4><p class="desc">إجمالي المبيعات الشهرية من الفواتير المُرحّلة.</p><div class="plot" data-chart="line"></div><div class="legend"><span><i style="background:var(--chart)"></i>المبيعات</span></div></div>'
      + '<div class="card chart"><span class="tag">التوزيع</span><h4>حالة الفواتير</h4><p class="desc">توزيع فواتير الفترة على المسدد والمفتوح.</p><div class="plot" data-chart="donut"></div><div class="legend"><span><i style="background:var(--chart)"></i>مسدد</span><span><i style="background:var(--chart2)"></i>مفتوح</span></div></div>'
      + '</div>'
      + '<div class="grid g2">'
      + list('مبيعات متأخرة', D.overdueSales, 'لا توجد مبيعات متأخرة في الفترة')
      + list('أصناف تحت حد الطلب', D.lowStock, 'كل الأصناف فوق حد الطلب', function (r) { return 'المتاح ' + N(r[1]) + ' — حد الطلب ' + N(r[2]); })
      + '</div>'
      + '</div>';

    var app = shell(html); if (!app) return;
    var lc = app.querySelector('[data-chart=line]'); if (lc) lineChart(lc, D.months, D.series);
    var dc = app.querySelector('[data-chart=donut]'); if (dc) donut(dc, [['مسدد', D.paidN], ['مفتوح', D.openN]]);
    app.querySelectorAll('[data-period]').forEach(function (b) {
      b.addEventListener('click', function () { P = b.getAttribute('data-period'); E.mzDashboard(); });
    });
    app.querySelectorAll('[data-go]').forEach(function (b) {
      b.addEventListener('click', function () { if (E.mzInvoices) E.mzInvoices(); });
    });
  }

  E.mzDashboard = function () {
    var app = renderState('جارٍ تحميل بيانات شركتك…', 'يتم قراءة الأرقام من قاعدة البيانات مباشرة.', '#7c3aed');
    if (!app) return;
    loadLive().then(function (D) {
      if (D.noAuth) return renderState('سجّل الدخول لعرض بيانات شركتك',
        'هذه الشاشة تعرض أرقام قاعدة البيانات الحقيقية فقط. من غير تسجيل الدخول لا يوجد ما يُعرض — ولن نعرض أرقاماً تجريبية بدلاً منها.', '#b45309');
      if (D.err) return renderState('تعذّر الاتصال بقاعدة البيانات', esc(D.err), '#b91c1c');
      render(D);
    }).catch(function (e) {
      renderState('تعذّر تحميل بيانات اللوحة', esc((e && e.message) || e), '#b91c1c');
    });
  };
  E.dashboard = E.mzDashboard;
})();

/* mz_dash.js — dashboard rebuilt on Saif's prototype. Real store data only. */
(function () {
  var E = window.ERP15 || window.E; if (!E) return;
  var P = 'this_month';
  var PERIODS = [['this_month', 'هذا الشهر'], ['this_week', 'هذا الأسبوع'], ['this_year', 'هذا العام'], ['custom', 'مخصص']];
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
    wallet: '<path d="M3 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M16 12h2"/>'
  };
  function ic(n, s) { return '<svg width="' + (s || 14) + '" height="' + (s || 14) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (ICON[n] || '') + '</svg>'; }

  function inPeriod(d) {
    if (!d) return false;
    var t = new Date(d), now = new Date();
    if (P === 'this_week') { var w = new Date(now); w.setDate(now.getDate() - 7); return t >= w; }
    if (P === 'this_month') return t.getMonth() === now.getMonth() && t.getFullYear() === now.getFullYear();
    if (P === 'this_year') return t.getFullYear() === now.getFullYear();
    return true;
  }
  function daysOver(due) { var d = new Date(due), n = new Date(); return Math.max(0, Math.round((n - d) / 86400000)); }

  function data() {
    var S = E.store || {};
    var inv = (S.invoices || []).filter(function (r) { return r.status !== 'draft' && inPeriod(r.date); });
    var amt = function (r) { return E.total ? E.total(r) : (r.items || []).reduce(function (s, i) { return s + (Number(i.q) || 0) * (Number(i.r) || 0); }, 0); };
    var sales = inv.reduce(function (s, r) { return s + amt(r); }, 0);
    var open = inv.filter(function (r) { return r.status !== 'paid'; });
    var recv = open.reduce(function (s, r) { return s + amt(r); }, 0);
    var exp = (S.expenses || []).filter(function (r) { return inPeriod(r.date); });
    var opex = exp.reduce(function (s, r) { return s + (Number(r.amount || r.total || 0)); }, 0);
    var po = (S.purchaseOrders || []).filter(function (r) { return inPeriod(r.date); });
    var pay = po.reduce(function (s, r) { return s + amt(r); }, 0);
    var custs = S.customers || [], items = S.items || [];
    var overdueSales = open.filter(function (r) { return r.due && new Date(r.due) < new Date(); })
      .map(function (r) { return [r.customer || r.company || '—', amt(r), daysOver(r.due)]; })
      .sort(function (a, b) { return b[1] - a[1]; }).slice(0, 5);
    var overdueBuy = po.filter(function (r) { return r.due && new Date(r.due) < new Date() && !/مستلم|مكتمل/.test(String(r.status)) })
      .map(function (r) { return [r.supplier || '—', amt(r), daysOver(r.due)]; }).slice(0, 5);
    var months = [], series = [];
    for (var k = 5; k >= 0; k--) {
      var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - k);
      var key = d.getFullYear() + '-' + (d.getMonth() + 1);
      months.push(d.toLocaleString('ar-EG', { month: 'short' }));
      series.push((S.invoices || []).filter(function (r) { return r.status !== 'draft' && String(r.date || '').slice(0, 7) === key; })
        .reduce(function (s, r) { return s + amt(r); }, 0));
    }
    var hasCost = false, hasExp = exp.length > 0;
    var paid = inv.filter(function (r) { return r.status === 'paid'; }).length;
    var over = open.filter(function (r) { return r.due && new Date(r.due) < new Date(); }).length;
    return { hasCost: hasCost, hasExp: hasExp, paid: paid, overdueN: over, inv: inv, sales: sales, recv: recv, opex: opex, pay: pay, custs: custs, items: items, po: po,
      overdueSales: overdueSales, overdueBuy: overdueBuy, months: months, series: series,
      draftSales: (S.invoices || []).filter(function (r) { return r.status === 'draft'; }).length,
      openOrders: (S.orders || []).filter(function (o) { return !/مسلم|مكتمل/.test(String(o.status || '')); }).length };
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
  function barChart(el, items) {
    var w = el.clientWidth || 300, h = el.clientHeight || 200, pad = 26;
    var max = Math.max.apply(null, items.map(function (i) { return i[1]; }).concat([1]));
    var step = (w - pad * 2) / items.length, bw = Math.min(26, step * 0.5);
    var out = '';
    for (var g = 0; g <= 3; g++) { var y = pad + (h - pad * 2) * g / 3; out += '<line x1="' + pad + '" y1="' + y + '" x2="' + (w - pad) + '" y2="' + y + '" stroke="#eeedf3"/>'; }
    items.forEach(function (it, i) {
      var bh = (it[1] / max) * (h - pad * 2), cx = pad + step * (i + 0.5);
      out += '<rect x="' + (cx - bw / 2) + '" y="' + (h - pad - bh) + '" width="' + bw + '" height="' + Math.max(1, bh) + '" rx="3" fill="var(--chart)"/>';
      out += '<text x="' + cx + '" y="' + (h - 8) + '" text-anchor="middle">' + it[0] + '</text>';
    });
    el.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">' + out + '</svg>';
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

  E.mzDashboard = function () {
    var app = document.getElementById('app'); if (!app) return;
    var D = data();
    var net = D.sales - D.opex;
    var h = new Date().getHours(), greet = h < 12 ? 'صباح الخير' : 'مساء الخير';
    var name = 'سيف';
    var company = (E.companyName && E.companyName()) || 'اسم الشركة';
    var head = function (k, t, d) { return '<div class="head"><div><p class="kicker">' + k + '</p><h3>' + t + '</h3></div><p>' + (d || '') + '</p></div>'; };
    var kpi = function (l, v, s) { return '<div class="card kpi"><span>' + l + '</span><b>' + v + '</b><small>' + (s || '') + '</small></div>'; };
    var list = function (t, rows, empty) {
      return '<div class="card list"><header><b>' + t + '</b><button data-go="invoices">عرض الكل ←</button></header>' +
        (rows.length ? rows.map(function (r) { return '<div class="row"><div>' + esc(r[0]) + '<small>متأخرة ' + r[2] + ' يوم</small></div><b>' + M(r[1]) + '</b></div>'; }).join('') : '<div class="row"><div>' + empty + '</div></div>') + '</div>';
    };
    var quick = [['doc', 'فاتورة جديدة', 'إنشاء فاتورة مبيعات'], ['chart', 'عرض سعر جديد', 'إنشاء عرض سعر'], ['wallet', 'سند جديد', 'تسجيل سند'], ['cart', 'أمر شراء جديد', 'أمر شراء'], ['users', 'العملاء', 'عرض العملاء']];

    var MODS = [['overview', 'نظرة عامة'], ['sales', 'المبيعات'], ['purchases', 'المشتريات'], ['finance', 'المالية'], ['inventory', 'المخزون']];
    var mods = '<div class="mz-mods">' + MODS.map(function (m, i) {
      return '<button class="mz-mtab' + (i === 0 ? ' on' : '') + '" data-mod="' + m[0] + '"><span class="ic">' + ic(i === 0 ? 'chart' : (i === 1 ? 'up' : (i === 2 ? 'cart' : (i === 3 ? 'wallet' : 'box'))), 13) + '</span>' + m[1] + '</button>';
    }).join('') + '</div>';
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
      + kpi('طلبات المورد', (E.store.purchaseRequests || []).length ? N(E.store.purchaseRequests.length) : '—', (E.store.purchaseRequests || []).length ? 'طلب تشغيلي' : 'لا توجد سجلات بعد')
      + kpi('مردودات المشتريات', (E.store.purchaseReturns || []).length ? N(E.store.purchaseReturns.length) : '—', (E.store.purchaseReturns || []).length ? 'مرتجع مسجل' : 'لا توجد سجلات بعد')
      + kpi('مردودات المبيعات', (E.store.salesReturns || []).length ? N(E.store.salesReturns.length) : '—', (E.store.salesReturns || []).length ? 'مرتجع مسجل' : 'لا توجد سجلات بعد')
      + kpi('الأصناف النشطة', D.items.length ? N(D.items.length) : '—', D.items.length ? 'متاحة للمعاملات' : 'لا توجد سجلات بعد')
      + kpi('العملاء', N(D.custs.length), 'سجلات أساسية')
      + kpi('المبيعات', M(D.sales), 'خلال الفترة')
      + '</div>'
      + '<div class="card"><div class="cardhead">' + ic('chart', 16) + 'الملخص المالي لمالك الشركة<span class="pill">دورة الأرباح والخسائر الذكية</span></div>'
      + '<div class="flow">'
      + '<div class="card fin"><div class="top"><span>إجمالي المبيعات</span><span class="chip">' + ic('up', 13) + '</span></div><div class="val">' + M(D.sales) + '</div></div>'
      + '<div class="card fin"><div class="top"><span>تكلفة البضاعة المباعة</span><span class="chip">' + ic('down', 13) + '</span></div><div class="val">—</div><div class="under"><em>لا توجد بيانات تكلفة بعد</em></div></div>'
      + '<div class="card fin"><div class="top"><span>مجمل الربح</span><span class="chip">' + ic('pct', 13) + '</span></div><div class="val">—</div><div class="under"><em>يحتاج بيانات التكلفة</em></div></div>'
      + '<div class="card fin"><div class="top"><span>المصروفات التشغيلية</span><span class="chip">' + ic('wallet', 13) + '</span></div><div class="val">' + (D.hasExp ? M(D.opex) : '—') + '</div>' + (D.hasExp ? '' : '<div class="under"><em>لا توجد بيانات مصروفات بعد</em></div>') + '</div>'
      + '</div>'
      + '<div class="card net"><span class="mut">صافي الربح</span><b class="nosrc">— <span style="font-size:10px">يحتاج بيانات التكلفة والمصروفات</span></b></div></div>'
      + '<div class="grid g4">'
      + kpi('الإيرادات', M(D.sales), 'خلال الفترة')
      + kpi('المصروفات', D.hasExp ? M(D.opex) : '—', D.hasExp ? '' : 'لا توجد بيانات بعد')
      + kpi('صافي الدخل', '—', 'يحتاج التكلفة والمصروفات')
      + kpi('فواتير مفتوحة', N(D.inv.length - D.paid), 'تحتاج تحصيل')
      + kpi('فواتير مسددة', N(D.paid), 'خلال الفترة')
      + kpi('فواتير متأخرة', N(D.overdueN), 'تجاوزت الاستحقاق')
      + kpi('المستحقات القائمة', M(D.recv), 'غير محصلة')
      + kpi('أوامر شراء', N(D.po.length), 'خلال الفترة')
      + '</div>'
      + head('ذكاء الأعمال', 'تقارير الأداء', 'اتجاهات ومقارنات من فواتيرك خلال آخر ستة أشهر.')
      + '<div class="grid g2">'
      + '<div class="card chart"><span class="tag">الاتجاه</span><h4>اتجاه الأعمال</h4><p class="desc">إجمالي المبيعات الشهرية.</p><div class="plot" data-chart="line"></div><div class="legend"><span><i style="background:var(--chart)"></i>المبيعات</span></div></div>'
      + '<div class="card chart"><span class="tag">التوزيع</span><h4>حالة الفواتير</h4><p class="desc">توزيع فواتير الفترة على المسدد والمتأخر والمفتوح.</p><div class="plot" data-chart="donut"></div><div class="legend"><span><i style="background:var(--chart)"></i>مسدد</span><span><i style="background:var(--chart2)"></i>مفتوح</span></div></div>'
      + '</div>'
      + '<div class="grid g2">'
      + list('مبيعات متأخرة', D.overdueSales, 'لا توجد مبيعات متأخرة في الفترة')
      + list('مشتريات متأخرة', D.overdueBuy, 'لا توجد مشتريات متأخرة في الفترة')
      + '</div>'
      + '</div>';

    app.innerHTML = html;
    var lc = app.querySelector('[data-chart=line]'); if (lc) lineChart(lc, D.months, D.series);
    var dc = app.querySelector('[data-chart=donut]'); if (dc) donut(dc, [['مسدد', D.paid], ['مفتوح', Math.max(0, D.inv.length - D.paid)]]);
    app.querySelectorAll('[data-period]').forEach(function (b) {
      b.addEventListener('click', function () { P = b.getAttribute('data-period'); E.mzDashboard(); });
    });
    app.querySelectorAll('[data-go]').forEach(function (b) {
      b.addEventListener('click', function () { if (E.mzInvoices) E.mzInvoices(); });
    });
    document.body.classList.remove('ex-noside');
  };
  E.dashboard = E.mzDashboard;
})();

/* ============================================================
   dash219.js — لوحة التحكم على دوال الداتابيز الحقيقية:
   rpc_dashboard_summary · rpc_income_statement · rpc_cash_accounts ·
   rpc_aging_report. كل رقم من السيرفر؛ وأي بانل مالوش دالة مكتوب عليه
   «لسه مش موصولة» بدل أي رقم وهمي.
   ============================================================ */
(function () {
  'use strict';

  function sb() { return window.__sb; }
  function ic(n, s) { try { return (typeof window.icon === 'function') ? window.icon(n, s) : ''; } catch (e) { return ''; } }
  function bt(label, iconName, cls, attr) {
    try { if (typeof window.btn === 'function') return window.btn(label, iconName, cls, attr); } catch (e) { }
    return '<button class="b ' + (cls || '') + '" ' + (attr || '') + '>' + (label || '') + '</button>';
  }
  function n2(v) { var n = Number(v || 0); return '<bdi dir="ltr">' + n.toLocaleString('en-US', { maximumFractionDigits: 2 }) + '</bdi>'; }
  function egp(v) { return n2(v) + ' <span class="mut" style="font-size:11px">ج.م</span>'; }
  function tx(v) { return (v === null || v === undefined || v === '') ? '—' : String(v); }
  function stat(i, c, v, l) { return '<div class="card stat"><span class="chip ' + c + '">' + ic(i, 13) + '</span><b>' + v + '</b><span class="l">' + l + '</span></div>'; }
  function head(t, s, a) { return '<div class="phead"><div class="ptitle"><div><h2>' + t + '</h2><small>' + s + '</small></div></div><div class="acts">' + (a || '') + '</div></div>'; }
  function card(title, iconName, body, src) {
    return '<div class="card"><div class="cardhead">' + ic(iconName, 14) + title +
      (src ? '<span class="mut" style="margin-inline-start:auto;font-weight:400;font-size:11px">' + src + '</span>' : '') + '</div>' + body + '</div>';
  }
  function off(title, why) {
    return '<div class="card"><div class="cardhead">' + ic('plug-zap', 14) + title +
      '<span class="tag2 orange" style="margin-inline-start:auto">لسه مش موصولة</span></div>' +
      '<div class="empty2" style="padding:22px 18px"><span class="chip">' + ic('plug-zap', 18) + '</span><b>البانل ده لسه مش موصول</b>' + why + '</div></div>';
  }
  function emptyBlock(t, d) {
    return '<div class="empty2" style="padding:22px 18px"><span class="chip">' + ic('inbox', 18) + '</span><b>' + t + '</b>' + d + '</div>';
  }
  function table(cols, rows) {
    if (!rows || !rows.length) return '';
    return '<div class="tw"><table style="width:100%"><thead><tr>' + cols.map(function (c) { return '<th>' + c[0] + '</th>'; }).join('') +
      '</tr></thead><tbody>' + rows.map(function (r) {
        return '<tr>' + cols.map(function (c) { return '<td>' + c[1](r) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>';
  }

  var S = null, IS = null, CASH = null, AGING = null, ERR = [];

  function html() {
    setTimeout(load, 30);
    return head('لوحة التحكم', 'ملخص الشهر الحالي', bt('تحديث', 'rotate-ccw', 'g', 'data-d219="refresh"')) +
      '<div class="stats" id="d219-kpi" style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px"><div class="card stat"><span class="chip violet">' + ic('activity', 13) + '</span><b>—</b><span class="l">جارٍ التحميل</span></div></div>' +
      '<div id="d219-a" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start;margin-top:12px"></div>' +
      '<div id="d219-b" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start;margin-top:12px"></div>' +
      '<div id="d219-c" style="display:grid;gap:12px;margin-top:12px"></div>';
  }

  function monthRange() {
    var t = new Date();
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return { from: t.getFullYear() + '-' + p(t.getMonth() + 1) + '-01', to: t.getFullYear() + '-' + p(t.getMonth() + 1) + '-' + p(t.getDate()) };
  }

  async function load() {
    var kpi = document.getElementById('d219-kpi');
    if (!kpi) return;
    var a = document.getElementById('d219-a'), b = document.getElementById('d219-b'), c = document.getElementById('d219-c');
    var r = monthRange();
    ERR = [];
    var res = await Promise.all([
      sb().rpc('rpc_dashboard_summary', { p_from: r.from, p_to: r.to }),
      sb().rpc('rpc_income_statement', { p_start: r.from, p_end: r.to }),
      sb().rpc('rpc_cash_accounts'),
      sb().rpc('rpc_aging_report')
    ]);
    var g = function (i) { if (res[i].error) { ERR.push(String(res[i].error.message || res[i].error).slice(0, 90)); return null; } return res[i].data || null; };
    S = g(0); IS = g(1); CASH = (g(2) || {}).totals || null; AGING = g(3);

    var sales = (S && S.sales) || {}, inv = (S && S.invoices_by_status) || {}, cnt = (S && S.counts) || {};

    kpi.innerHTML =
      stat('shopping-cart', 'violet', egp(sales.total), 'المبيعات (الشهر)') +
      stat('trending-up', 'green', egp(S ? S.net_profit : 0), 'صافي الربح') +
      stat('wallet', 'blue', egp(S ? S.receivables : 0), 'مستحق لنا') +
      stat('credit-card', 'orange', egp(S ? S.payables : 0), 'مستحق علينا') +
      stat('landmark', 'green', egp(S ? S.cash_total : (CASH ? CASH.total_balance : 0)), 'الخزينة والبنك') +
      stat('receipt', 'violet', egp((S && S.expenses || {}).total), 'المصروفات');

    a.innerHTML =
      card('حالة الفواتير', 'file-chart-column',
        '<div class="stats" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:12px 14px">' +
        stat('clock', 'orange', n2(inv.unpaid), 'غير مسددة') + stat('circle-half', 'blue', n2(inv.partial), 'مسددة جزئياً') +
        stat('circle-check', 'green', n2(inv.paid), 'مدفوعة') + stat('ban', 'red', n2(inv.voided), 'ملغاة') + '</div>') +
      card('قائمة الدخل (الشهر)', 'scale',
        '<div class="tw" style="margin:0"><table style="width:100%"><tbody>' + [
          ['إجمالي المبيعات', egp(IS ? IS.totalSales : 0)],
          ['تكلفة المبيعات', egp(IS ? IS.cogs : 0)],
          ['مجمل الربح', egp(IS ? IS.grossProfit : 0)],
          ['المصروفات التشغيلية', egp(IS ? IS.operatingExpenses : 0)],
          ['صافي الربح قبل الضريبة', egp(IS ? IS.netProfitBeforeTax : 0)],
          ['الضريبة', IS && IS.taxEnabled ? egp(IS.tax) : 'غير مفعّلة'],
          ['صافي الربح بعد الضريبة', egp(IS ? IS.netProfitAfterTax : 0)]
        ].map(function (x) { return '<tr><td style="width:55%">' + x[0] + '</td><td>' + x[1] + '</td></tr>'; }).join('') +
        '</tbody></table></div>');

    var series = (S && S.series) || [];
    b.innerHTML =
      card('المبيعات والمشتريات والمصروفات', 'chart-line',
        series.length ? table([['الفترة', function (x) { return tx(x.period); }], ['مبيعات', function (x) { return egp(x.sales); }],
          ['مشتريات', function (x) { return egp(x.purchases); }], ['مصروفات', function (x) { return egp(x.expenses); }]], series)
          : emptyBlock('لا توجد حركة', 'مفيش مبيعات ولا مشتريات في الفترة دي.')) +
      card('أفضل الأصناف', 'package',
        (S && S.top_products && S.top_products.length) ? table([
          ['الكود', function (x) { return tx(x.product_code); }], ['الصنف', function (x) { return tx(x.product_name); }],
          ['الكمية', function (x) { return n2(x.qty); }], ['الإجمالي', function (x) { return egp(x.total); }]], S.top_products)
          : emptyBlock('لا توجد مبيعات أصناف', 'مفيش صنف اتباع في الفترة دي.'));

    var overdueS = (S && S.overdue_sales) || [], overdueP = (S && S.overdue_purchase) || [];
    var lowStock = (S && S.low_stock) || [];
    var ag = AGING || {}, ct = ag.customers_totals || {}, stt = ag.suppliers_totals || {};
    var agRows = [['غير متأخر', 'not_due'], ['1–30 يوم', 'd1_30'], ['31–60 يوم', 'd31_60'], ['61–90 يوم', 'd61_90'], ['أكثر من 90 يوم', 'over_90']];
    var agingCard = card('المتأخرات بالفترات', 'clock',
      '<div class="tw" style="margin:0"><table style="width:100%"><thead><tr><th>الفترة</th><th>عملاء (مدين)</th><th>موردين (دائن)</th></tr></thead><tbody>' +
      agRows.map(function (x) { return '<tr><td>' + x[0] + '</td><td>' + egp(ct[x[1]]) + '</td><td>' + egp(stt[x[1]]) + '</td></tr>'; }).join('') +
      '<tr><td><b>الإجمالي</b></td><td><b>' + egp(ct.total) + '</b></td><td><b>' + egp(stt.total) + '</b></td></tr>' +
      '</tbody></table></div>');

    c.innerHTML =
      agingCard +
      card('المتأخرات — عملاء', 'clock',
        overdueS.length ? table([['المستند', function (x) { return tx(x.doc_number); }], ['العميل', function (x) { return tx(x.party_name); }],
          ['المتبقي', function (x) { return egp(x.remaining); }], ['أيام التأخير', function (x) { return n2(x.days_late); }]], overdueS)
          : emptyBlock('لا توجد متأخرات عملاء', 'مفيش فواتير متأخرة على العملاء.')) +
      card('المتأخرات — موردين', 'truck',
        overdueP.length ? table([['المستند', function (x) { return tx(x.doc_number); }], ['المورد', function (x) { return tx(x.party_name); }],
          ['المتبقي', function (x) { return egp(x.remaining); }], ['أيام التأخير', function (x) { return n2(x.days_late); }]], overdueP)
          : emptyBlock('لا توجد متأخرات موردين', 'مفيش فواتير متأخرة علينا.')) +
      card('الأصناف الناقصة', 'triangle-alert',
        lowStock.length ? table([['المتغير', function (x) { return tx(x.variant_code); }], ['الصنف', function (x) { return tx(x.product_name); }],
          ['الرصيد', function (x) { return n2(x.stock_qty); }], ['الحد الأدنى', function (x) { return n2(x.threshold); }]], lowStock.slice(0, 12))
          : emptyBlock('لا توجد أصناف ناقصة', 'كل الأصناف فوق الحد الأدنى.')) +
      card('العدادات', 'list',
        '<div class="stats" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:12px 14px">' +
        stat('users', 'violet', n2(cnt.customers), 'عملاء') + stat('truck', 'blue', n2(cnt.suppliers), 'موردين') +
        stat('package', 'green', n2(cnt.products), 'أصناف') + stat('boxes', 'orange', n2(cnt.variants), 'متغيرات') +
        stat('file-text', 'blue', n2(cnt.open_invoices), 'فواتير مفتوحة') + stat('clipboard-list', 'orange', n2(cnt.open_orders), 'أوامر مفتوحة') +
        stat('pen-line', 'violet', n2(cnt.draft_sales), 'مسودات بيع') + stat('pen-line', 'green', n2(cnt.draft_purchase), 'مسودات شراء') +
        '</div>') +
      (ERR.length ? '<div class="card" style="border-color:#f5c2c2"><div class="cardhead" style="color:var(--red)">' + ic('triangle-alert', 14) + 'دوال رجّعت خطأ</div><div style="padding:12px 18px;color:var(--red);font-size:12px">' + ERR.join('<br>') + '</div></div>' : '');
  }

  function apply() {
    if (typeof PAGES === 'undefined') return;
    ['dashboard', 'overview', 'home'].forEach(function (k) {
      PAGES[k] = { t: 'لوحة التحكم', sec: 'نظرة عامة', html: html };
    });
    if (!window.__d219) {
      var orig = window.openRoute;
      if (typeof orig === 'function') {
        window.__d219 = true;
        window.openRoute = function (r, t) {
          try { if ((r === 'dashboard' || r === 'overview' || r === 'home') && typeof LISTS !== 'undefined' && LISTS[r]) delete LISTS[r]; } catch (e) { }
          return orig.apply(this, arguments);
        };
      }
    }
  }

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-d219]') : null;
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    load();
  }, true);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(apply, 1400); });
  else setTimeout(apply, 1400);
  setTimeout(apply, 3700);
})();

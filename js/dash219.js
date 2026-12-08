/* ============================================================
   dash219.js — لوحة التحكم على دوال الداتابيز الحقيقية:
   rpc_cash_accounts · rpc_stock_levels · rpc_aging_report ·
   rpc_customers_list / rpc_suppliers_list / rpc_items_list (عدادات) ·
   rpc_expenses_list. أي بانل مالوش دالة = «لسه مش موصولة» مش أرقام.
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
  function stat(i, c, v, l) { return '<div class="card stat"><span class="chip ' + c + '">' + ic(i, 13) + '</span><b>' + v + '</b><span class="l">' + l + '</span></div>'; }
  function head(t, s, a) { return '<div class="phead"><div class="ptitle"><div><h2>' + t + '</h2><small>' + s + '</small></div></div><div class="acts">' + (a || '') + '</div></div>'; }
  function off(title, why) {
    return '<div class="card" style="padding:0"><div class="cardhead">' + ic('plug-zap', 14) + title +
      '<span class="tag2 orange" style="margin-inline-start:auto">لسه مش موصولة</span></div>' +
      '<div class="empty2" style="padding:26px 18px"><span class="chip">' + ic('plug-zap', 18) + '</span>' +
      '<b>البانل ده لسه مش موصول بالداتابيز</b>' + why + '</div></div>';
  }
  function card(title, iconName, body, extra) {
    return '<div class="card"><div class="cardhead">' + ic(iconName, 14) + title + (extra || '') + '</div>' + body + '</div>';
  }
  function kv(rows) {
    return '<div class="tw" style="margin:0"><table style="width:100%"><tbody>' + rows.map(function (r) {
      return '<tr><td style="width:55%">' + r[0] + '</td><td>' + r[1] + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  }
  function agingRows(t) {
    t = t || {};
    return [['غير متأخر', egp(t.not_due)], ['1–30 يوم', egp(t.d1_30)], ['31–60 يوم', egp(t.d31_60)],
      ['61–90 يوم', egp(t.d61_90)], ['أكثر من 90 يوم', egp(t.over_90)]];
  }

  var K = { cash: null, stock: null, aging: null, counts: null, exp: null, errors: [] };

  function html() {
    setTimeout(load, 30);
    return head('لوحة التحكم', 'كل الأرقام من دوال الداتابيز — واللي مش موصول مكتوب عليه كده', bt('تحديث', 'rotate-ccw', 'g', 'data-d219="refresh"')) +
      '<div class="stats" id="d219-kpi" style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px"><div class="card stat"><span class="chip violet">' + ic('activity', 13) + '</span><b>—</b><span class="l">جارٍ التحميل</span></div></div>' +
      '<div class="grid" id="d219-grid" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start"></div>' +
      '<div id="d219-rest" style="display:grid;gap:12px;margin-top:12px"></div>';
  }

  async function load() {
    var kpi = document.getElementById('d219-kpi');
    var grid = document.getElementById('d219-grid');
    var rest = document.getElementById('d219-rest');
    if (!kpi) return;
    K.errors = [];
    var res = await Promise.all([
      sb().rpc('rpc_cash_accounts'),
      sb().rpc('rpc_stock_levels'),
      sb().rpc('rpc_aging_report'),
      sb().rpc('rpc_customers_list'),
      sb().rpc('rpc_suppliers_list'),
      sb().rpc('rpc_items_list'),
      sb().rpc('rpc_expenses_list')
    ]);
    var g = function (i) { if (res[i].error) { K.errors.push(res[i].error.message || 'خطأ'); return null; } return res[i].data || {}; };
    K.cash = (g(0) || {}).totals || null;
    K.stock = (g(1) || {}).totals || null;
    K.aging = g(2);
    var cu = (g(3) || {}).total, su = (g(4) || {}).total, it = (g(5) || {}).total;
    K.exp = (g(6) || {}).totals || null;

    var errHtml = K.errors.length
      ? '<div class="card" style="border-color:#f5c2c2"><div class="cardhead" style="color:var(--red)">' + ic('triangle-alert', 14) + 'دوال رجّعت خطأ</div><div style="padding:12px 18px;color:var(--red);font-size:12px">' + K.errors.slice(0, 3).map(function (m) { return String(m); }).join('<br>') + '</div></div>'
      : '';

    kpi.innerHTML =
      stat('wallet', 'violet', K.cash ? egp(K.cash.total_balance) : '—', 'الخزينة والبنك') +
      stat('landmark', 'blue', K.cash ? egp(K.cash.bank_balance) : '—', 'البنك') +
      stat('banknote', 'green', K.cash ? egp(K.cash.cash_balance) : '—', 'الكاش') +
      stat('users', 'orange', n2(cu === null ? 0 : cu), 'العملاء') +
      stat('truck', 'violet', n2(su === null ? 0 : su), 'الموردين') +
      stat('package', 'blue', n2(it === null ? 0 : it), 'الأصناف');

    grid.innerHTML =
      card('المخزون', 'package', kv([
        ['عدد الأصناف', n2(K.stock ? K.stock.items : 0)],
        ['كمية ناقصة (صفر)', n2(K.stock ? K.stock.out_count : 0)],
        ['تحت الحد الأدنى', n2(K.stock ? K.stock.low_count : 0)],
        ['قيمة المخزون', K.stock ? egp(K.stock.value_total) : '—']
      ]), '<span class="mut" style="margin-inline-start:auto;font-weight:400;font-size:11px">rpc_stock_levels</span>') +
      card('المتأخرات', 'clock', '<div class="tw" style="margin:0"><table style="width:100%"><thead><tr><th>الفترة</th><th>عملاء (مدين)</th><th>موردين (دائن)</th></tr></thead><tbody>' +
        ['not_due', 'd1_30', 'd31_60', 'd61_90', 'over_90'].map(function (k, i) {
          var lbl = ['غير متأخر', '1–30 يوم', '31–60 يوم', '61–90 يوم', 'أكثر من 90 يوم'][i];
          var c = (K.aging && K.aging.customers_totals) || {}, s = (K.aging && K.aging.suppliers_totals) || {};
          return '<tr><td>' + lbl + '</td><td>' + egp(c[k]) + '</td><td>' + egp(s[k]) + '</td></tr>';
        }).join('') + '<tr><td><b>الإجمالي</b></td><td><b>' + egp((K.aging && K.aging.customers_totals || {}).total) + '</b></td><td><b>' + egp((K.aging && K.aging.suppliers_totals || {}).total) + '</b></td></tr>' +
        '</tbody></table></div>', '<span class="mut" style="margin-inline-start:auto;font-weight:400;font-size:11px">rpc_aging_report</span>');

    rest.innerHTML = errHtml +
      card('المصروفات', 'receipt', kv([['إجمالي المصروفات المسجلة', K.exp ? egp(K.exp.amount) : '—']]),
        '<span class="mut" style="margin-inline-start:auto;font-weight:400;font-size:11px">rpc_expenses_list</span>') +
      off('المبيعات الشهرية ويومي', 'محتاج دالة ملخص (شهري/يومي) عشان الأرقام تيجي من الداتابيز.') +
      off('أفضل الأصناف والعملاء والموردين', 'محتاج دوال top_customers_period و top_suppliers.') +
      off('حالة الفواتير', 'محتاج دالة تجميع لحالات الفواتير.');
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

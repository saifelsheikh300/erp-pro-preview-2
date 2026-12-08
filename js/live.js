/* ============================================================
   live.js — يربط واجهة سيف بالبيانات الحية.
   مفيش أي بيانات وهمية هنا. لو مفيش صفوف، الشاشة بتطلع فاضية.
   ============================================================ */
(function () {
  'use strict';
  var SB = 'https://tmeeujfsjslcbddbhgsd.supabase.co';
  var KEY = 'sb_publishable_6mFEehK4a8_kvJNXs0aNQg_W93K9-0u';
  var sb = window.supabase.createClient(SB, KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
  window.__sb = sb;

  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };

  function d(v) {
    if (!v) return '—';
    var x = new Date(v);
    if (isNaN(x)) return '—';
    return x.toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  function m(v) {
    var n = Number(v || 0);
    return '<bdi dir="ltr">' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</bdi> ج.م';
  }
  function tg(t, c) { return '<span class="tag2 ' + (c || '') + '">' + (t || '—') + '</span>'; }
  function txt(v) { return (v === null || v === undefined || v === '') ? '—' : String(v); }
  function ph(v) { return v ? '<small><bdi dir="ltr">' + v + '</bdi></small>' : ''; }
  function nameCell(n, sub) { return (n || '—') + (sub ? '<small>' + sub + '</small>' : ''); }

  var live = { customers: [], suppliers: [], invoices: [], pos: [], pinv: [], receipts: [], products: [], suppliersById: {}, months: [] };

  function q(table, params) {
    return sb.from(table).select(params.sel || '*', params.count ? { count: 'exact' } : undefined)
      .is('deleted_at', null)
      .order(params.order || 'id', { ascending: !!params.asc })
      .limit(params.limit || 1000)
      .then(function (r) {
        if (r.error) { LOAD_ERRORS.push({ fn: table, msg: r.error.message }); return []; }
        return r.data || [];
      });
  }

  function months12() {
    var out = [], now = new Date();
    for (var i = 11; i >= 0; i--) { var x = new Date(now.getFullYear(), now.getMonth() - i, 1); out.push({ y: x.getFullYear(), m: x.getMonth() }); }
    return out;
  }
  function series(rows, dateField, valField) {
    var ms = live.months, out = ms.map(function () { return 0; });
    (rows || []).forEach(function (r) {
      var dt = new Date(r[dateField] || r.created_at); if (isNaN(dt)) return;
      for (var i = 0; i < ms.length; i++) if (ms[i].y === dt.getFullYear() && ms[i].m === dt.getMonth()) { out[i] += Number(r[valField] || 0); }
    });
    return out.map(function (v) { return Math.round(v); });
  }


  async function loadUser() {
    try {
      var u = await sb.auth.getUser();
      var id = u.data && u.data.user && u.data.user.id;
      var p = await sb.from('profiles').select('full_name,username,role').eq('id', id).single();
      var st = await sb.from('settings').select('key,value');
      var company = '';
      (st.data || []).forEach(function (r) { if (/^(companyName|company_name|brandName|company)$/.test(r.key)) company = r.value; });
      window.LIVE.user = { name: (p.data && p.data.full_name) || '', company: company || '' };
      window.__authEmail = (u.data && u.data.user && u.data.user.email) || '';
      window.__profile = p.data || null; window.__userErr = (p.error && p.error.message) || null;
    } catch (e) { console.warn('user', e); }
  }

  var LOAD_ERRORS = [];
  var FN_LABEL = {
    rpc_invoices_list: 'فواتير المبيعات', rpc_purchase_orders_list: 'أوامر الشراء',
    rpc_customers_list: 'العملاء', rpc_suppliers_list: 'الموردون',
    rpc_purchase_invoices_list: 'فواتير المشتريات', rpc_purchase_receipts_list: 'إذون الاستلام',
    rpc_quotations_list: 'عروض الأسعار', rpc_sales_orders_list: 'أوامر البيع',
    rpc_items_list: 'الأصناف', rpc_expenses_list: 'المصروفات', rpc_dashboard_summary: 'لوحة التحكم'
  };
  function loadFailed() {
    var host = document.getElementById('screen');
    var box = document.getElementById('load-err');
    if (!LOAD_ERRORS.length) { if (box) box.remove(); return; }
    try { console.error('[ERP] فشل تحميل: ' + LOAD_ERRORS.map(function (e) { return e.fn + ' → ' + e.msg; }).join(' | ')); } catch (_) {}
    if (!host) { LOAD_ERRORS = []; return; }
    if (!box) { box = document.createElement('div'); box.id = 'load-err'; host.insertBefore(box, host.firstChild); }
    box.innerHTML = '<div class="card" style="margin:0 0 12px;border:1px solid #e0b4b4;background:#fdf4f4">' +
      '<div class="cardhead" style="color:#a12626">' + icon('circle-alert', 14) + 'فيه بيانات مجتش من السيرفر</div>' +
      '<div style="padding:12px 16px;font-size:12px;line-height:1.9">' +
      LOAD_ERRORS.map(function (e) {
        return '<div>• <b>' + txt(FN_LABEL[e.fn] || e.fn) + '</b>: <span class="mut">' + txt(e.msg) + '</span></div>';
      }).join('') +
      '<button class="b g" id="load-retry" style="margin-top:8px">' + icon('rotate-ccw', 13) + 'إعادة المحاولة</button></div></div>';
    var btn = document.getElementById('load-retry');
    if (btn) btn.onclick = function () {
      LOAD_ERRORS = [];
      var b2 = document.getElementById('load-err'); if (b2) b2.remove();
      loadAll().then(function () { buildData(); applyLists(); loadFailed(); });
    };
    LOAD_ERRORS = [];
  }
  function pk(o, names) {
    if (!o) return null;
    for (var i = 0; i < names.length; i++) { if (o[names[i]] != null && o[names[i]] !== '') return o[names[i]]; }
    return null;
  }
  async function rl(fn, params) {
    var prm = {}, k;
    try {
      var isLimit = /sales_orders_list|delivery_notes_list|returns_list/.test(fn);
      var base = params || {};
      for (var k in base) prm[k] = base[k];
      if (isLimit) { if (prm.p_limit == null) prm.p_limit = 200; }
      else if (prm.p_size == null) prm.p_size = 200;
      var r = await sb.rpc(fn, prm);
      if (r.error) throw r.error;
      var d = r.data || {};
      var rows = d.rows || d.orders || d.notes || d.list || [];
      live.totals = live.totals || {};
      live.totals[fn] = d.totals || { count: d.total != null ? d.total : rows.length };
      return rows;
    } catch (e) {
      var msg = (e && e.message) ? e.message : String(e);
      LOAD_ERRORS.push({ fn: fn, msg: msg });
      try { console.error('[ERP] ' + fn + ': ' + msg); } catch (_) {}
      return [];
    }
  }
  async function loadAll() {
    live.months = months12();
    var res = await Promise.all([
      rl('rpc_customers_list'),
      rl('rpc_suppliers_list'),
      rl('rpc_invoices_list'),
      rl('rpc_purchase_orders_list'),
      rl('rpc_purchase_invoices_list'),
      rl('rpc_purchase_receipts_list'),
      q('products', { order: 'id', limit: 5000 }),
      q('accounts', { order: 'code', asc: true, limit: 500 }),
      q('journal_lines', { order: 'id', limit: 5000 }),
      q('journal_headers', { order: 'entry_date', limit: 5000 })
    ]);
    live.customers = res[0]; live.suppliers = res[1]; live.invoices = res[2]; live.pos = res[3];
    live.pinv = res[4]; live.receipts = res[5]; live.products = res[6]; live.accounts = res[7]; live.jl = res[8]; live.jh = res[9] || [];
    live.headerDate = {};
    live.jh.forEach(function (h) { live.headerDate[h.id] = h.entry_date; });
    live.suppliersById = {};
    try {
      var all = await sb.from('suppliers').select('id,name');
      (all.data || []).forEach(function (s) { live.suppliersById[s.id] = s.name; });
    } catch (e) {}
    live.suppliers.forEach(function (s) { live.suppliersById[s.id] = s.name; });
    try { await loadLedger(); } catch (e) {}
    loadFailed();
  }

  /* مجاميع الدفاتر بقت من rpc_trial_balance / rpc_income_statement — مفيش جمع على journal_lines في المتصفح */
  function ledgerTotals() { return live.tbTotals || { finalDebit: 0, finalCredit: 0 }; }
  async function loadLedger() {
    try {
      var r = await sb.rpc('rpc_trial_balance', {});
      if (!r.error && r.data) live.tbTotals = r.data.totals || null;
    } catch (e) {}
  }

  var PERIOD = { kind: 'year', label: 'هذا العام', from: null, to: null };
  function rangeFor(kind) {
    var now = new Date(), y = now.getFullYear();
    if (kind === 'day') return { from: new Date(y, now.getMonth(), now.getDate(), 0, 0, 0), to: new Date(y, now.getMonth(), now.getDate(), 23, 59, 59) };
    if (kind === 'month') return { from: new Date(y, now.getMonth(), 1), to: new Date(y, now.getMonth() + 1, 0, 23, 59, 59) };
    if (kind === 'quarter') { var q = Math.floor(now.getMonth() / 3); return { from: new Date(y, q * 3, 1), to: new Date(y, q * 3 + 3, 0, 23, 59, 59) }; }
    if (kind === 'year') return { from: new Date(y, 0, 1), to: new Date(y, 11, 31, 23, 59, 59) };
    return { from: null, to: null };
  }
  function inRange(ds) {
    if (!ds) return true;
    var d = new Date(ds);
    if (isNaN(d)) return true;
    if (PERIOD.from && d < PERIOD.from) return false;
    if (PERIOD.to && d > PERIOD.to) return false;
    return true;
  }

  /* ---------- الداشبورد من الدالة (مفيش حساب في المتصفح) ---------- */
  var DASH_SEQ = 0;
  function ymd(d) {
    if (!d) return null;
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function dashRange() {
    var r = rangeFor(PERIOD.kind);
    var f = PERIOD.from || r.from || new Date(new Date().getFullYear(), 0, 1);
    var t = PERIOD.to || r.to || new Date();
    return { f: ymd(f), t: ymd(t) };
  }
  function seriesToMonths(list, key) {
    var out = (live.months || []).map(function () { return 0; });
    (list || []).forEach(function (x) {
      var per = String(x.period || x.month || x.day || '');
      var y = Number(per.slice(0, 4)), m = Number(per.slice(5, 7)) - 1;
      for (var i = 0; i < (live.months || []).length; i++) {
        if (live.months[i].y === y && live.months[i].m === m) { out[i] += Number(x[key] || 0); return; }
      }
    });
    return out.map(function (v) { return Math.round(v); });
  }
  async function refreshDash() {
    var my = ++DASH_SEQ;
    var rg = dashRange();
    var res;
    try { res = await sb.rpc('rpc_dashboard_summary', { p_from: rg.f, p_to: rg.t }); }
    catch (e) { try { console.error('[ERP] dashboard: ' + (e && e.message ? e.message : e)); } catch (_) {} return; }
    if (res.error) { try { console.error('[ERP] dashboard: ' + res.error.message); } catch (_) {} try { toast('مقدرتش أحمّل أرقام الداشبورد، جرّب تاني'); } catch (_) {} return; }
    if (my !== DASH_SEQ) return;
    var d = res.data || {};
    var D = window.LIVE;
    if (!D) return;
    live.dash = d;
    var sales = d.sales || {}, pur = d.purchases || {}, exp = d.expenses || {};
    D.fin = { sales: Math.round(Number(sales.total || 0)), cogs: Math.round(Number(sales.cogs || 0)), opex: Math.round(Number(exp.total || 0)) };
    D.netProfit = Math.round(Number(d.net_profit || 0));
    D.receivables = Math.round(Number(d.receivables || 0));
    D.payables = Math.round(Number(d.payables || 0));
    D.cashTotal = Math.round(Number(d.cash_total || 0));
    D.salesCount = Number(sales.count || 0);
    D.purchasesCount = Number(pur.count || 0);
    D.grossProfit = Math.round(Number(sales.gross_profit || 0));
    D.invStatusCounts = d.invoices_by_status || null;
    D.lowStock = d.low_stock || [];
    D.topProducts = d.top_products || [];
    if (Array.isArray(d.series) && d.series.length) {
      D.sales = seriesToMonths(d.series, 'sales');
      D.purchases = seriesToMonths(d.series, 'purchases');
      D.expenses = seriesToMonths(d.series, 'expenses');
    }
    try {
      var ir = await sb.rpc('rpc_items_list', { p_page: 1, p_size: 500 });
      if (!ir.error && ir.data) {
        var tt = ir.data.totals || {};
        var rows = ir.data.rows || [];
        var tot = Number(ir.data.total || 0);
        var outN = 0;
        if (tot <= rows.length) { rows.forEach(function (x) { if (Number(x.quantity || 0) <= 0) outN++; }); }
        live.stockTotals = { stock_value: Number(tt.stock_value || 0), count: tot, low_stock_count: Number(tt.low_stock_count || 0), out_count: outN };
      }
    } catch (e) {}
    /* مفيش نداء لـbuildData هنا: buildData بتنادي refreshDash، فالنداء العكسي بيعمل حلقة لا نهائية */
    var dc = d.counts || {};
    D.counts = {
      customers: Number(dc.customers || 0), suppliers: Number(dc.suppliers || 0),
      items: Number(dc.products || 0), draftSales: Number(dc.draft_sales || 0), draftBuy: Number(dc.draft_purchase || 0),
      materials: 0
    };
    D.openOrders = Number(dc.open_orders || 0);
    D.overdueSales = (d.overdue_sales || []).slice(0, 5).map(function (x) { return [x.party_name || '—', Math.round(Number(x.remaining || 0)), Number(x.days_late || 0)]; });
    D.overdueBuy = (d.overdue_purchase || []).slice(0, 5).map(function (x) { return [x.party_name || '—', Math.round(Number(x.remaining || 0)), Number(x.days_late || 0)]; });
    try {
      var ar = await sb.rpc('rpc_aging_report', { p_as_of: null });
      if (!ar.error && ar.data) {
        var ct = ar.data.customers_totals || {}, st = ar.data.suppliers_totals || {};
        D.aging = { labels: ['غير متأخر', '1–30 يوماً', '31–60 يوماً', '61–90 يوماً', 'أكثر من 90 يوماً'],
          ar: [Number(ct.not_due || 0), Number(ct.d1_30 || 0), Number(ct.d31_60 || 0), Number(ct.d61_90 || 0), Number(ct.over_90 || 0)],
          ap: [Number(st.not_due || 0), Number(st.d1_30 || 0), Number(st.d31_60 || 0), Number(st.d61_90 || 0), Number(st.over_90 || 0)] };
      }
    } catch (e) {}
    if (live.stockTotals && D.stock) {
      D.stock.value = Number(live.stockTotals.stock_value || 0);
      D.stock.items = Number(live.stockTotals.count || 0);
      D.stock.low = Number(live.stockTotals.low_stock_count || 0);
      D.stock.out = Number(live.stockTotals.out_count || 0);
    }
    if (window.__recalc) window.__recalc();
    /* الأرقام دي بتيجي بعد الرسم، فلازم نعيد رسم لوحة التحكم لو هي المعروضة */
    try {
      var hm = document.getElementById('home');
      if (hm && !hm.hidden) { var on = document.querySelector('.tab.on'); if (on) on.click(); }
    } catch (e) {}
  }

  function buildData() {
    var D = window.LIVE;
    var today = new Date(); today.setHours(0, 0, 0, 0);
    /* العدادات والمتأخرات بتيجي من rpc_dashboard_summary (live.dash)، مش من مصفوفة مقطوعة */
    var dash = live.dash || {};
    var dc = dash.counts || {};

    Object.assign(D, {
      counts: {
        customers: Number(dc.customers || 0), suppliers: Number(dc.suppliers || 0),
        items: Number(dc.products || 0), draftSales: Number(dc.draft_sales || 0), draftBuy: Number(dc.draft_purchase || 0),
        materials: 0
      },
      openOrders: Number(dc.open_orders || 0),
      overdueSales: (dash.overdue_sales || []).slice(0, 5).map(function (x) { return [x.party_name || '—', Math.round(Number(x.remaining || 0)), Number(x.days_late || 0)]; }),
      overdueBuy: (dash.overdue_purchase || []).slice(0, 5).map(function (x) { return [x.party_name || '—', Math.round(Number(x.remaining || 0)), Number(x.days_late || 0)]; }),
      customers: live.customers.slice(0, 5).map(function (c) { return [c.name, Math.round(Number(c.total_purchases || 0))]; }),
      suppliers: live.suppliers.slice(0, 5).map(function (s) { return [s.name, 0]; }),
      cash: [], expenses: [], salesGroups: [], buyGroups: [],
      salesStatus: [], buyStatus: [],
      aging: { labels: ['غير متأخر', '1–30 يوماً', '31–60 يوماً', '61–90 يوماً', 'أكثر من 90 يوماً'], ar: [0, 0, 0, 0, 0], ap: [0, 0, 0, 0, 0] },
      stock: { value: Number(live.stockTotals && live.stockTotals.stock_value || 0), items: Number(live.stockTotals && live.stockTotals.count || 0), low: Number(live.stockTotals && live.stockTotals.low_stock_count || 0), out: Number(live.stockTotals && live.stockTotals.out_count || 0), inQty: D.stock.inQty.map(function () { return 0; }), outQty: D.stock.outQty.map(function () { return 0; }), warehouses: [], top: [], groups: [] }
    });
    if (window.__recalc) window.__recalc();
    try { refreshDash(); } catch (e) {}
  }

  /* ---------- صفوف القوايم ---------- */
  function invStatus(i) {
    if ((i.doc_status || '') === 'voided') return tg('ملغي', '');
    if (Number(i.remaining || 0) <= 0) return tg('مدفوعة', 'green');
    var today = new Date(); today.setHours(0, 0, 0, 0);
    if (i.due_date && new Date(i.due_date) < today) return tg('متأخر السداد', 'red');
    if (Number(i.paid || 0) > 0) return tg('مسدد جزئياً', 'blue');
    return tg('غير مسدد', 'orange');
  }
  function poStatus(p) {
    if ((p.doc_status || '') === 'voided') return tg('ملغي', '');
    if (p.doc_status === 'draft') return tg('مسودة', '');
    return tg('معتمد', 'green');
  }

  function applyLists() {
    var L = (typeof LISTS !== 'undefined') ? LISTS : null; if (!L) return;

    L.customers.rows = function () {
      return live.customers.map(function (c) {
        return ['<bdi dir="ltr">' + String(c.id).slice(0, 8) + '</bdi>', txt(c.name), '—', '—', txt(c.phone), '—', '—', '—'];
      });
    };
    L.customers.stats = [['users', 'violet', live.customers.length, 'إجمالي العملاء'],
      ['circle-check', 'green', live.customers.length, 'العملاء النشطون'],
      ['building-2', 'blue', live.customers.filter(function (c) { return Number(c.order_count || 0) > 0; }).length, 'عملاء لهم تعامل'],
      ['user-check', 'orange', live.customers.filter(function (c) { return !Number(c.order_count || 0); }).length, 'بدون تعامل']];

    if (L.suppliers) {
      L.suppliers.rows = function () {
        return live.suppliers.map(function (s) {
          return [txt(s.name), txt(pk(s, ['contact', 'phone', 'contact_person', 'mobile']) || '—'),
            txt(pk(s, ['email', 'contact_email']) || '—'), m(pk(s, ['balance', 'current_balance', 'opening_balance']) || 0),
            m(pk(s, ['total_purchases', 'purchases_total']) || 0), String(pk(s, ['orders_count', 'open_orders']) || 0),
            tg('مفعّل', 'green')];
        });
      };
      var supTot = (live.totals || {})['rpc_suppliers_list'] || {};
      var supCount = supTot.count != null ? supTot.count : live.suppliers.length;
      L.suppliers.stats = [['users', 'violet', supCount, 'إجمالي الموردين'],
        ['circle-check', 'green', live.suppliers.filter(function (x) { return !Number(pk(x, ['orders_count']) || 0); }).length, 'بدون تعامل'],
        ['building-2', 'blue', live.suppliers.filter(function (x) { return Number(pk(x, ['open_orders']) || 0) > 0; }).length, 'لديهم أوامر مفتوحة'],
        ['user-check', 'orange', live.suppliers.filter(function (x) { return Number(pk(x, ['balance']) || 0) > 0; }).length, 'عليهم أرصدة']];
    }

    if (L.invoices) {
      L.invoices.addTo = 'invoices/new';
      L.invoices.rows = function () {
        return live.invoices.map(function (i) {
          return ['<bdi dir="ltr">' + txt(pk(i, ['invoice_number', 'number'])) + '</bdi>',
            nameCell(pk(i, ['customer_name', 'party_name', 'customer']), pk(i, ['customer_phone', 'party_phone'])),
            invStatus(i), txt(pk(i, ['payment_method', 'payment']) || '—'), d(pk(i, ['invoice_date', 'date'])),
            d(i.due_date), m(i.total), m(i.voided ? 0 : (pk(i, ['net_remaining', 'remaining']) || 0))];
        });
      };
      var invTot = (live.totals || {})['rpc_invoices_list'] || {};
      L.invoices.stats = [['banknote', 'violet', m(invTot.total || 0), 'إجمالي الفواتير (' + (invTot.count || 0) + ')'],
        ['file-text', 'orange', m(invTot.paid || 0), 'المحصل'],
        ['circle-alert', 'red', m(invTot.remaining || 0), 'المتبقي'],
        ['circle-check', 'green', m(invTot.credits_total || 0), 'إشعارات دائن'],
        ['rotate-ccw', 'red', m(invTot.net_remaining || 0), 'الصافي المتبقي']];
    }

    if (L['purchase-orders']) {
      L['purchase-orders'].addTo = 'purchase-orders/new';
      L['purchase-orders'].rows = function () {
        return live.pos.map(function (p) {
          return ['<bdi dir="ltr">' + txt(p.order_number) + '</bdi>', nameCell(live.suppliersById[p.supplier_id] || '—'),
            poStatus(p), d(p.order_date), d(p.due_date), m(p.total), m(p.remaining)];
        });
      };
      var poTot = (live.totals || {})['rpc_purchase_orders_list'] || {};
      L['purchase-orders'].stats = [['banknote', 'violet', m(poTot.total || 0), 'إجمالي المشتريات (' + (poTot.count || 0) + ')'],
        ['package', 'orange', m(poTot.remaining || 0), 'المتبقي'],
        ['file-text', 'blue', m(poTot.amount_paid || 0), 'المدفوع'],
        ['circle-check', 'green', (live.pos.filter(function (p) { return p.doc_status === 'posted'; }).length), 'معتمد']];
    }

    if (L['purchase-invoices']) {
      L['purchase-invoices'].rows = function () {
        return live.pinv.map(function (p) {
          return ['<bdi dir="ltr">' + txt(p.invoice_number) + '</bdi>', nameCell(live.suppliersById[p.supplier_id] || '—'),
            txt(p.supplier_invoice_number), d(p.invoice_date), d(p.due_date), m(p.total_base)];
        });
      };
    }

    if (L['receipts']) {
      L['receipts'].rows = function () {
        return live.receipts.map(function (r) {
          return ['<bdi dir="ltr">' + txt(r.receipt_number || r.id).slice(0, 18) + '</bdi>', nameCell(live.suppliersById[r.supplier_id] || '—'), d(r.receipt_date || r.created_at)];
        });
      };
    }

    /* القوايم اللي ملهاش جدول في الداتابيز: فاضية بصراحة */
    ['quotations', 'orders', 'delivery-notes', 'credit-notes', 'cash-invoice', 'sales-persons', 'sales-teams',
      'rep-expenses', 'customer-groups', 'territories', 'payment-term-rules', 'loyalty-programs', 'debit-notes', 'cash-expense',
      'stock', 'transfers', 'adjustments', 'supplier-groups', 'buy-config'].forEach(function (k) {
        if (!L[k]) return;
        L[k].rows = function () { return []; };
        if (L[k].stats) L[k].stats = L[k].stats.map(function (x) {
          var money0 = (typeof x[2] === 'string' && x[2].indexOf('ج.م') >= 0);
          return [x[0], x[1], money0 ? m(0) : 0, x[3]];
        });
      });
    try { wireExtras(); } catch (e) { console.warn('extras', e); }
    try { wireExpenses(); } catch (e) { console.warn('expenses', e); }
    try { wireRepExpenses(); } catch (e) { console.warn('repexp', e); }
    try { wireMoreLists(); } catch (e) { console.warn('morelists', e); }
    try { wireBulk(); } catch (e) { console.warn('bulk', e); }
    try { wireImport(); } catch (e) { console.warn('import', e); }
  }


  /* ---------- أزرار الشغل ---------- */
  function fieldVal(label) {
    var els = [].slice.call(document.querySelectorAll('#screen input, #screen textarea, #screen select'));
    for (var i = 0; i < els.length; i++) {
      var l = els[i].closest('label') || els[i].parentElement;
      if (l && (l.textContent || '').indexOf(label) >= 0) return (els[i].value || '').trim();
    }
    return '';
  }
  function arErr(e, fallback) {
    var msg = String((e && (e.message || e.error_description || e.details || e.hint)) || '');
    try { console.error('[ERP] ' + msg); } catch (_) {}
    if (/[\u0600-\u06FF]/.test(msg)) return msg;
    return fallback || 'حصل خطأ، جرّب تاني';
  }
  function csvText(header, rows) {
    var esc = function (v) { v = String(v == null ? '' : v).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); return '"' + v.replace(/"/g, '""') + '"'; };
    return '\ufeff' + [header.map(esc).join(',')].concat(rows.map(function (r) { return r.map(esc).join(','); })).join('\r\n');
  }
  function download(name, text) {
    var b = new Blob([text], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  /* ---------- شاشة المصروفات النقدية: جدول حقيقي من rpc_expenses_list ---------- */
  var EXP = { from: '', to: '', q: '', cat: '', rows: [], total: 0, page: 1, size: 50 };
  function expListHtml() {
    return '<div class="card" style="margin-top:14px" id="exp-card">' +
      '<div class="cardhead">' + icon('wallet', 14) + 'المصروفات المسجلة</div>' +
      '<div style="padding:12px 16px;display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end">' +
      '<label class="field2" style="min-width:150px"><span>من تاريخ</span><input class="ctl" type="date" id="exp-from"></label>' +
      '<label class="field2" style="min-width:150px"><span>إلى تاريخ</span><input class="ctl" type="date" id="exp-to"></label>' +
      '<label class="field2" style="min-width:180px"><span>بحث في المسمى</span><input class="ctl" id="exp-q" placeholder="اسم أو وصف المصروف"></label>' +
      '<label class="field2" style="min-width:150px"><span>الفئة</span><select class="ctl" id="exp-cat"><option value="">كل الفئات</option></select></label>' +
      '<button class="b p" id="exp-go">' + icon('search', 13) + 'تطبيق</button></div>' +
      '<div style="padding:0 16px 12px"><b id="exp-amount">0.00</b> <span class="mut">إجمالي المصروفات (من السيرفر)</span></div>' +
      '<div class="tw" style="margin:0"><table style="min-width:700px"><thead><tr><th>التاريخ</th><th>المسمى</th><th>الفئة</th><th>الحساب</th><th>المبلغ</th></tr></thead>' +
      '<tbody id="exp-rows"><tr><td colspan="5"><div style="padding:16px;text-align:center;color:var(--mut)">جارٍ التحميل…</div></td></tr></tbody></table></div></div>';
  }
  function expMoney(v) { return (Number(v || 0)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  async function loadExpenses() {
    var body = document.getElementById('exp-rows');
    if (!body) return;
    var prm = { p_page: 1, p_size: EXP.size };
    if (EXP.from) prm.p_from = EXP.from;
    if (EXP.to) prm.p_to = EXP.to;
    if (EXP.q) prm.p_search = EXP.q;
    if (EXP.cat) prm.p_main_category = EXP.cat;
    var res;
    try { res = await sb.rpc('rpc_expenses_list', prm); }
    catch (e) { body.innerHTML = '<tr><td colspan="5"><div style="padding:16px;text-align:center">' + arErr(e, 'مقدرتش أحمّل المصروفات، جرّب تاني') + '</div></td></tr>'; return; }
    if (res.error) { body.innerHTML = '<tr><td colspan="5"><div style="padding:16px;text-align:center">' + arErr(res.error, 'مقدرتش أحمّل المصروفات، جرّب تاني') + '</div></td></tr>'; return; }
    var dd = res.data || {};
    var rows = dd.rows || [];
    EXP.rows = rows; EXP.total = dd.total || rows.length;
    var amtEl = document.getElementById('exp-amount');
    if (amtEl) amtEl.textContent = expMoney((dd.totals && (dd.totals.amount != null ? dd.totals.amount : dd.totals.total)) || 0) + ' ج.م';
    var catSel = document.getElementById('exp-cat');
    if (catSel && catSel.options.length <= 1) {
      var cats = {};
      rows.forEach(function (r) { var c = pk(r, ['main_category', 'category', 'account_name']); if (c) cats[c] = 1; });
      Object.keys(cats).forEach(function (c) {
        var o = document.createElement('option'); o.value = c; o.textContent = c; catSel.appendChild(o);
      });
    }
    if (!rows.length) {
      body.innerHTML = '<tr><td colspan="5"><div style="padding:16px;text-align:center;color:var(--mut)">لا توجد مصروفات مسجلة</div></td></tr>';
      return;
    }
    body.innerHTML = rows.map(function (r) {
      return '<tr><td>' + d(pk(r, ['expense_date', 'date', 'created_at'])) + '</td><td>' + txt(pk(r, ['description', 'notes', 'name', 'title']) || '—') +
        '</td><td>' + txt(pk(r, ['main_category', 'category']) || '—') + '</td><td>' + txt(pk(r, ['account_name', 'payment_account', 'account']) || '—') +
        '</td><td><bdi dir="ltr">' + expMoney(pk(r, ['amount', 'total', 'value'])) + '</bdi></td></tr>';
    }).join('');
  }
  /* ---------- ربط فورم المصروف النقدي بالدوال الحقيقية ---------- */
  function ceField(label) {
    var wrap = [].slice.call(document.querySelectorAll('#screen .field, #screen .field2, #screen label'));
    for (var i = 0; i < wrap.length; i++) {
      var t = (wrap[i].textContent || '');
      if (t.indexOf(label) >= 0) {
        var c = wrap[i].querySelector('input, select, textarea');
        if (c) return c;
      }
    }
    return null;
  }
  async function ceFillCategories() {
    var sel = ceField('حساب المصروف');
    if (!sel || sel.tagName !== 'SELECT' || sel.dataset.live) return;
    try {
      var r = await sb.rpc('rpc_expense_categories', {});
      if (r.error) throw r.error;
      var rows = (r.data && r.data.rows) || [];
      if (!rows.length) return;
      sel.innerHTML = '<option value="">اختر حساباً...</option>' + rows.map(function (c) {
        var v = pk(c, ['category', 'name', 'code']) || '';
        return '<option value="' + txt(v) + '">' + txt(v) + '</option>';
      }).join('');
      sel.dataset.live = '1';
    } catch (e) { try { console.error('[ERP] expense categories: ' + (e && e.message ? e.message : e)); } catch (_) {} }
  }
  async function ceFillTreasury() {
    var sel = ceField('تم الدفع من');
    if (!sel || sel.tagName !== 'SELECT' || sel.dataset.live) return;
    try {
      var r = await sb.from('treasury_accounts').select('id,name,type,current_balance,active');
      var accs = (r.data || []).filter(function (a) { return a.active !== false; });
      if (!accs.length) return;
      sel.innerHTML = '<option value="">اختر الحساب...</option>' + accs.map(function (a) {
        return '<option value="' + a.id + '">' + txt((a.name || '') + (a.type ? ' — ' + a.type : '')) + '</option>';
      }).join('');
      sel.dataset.live = '1';
    } catch (e) { try { console.error('[ERP] treasury: ' + (e && e.message ? e.message : e)); } catch (_) {} }
  }
  async function ceSave() {
    var amountEl = ceField('المبلغ');
    var catEl = ceField('حساب المصروف');
    var payEl = ceField('تم الدفع من');
    var dateEl = ceField('التاريخ');
    var descEl = ceField('الوصف');
    var amount = Number((amountEl || {}).value || 0);
    var cat = (catEl || {}).value || '';
    var treasury = (payEl || {}).value || '';
    if (!(amount > 0)) { toast('اكتب مبلغ أكبر من صفر'); return; }
    if (!cat) { toast('اختر حساب المصروف'); return; }
    if (!treasury) { toast('اختر الحساب اللي اتدفع منه'); return; }
    var dt = (dateEl || {}).value || new Date().toISOString().slice(0, 10);
    var iso = new Date(dt + 'T12:00:00').toISOString();
    try {
      var r = await sb.rpc('rpc_add_expense', {
        p_main_category: cat,
        p_amount: amount,
        p_expense_date: iso,
        p_description: (descEl || {}).value || null,
        p_payment_method: 'نقدي',
        p_treasury_account_id: treasury,
        p_entry_date: dt
      });
      if (r.error) throw r.error;
      toast('تم تسجيل المصروف');
      if (amountEl) amountEl.value = '';
      if (descEl) descEl.value = '';
      await loadExpenses();
    } catch (e) { toast(arErr(e, 'مقدرتش أسجّل المصروف، جرّب تاني')); }
  }
  function ceWire() {
    var btn = [].slice.call(document.querySelectorAll('#screen button')).filter(function (b) {
      return (b.getAttribute('data-act') === 'expense') || /تسجيل المصروف/.test(b.textContent || '');
    })[0];
    if (!btn || btn.dataset.live) return;
    btn.dataset.live = '1';
    btn.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      ceSave();
    }, true);
  }

  function wireExpenses() {
    var ce = (typeof PAGES !== 'undefined') ? PAGES['cash-expense'] : null;
    if (!ce || ce.__wired) return;
    var orig = ce.html;
    ce.html = function () {
      var out = '';
      try { out = orig(); } catch (e) { out = ''; }
      setTimeout(function () {
        var go = document.getElementById('exp-go');
        if (go) go.onclick = function () {
          EXP.from = (document.getElementById('exp-from') || {}).value || '';
          EXP.to = (document.getElementById('exp-to') || {}).value || '';
          EXP.q = (document.getElementById('exp-q') || {}).value || '';
          EXP.cat = (document.getElementById('exp-cat') || {}).value || '';
          loadExpenses();
        };
        ceFillCategories();
        ceFillTreasury();
        ceWire();
        loadExpenses();
      }, 30);
      return out + expListHtml();
    };
    ce.__wired = 1;
  }

  /* ---------- شاشة مصروفات المناديب: قايمة + إضافة + تعديل + حذف ---------- */
  var REPX = { rows: [], reps: [], editing: null, from: '', to: '', q: '', rep: '' };
  var REPX_STATUS = ['معلق', 'معتمد', 'مرفوض', 'ملغي'];
  function repxStatusTag(s) {
    var v = String(s || 'معلق');
    if (v === 'معتمد') return tg(v, 'green');
    if (v === 'مرفوض') return tg(v, 'red');
    if (v === 'ملغي') return tg(v, '');
    return tg(v, 'orange');
  }
  function repxRepName(id) {
    for (var i = 0; i < REPX.reps.length; i++) { if (REPX.reps[i].id === id) return pk(REPX.reps[i], ['name', 'full_name', 'rep_name']) || '—'; }
    return '—';
  }
  function repxFillRepSelects() {
    var opts = (REPX.reps || []).map(function (r) { return '<option value="' + r.id + '">' + txt(pk(r, ['name', 'full_name', 'rep_name']) || '—') + '</option>'; }).join('');
    var a = document.getElementById('repx-rep');
    if (a) a.innerHTML = '<option value="">اختر المندوب...</option>' + opts;
    var b = document.getElementById('repx-filter-rep');
    if (b) b.innerHTML = '<option value="">كل المناديب</option>' + opts;
  }
  function repxHtml() {
    var repOpts = REPX.reps.map(function (r) {
      return '<option value="' + r.id + '">' + txt(pk(r, ['name', 'full_name', 'rep_name']) || '—') + '</option>';
    }).join('');
    var stOpts = REPX_STATUS.map(function (s) { return '<option value="' + s + '">' + s + '</option>'; }).join('');
    return '<div class="phead"><div class="ptitle"><h2>مصروفات المناديب</h2><small>سجل مصروفات مناديب البيع مع الإضافة والتعديل والحذف</small></div>' +
      '<button class="b p" id="repx-new">' + icon('plus', 13) + 'مصروف جديد</button></div>' +
      '<div class="card" id="repx-cards"><div style="padding:16px;color:var(--mut)">جارٍ التحميل…</div></div>' +
      '<div class="card" id="repx-form-card" style="display:none;margin-top:12px"><div class="cardhead" id="repx-form-title">مصروف جديد</div>' +
      '<div style="padding:16px"><div class="grid g2">' +
      '<label class="field2"><span>المندوب *</span><select class="ctl" id="repx-rep"><option value="">اختر المندوب...</option>' + repOpts + '</select></label>' +
      '<label class="field2"><span>المبلغ *</span><input class="ctl" type="number" min="0" step="0.01" id="repx-amount" placeholder="0.00"></label>' +
      '<label class="field2"><span>التاريخ *</span><input class="ctl" type="date" id="repx-date"></label>' +
      '<label class="field2"><span>الفئة</span><input class="ctl" id="repx-cat" placeholder="مواصلات، ضيافة..."></label>' +
      '<label class="field2"><span>الوصف</span><input class="ctl" id="repx-desc" placeholder="وصف المصروف"></label>' +
      '<label class="field2"><span>الحالة</span><select class="ctl" id="repx-status">' + stOpts + '</select></label>' +
      '</div><div style="display:flex;gap:8px;margin-top:12px">' +
      '<button class="b p" id="repx-save">حفظ</button><button class="b g" id="repx-cancel">إلغاء</button></div></div></div>' +
      '<div class="card" style="margin-top:12px"><div class="cardhead">' + icon('receipt', 14) + 'المصروفات المسجلة</div>' +
      '<div style="padding:12px 16px;display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end">' +
      '<label class="field2" style="min-width:150px"><span>من تاريخ</span><input class="ctl" type="date" id="repx-from"></label>' +
      '<label class="field2" style="min-width:150px"><span>إلى تاريخ</span><input class="ctl" type="date" id="repx-to"></label>' +
      '<label class="field2" style="min-width:170px"><span>بحث</span><input class="ctl" id="repx-q" placeholder="وصف أو فئة"></label>' +
      '<label class="field2" style="min-width:170px"><span>المندوب</span><select class="ctl" id="repx-filter-rep"><option value="">كل المناديب</option>' + repOpts + '</select></label>' +
      '<button class="b p" id="repx-go">' + icon('search', 13) + 'تطبيق</button></div>' +
      '<div class="tw" style="margin:0"><table style="min-width:760px"><thead><tr><th>التاريخ</th><th>المندوب</th><th>الفئة</th><th>الوصف</th><th>المبلغ</th><th>الحالة</th><th></th></tr></thead>' +
      '<tbody id="repx-rows"><tr><td colspan="7"><div style="padding:16px;text-align:center;color:var(--mut)">جارٍ التحميل…</div></td></tr></tbody></table></div></div>';
  }
  function repxCards(t) {
    t = t || {};
    var card = function (ic, col, val, lbl) {
      return '<div class="card stat"><span class="chip ' + col + '">' + icon(ic, 13) + '</span><b>' + val + '</b><span class="l">' + lbl + '</span></div>';
    };
    return '<div class="stats">' + card('receipt', 'violet', String(t.count || 0), 'عدد المصروفات') +
      card('banknote', 'blue', expMoney(t.amount || 0) + ' ج.م', 'الإجمالي') +
      card('circle-check', 'green', expMoney(t.approved_amount || 0) + ' ج.م', 'المعتمد') +
      card('clock', 'orange', expMoney(t.pending_amount || 0) + ' ج.م', 'المعلق') + '</div>';
  }
  async function repxLoadReps() {
    try {
      var r = await sb.rpc('rpc_sales_reps_list', { p_size: 200 });
      if (r.error) throw r.error;
      REPX.reps = (r.data && (r.data.rows || r.data.reps)) || [];
    } catch (e) { REPX.reps = []; try { console.error('[ERP] reps: ' + (e && e.message ? e.message : e)); } catch (_) {} }
  }
  async function repxLoad() {
    var tb = document.getElementById('repx-rows');
    var cardsEl = document.getElementById('repx-cards');
    if (!tb) return;
    var prm = { p_page: 1, p_size: 200 };
    if (REPX.from) prm.p_from = REPX.from;
    if (REPX.to) prm.p_to = REPX.to;
    if (REPX.q) prm.p_search = REPX.q;
    if (REPX.rep) prm.p_rep_id = REPX.rep;
    var res;
    try { res = await sb.rpc('rpc_sales_rep_expenses_list', prm); }
    catch (e) { tb.innerHTML = '<tr><td colspan="7"><div style="padding:16px;text-align:center">' + arErr(e, 'مقدرتش أحمّل المصروفات، جرّب تاني') + '</div></td></tr>'; return; }
    if (res.error) { tb.innerHTML = '<tr><td colspan="7"><div style="padding:16px;text-align:center">' + arErr(res.error, 'مقدرتش أحمّل المصروفات، جرّب تاني') + '</div></td></tr>'; return; }
    var dd = res.data || {};
    REPX.rows = dd.rows || [];
    if (cardsEl) cardsEl.innerHTML = repxCards(dd.totals || {});
    if (!REPX.rows.length) {
      tb.innerHTML = '<tr><td colspan="7"><div style="padding:16px;text-align:center;color:var(--mut)">لا توجد سجلات</div></td></tr>';
      return;
    }
    tb.innerHTML = REPX.rows.map(function (r, i) {
      return '<tr data-repx="' + i + '"><td>' + d(pk(r, ['expense_date', 'date'])) + '</td><td>' + txt(pk(r, ['rep_name', 'rep', 'full_name']) || repxRepName(pk(r, ['rep_id', 'sales_rep_id']))) +
        '</td><td>' + txt(pk(r, ['category', 'main_category']) || '—') + '</td><td>' + txt(pk(r, ['description', 'notes']) || '—') +
        '</td><td><bdi dir="ltr">' + expMoney(pk(r, ['amount', 'total'])) + '</bdi></td><td>' + repxStatusTag(pk(r, ['status', 'state'])) +
        '</td><td style="white-space:nowrap"><button class="b g sq" data-repx-edit="' + i + '">' + icon('pencil', 12) + '</button> ' +
        '<button class="b sq" data-repx-del="' + i + '">' + icon('trash-2', 12) + '</button></td></tr>';
    }).join('');
  }
  function repxFillForm(row) {
    var card = document.getElementById('repx-form-card');
    if (!card) return;
    card.style.display = '';
    document.getElementById('repx-form-title').textContent = row ? 'تعديل مصروف' : 'مصروف جديد';
    document.getElementById('repx-rep').value = row ? (pk(row, ['rep_id', 'sales_rep_id']) || '') : '';
    document.getElementById('repx-amount').value = row ? (pk(row, ['amount']) || '') : '';
    document.getElementById('repx-date').value = row ? String(pk(row, ['expense_date', 'date']) || '').slice(0, 10) : new Date().toISOString().slice(0, 10);
    document.getElementById('repx-cat').value = row ? (pk(row, ['category', 'main_category']) || '') : '';
    document.getElementById('repx-desc').value = row ? (pk(row, ['description', 'notes']) || '') : '';
    document.getElementById('repx-status').value = row ? (pk(row, ['status', 'state']) || 'معلق') : 'معلق';
    REPX.editing = row || null;
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  async function repxSave() {
    var rep = (document.getElementById('repx-rep') || {}).value || '';
    var amount = Number((document.getElementById('repx-amount') || {}).value || 0);
    var dt = (document.getElementById('repx-date') || {}).value || '';
    if (!rep) { toast('اختر المندوب الأول'); return; }
    if (!(amount > 0)) { toast('اكتب مبلغ أكبر من صفر'); return; }
    if (!dt) { toast('اختار تاريخ المصروف'); return; }
    var cat = (document.getElementById('repx-cat') || {}).value || null;
    var desc = (document.getElementById('repx-desc') || {}).value || null;
    var st = (document.getElementById('repx-status') || {}).value || 'معلق';
    try {
      var r;
      if (REPX.editing) {
        r = await sb.rpc('rpc_update_sales_rep_expense', {
          p_id: pk(REPX.editing, ['id', 'expense_id']), p_amount: amount, p_expense_date: dt,
          p_category: cat, p_description: desc, p_status: st, p_rep_id: rep
        });
      } else {
        r = await sb.rpc('rpc_add_sales_rep_expense', {
          p_rep_id: rep, p_amount: amount, p_expense_date: dt, p_category: cat, p_description: desc, p_status: st
        });
      }
      if (r.error) throw r.error;
      toast(REPX.editing ? 'تم تعديل المصروف' : 'تم تسجيل المصروف');
      REPX.editing = null;
      var card = document.getElementById('repx-form-card');
      if (card) card.style.display = 'none';
      await repxLoad();
    } catch (e) { toast(arErr(e, 'مقدرتش أحفظ المصروف، جرّب تاني')); }
  }
  async function repxDelete(row) {
    if (!confirm('تحذف المصروف ده؟')) return;
    try {
      var r = await sb.rpc('rpc_delete_sales_rep_expense', { p_id: pk(row, ['id', 'expense_id']) });
      if (r.error) throw r.error;
      toast('تم حذف المصروف');
      await repxLoad();
    } catch (e) { toast(arErr(e, 'مقدرتش أحذف المصروف، جرّب تاني')); }
  }
  function wireRepExpenses() {
    var pg = (typeof PAGES !== 'undefined') ? PAGES['rep-expenses'] : null;
    if (!pg || pg.__wired2) return;
    pg.html = function () {
      setTimeout(async function () {
        await repxLoadReps();
        repxFillRepSelects();
        var n = document.getElementById('repx-new');
        if (n) n.onclick = function () { repxFillForm(null); };
        var c = document.getElementById('repx-cancel');
        if (c) c.onclick = function () { REPX.editing = null; var card = document.getElementById('repx-form-card'); if (card) card.style.display = 'none'; };
        var s = document.getElementById('repx-save');
        if (s) s.onclick = repxSave;
        var go = document.getElementById('repx-go');
        if (go) go.onclick = function () {
          REPX.from = (document.getElementById('repx-from') || {}).value || '';
          REPX.to = (document.getElementById('repx-to') || {}).value || '';
          REPX.q = (document.getElementById('repx-q') || {}).value || '';
          REPX.rep = (document.getElementById('repx-filter-rep') || {}).value || '';
          repxLoad();
        };
        document.addEventListener('click', function (ev) {
          var t = ev.target && ev.target.closest ? ev.target : null;
          if (!t) return;
          var ed = t.closest('[data-repx-edit]');
          if (ed) { repxFillForm(REPX.rows[Number(ed.getAttribute('data-repx-edit'))]); return; }
          var dl = t.closest('[data-repx-del]');
          if (dl) { repxDelete(REPX.rows[Number(dl.getAttribute('data-repx-del'))]); return; }
        }, true);
        await repxLoad();
      }, 20);
      return repxHtml();
    };
    pg.__wired2 = 1;
  }

  /* ---------- ربط إشعارات الدائنة والمدينة والمناديب والفرق ---------- */
  async function loadMoreLists() {
    live.creditNotes = await rl('rpc_credit_notes_list');
    live.debitNotes = await rl('rpc_debit_notes_list');
    live.reps = await rl('rpc_sales_reps_list');
    live.teams = await rl('rpc_sales_teams_list');
    live.returns = await rl('rpc_sale_returns_list');
    live.supReturns = await rl('rpc_supplier_returns_list');
    live.vouchers = await rl('rpc_payment_vouchers_list');
    loadFailed();
  }
  function cnStatus(r) {
    var v = String(pk(r, ['doc_status', 'status', 'state']) || '');
    if (v === 'voided' || v === 'ملغي') return tg('ملغي', '');
    if (v === 'draft' || v === 'مسودة') return tg('مسودة', '');
    if (v === 'posted' || v === 'مرتجع' || v === 'معتمد') return tg('معتمد', 'green');
    return tg(v || '—', 'blue');
  }
  function wireMoreLists() {
    var L = (typeof LISTS !== 'undefined') ? LISTS : null;
    if (!L) return;
    if (L['credit-notes']) {
      L['credit-notes'].rows = function () {
        return (live.creditNotes || []).map(function (r) {
          return ['<bdi dir="ltr">' + txt(pk(r, ['note_number', 'credit_note_number', 'number'])) + '</bdi>',
            nameCell(pk(r, ['customer_name', 'party_name']), pk(r, ['customer_phone', 'party_phone'])),
            '<bdi dir="ltr">' + txt(pk(r, ['invoice_number', 'against_invoice', 'reference']) || '—') + '</bdi>',
            cnStatus(r), d(pk(r, ['note_date', 'date', 'created_at'])),
            m(pk(r, ['total', 'total_net', 'amount']) || 0)];
        });
      };
      var ct = (live.totals || {})['rpc_credit_notes_list'] || {};
      L['credit-notes'].stats = [['banknote', 'violet', m(ct.total || 0), 'إجمالي الإشعارات (' + (ct.count || 0) + ')'],
        ['file-text', 'orange', m(ct.total_net || 0), 'الصافي'],
        ['circle-check', 'green', m(ct.total_tax || 0), 'الضريبة']];
    }
    if (L['debit-notes']) {
      L['debit-notes'].rows = function () {
        return (live.debitNotes || []).map(function (r) {
          return ['<bdi dir="ltr">' + txt(pk(r, ['note_number', 'debit_note_number', 'number'])) + '</bdi>',
            nameCell(pk(r, ['supplier_name', 'party_name']), pk(r, ['supplier_phone', 'party_phone'])),
            '<bdi dir="ltr">' + txt(pk(r, ['invoice_number', 'against_invoice', 'reference']) || '—') + '</bdi>',
            cnStatus(r), d(pk(r, ['note_date', 'date', 'created_at'])),
            m(pk(r, ['total', 'total_net', 'amount']) || 0)];
        });
      };
      var dt = (live.totals || {})['rpc_debit_notes_list'] || {};
      L['debit-notes'].stats = [['banknote', 'violet', m(dt.total || 0), 'إجمالي الإشعارات (' + (dt.count || 0) + ')'],
        ['file-text', 'orange', m(dt.total_net || 0), 'الصافي'],
        ['circle-check', 'green', m(dt.total_tax || 0), 'الضريبة']];
    }
    if (L['sales-persons']) {
      L['sales-persons'].rows = function () {
        return (live.reps || []).map(function (r) {
          return ['<bdi dir="ltr">' + txt(pk(r, ['code', 'rep_code', 'id']) || '—') + '</bdi>',
            txt(pk(r, ['name', 'full_name', 'rep_name']) || '—'),
            txt(pk(r, ['team_name', 'team']) || '—'),
            txt(pk(r, ['rep_type', 'type']) || '—'),
            tg(pk(r, ['is_active', 'active']) === false ? 'معطل' : 'مفعّل', pk(r, ['is_active', 'active']) === false ? '' : 'green')];
        });
      };
      var rt = (live.totals || {})['rpc_sales_reps_list'] || {};
      L['sales-persons'].stats = [['users', 'violet', rt.count || 0, 'إجمالي مناديب المبيعات'],
        ['circle-check', 'green', (live.reps || []).length, 'ظاهرون'],
        ['user-check', 'blue', m(rt.target_amount || 0), 'إجمالي المستهدف']];
    }
  }

  /* ---------- التحديد المتعدد والعمليات الجماعية ---------- */
  var BULK_MAP = {
    suppliers: { entity: 'supplier', src: function () { return live.suppliers; }, del: 1 },
    customers: { entity: 'customer', src: function () { return live.customers; }, del: 1 },
    'purchase-orders': { entity: null, src: function () { return live.pos; }, del: 0 },
    invoices: { entity: null, src: function () { return live.invoices; }, del: 0, void: 1 }
  };
  function bulkRoute() {
    try { return (typeof ROUTE !== 'undefined' && ROUTE) ? String(ROUTE) : ''; } catch (e) { return ''; }
  }
  function askReasonP(title) {
    return new Promise(function (resolve) {
      try { askReason(title, function (v) { resolve(v); }); } catch (e) { resolve(null); }
    });
  }
  function bulkSelected() {
    return [].slice.call(document.querySelectorAll('#screen input[data-bulk-idx]:checked')).map(function (c) {
      return Number(c.getAttribute('data-bulk-idx'));
    });
  }
  function bulkResultCard(rows) {
    var box = document.getElementById('bulk-result');
    if (!box) return;
    var ok = rows.filter(function (r) { return r.ok; }).length;
    var bad = rows.length - ok;
    box.innerHTML = '<div class="card" style="margin-bottom:12px"><div class="cardhead">' + icon('list-checks', 14) +
      'نتيجة العملية — نجح ' + ok + ' وفشل ' + bad + '</div>' +
      '<div class="tw" style="margin:0"><table><thead><tr><th>الصف</th><th>النتيجة</th><th>السبب</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><td>' + txt(r.label || '—') + '</td><td>' + (r.ok ? tg('نجح', 'green') : tg('فشل', 'red')) +
          '</td><td>' + txt(r.error || '—') + '</td></tr>';
      }).join('') + '</tbody></table></div></div>';
  }
  async function bulkDelete(route) {
    var map = BULK_MAP[route]; if (!map || !map.entity) return;
    var idx = bulkSelected();
    if (!idx.length) { toast('حدد صفاً واحداً على الأقل'); return; }
    var src = map.src() || [];
    var ids = idx.map(function (i) { return src[i] ? pk(src[i], ['id']) : null; }).filter(Boolean);
    if (!ids.length) { toast('مفيش صفوف صالحة للحذف'); return; }
    if (!confirm('حذف ' + ids.length + ' صف؟')) return;
    try {
      var r = await sb.rpc('rpc_bulk_delete', { p_entity: map.entity, p_ids: ids });
      if (r.error) throw r.error;
      var d = r.data || {};
      var res = (d.results || []).map(function (x) {
        return { label: pk(x, ['label', 'code', 'id']) || '', ok: !!x.ok, error: x.error || '' };
      });
      bulkResultCard(res);
      await loadAll(); buildData(); applyLists();
    } catch (e) { toast(arErr(e, 'مقدرتش أحذف المحدد، جرّب تاني')); }
  }
  async function bulkVoid() {
    var idx = bulkSelected();
    if (!idx.length) { toast('حدد فاتورة واحدة على الأقل'); return; }
    var src = live.invoices || [];
    var ids = idx.map(function (i) { return src[i] ? pk(src[i], ['id']) : null; }).filter(Boolean);
    if (!ids.length) { toast('مفيش فواتير صالحة'); return; }
    var reason = await askReasonP('سبب إلغاء الفواتير المحددة');
    if (!reason) return;
    try {
      var r = await sb.rpc('rpc_bulk_void_invoices', { p_ids: ids, p_reason: reason });
      if (r.error) throw r.error;
      var d = r.data || {};
      var res = (d.results || []).map(function (x) {
        return { label: pk(x, ['invoice_number', 'label', 'id']) || '', ok: !!x.ok, error: x.error || '' };
      });
      bulkResultCard(res);
      await loadAll(); buildData(); applyLists();
    } catch (e) { toast(arErr(e, 'مقدرتش ألغي المحدد، جرّب تاني')); }
  }
  function bulkDecorate() {
    var route = bulkRoute();
    var map = BULK_MAP[route];
    if (!map) return;
    var table = document.querySelector('#screen table');
    if (!table) return;
    var thead = table.querySelector('thead tr');
    var tbody = table.querySelector('tbody');
    if (!thead || !tbody) return;
    if (!thead.querySelector('.bulk-th')) {
      var th = document.createElement('th');
      th.className = 'bulk-th';
      th.style.width = '38px';
      th.innerHTML = '<input type="checkbox" id="bulk-all" aria-label="تحديد الكل">';
      thead.insertBefore(th, thead.firstChild);
      var all = document.getElementById('bulk-all');
      if (all) all.onclick = function () {
        var on = all.checked;
        [].slice.call(tbody.querySelectorAll('input[data-bulk-idx]')).forEach(function (c) { c.checked = on; });
      };
    }
    [].slice.call(tbody.querySelectorAll('tr')).forEach(function (tr, i) {
      if (tr.querySelector('input[data-bulk-idx]')) return;
      var td = document.createElement('td');
      td.innerHTML = '<input type="checkbox" data-bulk-idx="' + i + '" aria-label="تحديد الصف">';
      tr.insertBefore(td, tr.firstChild);
    });
    if (!document.getElementById('bulk-bar')) {
      var bar = document.createElement('div');
      bar.id = 'bulk-bar';
      bar.className = 'card';
      bar.style.cssText = 'padding:10px 14px;margin-bottom:12px;display:flex;gap:8px;flex-wrap:wrap;align-items:center';
      bar.innerHTML = '<span class="mut">تحديد متعدد:</span>' +
        '<button class="b g" id="bulk-clear">إلغاء التحديد</button>' +
        (map.del ? '<button class="b" id="bulk-del" style="background:var(--red);color:#fff">حذف المحدد</button>' : '') +
        (map.void ? '<button class="b" id="bulk-void" style="background:var(--red);color:#fff">إلغاء المحدد</button>' : '');
      var host = table.closest('.tw') || table;
      host.parentNode.insertBefore(bar, host);
      var clr = document.getElementById('bulk-clear');
      if (clr) clr.onclick = function () {
        [].slice.call(document.querySelectorAll('#screen input[data-bulk-idx]')).forEach(function (c) { c.checked = false; });
        var a = document.getElementById('bulk-all'); if (a) a.checked = false;
      };
      var del = document.getElementById('bulk-del');
      if (del) del.onclick = function () { bulkDelete(bulkRoute()); };
      var vd = document.getElementById('bulk-void');
      if (vd) vd.onclick = function () { bulkVoid(); };
    }
    if (!document.getElementById('bulk-result')) {
      var res = document.createElement('div');
      res.id = 'bulk-result';
      var host2 = document.getElementById('bulk-bar');
      if (host2 && host2.parentNode) host2.parentNode.insertBefore(res, host2);
    }
  }
  function wireBulk() {
    if (window.__bulkObs) return;
    var screen = document.getElementById('screen');
    if (!screen) return;
    var t = null;
    window.__bulkObs = new MutationObserver(function () {
      if (t) clearTimeout(t);
      t = setTimeout(function () { try { bulkDecorate(); } catch (e) {} }, 120);
    });
    window.__bulkObs.observe(screen, { childList: true, subtree: true });
  }

  /* ---------- معالج الاستيراد الحقيقي ---------- */
  var IMP = { kind: 'products', rows: [], last: null };
  function impHtml() {
    return formHead('استيراد البيانات', btn('استيراد', 'upload', 'p', 'id="imp-run" style="display:none"'), 'الصق بيانات CSV أو ارفع ملف — المعاينة بتحقق من كل صف قبل الحفظ') +
      '<div class="card" style="margin-top:12px"><div class="cardhead">' + icon('upload', 14) + '1) النوع والملف</div><div style="padding:16px">' +
      '<div class="grid g2">' +
      '<label class="field2"><span>نوع البيانات</span><select class="ctl" id="imp-kind">' +
      '<option value="products">أصناف</option><option value="customers">عملاء</option><option value="suppliers">موردون</option></select></label>' +
      '<label class="field2"><span>ملف CSV</span><input class="ctl" type="file" id="imp-file" accept=".csv,text/csv"></label>' +
      '</div>' +
      '<label class="field2" style="margin-top:12px"><span>أو الصق البيانات (الصف الأول عناوين الأعمدة)</span>' +
      '<textarea class="ctl" id="imp-text" rows="7" style="font-family:monospace" placeholder="name,phone,email&#10;عميل تجريبي,01000000000,test@example.com"></textarea></label>' +
      '<div style="display:flex;gap:8px;margin-top:12px"><button class="b g" id="imp-check">' + icon('search', 13) + 'معاينة (بدون حفظ)</button>' +
      '<span class="mut" id="imp-count" style="align-self:center"></span></div></div></div>' +
      '<div id="imp-out" style="margin-top:12px"></div>';
  }
  function impParse(text) {
    var lines = String(text || '').replace(/\r/g, '').split('\n').filter(function (l) { return l.trim() !== ''; });
    if (!lines.length) return [];
    var split = function (line) {
      var out = [], cur = '', q = false;
      for (var i = 0; i < line.length; i++) {
        var ch = line[i];
        if (ch === '"') { if (q && line[i + 1] === '"') { cur += '"'; i++; } else q = !q; }
        else if (ch === ',' && !q) { out.push(cur); cur = ''; }
        else cur += ch;
      }
      out.push(cur);
      return out.map(function (s) { return s.trim(); });
    };
    var head = split(lines[0]);
    return lines.slice(1).map(function (l) {
      var cells = split(l), o = {};
      head.forEach(function (h, i) { if (h) o[h] = cells[i] != null ? cells[i] : ''; });
      return o;
    });
  }
  function impRender(res, dry) {
    var out = document.getElementById('imp-out');
    if (!out) return;
    var d = res || {};
    var errs = d.errors || [];
    var ok = d.ok;
    var head = '<div class="card"><div class="cardhead">' + icon(dry ? 'search' : 'check', 14) + (dry ? 'نتيجة المعاينة' : 'نتيجة الاستيراد') + '</div><div style="padding:14px 16px">';
    if (dry) {
      head += ok && !errs.length
        ? '<p><b>كل الصفوف سليمة (' + IMP.rows.length + ' صف) — جاهزة للاستيراد.</b></p>'
        : '<p><b>فيه ' + (d.error_count != null ? d.error_count : errs.length) + ' خطأ — مفيش أي صف هيتحفظ لحد ما تتصلح.</b></p>';
    } else {
      head += '<p><b>' + (ok ? 'تم الاستيراد' : 'الاستيراد لم يتم') + '</b>' + ' — ' + (d.imported != null ? d.imported : IMP.rows.length) + ' صف' + '</p>';
    }
    if (errs.length) {
      head += '<div class="tw" style="margin-top:8px"><table style="min-width:520px"><thead><tr><th>الصف</th><th>العمود</th><th>القيمة</th><th>الخطأ</th></tr></thead><tbody>' +
        errs.map(function (e) {
          return '<tr><td>' + txt(e.row) + '</td><td>' + txt(e.field || '—') + '</td><td>' + txt(e.value || '—') + '</td><td>' + txt(e.error || '') + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    out.innerHTML = head + '</div></div>';
    var run = document.getElementById('imp-run');
    if (run) run.style.display = (dry && ok && !errs.length && IMP.rows.length) ? '' : 'none';
  }
  async function impCall(dry) {
    var kindEl = document.getElementById('imp-kind');
    IMP.kind = kindEl ? kindEl.value : 'products';
    var txt = (document.getElementById('imp-text') || {}).value || '';
    IMP.rows = impParse(txt);
    if (!IMP.rows.length) { toast('الصق صفوفاً أولاً'); return; }
    var cnt = document.getElementById('imp-count');
    if (cnt) cnt.textContent = IMP.rows.length + ' صف';
    try {
      var r = await sb.rpc('rpc_import_master_data', { p_kind: IMP.kind, p_rows: IMP.rows, p_dry_run: !!dry });
      if (r.error) throw r.error;
      impRender(r.data, dry);
      if (!dry) { await loadAll(); buildData(); applyLists(); }
    } catch (e) { toast(arErr(e, 'مقدرتش أتحقق من البيانات، جرّب تاني')); }
  }
  function wireImport() {
    var pg = (typeof PAGES !== 'undefined') ? PAGES['import'] : null;
    if (!pg || pg.__imp) return;
    pg.html = function () {
      setTimeout(function () {
        var f = document.getElementById('imp-file');
        if (f) f.onchange = function () {
          var file = f.files && f.files[0];
          if (!file) return;
          var fr = new FileReader();
          fr.onload = function () { var t = document.getElementById('imp-text'); if (t) t.value = String(fr.result || ''); };
          fr.readAsText(file);
        };
        var c = document.getElementById('imp-check');
        if (c) c.onclick = function () { impCall(true); };
        var run = document.getElementById('imp-run');
        if (run) run.onclick = function () {
          if (!confirm('استيراد ' + IMP.rows.length + ' صف فعلياً؟')) return;
          impCall(false);
        };
      }, 30);
      return impHtml();
    };
    pg.__imp = 1;
  }

  /* ---------- شاشات التعديل: عرض سعر / أمر بيع / أمر شراء ---------- */
  var EDIT = { kind: null, id: null, header: null, items: [] };
  var EDIT_CFG = {
    quotations: {
      get: 'rpc_quotation_get', getArg: 'p_quotation_id', upd: 'rpc_update_quotation', idArg: 'p_quotation_id', dateArg: 'p_quotation_date',
      title: 'تعديل عرض السعر', party: 'party_name', partyLbl: 'اسم العميل', phone: 'party_phone', dateF: 'quotation_date', dateLbl: 'تاريخ العرض',
      extra: [['valid_till', 'صالح حتى', 'date'], ['discount', 'الخصم', 'number']]
    },
    orders: {
      get: 'rpc_sales_order_get', getArg: 'p_order_id', upd: 'rpc_update_sales_order', idArg: 'p_order_id', dateArg: null,
      title: 'تعديل أمر البيع', party: 'customer_name', partyLbl: 'اسم العميل', phone: 'customer_phone', dateF: 'order_date', dateLbl: 'تاريخ الأمر',
      extra: [['discount', 'الخصم', 'number']]
    },
    'purchase-orders': {
      get: 'rpc_purchase_order_get', getArg: 'p_order_id', upd: 'rpc_update_purchase_order', idArg: 'p_order_id', dateArg: 'p_order_date',
      title: 'تعديل أمر الشراء', party: null, partyLbl: null, phone: null, dateF: 'order_date', dateLbl: 'تاريخ الأمر',
      extra: [['due_date', 'تاريخ الاستحقاق', 'date']]
    }
  };
  function editItemRows(items) {
    if (!items || !items.length) return invLineRow();
    return items.map(function (it) {
      var vid = pk(it, ['variant_id', 'variantId', 'item_id']) || '';
      var qty = pk(it, ['qty', 'quantity', 'qtyEntered']) || 0;
      var price = pk(it, ['unit_price', 'unitPrice', 'price', 'rate']) || 0;
      return '<tr><td style="min-width:300px"><select class="ctl" data-item style="min-width:290px;max-width:100%">' +
        itemOptions() .replace('<option value="' + vid + '"', '<option value="' + vid + '" selected') + '</select></td>' +
        '<td><input class="ctl" type="number" min="0" step="0.01" value="' + qty + '" data-qty></td>' +
        '<td><input class="ctl" type="number" min="0" step="0.01" value="' + price + '" data-price></td>' +
        '<td data-lt><bdi dir="ltr">' + expMoney(qty * price) + '</bdi></td>' +
        '<td><button class="b sq" data-act="rm" aria-label="حذف البند">✕</button></td></tr>';
    }).join('');
  }
  function editHtml() {
    var c = EDIT_CFG[EDIT.kind] || {};
    var h = EDIT.header || {};
    var extra = (c.extra || []).map(function (f) {
      var v = pk(h, [f[0]]) != null ? pk(h, [f[0]]) : '';
      if (f[2] === 'date') v = String(v).slice(0, 10);
      return '<label class="field2"><span>' + f[1] + '</span><input class="ctl" type="' + f[2] + '" value="' + txt(v) + '" data-f="' + f[0] + '"></label>';
    }).join('');
    var party = c.party ? '<label class="field2"><span>' + c.partyLbl + ' *</span><input class="ctl" value="' + txt(pk(h, [c.party]) || '') + '" data-f="' + c.party + '"></label>' +
      '<label class="field2"><span>التليفون</span><input class="ctl" value="' + txt(pk(h, [c.phone]) || '') + '" data-f="' + c.phone + '"></label>' : '';
    var dateVal = String(pk(h, [c.dateF]) || '').slice(0, 10);
    return formHead(c.title, btn('حفظ التعديل', 'save', 'p', 'data-act="save"'), 'الملاحظات تُحفظ كما هي — أي رفض من السيرفر يظهر بنصه') +
      '<div class="card" style="margin-top:12px"><div class="cardhead">' + icon('file-text', 14) + 'بيانات المستند</div><div style="padding:16px"><div class="grid g2">' +
      party +
      '<label class="field2"><span>' + c.dateLbl + '</span><input class="ctl" type="date" value="' + dateVal + '" data-f="' + c.dateF + '"></label>' +
      extra +
      '<label class="field2"><span>ملاحظات</span><input class="ctl" value="' + txt(pk(h, ['notes']) || '') + '" data-f="notes"></label>' +
      '</div></div></div>' +
      '<div class="card" style="margin-top:12px"><div class="cardhead">' + icon('boxes', 14) + 'البنود</div>' +
      '<div class="tw" style="margin:0"><table style="min-width:660px"><thead><tr><th style="width:46%">الصنف</th><th>الكمية</th><th>سعر الوحدة</th><th>المجموع</th><th></th></tr></thead>' +
      '<tbody id="inv-lines">' + editItemRows(EDIT.items) + '</tbody></table></div>' +
      '<div style="padding:12px 16px"><button class="b g" data-act="addline">' + icon('plus', 13) + 'إضافة بند</button></div></div>' +
      '<div class="card" style="margin-top:12px"><div style="padding:16px"><b id="inv-total">0.00</b> <span class="mut">إجمالي البنود (السيرفر بيحسب النهائي)</span></div></div>';
  }
  async function openEditDoc(kind, id) {
    var c = EDIT_CFG[kind];
    if (!c) { toast('التعديل مش مدعوم للمستند ده'); return; }
    try {
      var args = {}; args[c.getArg] = id;
      var r = await sb.rpc(c.get, args);
      if (r.error) throw r.error;
      var d = r.data || {};
      var header = d.header || d.quotation || d.order || d.purchase_order || (Array.isArray(d) ? d[0] : d);
      var items = d.items || d.lines || (header && (header.items || header.lines)) || [];
      EDIT = { kind: kind, id: id, header: header || {}, items: items || [] };
      window.__EDIT = { kind: EDIT.kind, id: EDIT.id, items: EDIT.items.length };
      if (openRouteRaw) openRouteRaw('__edit'); else openRoute('__edit');
      setTimeout(recalcInv, 60);
    } catch (e) { toast(arErr(e, 'مقدرتش أفتح المستند للتعديل، جرّب تاني')); }
  }
  async function saveEdit() {
    window.__EDIT = { kind: EDIT.kind, id: EDIT.id, items: (EDIT.items || []).length };
    var c = EDIT_CFG[EDIT.kind];
    if (!c) { try { console.warn('[ERP] no edit cfg for ' + EDIT.kind); } catch (e) {} return; }
    var val = function (k) { var el = document.querySelector('#screen [data-f="' + k + '"]'); return el ? String(el.value || '').trim() : ''; };
    var rows = [].slice.call(document.querySelectorAll('#inv-lines tr'));
    var lines = [];
    rows.forEach(function (tr) {
      var sel = tr.querySelector('[data-item]');
      var v = sel ? sel.value : '';
      if (!v) return;
      var pr = Number((tr.querySelector('input[data-price]') || {}).value || 0);
      lines.push({
        variant_id: v,
        qty: Number((tr.querySelector('input[data-qty]') || {}).value || 0),
        price: pr,
        unit_price: pr,
        discount: 0
      });
    });
    var args = {};
    args[c.idArg] = EDIT.id;
    args.p_lines = lines;
    args.p_notes = val('notes') || null;
    if (c.party) { args['p_' + c.party] = val(c.party) || null; if (c.phone) args['p_' + c.phone] = val(c.phone) || null; }
    if (c.dateArg) { var dv = val(c.dateF); args[c.dateArg] = dv === '' ? null : dv; }
    (c.extra || []).forEach(function (f) {
      var v = val(f[0]);
      args['p_' + f[0]] = v === '' ? null : (f[2] === 'number' ? Number(v) : v);
    });
    if (EDIT.kind !== 'quotations') {
      var wh = pk(EDIT.header, ['warehouse_id']);
      if (wh) args.p_warehouse_id = wh;
    }
    if (EDIT.kind === 'quotations') {
      var sid = pk(EDIT.header, ['supplier_id']);
      if (sid) args.p_supplier_id = sid;
      var whq = pk(EDIT.header, ['warehouse_id']);
      if (whq) args.p_warehouse_id = whq;
    }
    try {
      var r = await sb.rpc(c.upd, args);
      if (r.error) throw r.error;
      toast('تم حفظ التعديل');
      await loadAll(); await loadDocs(); buildData(); applyLists();
      if (openRouteRaw) openRouteRaw(EDIT.kind); else openRoute(EDIT.kind);
    } catch (e) { toast(arErr(e, 'مقدرتش أحفظ التعديل، جرّب تاني')); }
  }

  function wirePeriod() {
    var seg = document.getElementById('seg');
    if (!seg || seg.dataset.wired) return;
    seg.dataset.wired = '1';
    [].slice.call(seg.querySelectorAll('button')).forEach(function (b) {
      b.addEventListener('click', function () {
        var t = (b.textContent || '').trim();
        var kind = t.indexOf('اليوم') >= 0 ? 'day' : t.indexOf('شهر') >= 0 ? 'month' : t.indexOf('ربع') >= 0 ? 'quarter' : t.indexOf('عام') >= 0 ? 'year' : 'custom';
        if (kind === 'custom') { askCustom(b); return; }
        var r = rangeFor(kind);
        PERIOD = { kind: kind, label: t, from: r.from, to: r.to };
        buildData(); rerender();
        toast('الفترة: ' + t);
      });
    });
  }
  function askCustom(b) {
    var html = '<div class="ttl">فترة مخصصة</div>' +
      '<label class="field"><span>من تاريخ</span><input type="date" id="pf-from"></label>' +
      '<label class="field"><span>إلى تاريخ</span><input type="date" id="pf-to"></label>' +
      '<button class="b p" id="pf-go" style="width:100%">تطبيق</button>';
    popover(b, html);
    var go = document.getElementById('pf-go');
    if (go) go.onclick = function () {
      var f = document.getElementById('pf-from').value, t = document.getElementById('pf-to').value;
      if (!f || !t) { toast('اختار التاريخين'); return; }
      PERIOD = { kind: 'custom', label: 'مخصص', from: new Date(f + 'T00:00:00'), to: new Date(t + 'T23:59:59') };
      buildData(); rerender();
      toast('الفترة: من ' + f + ' إلى ' + t);
    };
  }

  function wireActions() {
    if (typeof ACT === 'undefined') return;
    ACT.export = function () {
      if (typeof L === 'undefined' || !L) return;
      var rows = L.rows || [];
      var head = L.d.cols.map(function (c) { return c[0]; });
      var clean = function (v) {
        var t = String(v == null ? '' : v).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        return t;
      };
      var toNum = function (t) {
        var s = t.replace(/ج\.م/g, '').replace(/\u00a0/g, '').replace(/,/g, '').trim();
        if (s === '' || s === '—' || s === '-') return null;
        return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : null;
      };
      var aoa = [head];
      rows.forEach(function (r) {
        aoa.push(r.map(function (cell) {
          var t = clean(cell);
          var n = toNum(t);
          return n === null ? t : n;
        }));
      });
      var wb = XLSX.utils.book_new();
      var ws = XLSX.utils.aoa_to_sheet(aoa);
      ws['!cols'] = head.map(function (h, i) {
        var w = 12;
        aoa.forEach(function (row) { var l = String(row[i] == null ? '' : row[i]).length; if (l > w) w = l; });
        return { wch: Math.min(40, w + 2) };
      });
      wb.Workbook = { Views: [{ RTL: true }] };
      XLSX.utils.book_append_sheet(wb, ws, (L.d.t || 'ورقة').slice(0, 28));
      XLSX.writeFile(wb, (L.d.t || 'export') + '.xlsx');
      toast('تم تصدير ' + rows.length + ' صف إلى Excel');
    };
    ACT.save = async function () {
      try {
        if (typeof ROUTE !== 'undefined' && ROUTE === 'customers/new') {
          var name = fieldVal('اسم الشركة') || fieldVal('الاسم الأول');
          if (!name) { toast('اكتب اسم العميل الأول'); return; }
          var phone = fieldVal('رقم الموبايل') || fieldVal('الهاتف');
          var addr = fieldVal('العنوان');
          var ins = await sb.rpc('rpc_add_customer', { p_name: name, p_phone: phone || null, p_address: addr || null, p_credit_limit: 0, p_price_list_id: null });
          if (ins.error) throw ins.error;
          toast('تم حفظ العميل');
          await loadAll(); buildData(); applyLists(); openRoute('customers');
          return;
        }
        if (typeof ROUTE !== 'undefined' && ROUTE === 'invoices/new') { await saveInvoice(); return; }
        if (typeof ROUTE !== 'undefined' && ROUTE === 'purchase-orders/new') { await savePO(); return; }
        if (typeof ROUTE !== 'undefined' && ROUTE === '__edit') { await saveEdit(); return; }
        toast('حفظ هذه الشاشة لسه مش موصول');
      } catch (e) { toast(arErr(e, 'مقدرتش أحفظ، جرّب تاني')); }
    };
  }

  function fillVars() {
    $$('[data-var]').forEach(function (e) {
      try {
        var v = e.dataset.var.split('.').reduce(function (o, k) { return o ? o[k] : ''; }, window.LIVE);
        e.textContent = (v === undefined || v === null) ? '' : v;
      } catch (err) {}
    });
  }

  function rerender() {
    try {
      fillVars();
      var route = (typeof ROUTE !== 'undefined') ? ROUTE : '';
      if (route && typeof LISTS !== 'undefined' && LISTS[route] && $('#tbl')) { table(); return; }
      var cur = (typeof current === 'string') ? current : 'overview';
      show(cur);
    } catch (e) { console.warn('rerender', e); }
  }

  /* ---------- بوابة الدخول ---------- */
  function gate(msg) {
    if ($('#live-gate')) return;
    var app = document.getElementById('app');
    if (app) app.style.display = 'none';
    var el = document.createElement('div');
    el.id = 'live-gate';
    el.setAttribute('dir', 'rtl');
    el.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:var(--side,#f7f6fb);padding:20px';
    el.innerHTML = '<div class="card" style="width:min(392px,100%);padding:26px 24px;display:flex;flex-direction:column;gap:14px">' +
      '<div style="display:flex;align-items:center;gap:11px">' +
        '<span style="width:40px;height:40px;border-radius:12px;background:var(--pri);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;flex:none">ERP</span>' +
        '<div><div style="font-size:15px;font-weight:700">تسجيل الدخول</div>' +
        '<div class="mut" style="font-size:11px">' + (msg || 'ادخل ببيانات حسابك لعرض بيانات شركتك.') + '</div></div>' +
      '</div>' +
      '<div class="field2"><label for="lg-u">اسم المستخدم</label><input class="ctl" id="lg-u" autocomplete="username" placeholder="saif"></div>' +
      '<div class="field2"><label for="lg-p">كلمة المرور</label><input class="ctl" id="lg-p" type="password" autocomplete="current-password" placeholder="••••••••"></div>' +
      '<div id="lg-err" style="color:var(--red);font-size:11px;min-height:14px"></div>' +
      '<button class="b p" id="lg-go" style="height:36px">دخول</button>' +
      '<div class="mut" style="font-size:10px;text-align:center">البيانات بتقرأ من حسابك على السيرفر</div></div>';
    document.body.appendChild(el);
    $('#lg-go').onclick = async function () {
      var u = $('#lg-u').value.trim(), p = $('#lg-p').value;
      if (!u || !p) { $('#lg-err').textContent = 'اكتب اليوزر وكلمة المرور'; return; }
      $('#lg-go').disabled = true; $('#lg-err').textContent = '';
      var email = u.indexOf('@') > 0 ? u : u + '@erp-pro.local';
      var r = await sb.auth.signInWithPassword({ email: email, password: p });
      if (r.error) {
        var lk = await sb.rpc('rpc_get_email_by_username', { p_username: u });
        if (!lk.error && lk.data) r = await sb.auth.signInWithPassword({ email: lk.data, password: p });
      }
      if (r.error) { $('#lg-err').textContent = 'اليوزر أو كلمة المرور غلط'; $('#lg-go').disabled = false; return; }
      el.remove();
      if (app) app.style.display = '';
      boot();
    };
    $('#lg-p').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#lg-go').click(); });
  }

  async function boot() {
    var s = await sb.auth.getSession();
    if (!s.data || !s.data.session) { gate(); return; }
    try {
      await loadUser();
      await loadAll();
      await loadDocs();
      await loadItems();
      buildData();
      applyLists();
      wireActions();
      wireAccount();
      wirePeriod();
      rerender();
      window.__liveOk = true;
    } catch (e) {
      console.error('live load failed', e);
      var t = document.createElement('div');
      t.style.cssText = 'position:fixed;inset-inline:0;bottom:0;z-index:9998;background:#fee;color:#900;padding:8px 14px;font-size:12px';
      t.textContent = arErr(e, 'مقدرتش أحمّل البيانات، جرّب تاني');
      document.body.appendChild(t);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  /* ================= شاشة تفاصيل السجل ================= */
  var RECS = {};
  var DETAIL = { key: '', rec: null };
  var openRouteRaw = null;
  var wired = { detail: false, pages: false };

  function pick(o, keys) {
    for (var i = 0; i < keys.length; i++) { var k = keys[i]; if (o[k] !== undefined && o[k] !== null && o[k] !== '') return o[k]; }
    return '';
  }
  function moneyOf(v) { return (v === '' || v === null || v === undefined) ? '—' : m(v); }
  function numOf(v) { return Number(v || 0); }
  function sumBy(arr, keys) { return (arr || []).reduce(function (s, o) { return s + numOf(pick(o, keys)); }, 0); }

  var DFIELDS = {
    customers: [['name', 'الاسم'], ['phone', 'الموبايل'], ['address', 'العنوان'], ['credit_limit', 'حد الائتمان', 'money'], ['order_count', 'عدد الأوامر'], ['total_purchases', 'إجمالي المشتريات', 'money'], ['notes', 'ملاحظات']],
    suppliers: [['name', 'الاسم'], ['contact', 'جهة الاتصال'], ['notes', 'ملاحظات']],
    invoices: [['invoice_number', 'رقم الفاتورة'], ['customer_name', 'العميل'], ['customer_phone', 'موبايل العميل'], ['invoice_date', 'تاريخ الفاتورة', 'date'], ['due_date', 'تاريخ الاستحقاق', 'date'], ['total', 'الإجمالي', 'money'], ['paid', 'المسدد', 'money'], ['remaining', 'المتبقي', 'money'], ['doc_status', 'الحالة', 'status']],
    'purchase-orders': [['order_number', 'رقم الأمر'], ['supplier', 'المورد'], ['order_date', 'تاريخ الأمر', 'date'], ['due_date', 'تاريخ الاستحقاق', 'date'], ['total', 'الإجمالي', 'money'], ['remaining', 'المتبقي', 'money'], ['doc_status', 'الحالة', 'status']],
    'purchase-invoices': [['invoice_number', 'رقم الفاتورة'], ['supplier', 'المورد'], ['supplier_invoice_number', 'رقم فاتورة المورد'], ['invoice_date', 'التاريخ', 'date'], ['due_date', 'الاستحقاق', 'date'], ['total_base', 'الإجمالي', 'money']],
    receipts: [['receipt_number', 'رقم الإذن'], ['supplier', 'المورد'], ['receipt_date', 'التاريخ', 'date']]
  };
  var DLABEL = { invoices: 'فاتورة مبيعات', 'purchase-orders': 'أمر شراء', 'purchase-invoices': 'فاتورة مشتريات', receipts: 'إذن استلام', customers: 'عميل', suppliers: 'مورد' };

  function dval(v, kind) {
    if (v === null || v === undefined || v === '') return '—';
    if (kind === 'money') return m(v);
    if (kind === 'date') return d(v);
    if (kind === 'status') return tg(v);
    return txt(v);
  }
  function docNo(key, r) {
    return String(pick(r, ['invoice_number', 'order_number', 'receipt_number', 'quotation_number', 'name']) || '');
  }
  function detailHtml() {
    var key = DETAIL.key, r = DETAIL.rec || {};
    var f = DFIELDS[key] || [];
    var no = docNo(key, r);
    var isDoc = !!GETTERS[key];
    var title = (isDoc && DLABEL[key] ? DLABEL[key] + ' ' : '') + (no ? '<bdi dir="ltr">' + no + '</bdi>' : '');
    var cells = f.filter(function (x) { return r[x[0]] !== undefined; }).map(function (x) {
      return '<div class="field2"><label>' + x[1] + '</label><div style="font-size:12.5px;font-weight:600;padding-top:2px">' + dval(r[x[0]], x[2]) + '</div></div>';
    }).join('');
    var stats = '';
    if (key === 'invoices' || key === 'purchase-orders') {
      stats = '<div class="stats">' +
        '<div class="card stat"><span class="chip violet">' + icon('banknote', 13) + '</span><b>' + moneyOf(r.total) + '</b><span class="l">الإجمالي</span></div>' +
        '<div class="card stat"><span class="chip green">' + icon('circle-check', 13) + '</span><b>' + moneyOf(r.paid) + '</b><span class="l">المسدد</span></div>' +
        '<div class="card stat"><span class="chip orange">' + icon('clock', 13) + '</span><b>' + moneyOf(r.net_remaining != null ? r.net_remaining : r.remaining) + '</b><span class="l">المتبقي</span></div>' +
        '<div class="card stat"><span class="chip">' + icon('file-text', 13) + '</span><b>' + dval(r.doc_status, 'status') + '</b><span class="l">الحالة</span></div></div>';
    } else if (key === 'purchase-invoices') {
      stats = '<div class="stats"><div class="card stat"><span class="chip violet">' + icon('banknote', 13) + '</span><b>' + moneyOf(r.total_base) + '</b><span class="l">الإجمالي</span></div></div>';
    }
    var entries = relatedEntries(no);
    var acts = '';
    if (key === 'invoices' || key === 'purchase-orders') acts = btn('إلغاء المستند', 'ban', 'g', 'data-void="' + key + '"');
    if (key === 'quotations' || key === 'orders' || key === 'purchase-orders') acts = btn('تعديل', 'pencil', 'p', 'data-edit-doc="' + key + '"') + acts;
    if (isDoc) acts = btn('طباعة', 'printer', 'g', 'data-print="1"') + acts;
    return formHead(title, acts, '') + stats +
      '<div class="card" style="margin-top:12px"><div class="cardhead">' + icon('file-text', 14) + 'بيانات السجل</div>' +
      '<div style="padding:16px"><div class="grid g3">' + (cells || '<div class="mut">لا توجد حقول معروضة</div>') + '</div></div></div>' +
      entries + (isDoc ? itemsTable(FULL && FULL.key === key && FULL.id === r.id ? FULL.items : null) : '');
  }
  function relatedEntries(no) {
    if (!no) return '';
    var hs = (live.jh || []).filter(function (h) { return (String(h.reference || '') + ' ' + String(h.description || '')).indexOf(no) >= 0; });
    if (!hs.length) return '';
    var ids = {}; hs.forEach(function (h) { ids[h.id] = h; });
    var lines = (live.jl || []).filter(function (l) { return ids[l.header_id]; });
    if (!lines.length) return '';
    var accById = {}; (live.accounts || []).forEach(function (a) { accById[a.id] = a.code + ' — ' + a.name; });
    var body = lines.map(function (l) {
      return '<tr><td class="k">' + txt(ids[l.header_id].entry_number) + '</td><td>' + d(ids[l.header_id].entry_date) + '</td><td>' + txt(accById[l.account_id] || '—') + '</td><td>' + m(l.debit) + '</td><td>' + m(l.credit) + '</td></tr>';
    }).join('');
    return '<div class="card" style="margin-top:12px"><div class="cardhead">' + icon('landmark', 14) + 'القيد المحاسبي المرتبط</div>' +
      '<div class="tw" style="margin:0"><table><thead><tr><th>القيد</th><th>التاريخ</th><th>الحساب</th><th>مدين</th><th>دائن</th></tr></thead><tbody>' + body + '</tbody></table></div></div>';
  }
  var GETTERS = {
    quotations: ['rpc_quotation_get', 'p_quotation_id', 'header'],
    orders: ['rpc_sales_order_get', 'p_order_id', 'order'],
    'delivery-notes': ['rpc_delivery_note_get', 'p_note_id', 'note'],
    invoices: ['rpc_get_invoice_details', 'p_invoice_id', 'invoice'],
    'purchase-orders': ['rpc_purchase_order_get', 'p_order_id', 'order'],
    'purchase-invoices': ['rpc_purchase_invoice_get', 'p_invoice_id', 'invoice'],
    receipts: ['rpc_purchase_receipt_get', 'p_receipt_id', 'receipt']
  };
  var FULL = null;
  var ITEM_LABEL = { name: 'الصنف', item_name: 'الصنف', product_name: 'الصنف', productName: 'الصنف', itemName: 'الصنف', variantName: 'المتغير', variantCode: 'كود الصنف', itemCode: 'الكود', lineTotal: 'المجموع', unitPrice: 'السعر', quantity: 'الكمية', discountAmount: 'الخصم', taxAmount: 'الضريبة', unitName: 'الوحدة', description: 'البيان', qty: 'الكمية', quantity: 'الكمية', price: 'السعر', unit_price: 'السعر', rate: 'السعر', total: 'المجموع', line_total: 'المجموع', amount: 'المبلغ', discount: 'الخصم', discount_amount: 'الخصم', tax: 'الضريبة', tax_amount: 'الضريبة', uom: 'الوحدة', code: 'الكود', item_code: 'الكود', sku: 'الكود', note: 'ملاحظة' };
  var ITEM_SKIP = ['id', 'created_at', 'updated_at', 'deleted_at', 'company_id', 'branch_id', 'header_id', 'doc_id', 'invoice_id', 'order_id', 'note_id', 'quotation_id', 'receipt_id', 'sales_order_id', 'purchase_order_id', 'variant_id', 'product_id', 'tax_id', 'line_no', 'item_id'];
  function num2(v) { var n = Number(v); return isNaN(n) ? txt(v) : '<bdi dir="ltr">' + n.toLocaleString('en-US', { maximumFractionDigits: 2 }) + '</bdi>'; }
  function itemsTable(items) {
    var head = '<div class="card" style="margin-top:12px"><div class="cardhead">' + icon('boxes', 14) + 'بنود المستند</div>';
    if (!items || !items.length) return head + '<div style="padding:16px;text-align:center;color:var(--mut)">لا توجد بنود مسجلة على هذا المستند</div></div>';
    var keys = [];
    items.forEach(function (it) { Object.keys(it || {}).forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); }); });
    keys = keys.filter(function (k) { return ITEM_SKIP.indexOf(k) < 0; });
    var th = keys.map(function (k) { return '<th>' + (ITEM_LABEL[k] || k) + '</th>'; }).join('');
    var body = items.map(function (it) {
      return '<tr>' + keys.map(function (k) {
        var v = it[k];
        if (v === null || v === undefined || v === '') return '<td>—</td>';
        if (typeof v === 'number' || /^-?\d+(\.\d+)?$/.test(String(v))) return '<td>' + num2(v) + '</td>';
        return '<td>' + txt(v) + '</td>';
      }).join('') + '</tr>';
    }).join('');
    return head + '<div class="tw" style="margin:0"><table><thead><tr>' + th + '</tr></thead><tbody>' + body + '</tbody></table></div></div>';
  }
  async function loadFull(key, rec) {
    var g = GETTERS[key];
    if (!g || !rec || !rec.id) return;
    try {
      var args = {}; args[g[1]] = rec.id;
      var r = await sb.rpc(g[0], args);
      if (r.error) return;
      var d = r.data || {};
      FULL = { key: key, id: rec.id, header: d[g[2]] || d.header || d.invoice || d.order || d.note || d.receipt || null, items: d.items || [] };
      if (DETAIL.key === key && DETAIL.rec && DETAIL.rec.id === rec.id && typeof ROUTE !== 'undefined' && ROUTE === '__detail' && openRouteRaw) openRouteRaw('__detail');
    } catch (e) { console.warn('loadFull', e); }
  }

  function openDetail(key, rec) {
    DETAIL = { key: key, rec: rec };
    var P = PAGES['__detail'];
    var no = docNo(key, rec);
    P.t = no || ((LISTS[key] && LISTS[key].t) || 'تفاصيل');
    P.up = key;
    P.sec = (LISTS[key] && LISTS[key].sec) || 'المبيعات';
    if (openRouteRaw) openRouteRaw('__detail'); else openRoute('__detail');
    loadFull(key, rec);
  }
  function wireDetail() {
    if (wired.detail) return; wired.detail = true;
    PAGES['__detail'] = { t: 'تفاصيل', up: 'invoices', sec: 'المبيعات', html: detailHtml };
    PAGES['invoices/new'] = { t: 'فاتورة مبيعات جديدة', up: 'invoices', sec: 'المبيعات', html: invoiceNewHtml };
    PAGES['purchase-orders/new'] = { t: 'أمر شراء جديد', up: 'purchase-orders', sec: 'المشتريات', html: poNewHtml };
    PAGES['__edit'] = { t: 'تعديل مستند', up: 'invoices', sec: 'المبيعات', html: editHtml };
    openRouteRaw = window.openRoute;
    if (typeof openRouteRaw === 'function') {
      window.openRoute = function (r, t) { openRouteRaw(r, t); try { fixScreen(r); } catch (e) {} try { if (r === 'items') wireItems(); } catch (e) {} try { spRoute(r); } catch (e) {} };
    }
    document.addEventListener('click', function (e) {
      var tgt = e.target;
      if (!tgt || !tgt.closest) return;
      var pr0 = tgt.closest('[data-print]');
      if (pr0) { e.preventDefault(); e.stopPropagation(); printDoc(DETAIL.key, DETAIL.rec); return; }
      var ed0 = tgt.closest('[data-edit-doc]');
      if (ed0) { e.preventDefault(); e.stopPropagation(); openEditDoc(ed0.dataset.editDoc, DETAIL.rec && DETAIL.rec.id); return; }
      var vb0 = tgt.closest('[data-void]');
      if (vb0) { e.preventDefault(); e.stopPropagation(); voidDoc(vb0.dataset.void, DETAIL.rec); return; }
      var tr = tgt.closest('#screen tbody tr[data-row]');
      if (!tr || tgt.closest('.ck')) return;
      var key = (typeof ROUTE !== 'undefined') ? ROUTE : '';
      var recs = RECS[key];
      if (!recs) return;
      var rec = recs[Number(tr.dataset.row)];
      if (!rec) return;
      e.preventDefault(); e.stopPropagation();
      openDetail(key, rec);
    }, true);
  }

  /* ================= شاشة فاتورة مبيعات جديدة ================= */
  var ITEMS = [];
  function itemOptions(sel) {
    if (!ITEMS.length) return '<option value="">لا توجد أصناف متاحة</option>';
    return '<option value="">اختر الصنف...</option>' + ITEMS.map(function (it) {
      return '<option value="' + it.v + '" data-price="' + it.p + '">' + it.label + '</option>';
    }).join('');
  }
  function invLineRow() {
    return '<tr><td style="min-width:300px"><select class="ctl" data-item style="min-width:290px;max-width:100%">' + itemOptions() + '</select></td>' +
      '<td><input class="ctl" type="number" min="0" step="0.01" value="1" data-qty></td>' +
      '<td><input class="ctl" type="number" min="0" step="0.01" value="" placeholder="0.00" data-price></td>' +
      '<td data-lt><bdi dir="ltr">0.00</bdi></td>' +
      '<td><button class="b sq" data-act="rm" aria-label="حذف البند">✕</button></td></tr>';
  }
  function invoiceNewHtml() {
    var today = new Date().toISOString().slice(0, 10);
    var custs = live.customers.map(function (c) { return '<option value="' + c.id + '">' + txt(c.name) + '</option>'; }).join('');
    return formHead('فاتورة مبيعات جديدة', btn('حفظ الفاتورة', 'save', 'p', 'data-act="save"'), 'الأسعار تُحسب نهائياً على السيرفر بعد الحفظ') +
      '<div class="card" style="margin-top:12px"><div class="cardhead">' + icon('file-text', 14) + 'بيانات الفاتورة</div><div style="padding:16px"><div class="grid g2">' +
      '<div class="field2" data-req><label>العميل *</label><select class="ctl" data-customer><option value="">اختر العميل...</option>' + custs + '</select><span class="err">هذا الحقل مطلوب</span></div>' +
      '<div class="field2" data-req><label>تاريخ الفاتورة *</label><input class="ctl" type="date" value="' + today + '" data-date><span class="err">هذا الحقل مطلوب</span></div>' +
      '<div class="field2"><label>تاريخ الاستحقاق</label><input class="ctl" type="date" data-due></div>' +
      '<div class="field2"><label>الخصم (على مستوى الفاتورة)</label><input class="ctl" type="number" min="0" step="0.01" value="0" data-discount></div>' +
      '<div class="field2"><label>ملاحظات</label><input class="ctl" placeholder="ملاحظات على الفاتورة" data-notes></div>' +
      '</div></div></div>' +
      '<div class="card" style="margin-top:12px"><div class="cardhead">' + icon('boxes', 14) + 'بنود الفاتورة</div>' +
      '<div class="tw" style="margin:0"><table style="min-width:660px"><thead><tr><th style="width:46%">الصنف</th><th>الكمية</th><th>سعر الوحدة</th><th>المجموع</th><th></th></tr></thead>' +
      '<tbody id="inv-lines">' + invLineRow() + '</tbody></table></div>' +
      '<div style="padding:10px 16px 0;display:flex;gap:10px;align-items:flex-end"><label class="field2" style="min-width:280px"><span>بحث في الأصناف (السيرفر)</span><input class="ctl" id="inv-item-q" placeholder="اكتب اسم الصنف أو الكود"></label><span class="mut" id="inv-item-n"></span></div>' +
      '<div style="padding:12px 16px"><button class="b g" data-act="addline">' + icon('plus', 13) + 'إضافة بند</button></div></div>' +
      '<div class="card" style="margin-top:12px"><div style="padding:16px;display:flex;gap:24px;justify-content:flex-start;align-items:center">' +
      '<span class="mut">الإجمالي التقديري (قبل حساب السيرفر)</span><b id="inv-total" style="font-size:16px"><bdi dir="ltr">0.00</bdi></b></div></div>';
  }
  var PICK_T = null;
  async function pickerSearch(q) {
    var r;
    try { r = await sb.rpc('rpc_items_for_picker', { p_search: q || null, p_limit: 50 }); } catch (e) { return; }
    if (r.error) return;
    var rows = (r.data && (r.data.rows || r.data.items || r.data)) || [];
    ITEMS = rows.map(function (it) {
      var name = it.product_name || it.name || it.item_name || '—';
      if (it.variant_name) name += ' — ' + it.variant_name;
      var label = name + (it.variant_code ? ' (' + it.variant_code + ')' : '');
      return { v: it.variant_id || it.id, n: name, label: label, p: it.price != null ? it.price : (it.item_price || it.special_price || 0), u: it.uom || '' };
    }).filter(function (x) { return x.v; });
    var n = document.getElementById('inv-item-n');
    if (n) n.textContent = ITEMS.length + ' صنف';
    [].slice.call(document.querySelectorAll('#inv-lines [data-item]')).forEach(function (sel) {
      var cur = sel.value;
      sel.innerHTML = itemOptions();
      if (cur) sel.value = cur;
    });
  }
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (!t || t.id !== 'inv-item-q') return;
    clearTimeout(PICK_T);
    PICK_T = setTimeout(function () { pickerSearch(String(t.value || '').trim()); }, 350);
  }, true);
  function recalcInv() {
    var rows = [].slice.call(document.querySelectorAll('#inv-lines tr'));
    var sum = 0;
    rows.forEach(function (tr) {
      var q = Number((tr.querySelector('input[data-qty]') || {}).value || 0);
      var p = Number((tr.querySelector('input[data-price]') || {}).value || 0);
      var t = q * p; sum += t;
      var cell = tr.querySelector('[data-lt]');
      if (cell) cell.innerHTML = '<bdi dir="ltr">' + t.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</bdi>';
    });
    var disc = Number((document.querySelector('[data-discount]') || {}).value || 0);
    var net = Math.max(0, sum - disc);
    var el = document.getElementById('inv-total');
    if (el) el.innerHTML = '<bdi dir="ltr">' + net.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</bdi>';
  }
  async function loadItems() {
    var map = function (r) {
      return (r || []).map(function (it) {
        var name = it.product_name || it.name || it.item_name || '—';
        if (it.variant_name) name += ' — ' + it.variant_name;
        var bits = [name];
        if (it.variant_code) bits.push(it.variant_code);
        var price = Number(it.sale_price != null ? it.sale_price : (it.price || it.unit_price || 0));
        var avail = (it.available_qty != null ? it.available_qty : it.stock_qty);
        var label = bits.join(' · ') + ' · ' + price.toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' ج.م';
        if (avail != null) label += ' · متاح ' + Number(avail).toLocaleString('en-US', { maximumFractionDigits: 2 });
        if (it.uom) label += ' ' + it.uom;
        return { v: it.variant_id || it.id, n: name, label: label, p: price, u: it.uom || '' };
      }).filter(function (x) { return x.v; });
    };
    try {
      var a = await sb.rpc('rpc_items_for_picker', { p_search: null, p_limit: 200 });
      if (!a.error && a.data) { ITEMS = map(a.data.rows || a.data.items || a.data); if (ITEMS.length) return; }
    } catch (e) {}
    try {
      var b = await sb.rpc('rpc_items_list', {});
      if (!b.error && b.data) { ITEMS = map(b.data.rows || b.data.items || b.data); }
    } catch (e) { ITEMS = []; }
  }
  function askReason(title, cb) {
    var o = document.createElement('div'); o.className = 'over';
    o.innerHTML = '<div class="modal" role="dialog" aria-modal="true"><header><h4>' + title + '</h4><button data-x aria-label="إغلاق">' + icon('x') + '</button></header>' +
      '<div class="mb">' + field('سبب الإلغاء', input('اكتب سبب الإلغاء', '', 'data-reason'), 1) + '</div>' +
      '<div class="mf">' + btn('تأكيد الإلغاء', 'ban', 'p', 'data-ok') + btn('تراجع', '', '', 'data-x') + '</div></div>';
    document.body.append(o);
    o.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.target === o || e.target.closest('[data-x]')) return o.remove();
      var ok = e.target.closest('[data-ok]');
      if (!ok) return;
      var ta = o.querySelector('[data-reason]');
      var v = ta ? String(ta.value || '').trim() : '';
      if (!v) { if (ta) { ta.closest('.field2').classList.add('bad'); } return; }
      o.remove(); cb(v);
    });
  }
  async function voidDoc(key, rec) {
    var g = { invoices: ['rpc_void_invoice', 'p_invoice_id'], 'purchase-orders': ['rpc_void_purchase_order', 'p_order_id'] }[key];
    if (!g || !rec || !rec.id) { toast('الإلغاء مش مدعوم لهذا المستند'); return; }
    askReason('إلغاء المستند', async function (reason) {
      try {
        var args = {}; args[g[1]] = rec.id; args.p_reason = reason;
        var r = await sb.rpc(g[0], args);
        if (r.error) throw r.error;
        toast('تم إلغاء المستند');
        await loadAll(); buildData(); applyLists();
        if (openRouteRaw) openRouteRaw(key); else openRoute(key);
      } catch (e) { toast(arErr(e, 'مقدرتش ألغي المستند، جرّب تاني')); }
    });
  }
  async function saveInvoice() {
    var cust = (document.querySelector('[data-customer]') || {}).value || '';
    if (!cust) { toast('اختر العميل الأول'); return; }
    var rows = [].slice.call(document.querySelectorAll('#inv-lines tr'));
    var lines = [];
    rows.forEach(function (tr) {
      var sel = tr.querySelector('[data-item]');
      var v = sel ? sel.value : '';
      if (!v) return;
      lines.push({ variant_id: v, qty: Number((tr.querySelector('input[data-qty]') || {}).value || 0), unit_price: Number((tr.querySelector('input[data-price]') || {}).value || 0) });
    });
    if (!lines.length) { toast('أضف بنداً واحداً على الأقل'); return; }
    var payload = {
      p_customer_id: cust,
      p_invoice_date: (document.querySelector('[data-date]') || {}).value || null,
      p_due_date: (document.querySelector('[data-due]') || {}).value || null,
      p_lines: lines,
      p_notes: (document.querySelector('[data-notes]') || {}).value || null
    };
    try {
      var r = await sb.rpc('rpc_create_invoice', payload);
      if (r.error) throw r.error;
      var d = r.data || {};
      var inv = d.invoice || {};
      toast('تم حفظ الفاتورة ' + (inv.invoice_number || '') + ' بإجمالي ' + (inv.total != null ? inv.total : ''));
      await loadAll(); await loadDocs(); await loadMoreLists(); buildData(); applyLists();
      if (openRouteRaw) openRouteRaw('invoices'); else openRoute('invoices');
    } catch (e) { toast(arErr(e, 'مقدرتش أحفظ، جرّب تاني')); }
  }

  /* ================= شاشة أمر شراء جديد ================= */
  function poNewHtml() {
    var today = new Date().toISOString().slice(0, 10);
    var sups = (live.supAll || live.suppliers).map(function (s) { return '<option value="' + s.id + '">' + txt(s.name) + '</option>'; }).join('');
    try { sb.rpc('rpc_suppliers_list', { p_page: 1, p_size: 500 }).then(function (r) {
      if (r.error || !r.data) return;
      var rows = r.data.rows || [];
      live.supAll = rows;
      var sel = document.querySelector('[data-supplier]');
      if (sel) {
        var cur = sel.value;
        sel.innerHTML = '<option value="">اختر المورد...</option>' + rows.map(function (x) { return '<option value="' + x.id + '">' + txt(x.name) + '</option>'; }).join('');
        if (cur) sel.value = cur;
      }
    }); } catch (e) {}
    return formHead('أمر شراء جديد', btn('حفظ أمر الشراء', 'save', 'p', 'data-act="save"'), 'أمر الشراء مستند طلب: مش بيحرك خزنة ولا يعمل قيد') +
      '<div class="card" style="margin-top:12px"><div class="cardhead">' + icon('shopping-cart', 14) + 'بيانات الأمر</div><div style="padding:16px"><div class="grid g2">' +
      '<div class="field2" data-req><label>المورد *</label><select class="ctl" data-supplier><option value="">اختر المورد...</option>' + sups + '</select><span class="err">هذا الحقل مطلوب</span></div>' +
      '<div class="field2" data-req><label>تاريخ الأمر *</label><input class="ctl" type="date" value="' + today + '" data-date><span class="err">هذا الحقل مطلوب</span></div>' +
      '<div class="field2"><label>تاريخ الاستحقاق</label><input class="ctl" type="date" data-due></div>' +
      '<div class="field2"><label>ملاحظات</label><input class="ctl" placeholder="ملاحظات على الأمر" data-notes></div>' +
      '</div></div></div>' +
      '<div class="card" style="margin-top:12px"><div class="cardhead">' + icon('boxes', 14) + 'بنود الأمر</div>' +
      '<div class="tw" style="margin:0"><table style="min-width:660px"><thead><tr><th style="width:46%">الصنف</th><th>الكمية</th><th>سعر الوحدة</th><th>المجموع</th><th></th></tr></thead>' +
      '<tbody id="inv-lines">' + invLineRow() + '</tbody></table></div>' +
      '<div style="padding:10px 16px 0;display:flex;gap:10px;align-items:flex-end"><label class="field2" style="min-width:280px"><span>بحث في الأصناف (السيرفر)</span><input class="ctl" id="inv-item-q" placeholder="اكتب اسم الصنف أو الكود"></label><span class="mut" id="inv-item-n"></span></div>' +
      '<div style="padding:12px 16px"><button class="b g" data-act="addline">' + icon('plus', 13) + 'إضافة بند</button></div></div>' +
      '<div class="card" style="margin-top:12px"><div style="padding:16px;display:flex;gap:24px;align-items:center">' +
      '<span class="mut">الإجمالي التقديري (قبل حساب السيرفر)</span><b id="inv-total" style="font-size:16px"><bdi dir="ltr">0.00</bdi></b></div></div>';
  }
  async function savePO() {
    var sup = (document.querySelector('[data-supplier]') || {}).value || '';
    if (!sup) { toast('اختر المورد الأول'); return; }
    var rows = [].slice.call(document.querySelectorAll('#inv-lines tr'));
    var items = [];
    rows.forEach(function (tr) {
      var sel = tr.querySelector('[data-item]');
      var v = sel ? sel.value : '';
      if (!v) return;
      items.push({ variant_id: v, qty: Number((tr.querySelector('input[data-qty]') || {}).value || 0), price: Number((tr.querySelector('input[data-price]') || {}).value || 0) });
    });
    if (!items.length) { toast('أضف بنداً واحداً على الأقل'); return; }
    var payload = {
      p_supplier_id: sup,
      p_entry_date: (document.querySelector('[data-date]') || {}).value || null,
      p_due_date: (document.querySelector('[data-due]') || {}).value || null,
      p_items: items,
      p_notes: (document.querySelector('[data-notes]') || {}).value || null
    };
    try {
      var r = await sb.rpc('rpc_create_purchase_order', payload);
      if (r.error) throw r.error;
      var d = r.data || {};
      var row = Array.isArray(d) ? d[0] : d;
      toast('تم حفظ أمر الشراء ' + ((row && (row.order_number || row.order_id)) || ''));
      await loadAll(); buildData(); applyLists();
      if (openRouteRaw) openRouteRaw('purchase-orders'); else openRoute('purchase-orders');
    } catch (e) { toast(arErr(e, 'مقدرتش أحفظ، جرّب تاني')); }
  }

  /* ================= إصلاح الشاشات المبنية على بيانات وهمية ================= */
  function fillSelects() {
    var scr = $('#screen'); if (!scr) return;
    [].slice.call(scr.querySelectorAll('select')).forEach(function (sel) {
      var box = sel.closest('.field2') || sel.parentElement;
      var lab = box ? String((box.querySelector('label') || {}).textContent || '') : '';
      var opts = null;
      if (/العميل/.test(lab)) opts = live.customers.map(function (c) { return [c.name, c.id]; });
      else if (/المورد/.test(lab)) opts = live.suppliers.map(function (s) { return [s.name, s.id]; });
      else if (/حساب الدخل|حساب المصروف/.test(lab)) opts = (live.accounts || []).filter(function (a) { return a.type === 'إيرادات' || a.type === 'مصروفات'; }).map(function (a) { return [a.code + ' — ' + a.name, a.id]; });
      else if (/تم الاستلام في|تم الدفع من/.test(lab)) opts = (live.accounts || []).filter(function (a) { return /^1\.1/.test(String(a.code || '')); }).map(function (a) { return [a.code + ' — ' + a.name, a.id]; });
      if (!opts) return;
      var ph = sel.options.length ? sel.options[0].textContent : 'اختر...';
      sel.innerHTML = '<option value="">' + ph + '</option>' + opts.map(function (o) { return '<option value="' + o[1] + '">' + o[0] + '</option>'; }).join('');
    });
  }
  function emptyTables() {
    var scr = $('#screen'); if (!scr) return;
    [].slice.call(scr.querySelectorAll('table tbody')).forEach(function (tb) {
      if (!tb.rows.length) return;
      var n = tb.rows[0].cells.length || 1;
      tb.innerHTML = '<tr><td colspan="' + n + '"><div style="padding:16px;text-align:center;color:var(--mut)">لا توجد سجلات</div></td></tr>';
    });
  }
  function fixScreen(route) {
    if (route === 'cash-invoice' || route === 'cash-expense') fillSelects();
    if (route === 'sales-teams' || route === 'rep-expenses' || route === 'templates' || route === 'templates/new') emptyTables();
  }
  function wirePages() {
    if (wired.pages) return; wired.pages = true;
    if (typeof ACT !== 'undefined') {
      ACT.addline = function () {
        var tb = document.getElementById('inv-lines');
        if (tb) tb.insertAdjacentHTML('beforeend', invLineRow());
      };
    }
    document.addEventListener('input', function (e) {
      if (!e.target || !e.target.closest) return;
      if (e.target.closest('#inv-lines') || e.target.hasAttribute('data-discount')) recalcInv();
    }, true);
    document.addEventListener('change', function (e) {
      if (!e.target || !e.target.closest) return;
      var sel = e.target.closest('#inv-lines [data-item]');
      if (!sel) return;
      var tr = sel.closest('tr');
      var p = sel.options[sel.selectedIndex] ? Number(sel.options[sel.selectedIndex].dataset.price || 0) : 0;
      var pi = tr.querySelector('input[data-price]');
      if (pi) {
        pi.value = (p ? p : '');
        pi.placeholder = p ? '' : '0.00';
        pi.dispatchEvent(new Event('input', { bubbles: true }));
      }
      recalcInv();
    }, true);
    window.showExpenses = function () {
      var box = document.getElementById('exp');
      if (box) box.innerHTML = '<div class="tw" style="margin-top:12px"><table><thead><tr><th>البيان</th><th>المندوب</th><th>التاريخ</th><th>المبلغ</th><th>الحالة</th></tr></thead><tbody><tr><td colspan="5"><div style="padding:16px;text-align:center;color:var(--mut)">لا توجد سجلات</div></td></tr></tbody></table></div>';
    };
  }

  /* ================= ربط عروض الأسعار وأوامر البيع وإذونات التسليم ================= */
  async function loadDocs() {
    live.quotations = await rl('rpc_quotations_list');
    live.salesOrders = await rl('rpc_sales_orders_list');
    live.deliveryNotes = await rl('rpc_delivery_notes_list');
    loadFailed();
  }
  function wireExtras() {
    wireDetail(); wirePages();
    var L = (typeof LISTS !== 'undefined') ? LISTS : null; if (!L) return;

    RECS.customers = live.customers; RECS.suppliers = live.suppliers;
    RECS.invoices = live.invoices; RECS['purchase-orders'] = live.pos;
    RECS['purchase-invoices'] = live.pinv; RECS.receipts = live.receipts;
    RECS.quotations = live.quotations || []; RECS.orders = live.salesOrders || [];
    RECS['delivery-notes'] = live.deliveryNotes || [];
    (live.pos || []).forEach(function (p) { if (!p.supplier && live.suppliersById[p.supplier_id]) p.supplier = live.suppliersById[p.supplier_id]; });
    (live.pinv || []).forEach(function (p) { if (!p.supplier && live.suppliersById[p.supplier_id]) p.supplier = live.suppliersById[p.supplier_id]; });
    (live.receipts || []).forEach(function (p) { if (!p.supplier && live.suppliersById[p.supplier_id]) p.supplier = live.suppliersById[p.supplier_id]; });

    if (L.quotations) {
      L.quotations.rows = function () {
        return (live.quotations || []).map(function (q) {
          return ['<bdi dir="ltr">' + txt(pick(q, ['doc_no', 'quotation_number'])) + '</bdi>',
            txt(pick(q, ['party_name', 'customer_name'])),
            tg(pick(q, ['status']) || '—'),
            d(pick(q, ['quotation_date', 'created_at'])),
            d(pick(q, ['valid_till', 'valid_until'])),
            moneyOf(pick(q, ['total', 'total_net']))];
        });
      };
      var qs = live.quotations || [];
      L.quotations.stats = [['banknote', 'violet', m(qs.reduce(function (s, q) { return s + numOf(pick(q, ['total', 'total_net'])); }, 0)), 'الإجمالي'],
        ['clock', 'orange', qs.filter(function (q) { return /open|مفتوح/i.test(String(q.status || '')); }).length, 'مفتوح'],
        ['shopping-cart', 'green', qs.length, 'إجمالي العروض'],
        ['circle-x', 'red', qs.filter(function (q) { return /lost|cancel|مفقود|ملغي/i.test(String(q.status || '')); }).length, 'مفقودة']];
    }
    if (L.orders) {
      L.orders.rows = function () {
        return (live.salesOrders || []).map(function (o) {
          return ['<bdi dir="ltr">' + txt(pick(o, ['order_number', 'doc_no'])) + '</bdi>',
            txt(pick(o, ['customer_name', 'party_name'])),
            tg(pick(o, ['status']) || '—'),
            '—',
            d(pick(o, ['order_date', 'created_at'])),
            '—',
            moneyOf(pick(o, ['total'])),
            '—',
            '—'];
        });
      };
      var os = live.salesOrders || [];
      L.orders.stats = [['banknote', 'violet', m(os.reduce(function (s, o) { return s + numOf(o.total); }, 0)), 'الإجمالي'],
        ['package', 'orange', os.length, 'إجمالي الأوامر'],
        ['file-text', 'red', os.filter(function (o) { return /draft|مسودة/i.test(String(o.status || '')); }).length, 'مسودة'],
        ['circle-check', 'green', os.filter(function (o) { return /complete|delivered|مكتمل/i.test(String(o.status || '')); }).length, 'مكتمل']];
    }
    if (L['delivery-notes']) {
      L['delivery-notes'].rows = function () {
        return (live.deliveryNotes || []).map(function (n) {
          return ['<bdi dir="ltr">' + txt(pick(n, ['note_number', 'doc_no'])) + '</bdi>',
            txt(pick(n, ['customer_name', 'party_name'])),
            tg(pick(n, ['status']) || '—'),
            '—',
            d(pick(n, ['note_date', 'created_at'])),
            txt(n.items_count != null ? (n.items_count + ' صنف') : '—'),
            '—'];
        });
      };
      var ns = live.deliveryNotes || [];
      L['delivery-notes'].stats = [['banknote', 'violet', ns.length, 'إجمالي الأذون'],
        ['file-text', 'orange', ns.filter(function (n) { return !/invoic|مفوتر/i.test(String(n.status || '')); }).length, 'للفوترة'],
        ['circle-check', 'green', ns.filter(function (n) { return /complete|مكتمل/i.test(String(n.status || '')); }).length, 'مكتملة'],
        ['rotate-ccw', 'red', ns.filter(function (n) { return /return|مرتجع/i.test(String(n.status || '')); }).length, 'مرتجعات']];
      delete L['delivery-notes'].open;
    }
    if (L.receipts) {
      L.receipts.stats = [['banknote', 'violet', m(sumBy(live.receipts, ['total', 'total_base'])), 'إجمالي الاستلامات'],
        ['file-text', 'orange', (live.receipts || []).filter(function (r) { return !/invoiced|مفوتر/i.test(pick(r, ['doc_status', 'status'])); }).length, 'للفوترة'],
        ['circle-check', 'green', (live.receipts || []).filter(function (r) { return /complete|مكتمل/i.test(pick(r, ['doc_status', 'status'])); }).length, 'مكتملة'],
        ['rotate-ccw', 'red', (live.receipts || []).filter(function (r) { return /return|مرتجع/i.test(pick(r, ['doc_status', 'status'])); }).length, 'مرتجعات']];
    }
    if (L['purchase-invoices']) {
      L['purchase-invoices'].stats = [['banknote', 'violet', m(sumBy(live.pinv, ['total_base', 'total'])), 'إجمالي المشتريات'],
        ['file-text', 'orange', m((live.pinv || []).filter(function (p) { return /draft|مسودة/i.test(pick(p, ['doc_status', 'status'])); }).reduce(function (s, p) { return s + numOf(pick(p, ['total_base', 'total'])); }, 0)), 'مسودة'],
        ['circle-alert', 'red', m((live.pinv || []).filter(function (p) { return numOf(p.remaining) > 0 && p.due_date && new Date(p.due_date) < new Date(); }).reduce(function (s, p) { return s + numOf(p.remaining); }, 0)), 'متأخرة'],
        ['circle-check', 'green', m((live.pinv || []).reduce(function (s, p) { return s + Math.max(0, numOf(pick(p, ['total_base', 'total'])) - numOf(p.remaining)); }, 0)), 'المسدد'],
        ['rotate-ccw', 'red', m(0), 'المرتجع']];
    }
  }

  /* ================= طباعة المستندات ================= */
  var PRINT_LABEL = { invoices: 'فاتورة مبيعات', quotations: 'عرض سعر', orders: 'أمر بيع', 'purchase-orders': 'أمر شراء', 'purchase-invoices': 'فاتورة مشتريات', receipts: 'إذن استلام', 'delivery-notes': 'إذن تسليم' };
  var PRINT_PARTY = { 'purchase-orders': 'المورد', 'purchase-invoices': 'المورد', receipts: 'المورد', suppliers: 'المورد' };
  function pn(v) { var n = Number(v); return isNaN(n) ? '0.00' : n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function ppick(o, names) { for (var i = 0; i < names.length; i++) { var v = o ? o[names[i]] : null; if (v !== null && v !== undefined && v !== '') return v; } return null; }
  function pesc(v) { return (v === null || v === undefined) ? '' : String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function printCss() {
    if (document.getElementById('erp-print-css')) return;
    var rules = [
      '#pw{position:fixed;inset:0;z-index:9999;background:#e9e9ef;overflow:auto;padding:16px 0 40px;display:flex;flex-direction:column;align-items:center;gap:12px}',
      '#pw-bar{display:flex;gap:8px;position:sticky;top:0;z-index:2;background:#e9e9ef;padding:6px 0}',
      '#ps{width:210mm;min-height:297mm;background:#fff;color:#141420;padding:14mm 14mm 20mm;box-sizing:border-box;font-family:Plex,sans-serif;font-size:11.5px;box-shadow:0 6px 24px rgba(20,20,40,.18);position:relative}',
      '#ps .ph{display:flex;justify-content:space-between;gap:20px;border-bottom:2px solid #141420;padding-bottom:10px}',
      '#ps .pco b{font-size:19px;display:block;margin-bottom:4px}',
      '#ps .pco span{display:block;color:#55556a;font-size:11px;line-height:1.7}',
      '#ps .pdoc{text-align:left;flex:none}',
      '#ps .pdoc .k{font-size:11.5px;color:#55556a}',
      '#ps .pdoc .no{font-size:17px;font-weight:700;direction:ltr;margin-top:2px}',
      '#ps .pdoc .mt{font-size:11px;color:#55556a;margin-top:4px}',
      '#ps .pmeta{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:12px 0 4px;padding:10px 12px;border:1px solid #d8d8e2;border-radius:8px;background:#fafafd}',
      '#ps .pmeta span{display:block;color:#55556a;font-size:10.5px;margin-bottom:3px}',
      '#ps .pmeta b{font-size:12px;font-weight:600}',
      '#ps table.pit{width:100%;border-collapse:collapse;margin-top:8px}',
      '#ps table.pit thead th{background:#f2f2f7;border:1px solid #d8d8e2;padding:7px 8px;font-size:11px;text-align:right;font-weight:600}',
      '#ps table.pit tbody td{border:1px solid #e3e3ec;padding:7px 8px;font-size:11.5px;vertical-align:top}',
      '#ps table.pit tbody tr:nth-child(even) td{background:#fbfbfd}',
      '#ps .num{direction:ltr;text-align:left;font-variant-numeric:tabular-nums}',
      '#ps .cd{display:block;color:#77778c;font-size:10px;direction:ltr;text-align:right}',
      '#ps .ptot{margin-top:12px;display:flex;justify-content:flex-end}',
      '#ps .ptot table{width:64mm;border-collapse:collapse}',
      '#ps .ptot td{padding:6px 8px;border-bottom:1px solid #e3e3ec;font-size:11.5px}',
      '#ps .ptot tr.g td{border-top:2px solid #141420;border-bottom:0;font-weight:700;font-size:13px}',
      '#ps .pnotes{margin-top:12px;padding:9px 12px;border:1px dashed #c9c9d6;border-radius:8px;font-size:11px;color:#3a3a4d}',
      '#ps .psig{display:flex;gap:40px;margin-top:30px;color:#55556a;font-size:10.5px}',
      '#ps .psig div{border-top:1px solid #9a9aab;padding-top:6px;min-width:48mm;text-align:center}',
      '#ps .pfoot{position:absolute;bottom:10mm;left:14mm;right:14mm;display:flex;justify-content:space-between;color:#77778c;font-size:10px}',
      '#ps .pstamp{position:absolute;top:58mm;left:50%;transform:translateX(-50%) rotate(-12deg);border:4px solid rgba(198,40,40,.5);color:rgba(198,40,40,.62);font-size:32px;font-weight:800;padding:4px 26px;border-radius:8px;letter-spacing:3px}',
      '#ps .pvoid{color:#c62828;font-weight:700}',
      '@media print{html,body{height:auto!important;overflow:visible!important;background:#fff!important}body>*:not(#pw){display:none!important}#pw{position:static;background:#fff;padding:0;display:block;overflow:visible}#pw-bar{display:none!important}#ps{width:auto;min-height:0;box-shadow:none;padding:0}#ps .pfoot{position:static;margin-top:20px}@page{size:A4;margin:14mm}}',
      'body.psim{overflow:visible!important;height:auto!important}body.psim>*:not(#pw){display:none!important}body.psim #pw{position:static;background:#fff;padding:0}body.psim #pw-bar{display:none!important}body.psim #ps{box-shadow:none;min-height:0;width:210mm}'
    ];
    var st = document.createElement('style');
    st.id = 'erp-print-css';
    st.textContent = rules.join('\n');
    document.head.appendChild(st);
  }
  async function printDoc(key, rec) {
    if (!rec || !rec.id) { try { toast('مفيش مستند للطباعة'); } catch (e) {} return; }
    printCss();
    var g = GETTERS[key], head = null, items = [];
    if (FULL && FULL.key === key && FULL.id === rec.id) { head = FULL.header; items = FULL.items || []; }
    if (!head && g) {
      try {
        var args = {}; args[g[1]] = rec.id;
        var r = await sb.rpc(g[0], args);
        if (!r.error) { var gd = r.data || {}; head = gd[g[2]] || gd.header || gd.invoice || gd.order || gd.note || gd.receipt || null; items = gd.items || []; }
      } catch (e) { console.warn('print get', e); }
    }
    if (!window.__co) {
      try { var s = await sb.from('settings').select('key,value'); var cm = {}; (s.data || []).forEach(function (x) { cm[x.key] = x.value; }); window.__co = cm; }
      catch (e) { window.__co = {}; }
    }
    var co = window.__co || {};
    var src = {};
    Object.keys(rec || {}).forEach(function (k) { src[k] = rec[k]; });
    Object.keys(head || {}).forEach(function (k) { var v = head[k]; if (v !== null && v !== undefined && v !== '') src[k] = v; });
    var kind = PRINT_LABEL[key] || (DLABEL[key] || 'مستند');
    var no = ppick(src, ['invoice_number', 'order_number', 'quotation_number', 'note_number', 'receipt_number']) || docNo(key, rec) || '—';
    var date = ppick(src, ['invoice_date', 'order_date', 'quotation_date', 'note_date', 'receipt_date', 'date', 'created_at']);
    var due = ppick(src, ['due_date', 'valid_till', 'delivery_date']);
    var party = ppick(src, ['customer_name', 'supplier_name', 'supplier', 'party_name', 'customer']);
    var phone = ppick(src, ['customer_phone', 'party_phone', 'supplier_phone', 'phone']);
    var notes = ppick(src, ['notes', 'note', 'description']);
    var status = ppick(src, ['doc_status', 'status']);
    var voided = (src.voided === true) || /void|cancel|ملغ/i.test(String(status || ''));
    var total = ppick(src, ['total', 'total_net', 'total_base']);
    var paid = ppick(src, ['paid', 'amount_paid']);
    var rem = voided ? 0 : ppick(src, ['remaining', 'net_remaining']);
    var disc = ppick(src, ['discount', 'discount_amount']);
    var tax = ppick(src, ['total_tax', 'tax_amount', 'tax']);
    var coName = ppick(co, ['companyName', 'company_name', 'brandName', 'company']) || (window.LIVE && LIVE.user && LIVE.user.company) || 'الشركة';
    var coPhone = ppick(co, ['companyPhone', 'company_phone', 'phone', 'companyMobile']);
    var coAddr = ppick(co, ['companyAddress', 'company_address', 'address']);
    var coTax = ppick(co, ['taxNumber', 'tax_number', 'companyTaxNumber', 'vat_number']);
    var rows = (items || []).map(function (it, i) {
      var nm = ppick(it, ['productName', 'variantName', 'itemName', 'name', 'item_name', 'product_name', 'variant_name', 'name_override', 'variant_name_override']) || '—';
      var cd = ppick(it, ['variantCode', 'productCode', 'itemCode', 'code', 'item_code', 'variant_code', 'sku']);
      var q = ppick(it, ['qtyEntered', 'qty', 'quantity', 'qty_entered']);
      var pr = ppick(it, ['unitPrice', 'price', 'unit_price', 'rate']);
      var lt = ppick(it, ['amountBase', 'lineTotal', 'line_total', 'total', 'amount', 'line_amount']);
      if (lt === null && q !== null && pr !== null) lt = Number(q) * Number(pr);
      return '<tr><td class="num">' + (i + 1) + '</td><td>' + pesc(nm) + (cd ? '<span class="cd">' + pesc(cd) + '</span>' : '') +
        '</td><td class="num">' + (q === null ? '—' : pn(q)) + '</td><td class="num">' + (pr === null ? '—' : pn(pr)) + '</td><td class="num">' + (lt === null ? '—' : pn(lt)) + '</td></tr>';
    }).join('');
    var tot = '<tr><td>الإجمالي</td><td class="num">' + pn(total) + '</td></tr>';
    if (disc !== null && Number(disc) > 0) tot = '<tr><td>الخصم</td><td class="num">' + pn(disc) + '</td></tr>' + tot;
    if (tax !== null && Number(tax) > 0) tot += '<tr><td>الضريبة</td><td class="num">' + pn(tax) + '</td></tr>';
    if (paid !== null) tot += '<tr><td>المسدد</td><td class="num">' + pn(paid) + '</td></tr>';
    if (rem !== null) tot += '<tr class="g"><td>المتبقي</td><td class="num">' + pn(rem) + '</td></tr>';
    var html = '<div id="ps" dir="rtl">' +
      '<div class="ph"><div class="pco"><b>' + pesc(coName) + '</b>' +
        (coAddr ? '<span>' + pesc(coAddr) + '</span>' : '') +
        (coPhone ? '<span><bdi dir="ltr">' + pesc(coPhone) + '</bdi></span>' : '') +
        (coTax ? '<span>الرقم الضريبي: <bdi dir="ltr">' + pesc(coTax) + '</bdi></span>' : '') +
      '</div><div class="pdoc"><div class="k">' + pesc(kind) + '</div><div class="no">' + pesc(no) + '</div>' +
        '<div class="mt">التاريخ: ' + pesc(date ? d(date) : '—') + (due ? ' · الاستحقاق: ' + pesc(d(due)) : '') + '</div>' +
        (voided ? '<div class="mt pvoid">الحالة: ملغاة</div>' : '') +
      '</div></div>' +
      '<div class="pmeta"><div><span>' + (PRINT_PARTY[key] || 'العميل') + '</span><b>' + pesc(party || '—') + '</b></div>' +
        '<div><span>الموبايل</span><b><bdi dir="ltr">' + pesc(phone || '—') + '</bdi></b></div>' +
        '<div><span>عدد البنود</span><b>' + (items || []).length + '</b></div>' +
        '<div><span>العملة</span><b>' + pesc(ppick(src, ['currency_code']) || 'EGP') + '</b></div></div>' +
      (rows ? '<table class="pit"><thead><tr><th style="width:8mm">#</th><th>الصنف</th><th style="width:20mm">الكمية</th><th style="width:26mm">السعر</th><th style="width:28mm">المجموع</th></tr></thead><tbody>' + rows + '</tbody></table>'
            : '<div class="pnotes">لا توجد بنود مسجلة على هذا المستند</div>') +
      '<div class="ptot"><table><tbody>' + tot + '</tbody></table></div>' +
      (notes ? '<div class="pnotes">ملاحظات: ' + pesc(notes) + '</div>' : '') +
      '<div class="psig"><div>المستلم</div><div>المسؤول</div></div>' +
      (voided ? '<div class="pstamp">ملغاة</div>' : '') +
      '<div class="pfoot"><span>' + pesc(coName) + '</span><span>صدر من ERP Pro · ' + pesc(d(new Date().toISOString())) + '</span></div>' +
      '</div>';
    var old = document.getElementById('pw');
    if (old) old.remove();
    var wrap = document.createElement('div');
    wrap.id = 'pw';
    wrap.innerHTML = '<div id="pw-bar">' + btn('طباعة', 'printer', 'p', 'id="ps-do"') + btn('إغلاق', 'x', 'g', 'id="ps-close"') + '</div>' + html;
    document.body.appendChild(wrap);
    document.getElementById('ps-do').onclick = function () { window.print(); };
    document.getElementById('ps-close').onclick = function () { wrap.remove(); };
  }
  window.__print = printDoc;

  /* ---------- شاشة الأصناف: rpc_items_list بسيرفر بيدج ---------- */
  var ITP = { page: 1, size: 20, q: '', status: '', total: 0, rows: [], totals: {} };
  function itpErr(n, msg) { return '<tr><td colspan="' + n + '"><div style="padding:16px;text-align:center;color:#a12626">' + txt(msg || 'حصل خطأ، جرّب تاني') + '</div></td></tr>'; }
  function itpNum(v) { var n = Number(v || 0); return '<bdi dir="ltr">' + n.toLocaleString('en-US', { maximumFractionDigits: 2 }) + '</bdi>'; }
  function itpHtml() {
    return formHead('الأصناف', '') +
      '<div class="card" style="margin-top:12px">' +
      '<div style="padding:12px 16px;display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end">' +
      '<label class="field2" style="min-width:240px"><span>بحث</span><input class="ctl" id="it-q" placeholder="اسم الصنف أو الكود"></label>' +
      '<label class="field2" style="min-width:150px"><span>الحالة</span><select class="ctl" id="it-st"><option value="">الكل</option><option value="active">نشط</option><option value="inactive">موقوف</option></select></label>' +
      '<button class="b p" id="it-go">' + icon('search', 13) + 'بحث</button></div>' +
      '<div style="padding:0 16px 10px" id="it-sum"></div>' +
      '<div class="tw" style="margin:0"><table style="width:100%;table-layout:fixed"><colgroup><col style="width:96px"><col><col style="width:132px"><col style="width:210px"><col style="width:84px"><col style="width:88px"><col style="width:112px"><col style="width:84px"></colgroup><thead><tr><th>الكود</th><th>الصنف</th><th>المجموعة</th><th>المورد</th><th>الكمية</th><th>السعر</th><th>قيمة المخزون</th><th>الحالة</th></tr></thead><tbody id="it-rows"></tbody></table></div>' +
      '<div class="pager" style="margin:10px 16px 14px;display:flex;justify-content:space-between;align-items:center"><span id="it-info"></span><span class="acts" style="display:flex;gap:8px">' + btn('السابق', 'chevron-right', '', 'id="it-prev"') + btn('التالي', 'chevron-left', '', 'id="it-next"') + '</span></div></div>';
  }
  async function itpLoad() {
    var tb = document.getElementById('it-rows');
    if (!tb) return;
    tb.innerHTML = '<tr><td colspan="8"><div style="padding:16px;text-align:center;color:var(--mut)">جارٍ التحميل…</div></td></tr>';
    var prm = { p_page: ITP.page, p_size: ITP.size };
    if (ITP.q) prm.p_search = ITP.q;
    if (ITP.status) prm.p_status = ITP.status;
    var r;
    try { r = await sb.rpc('rpc_items_list', prm); }
    catch (e) { tb.innerHTML = itpErr(8, (e && e.message) || ''); return; }
    if (r.error) { tb.innerHTML = itpErr(8, r.error.message); return; }
    var d = r.data || {};
    ITP.rows = d.rows || [];
    ITP.total = Number(d.total != null ? d.total : ITP.rows.length);
    ITP.totals = d.totals || {};
    tb.innerHTML = ITP.rows.length ? ITP.rows.map(function (it) {
      var code = it.variant_code || it.product_code || '';
      var nm = txt(it.product_name || '—') + (it.variant_label ? ' <small class="mut">' + txt(it.variant_label) + '</small>' : '');
      var low = it.is_low_stock ? tg('منخفض', 'red') : tg('متاح', 'green');
      return '<tr><td style="overflow-wrap:anywhere"><bdi dir="ltr">' + txt(code) + '</bdi></td><td style="overflow-wrap:anywhere">' + nm + '</td><td style="overflow-wrap:anywhere">' + txt(it.category_name || '—') +
        '</td><td style="overflow-wrap:anywhere">' + txt(it.supplier_name || '—') + '</td><td>' + itpNum(it.quantity) + '</td><td>' + itpNum(it.price) +
        '</td><td>' + itpNum(it.stock_value) + '</td><td>' + low + '</td></tr>';
    }).join('') : '';
    if (!ITP.rows.length) {
      var host = document.getElementById('it-rows');
      var tbl = host ? host.closest('table') : null;
      var wrap = tbl ? tbl.parentElement : null;
      if (wrap) wrap.innerHTML = spEmptyHtml('items', !!(ITP.q || ITP.status));
    }
    var t = ITP.totals || {};
    var sum = document.getElementById('it-sum');
    if (sum) sum.innerHTML = '<span class="mut">إجمالي الأصناف <b>' + ITP.total + '</b> · إجمالي الكميات <b>' + itpNum(t.quantity || 0) +
      '</b> · قيمة المخزون <b>' + itpNum(t.stock_value || 0) + '</b> · تحت الحد <b>' + (t.low_stock_count || 0) + '</b></span>';
    var from = ITP.rows.length ? (ITP.page - 1) * ITP.size + 1 : 0;
    var to = (ITP.page - 1) * ITP.size + ITP.rows.length;
    var info = document.getElementById('it-info');
    if (info) info.innerHTML = 'عرض <bdi dir="ltr">' + from + '–' + to + '</bdi> من ' + ITP.total;
    var prev = document.getElementById('it-prev'), next = document.getElementById('it-next');
    if (prev) { prev.disabled = ITP.page <= 1; prev.onclick = function () { if (ITP.page > 1) { ITP.page--; itpLoad(); } }; }
    if (next) { next.disabled = to >= ITP.total; next.onclick = function () { if (to < ITP.total) { ITP.page++; itpLoad(); } }; }
  }
  try { PAGES.items = { t: 'الأصناف', sec: 'المخزون', html: itpHtml }; } catch (e) { console.warn('items page', e); }
  function wireItems() {
    var go = document.getElementById('it-go');
    if (go) go.onclick = function () {
      ITP.q = String((document.getElementById('it-q') || {}).value || '').trim();
      ITP.status = String((document.getElementById('it-st') || {}).value || '');
      ITP.page = 1; itpLoad();
    };
    if (document.getElementById('it-rows')) itpLoad();
  }
  window.__items = function () { openRoute('items'); setTimeout(wireItems, 30); };

  /* ---------- قوايم بسيرفر بيدج: فواتير/أوامر شراء/عملاء/موردون ---------- */
  var SPL = {
    invoices: { rpc: 'rpc_invoices_list', arr: 'invoices', params: ['p_search', 'p_from', 'p_to', 'p_status'] },
    'purchase-orders': { rpc: 'rpc_purchase_orders_list', arr: 'pos', params: ['p_search', 'p_from', 'p_to'] },
    customers: { rpc: 'rpc_customers_list', arr: 'customers', params: ['p_search'] },
    suppliers: { rpc: 'rpc_suppliers_list', arr: 'suppliers', params: ['p_search'] }
  };
  var SPST = {};
  function spSt(k) { if (!SPST[k]) SPST[k] = { page: 1, size: 20, q: '', from: '', to: '', status: '', total: 0 }; return SPST[k]; }
  async function spLoad(k) {
    var cfg = SPL[k]; if (!cfg) return;
    var st = spSt(k);
    var prm = { p_page: st.page, p_size: st.size };
    if (cfg.params.indexOf('p_search') >= 0 && st.q) prm.p_search = st.q;
    if (cfg.params.indexOf('p_from') >= 0 && st.from) prm.p_from = st.from;
    if (cfg.params.indexOf('p_to') >= 0 && st.to) prm.p_to = st.to;
    if (cfg.params.indexOf('p_status') >= 0 && st.status) prm.p_status = st.status;
    var r;
    try { r = await sb.rpc(cfg.rpc, prm); }
    catch (e) { LOAD_ERRORS.push({ fn: cfg.rpc, msg: (e && e.message) || '' }); loadFailed(); return; }
    if (r.error) { LOAD_ERRORS.push({ fn: cfg.rpc, msg: r.error.message }); loadFailed(); return; }
    var d = r.data || {};
    var rows = d.rows || d.items || d.list || [];
    st.total = Number(d.total != null ? d.total : rows.length);
    if (st.page > 1 && !rows.length) { st.page = 1; return spLoad(k); }
    live[cfg.arr] = rows;
    live.totals = live.totals || {};
    var t = d.totals || {};
    t.count = st.total;
    live.totals[cfg.rpc] = t;
    if (typeof ROUTE !== 'undefined' && ROUTE === k) { try { table(); } catch (e) { console.warn('table', e); } spDecorate(k); }
  }
  function spDecorate(k) {
    var st = spSt(k);
    var pager = document.querySelector('#tbl .pager');
    if (!pager) return;
    var arr = (live[SPL[k].arr] || []).length;
    var from = arr ? (st.page - 1) * st.size + 1 : 0;
    var to = (st.page - 1) * st.size + arr;
    pager.innerHTML = '<span>عرض <bdi dir="ltr">' + from + '–' + to + '</bdi> من ' + st.total + '</span>' +
      '<span class="acts">' + btn('السابق', 'chevron-right', '', 'data-sp="prev"') + btn('التالي', 'chevron-left', '', 'data-sp="next"') + '</span>';
    var bb = document.getElementById('bulk-bar');
    if (bb) bb.style.display = arr ? '' : 'none';
    if (!arr) {
      var em = document.querySelector('#tbl .empty2');
      if (em) em.outerHTML = spEmptyHtml(k, !!(st.q || st.status));
    }
    var prev = pager.querySelector('[data-sp="prev"]'), next = pager.querySelector('[data-sp="next"]');
    if (prev) { prev.disabled = st.page <= 1; prev.onclick = function () { if (st.page > 1) { st.page--; spLoad(k); } }; }
    if (next) { next.disabled = to >= st.total; next.onclick = function () { if (to < st.total) { st.page++; spLoad(k); } }; }
  }
  function spWire(k) {
    var q = document.getElementById('q');
    if (q && !q.__sp) {
      q.__sp = 1;
      var t = null;
      q.addEventListener('input', function () {
        clearTimeout(t);
        t = setTimeout(function () {
          var st = spSt(k); st.q = String(q.value || '').trim(); st.page = 1; spLoad(k);
        }, 350);
      });
    }
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var pill = t.closest('#screen .pills [data-pill]');
    if (!pill) return;
    var k = (typeof ROUTE !== 'undefined') ? ROUTE : '';
    if (!SPL[k] || SPL[k].params.indexOf('p_status') < 0) return;
    e.preventDefault(); e.stopPropagation();
    var st = spSt(k);
    var label = pill.getAttribute('data-pill');
    st.status = (st.status === label) ? '' : label;
    st.page = 1;
    [].slice.call(document.querySelectorAll('#screen .pills [data-pill]')).forEach(function (b) {
      b.classList.toggle('on', b === pill && !!st.status);
    });
    spLoad(k);
  }, true);
  function spRoute(k) {
    if (!SPL[k]) return;
    var st = spSt(k);
    if (!st.q) { var q = document.getElementById('q'); if (q && q.value) st.q = String(q.value).trim(); }
    spWire(k);
    spLoad(k);
  }

  /* ---------- حالات فاضية مصممة لكل قايمة ---------- */
  var SP_EMPTY = {
    invoices: { icon: 'file-text', t: 'مفيش فواتير لسه', d: 'أول فاتورة بيع بتتسجل هنا، وكل الأرقام بتيجي من السيرفر.', cta: ['إنشاء أول فاتورة', 'invoices/new'] },
    'purchase-orders': { icon: 'shopping-cart', t: 'مفيش أوامر شراء لسه', d: 'ابدأ أمر شراء للموردين عشان تتابع الاستلام والفوترة.', cta: ['إنشاء أول أمر شراء', 'purchase-orders/new'] },
    customers: { icon: 'users', t: 'مفيش عملاء لسه', d: 'ضيف أول عميل، وبعدها تقدر تعمل فاتورة باسمه.', cta: ['إضافة أول عميل', 'customers/new'] },
    suppliers: { icon: 'truck', t: 'مفيش موردين لسه', d: 'ضيف الموردين اللي بتشتري منهم عشان أوامر الشراء.', cta: null },
    items: { icon: 'boxes', t: 'مفيش أصناف لسه', d: 'أضف أصنافك أو استوردها من ملف CSV من شاشة الاستيراد.', cta: null },
    expenses: { icon: 'wallet', t: 'مفيش مصروفات في الفترة دي', d: 'غيّر الفترة أو سجّل مصروف جديد.', cta: null }
  };
  function spEmptyHtml(k, filtered) {
    var e = SP_EMPTY[k];
    if (!e) return '<div class="empty2"><span class="chip">' + icon('inbox', 18) + '</span><b>مفيش سجلات</b>جرّب تعديل الفلاتر.</div>';
    if (filtered) return '<div class="empty2"><span class="chip">' + icon('search', 18) + '</span><b>مفيش نتائج مطابقة</b>جرّب كلمة بحث أقل أو امسح الفلتر.</div>';
    return '<div class="empty2"><span class="chip">' + icon(e.icon, 18) + '</span><b>' + e.t + '</b>' + e.d +
      (e.cta ? '<div style="margin-top:14px">' + btn(e.cta[0], 'plus', 'p', 'data-empty-cta="' + e.cta[1] + '"') + '</div>' : '') + '</div>';
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var c = t.closest('[data-empty-cta]');
    if (!c) return;
    e.preventDefault(); e.stopPropagation();
    openRoute(c.getAttribute('data-empty-cta'));
  }, true);

  /* ---------- منيو الحساب ---------- */
  function initialsOf(name) {
    var parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '؟';
    var bare = function (w) { return w.replace(/^ال/, ''); };
    var a = bare(parts[0]).charAt(0) || parts[0].charAt(0);
    var b = parts.length > 1 ? (bare(parts[parts.length - 1]).charAt(0) || parts[parts.length - 1].charAt(0)) : '';
    return a + b;
  }
  function accAvatar(size) {
    var prof = window.__profile || {};
    var nm = prof.full_name || (window.LIVE && window.LIVE.user && window.LIVE.user.name) || '';
    var sz = size || 23;
    return '<span style="width:' + sz + 'px;height:' + sz + 'px;border-radius:50%;background:var(--on);color:var(--pri);display:inline-flex;align-items:center;justify-content:center;font-size:' + Math.round(sz * 0.42) + 'px;font-weight:700;flex:none">' + initialsOf(nm) + '</span>';
  }
  function closeAcc() { var e = document.getElementById('accpop'); if (e) e.remove(); }
  function accMenu(anchor) {
    var open = document.getElementById('accpop');
    closeAcc();
    if (open) return;
    var prof = window.__profile || {};
    var nm = prof.full_name || (window.LIVE && window.LIVE.user && window.LIVE.user.name) || 'مستخدم';
    var email = window.__authEmail || (prof.username ? prof.username + '@erp-pro.local' : '');
    var el = document.createElement('div');
    el.id = 'accpop';
    el.setAttribute('dir', 'rtl');
    el.style.cssText = 'position:fixed;z-index:40;background:#fff;border:1px solid var(--line);border-radius:11px;box-shadow:0 12px 32px #1a1b2e24;padding:6px;min-width:238px';
    el.innerHTML =
      '<div style="display:flex;align-items:center;gap:10px;padding:9px 11px 11px">' +
        accAvatar(34) +
        '<div style="min-width:0"><div style="font-size:12px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + nm + '</div>' +
        '<div class="mut" dir="ltr" style="font-size:10px;text-align:start;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + email + '</div></div>' +
      '</div>' +
      '<div class="mut" style="padding:0 11px 9px;font-size:10px">' + (prof.role ? 'الدور: ' + prof.role : '') + '</div>' +
      '<button id="acc-out" style="display:flex;width:100%;align-items:center;gap:9px;padding:0 11px;height:32px;border-radius:7px;text-align:start;cursor:pointer;color:var(--red);font-size:11px;font-weight:600">' +
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg>' +
        'تسجيل الخروج</button>';
    document.body.appendChild(el);
    var r = anchor.getBoundingClientRect();
    el.style.left = Math.max(8, Math.min(r.left, innerWidth - el.offsetWidth - 8)) + 'px';
    el.style.top = Math.max(8, Math.min(r.bottom + 6, innerHeight - el.offsetHeight - 8)) + 'px';
    document.getElementById('acc-out').addEventListener('click', async function (e) {
      e.preventDefault(); e.stopPropagation();
      closeAcc();
      try { await sb.auth.signOut(); } catch (_) {}
      location.reload();
    });
  }
  function wireAccount() {
    var b = document.querySelector('header .ico[aria-label="الحساب"]');
    if (!b || b.dataset.acc) return;
    b.dataset.acc = '1';
    var prof = window.__profile || {};
    var nm = prof.full_name || (window.LIVE && window.LIVE.user && window.LIVE.user.name) || '';
    if (nm) {
      b.removeAttribute('data-icon');
      b.innerHTML = accAvatar(23);
      b.style.padding = '0';
    }
    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      accMenu(b);
    });
  }
  document.addEventListener('click', function (e) {
    var p = document.getElementById('accpop');
    if (!p) return;
    if (p.contains(e.target)) return;
    if (e.target.closest && e.target.closest('[aria-label="الحساب"]')) return;
    closeAcc();
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAcc(); });

  /* ================= شاشات المحاسبة: ميزان المراجعة / قائمة الدخل / الميزانية العمومية ================= */
  var ACC = { tb: null, is: null, bs: null };
  var ACC_ROUTES = { 'ميزان المراجعة': 'trial-balance', 'قائمة الدخل': 'income-statement', 'الميزانية العمومية': 'balance-sheet',
    'قيود اليومية': 'journal-entries', 'شجرة الحسابات': 'chart-of-accounts', 'مراكز التكلفة': 'cost-centers',
    'خطابات المطالبة': 'claim-letters', 'إعدادات المحاسبة': 'accounting-settings' };

  function accStat(ic, col, val, lbl) {
    return '<div class="card stat"><span class="chip ' + col + '">' + icon(ic, 13) + '</span><b>' + val + '</b><span class="l">' + lbl + '</span></div>';
  }
  function accHead(title, sub, acts) {
    return '<div class="phead"><div class="ptitle"><div><h2>' + title + '</h2><small>' + sub + '</small></div></div><div class="acts">' + acts + '</div></div>';
  }
  function accEmpty(ic, t, d) {
    return '<div class="empty2"><span class="chip">' + icon(ic, 18) + '</span><b>' + t + '</b>' + d + '</div>';
  }
  function accFail(e, fb) {
    return '<div style="padding:18px;color:var(--red)">' + arErr(e, fb) + '</div>';
  }
  function accMoney(v) { return num2(v) + ' <span class="mut">ج.م</span>'; }
  function accOpen(r) {
    openRoute(r);
    try {
      var c = document.querySelector('header h1 [data-crumb]');
      if (c) { c.removeAttribute('data-crumb'); c.style.cursor = 'default'; }
    } catch (e) {}
  }

  /* ---------- ميزان المراجعة ---------- */
  function tbHtml() {
    setTimeout(tbLoad, 30);
    return accHead('ميزان المراجعة', 'أرصدة كل الحسابات من القيود المرحّلة — حركة الفترة والرصيد التراكمي',
        btn('تصدير', 'download', 'g', 'data-acc-csv="tb"') + btn('تحديث', 'rotate-ccw', 'g', 'data-acc-refresh="tb"')) +
      '<div class="stats" id="tb-stats">' +
        accStat('banknote', 'violet', '—', 'إجمالي المدين (الفترة)') +
        accStat('banknote', 'blue', '—', 'إجمالي الدائن (الفترة)') +
        accStat('circle-check', 'green', '—', 'الرصيد المدين') +
        accStat('circle-check', 'orange', '—', 'الرصيد الدائن') +
      '</div>' +
      '<div class="card"><div class="cardhead">' + icon('table', 14) + 'أرصدة الحسابات<span id="tb-badge" style="margin-inline-start:auto"></span></div>' +
      '<div id="tb-body"><div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div></div></div>';
  }
  async function tbLoad() {
    var box = document.getElementById('tb-body');
    if (!box) return;
    box.innerHTML = '<div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div>';
    var res;
    try { res = await sb.rpc('rpc_trial_balance', {}); }
    catch (e) { box.innerHTML = accFail(e, 'مقدرتش أحمّل ميزان المراجعة، جرّب تاني'); return; }
    if (res.error) { box.innerHTML = accFail(res.error, 'مقدرتش أحمّل ميزان المراجعة، جرّب تاني'); return; }
    var dd = res.data || {}, rows = dd.rows || [], t = dd.totals || {};
    ACC.tb = dd;
    var stats = document.getElementById('tb-stats');
    if (stats) stats.innerHTML =
      accStat('banknote', 'violet', accMoney(t.periodDebit), 'إجمالي المدين (الفترة)') +
      accStat('banknote', 'blue', accMoney(t.periodCredit), 'إجمالي الدائن (الفترة)') +
      accStat('circle-check', 'green', accMoney(t.finalDebit), 'الرصيد المدين') +
      accStat('circle-check', 'orange', accMoney(t.finalCredit), 'الرصيد الدائن');
    var badge = document.getElementById('tb-badge');
    if (badge) badge.innerHTML = dd.balanced ? tg('متوازن', 'green') : tg('غير متوازن', 'red');
    if (!rows.length) {
      box.innerHTML = accEmpty('table', 'مفيش أرصدة في الفترة دي', 'لما تتسجل قيود مرحّلة على أي حساب، أرصدته تظهر هنا.');
      return;
    }
    var body = rows.map(function (r) {
      return '<tr><td class="k"><bdi dir="ltr">' + txt(r.accountCode) + '</bdi></td>' +
        '<td>' + txt(r.accountName) + '</td>' +
        '<td>' + txt(r.accountType) + '</td>' +
        '<td>' + num2(r.periodDebit) + '</td>' +
        '<td>' + num2(r.periodCredit) + '</td>' +
        '<td>' + num2(r.finalDebit) + '</td>' +
        '<td>' + num2(r.finalCredit) + '</td></tr>';
    }).join('');
    box.innerHTML = '<div class="tw" style="margin:0"><table style="min-width:820px;width:100%">' +
      '<thead><tr><th>كود الحساب</th><th>اسم الحساب</th><th>النوع</th><th>مدين الفترة</th><th>دائن الفترة</th><th>مدين تراكمي</th><th>دائن تراكمي</th></tr></thead>' +
      '<tbody>' + body + '</tbody>' +
      '<tfoot><tr style="font-weight:700;background:#f9f9fb"><td class="k">الإجمالي</td><td>' + rows.length + ' حساب</td><td></td>' +
        '<td>' + num2(t.periodDebit) + '</td><td>' + num2(t.periodCredit) + '</td>' +
        '<td>' + num2(t.finalDebit) + '</td><td>' + num2(t.finalCredit) + '</td></tr></tfoot></table></div>';
  }

  /* ---------- قائمة الدخل ---------- */
  function isHtml() {
    var y = new Date().getFullYear();
    ACC.is = ACC.is || { from: y + '-01-01', to: ymd(new Date()) };
    setTimeout(isLoad, 30);
    return accHead('قائمة الدخل', 'الإيرادات والمصروفات وصافي الربح للفترة المحددة',
        btn('تصدير', 'download', 'g', 'data-acc-csv="is"') + btn('تحديث', 'rotate-ccw', 'g', 'data-acc-refresh="is"')) +
      '<div class="card sec"><div style="display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end">' +
        '<label class="field2" style="min-width:160px"><span>من تاريخ</span><input class="ctl" type="date" id="is-from" value="' + ACC.is.from + '"></label>' +
        '<label class="field2" style="min-width:160px"><span>إلى تاريخ</span><input class="ctl" type="date" id="is-to" value="' + ACC.is.to + '"></label>' +
        '<button class="b p" id="is-go">' + icon('search', 13) + 'تطبيق</button>' +
      '</div></div>' +
      '<div class="stats" id="is-stats">' +
        accStat('banknote', 'violet', '—', 'إجمالي المبيعات') +
        accStat('boxes', 'blue', '—', 'تكلفة البضاعة المباعة') +
        accStat('chart-line', 'green', '—', 'مجمل الربح') +
        accStat('receipt', 'orange', '—', 'إجمالي المصروفات') +
        accStat('circle-check', 'green', '—', 'صافي الربح') +
      '</div>' +
      '<div class="card" id="is-body"><div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div></div>';
  }
  async function isLoad() {
    var box = document.getElementById('is-body');
    if (!box) return;
    box.innerHTML = '<div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div>';
    var from = (document.getElementById('is-from') || {}).value || ACC.is.from;
    var to = (document.getElementById('is-to') || {}).value || ACC.is.to;
    ACC.is = { from: from, to: to };
    var res;
    try { res = await sb.rpc('rpc_income_statement', { p_start: from, p_end: to }); }
    catch (e) { box.innerHTML = accFail(e, 'مقدرتش أحمّل قائمة الدخل، جرّب تاني'); return; }
    if (res.error) { box.innerHTML = accFail(res.error, 'مقدرتش أحمّل قائمة الدخل، جرّب تاني'); return; }
    var st = res.data || {};
    ACC.isData = st;
    var stats = document.getElementById('is-stats');
    if (stats) stats.innerHTML =
      accStat('banknote', 'violet', accMoney(st.totalSales), 'إجمالي المبيعات') +
      accStat('boxes', 'blue', accMoney(st.cogs), 'تكلفة البضاعة المباعة') +
      accStat('chart-line', 'green', accMoney(st.grossProfit), 'مجمل الربح') +
      accStat('receipt', 'orange', accMoney(st.totalExpenses), 'إجمالي المصروفات') +
      accStat('circle-check', 'green', accMoney(st.netProfitAfterTax), 'صافي الربح');
    var line = function (label, val, strong, kind) {
      var v = num2(val);
      if (kind === 'neg' && Number(val || 0) !== 0) v = '<span style="color:var(--red)">(' + num2(Math.abs(Number(val))) + ')</span>';
      return '<div class="row" style="' + (strong ? 'font-weight:700;font-size:13px' : '') + '"><span>' + label + '</span><b>' + v + '</b></div>';
    };
    var zero = !Number(st.totalSales || 0) && !Number(st.totalExpenses || 0) && !Number(st.otherRevenue || 0) && !Number(st.cogs || 0);
    box.innerHTML = '<div class="cardhead">' + icon('chart-line', 14) + 'قائمة الدخل<span class="mut" style="margin-inline-start:auto;font-weight:400">' + d(from) + ' — ' + d(to) + '</span></div>' +
      '<div class="sec" style="padding-top:6px">' +
      (zero ? '<div class="note" style="margin:8px 0 4px">مفيش حركة إيرادات أو مصروفات في الفترة دي، فكل بنود القائمة أصفار.</div>' : '') +
      line('إجمالي المبيعات', st.totalSales, 0) +
      line('تكلفة البضاعة المباعة', st.cogs, 0, 'neg') +
      line('مجمل الربح', st.grossProfit, 1) +
      line('مصروفات تشغيلية', st.operatingExpenses, 0, 'neg') +
      line('إجمالي المصروفات', st.totalExpenses, 0, 'neg') +
      line('إيرادات أخرى', st.otherRevenue, 0) +
      line('إجمالي الإيرادات', st.totalRevenue, 0) +
      line('صافي الربح قبل الضريبة', st.netProfitBeforeTax, 1) +
      (st.taxEnabled ? line('الضريبة', st.tax, 0, 'neg') : '') +
      line('صافي الربح بعد الضريبة', st.netProfitAfterTax, 1) +
      '</div>';
    var go = document.getElementById('is-go');
    if (go) go.onclick = function () { isLoad(); };
  }

  /* ---------- الميزانية العمومية ---------- */
  function bsHtml() {
    setTimeout(bsLoad, 30);
    return accHead('الميزانية العمومية', 'الأصول والخصوم وحقوق الملكية من الأرصدة الحالية',
        btn('تصدير', 'download', 'g', 'data-acc-csv="bs"') + btn('تحديث', 'rotate-ccw', 'g', 'data-acc-refresh="bs"')) +
      '<div class="stats" id="bs-stats">' +
        accStat('landmark', 'violet', '—', 'إجمالي الأصول') +
        accStat('banknote', 'orange', '—', 'إجمالي الخصوم') +
        accStat('shield-check', 'blue', '—', 'حقوق الملكية') +
        accStat('circle-check', 'green', '—', 'الأرباح المحتجزة') +
      '</div>' +
      '<div id="bs-body"><div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div></div>';
  }
  function bsTable(title, ic, list, total, totalLbl) {
    var rows = (list || []).map(function (x) {
      return '<tr><td>' + txt(x.name) + '</td><td>' + num2(x.balance) + '</td></tr>';
    }).join('');
    return '<div class="card" style="min-width:0"><div class="cardhead">' + icon(ic, 14) + title +
      '<span class="mut" style="margin-inline-start:auto;font-weight:400">' + (list || []).length + '</span></div>' +
      ((list || []).length ? '<div class="tw" style="margin:0"><table style="width:100%"><thead><tr><th>البند</th><th>الرصيد</th></tr></thead><tbody>' + rows + '</tbody>' +
        '<tfoot><tr style="font-weight:700;background:#f9f9fb"><td>' + totalLbl + '</td><td>' + num2(total) + '</td></tr></tfoot></table></div>'
        : accEmpty(ic, 'مفيش بنود هنا', 'أرصدة هذا القسم هتظهر أول ما تتسجل.')) +
      '</div>';
  }
  async function bsLoad() {
    var box = document.getElementById('bs-body');
    if (!box) return;
    box.innerHTML = '<div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div>';
    var res;
    try { res = await sb.rpc('rpc_balance_sheet', {}); }
    catch (e) { box.innerHTML = accFail(e, 'مقدرتش أحمّل الميزانية العمومية، جرّب تاني'); return; }
    if (res.error) { box.innerHTML = accFail(res.error, 'مقدرتش أحمّل الميزانية العمومية، جرّب تاني'); return; }
    var bsd = res.data || {};
    ACC.bsData = bsd;
    var sum = function (l) { return (l || []).reduce(function (s, x) { return s + Number(x.balance || 0); }, 0); };
    var aT = sum(bsd.assets), lT = sum(bsd.liabilities), eT = sum(bsd.equity) + Number(bsd.retainedEarnings || 0);
    var stats = document.getElementById('bs-stats');
    if (stats) stats.innerHTML =
      accStat('landmark', 'violet', accMoney(aT), 'إجمالي الأصول') +
      accStat('banknote', 'orange', accMoney(lT), 'إجمالي الخصوم') +
      accStat('shield-check', 'blue', accMoney(sum(bsd.equity)), 'حقوق الملكية') +
      accStat('circle-check', 'green', accMoney(bsd.retainedEarnings), 'الأرباح المحتجزة');
    var diff = Math.round((aT - (lT + eT)) * 100) / 100;
    box.innerHTML = '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:14px;align-items:start">' +
      bsTable('الأصول', 'landmark', bsd.assets, aT, 'إجمالي الأصول') +
      '<div style="display:flex;flex-direction:column;gap:14px;min-width:0">' +
        bsTable('الخصوم', 'banknote', bsd.liabilities, lT, 'إجمالي الخصوم') +
        bsTable('حقوق الملكية', 'shield-check', bsd.equity, sum(bsd.equity), 'إجمالي حقوق الملكية') +
        '<div class="card sec" style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:14px 18px">' +
          '<span style="font-weight:700">الأرباح المحتجزة</span><b>' + num2(bsd.retainedEarnings) + '</b></div>' +
        '<div class="card sec" style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:14px 18px;border-color:#cbb8fb">' +
          '<span style="font-weight:700">إجمالي حقوق الملكية والأرباح المحتجزة</span><b>' + num2(eT) + '</b></div>' +
      '</div></div>' +
      '<div class="note" style="display:flex;justify-content:space-between;align-items:center;gap:10px">' +
        '<span>الأصول مقابل الخصوم + حقوق الملكية</span>' +
        '<span>' + (diff === 0 ? tg('متوازنة', 'green') : tg('فرق ' + num2(Math.abs(diff)), 'red')) + '</span></div>';
  }

  function wireAccounting() {
    if (wired.acc) return; wired.acc = true;
    PAGES['trial-balance'] = { t: 'ميزان المراجعة', sec: 'المحاسبة', html: tbHtml };
    PAGES['income-statement'] = { t: 'قائمة الدخل', sec: 'المحاسبة', html: isHtml };
    PAGES['balance-sheet'] = { t: 'الميزانية العمومية', sec: 'المحاسبة', html: bsHtml };
    PAGES['journal-entries'] = { t: 'قيود اليومية', sec: 'المحاسبة', html: jeHtml };
    PAGES['chart-of-accounts'] = { t: 'شجرة الحسابات', sec: 'المحاسبة', html: coaHtml };
    PAGES['cost-centers'] = { t: 'مراكز التكلفة', sec: 'المحاسبة', html: ccHtml };
    PAGES['claim-letters'] = { t: 'خطابات المطالبة', sec: 'المحاسبة', html: clHtml };
    PAGES['accounting-settings'] = { t: 'إعدادات المحاسبة', sec: 'المحاسبة', html: setHtml };
    var selRaw = window.select;
    if (typeof selRaw === 'function') {
      window.select = function (b) {
        selRaw(b);
        try {
          var sub = b.closest && b.closest('.sub');
          var nm = ((b.querySelector('span') || b).textContent || '').trim();
          if (sub && ACC_ROUTES[nm]) accOpen(ACC_ROUTES[nm]);
        } catch (e) { console.warn('acc nav', e); }
      };
    }
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var rf = t.closest('[data-acc-refresh]');
      if (rf) {
        e.preventDefault(); e.stopPropagation();
        var k = rf.getAttribute('data-acc-refresh');
        if (k === 'tb') tbLoad(); else if (k === 'is') isLoad(); else if (k === 'bs') bsLoad();
        else if (k === 'je') jeLoad(); else if (k === 'coa') coaLoad(); else if (k === 'cc') ccLoad();
        else if (k === 'cl') clLoad(); else if (k === 'set') setLoad();
      }
    }, true);
  }
  wireAccounting();
  try { wireNavSnap(); } catch (e) {}

  /* ================= شاشات المحاسبة: قيود اليومية / شجرة الحسابات / مراكز التكلفة / خطابات المطالبة / إعدادات المحاسبة ================= */
  var ACC2 = { je: null, coa: null, cc: null, cl: null, set: null };

  function accCsv(name, header, rows) {
    download(name, csvText(header, rows));
    toast('تم تنزيل ' + name);
  }

  /* ---------- قيود اليومية ---------- */
  function jeHtml() {
    setTimeout(jeLoad, 30);
    return accHead('قيود اليومية', 'كل القيود المرحّلة من الدفاتر — رأس القيد وبنوده',
        btn('تصدير', 'download', 'g', 'data-acc-csv="je"') + btn('تحديث', 'rotate-ccw', 'g', 'data-acc-refresh="je"')) +
      '<div class="stats" id="je-stats">' +
        accStat('file-text', 'violet', '—', 'عدد القيود') +
        accStat('banknote', 'blue', '—', 'إجمالي المدين') +
        accStat('banknote', 'green', '—', 'إجمالي الدائن') +
        accStat('circle-check', 'orange', '—', 'الحالة') +
      '</div>' +
      '<div class="card"><div class="cardhead">' + icon('file-text', 14) + 'القيود<span class="mut" id="je-count" style="margin-inline-start:auto;font-weight:400"></span></div>' +
      '<div id="je-body"><div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div></div></div>' +
      '<div class="card" id="je-lines-card" style="display:none"><div class="cardhead">' + icon('table', 14) + '<span id="je-lines-title">بنود القيد</span></div>' +
      '<div id="je-lines"><div style="padding:18px;color:var(--mut)">اختار قيد من الجدول فوق.</div></div></div>';
  }
  async function jeLoad() {
    var box = document.getElementById('je-body');
    if (!box) return;
    box.innerHTML = '<div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div>';
    var hRes, lRes, aRes;
    try {
      hRes = await sb.from('journal_headers').select('id,entry_number,entry_date,description,reference,source,deleted_at').is('deleted_at', null).order('entry_date', { ascending: false }).limit(500);
      lRes = await sb.from('journal_lines').select('id,header_id,line_no,account_id,debit,credit,description,deleted_at').is('deleted_at', null).limit(5000);
      aRes = await sb.from('accounts').select('id,code,name,type').limit(1000);
    } catch (e) { box.innerHTML = accFail(e, 'مقدرتش أحمّل القيود، جرّب تاني'); return; }
    if (hRes.error) { box.innerHTML = accFail(hRes.error, 'مقدرتش أحمّل القيود، جرّب تاني'); return; }
    var heads = hRes.data || [], lines = lRes.data || [], accs = aRes.data || [];
    var accById = {}; accs.forEach(function (a) { accById[a.id] = a; });
    var byHead = {}; lines.forEach(function (l) { (byHead[l.header_id] = byHead[l.header_id] || []).push(l); });
    ACC2.je = { heads: heads, lines: lines, accById: accById, byHead: byHead };
    var tD = 0, tC = 0;
    heads.forEach(function (h) {
      (byHead[h.id] || []).forEach(function (l) { tD += Number(l.debit || 0); tC += Number(l.credit || 0); });
    });
    var stats = document.getElementById('je-stats');
    if (stats) stats.innerHTML =
      accStat('file-text', 'violet', String(heads.length), 'عدد القيود') +
      accStat('banknote', 'blue', accMoney(tD), 'إجمالي المدين') +
      accStat('banknote', 'green', accMoney(tC), 'إجمالي الدائن') +
      accStat('circle-check', 'orange', (Math.round(tD * 100) === Math.round(tC * 100) ? tg('متوازن', 'green') : tg('فرق', 'red')), 'الحالة');
    var cnt = document.getElementById('je-count');
    if (cnt) cnt.textContent = heads.length + ' قيد';
    if (!heads.length) {
      box.innerHTML = accEmpty('file-text', 'مفيش قيود يومية لسه', 'أول قيد يتسجل هنا، وبنوده تظهر تحته.');
      return;
    }
    var body = heads.map(function (h) {
      var ls = byHead[h.id] || [];
      var dsum = ls.reduce(function (s, l) { return s + Number(l.debit || 0); }, 0);
      var csum = ls.reduce(function (s, l) { return s + Number(l.credit || 0); }, 0);
      return '<tr data-je="' + h.id + '" style="cursor:pointer"><td class="k"><bdi dir="ltr">' + txt(h.entry_number) + '</bdi></td>' +
        '<td>' + d(h.entry_date) + '</td><td>' + txt(h.description) + '</td>' +
        '<td class="mut" style="white-space:normal;overflow:visible;text-overflow:clip;word-break:break-all;font-size:10px;height:auto;padding-top:6px;padding-bottom:6px"><bdi dir="ltr">' + txt(h.reference) + '</bdi></td>' +
        '<td>' + tg(txt(h.source), 'violet') + '</td>' +
        '<td>' + num2(dsum) + '</td><td>' + num2(csum) + '</td></tr>';
    }).join('');
    box.innerHTML = '<div class="tw" style="margin:0"><table style="min-width:820px;width:100%"><thead><tr><th>رقم القيد</th><th>التاريخ</th><th>البيان</th><th>المرجع</th><th>المصدر</th><th>مدين</th><th>دائن</th></tr></thead><tbody>' + body + '</tbody></table></div>';
    jePick(heads[0].id);
  }
  function jePick(id) {
    var d0 = ACC2.je;
    if (!d0) return;
    var h = (d0.heads || []).filter(function (x) { return x.id === id; })[0];
    var ls = (d0.byHead[id] || []).slice().sort(function (a, b) { return Number(a.line_no || 0) - Number(b.line_no || 0); });
    var card = document.getElementById('je-lines-card');
    var box = document.getElementById('je-lines');
    var title = document.getElementById('je-lines-title');
    if (!card || !box) return;
    card.style.display = '';
    if (title) title.textContent = 'بنود القيد ' + (h ? txt(h.entry_number) : '');
    if (!ls.length) {
      box.innerHTML = accEmpty('table', 'مفيش بنود على القيد ده', 'أي قيد لازم يكون فيه سطرين على الأقل، مدين ودائن.');
      return;
    }
    var tD = 0, tC = 0;
    var rows = ls.map(function (l) {
      tD += Number(l.debit || 0); tC += Number(l.credit || 0);
      var a = d0.accById[l.account_id] || {};
      return '<tr><td>' + txt(l.line_no) + '</td><td class="k"><bdi dir="ltr">' + txt(a.code) + '</bdi></td><td>' + txt(a.name) + '</td>' +
        '<td>' + txt(l.description) + '</td><td>' + num2(l.debit) + '</td><td>' + num2(l.credit) + '</td></tr>';
    }).join('');
    box.innerHTML = '<div class="tw" style="margin:0"><table style="min-width:700px;width:100%"><thead><tr><th>#</th><th>الحساب</th><th>الاسم</th><th>البيان</th><th>مدين</th><th>دائن</th></tr></thead><tbody>' + rows + '</tbody>' +
      '<tfoot><tr style="font-weight:700;background:#f9f9fb"><td colspan="4">الإجمالي</td><td>' + num2(tD) + '</td><td>' + num2(tC) + '</td></tr></tfoot></table></div>';
  }

  /* ---------- شجرة الحسابات ---------- */
  function coaHtml() {
    setTimeout(coaLoad, 30);
    return accHead('شجرة الحسابات', 'كل الحسابات بتسلسلها — المجموعات وفروعها',
        btn('تصدير', 'download', 'g', 'data-acc-csv="coa"') + btn('تحديث', 'rotate-ccw', 'g', 'data-acc-refresh="coa"')) +
      '<div class="stats" id="coa-stats">' +
        accStat('table', 'violet', '—', 'إجمالي الحسابات') +
        accStat('boxes', 'blue', '—', 'مجموعات') +
        accStat('file-text', 'green', '—', 'حسابات ترحيل') +
        accStat('circle-check', 'orange', '—', 'غير مفعّلة') +
      '</div>' +
      '<div class="card"><div class="cardhead">' + icon('table', 14) + 'الحسابات<span class="mut" id="coa-count" style="margin-inline-start:auto;font-weight:400"></span></div>' +
      '<div id="coa-body"><div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div></div></div>';
  }
  async function coaLoad() {
    var box = document.getElementById('coa-body');
    if (!box) return;
    box.innerHTML = '<div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div>';
    var res;
    try { res = await sb.from('accounts').select('id,code,name,type,parent_id,is_group,active').order('code').limit(2000); }
    catch (e) { box.innerHTML = accFail(e, 'مقدرتش أحمّل شجرة الحسابات، جرّب تاني'); return; }
    if (res.error) { box.innerHTML = accFail(res.error, 'مقدرتش أحمّل شجرة الحسابات، جرّب تاني'); return; }
    var list = res.data || [];
    ACC2.coa = list;
    var groups = list.filter(function (a) { return a.is_group; }).length;
    var inactive = list.filter(function (a) { return !a.active; }).length;
    var stats = document.getElementById('coa-stats');
    if (stats) stats.innerHTML =
      accStat('table', 'violet', String(list.length), 'إجمالي الحسابات') +
      accStat('boxes', 'blue', String(groups), 'مجموعات') +
      accStat('file-text', 'green', String(list.length - groups), 'حسابات ترحيل') +
      accStat('circle-check', 'orange', String(inactive), 'غير مفعّلة');
    var cnt = document.getElementById('coa-count');
    if (cnt) cnt.textContent = list.length + ' حساب';
    if (!list.length) {
      box.innerHTML = accEmpty('table', 'مفيش حسابات لسه', 'شجرة الحسابات بتتبني من إعدادات المحاسبة أو من الاستيراد.');
      return;
    }
    var byParent = {}, roots = [];
    list.forEach(function (a) { if (a.parent_id) (byParent[a.parent_id] = byParent[a.parent_id] || []).push(a); else roots.push(a); });
    var rows = [];
    var walk = function (node, depth) {
      rows.push({ a: node, depth: depth });
      (byParent[node.id] || []).forEach(function (c) { walk(c, depth + 1); });
    };
    roots.forEach(function (r) { walk(r, 0); });
    var body = rows.map(function (r) {
      var a = r.a;
      var pad = 10 + r.depth * 18;
      return '<tr><td class="k" style="padding-inline-start:' + pad + 'px"><bdi dir="ltr">' + txt(a.code) + '</bdi></td>' +
        '<td style="font-weight:' + (a.is_group ? '700' : '400') + '">' + txt(a.name) + '</td>' +
        '<td>' + txt(a.type) + '</td>' +
        '<td>' + (a.is_group ? tg('مجموعة', 'violet') : tg('ترحيل', '')) + '</td>' +
        '<td>' + (a.active ? tg('مفعّل', 'green') : tg('موقوف', 'red')) + '</td></tr>';
    }).join('');
    box.innerHTML = '<div class="tw" style="margin:0"><table style="min-width:720px;width:100%"><thead><tr><th>الكود</th><th>اسم الحساب</th><th>النوع</th><th>التصنيف</th><th>الحالة</th></tr></thead><tbody>' + body + '</tbody></table></div>';
  }

  /* ---------- مراكز التكلفة ---------- */
  function ccHtml() {
    setTimeout(ccLoad, 30);
    return accHead('مراكز التكلفة', 'تقسيم المصروفات والإيرادات على مراكز التكلفة',
        btn('تصدير', 'download', 'g', 'data-acc-csv="cc"') + btn('تحديث', 'rotate-ccw', 'g', 'data-acc-refresh="cc"')) +
      '<div class="stats" id="cc-stats">' +
        accStat('target', 'violet', '—', 'عدد المراكز') +
        accStat('circle-check', 'green', '—', 'المفعّلة') +
      '</div>' +
      '<div class="card"><div class="cardhead">' + icon('target', 14) + 'المراكز<span class="mut" id="cc-count" style="margin-inline-start:auto;font-weight:400"></span></div>' +
      '<div id="cc-body"><div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div></div></div>';
  }
  async function ccLoad() {
    var box = document.getElementById('cc-body');
    if (!box) return;
    box.innerHTML = '<div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div>';
    var res;
    try { res = await sb.from('cost_centers').select('*').limit(500); }
    catch (e) { box.innerHTML = accFail(e, 'مقدرتش أحمّل مراكز التكلفة، جرّب تاني'); return; }
    if (res.error) { box.innerHTML = accFail(res.error, 'مقدرتش أحمّل مراكز التكلفة، جرّب تاني'); return; }
    var list = res.data || [];
    ACC2.cc = list;
    var stats = document.getElementById('cc-stats');
    if (stats) stats.innerHTML =
      accStat('target', 'violet', String(list.length), 'عدد المراكز') +
      accStat('circle-check', 'green', String(list.filter(function (x) { return x.active !== false; }).length), 'المفعّلة');
    var cnt = document.getElementById('cc-count');
    if (cnt) cnt.textContent = list.length + ' مركز';
    if (!list.length) {
      box.innerHTML = accEmpty('target', 'مفيش مراكز تكلفة لسه', 'الجدول موجود في الداتابيز وفاضي — أول مركز يتضاف يظهر هنا.');
      return;
    }
    var body = list.map(function (x) {
      return '<tr><td class="k"><bdi dir="ltr">' + txt(x.code || x.id) + '</bdi></td><td>' + txt(x.name) + '</td><td>' + (x.active === false ? tg('موقوف', 'red') : tg('مفعّل', 'green')) + '</td></tr>';
    }).join('');
    box.innerHTML = '<div class="tw" style="margin:0"><table style="min-width:520px;width:100%"><thead><tr><th>الكود</th><th>المركز</th><th>الحالة</th></tr></thead><tbody>' + body + '</tbody></table></div>';
  }

  /* ---------- خطابات المطالبة ---------- */
  function clHtml() {
    setTimeout(clLoad, 30);
    return accHead('خطابات المطالبة', 'خطابات المطالبة المالية المرسلة للعملاء والموردين',
        btn('تحديث', 'rotate-ccw', 'g', 'data-acc-refresh="cl"')) +
      '<div class="card"><div class="cardhead">' + icon('file-text', 14) + 'الخطابات</div>' +
      '<div id="cl-body"><div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div></div></div>';
  }
  async function clLoad() {
    var box = document.getElementById('cl-body');
    if (!box) return;
    box.innerHTML = '<div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div>';
    var res;
    try { res = await sb.from('claim_letters').select('*').limit(200); }
    catch (e) { box.innerHTML = accEmpty('file-text', 'جدول خطابات المطالبة لسه مش موجود في الداتابيز', 'الشاشة جاهزة ومستنية الجدول — مش هعرض داتا وهمية مكانه.'); return; }
    if (res.error) {
      box.innerHTML = accEmpty('file-text', 'جدول خطابات المطالبة لسه مش موجود في الداتابيز', 'الشاشة جاهزة ومستنية الجدول — مش هعرض داتا وهمية مكانه.');
      return;
    }
    var list = res.data || [];
    if (!list.length) {
      box.innerHTML = accEmpty('file-text', 'مفيش خطابات مطالبة لسه', 'أول خطاب يتسجل يظهر هنا.');
      return;
    }
    var cols = Object.keys(list[0]).filter(function (k) { return k !== 'id'; }).slice(0, 6);
    var body = list.map(function (x) {
      return '<tr>' + cols.map(function (k, i) { return '<td class="' + (i === 0 ? 'k' : '') + '">' + txt(x[k]) + '</td>'; }).join('') + '</tr>';
    }).join('');
    box.innerHTML = '<div class="tw" style="margin:0"><table style="min-width:600px;width:100%"><thead><tr>' + cols.map(function (k) { return '<th>' + txt(k) + '</th>'; }).join('') + '</tr></thead><tbody>' + body + '</tbody></table></div>';
  }

  /* ---------- إعدادات المحاسبة ---------- */
  var ACC_SET_KEYS = [
    ['currency', 'العملة'], ['inventoryValuationMethod', 'طريقة تقييم المخزون'],
    ['taxEnabled', 'الضريبة مفعّلة'], ['taxRate', 'نسبة الضريبة %'],
    ['vatEnabled', 'ضريبة القيمة المضافة'], ['vatMode', 'طريقة حساب الضريبة'], ['vatDefaultRate', 'نسبة القيمة المضافة %'],
    ['vatPayableAccountId', 'حساب ضريبة القيمة المضافة المستحقة'],
    ['defaultTreasuryAccountId', 'الخزينة الافتراضية'], ['terms_days', 'مهلة السداد (يوم)'],
    ['operatingMode', 'وضع التشغيل'], ['brandName', 'اسم العلامة']
  ];
  function setHtml() {
    setTimeout(setLoad, 30);
    return accHead('إعدادات المحاسبة', 'الإعدادات المحاسبية المحفوظة في الداتابيز — للعرض فقط',
        btn('تحديث', 'rotate-ccw', 'g', 'data-acc-refresh="set"')) +
      '<div class="note">الإعدادات دي بتتحكم في الضريبة والتقييم والخزينة الافتراضية. الشاشة بتعرض المحفوظ فعلاً في الداتابيز؛ التعديل محتاج موافقة سيف قبل ما أوصّل الحفظ.</div>' +
      '<div class="card"><div class="cardhead">' + icon('settings', 14) + 'القيم الحالية</div>' +
      '<div id="set-body"><div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div></div></div>';
  }
  async function setLoad() {
    var box = document.getElementById('set-body');
    if (!box) return;
    box.innerHTML = '<div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div>';
    var res;
    try { res = await sb.from('settings').select('key,value'); }
    catch (e) { box.innerHTML = accFail(e, 'مقدرتش أحمّل الإعدادات، جرّب تاني'); return; }
    if (res.error) { box.innerHTML = accFail(res.error, 'مقدرتش أحمّل الإعدادات، جرّب تاني'); return; }
    var map = {}; (res.data || []).forEach(function (x) { map[x.key] = x.value; });
    ACC2.set = map;
    var accNames = {};
    if (ACC2.coa) ACC2.coa.forEach(function (a) { accNames[a.id] = a.code + ' — ' + a.name; });
    var rows = ACC_SET_KEYS.map(function (k) {
      var v = map[k[0]];
      var show = (v === undefined || v === null || v === '') ? '<span class="mut">— مش متسجل —</span>' : txt(v);
      if (/AccountId$/.test(k[0]) && v) show = txt(accNames[v] || v);
      if (/^(true|false)$/.test(String(v))) show = (String(v) === 'true' ? tg('مفعّل', 'green') : tg('موقوف', ''));
      return '<tr><td class="k"><bdi dir="ltr">' + txt(k[0]) + '</bdi><small>' + txt(k[1]) + '</small></td><td>' + show + '</td></tr>';
    }).join('');
    box.innerHTML = '<div class="tw" style="margin:0"><table style="min-width:560px;width:100%"><thead><tr><th>الإعداد</th><th>القيمة</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  /* ---------- تصدير CSV ---------- */
  function accExport(kind) {
    if (kind === 'tb') {
      var tb = ACC.tb;
      if (!tb || !(tb.rows || []).length) { toast('مفيش بيانات تتصدّر'); return; }
      accCsv('trial-balance.csv', ['كود الحساب', 'اسم الحساب', 'النوع', 'مدين الفترة', 'دائن الفترة', 'مدين تراكمي', 'دائن تراكمي'],
        tb.rows.map(function (r) { return [r.accountCode, r.accountName, r.accountType, r.periodDebit, r.periodCredit, r.finalDebit, r.finalCredit]; })
          .concat([['الإجمالي', '', '', tb.totals.periodDebit, tb.totals.periodCredit, tb.totals.finalDebit, tb.totals.finalCredit]]));
      return;
    }
    if (kind === 'je') {
      var d0 = ACC2.je;
      if (!d0 || !(d0.heads || []).length) { toast('مفيش بيانات تتصدّر'); return; }
      var rows = [];
      d0.heads.forEach(function (h) {
        (d0.byHead[h.id] || []).forEach(function (l) {
          var a = d0.accById[l.account_id] || {};
          rows.push([h.entry_number, h.entry_date, h.description, h.reference, a.code, a.name, l.description, l.debit, l.credit]);
        });
      });
      accCsv('journal-entries.csv', ['رقم القيد', 'التاريخ', 'البيان', 'المرجع', 'كود الحساب', 'اسم الحساب', 'بيان السطر', 'مدين', 'دائن'], rows);
      return;
    }
    if (kind === 'coa') {
      if (!ACC2.coa || !ACC2.coa.length) { toast('مفيش بيانات تتصدّر'); return; }
      accCsv('chart-of-accounts.csv', ['الكود', 'اسم الحساب', 'النوع', 'مجموعة', 'مفعّل'],
        ACC2.coa.map(function (a) { return [a.code, a.name, a.type, a.is_group ? 'نعم' : 'لا', a.active ? 'نعم' : 'لا']; }));
      return;
    }
    if (kind === 'cc') {
      if (!ACC2.cc || !ACC2.cc.length) { toast('مفيش بيانات تتصدّر'); return; }
      accCsv('cost-centers.csv', ['الكود', 'المركز', 'مفعّل'], ACC2.cc.map(function (x) { return [x.code || x.id, x.name, x.active === false ? 'لا' : 'نعم']; }));
      return;
    }
    if (kind === 'is') {
      var st = ACC.isData;
      if (!st) { toast('مفيش بيانات تتصدّر'); return; }
      accCsv('income-statement.csv', ['البند', 'المبلغ'], [
        ['إجمالي المبيعات', st.totalSales], ['تكلفة البضاعة المباعة', st.cogs], ['مجمل الربح', st.grossProfit],
        ['مصروفات تشغيلية', st.operatingExpenses], ['إجمالي المصروفات', st.totalExpenses], ['إيرادات أخرى', st.otherRevenue],
        ['إجمالي الإيرادات', st.totalRevenue], ['صافي الربح قبل الضريبة', st.netProfitBeforeTax], ['الضريبة', st.tax],
        ['صافي الربح بعد الضريبة', st.netProfitAfterTax]
      ]);
      return;
    }
   live.js — يربط واجهة سيف بالبيانات الحية.
   مفيش أي بيانات وهمية هنا. لو مفيش صفوف، الشاشة بتطلع فاضية.
   ============================================================ */
(function () {
  'use strict';
  var SB = 'https://tmeeujfsjslcbddbhgsd.supabase.co';
  var KEY = 'sb_publishable_6mFEehK4a8_kvJNXs0aNQg_W93K9-0u';
  var sb = window.supabase.createClient(SB, KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
  window.__sb = sb;

  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };

  function d(v) {
    if (!v) return '—';
    var x = new Date(v);
    if (isNaN(x)) return '—';
    return x.toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  function m(v) {
    var n = Number(v || 0);
    return '<bdi dir="ltr">' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</bdi> ج.م';
  }
  function tg(t, c) { return '<span class="tag2 ' + (c || '') + '">' + (t || '—') + '</span>'; }
  function txt(v) { return (v === null || v === undefined || v === '') ? '—' : String(v); }
  function ph(v) { return v ? '<small><bdi dir="ltr">' + v + '</bdi></small>' : ''; }
  function nameCell(n, sub) { return (n || '—') + (sub ? '<small>' + sub + '</small>' : ''); }

  var live = { customers: [], suppliers: [], invoices: [], pos: [], pinv: [], receipts: [], products: [], suppliersById: {}, months: [] };

  function q(table, params) {
    return sb.from(table).select(params.sel || '*', params.count ? { count: 'exact' } : undefined)
      .is('deleted_at', null)
      .order(params.order || 'id', { ascending: !!params.asc })
      .limit(params.limit || 1000)
      .then(function (r) {
        if (r.error) { LOAD_ERRORS.push({ fn: table, msg: r.error.message }); return []; }
        return r.data || [];
      });
  }

  function months12() {
    var out = [], now = new Date();
    for (var i = 11; i >= 0; i--) { var x = new Date(now.getFullYear(), now.getMonth() - i, 1); out.push({ y: x.getFullYear(), m: x.getMonth() }); }
    return out;
  }
  function series(rows, dateField, valField) {
    var ms = live.months, out = ms.map(function () { return 0; });
    (rows || []).forEach(function (r) {
      var dt = new Date(r[dateField] || r.created_at); if (isNaN(dt)) return;
      for (var i = 0; i < ms.length; i++) if (ms[i].y === dt.getFullYear() && ms[i].m === dt.getMonth()) { out[i] += Number(r[valField] || 0); }
    });
    return out.map(function (v) { return Math.round(v); });
  }


  async function loadUser() {
    try {
      var u = await sb.auth.getUser();
      var id = u.data && u.data.user && u.data.user.id;
      var p = await sb.from('profiles').select('full_name,username,role').eq('id', id).single();
      var st = await sb.from('settings').select('key,value');
      var company = '';
      (st.data || []).forEach(function (r) { if (/^(companyName|company_name|brandName|company)$/.test(r.key)) company = r.value; });
      window.LIVE.user = { name: (p.data && p.data.full_name) || '', company: company || '' };
      window.__authEmail = (u.data && u.data.user && u.data.user.email) || '';
      window.__profile = p.data || null; window.__userErr = (p.error && p.error.message) || null;
    } catch (e) { console.warn('user', e); }
  }

  var LOAD_ERRORS = [];
  var FN_LABEL = {
    rpc_invoices_list: 'فواتير المبيعات', rpc_purchase_orders_list: 'أوامر الشراء',
    rpc_customers_list: 'العملاء', rpc_suppliers_list: 'الموردون',
    rpc_purchase_invoices_list: 'فواتير المشتريات', rpc_purchase_receipts_list: 'إذون الاستلام',
    rpc_quotations_list: 'عروض الأسعار', rpc_sales_orders_list: 'أوامر البيع',
    rpc_items_list: 'الأصناف', rpc_expenses_list: 'المصروفات', rpc_dashboard_summary: 'لوحة التحكم'
  };
  function loadFailed() {
    var host = document.getElementById('screen');
    var box = document.getElementById('load-err');
    if (!LOAD_ERRORS.length) { if (box) box.remove(); return; }
    try { console.error('[ERP] فشل تحميل: ' + LOAD_ERRORS.map(function (e) { return e.fn + ' → ' + e.msg; }).join(' | ')); } catch (_) {}
    if (!host) { LOAD_ERRORS = []; return; }
    if (!box) { box = document.createElement('div'); box.id = 'load-err'; host.insertBefore(box, host.firstChild); }
    box.innerHTML = '<div class="card" style="margin:0 0 12px;border:1px solid #e0b4b4;background:#fdf4f4">' +
      '<div class="cardhead" style="color:#a12626">' + icon('circle-alert', 14) + 'فيه بيانات مجتش من السيرفر</div>' +
      '<div style="padding:12px 16px;font-size:12px;line-height:1.9">' +
      LOAD_ERRORS.map(function (e) {
        return '<div>• <b>' + txt(FN_LABEL[e.fn] || e.fn) + '</b>: <span class="mut">' + txt(e.msg) + '</span></div>';
      }).join('') +
      '<button class="b g" id="load-retry" style="margin-top:8px">' + icon('rotate-ccw', 13) + 'إعادة المحاولة</button></div></div>';
    var btn = document.getElementById('load-retry');
    if (btn) btn.onclick = function () {
      LOAD_ERRORS = [];
      var b2 = document.getElementById('load-err'); if (b2) b2.remove();
      loadAll().then(function () { buildData(); applyLists(); loadFailed(); });
    };
    LOAD_ERRORS = [];
  }
  function pk(o, names) {
    if (!o) return null;
    for (var i = 0; i < names.length; i++) { if (o[names[i]] != null && o[names[i]] !== '') return o[names[i]]; }
    return null;
  }
  async function rl(fn, params) {
    var prm = {}, k;
    try {
      var isLimit = /sales_orders_list|delivery_notes_list|returns_list/.test(fn);
      var base = params || {};
      for (var k in base) prm[k] = base[k];
      if (isLimit) { if (prm.p_limit == null) prm.p_limit = 200; }
      else if (prm.p_size == null) prm.p_size = 200;
      var r = await sb.rpc(fn, prm);
      if (r.error) throw r.error;
      var d = r.data || {};
      var rows = d.rows || d.orders || d.notes || d.list || [];
      live.totals = live.totals || {};
      live.totals[fn] = d.totals || { count: d.total != null ? d.total : rows.length };
      return rows;
    } catch (e) {
      var msg = (e && e.message) ? e.message : String(e);
      LOAD_ERRORS.push({ fn: fn, msg: msg });
      try { console.error('[ERP] ' + fn + ': ' + msg); } catch (_) {}
      return [];
    }
  }
  async function loadAll() {
    live.months = months12();
    var res = await Promise.all([
      rl('rpc_customers_list'),
      rl('rpc_suppliers_list'),
      rl('rpc_invoices_list'),
      rl('rpc_purchase_orders_list'),
      rl('rpc_purchase_invoices_list'),
      rl('rpc_purchase_receipts_list'),
      q('products', { order: 'id', limit: 5000 }),
      q('accounts', { order: 'code', asc: true, limit: 500 }),
      q('journal_lines', { order: 'id', limit: 5000 }),
      q('journal_headers', { order: 'entry_date', limit: 5000 })
    ]);
    live.customers = res[0]; live.suppliers = res[1]; live.invoices = res[2]; live.pos = res[3];
    live.pinv = res[4]; live.receipts = res[5]; live.products = res[6]; live.accounts = res[7]; live.jl = res[8]; live.jh = res[9] || [];
    live.headerDate = {};
    live.jh.forEach(function (h) { live.headerDate[h.id] = h.entry_date; });
    live.suppliersById = {};
    try {
      var all = await sb.from('suppliers').select('id,name');
      (all.data || []).forEach(function (s) { live.suppliersById[s.id] = s.name; });
    } catch (e) {}
    live.suppliers.forEach(function (s) { live.suppliersById[s.id] = s.name; });
    try { await loadLedger(); } catch (e) {}
    loadFailed();
  }

  /* مجاميع الدفاتر بقت من rpc_trial_balance / rpc_income_statement — مفيش جمع على journal_lines في المتصفح */
  function ledgerTotals() { return live.tbTotals || { finalDebit: 0, finalCredit: 0 }; }
  async function loadLedger() {
    try {
      var r = await sb.rpc('rpc_trial_balance', {});
      if (!r.error && r.data) live.tbTotals = r.data.totals || null;
    } catch (e) {}
  }

  var PERIOD = { kind: 'year', label: 'هذا العام', from: null, to: null };
  function rangeFor(kind) {
    var now = new Date(), y = now.getFullYear();
    if (kind === 'day') return { from: new Date(y, now.getMonth(), now.getDate(), 0, 0, 0), to: new Date(y, now.getMonth(), now.getDate(), 23, 59, 59) };
    if (kind === 'month') return { from: new Date(y, now.getMonth(), 1), to: new Date(y, now.getMonth() + 1, 0, 23, 59, 59) };
    if (kind === 'quarter') { var q = Math.floor(now.getMonth() / 3); return { from: new Date(y, q * 3, 1), to: new Date(y, q * 3 + 3, 0, 23, 59, 59) }; }
    if (kind === 'year') return { from: new Date(y, 0, 1), to: new Date(y, 11, 31, 23, 59, 59) };
    return { from: null, to: null };
  }
  function inRange(ds) {
    if (!ds) return true;
    var d = new Date(ds);
    if (isNaN(d)) return true;
    if (PERIOD.from && d < PERIOD.from) return false;
    if (PERIOD.to && d > PERIOD.to) return false;
    return true;
  }

  /* ---------- الداشبورد من الدالة (مفيش حساب في المتصفح) ---------- */
  var DASH_SEQ = 0;
  function ymd(d) {
    if (!d) return null;
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function dashRange() {
    var r = rangeFor(PERIOD.kind);
    var f = PERIOD.from || r.from || new Date(new Date().getFullYear(), 0, 1);
    var t = PERIOD.to || r.to || new Date();
    return { f: ymd(f), t: ymd(t) };
  }
  function seriesToMonths(list, key) {
    var out = (live.months || []).map(function () { return 0; });
    (list || []).forEach(function (x) {
      var per = String(x.period || x.month || x.day || '');
      var y = Number(per.slice(0, 4)), m = Number(per.slice(5, 7)) - 1;
      for (var i = 0; i < (live.months || []).length; i++) {
        if (live.months[i].y === y && live.months[i].m === m) { out[i] += Number(x[key] || 0); return; }
      }
    });
    return out.map(function (v) { return Math.round(v); });
  }
  async function refreshDash() {
    var my = ++DASH_SEQ;
    var rg = dashRange();
    var res;
    try { res = await sb.rpc('rpc_dashboard_summary', { p_from: rg.f, p_to: rg.t }); }
    catch (e) { try { console.error('[ERP] dashboard: ' + (e && e.message ? e.message : e)); } catch (_) {} return; }
    if (res.error) { try { console.error('[ERP] dashboard: ' + res.error.message); } catch (_) {} try { toast('مقدرتش أحمّل أرقام الداشبورد، جرّب تاني'); } catch (_) {} return; }
    if (my !== DASH_SEQ) return;
    var d = res.data || {};
    var D = window.LIVE;
    if (!D) return;
    live.dash = d;
    var sales = d.sales || {}, pur = d.purchases || {}, exp = d.expenses || {};
    D.fin = { sales: Math.round(Number(sales.total || 0)), cogs: Math.round(Number(sales.cogs || 0)), opex: Math.round(Number(exp.total || 0)) };
    D.netProfit = Math.round(Number(d.net_profit || 0));
    D.receivables = Math.round(Number(d.receivables || 0));
    D.payables = Math.round(Number(d.payables || 0));
    D.cashTotal = Math.round(Number(d.cash_total || 0));
    D.salesCount = Number(sales.count || 0);
    D.purchasesCount = Number(pur.count || 0);
    D.grossProfit = Math.round(Number(sales.gross_profit || 0));
    D.invStatusCounts = d.invoices_by_status || null;
    D.lowStock = d.low_stock || [];
    D.topProducts = d.top_products || [];
    if (Array.isArray(d.series) && d.series.length) {
      D.sales = seriesToMonths(d.series, 'sales');
      D.purchases = seriesToMonths(d.series, 'purchases');
      D.expenses = seriesToMonths(d.series, 'expenses');
    }
    try {
      var ir = await sb.rpc('rpc_items_list', { p_page: 1, p_size: 500 });
      if (!ir.error && ir.data) {
        var tt = ir.data.totals || {};
        var rows = ir.data.rows || [];
        var tot = Number(ir.data.total || 0);
        var outN = 0;
        if (tot <= rows.length) { rows.forEach(function (x) { if (Number(x.quantity || 0) <= 0) outN++; }); }
        live.stockTotals = { stock_value: Number(tt.stock_value || 0), count: tot, low_stock_count: Number(tt.low_stock_count || 0), out_count: outN };
      }
    } catch (e) {}
    /* مفيش نداء لـbuildData هنا: buildData بتنادي refreshDash، فالنداء العكسي بيعمل حلقة لا نهائية */
    var dc = d.counts || {};
    D.counts = {
      customers: Number(dc.customers || 0), suppliers: Number(dc.suppliers || 0),
      items: Number(dc.products || 0), draftSales: Number(dc.draft_sales || 0), draftBuy: Number(dc.draft_purchase || 0),
      materials: 0
    };
    D.openOrders = Number(dc.open_orders || 0);
    D.overdueSales = (d.overdue_sales || []).slice(0, 5).map(function (x) { return [x.party_name || '—', Math.round(Number(x.remaining || 0)), Number(x.days_late || 0)]; });
    D.overdueBuy = (d.overdue_purchase || []).slice(0, 5).map(function (x) { return [x.party_name || '—', Math.round(Number(x.remaining || 0)), Number(x.days_late || 0)]; });
    try {
      var ar = await sb.rpc('rpc_aging_report', { p_as_of: null });
      if (!ar.error && ar.data) {
        var ct = ar.data.customers_totals || {}, st = ar.data.suppliers_totals || {};
        D.aging = { labels: ['غير متأخر', '1–30 يوماً', '31–60 يوماً', '61–90 يوماً', 'أكثر من 90 يوماً'],
          ar: [Number(ct.not_due || 0), Number(ct.d1_30 || 0), Number(ct.d31_60 || 0), Number(ct.d61_90 || 0), Number(ct.over_90 || 0)],
          ap: [Number(st.not_due || 0), Number(st.d1_30 || 0), Number(st.d31_60 || 0), Number(st.d61_90 || 0), Number(st.over_90 || 0)] };
      }
    } catch (e) {}
    if (live.stockTotals && D.stock) {
      D.stock.value = Number(live.stockTotals.stock_value || 0);
      D.stock.items = Number(live.stockTotals.count || 0);
      D.stock.low = Number(live.stockTotals.low_stock_count || 0);
      D.stock.out = Number(live.stockTotals.out_count || 0);
    }
    if (window.__recalc) window.__recalc();
    /* الأرقام دي بتيجي بعد الرسم، فلازم نعيد رسم لوحة التحكم لو هي المعروضة */
    try {
      var hm = document.getElementById('home');
      if (hm && !hm.hidden) { var on = document.querySelector('.tab.on'); if (on) on.click(); }
    } catch (e) {}
  }

  function buildData() {
    var D = window.LIVE;
    var today = new Date(); today.setHours(0, 0, 0, 0);
    /* العدادات والمتأخرات بتيجي من rpc_dashboard_summary (live.dash)، مش من مصفوفة مقطوعة */
    var dash = live.dash || {};
    var dc = dash.counts || {};

    Object.assign(D, {
      counts: {
        customers: Number(dc.customers || 0), suppliers: Number(dc.suppliers || 0),
        items: Number(dc.products || 0), draftSales: Number(dc.draft_sales || 0), draftBuy: Number(dc.draft_purchase || 0),
        materials: 0
      },
      openOrders: Number(dc.open_orders || 0),
      overdueSales: (dash.overdue_sales || []).slice(0, 5).map(function (x) { return [x.party_name || '—', Math.round(Number(x.remaining || 0)), Number(x.days_late || 0)]; }),
      overdueBuy: (dash.overdue_purchase || []).slice(0, 5).map(function (x) { return [x.party_name || '—', Math.round(Number(x.remaining || 0)), Number(x.days_late || 0)]; }),
      customers: live.customers.slice(0, 5).map(function (c) { return [c.name, Math.round(Number(c.total_purchases || 0))]; }),
      suppliers: live.suppliers.slice(0, 5).map(function (s) { return [s.name, 0]; }),
      cash: [], expenses: [], salesGroups: [], buyGroups: [],
      salesStatus: [], buyStatus: [],
      aging: { labels: ['غير متأخر', '1–30 يوماً', '31–60 يوماً', '61–90 يوماً', 'أكثر من 90 يوماً'], ar: [0, 0, 0, 0, 0], ap: [0, 0, 0, 0, 0] },
      stock: { value: Number(live.stockTotals && live.stockTotals.stock_value || 0), items: Number(live.stockTotals && live.stockTotals.count || 0), low: Number(live.stockTotals && live.stockTotals.low_stock_count || 0), out: Number(live.stockTotals && live.stockTotals.out_count || 0), inQty: D.stock.inQty.map(function () { return 0; }), outQty: D.stock.outQty.map(function () { return 0; }), warehouses: [], top: [], groups: [] }
    });
    if (window.__recalc) window.__recalc();
    try { refreshDash(); } catch (e) {}
  }

  /* ---------- صفوف القوايم ---------- */
  function invStatus(i) {
    if ((i.doc_status || '') === 'voided') return tg('ملغي', '');
    if (Number(i.remaining || 0) <= 0) return tg('مدفوعة', 'green');
    var today = new Date(); today.setHours(0, 0, 0, 0);
    if (i.due_date && new Date(i.due_date) < today) return tg('متأخر السداد', 'red');
    if (Number(i.paid || 0) > 0) return tg('مسدد جزئياً', 'blue');
    return tg('غير مسدد', 'orange');
  }
  function poStatus(p) {
    if ((p.doc_status || '') === 'voided') return tg('ملغي', '');
    if (p.doc_status === 'draft') return tg('مسودة', '');
    return tg('معتمد', 'green');
  }

  function applyLists() {
    var L = (typeof LISTS !== 'undefined') ? LISTS : null; if (!L) return;

    L.customers.rows = function () {
      return live.customers.map(function (c) {
        return ['<bdi dir="ltr">' + String(c.id).slice(0, 8) + '</bdi>', txt(c.name), '—', '—', txt(c.phone), '—', '—', '—'];
      });
    };
    L.customers.stats = [['users', 'violet', live.customers.length, 'إجمالي العملاء'],
      ['circle-check', 'green', live.customers.length, 'العملاء النشطون'],
      ['building-2', 'blue', live.customers.filter(function (c) { return Number(c.order_count || 0) > 0; }).length, 'عملاء لهم تعامل'],
      ['user-check', 'orange', live.customers.filter(function (c) { return !Number(c.order_count || 0); }).length, 'بدون تعامل']];

    if (L.suppliers) {
      L.suppliers.rows = function () {
        return live.suppliers.map(function (s) {
          return [txt(s.name), txt(pk(s, ['contact', 'phone', 'contact_person', 'mobile']) || '—'),
            txt(pk(s, ['email', 'contact_email']) || '—'), m(pk(s, ['balance', 'current_balance', 'opening_balance']) || 0),
            m(pk(s, ['total_purchases', 'purchases_total']) || 0), String(pk(s, ['orders_count', 'open_orders']) || 0),
            tg('مفعّل', 'green')];
        });
      };
      var supTot = (live.totals || {})['rpc_suppliers_list'] || {};
      var supCount = supTot.count != null ? supTot.count : live.suppliers.length;
      L.suppliers.stats = [['users', 'violet', supCount, 'إجمالي الموردين'],
        ['circle-check', 'green', live.suppliers.filter(function (x) { return !Number(pk(x, ['orders_count']) || 0); }).length, 'بدون تعامل'],
        ['building-2', 'blue', live.suppliers.filter(function (x) { return Number(pk(x, ['open_orders']) || 0) > 0; }).length, 'لديهم أوامر مفتوحة'],
        ['user-check', 'orange', live.suppliers.filter(function (x) { return Number(pk(x, ['balance']) || 0) > 0; }).length, 'عليهم أرصدة']];
    }

    if (L.invoices) {
      L.invoices.addTo = 'invoices/new';
      L.invoices.rows = function () {
        return live.invoices.map(function (i) {
          return ['<bdi dir="ltr">' + txt(pk(i, ['invoice_number', 'number'])) + '</bdi>',
            nameCell(pk(i, ['customer_name', 'party_name', 'customer']), pk(i, ['customer_phone', 'party_phone'])),
            invStatus(i), txt(pk(i, ['payment_method', 'payment']) || '—'), d(pk(i, ['invoice_date', 'date'])),
            d(i.due_date), m(i.total), m(i.voided ? 0 : (pk(i, ['net_remaining', 'remaining']) || 0))];
        });
      };
      var invTot = (live.totals || {})['rpc_invoices_list'] || {};
      L.invoices.stats = [['banknote', 'violet', m(invTot.total || 0), 'إجمالي الفواتير (' + (invTot.count || 0) + ')'],
        ['file-text', 'orange', m(invTot.paid || 0), 'المحصل'],
        ['circle-alert', 'red', m(invTot.remaining || 0), 'المتبقي'],
        ['circle-check', 'green', m(invTot.credits_total || 0), 'إشعارات دائن'],
        ['rotate-ccw', 'red', m(invTot.net_remaining || 0), 'الصافي المتبقي']];
    }

    if (L['purchase-orders']) {
      L['purchase-orders'].addTo = 'purchase-orders/new';
      L['purchase-orders'].rows = function () {
        return live.pos.map(function (p) {
          return ['<bdi dir="ltr">' + txt(p.order_number) + '</bdi>', nameCell(live.suppliersById[p.supplier_id] || '—'),
            poStatus(p), d(p.order_date), d(p.due_date), m(p.total), m(p.remaining)];
        });
      };
      var poTot = (live.totals || {})['rpc_purchase_orders_list'] || {};
      L['purchase-orders'].stats = [['banknote', 'violet', m(poTot.total || 0), 'إجمالي المشتريات (' + (poTot.count || 0) + ')'],
        ['package', 'orange', m(poTot.remaining || 0), 'المتبقي'],
        ['file-text', 'blue', m(poTot.amount_paid || 0), 'المدفوع'],
        ['circle-check', 'green', (live.pos.filter(function (p) { return p.doc_status === 'posted'; }).length), 'معتمد']];
    }

    if (L['purchase-invoices']) {
      L['purchase-invoices'].rows = function () {
        return live.pinv.map(function (p) {
          return ['<bdi dir="ltr">' + txt(p.invoice_number) + '</bdi>', nameCell(live.suppliersById[p.supplier_id] || '—'),
            txt(p.supplier_invoice_number), d(p.invoice_date), d(p.due_date), m(p.total_base)];
        });
      };
    }

    if (L['receipts']) {
      L['receipts'].rows = function () {
        return live.receipts.map(function (r) {
          return ['<bdi dir="ltr">' + txt(r.receipt_number || r.id).slice(0, 18) + '</bdi>', nameCell(live.suppliersById[r.supplier_id] || '—'), d(r.receipt_date || r.created_at)];
        });
      };
    }

    /* القوايم اللي ملهاش جدول في الداتابيز: فاضية بصراحة */
    ['quotations', 'orders', 'delivery-notes', 'credit-notes', 'cash-invoice', 'sales-persons', 'sales-teams',
      'rep-expenses', 'customer-groups', 'territories', 'payment-term-rules', 'loyalty-programs', 'debit-notes', 'cash-expense',
      'stock', 'transfers', 'adjustments', 'supplier-groups', 'buy-config'].forEach(function (k) {
        if (!L[k]) return;
        L[k].rows = function () { return []; };
        if (L[k].stats) L[k].stats = L[k].stats.map(function (x) {
          var money0 = (typeof x[2] === 'string' && x[2].indexOf('ج.م') >= 0);
          return [x[0], x[1], money0 ? m(0) : 0, x[3]];
        });
      });
    try { wireExtras(); } catch (e) { console.warn('extras', e); }
    try { wireExpenses(); } catch (e) { console.warn('expenses', e); }
    try { wireRepExpenses(); } catch (e) { console.warn('repexp', e); }
    try { wireMoreLists(); } catch (e) { console.warn('morelists', e); }
    try { wireBulk(); } catch (e) { console.warn('bulk', e); }
    try { wireImport(); } catch (e) { console.warn('import', e); }
  }


  /* ---------- أزرار الشغل ---------- */
  function fieldVal(label) {
    var els = [].slice.call(document.querySelectorAll('#screen input, #screen textarea, #screen select'));
    for (var i = 0; i < els.length; i++) {
      var l = els[i].closest('label') || els[i].parentElement;
      if (l && (l.textContent || '').indexOf(label) >= 0) return (els[i].value || '').trim();
    }
    return '';
  }
  function arErr(e, fallback) {
    var msg = String((e && (e.message || e.error_description || e.details || e.hint)) || '');
    try { console.error('[ERP] ' + msg); } catch (_) {}
    if (/[\u0600-\u06FF]/.test(msg)) return msg;
    return fallback || 'حصل خطأ، جرّب تاني';
  }
  function csvText(header, rows) {
    var esc = function (v) { v = String(v == null ? '' : v).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); return '"' + v.replace(/"/g, '""') + '"'; };
    return '\ufeff' + [header.map(esc).join(',')].concat(rows.map(function (r) { return r.map(esc).join(','); })).join('\r\n');
  }
  function download(name, text) {
    var b = new Blob([text], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  /* ---------- شاشة المصروفات النقدية: جدول حقيقي من rpc_expenses_list ---------- */
  var EXP = { from: '', to: '', q: '', cat: '', rows: [], total: 0, page: 1, size: 50 };
  function expListHtml() {
    return '<div class="card" style="margin-top:14px" id="exp-card">' +
      '<div class="cardhead">' + icon('wallet', 14) + 'المصروفات المسجلة</div>' +
      '<div style="padding:12px 16px;display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end">' +
      '<label class="field2" style="min-width:150px"><span>من تاريخ</span><input class="ctl" type="date" id="exp-from"></label>' +
      '<label class="field2" style="min-width:150px"><span>إلى تاريخ</span><input class="ctl" type="date" id="exp-to"></label>' +
      '<label class="field2" style="min-width:180px"><span>بحث في المسمى</span><input class="ctl" id="exp-q" placeholder="اسم أو وصف المصروف"></label>' +
      '<label class="field2" style="min-width:150px"><span>الفئة</span><select class="ctl" id="exp-cat"><option value="">كل الفئات</option></select></label>' +
      '<button class="b p" id="exp-go">' + icon('search', 13) + 'تطبيق</button></div>' +
      '<div style="padding:0 16px 12px"><b id="exp-amount">0.00</b> <span class="mut">إجمالي المصروفات (من السيرفر)</span></div>' +
      '<div class="tw" style="margin:0"><table style="min-width:700px"><thead><tr><th>التاريخ</th><th>المسمى</th><th>الفئة</th><th>الحساب</th><th>المبلغ</th></tr></thead>' +
      '<tbody id="exp-rows"><tr><td colspan="5"><div style="padding:16px;text-align:center;color:var(--mut)">جارٍ التحميل…</div></td></tr></tbody></table></div></div>';
  }
  function expMoney(v) { return (Number(v || 0)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  async function loadExpenses() {
    var body = document.getElementById('exp-rows');
    if (!body) return;
    var prm = { p_page: 1, p_size: EXP.size };
    if (EXP.from) prm.p_from = EXP.from;
    if (EXP.to) prm.p_to = EXP.to;
    if (EXP.q) prm.p_search = EXP.q;
    if (EXP.cat) prm.p_main_category = EXP.cat;
    var res;
    try { res = await sb.rpc('rpc_expenses_list', prm); }
    catch (e) { body.innerHTML = '<tr><td colspan="5"><div style="padding:16px;text-align:center">' + arErr(e, 'مقدرتش أحمّل المصروفات، جرّب تاني') + '</div></td></tr>'; return; }
    if (res.error) { body.innerHTML = '<tr><td colspan="5"><div style="padding:16px;text-align:center">' + arErr(res.error, 'مقدرتش أحمّل المصروفات، جرّب تاني') + '</div></td></tr>'; return; }
    var dd = res.data || {};
    var rows = dd.rows || [];
    EXP.rows = rows; EXP.total = dd.total || rows.length;
    var amtEl = document.getElementById('exp-amount');
    if (amtEl) amtEl.textContent = expMoney((dd.totals && (dd.totals.amount != null ? dd.totals.amount : dd.totals.total)) || 0) + ' ج.م';
    var catSel = document.getElementById('exp-cat');
    if (catSel && catSel.options.length <= 1) {
      var cats = {};
      rows.forEach(function (r) { var c = pk(r, ['main_category', 'category', 'account_name']); if (c) cats[c] = 1; });
      Object.keys(cats).forEach(function (c) {
        var o = document.createElement('option'); o.value = c; o.textContent = c; catSel.appendChild(o);
      });
    }
    if (!rows.length) {
      body.innerHTML = '<tr><td colspan="5"><div style="padding:16px;text-align:center;color:var(--mut)">لا توجد مصروفات مسجلة</div></td></tr>';
      return;
    }
    body.innerHTML = rows.map(function (r) {
      return '<tr><td>' + d(pk(r, ['expense_date', 'date', 'created_at'])) + '</td><td>' + txt(pk(r, ['description', 'notes', 'name', 'title']) || '—') +
        '</td><td>' + txt(pk(r, ['main_category', 'category']) || '—') + '</td><td>' + txt(pk(r, ['account_name', 'payment_account', 'account']) || '—') +
        '</td><td><bdi dir="ltr">' + expMoney(pk(r, ['amount', 'total', 'value'])) + '</bdi></td></tr>';
    }).join('');
  }
  /* ---------- ربط فورم المصروف النقدي بالدوال الحقيقية ---------- */
  function ceField(label) {
    var wrap = [].slice.call(document.querySelectorAll('#screen .field, #screen .field2, #screen label'));
    for (var i = 0; i < wrap.length; i++) {
      var t = (wrap[i].textContent || '');
      if (t.indexOf(label) >= 0) {
        var c = wrap[i].querySelector('input, select, textarea');
        if (c) return c;
      }
    }
    return null;
  }
  async function ceFillCategories() {
    var sel = ceField('حساب المصروف');
    if (!sel || sel.tagName !== 'SELECT' || sel.dataset.live) return;
    try {
      var r = await sb.rpc('rpc_expense_categories', {});
      if (r.error) throw r.error;
      var rows = (r.data && r.data.rows) || [];
      if (!rows.length) return;
      sel.innerHTML = '<option value="">اختر حساباً...</option>' + rows.map(function (c) {
        var v = pk(c, ['category', 'name', 'code']) || '';
        return '<option value="' + txt(v) + '">' + txt(v) + '</option>';
      }).join('');
      sel.dataset.live = '1';
    } catch (e) { try { console.error('[ERP] expense categories: ' + (e && e.message ? e.message : e)); } catch (_) {} }
  }
  async function ceFillTreasury() {
    var sel = ceField('تم الدفع من');
    if (!sel || sel.tagName !== 'SELECT' || sel.dataset.live) return;
    try {
      var r = await sb.from('treasury_accounts').select('id,name,type,current_balance,active');
      var accs = (r.data || []).filter(function (a) { return a.active !== false; });
      if (!accs.length) return;
      sel.innerHTML = '<option value="">اختر الحساب...</option>' + accs.map(function (a) {
        return '<option value="' + a.id + '">' + txt((a.name || '') + (a.type ? ' — ' + a.type : '')) + '</option>';
      }).join('');
      sel.dataset.live = '1';
    } catch (e) { try { console.error('[ERP] treasury: ' + (e && e.message ? e.message : e)); } catch (_) {} }
  }
  async function ceSave() {
    var amountEl = ceField('المبلغ');
    var catEl = ceField('حساب المصروف');
    var payEl = ceField('تم الدفع من');
    var dateEl = ceField('التاريخ');
    var descEl = ceField('الوصف');
    var amount = Number((amountEl || {}).value || 0);
    var cat = (catEl || {}).value || '';
    var treasury = (payEl || {}).value || '';
    if (!(amount > 0)) { toast('اكتب مبلغ أكبر من صفر'); return; }
    if (!cat) { toast('اختر حساب المصروف'); return; }
    if (!treasury) { toast('اختر الحساب اللي اتدفع منه'); return; }
    var dt = (dateEl || {}).value || new Date().toISOString().slice(0, 10);
    var iso = new Date(dt + 'T12:00:00').toISOString();
    try {
      var r = await sb.rpc('rpc_add_expense', {
        p_main_category: cat,
        p_amount: amount,
        p_expense_date: iso,
        p_description: (descEl || {}).value || null,
        p_payment_method: 'نقدي',
        p_treasury_account_id: treasury,
        p_entry_date: dt
      });
      if (r.error) throw r.error;
      toast('تم تسجيل المصروف');
      if (amountEl) amountEl.value = '';
      if (descEl) descEl.value = '';
      await loadExpenses();
    } catch (e) { toast(arErr(e, 'مقدرتش أسجّل المصروف، جرّب تاني')); }
  }
  function ceWire() {
    var btn = [].slice.call(document.querySelectorAll('#screen button')).filter(function (b) {
      return (b.getAttribute('data-act') === 'expense') || /تسجيل المصروف/.test(b.textContent || '');
    })[0];
    if (!btn || btn.dataset.live) return;
    btn.dataset.live = '1';
    btn.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      ceSave();
    }, true);
  }

  function wireExpenses() {
    var ce = (typeof PAGES !== 'undefined') ? PAGES['cash-expense'] : null;
    if (!ce || ce.__wired) return;
    var orig = ce.html;
    ce.html = function () {
      var out = '';
      try { out = orig(); } catch (e) { out = ''; }
      setTimeout(function () {
        var go = document.getElementById('exp-go');
        if (go) go.onclick = function () {
          EXP.from = (document.getElementById('exp-from') || {}).value || '';
          EXP.to = (document.getElementById('exp-to') || {}).value || '';
          EXP.q = (document.getElementById('exp-q') || {}).value || '';
          EXP.cat = (document.getElementById('exp-cat') || {}).value || '';
          loadExpenses();
        };
        ceFillCategories();
        ceFillTreasury();
        ceWire();
        loadExpenses();
      }, 30);
      return out + expListHtml();
    };
    ce.__wired = 1;
  }

  /* ---------- شاشة مصروفات المناديب: قايمة + إضافة + تعديل + حذف ---------- */
  var REPX = { rows: [], reps: [], editing: null, from: '', to: '', q: '', rep: '' };
  var REPX_STATUS = ['معلق', 'معتمد', 'مرفوض', 'ملغي'];
  function repxStatusTag(s) {
    var v = String(s || 'معلق');
    if (v === 'معتمد') return tg(v, 'green');
    if (v === 'مرفوض') return tg(v, 'red');
    if (v === 'ملغي') return tg(v, '');
    return tg(v, 'orange');
  }
  function repxRepName(id) {
    for (var i = 0; i < REPX.reps.length; i++) { if (REPX.reps[i].id === id) return pk(REPX.reps[i], ['name', 'full_name', 'rep_name']) || '—'; }
    return '—';
  }
  function repxFillRepSelects() {
    var opts = (REPX.reps || []).map(function (r) { return '<option value="' + r.id + '">' + txt(pk(r, ['name', 'full_name', 'rep_name']) || '—') + '</option>'; }).join('');
    var a = document.getElementById('repx-rep');
    if (a) a.innerHTML = '<option value="">اختر المندوب...</option>' + opts;
    var b = document.getElementById('repx-filter-rep');
    if (b) b.innerHTML = '<option value="">كل المناديب</option>' + opts;
  }
  function repxHtml() {
    var repOpts = REPX.reps.map(function (r) {
      return '<option value="' + r.id + '">' + txt(pk(r, ['name', 'full_name', 'rep_name']) || '—') + '</option>';
    }).join('');
    var stOpts = REPX_STATUS.map(function (s) { return '<option value="' + s + '">' + s + '</option>'; }).join('');
    return '<div class="phead"><div class="ptitle"><h2>مصروفات المناديب</h2><small>سجل مصروفات مناديب البيع مع الإضافة والتعديل والحذف</small></div>' +
      '<button class="b p" id="repx-new">' + icon('plus', 13) + 'مصروف جديد</button></div>' +
      '<div class="card" id="repx-cards"><div style="padding:16px;color:var(--mut)">جارٍ التحميل…</div></div>' +
      '<div class="card" id="repx-form-card" style="display:none;margin-top:12px"><div class="cardhead" id="repx-form-title">مصروف جديد</div>' +
      '<div style="padding:16px"><div class="grid g2">' +
      '<label class="field2"><span>المندوب *</span><select class="ctl" id="repx-rep"><option value="">اختر المندوب...</option>' + repOpts + '</select></label>' +
      '<label class="field2"><span>المبلغ *</span><input class="ctl" type="number" min="0" step="0.01" id="repx-amount" placeholder="0.00"></label>' +
      '<label class="field2"><span>التاريخ *</span><input class="ctl" type="date" id="repx-date"></label>' +
      '<label class="field2"><span>الفئة</span><input class="ctl" id="repx-cat" placeholder="مواصلات، ضيافة..."></label>' +
      '<label class="field2"><span>الوصف</span><input class="ctl" id="repx-desc" placeholder="وصف المصروف"></label>' +
      '<label class="field2"><span>الحالة</span><select class="ctl" id="repx-status">' + stOpts + '</select></label>' +
      '</div><div style="display:flex;gap:8px;margin-top:12px">' +
      '<button class="b p" id="repx-save">حفظ</button><button class="b g" id="repx-cancel">إلغاء</button></div></div></div>' +
      '<div class="card" style="margin-top:12px"><div class="cardhead">' + icon('receipt', 14) + 'المصروفات المسجلة</div>' +
      '<div style="padding:12px 16px;display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end">' +
      '<label class="field2" style="min-width:150px"><span>من تاريخ</span><input class="ctl" type="date" id="repx-from"></label>' +
      '<label class="field2" style="min-width:150px"><span>إلى تاريخ</span><input class="ctl" type="date" id="repx-to"></label>' +
      '<label class="field2" style="min-width:170px"><span>بحث</span><input class="ctl" id="repx-q" placeholder="وصف أو فئة"></label>' +
      '<label class="field2" style="min-width:170px"><span>المندوب</span><select class="ctl" id="repx-filter-rep"><option value="">كل المناديب</option>' + repOpts + '</select></label>' +
      '<button class="b p" id="repx-go">' + icon('search', 13) + 'تطبيق</button></div>' +
      '<div class="tw" style="margin:0"><table style="min-width:760px"><thead><tr><th>التاريخ</th><th>المندوب</th><th>الفئة</th><th>الوصف</th><th>المبلغ</th><th>الحالة</th><th></th></tr></thead>' +
      '<tbody id="repx-rows"><tr><td colspan="7"><div style="padding:16px;text-align:center;color:var(--mut)">جارٍ التحميل…</div></td></tr></tbody></table></div></div>';
  }
  function repxCards(t) {
    t = t || {};
    var card = function (ic, col, val, lbl) {
      return '<div class="card stat"><span class="chip ' + col + '">' + icon(ic, 13) + '</span><b>' + val + '</b><span class="l">' + lbl + '</span></div>';
    };
    return '<div class="stats">' + card('receipt', 'violet', String(t.count || 0), 'عدد المصروفات') +
      card('banknote', 'blue', expMoney(t.amount || 0) + ' ج.م', 'الإجمالي') +
      card('circle-check', 'green', expMoney(t.approved_amount || 0) + ' ج.م', 'المعتمد') +
      card('clock', 'orange', expMoney(t.pending_amount || 0) + ' ج.م', 'المعلق') + '</div>';
  }
  async function repxLoadReps() {
    try {
      var r = await sb.rpc('rpc_sales_reps_list', { p_size: 200 });
      if (r.error) throw r.error;
      REPX.reps = (r.data && (r.data.rows || r.data.reps)) || [];
    } catch (e) { REPX.reps = []; try { console.error('[ERP] reps: ' + (e && e.message ? e.message : e)); } catch (_) {} }
  }
  async function repxLoad() {
    var tb = document.getElementById('repx-rows');
    var cardsEl = document.getElementById('repx-cards');
    if (!tb) return;
    var prm = { p_page: 1, p_size: 200 };
    if (REPX.from) prm.p_from = REPX.from;
    if (REPX.to) prm.p_to = REPX.to;
    if (REPX.q) prm.p_search = REPX.q;
    if (REPX.rep) prm.p_rep_id = REPX.rep;
    var res;
    try { res = await sb.rpc('rpc_sales_rep_expenses_list', prm); }
    catch (e) { tb.innerHTML = '<tr><td colspan="7"><div style="padding:16px;text-align:center">' + arErr(e, 'مقدرتش أحمّل المصروفات، جرّب تاني') + '</div></td></tr>'; return; }
    if (res.error) { tb.innerHTML = '<tr><td colspan="7"><div style="padding:16px;text-align:center">' + arErr(res.error, 'مقدرتش أحمّل المصروفات، جرّب تاني') + '</div></td></tr>'; return; }
    var dd = res.data || {};
    REPX.rows = dd.rows || [];
    if (cardsEl) cardsEl.innerHTML = repxCards(dd.totals || {});
    if (!REPX.rows.length) {
      tb.innerHTML = '<tr><td colspan="7"><div style="padding:16px;text-align:center;color:var(--mut)">لا توجد سجلات</div></td></tr>';
      return;
    }
    tb.innerHTML = REPX.rows.map(function (r, i) {
      return '<tr data-repx="' + i + '"><td>' + d(pk(r, ['expense_date', 'date'])) + '</td><td>' + txt(pk(r, ['rep_name', 'rep', 'full_name']) || repxRepName(pk(r, ['rep_id', 'sales_rep_id']))) +
        '</td><td>' + txt(pk(r, ['category', 'main_category']) || '—') + '</td><td>' + txt(pk(r, ['description', 'notes']) || '—') +
        '</td><td><bdi dir="ltr">' + expMoney(pk(r, ['amount', 'total'])) + '</bdi></td><td>' + repxStatusTag(pk(r, ['status', 'state'])) +
        '</td><td style="white-space:nowrap"><button class="b g sq" data-repx-edit="' + i + '">' + icon('pencil', 12) + '</button> ' +
        '<button class="b sq" data-repx-del="' + i + '">' + icon('trash-2', 12) + '</button></td></tr>';
    }).join('');
  }
  function repxFillForm(row) {
    var card = document.getElementById('repx-form-card');
    if (!card) return;
    card.style.display = '';
    document.getElementById('repx-form-title').textContent = row ? 'تعديل مصروف' : 'مصروف جديد';
    document.getElementById('repx-rep').value = row ? (pk(row, ['rep_id', 'sales_rep_id']) || '') : '';
    document.getElementById('repx-amount').value = row ? (pk(row, ['amount']) || '') : '';
    document.getElementById('repx-date').value = row ? String(pk(row, ['expense_date', 'date']) || '').slice(0, 10) : new Date().toISOString().slice(0, 10);
    document.getElementById('repx-cat').value = row ? (pk(row, ['category', 'main_category']) || '') : '';
    document.getElementById('repx-desc').value = row ? (pk(row, ['description', 'notes']) || '') : '';
    document.getElementById('repx-status').value = row ? (pk(row, ['status', 'state']) || 'معلق') : 'معلق';
    REPX.editing = row || null;
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  async function repxSave() {
    var rep = (document.getElementById('repx-rep') || {}).value || '';
    var amount = Number((document.getElementById('repx-amount') || {}).value || 0);
    var dt = (document.getElementById('repx-date') || {}).value || '';
    if (!rep) { toast('اختر المندوب الأول'); return; }
    if (!(amount > 0)) { toast('اكتب مبلغ أكبر من صفر'); return; }
    if (!dt) { toast('اختار تاريخ المصروف'); return; }
    var cat = (document.getElementById('repx-cat') || {}).value || null;
    var desc = (document.getElementById('repx-desc') || {}).value || null;
    var st = (document.getElementById('repx-status') || {}).value || 'معلق';
    try {
      var r;
      if (REPX.editing) {
        r = await sb.rpc('rpc_update_sales_rep_expense', {
          p_id: pk(REPX.editing, ['id', 'expense_id']), p_amount: amount, p_expense_date: dt,
          p_category: cat, p_description: desc, p_status: st, p_rep_id: rep
        });
      } else {
        r = await sb.rpc('rpc_add_sales_rep_expense', {
          p_rep_id: rep, p_amount: amount, p_expense_date: dt, p_category: cat, p_description: desc, p_status: st
        });
      }
      if (r.error) throw r.error;
      toast(REPX.editing ? 'تم تعديل المصروف' : 'تم تسجيل المصروف');
      REPX.editing = null;
      var card = document.getElementById('repx-form-card');
      if (card) card.style.display = 'none';
      await repxLoad();
    } catch (e) { toast(arErr(e, 'مقدرتش أحفظ المصروف، جرّب تاني')); }
  }
  async function repxDelete(row) {
    if (!confirm('تحذف المصروف ده؟')) return;
    try {
      var r = await sb.rpc('rpc_delete_sales_rep_expense', { p_id: pk(row, ['id', 'expense_id']) });
      if (r.error) throw r.error;
      toast('تم حذف المصروف');
      await repxLoad();
    } catch (e) { toast(arErr(e, 'مقدرتش أحذف المصروف، جرّب تاني')); }
  }
  function wireRepExpenses() {
    var pg = (typeof PAGES !== 'undefined') ? PAGES['rep-expenses'] : null;
    if (!pg || pg.__wired2) return;
    pg.html = function () {
      setTimeout(async function () {
        await repxLoadReps();
        repxFillRepSelects();
        var n = document.getElementById('repx-new');
        if (n) n.onclick = function () { repxFillForm(null); };
        var c = document.getElementById('repx-cancel');
        if (c) c.onclick = function () { REPX.editing = null; var card = document.getElementById('repx-form-card'); if (card) card.style.display = 'none'; };
        var s = document.getElementById('repx-save');
        if (s) s.onclick = repxSave;
        var go = document.getElementById('repx-go');
        if (go) go.onclick = function () {
          REPX.from = (document.getElementById('repx-from') || {}).value || '';
          REPX.to = (document.getElementById('repx-to') || {}).value || '';
          REPX.q = (document.getElementById('repx-q') || {}).value || '';
          REPX.rep = (document.getElementById('repx-filter-rep') || {}).value || '';
          repxLoad();
        };
        document.addEventListener('click', function (ev) {
          var t = ev.target && ev.target.closest ? ev.target : null;
          if (!t) return;
          var ed = t.closest('[data-repx-edit]');
          if (ed) { repxFillForm(REPX.rows[Number(ed.getAttribute('data-repx-edit'))]); return; }
          var dl = t.closest('[data-repx-del]');
          if (dl) { repxDelete(REPX.rows[Number(dl.getAttribute('data-repx-del'))]); return; }
        }, true);
        await repxLoad();
      }, 20);
      return repxHtml();
    };
    pg.__wired2 = 1;
  }

  /* ---------- ربط إشعارات الدائنة والمدينة والمناديب والفرق ---------- */
  async function loadMoreLists() {
    live.creditNotes = await rl('rpc_credit_notes_list');
    live.debitNotes = await rl('rpc_debit_notes_list');
    live.reps = await rl('rpc_sales_reps_list');
    live.teams = await rl('rpc_sales_teams_list');
    live.returns = await rl('rpc_sale_returns_list');
    live.supReturns = await rl('rpc_supplier_returns_list');
    live.vouchers = await rl('rpc_payment_vouchers_list');
    loadFailed();
  }
  function cnStatus(r) {
    var v = String(pk(r, ['doc_status', 'status', 'state']) || '');
    if (v === 'voided' || v === 'ملغي') return tg('ملغي', '');
    if (v === 'draft' || v === 'مسودة') return tg('مسودة', '');
    if (v === 'posted' || v === 'مرتجع' || v === 'معتمد') return tg('معتمد', 'green');
    return tg(v || '—', 'blue');
  }
  function wireMoreLists() {
    var L = (typeof LISTS !== 'undefined') ? LISTS : null;
    if (!L) return;
    if (L['credit-notes']) {
      L['credit-notes'].rows = function () {
        return (live.creditNotes || []).map(function (r) {
          return ['<bdi dir="ltr">' + txt(pk(r, ['note_number', 'credit_note_number', 'number'])) + '</bdi>',
            nameCell(pk(r, ['customer_name', 'party_name']), pk(r, ['customer_phone', 'party_phone'])),
            '<bdi dir="ltr">' + txt(pk(r, ['invoice_number', 'against_invoice', 'reference']) || '—') + '</bdi>',
            cnStatus(r), d(pk(r, ['note_date', 'date', 'created_at'])),
            m(pk(r, ['total', 'total_net', 'amount']) || 0)];
        });
      };
      var ct = (live.totals || {})['rpc_credit_notes_list'] || {};
      L['credit-notes'].stats = [['banknote', 'violet', m(ct.total || 0), 'إجمالي الإشعارات (' + (ct.count || 0) + ')'],
        ['file-text', 'orange', m(ct.total_net || 0), 'الصافي'],
        ['circle-check', 'green', m(ct.total_tax || 0), 'الضريبة']];
    }
    if (L['debit-notes']) {
      L['debit-notes'].rows = function () {
        return (live.debitNotes || []).map(function (r) {
          return ['<bdi dir="ltr">' + txt(pk(r, ['note_number', 'debit_note_number', 'number'])) + '</bdi>',
            nameCell(pk(r, ['supplier_name', 'party_name']), pk(r, ['supplier_phone', 'party_phone'])),
            '<bdi dir="ltr">' + txt(pk(r, ['invoice_number', 'against_invoice', 'reference']) || '—') + '</bdi>',
            cnStatus(r), d(pk(r, ['note_date', 'date', 'created_at'])),
            m(pk(r, ['total', 'total_net', 'amount']) || 0)];
        });
      };
      var dt = (live.totals || {})['rpc_debit_notes_list'] || {};
      L['debit-notes'].stats = [['banknote', 'violet', m(dt.total || 0), 'إجمالي الإشعارات (' + (dt.count || 0) + ')'],
        ['file-text', 'orange', m(dt.total_net || 0), 'الصافي'],
        ['circle-check', 'green', m(dt.total_tax || 0), 'الضريبة']];
    }
    if (L['sales-persons']) {
      L['sales-persons'].rows = function () {
        return (live.reps || []).map(function (r) {
          return ['<bdi dir="ltr">' + txt(pk(r, ['code', 'rep_code', 'id']) || '—') + '</bdi>',
            txt(pk(r, ['name', 'full_name', 'rep_name']) || '—'),
            txt(pk(r, ['team_name', 'team']) || '—'),
            txt(pk(r, ['rep_type', 'type']) || '—'),
            tg(pk(r, ['is_active', 'active']) === false ? 'معطل' : 'مفعّل', pk(r, ['is_active', 'active']) === false ? '' : 'green')];
        });
      };
      var rt = (live.totals || {})['rpc_sales_reps_list'] || {};
      L['sales-persons'].stats = [['users', 'violet', rt.count || 0, 'إجمالي مناديب المبيعات'],
        ['circle-check', 'green', (live.reps || []).length, 'ظاهرون'],
        ['user-check', 'blue', m(rt.target_amount || 0), 'إجمالي المستهدف']];
    }
  }

  /* ---------- التحديد المتعدد والعمليات الجماعية ---------- */
  var BULK_MAP = {
    suppliers: { entity: 'supplier', src: function () { return live.suppliers; }, del: 1 },
    customers: { entity: 'customer', src: function () { return live.customers; }, del: 1 },
    'purchase-orders': { entity: null, src: function () { return live.pos; }, del: 0 },
    invoices: { entity: null, src: function () { return live.invoices; }, del: 0, void: 1 }
  };
  function bulkRoute() {
    try { return (typeof ROUTE !== 'undefined' && ROUTE) ? String(ROUTE) : ''; } catch (e) { return ''; }
  }
  function askReasonP(title) {
    return new Promise(function (resolve) {
      try { askReason(title, function (v) { resolve(v); }); } catch (e) { resolve(null); }
    });
  }
  function bulkSelected() {
    return [].slice.call(document.querySelectorAll('#screen input[data-bulk-idx]:checked')).map(function (c) {
      return Number(c.getAttribute('data-bulk-idx'));
    });
  }
  function bulkResultCard(rows) {
    var box = document.getElementById('bulk-result');
    if (!box) return;
    var ok = rows.filter(function (r) { return r.ok; }).length;
    var bad = rows.length - ok;
    box.innerHTML = '<div class="card" style="margin-bottom:12px"><div class="cardhead">' + icon('list-checks', 14) +
      'نتيجة العملية — نجح ' + ok + ' وفشل ' + bad + '</div>' +
      '<div class="tw" style="margin:0"><table><thead><tr><th>الصف</th><th>النتيجة</th><th>السبب</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><td>' + txt(r.label || '—') + '</td><td>' + (r.ok ? tg('نجح', 'green') : tg('فشل', 'red')) +
          '</td><td>' + txt(r.error || '—') + '</td></tr>';
      }).join('') + '</tbody></table></div></div>';
  }
  async function bulkDelete(route) {
    var map = BULK_MAP[route]; if (!map || !map.entity) return;
    var idx = bulkSelected();
    if (!idx.length) { toast('حدد صفاً واحداً على الأقل'); return; }
    var src = map.src() || [];
    var ids = idx.map(function (i) { return src[i] ? pk(src[i], ['id']) : null; }).filter(Boolean);
    if (!ids.length) { toast('مفيش صفوف صالحة للحذف'); return; }
    if (!confirm('حذف ' + ids.length + ' صف؟')) return;
    try {
      var r = await sb.rpc('rpc_bulk_delete', { p_entity: map.entity, p_ids: ids });
      if (r.error) throw r.error;
      var d = r.data || {};
      var res = (d.results || []).map(function (x) {
        return { label: pk(x, ['label', 'code', 'id']) || '', ok: !!x.ok, error: x.error || '' };
      });
      bulkResultCard(res);
      await loadAll(); buildData(); applyLists();
    } catch (e) { toast(arErr(e, 'مقدرتش أحذف المحدد، جرّب تاني')); }
  }
  async function bulkVoid() {
    var idx = bulkSelected();
    if (!idx.length) { toast('حدد فاتورة واحدة على الأقل'); return; }
    var src = live.invoices || [];
    var ids = idx.map(function (i) { return src[i] ? pk(src[i], ['id']) : null; }).filter(Boolean);
    if (!ids.length) { toast('مفيش فواتير صالحة'); return; }
    var reason = await askReasonP('سبب إلغاء الفواتير المحددة');
    if (!reason) return;
    try {
      var r = await sb.rpc('rpc_bulk_void_invoices', { p_ids: ids, p_reason: reason });
      if (r.error) throw r.error;
      var d = r.data || {};
      var res = (d.results || []).map(function (x) {
        return { label: pk(x, ['invoice_number', 'label', 'id']) || '', ok: !!x.ok, error: x.error || '' };
      });
      bulkResultCard(res);
      await loadAll(); buildData(); applyLists();
    } catch (e) { toast(arErr(e, 'مقدرتش ألغي المحدد، جرّب تاني')); }
  }
  function bulkDecorate() {
    var route = bulkRoute();
    var map = BULK_MAP[route];
    if (!map) return;
    var table = document.querySelector('#screen table');
    if (!table) return;
    var thead = table.querySelector('thead tr');
    var tbody = table.querySelector('tbody');
    if (!thead || !tbody) return;
    if (!thead.querySelector('.bulk-th')) {
      var th = document.createElement('th');
      th.className = 'bulk-th';
      th.style.width = '38px';
      th.innerHTML = '<input type="checkbox" id="bulk-all" aria-label="تحديد الكل">';
      thead.insertBefore(th, thead.firstChild);
      var all = document.getElementById('bulk-all');
      if (all) all.onclick = function () {
        var on = all.checked;
        [].slice.call(tbody.querySelectorAll('input[data-bulk-idx]')).forEach(function (c) { c.checked = on; });
      };
    }
    [].slice.call(tbody.querySelectorAll('tr')).forEach(function (tr, i) {
      if (tr.querySelector('input[data-bulk-idx]')) return;
      var td = document.createElement('td');
      td.innerHTML = '<input type="checkbox" data-bulk-idx="' + i + '" aria-label="تحديد الصف">';
      tr.insertBefore(td, tr.firstChild);
    });
    if (!document.getElementById('bulk-bar')) {
      var bar = document.createElement('div');
      bar.id = 'bulk-bar';
      bar.className = 'card';
      bar.style.cssText = 'padding:10px 14px;margin-bottom:12px;display:flex;gap:8px;flex-wrap:wrap;align-items:center';
      bar.innerHTML = '<span class="mut">تحديد متعدد:</span>' +
        '<button class="b g" id="bulk-clear">إلغاء التحديد</button>' +
        (map.del ? '<button class="b" id="bulk-del" style="background:var(--red);color:#fff">حذف المحدد</button>' : '') +
        (map.void ? '<button class="b" id="bulk-void" style="background:var(--red);color:#fff">إلغاء المحدد</button>' : '');
      var host = table.closest('.tw') || table;
      host.parentNode.insertBefore(bar, host);
      var clr = document.getElementById('bulk-clear');
      if (clr) clr.onclick = function () {
        [].slice.call(document.querySelectorAll('#screen input[data-bulk-idx]')).forEach(function (c) { c.checked = false; });
        var a = document.getElementById('bulk-all'); if (a) a.checked = false;
      };
      var del = document.getElementById('bulk-del');
      if (del) del.onclick = function () { bulkDelete(bulkRoute()); };
      var vd = document.getElementById('bulk-void');
      if (vd) vd.onclick = function () { bulkVoid(); };
    }
    if (!document.getElementById('bulk-result')) {
      var res = document.createElement('div');
      res.id = 'bulk-result';
      var host2 = document.getElementById('bulk-bar');
      if (host2 && host2.parentNode) host2.parentNode.insertBefore(res, host2);
    }
  }
  function wireBulk() {
    if (window.__bulkObs) return;
    var screen = document.getElementById('screen');
    if (!screen) return;
    var t = null;
    window.__bulkObs = new MutationObserver(function () {
      if (t) clearTimeout(t);
      t = setTimeout(function () { try { bulkDecorate(); } catch (e) {} }, 120);
    });
    window.__bulkObs.observe(screen, { childList: true, subtree: true });
  }

  /* ---------- معالج الاستيراد الحقيقي ---------- */
  var IMP = { kind: 'products', rows: [], last: null };
  function impHtml() {
    return formHead('استيراد البيانات', btn('استيراد', 'upload', 'p', 'id="imp-run" style="display:none"'), 'الصق بيانات CSV أو ارفع ملف — المعاينة بتحقق من كل صف قبل الحفظ') +
      '<div class="card" style="margin-top:12px"><div class="cardhead">' + icon('upload', 14) + '1) النوع والملف</div><div style="padding:16px">' +
      '<div class="grid g2">' +
      '<label class="field2"><span>نوع البيانات</span><select class="ctl" id="imp-kind">' +
      '<option value="products">أصناف</option><option value="customers">عملاء</option><option value="suppliers">موردون</option></select></label>' +
      '<label class="field2"><span>ملف CSV</span><input class="ctl" type="file" id="imp-file" accept=".csv,text/csv"></label>' +
      '</div>' +
      '<label class="field2" style="margin-top:12px"><span>أو الصق البيانات (الصف الأول عناوين الأعمدة)</span>' +
      '<textarea class="ctl" id="imp-text" rows="7" style="font-family:monospace" placeholder="name,phone,email&#10;عميل تجريبي,01000000000,test@example.com"></textarea></label>' +
      '<div style="display:flex;gap:8px;margin-top:12px"><button class="b g" id="imp-check">' + icon('search', 13) + 'معاينة (بدون حفظ)</button>' +
      '<span class="mut" id="imp-count" style="align-self:center"></span></div></div></div>' +
      '<div id="imp-out" style="margin-top:12px"></div>';
  }
  function impParse(text) {
    var lines = String(text || '').replace(/\r/g, '').split('\n').filter(function (l) { return l.trim() !== ''; });
    if (!lines.length) return [];
    var split = function (line) {
      var out = [], cur = '', q = false;
      for (var i = 0; i < line.length; i++) {
        var ch = line[i];
        if (ch === '"') { if (q && line[i + 1] === '"') { cur += '"'; i++; } else q = !q; }
        else if (ch === ',' && !q) { out.push(cur); cur = ''; }
        else cur += ch;
      }
      out.push(cur);
      return out.map(function (s) { return s.trim(); });
    };
    var head = split(lines[0]);
    return lines.slice(1).map(function (l) {
      var cells = split(l), o = {};
      head.forEach(function (h, i) { if (h) o[h] = cells[i] != null ? cells[i] : ''; });
      return o;
    });
  }
  function impRender(res, dry) {
    var out = document.getElementById('imp-out');
    if (!out) return;
    var d = res || {};
    var errs = d.errors || [];
    var ok = d.ok;
    var head = '<div class="card"><div class="cardhead">' + icon(dry ? 'search' : 'check', 14) + (dry ? 'نتيجة المعاينة' : 'نتيجة الاستيراد') + '</div><div style="padding:14px 16px">';
    if (dry) {
      head += ok && !errs.length
        ? '<p><b>كل الصفوف سليمة (' + IMP.rows.length + ' صف) — جاهزة للاستيراد.</b></p>'
        : '<p><b>فيه ' + (d.error_count != null ? d.error_count : errs.length) + ' خطأ — مفيش أي صف هيتحفظ لحد ما تتصلح.</b></p>';
    } else {
      head += '<p><b>' + (ok ? 'تم الاستيراد' : 'الاستيراد لم يتم') + '</b>' + ' — ' + (d.imported != null ? d.imported : IMP.rows.length) + ' صف' + '</p>';
    }
    if (errs.length) {
      head += '<div class="tw" style="margin-top:8px"><table style="min-width:520px"><thead><tr><th>الصف</th><th>العمود</th><th>القيمة</th><th>الخطأ</th></tr></thead><tbody>' +
        errs.map(function (e) {
          return '<tr><td>' + txt(e.row) + '</td><td>' + txt(e.field || '—') + '</td><td>' + txt(e.value || '—') + '</td><td>' + txt(e.error || '') + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    out.innerHTML = head + '</div></div>';
    var run = document.getElementById('imp-run');
    if (run) run.style.display = (dry && ok && !errs.length && IMP.rows.length) ? '' : 'none';
  }
  async function impCall(dry) {
    var kindEl = document.getElementById('imp-kind');
    IMP.kind = kindEl ? kindEl.value : 'products';
    var txt = (document.getElementById('imp-text') || {}).value || '';
    IMP.rows = impParse(txt);
    if (!IMP.rows.length) { toast('الصق صفوفاً أولاً'); return; }
    var cnt = document.getElementById('imp-count');
    if (cnt) cnt.textContent = IMP.rows.length + ' صف';
    try {
      var r = await sb.rpc('rpc_import_master_data', { p_kind: IMP.kind, p_rows: IMP.rows, p_dry_run: !!dry });
      if (r.error) throw r.error;
      impRender(r.data, dry);
      if (!dry) { await loadAll(); buildData(); applyLists(); }
    } catch (e) { toast(arErr(e, 'مقدرتش أتحقق من البيانات، جرّب تاني')); }
  }
  function wireImport() {
    var pg = (typeof PAGES !== 'undefined') ? PAGES['import'] : null;
    if (!pg || pg.__imp) return;
    pg.html = function () {
      setTimeout(function () {
        var f = document.getElementById('imp-file');
        if (f) f.onchange = function () {
          var file = f.files && f.files[0];
          if (!file) return;
          var fr = new FileReader();
          fr.onload = function () { var t = document.getElementById('imp-text'); if (t) t.value = String(fr.result || ''); };
          fr.readAsText(file);
        };
        var c = document.getElementById('imp-check');
        if (c) c.onclick = function () { impCall(true); };
        var run = document.getElementById('imp-run');
        if (run) run.onclick = function () {
          if (!confirm('استيراد ' + IMP.rows.length + ' صف فعلياً؟')) return;
          impCall(false);
        };
      }, 30);
      return impHtml();
    };
    pg.__imp = 1;
  }

  /* ---------- شاشات التعديل: عرض سعر / أمر بيع / أمر شراء ---------- */
  var EDIT = { kind: null, id: null, header: null, items: [] };
  var EDIT_CFG = {
    quotations: {
      get: 'rpc_quotation_get', getArg: 'p_quotation_id', upd: 'rpc_update_quotation', idArg: 'p_quotation_id', dateArg: 'p_quotation_date',
      title: 'تعديل عرض السعر', party: 'party_name', partyLbl: 'اسم العميل', phone: 'party_phone', dateF: 'quotation_date', dateLbl: 'تاريخ العرض',
      extra: [['valid_till', 'صالح حتى', 'date'], ['discount', 'الخصم', 'number']]
    },
    orders: {
      get: 'rpc_sales_order_get', getArg: 'p_order_id', upd: 'rpc_update_sales_order', idArg: 'p_order_id', dateArg: null,
      title: 'تعديل أمر البيع', party: 'customer_name', partyLbl: 'اسم العميل', phone: 'customer_phone', dateF: 'order_date', dateLbl: 'تاريخ الأمر',
      extra: [['discount', 'الخصم', 'number']]
    },
    'purchase-orders': {
      get: 'rpc_purchase_order_get', getArg: 'p_order_id', upd: 'rpc_update_purchase_order', idArg: 'p_order_id', dateArg: 'p_order_date',
      title: 'تعديل أمر الشراء', party: null, partyLbl: null, phone: null, dateF: 'order_date', dateLbl: 'تاريخ الأمر',
      extra: [['due_date', 'تاريخ الاستحقاق', 'date']]
    }
  };
  function editItemRows(items) {
    if (!items || !items.length) return invLineRow();
    return items.map(function (it) {
      var vid = pk(it, ['variant_id', 'variantId', 'item_id']) || '';
      var qty = pk(it, ['qty', 'quantity', 'qtyEntered']) || 0;
      var price = pk(it, ['unit_price', 'unitPrice', 'price', 'rate']) || 0;
      return '<tr><td style="min-width:300px"><select class="ctl" data-item style="min-width:290px;max-width:100%">' +
        itemOptions() .replace('<option value="' + vid + '"', '<option value="' + vid + '" selected') + '</select></td>' +
        '<td><input class="ctl" type="number" min="0" step="0.01" value="' + qty + '" data-qty></td>' +
        '<td><input class="ctl" type="number" min="0" step="0.01" value="' + price + '" data-price></td>' +
        '<td data-lt><bdi dir="ltr">' + expMoney(qty * price) + '</bdi></td>' +
        '<td><button class="b sq" data-act="rm" aria-label="حذف البند">✕</button></td></tr>';
    }).join('');
  }
  function editHtml() {
    var c = EDIT_CFG[EDIT.kind] || {};
    var h = EDIT.header || {};
    var extra = (c.extra || []).map(function (f) {
      var v = pk(h, [f[0]]) != null ? pk(h, [f[0]]) : '';
      if (f[2] === 'date') v = String(v).slice(0, 10);
      return '<label class="field2"><span>' + f[1] + '</span><input class="ctl" type="' + f[2] + '" value="' + txt(v) + '" data-f="' + f[0] + '"></label>';
    }).join('');
    var party = c.party ? '<label class="field2"><span>' + c.partyLbl + ' *</span><input class="ctl" value="' + txt(pk(h, [c.party]) || '') + '" data-f="' + c.party + '"></label>' +
      '<label class="field2"><span>التليفون</span><input class="ctl" value="' + txt(pk(h, [c.phone]) || '') + '" data-f="' + c.phone + '"></label>' : '';
    var dateVal = String(pk(h, [c.dateF]) || '').slice(0, 10);
    return formHead(c.title, btn('حفظ التعديل', 'save', 'p', 'data-act="save"'), 'الملاحظات تُحفظ كما هي — أي رفض من السيرفر يظهر بنصه') +
      '<div class="card" style="margin-top:12px"><div class="cardhead">' + icon('file-text', 14) + 'بيانات المستند</div><div style="padding:16px"><div class="grid g2">' +
      party +
      '<label class="field2"><span>' + c.dateLbl + '</span><input class="ctl" type="date" value="' + dateVal + '" data-f="' + c.dateF + '"></label>' +
      extra +
      '<label class="field2"><span>ملاحظات</span><input class="ctl" value="' + txt(pk(h, ['notes']) || '') + '" data-f="notes"></label>' +
      '</div></div></div>' +
      '<div class="card" style="margin-top:12px"><div class="cardhead">' + icon('boxes', 14) + 'البنود</div>' +
      '<div class="tw" style="margin:0"><table style="min-width:660px"><thead><tr><th style="width:46%">الصنف</th><th>الكمية</th><th>سعر الوحدة</th><th>المجموع</th><th></th></tr></thead>' +
      '<tbody id="inv-lines">' + editItemRows(EDIT.items) + '</tbody></table></div>' +
      '<div style="padding:12px 16px"><button class="b g" data-act="addline">' + icon('plus', 13) + 'إضافة بند</button></div></div>' +
      '<div class="card" style="margin-top:12px"><div style="padding:16px"><b id="inv-total">0.00</b> <span class="mut">إجمالي البنود (السيرفر بيحسب النهائي)</span></div></div>';
  }
  async function openEditDoc(kind, id) {
    var c = EDIT_CFG[kind];
    if (!c) { toast('التعديل مش مدعوم للمستند ده'); return; }
    try {
      var args = {}; args[c.getArg] = id;
      var r = await sb.rpc(c.get, args);
      if (r.error) throw r.error;
      var d = r.data || {};
      var header = d.header || d.quotation || d.order || d.purchase_order || (Array.isArray(d) ? d[0] : d);
      var items = d.items || d.lines || (header && (header.items || header.lines)) || [];
      EDIT = { kind: kind, id: id, header: header || {}, items: items || [] };
      window.__EDIT = { kind: EDIT.kind, id: EDIT.id, items: EDIT.items.length };
      if (openRouteRaw) openRouteRaw('__edit'); else openRoute('__edit');
      setTimeout(recalcInv, 60);
    } catch (e) { toast(arErr(e, 'مقدرتش أفتح المستند للتعديل، جرّب تاني')); }
  }
  async function saveEdit() {
    window.__EDIT = { kind: EDIT.kind, id: EDIT.id, items: (EDIT.items || []).length };
    var c = EDIT_CFG[EDIT.kind];
    if (!c) { try { console.warn('[ERP] no edit cfg for ' + EDIT.kind); } catch (e) {} return; }
    var val = function (k) { var el = document.querySelector('#screen [data-f="' + k + '"]'); return el ? String(el.value || '').trim() : ''; };
    var rows = [].slice.call(document.querySelectorAll('#inv-lines tr'));
    var lines = [];
    rows.forEach(function (tr) {
      var sel = tr.querySelector('[data-item]');
      var v = sel ? sel.value : '';
      if (!v) return;
      var pr = Number((tr.querySelector('input[data-price]') || {}).value || 0);
      lines.push({
        variant_id: v,
        qty: Number((tr.querySelector('input[data-qty]') || {}).value || 0),
        price: pr,
        unit_price: pr,
        discount: 0
      });
    });
    var args = {};
    args[c.idArg] = EDIT.id;
    args.p_lines = lines;
    args.p_notes = val('notes') || null;
    if (c.party) { args['p_' + c.party] = val(c.party) || null; if (c.phone) args['p_' + c.phone] = val(c.phone) || null; }
    if (c.dateArg) { var dv = val(c.dateF); args[c.dateArg] = dv === '' ? null : dv; }
    (c.extra || []).forEach(function (f) {
      var v = val(f[0]);
      args['p_' + f[0]] = v === '' ? null : (f[2] === 'number' ? Number(v) : v);
    });
    if (EDIT.kind !== 'quotations') {
      var wh = pk(EDIT.header, ['warehouse_id']);
      if (wh) args.p_warehouse_id = wh;
    }
    if (EDIT.kind === 'quotations') {
      var sid = pk(EDIT.header, ['supplier_id']);
      if (sid) args.p_supplier_id = sid;
      var whq = pk(EDIT.header, ['warehouse_id']);
      if (whq) args.p_warehouse_id = whq;
    }
    try {
      var r = await sb.rpc(c.upd, args);
      if (r.error) throw r.error;
      toast('تم حفظ التعديل');
      await loadAll(); await loadDocs(); buildData(); applyLists();
      if (openRouteRaw) openRouteRaw(EDIT.kind); else openRoute(EDIT.kind);
    } catch (e) { toast(arErr(e, 'مقدرتش أحفظ التعديل، جرّب تاني')); }
  }

  function wirePeriod() {
    var seg = document.getElementById('seg');
    if (!seg || seg.dataset.wired) return;
    seg.dataset.wired = '1';
    [].slice.call(seg.querySelectorAll('button')).forEach(function (b) {
      b.addEventListener('click', function () {
        var t = (b.textContent || '').trim();
        var kind = t.indexOf('اليوم') >= 0 ? 'day' : t.indexOf('شهر') >= 0 ? 'month' : t.indexOf('ربع') >= 0 ? 'quarter' : t.indexOf('عام') >= 0 ? 'year' : 'custom';
        if (kind === 'custom') { askCustom(b); return; }
        var r = rangeFor(kind);
        PERIOD = { kind: kind, label: t, from: r.from, to: r.to };
        buildData(); rerender();
        toast('الفترة: ' + t);
      });
    });
  }
  function askCustom(b) {
    var html = '<div class="ttl">فترة مخصصة</div>' +
      '<label class="field"><span>من تاريخ</span><input type="date" id="pf-from"></label>' +
      '<label class="field"><span>إلى تاريخ</span><input type="date" id="pf-to"></label>' +
      '<button class="b p" id="pf-go" style="width:100%">تطبيق</button>';
    popover(b, html);
    var go = document.getElementById('pf-go');
    if (go) go.onclick = function () {
      var f = document.getElementById('pf-from').value, t = document.getElementById('pf-to').value;
      if (!f || !t) { toast('اختار التاريخين'); return; }
      PERIOD = { kind: 'custom', label: 'مخصص', from: new Date(f + 'T00:00:00'), to: new Date(t + 'T23:59:59') };
      buildData(); rerender();
      toast('الفترة: من ' + f + ' إلى ' + t);
    };
  }

  function wireActions() {
    if (typeof ACT === 'undefined') return;
    ACT.export = function () {
      if (typeof L === 'undefined' || !L) return;
      var rows = L.rows || [];
      var head = L.d.cols.map(function (c) { return c[0]; });
      var clean = function (v) {
        var t = String(v == null ? '' : v).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        return t;
      };
      var toNum = function (t) {
        var s = t.replace(/ج\.م/g, '').replace(/\u00a0/g, '').replace(/,/g, '').trim();
        if (s === '' || s === '—' || s === '-') return null;
        return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : null;
      };
      var aoa = [head];
      rows.forEach(function (r) {
        aoa.push(r.map(function (cell) {
          var t = clean(cell);
          var n = toNum(t);
          return n === null ? t : n;
        }));
      });
      var wb = XLSX.utils.book_new();
      var ws = XLSX.utils.aoa_to_sheet(aoa);
      ws['!cols'] = head.map(function (h, i) {
        var w = 12;
        aoa.forEach(function (row) { var l = String(row[i] == null ? '' : row[i]).length; if (l > w) w = l; });
        return { wch: Math.min(40, w + 2) };
      });
      wb.Workbook = { Views: [{ RTL: true }] };
      XLSX.utils.book_append_sheet(wb, ws, (L.d.t || 'ورقة').slice(0, 28));
      XLSX.writeFile(wb, (L.d.t || 'export') + '.xlsx');
      toast('تم تصدير ' + rows.length + ' صف إلى Excel');
    };
    ACT.save = async function () {
      try {
        if (typeof ROUTE !== 'undefined' && ROUTE === 'customers/new') {
          var name = fieldVal('اسم الشركة') || fieldVal('الاسم الأول');
          if (!name) { toast('اكتب اسم العميل الأول'); return; }
          var phone = fieldVal('رقم الموبايل') || fieldVal('الهاتف');
          var addr = fieldVal('العنوان');
          var ins = await sb.rpc('rpc_add_customer', { p_name: name, p_phone: phone || null, p_address: addr || null, p_credit_limit: 0, p_price_list_id: null });
          if (ins.error) throw ins.error;
          toast('تم حفظ العميل');
          await loadAll(); buildData(); applyLists(); openRoute('customers');
          return;
        }
        if (typeof ROUTE !== 'undefined' && ROUTE === 'invoices/new') { await saveInvoice(); return; }
        if (typeof ROUTE !== 'undefined' && ROUTE === 'purchase-orders/new') { await savePO(); return; }
        if (typeof ROUTE !== 'undefined' && ROUTE === '__edit') { await saveEdit(); return; }
        toast('حفظ هذه الشاشة لسه مش موصول');
      } catch (e) { toast(arErr(e, 'مقدرتش أحفظ، جرّب تاني')); }
    };
  }

  function fillVars() {
    $$('[data-var]').forEach(function (e) {
      try {
        var v = e.dataset.var.split('.').reduce(function (o, k) { return o ? o[k] : ''; }, window.LIVE);
        e.textContent = (v === undefined || v === null) ? '' : v;
      } catch (err) {}
    });
  }

  function rerender() {
    try {
      fillVars();
      var route = (typeof ROUTE !== 'undefined') ? ROUTE : '';
      if (route && typeof LISTS !== 'undefined' && LISTS[route] && $('#tbl')) { table(); return; }
      var cur = (typeof current === 'string') ? current : 'overview';
      show(cur);
    } catch (e) { console.warn('rerender', e); }
  }

  /* ---------- بوابة الدخول ---------- */
  function gate(msg) {
    if ($('#live-gate')) return;
    var app = document.getElementById('app');
    if (app) app.style.display = 'none';
    var el = document.createElement('div');
    el.id = 'live-gate';
    el.setAttribute('dir', 'rtl');
    el.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:var(--side,#f7f6fb);padding:20px';
    el.innerHTML = '<div class="card" style="width:min(392px,100%);padding:26px 24px;display:flex;flex-direction:column;gap:14px">' +
      '<div style="display:flex;align-items:center;gap:11px">' +
        '<span style="width:40px;height:40px;border-radius:12px;background:var(--pri);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;flex:none">ERP</span>' +
        '<div><div style="font-size:15px;font-weight:700">تسجيل الدخول</div>' +
        '<div class="mut" style="font-size:11px">' + (msg || 'ادخل ببيانات حسابك لعرض بيانات شركتك.') + '</div></div>' +
      '</div>' +
      '<div class="field2"><label for="lg-u">اسم المستخدم</label><input class="ctl" id="lg-u" autocomplete="username" placeholder="saif"></div>' +
      '<div class="field2"><label for="lg-p">كلمة المرور</label><input class="ctl" id="lg-p" type="password" autocomplete="current-password" placeholder="••••••••"></div>' +
      '<div id="lg-err" style="color:var(--red);font-size:11px;min-height:14px"></div>' +
      '<button class="b p" id="lg-go" style="height:36px">دخول</button>' +
      '<div class="mut" style="font-size:10px;text-align:center">البيانات بتقرأ من حسابك على السيرفر</div></div>';
    document.body.appendChild(el);
    $('#lg-go').onclick = async function () {
      var u = $('#lg-u').value.trim(), p = $('#lg-p').value;
      if (!u || !p) { $('#lg-err').textContent = 'اكتب اليوزر وكلمة المرور'; return; }
      $('#lg-go').disabled = true; $('#lg-err').textContent = '';
      var email = u.indexOf('@') > 0 ? u : u + '@erp-pro.local';
      var r = await sb.auth.signInWithPassword({ email: email, password: p });
      if (r.error) {
        var lk = await sb.rpc('rpc_get_email_by_username', { p_username: u });
        if (!lk.error && lk.data) r = await sb.auth.signInWithPassword({ email: lk.data, password: p });
      }
      if (r.error) { $('#lg-err').textContent = 'اليوزر أو كلمة المرور غلط'; $('#lg-go').disabled = false; return; }
      el.remove();
      if (app) app.style.display = '';
      boot();
    };
    $('#lg-p').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#lg-go').click(); });
  }

  async function boot() {
    var s = await sb.auth.getSession();
    if (!s.data || !s.data.session) { gate(); return; }
    try {
      await loadUser();
      await loadAll();
      await loadDocs();
      await loadItems();
      buildData();
      applyLists();
      wireActions();
      wireAccount();
      wirePeriod();
      rerender();
      window.__liveOk = true;
    } catch (e) {
      console.error('live load failed', e);
      var t = document.createElement('div');
      t.style.cssText = 'position:fixed;inset-inline:0;bottom:0;z-index:9998;background:#fee;color:#900;padding:8px 14px;font-size:12px';
      t.textContent = arErr(e, 'مقدرتش أحمّل البيانات، جرّب تاني');
      document.body.appendChild(t);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  /* ================= شاشة تفاصيل السجل ================= */
  var RECS = {};
  var DETAIL = { key: '', rec: null };
  var openRouteRaw = null;
  var wired = { detail: false, pages: false };

  function pick(o, keys) {
    for (var i = 0; i < keys.length; i++) { var k = keys[i]; if (o[k] !== undefined && o[k] !== null && o[k] !== '') return o[k]; }
    return '';
  }
  function moneyOf(v) { return (v === '' || v === null || v === undefined) ? '—' : m(v); }
  function numOf(v) { return Number(v || 0); }
  function sumBy(arr, keys) { return (arr || []).reduce(function (s, o) { return s + numOf(pick(o, keys)); }, 0); }

  var DFIELDS = {
    customers: [['name', 'الاسم'], ['phone', 'الموبايل'], ['address', 'العنوان'], ['credit_limit', 'حد الائتمان', 'money'], ['order_count', 'عدد الأوامر'], ['total_purchases', 'إجمالي المشتريات', 'money'], ['notes', 'ملاحظات']],
    suppliers: [['name', 'الاسم'], ['contact', 'جهة الاتصال'], ['notes', 'ملاحظات']],
    invoices: [['invoice_number', 'رقم الفاتورة'], ['customer_name', 'العميل'], ['customer_phone', 'موبايل العميل'], ['invoice_date', 'تاريخ الفاتورة', 'date'], ['due_date', 'تاريخ الاستحقاق', 'date'], ['total', 'الإجمالي', 'money'], ['paid', 'المسدد', 'money'], ['remaining', 'المتبقي', 'money'], ['doc_status', 'الحالة', 'status']],
    'purchase-orders': [['order_number', 'رقم الأمر'], ['supplier', 'المورد'], ['order_date', 'تاريخ الأمر', 'date'], ['due_date', 'تاريخ الاستحقاق', 'date'], ['total', 'الإجمالي', 'money'], ['remaining', 'المتبقي', 'money'], ['doc_status', 'الحالة', 'status']],
    'purchase-invoices': [['invoice_number', 'رقم الفاتورة'], ['supplier', 'المورد'], ['supplier_invoice_number', 'رقم فاتورة المورد'], ['invoice_date', 'التاريخ', 'date'], ['due_date', 'الاستحقاق', 'date'], ['total_base', 'الإجمالي', 'money']],
    receipts: [['receipt_number', 'رقم الإذن'], ['supplier', 'المورد'], ['receipt_date', 'التاريخ', 'date']]
  };
  var DLABEL = { invoices: 'فاتورة مبيعات', 'purchase-orders': 'أمر شراء', 'purchase-invoices': 'فاتورة مشتريات', receipts: 'إذن استلام', customers: 'عميل', suppliers: 'مورد' };

  function dval(v, kind) {
    if (v === null || v === undefined || v === '') return '—';
    if (kind === 'money') return m(v);
    if (kind === 'date') return d(v);
    if (kind === 'status') return tg(v);
    return txt(v);
  }
  function docNo(key, r) {
    return String(pick(r, ['invoice_number', 'order_number', 'receipt_number', 'quotation_number', 'name']) || '');
  }
  function detailHtml() {
    var key = DETAIL.key, r = DETAIL.rec || {};
    var f = DFIELDS[key] || [];
    var no = docNo(key, r);
    var isDoc = !!GETTERS[key];
    var title = (isDoc && DLABEL[key] ? DLABEL[key] + ' ' : '') + (no ? '<bdi dir="ltr">' + no + '</bdi>' : '');
    var cells = f.filter(function (x) { return r[x[0]] !== undefined; }).map(function (x) {
      return '<div class="field2"><label>' + x[1] + '</label><div style="font-size:12.5px;font-weight:600;padding-top:2px">' + dval(r[x[0]], x[2]) + '</div></div>';
    }).join('');
    var stats = '';
    if (key === 'invoices' || key === 'purchase-orders') {
      stats = '<div class="stats">' +
        '<div class="card stat"><span class="chip violet">' + icon('banknote', 13) + '</span><b>' + moneyOf(r.total) + '</b><span class="l">الإجمالي</span></div>' +
        '<div class="card stat"><span class="chip green">' + icon('circle-check', 13) + '</span><b>' + moneyOf(r.paid) + '</b><span class="l">المسدد</span></div>' +
        '<div class="card stat"><span class="chip orange">' + icon('clock', 13) + '</span><b>' + moneyOf(r.net_remaining != null ? r.net_remaining : r.remaining) + '</b><span class="l">المتبقي</span></div>' +
        '<div class="card stat"><span class="chip">' + icon('file-text', 13) + '</span><b>' + dval(r.doc_status, 'status') + '</b><span class="l">الحالة</span></div></div>';
    } else if (key === 'purchase-invoices') {
      stats = '<div class="stats"><div class="card stat"><span class="chip violet">' + icon('banknote', 13) + '</span><b>' + moneyOf(r.total_base) + '</b><span class="l">الإجمالي</span></div></div>';
    }
    var entries = relatedEntries(no);
    var acts = '';
    if (key === 'invoices' || key === 'purchase-orders') acts = btn('إلغاء المستند', 'ban', 'g', 'data-void="' + key + '"');
    if (key === 'quotations' || key === 'orders' || key === 'purchase-orders') acts = btn('تعديل', 'pencil', 'p', 'data-edit-doc="' + key + '"') + acts;
    if (isDoc) acts = btn('طباعة', 'printer', 'g', 'data-print="1"') + acts;
    return formHead(title, acts, '') + stats +
      '<div class="card" style="margin-top:12px"><div class="cardhead">' + icon('file-text', 14) + 'بيانات السجل</div>' +
      '<div style="padding:16px"><div class="grid g3">' + (cells || '<div class="mut">لا توجد حقول معروضة</div>') + '</div></div></div>' +
      entries + (isDoc ? itemsTable(FULL && FULL.key === key && FULL.id === r.id ? FULL.items : null) : '');
  }
  function relatedEntries(no) {
    if (!no) return '';
    var hs = (live.jh || []).filter(function (h) { return (String(h.reference || '') + ' ' + String(h.description || '')).indexOf(no) >= 0; });
    if (!hs.length) return '';
    var ids = {}; hs.forEach(function (h) { ids[h.id] = h; });
    var lines = (live.jl || []).filter(function (l) { return ids[l.header_id]; });
    if (!lines.length) return '';
    var accById = {}; (live.accounts || []).forEach(function (a) { accById[a.id] = a.code + ' — ' + a.name; });
    var body = lines.map(function (l) {
      return '<tr><td class="k">' + txt(ids[l.header_id].entry_number) + '</td><td>' + d(ids[l.header_id].entry_date) + '</td><td>' + txt(accById[l.account_id] || '—') + '</td><td>' + m(l.debit) + '</td><td>' + m(l.credit) + '</td></tr>';
    }).join('');
    return '<div class="card" style="margin-top:12px"><div class="cardhead">' + icon('landmark', 14) + 'القيد المحاسبي المرتبط</div>' +
      '<div class="tw" style="margin:0"><table><thead><tr><th>القيد</th><th>التاريخ</th><th>الحساب</th><th>مدين</th><th>دائن</th></tr></thead><tbody>' + body + '</tbody></table></div></div>';
  }
  var GETTERS = {
    quotations: ['rpc_quotation_get', 'p_quotation_id', 'header'],
    orders: ['rpc_sales_order_get', 'p_order_id', 'order'],
    'delivery-notes': ['rpc_delivery_note_get', 'p_note_id', 'note'],
    invoices: ['rpc_get_invoice_details', 'p_invoice_id', 'invoice'],
    'purchase-orders': ['rpc_purchase_order_get', 'p_order_id', 'order'],
    'purchase-invoices': ['rpc_purchase_invoice_get', 'p_invoice_id', 'invoice'],
    receipts: ['rpc_purchase_receipt_get', 'p_receipt_id', 'receipt']
  };
  var FULL = null;
  var ITEM_LABEL = { name: 'الصنف', item_name: 'الصنف', product_name: 'الصنف', productName: 'الصنف', itemName: 'الصنف', variantName: 'المتغير', variantCode: 'كود الصنف', itemCode: 'الكود', lineTotal: 'المجموع', unitPrice: 'السعر', quantity: 'الكمية', discountAmount: 'الخصم', taxAmount: 'الضريبة', unitName: 'الوحدة', description: 'البيان', qty: 'الكمية', quantity: 'الكمية', price: 'السعر', unit_price: 'السعر', rate: 'السعر', total: 'المجموع', line_total: 'المجموع', amount: 'المبلغ', discount: 'الخصم', discount_amount: 'الخصم', tax: 'الضريبة', tax_amount: 'الضريبة', uom: 'الوحدة', code: 'الكود', item_code: 'الكود', sku: 'الكود', note: 'ملاحظة' };
  var ITEM_SKIP = ['id', 'created_at', 'updated_at', 'deleted_at', 'company_id', 'branch_id', 'header_id', 'doc_id', 'invoice_id', 'order_id', 'note_id', 'quotation_id', 'receipt_id', 'sales_order_id', 'purchase_order_id', 'variant_id', 'product_id', 'tax_id', 'line_no', 'item_id'];
  function num2(v) { var n = Number(v); return isNaN(n) ? txt(v) : '<bdi dir="ltr">' + n.toLocaleString('en-US', { maximumFractionDigits: 2 }) + '</bdi>'; }
  function itemsTable(items) {
    var head = '<div class="card" style="margin-top:12px"><div class="cardhead">' + icon('boxes', 14) + 'بنود المستند</div>';
    if (!items || !items.length) return head + '<div style="padding:16px;text-align:center;color:var(--mut)">لا توجد بنود مسجلة على هذا المستند</div></div>';
    var keys = [];
    items.forEach(function (it) { Object.keys(it || {}).forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); }); });
    keys = keys.filter(function (k) { return ITEM_SKIP.indexOf(k) < 0; });
    var th = keys.map(function (k) { return '<th>' + (ITEM_LABEL[k] || k) + '</th>'; }).join('');
    var body = items.map(function (it) {
      return '<tr>' + keys.map(function (k) {
        var v = it[k];
        if (v === null || v === undefined || v === '') return '<td>—</td>';
        if (typeof v === 'number' || /^-?\d+(\.\d+)?$/.test(String(v))) return '<td>' + num2(v) + '</td>';
        return '<td>' + txt(v) + '</td>';
      }).join('') + '</tr>';
    }).join('');
    return head + '<div class="tw" style="margin:0"><table><thead><tr>' + th + '</tr></thead><tbody>' + body + '</tbody></table></div></div>';
  }
  async function loadFull(key, rec) {
    var g = GETTERS[key];
    if (!g || !rec || !rec.id) return;
    try {
      var args = {}; args[g[1]] = rec.id;
      var r = await sb.rpc(g[0], args);
      if (r.error) return;
      var d = r.data || {};
      FULL = { key: key, id: rec.id, header: d[g[2]] || d.header || d.invoice || d.order || d.note || d.receipt || null, items: d.items || [] };
      if (DETAIL.key === key && DETAIL.rec && DETAIL.rec.id === rec.id && typeof ROUTE !== 'undefined' && ROUTE === '__detail' && openRouteRaw) openRouteRaw('__detail');
    } catch (e) { console.warn('loadFull', e); }
  }

  function openDetail(key, rec) {
    DETAIL = { key: key, rec: rec };
    var P = PAGES['__detail'];
    var no = docNo(key, rec);
    P.t = no || ((LISTS[key] && LISTS[key].t) || 'تفاصيل');
    P.up = key;
    P.sec = (LISTS[key] && LISTS[key].sec) || 'المبيعات';
    if (openRouteRaw) openRouteRaw('__detail'); else openRoute('__detail');
    loadFull(key, rec);
  }
  function wireDetail() {
    if (wired.detail) return; wired.detail = true;
    PAGES['__detail'] = { t: 'تفاصيل', up: 'invoices', sec: 'المبيعات', html: detailHtml };
    PAGES['invoices/new'] = { t: 'فاتورة مبيعات جديدة', up: 'invoices', sec: 'المبيعات', html: invoiceNewHtml };
    PAGES['purchase-orders/new'] = { t: 'أمر شراء جديد', up: 'purchase-orders', sec: 'المشتريات', html: poNewHtml };
    PAGES['__edit'] = { t: 'تعديل مستند', up: 'invoices', sec: 'المبيعات', html: editHtml };
    openRouteRaw = window.openRoute;
    if (typeof openRouteRaw === 'function') {
      window.openRoute = function (r, t) { openRouteRaw(r, t); try { fixScreen(r); } catch (e) {} try { if (r === 'items') wireItems(); } catch (e) {} try { spRoute(r); } catch (e) {} };
    }
    document.addEventListener('click', function (e) {
      var tgt = e.target;
      if (!tgt || !tgt.closest) return;
      var pr0 = tgt.closest('[data-print]');
      if (pr0) { e.preventDefault(); e.stopPropagation(); printDoc(DETAIL.key, DETAIL.rec); return; }
      var ed0 = tgt.closest('[data-edit-doc]');
      if (ed0) { e.preventDefault(); e.stopPropagation(); openEditDoc(ed0.dataset.editDoc, DETAIL.rec && DETAIL.rec.id); return; }
      var vb0 = tgt.closest('[data-void]');
      if (vb0) { e.preventDefault(); e.stopPropagation(); voidDoc(vb0.dataset.void, DETAIL.rec); return; }
      var tr = tgt.closest('#screen tbody tr[data-row]');
      if (!tr || tgt.closest('.ck')) return;
      var key = (typeof ROUTE !== 'undefined') ? ROUTE : '';
      var recs = RECS[key];
      if (!recs) return;
      var rec = recs[Number(tr.dataset.row)];
      if (!rec) return;
      e.preventDefault(); e.stopPropagation();
      openDetail(key, rec);
    }, true);
  }

  /* ================= شاشة فاتورة مبيعات جديدة ================= */
  var ITEMS = [];
  function itemOptions(sel) {
    if (!ITEMS.length) return '<option value="">لا توجد أصناف متاحة</option>';
    return '<option value="">اختر الصنف...</option>' + ITEMS.map(function (it) {
      return '<option value="' + it.v + '" data-price="' + it.p + '">' + it.label + '</option>';
    }).join('');
  }
  function invLineRow() {
    return '<tr><td style="min-width:300px"><select class="ctl" data-item style="min-width:290px;max-width:100%">' + itemOptions() + '</select></td>' +
      '<td><input class="ctl" type="number" min="0" step="0.01" value="1" data-qty></td>' +
      '<td><input class="ctl" type="number" min="0" step="0.01" value="" placeholder="0.00" data-price></td>' +
      '<td data-lt><bdi dir="ltr">0.00</bdi></td>' +
      '<td><button class="b sq" data-act="rm" aria-label="حذف البند">✕</button></td></tr>';
  }
  function invoiceNewHtml() {
    var today = new Date().toISOString().slice(0, 10);
    var custs = live.customers.map(function (c) { return '<option value="' + c.id + '">' + txt(c.name) + '</option>'; }).join('');
    return formHead('فاتورة مبيعات جديدة', btn('حفظ الفاتورة', 'save', 'p', 'data-act="save"'), 'الأسعار تُحسب نهائياً على السيرفر بعد الحفظ') +
      '<div class="card" style="margin-top:12px"><div class="cardhead">' + icon('file-text', 14) + 'بيانات الفاتورة</div><div style="padding:16px"><div class="grid g2">' +
      '<div class="field2" data-req><label>العميل *</label><select class="ctl" data-customer><option value="">اختر العميل...</option>' + custs + '</select><span class="err">هذا الحقل مطلوب</span></div>' +
      '<div class="field2" data-req><label>تاريخ الفاتورة *</label><input class="ctl" type="date" value="' + today + '" data-date><span class="err">هذا الحقل مطلوب</span></div>' +
      '<div class="field2"><label>تاريخ الاستحقاق</label><input class="ctl" type="date" data-due></div>' +
      '<div class="field2"><label>الخصم (على مستوى الفاتورة)</label><input class="ctl" type="number" min="0" step="0.01" value="0" data-discount></div>' +
      '<div class="field2"><label>ملاحظات</label><input class="ctl" placeholder="ملاحظات على الفاتورة" data-notes></div>' +
      '</div></div></div>' +
      '<div class="card" style="margin-top:12px"><div class="cardhead">' + icon('boxes', 14) + 'بنود الفاتورة</div>' +
      '<div class="tw" style="margin:0"><table style="min-width:660px"><thead><tr><th style="width:46%">الصنف</th><th>الكمية</th><th>سعر الوحدة</th><th>المجموع</th><th></th></tr></thead>' +
      '<tbody id="inv-lines">' + invLineRow() + '</tbody></table></div>' +
      '<div style="padding:10px 16px 0;display:flex;gap:10px;align-items:flex-end"><label class="field2" style="min-width:280px"><span>بحث في الأصناف (السيرفر)</span><input class="ctl" id="inv-item-q" placeholder="اكتب اسم الصنف أو الكود"></label><span class="mut" id="inv-item-n"></span></div>' +
      '<div style="padding:12px 16px"><button class="b g" data-act="addline">' + icon('plus', 13) + 'إضافة بند</button></div></div>' +
      '<div class="card" style="margin-top:12px"><div style="padding:16px;display:flex;gap:24px;justify-content:flex-start;align-items:center">' +
      '<span class="mut">الإجمالي التقديري (قبل حساب السيرفر)</span><b id="inv-total" style="font-size:16px"><bdi dir="ltr">0.00</bdi></b></div></div>';
  }
  var PICK_T = null;
  async function pickerSearch(q) {
    var r;
    try { r = await sb.rpc('rpc_items_for_picker', { p_search: q || null, p_limit: 50 }); } catch (e) { return; }
    if (r.error) return;
    var rows = (r.data && (r.data.rows || r.data.items || r.data)) || [];
    ITEMS = rows.map(function (it) {
      var name = it.product_name || it.name || it.item_name || '—';
      if (it.variant_name) name += ' — ' + it.variant_name;
      var label = name + (it.variant_code ? ' (' + it.variant_code + ')' : '');
      return { v: it.variant_id || it.id, n: name, label: label, p: it.price != null ? it.price : (it.item_price || it.special_price || 0), u: it.uom || '' };
    }).filter(function (x) { return x.v; });
    var n = document.getElementById('inv-item-n');
    if (n) n.textContent = ITEMS.length + ' صنف';
    [].slice.call(document.querySelectorAll('#inv-lines [data-item]')).forEach(function (sel) {
      var cur = sel.value;
      sel.innerHTML = itemOptions();
      if (cur) sel.value = cur;
    });
  }
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (!t || t.id !== 'inv-item-q') return;
    clearTimeout(PICK_T);
    PICK_T = setTimeout(function () { pickerSearch(String(t.value || '').trim()); }, 350);
  }, true);
  function recalcInv() {
    var rows = [].slice.call(document.querySelectorAll('#inv-lines tr'));
    var sum = 0;
    rows.forEach(function (tr) {
      var q = Number((tr.querySelector('input[data-qty]') || {}).value || 0);
      var p = Number((tr.querySelector('input[data-price]') || {}).value || 0);
      var t = q * p; sum += t;
      var cell = tr.querySelector('[data-lt]');
      if (cell) cell.innerHTML = '<bdi dir="ltr">' + t.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</bdi>';
    });
    var disc = Number((document.querySelector('[data-discount]') || {}).value || 0);
    var net = Math.max(0, sum - disc);
    var el = document.getElementById('inv-total');
    if (el) el.innerHTML = '<bdi dir="ltr">' + net.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</bdi>';
  }
  async function loadItems() {
    var map = function (r) {
      return (r || []).map(function (it) {
        var name = it.product_name || it.name || it.item_name || '—';
        if (it.variant_name) name += ' — ' + it.variant_name;
        var bits = [name];
        if (it.variant_code) bits.push(it.variant_code);
        var price = Number(it.sale_price != null ? it.sale_price : (it.price || it.unit_price || 0));
        var avail = (it.available_qty != null ? it.available_qty : it.stock_qty);
        var label = bits.join(' · ') + ' · ' + price.toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' ج.م';
        if (avail != null) label += ' · متاح ' + Number(avail).toLocaleString('en-US', { maximumFractionDigits: 2 });
        if (it.uom) label += ' ' + it.uom;
        return { v: it.variant_id || it.id, n: name, label: label, p: price, u: it.uom || '' };
      }).filter(function (x) { return x.v; });
    };
    try {
      var a = await sb.rpc('rpc_items_for_picker', { p_search: null, p_limit: 200 });
      if (!a.error && a.data) { ITEMS = map(a.data.rows || a.data.items || a.data); if (ITEMS.length) return; }
    } catch (e) {}
    try {
      var b = await sb.rpc('rpc_items_list', {});
      if (!b.error && b.data) { ITEMS = map(b.data.rows || b.data.items || b.data); }
    } catch (e) { ITEMS = []; }
  }
  function askReason(title, cb) {
    var o = document.createElement('div'); o.className = 'over';
    o.innerHTML = '<div class="modal" role="dialog" aria-modal="true"><header><h4>' + title + '</h4><button data-x aria-label="إغلاق">' + icon('x') + '</button></header>' +
      '<div class="mb">' + field('سبب الإلغاء', input('اكتب سبب الإلغاء', '', 'data-reason'), 1) + '</div>' +
      '<div class="mf">' + btn('تأكيد الإلغاء', 'ban', 'p', 'data-ok') + btn('تراجع', '', '', 'data-x') + '</div></div>';
    document.body.append(o);
    o.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.target === o || e.target.closest('[data-x]')) return o.remove();
      var ok = e.target.closest('[data-ok]');
      if (!ok) return;
      var ta = o.querySelector('[data-reason]');
      var v = ta ? String(ta.value || '').trim() : '';
      if (!v) { if (ta) { ta.closest('.field2').classList.add('bad'); } return; }
      o.remove(); cb(v);
    });
  }
  async function voidDoc(key, rec) {
    var g = { invoices: ['rpc_void_invoice', 'p_invoice_id'], 'purchase-orders': ['rpc_void_purchase_order', 'p_order_id'] }[key];
    if (!g || !rec || !rec.id) { toast('الإلغاء مش مدعوم لهذا المستند'); return; }
    askReason('إلغاء المستند', async function (reason) {
      try {
        var args = {}; args[g[1]] = rec.id; args.p_reason = reason;
        var r = await sb.rpc(g[0], args);
        if (r.error) throw r.error;
        toast('تم إلغاء المستند');
        await loadAll(); buildData(); applyLists();
        if (openRouteRaw) openRouteRaw(key); else openRoute(key);
      } catch (e) { toast(arErr(e, 'مقدرتش ألغي المستند، جرّب تاني')); }
    });
  }
  async function saveInvoice() {
    var cust = (document.querySelector('[data-customer]') || {}).value || '';
    if (!cust) { toast('اختر العميل الأول'); return; }
    var rows = [].slice.call(document.querySelectorAll('#inv-lines tr'));
    var lines = [];
    rows.forEach(function (tr) {
      var sel = tr.querySelector('[data-item]');
      var v = sel ? sel.value : '';
      if (!v) return;
      lines.push({ variant_id: v, qty: Number((tr.querySelector('input[data-qty]') || {}).value || 0), unit_price: Number((tr.querySelector('input[data-price]') || {}).value || 0) });
    });
    if (!lines.length) { toast('أضف بنداً واحداً على الأقل'); return; }
    var payload = {
      p_customer_id: cust,
      p_invoice_date: (document.querySelector('[data-date]') || {}).value || null,
      p_due_date: (document.querySelector('[data-due]') || {}).value || null,
      p_lines: lines,
      p_notes: (document.querySelector('[data-notes]') || {}).value || null
    };
    try {
      var r = await sb.rpc('rpc_create_invoice', payload);
      if (r.error) throw r.error;
      var d = r.data || {};
      var inv = d.invoice || {};
      toast('تم حفظ الفاتورة ' + (inv.invoice_number || '') + ' بإجمالي ' + (inv.total != null ? inv.total : ''));
      await loadAll(); await loadDocs(); await loadMoreLists(); buildData(); applyLists();
      if (openRouteRaw) openRouteRaw('invoices'); else openRoute('invoices');
    } catch (e) { toast(arErr(e, 'مقدرتش أحفظ، جرّب تاني')); }
  }

  /* ================= شاشة أمر شراء جديد ================= */
  function poNewHtml() {
    var today = new Date().toISOString().slice(0, 10);
    var sups = (live.supAll || live.suppliers).map(function (s) { return '<option value="' + s.id + '">' + txt(s.name) + '</option>'; }).join('');
    try { sb.rpc('rpc_suppliers_list', { p_page: 1, p_size: 500 }).then(function (r) {
      if (r.error || !r.data) return;
      var rows = r.data.rows || [];
      live.supAll = rows;
      var sel = document.querySelector('[data-supplier]');
      if (sel) {
        var cur = sel.value;
        sel.innerHTML = '<option value="">اختر المورد...</option>' + rows.map(function (x) { return '<option value="' + x.id + '">' + txt(x.name) + '</option>'; }).join('');
        if (cur) sel.value = cur;
      }
    }); } catch (e) {}
    return formHead('أمر شراء جديد', btn('حفظ أمر الشراء', 'save', 'p', 'data-act="save"'), 'أمر الشراء مستند طلب: مش بيحرك خزنة ولا يعمل قيد') +
      '<div class="card" style="margin-top:12px"><div class="cardhead">' + icon('shopping-cart', 14) + 'بيانات الأمر</div><div style="padding:16px"><div class="grid g2">' +
      '<div class="field2" data-req><label>المورد *</label><select class="ctl" data-supplier><option value="">اختر المورد...</option>' + sups + '</select><span class="err">هذا الحقل مطلوب</span></div>' +
      '<div class="field2" data-req><label>تاريخ الأمر *</label><input class="ctl" type="date" value="' + today + '" data-date><span class="err">هذا الحقل مطلوب</span></div>' +
      '<div class="field2"><label>تاريخ الاستحقاق</label><input class="ctl" type="date" data-due></div>' +
      '<div class="field2"><label>ملاحظات</label><input class="ctl" placeholder="ملاحظات على الأمر" data-notes></div>' +
      '</div></div></div>' +
      '<div class="card" style="margin-top:12px"><div class="cardhead">' + icon('boxes', 14) + 'بنود الأمر</div>' +
      '<div class="tw" style="margin:0"><table style="min-width:660px"><thead><tr><th style="width:46%">الصنف</th><th>الكمية</th><th>سعر الوحدة</th><th>المجموع</th><th></th></tr></thead>' +
      '<tbody id="inv-lines">' + invLineRow() + '</tbody></table></div>' +
      '<div style="padding:10px 16px 0;display:flex;gap:10px;align-items:flex-end"><label class="field2" style="min-width:280px"><span>بحث في الأصناف (السيرفر)</span><input class="ctl" id="inv-item-q" placeholder="اكتب اسم الصنف أو الكود"></label><span class="mut" id="inv-item-n"></span></div>' +
      '<div style="padding:12px 16px"><button class="b g" data-act="addline">' + icon('plus', 13) + 'إضافة بند</button></div></div>' +
      '<div class="card" style="margin-top:12px"><div style="padding:16px;display:flex;gap:24px;align-items:center">' +
      '<span class="mut">الإجمالي التقديري (قبل حساب السيرفر)</span><b id="inv-total" style="font-size:16px"><bdi dir="ltr">0.00</bdi></b></div></div>';
  }
  async function savePO() {
    var sup = (document.querySelector('[data-supplier]') || {}).value || '';
    if (!sup) { toast('اختر المورد الأول'); return; }
    var rows = [].slice.call(document.querySelectorAll('#inv-lines tr'));
    var items = [];
    rows.forEach(function (tr) {
      var sel = tr.querySelector('[data-item]');
      var v = sel ? sel.value : '';
      if (!v) return;
      items.push({ variant_id: v, qty: Number((tr.querySelector('input[data-qty]') || {}).value || 0), price: Number((tr.querySelector('input[data-price]') || {}).value || 0) });
    });
    if (!items.length) { toast('أضف بنداً واحداً على الأقل'); return; }
    var payload = {
      p_supplier_id: sup,
      p_entry_date: (document.querySelector('[data-date]') || {}).value || null,
      p_due_date: (document.querySelector('[data-due]') || {}).value || null,
      p_items: items,
      p_notes: (document.querySelector('[data-notes]') || {}).value || null
    };
    try {
      var r = await sb.rpc('rpc_create_purchase_order', payload);
      if (r.error) throw r.error;
      var d = r.data || {};
      var row = Array.isArray(d) ? d[0] : d;
      toast('تم حفظ أمر الشراء ' + ((row && (row.order_number || row.order_id)) || ''));
      await loadAll(); buildData(); applyLists();
      if (openRouteRaw) openRouteRaw('purchase-orders'); else openRoute('purchase-orders');
    } catch (e) { toast(arErr(e, 'مقدرتش أحفظ، جرّب تاني')); }
  }

  /* ================= إصلاح الشاشات المبنية على بيانات وهمية ================= */
  function fillSelects() {
    var scr = $('#screen'); if (!scr) return;
    [].slice.call(scr.querySelectorAll('select')).forEach(function (sel) {
      var box = sel.closest('.field2') || sel.parentElement;
      var lab = box ? String((box.querySelector('label') || {}).textContent || '') : '';
      var opts = null;
      if (/العميل/.test(lab)) opts = live.customers.map(function (c) { return [c.name, c.id]; });
      else if (/المورد/.test(lab)) opts = live.suppliers.map(function (s) { return [s.name, s.id]; });
      else if (/حساب الدخل|حساب المصروف/.test(lab)) opts = (live.accounts || []).filter(function (a) { return a.type === 'إيرادات' || a.type === 'مصروفات'; }).map(function (a) { return [a.code + ' — ' + a.name, a.id]; });
      else if (/تم الاستلام في|تم الدفع من/.test(lab)) opts = (live.accounts || []).filter(function (a) { return /^1\.1/.test(String(a.code || '')); }).map(function (a) { return [a.code + ' — ' + a.name, a.id]; });
      if (!opts) return;
      var ph = sel.options.length ? sel.options[0].textContent : 'اختر...';
      sel.innerHTML = '<option value="">' + ph + '</option>' + opts.map(function (o) { return '<option value="' + o[1] + '">' + o[0] + '</option>'; }).join('');
    });
  }
  function emptyTables() {
    var scr = $('#screen'); if (!scr) return;
    [].slice.call(scr.querySelectorAll('table tbody')).forEach(function (tb) {
      if (!tb.rows.length) return;
      var n = tb.rows[0].cells.length || 1;
      tb.innerHTML = '<tr><td colspan="' + n + '"><div style="padding:16px;text-align:center;color:var(--mut)">لا توجد سجلات</div></td></tr>';
    });
  }
  function fixScreen(route) {
    if (route === 'cash-invoice' || route === 'cash-expense') fillSelects();
    if (route === 'sales-teams' || route === 'rep-expenses' || route === 'templates' || route === 'templates/new') emptyTables();
  }
  function wirePages() {
    if (wired.pages) return; wired.pages = true;
    if (typeof ACT !== 'undefined') {
      ACT.addline = function () {
        var tb = document.getElementById('inv-lines');
        if (tb) tb.insertAdjacentHTML('beforeend', invLineRow());
      };
    }
    document.addEventListener('input', function (e) {
      if (!e.target || !e.target.closest) return;
      if (e.target.closest('#inv-lines') || e.target.hasAttribute('data-discount')) recalcInv();
    }, true);
    document.addEventListener('change', function (e) {
      if (!e.target || !e.target.closest) return;
      var sel = e.target.closest('#inv-lines [data-item]');
      if (!sel) return;
      var tr = sel.closest('tr');
      var p = sel.options[sel.selectedIndex] ? Number(sel.options[sel.selectedIndex].dataset.price || 0) : 0;
      var pi = tr.querySelector('input[data-price]');
      if (pi) {
        pi.value = (p ? p : '');
        pi.placeholder = p ? '' : '0.00';
        pi.dispatchEvent(new Event('input', { bubbles: true }));
      }
      recalcInv();
    }, true);
    window.showExpenses = function () {
      var box = document.getElementById('exp');
      if (box) box.innerHTML = '<div class="tw" style="margin-top:12px"><table><thead><tr><th>البيان</th><th>المندوب</th><th>التاريخ</th><th>المبلغ</th><th>الحالة</th></tr></thead><tbody><tr><td colspan="5"><div style="padding:16px;text-align:center;color:var(--mut)">لا توجد سجلات</div></td></tr></tbody></table></div>';
    };
  }

  /* ================= ربط عروض الأسعار وأوامر البيع وإذونات التسليم ================= */
  async function loadDocs() {
    live.quotations = await rl('rpc_quotations_list');
    live.salesOrders = await rl('rpc_sales_orders_list');
    live.deliveryNotes = await rl('rpc_delivery_notes_list');
    loadFailed();
  }
  function wireExtras() {
    wireDetail(); wirePages();
    var L = (typeof LISTS !== 'undefined') ? LISTS : null; if (!L) return;

    RECS.customers = live.customers; RECS.suppliers = live.suppliers;
    RECS.invoices = live.invoices; RECS['purchase-orders'] = live.pos;
    RECS['purchase-invoices'] = live.pinv; RECS.receipts = live.receipts;
    RECS.quotations = live.quotations || []; RECS.orders = live.salesOrders || [];
    RECS['delivery-notes'] = live.deliveryNotes || [];
    (live.pos || []).forEach(function (p) { if (!p.supplier && live.suppliersById[p.supplier_id]) p.supplier = live.suppliersById[p.supplier_id]; });
    (live.pinv || []).forEach(function (p) { if (!p.supplier && live.suppliersById[p.supplier_id]) p.supplier = live.suppliersById[p.supplier_id]; });
    (live.receipts || []).forEach(function (p) { if (!p.supplier && live.suppliersById[p.supplier_id]) p.supplier = live.suppliersById[p.supplier_id]; });

    if (L.quotations) {
      L.quotations.rows = function () {
        return (live.quotations || []).map(function (q) {
          return ['<bdi dir="ltr">' + txt(pick(q, ['doc_no', 'quotation_number'])) + '</bdi>',
            txt(pick(q, ['party_name', 'customer_name'])),
            tg(pick(q, ['status']) || '—'),
            d(pick(q, ['quotation_date', 'created_at'])),
            d(pick(q, ['valid_till', 'valid_until'])),
            moneyOf(pick(q, ['total', 'total_net']))];
        });
      };
      var qs = live.quotations || [];
      L.quotations.stats = [['banknote', 'violet', m(qs.reduce(function (s, q) { return s + numOf(pick(q, ['total', 'total_net'])); }, 0)), 'الإجمالي'],
        ['clock', 'orange', qs.filter(function (q) { return /open|مفتوح/i.test(String(q.status || '')); }).length, 'مفتوح'],
        ['shopping-cart', 'green', qs.length, 'إجمالي العروض'],
        ['circle-x', 'red', qs.filter(function (q) { return /lost|cancel|مفقود|ملغي/i.test(String(q.status || '')); }).length, 'مفقودة']];
    }
    if (L.orders) {
      L.orders.rows = function () {
        return (live.salesOrders || []).map(function (o) {
          return ['<bdi dir="ltr">' + txt(pick(o, ['order_number', 'doc_no'])) + '</bdi>',
            txt(pick(o, ['customer_name', 'party_name'])),
            tg(pick(o, ['status']) || '—'),
            '—',
            d(pick(o, ['order_date', 'created_at'])),
            '—',
            moneyOf(pick(o, ['total'])),
            '—',
            '—'];
        });
      };
      var os = live.salesOrders || [];
      L.orders.stats = [['banknote', 'violet', m(os.reduce(function (s, o) { return s + numOf(o.total); }, 0)), 'الإجمالي'],
        ['package', 'orange', os.length, 'إجمالي الأوامر'],
        ['file-text', 'red', os.filter(function (o) { return /draft|مسودة/i.test(String(o.status || '')); }).length, 'مسودة'],
        ['circle-check', 'green', os.filter(function (o) { return /complete|delivered|مكتمل/i.test(String(o.status || '')); }).length, 'مكتمل']];
    }
    if (L['delivery-notes']) {
      L['delivery-notes'].rows = function () {
        return (live.deliveryNotes || []).map(function (n) {
          return ['<bdi dir="ltr">' + txt(pick(n, ['note_number', 'doc_no'])) + '</bdi>',
            txt(pick(n, ['customer_name', 'party_name'])),
            tg(pick(n, ['status']) || '—'),
            '—',
            d(pick(n, ['note_date', 'created_at'])),
            txt(n.items_count != null ? (n.items_count + ' صنف') : '—'),
            '—'];
        });
      };
      var ns = live.deliveryNotes || [];
      L['delivery-notes'].stats = [['banknote', 'violet', ns.length, 'إجمالي الأذون'],
        ['file-text', 'orange', ns.filter(function (n) { return !/invoic|مفوتر/i.test(String(n.status || '')); }).length, 'للفوترة'],
        ['circle-check', 'green', ns.filter(function (n) { return /complete|مكتمل/i.test(String(n.status || '')); }).length, 'مكتملة'],
        ['rotate-ccw', 'red', ns.filter(function (n) { return /return|مرتجع/i.test(String(n.status || '')); }).length, 'مرتجعات']];
      delete L['delivery-notes'].open;
    }
    if (L.receipts) {
      L.receipts.stats = [['banknote', 'violet', m(sumBy(live.receipts, ['total', 'total_base'])), 'إجمالي الاستلامات'],
        ['file-text', 'orange', (live.receipts || []).filter(function (r) { return !/invoiced|مفوتر/i.test(pick(r, ['doc_status', 'status'])); }).length, 'للفوترة'],
        ['circle-check', 'green', (live.receipts || []).filter(function (r) { return /complete|مكتمل/i.test(pick(r, ['doc_status', 'status'])); }).length, 'مكتملة'],
        ['rotate-ccw', 'red', (live.receipts || []).filter(function (r) { return /return|مرتجع/i.test(pick(r, ['doc_status', 'status'])); }).length, 'مرتجعات']];
    }
    if (L['purchase-invoices']) {
      L['purchase-invoices'].stats = [['banknote', 'violet', m(sumBy(live.pinv, ['total_base', 'total'])), 'إجمالي المشتريات'],
        ['file-text', 'orange', m((live.pinv || []).filter(function (p) { return /draft|مسودة/i.test(pick(p, ['doc_status', 'status'])); }).reduce(function (s, p) { return s + numOf(pick(p, ['total_base', 'total'])); }, 0)), 'مسودة'],
        ['circle-alert', 'red', m((live.pinv || []).filter(function (p) { return numOf(p.remaining) > 0 && p.due_date && new Date(p.due_date) < new Date(); }).reduce(function (s, p) { return s + numOf(p.remaining); }, 0)), 'متأخرة'],
        ['circle-check', 'green', m((live.pinv || []).reduce(function (s, p) { return s + Math.max(0, numOf(pick(p, ['total_base', 'total'])) - numOf(p.remaining)); }, 0)), 'المسدد'],
        ['rotate-ccw', 'red', m(0), 'المرتجع']];
    }
  }

  /* ================= طباعة المستندات ================= */
  var PRINT_LABEL = { invoices: 'فاتورة مبيعات', quotations: 'عرض سعر', orders: 'أمر بيع', 'purchase-orders': 'أمر شراء', 'purchase-invoices': 'فاتورة مشتريات', receipts: 'إذن استلام', 'delivery-notes': 'إذن تسليم' };
  var PRINT_PARTY = { 'purchase-orders': 'المورد', 'purchase-invoices': 'المورد', receipts: 'المورد', suppliers: 'المورد' };
  function pn(v) { var n = Number(v); return isNaN(n) ? '0.00' : n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function ppick(o, names) { for (var i = 0; i < names.length; i++) { var v = o ? o[names[i]] : null; if (v !== null && v !== undefined && v !== '') return v; } return null; }
  function pesc(v) { return (v === null || v === undefined) ? '' : String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function printCss() {
    if (document.getElementById('erp-print-css')) return;
    var rules = [
      '#pw{position:fixed;inset:0;z-index:9999;background:#e9e9ef;overflow:auto;padding:16px 0 40px;display:flex;flex-direction:column;align-items:center;gap:12px}',
      '#pw-bar{display:flex;gap:8px;position:sticky;top:0;z-index:2;background:#e9e9ef;padding:6px 0}',
      '#ps{width:210mm;min-height:297mm;background:#fff;color:#141420;padding:14mm 14mm 20mm;box-sizing:border-box;font-family:Plex,sans-serif;font-size:11.5px;box-shadow:0 6px 24px rgba(20,20,40,.18);position:relative}',
      '#ps .ph{display:flex;justify-content:space-between;gap:20px;border-bottom:2px solid #141420;padding-bottom:10px}',
      '#ps .pco b{font-size:19px;display:block;margin-bottom:4px}',
      '#ps .pco span{display:block;color:#55556a;font-size:11px;line-height:1.7}',
      '#ps .pdoc{text-align:left;flex:none}',
      '#ps .pdoc .k{font-size:11.5px;color:#55556a}',
      '#ps .pdoc .no{font-size:17px;font-weight:700;direction:ltr;margin-top:2px}',
      '#ps .pdoc .mt{font-size:11px;color:#55556a;margin-top:4px}',
      '#ps .pmeta{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:12px 0 4px;padding:10px 12px;border:1px solid #d8d8e2;border-radius:8px;background:#fafafd}',
      '#ps .pmeta span{display:block;color:#55556a;font-size:10.5px;margin-bottom:3px}',
      '#ps .pmeta b{font-size:12px;font-weight:600}',
      '#ps table.pit{width:100%;border-collapse:collapse;margin-top:8px}',
      '#ps table.pit thead th{background:#f2f2f7;border:1px solid #d8d8e2;padding:7px 8px;font-size:11px;text-align:right;font-weight:600}',
      '#ps table.pit tbody td{border:1px solid #e3e3ec;padding:7px 8px;font-size:11.5px;vertical-align:top}',
      '#ps table.pit tbody tr:nth-child(even) td{background:#fbfbfd}',
      '#ps .num{direction:ltr;text-align:left;font-variant-numeric:tabular-nums}',
      '#ps .cd{display:block;color:#77778c;font-size:10px;direction:ltr;text-align:right}',
      '#ps .ptot{margin-top:12px;display:flex;justify-content:flex-end}',
      '#ps .ptot table{width:64mm;border-collapse:collapse}',
      '#ps .ptot td{padding:6px 8px;border-bottom:1px solid #e3e3ec;font-size:11.5px}',
      '#ps .ptot tr.g td{border-top:2px solid #141420;border-bottom:0;font-weight:700;font-size:13px}',
      '#ps .pnotes{margin-top:12px;padding:9px 12px;border:1px dashed #c9c9d6;border-radius:8px;font-size:11px;color:#3a3a4d}',
      '#ps .psig{display:flex;gap:40px;margin-top:30px;color:#55556a;font-size:10.5px}',
      '#ps .psig div{border-top:1px solid #9a9aab;padding-top:6px;min-width:48mm;text-align:center}',
      '#ps .pfoot{position:absolute;bottom:10mm;left:14mm;right:14mm;display:flex;justify-content:space-between;color:#77778c;font-size:10px}',
      '#ps .pstamp{position:absolute;top:58mm;left:50%;transform:translateX(-50%) rotate(-12deg);border:4px solid rgba(198,40,40,.5);color:rgba(198,40,40,.62);font-size:32px;font-weight:800;padding:4px 26px;border-radius:8px;letter-spacing:3px}',
      '#ps .pvoid{color:#c62828;font-weight:700}',
      '@media print{html,body{height:auto!important;overflow:visible!important;background:#fff!important}body>*:not(#pw){display:none!important}#pw{position:static;background:#fff;padding:0;display:block;overflow:visible}#pw-bar{display:none!important}#ps{width:auto;min-height:0;box-shadow:none;padding:0}#ps .pfoot{position:static;margin-top:20px}@page{size:A4;margin:14mm}}',
      'body.psim{overflow:visible!important;height:auto!important}body.psim>*:not(#pw){display:none!important}body.psim #pw{position:static;background:#fff;padding:0}body.psim #pw-bar{display:none!important}body.psim #ps{box-shadow:none;min-height:0;width:210mm}'
    ];
    var st = document.createElement('style');
    st.id = 'erp-print-css';
    st.textContent = rules.join('\n');
    document.head.appendChild(st);
  }
  async function printDoc(key, rec) {
    if (!rec || !rec.id) { try { toast('مفيش مستند للطباعة'); } catch (e) {} return; }
    printCss();
    var g = GETTERS[key], head = null, items = [];
    if (FULL && FULL.key === key && FULL.id === rec.id) { head = FULL.header; items = FULL.items || []; }
    if (!head && g) {
      try {
        var args = {}; args[g[1]] = rec.id;
        var r = await sb.rpc(g[0], args);
        if (!r.error) { var gd = r.data || {}; head = gd[g[2]] || gd.header || gd.invoice || gd.order || gd.note || gd.receipt || null; items = gd.items || []; }
      } catch (e) { console.warn('print get', e); }
    }
    if (!window.__co) {
      try { var s = await sb.from('settings').select('key,value'); var cm = {}; (s.data || []).forEach(function (x) { cm[x.key] = x.value; }); window.__co = cm; }
      catch (e) { window.__co = {}; }
    }
    var co = window.__co || {};
    var src = {};
    Object.keys(rec || {}).forEach(function (k) { src[k] = rec[k]; });
    Object.keys(head || {}).forEach(function (k) { var v = head[k]; if (v !== null && v !== undefined && v !== '') src[k] = v; });
    var kind = PRINT_LABEL[key] || (DLABEL[key] || 'مستند');
    var no = ppick(src, ['invoice_number', 'order_number', 'quotation_number', 'note_number', 'receipt_number']) || docNo(key, rec) || '—';
    var date = ppick(src, ['invoice_date', 'order_date', 'quotation_date', 'note_date', 'receipt_date', 'date', 'created_at']);
    var due = ppick(src, ['due_date', 'valid_till', 'delivery_date']);
    var party = ppick(src, ['customer_name', 'supplier_name', 'supplier', 'party_name', 'customer']);
    var phone = ppick(src, ['customer_phone', 'party_phone', 'supplier_phone', 'phone']);
    var notes = ppick(src, ['notes', 'note', 'description']);
    var status = ppick(src, ['doc_status', 'status']);
    var voided = (src.voided === true) || /void|cancel|ملغ/i.test(String(status || ''));
    var total = ppick(src, ['total', 'total_net', 'total_base']);
    var paid = ppick(src, ['paid', 'amount_paid']);
    var rem = voided ? 0 : ppick(src, ['remaining', 'net_remaining']);
    var disc = ppick(src, ['discount', 'discount_amount']);
    var tax = ppick(src, ['total_tax', 'tax_amount', 'tax']);
    var coName = ppick(co, ['companyName', 'company_name', 'brandName', 'company']) || (window.LIVE && LIVE.user && LIVE.user.company) || 'الشركة';
    var coPhone = ppick(co, ['companyPhone', 'company_phone', 'phone', 'companyMobile']);
    var coAddr = ppick(co, ['companyAddress', 'company_address', 'address']);
    var coTax = ppick(co, ['taxNumber', 'tax_number', 'companyTaxNumber', 'vat_number']);
    var rows = (items || []).map(function (it, i) {
      var nm = ppick(it, ['productName', 'variantName', 'itemName', 'name', 'item_name', 'product_name', 'variant_name', 'name_override', 'variant_name_override']) || '—';
      var cd = ppick(it, ['variantCode', 'productCode', 'itemCode', 'code', 'item_code', 'variant_code', 'sku']);
      var q = ppick(it, ['qtyEntered', 'qty', 'quantity', 'qty_entered']);
      var pr = ppick(it, ['unitPrice', 'price', 'unit_price', 'rate']);
      var lt = ppick(it, ['amountBase', 'lineTotal', 'line_total', 'total', 'amount', 'line_amount']);
      if (lt === null && q !== null && pr !== null) lt = Number(q) * Number(pr);
      return '<tr><td class="num">' + (i + 1) + '</td><td>' + pesc(nm) + (cd ? '<span class="cd">' + pesc(cd) + '</span>' : '') +
        '</td><td class="num">' + (q === null ? '—' : pn(q)) + '</td><td class="num">' + (pr === null ? '—' : pn(pr)) + '</td><td class="num">' + (lt === null ? '—' : pn(lt)) + '</td></tr>';
    }).join('');
    var tot = '<tr><td>الإجمالي</td><td class="num">' + pn(total) + '</td></tr>';
    if (disc !== null && Number(disc) > 0) tot = '<tr><td>الخصم</td><td class="num">' + pn(disc) + '</td></tr>' + tot;
    if (tax !== null && Number(tax) > 0) tot += '<tr><td>الضريبة</td><td class="num">' + pn(tax) + '</td></tr>';
    if (paid !== null) tot += '<tr><td>المسدد</td><td class="num">' + pn(paid) + '</td></tr>';
    if (rem !== null) tot += '<tr class="g"><td>المتبقي</td><td class="num">' + pn(rem) + '</td></tr>';
    var html = '<div id="ps" dir="rtl">' +
      '<div class="ph"><div class="pco"><b>' + pesc(coName) + '</b>' +
        (coAddr ? '<span>' + pesc(coAddr) + '</span>' : '') +
        (coPhone ? '<span><bdi dir="ltr">' + pesc(coPhone) + '</bdi></span>' : '') +
        (coTax ? '<span>الرقم الضريبي: <bdi dir="ltr">' + pesc(coTax) + '</bdi></span>' : '') +
      '</div><div class="pdoc"><div class="k">' + pesc(kind) + '</div><div class="no">' + pesc(no) + '</div>' +
        '<div class="mt">التاريخ: ' + pesc(date ? d(date) : '—') + (due ? ' · الاستحقاق: ' + pesc(d(due)) : '') + '</div>' +
        (voided ? '<div class="mt pvoid">الحالة: ملغاة</div>' : '') +
      '</div></div>' +
      '<div class="pmeta"><div><span>' + (PRINT_PARTY[key] || 'العميل') + '</span><b>' + pesc(party || '—') + '</b></div>' +
        '<div><span>الموبايل</span><b><bdi dir="ltr">' + pesc(phone || '—') + '</bdi></b></div>' +
        '<div><span>عدد البنود</span><b>' + (items || []).length + '</b></div>' +
        '<div><span>العملة</span><b>' + pesc(ppick(src, ['currency_code']) || 'EGP') + '</b></div></div>' +
      (rows ? '<table class="pit"><thead><tr><th style="width:8mm">#</th><th>الصنف</th><th style="width:20mm">الكمية</th><th style="width:26mm">السعر</th><th style="width:28mm">المجموع</th></tr></thead><tbody>' + rows + '</tbody></table>'
            : '<div class="pnotes">لا توجد بنود مسجلة على هذا المستند</div>') +
      '<div class="ptot"><table><tbody>' + tot + '</tbody></table></div>' +
      (notes ? '<div class="pnotes">ملاحظات: ' + pesc(notes) + '</div>' : '') +
      '<div class="psig"><div>المستلم</div><div>المسؤول</div></div>' +
      (voided ? '<div class="pstamp">ملغاة</div>' : '') +
      '<div class="pfoot"><span>' + pesc(coName) + '</span><span>صدر من ERP Pro · ' + pesc(d(new Date().toISOString())) + '</span></div>' +
      '</div>';
    var old = document.getElementById('pw');
    if (old) old.remove();
    var wrap = document.createElement('div');
    wrap.id = 'pw';
    wrap.innerHTML = '<div id="pw-bar">' + btn('طباعة', 'printer', 'p', 'id="ps-do"') + btn('إغلاق', 'x', 'g', 'id="ps-close"') + '</div>' + html;
    document.body.appendChild(wrap);
    document.getElementById('ps-do').onclick = function () { window.print(); };
    document.getElementById('ps-close').onclick = function () { wrap.remove(); };
  }
  window.__print = printDoc;

  /* ---------- شاشة الأصناف: rpc_items_list بسيرفر بيدج ---------- */
  var ITP = { page: 1, size: 20, q: '', status: '', total: 0, rows: [], totals: {} };
  function itpErr(n, msg) { return '<tr><td colspan="' + n + '"><div style="padding:16px;text-align:center;color:#a12626">' + txt(msg || 'حصل خطأ، جرّب تاني') + '</div></td></tr>'; }
  function itpNum(v) { var n = Number(v || 0); return '<bdi dir="ltr">' + n.toLocaleString('en-US', { maximumFractionDigits: 2 }) + '</bdi>'; }
  function itpHtml() {
    return formHead('الأصناف', '') +
      '<div class="card" style="margin-top:12px">' +
      '<div style="padding:12px 16px;display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end">' +
      '<label class="field2" style="min-width:240px"><span>بحث</span><input class="ctl" id="it-q" placeholder="اسم الصنف أو الكود"></label>' +
      '<label class="field2" style="min-width:150px"><span>الحالة</span><select class="ctl" id="it-st"><option value="">الكل</option><option value="active">نشط</option><option value="inactive">موقوف</option></select></label>' +
      '<button class="b p" id="it-go">' + icon('search', 13) + 'بحث</button></div>' +
      '<div style="padding:0 16px 10px" id="it-sum"></div>' +
      '<div class="tw" style="margin:0"><table style="width:100%;table-layout:fixed"><colgroup><col style="width:96px"><col><col style="width:132px"><col style="width:210px"><col style="width:84px"><col style="width:88px"><col style="width:112px"><col style="width:84px"></colgroup><thead><tr><th>الكود</th><th>الصنف</th><th>المجموعة</th><th>المورد</th><th>الكمية</th><th>السعر</th><th>قيمة المخزون</th><th>الحالة</th></tr></thead><tbody id="it-rows"></tbody></table></div>' +
      '<div class="pager" style="margin:10px 16px 14px;display:flex;justify-content:space-between;align-items:center"><span id="it-info"></span><span class="acts" style="display:flex;gap:8px">' + btn('السابق', 'chevron-right', '', 'id="it-prev"') + btn('التالي', 'chevron-left', '', 'id="it-next"') + '</span></div></div>';
  }
  async function itpLoad() {
    var tb = document.getElementById('it-rows');
    if (!tb) return;
    tb.innerHTML = '<tr><td colspan="8"><div style="padding:16px;text-align:center;color:var(--mut)">جارٍ التحميل…</div></td></tr>';
    var prm = { p_page: ITP.page, p_size: ITP.size };
    if (ITP.q) prm.p_search = ITP.q;
    if (ITP.status) prm.p_status = ITP.status;
    var r;
    try { r = await sb.rpc('rpc_items_list', prm); }
    catch (e) { tb.innerHTML = itpErr(8, (e && e.message) || ''); return; }
    if (r.error) { tb.innerHTML = itpErr(8, r.error.message); return; }
    var d = r.data || {};
    ITP.rows = d.rows || [];
    ITP.total = Number(d.total != null ? d.total : ITP.rows.length);
    ITP.totals = d.totals || {};
    tb.innerHTML = ITP.rows.length ? ITP.rows.map(function (it) {
      var code = it.variant_code || it.product_code || '';
      var nm = txt(it.product_name || '—') + (it.variant_label ? ' <small class="mut">' + txt(it.variant_label) + '</small>' : '');
      var low = it.is_low_stock ? tg('منخفض', 'red') : tg('متاح', 'green');
      return '<tr><td style="overflow-wrap:anywhere"><bdi dir="ltr">' + txt(code) + '</bdi></td><td style="overflow-wrap:anywhere">' + nm + '</td><td style="overflow-wrap:anywhere">' + txt(it.category_name || '—') +
        '</td><td style="overflow-wrap:anywhere">' + txt(it.supplier_name || '—') + '</td><td>' + itpNum(it.quantity) + '</td><td>' + itpNum(it.price) +
        '</td><td>' + itpNum(it.stock_value) + '</td><td>' + low + '</td></tr>';
    }).join('') : '';
    if (!ITP.rows.length) {
      var host = document.getElementById('it-rows');
      var tbl = host ? host.closest('table') : null;
      var wrap = tbl ? tbl.parentElement : null;
      if (wrap) wrap.innerHTML = spEmptyHtml('items', !!(ITP.q || ITP.status));
    }
    var t = ITP.totals || {};
    var sum = document.getElementById('it-sum');
    if (sum) sum.innerHTML = '<span class="mut">إجمالي الأصناف <b>' + ITP.total + '</b> · إجمالي الكميات <b>' + itpNum(t.quantity || 0) +
      '</b> · قيمة المخزون <b>' + itpNum(t.stock_value || 0) + '</b> · تحت الحد <b>' + (t.low_stock_count || 0) + '</b></span>';
    var from = ITP.rows.length ? (ITP.page - 1) * ITP.size + 1 : 0;
    var to = (ITP.page - 1) * ITP.size + ITP.rows.length;
    var info = document.getElementById('it-info');
    if (info) info.innerHTML = 'عرض <bdi dir="ltr">' + from + '–' + to + '</bdi> من ' + ITP.total;
    var prev = document.getElementById('it-prev'), next = document.getElementById('it-next');
    if (prev) { prev.disabled = ITP.page <= 1; prev.onclick = function () { if (ITP.page > 1) { ITP.page--; itpLoad(); } }; }
    if (next) { next.disabled = to >= ITP.total; next.onclick = function () { if (to < ITP.total) { ITP.page++; itpLoad(); } }; }
  }
  try { PAGES.items = { t: 'الأصناف', sec: 'المخزون', html: itpHtml }; } catch (e) { console.warn('items page', e); }
  function wireItems() {
    var go = document.getElementById('it-go');
    if (go) go.onclick = function () {
      ITP.q = String((document.getElementById('it-q') || {}).value || '').trim();
      ITP.status = String((document.getElementById('it-st') || {}).value || '');
      ITP.page = 1; itpLoad();
    };
    if (document.getElementById('it-rows')) itpLoad();
  }
  window.__items = function () { openRoute('items'); setTimeout(wireItems, 30); };

  /* ---------- قوايم بسيرفر بيدج: فواتير/أوامر شراء/عملاء/موردون ---------- */
  var SPL = {
    invoices: { rpc: 'rpc_invoices_list', arr: 'invoices', params: ['p_search', 'p_from', 'p_to', 'p_status'] },
    'purchase-orders': { rpc: 'rpc_purchase_orders_list', arr: 'pos', params: ['p_search', 'p_from', 'p_to'] },
    customers: { rpc: 'rpc_customers_list', arr: 'customers', params: ['p_search'] },
    suppliers: { rpc: 'rpc_suppliers_list', arr: 'suppliers', params: ['p_search'] }
  };
  var SPST = {};
  function spSt(k) { if (!SPST[k]) SPST[k] = { page: 1, size: 20, q: '', from: '', to: '', status: '', total: 0 }; return SPST[k]; }
  async function spLoad(k) {
    var cfg = SPL[k]; if (!cfg) return;
    var st = spSt(k);
    var prm = { p_page: st.page, p_size: st.size };
    if (cfg.params.indexOf('p_search') >= 0 && st.q) prm.p_search = st.q;
    if (cfg.params.indexOf('p_from') >= 0 && st.from) prm.p_from = st.from;
    if (cfg.params.indexOf('p_to') >= 0 && st.to) prm.p_to = st.to;
    if (cfg.params.indexOf('p_status') >= 0 && st.status) prm.p_status = st.status;
    var r;
    try { r = await sb.rpc(cfg.rpc, prm); }
    catch (e) { LOAD_ERRORS.push({ fn: cfg.rpc, msg: (e && e.message) || '' }); loadFailed(); return; }
    if (r.error) { LOAD_ERRORS.push({ fn: cfg.rpc, msg: r.error.message }); loadFailed(); return; }
    var d = r.data || {};
    var rows = d.rows || d.items || d.list || [];
    st.total = Number(d.total != null ? d.total : rows.length);
    if (st.page > 1 && !rows.length) { st.page = 1; return spLoad(k); }
    live[cfg.arr] = rows;
    live.totals = live.totals || {};
    var t = d.totals || {};
    t.count = st.total;
    live.totals[cfg.rpc] = t;
    if (typeof ROUTE !== 'undefined' && ROUTE === k) { try { table(); } catch (e) { console.warn('table', e); } spDecorate(k); }
  }
  function spDecorate(k) {
    var st = spSt(k);
    var pager = document.querySelector('#tbl .pager');
    if (!pager) return;
    var arr = (live[SPL[k].arr] || []).length;
    var from = arr ? (st.page - 1) * st.size + 1 : 0;
    var to = (st.page - 1) * st.size + arr;
    pager.innerHTML = '<span>عرض <bdi dir="ltr">' + from + '–' + to + '</bdi> من ' + st.total + '</span>' +
      '<span class="acts">' + btn('السابق', 'chevron-right', '', 'data-sp="prev"') + btn('التالي', 'chevron-left', '', 'data-sp="next"') + '</span>';
    var bb = document.getElementById('bulk-bar');
    if (bb) bb.style.display = arr ? '' : 'none';
    if (!arr) {
      var em = document.querySelector('#tbl .empty2');
      if (em) em.outerHTML = spEmptyHtml(k, !!(st.q || st.status));
    }
    var prev = pager.querySelector('[data-sp="prev"]'), next = pager.querySelector('[data-sp="next"]');
    if (prev) { prev.disabled = st.page <= 1; prev.onclick = function () { if (st.page > 1) { st.page--; spLoad(k); } }; }
    if (next) { next.disabled = to >= st.total; next.onclick = function () { if (to < st.total) { st.page++; spLoad(k); } }; }
  }
  function spWire(k) {
    var q = document.getElementById('q');
    if (q && !q.__sp) {
      q.__sp = 1;
      var t = null;
      q.addEventListener('input', function () {
        clearTimeout(t);
        t = setTimeout(function () {
          var st = spSt(k); st.q = String(q.value || '').trim(); st.page = 1; spLoad(k);
        }, 350);
      });
    }
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var pill = t.closest('#screen .pills [data-pill]');
    if (!pill) return;
    var k = (typeof ROUTE !== 'undefined') ? ROUTE : '';
    if (!SPL[k] || SPL[k].params.indexOf('p_status') < 0) return;
    e.preventDefault(); e.stopPropagation();
    var st = spSt(k);
    var label = pill.getAttribute('data-pill');
    st.status = (st.status === label) ? '' : label;
    st.page = 1;
    [].slice.call(document.querySelectorAll('#screen .pills [data-pill]')).forEach(function (b) {
      b.classList.toggle('on', b === pill && !!st.status);
    });
    spLoad(k);
  }, true);
  function spRoute(k) {
    if (!SPL[k]) return;
    var st = spSt(k);
    if (!st.q) { var q = document.getElementById('q'); if (q && q.value) st.q = String(q.value).trim(); }
    spWire(k);
    spLoad(k);
  }

  /* ---------- حالات فاضية مصممة لكل قايمة ---------- */
  var SP_EMPTY = {
    invoices: { icon: 'file-text', t: 'مفيش فواتير لسه', d: 'أول فاتورة بيع بتتسجل هنا، وكل الأرقام بتيجي من السيرفر.', cta: ['إنشاء أول فاتورة', 'invoices/new'] },
    'purchase-orders': { icon: 'shopping-cart', t: 'مفيش أوامر شراء لسه', d: 'ابدأ أمر شراء للموردين عشان تتابع الاستلام والفوترة.', cta: ['إنشاء أول أمر شراء', 'purchase-orders/new'] },
    customers: { icon: 'users', t: 'مفيش عملاء لسه', d: 'ضيف أول عميل، وبعدها تقدر تعمل فاتورة باسمه.', cta: ['إضافة أول عميل', 'customers/new'] },
    suppliers: { icon: 'truck', t: 'مفيش موردين لسه', d: 'ضيف الموردين اللي بتشتري منهم عشان أوامر الشراء.', cta: null },
    items: { icon: 'boxes', t: 'مفيش أصناف لسه', d: 'أضف أصنافك أو استوردها من ملف CSV من شاشة الاستيراد.', cta: null },
    expenses: { icon: 'wallet', t: 'مفيش مصروفات في الفترة دي', d: 'غيّر الفترة أو سجّل مصروف جديد.', cta: null }
  };
  function spEmptyHtml(k, filtered) {
    var e = SP_EMPTY[k];
    if (!e) return '<div class="empty2"><span class="chip">' + icon('inbox', 18) + '</span><b>مفيش سجلات</b>جرّب تعديل الفلاتر.</div>';
    if (filtered) return '<div class="empty2"><span class="chip">' + icon('search', 18) + '</span><b>مفيش نتائج مطابقة</b>جرّب كلمة بحث أقل أو امسح الفلتر.</div>';
    return '<div class="empty2"><span class="chip">' + icon(e.icon, 18) + '</span><b>' + e.t + '</b>' + e.d +
      (e.cta ? '<div style="margin-top:14px">' + btn(e.cta[0], 'plus', 'p', 'data-empty-cta="' + e.cta[1] + '"') + '</div>' : '') + '</div>';
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var c = t.closest('[data-empty-cta]');
    if (!c) return;
    e.preventDefault(); e.stopPropagation();
    openRoute(c.getAttribute('data-empty-cta'));
  }, true);

  /* ---------- منيو الحساب ---------- */
  function initialsOf(name) {
    var parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '؟';
    var bare = function (w) { return w.replace(/^ال/, ''); };
    var a = bare(parts[0]).charAt(0) || parts[0].charAt(0);
    var b = parts.length > 1 ? (bare(parts[parts.length - 1]).charAt(0) || parts[parts.length - 1].charAt(0)) : '';
    return a + b;
  }
  function accAvatar(size) {
    var prof = window.__profile || {};
    var nm = prof.full_name || (window.LIVE && window.LIVE.user && window.LIVE.user.name) || '';
    var sz = size || 23;
    return '<span style="width:' + sz + 'px;height:' + sz + 'px;border-radius:50%;background:var(--on);color:var(--pri);display:inline-flex;align-items:center;justify-content:center;font-size:' + Math.round(sz * 0.42) + 'px;font-weight:700;flex:none">' + initialsOf(nm) + '</span>';
  }
  function closeAcc() { var e = document.getElementById('accpop'); if (e) e.remove(); }
  function accMenu(anchor) {
    var open = document.getElementById('accpop');
    closeAcc();
    if (open) return;
    var prof = window.__profile || {};
    var nm = prof.full_name || (window.LIVE && window.LIVE.user && window.LIVE.user.name) || 'مستخدم';
    var email = window.__authEmail || (prof.username ? prof.username + '@erp-pro.local' : '');
    var el = document.createElement('div');
    el.id = 'accpop';
    el.setAttribute('dir', 'rtl');
    el.style.cssText = 'position:fixed;z-index:40;background:#fff;border:1px solid var(--line);border-radius:11px;box-shadow:0 12px 32px #1a1b2e24;padding:6px;min-width:238px';
    el.innerHTML =
      '<div style="display:flex;align-items:center;gap:10px;padding:9px 11px 11px">' +
        accAvatar(34) +
        '<div style="min-width:0"><div style="font-size:12px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + nm + '</div>' +
        '<div class="mut" dir="ltr" style="font-size:10px;text-align:start;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + email + '</div></div>' +
      '</div>' +
      '<div class="mut" style="padding:0 11px 9px;font-size:10px">' + (prof.role ? 'الدور: ' + prof.role : '') + '</div>' +
      '<button id="acc-out" style="display:flex;width:100%;align-items:center;gap:9px;padding:0 11px;height:32px;border-radius:7px;text-align:start;cursor:pointer;color:var(--red);font-size:11px;font-weight:600">' +
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg>' +
        'تسجيل الخروج</button>';
    document.body.appendChild(el);
    var r = anchor.getBoundingClientRect();
    el.style.left = Math.max(8, Math.min(r.left, innerWidth - el.offsetWidth - 8)) + 'px';
    el.style.top = Math.max(8, Math.min(r.bottom + 6, innerHeight - el.offsetHeight - 8)) + 'px';
    document.getElementById('acc-out').addEventListener('click', async function (e) {
      e.preventDefault(); e.stopPropagation();
      closeAcc();
      try { await sb.auth.signOut(); } catch (_) {}
      location.reload();
    });
  }
  function wireAccount() {
    var b = document.querySelector('header .ico[aria-label="الحساب"]');
    if (!b || b.dataset.acc) return;
    b.dataset.acc = '1';
    var prof = window.__profile || {};
    var nm = prof.full_name || (window.LIVE && window.LIVE.user && window.LIVE.user.name) || '';
    if (nm) {
      b.removeAttribute('data-icon');
      b.innerHTML = accAvatar(23);
      b.style.padding = '0';
    }
    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      accMenu(b);
    });
  }
  document.addEventListener('click', function (e) {
    var p = document.getElementById('accpop');
    if (!p) return;
    if (p.contains(e.target)) return;
    if (e.target.closest && e.target.closest('[aria-label="الحساب"]')) return;
    closeAcc();
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAcc(); });

  /* ================= شاشات المحاسبة: ميزان المراجعة / قائمة الدخل / الميزانية العمومية ================= */
  var ACC = { tb: null, is: null, bs: null };
  var ACC_ROUTES = { 'ميزان المراجعة': 'trial-balance', 'قائمة الدخل': 'income-statement', 'الميزانية العمومية': 'balance-sheet',
    'قيود اليومية': 'journal-entries', 'شجرة الحسابات': 'chart-of-accounts', 'مراكز التكلفة': 'cost-centers',
    'خطابات المطالبة': 'claim-letters', 'إعدادات المحاسبة': 'accounting-settings' };

  function accStat(ic, col, val, lbl) {
    return '<div class="card stat"><span class="chip ' + col + '">' + icon(ic, 13) + '</span><b>' + val + '</b><span class="l">' + lbl + '</span></div>';
  }
  function accHead(title, sub, acts) {
    return '<div class="phead"><div class="ptitle"><div><h2>' + title + '</h2><small>' + sub + '</small></div></div><div class="acts">' + acts + '</div></div>';
  }
  function accEmpty(ic, t, d) {
    return '<div class="empty2"><span class="chip">' + icon(ic, 18) + '</span><b>' + t + '</b>' + d + '</div>';
  }
  function accFail(e, fb) {
    return '<div style="padding:18px;color:var(--red)">' + arErr(e, fb) + '</div>';
  }
  function accMoney(v) { return num2(v) + ' <span class="mut">ج.م</span>'; }
  function accOpen(r) {
    openRoute(r);
    try {
      var c = document.querySelector('header h1 [data-crumb]');
      if (c) { c.removeAttribute('data-crumb'); c.style.cursor = 'default'; }
    } catch (e) {}
  }

  /* ---------- ميزان المراجعة ---------- */
  function tbHtml() {
    setTimeout(tbLoad, 30);
    return accHead('ميزان المراجعة', 'أرصدة كل الحسابات من القيود المرحّلة — حركة الفترة والرصيد التراكمي',
        btn('تصدير', 'download', 'g', 'data-acc-csv="tb"') + btn('تحديث', 'rotate-ccw', 'g', 'data-acc-refresh="tb"')) +
      '<div class="stats" id="tb-stats">' +
        accStat('banknote', 'violet', '—', 'إجمالي المدين (الفترة)') +
        accStat('banknote', 'blue', '—', 'إجمالي الدائن (الفترة)') +
        accStat('circle-check', 'green', '—', 'الرصيد المدين') +
        accStat('circle-check', 'orange', '—', 'الرصيد الدائن') +
      '</div>' +
      '<div class="card"><div class="cardhead">' + icon('table', 14) + 'أرصدة الحسابات<span id="tb-badge" style="margin-inline-start:auto"></span></div>' +
      '<div id="tb-body"><div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div></div></div>';
  }
  async function tbLoad() {
    var box = document.getElementById('tb-body');
    if (!box) return;
    box.innerHTML = '<div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div>';
    var res;
    try { res = await sb.rpc('rpc_trial_balance', {}); }
    catch (e) { box.innerHTML = accFail(e, 'مقدرتش أحمّل ميزان المراجعة، جرّب تاني'); return; }
    if (res.error) { box.innerHTML = accFail(res.error, 'مقدرتش أحمّل ميزان المراجعة، جرّب تاني'); return; }
    var dd = res.data || {}, rows = dd.rows || [], t = dd.totals || {};
    ACC.tb = dd;
    var stats = document.getElementById('tb-stats');
    if (stats) stats.innerHTML =
      accStat('banknote', 'violet', accMoney(t.periodDebit), 'إجمالي المدين (الفترة)') +
      accStat('banknote', 'blue', accMoney(t.periodCredit), 'إجمالي الدائن (الفترة)') +
      accStat('circle-check', 'green', accMoney(t.finalDebit), 'الرصيد المدين') +
      accStat('circle-check', 'orange', accMoney(t.finalCredit), 'الرصيد الدائن');
    var badge = document.getElementById('tb-badge');
    if (badge) badge.innerHTML = dd.balanced ? tg('متوازن', 'green') : tg('غير متوازن', 'red');
    if (!rows.length) {
      box.innerHTML = accEmpty('table', 'مفيش أرصدة في الفترة دي', 'لما تتسجل قيود مرحّلة على أي حساب، أرصدته تظهر هنا.');
      return;
    }
    var body = rows.map(function (r) {
      return '<tr><td class="k"><bdi dir="ltr">' + txt(r.accountCode) + '</bdi></td>' +
        '<td>' + txt(r.accountName) + '</td>' +
        '<td>' + txt(r.accountType) + '</td>' +
        '<td>' + num2(r.periodDebit) + '</td>' +
        '<td>' + num2(r.periodCredit) + '</td>' +
        '<td>' + num2(r.finalDebit) + '</td>' +
        '<td>' + num2(r.finalCredit) + '</td></tr>';
    }).join('');
    box.innerHTML = '<div class="tw" style="margin:0"><table style="min-width:820px;width:100%">' +
      '<thead><tr><th>كود الحساب</th><th>اسم الحساب</th><th>النوع</th><th>مدين الفترة</th><th>دائن الفترة</th><th>مدين تراكمي</th><th>دائن تراكمي</th></tr></thead>' +
      '<tbody>' + body + '</tbody>' +
      '<tfoot><tr style="font-weight:700;background:#f9f9fb"><td class="k">الإجمالي</td><td>' + rows.length + ' حساب</td><td></td>' +
        '<td>' + num2(t.periodDebit) + '</td><td>' + num2(t.periodCredit) + '</td>' +
        '<td>' + num2(t.finalDebit) + '</td><td>' + num2(t.finalCredit) + '</td></tr></tfoot></table></div>';
  }

  /* ---------- قائمة الدخل ---------- */
  function isHtml() {
    var y = new Date().getFullYear();
    ACC.is = ACC.is || { from: y + '-01-01', to: ymd(new Date()) };
    setTimeout(isLoad, 30);
    return accHead('قائمة الدخل', 'الإيرادات والمصروفات وصافي الربح للفترة المحددة',
        btn('تصدير', 'download', 'g', 'data-acc-csv="is"') + btn('تحديث', 'rotate-ccw', 'g', 'data-acc-refresh="is"')) +
      '<div class="card sec"><div style="display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end">' +
        '<label class="field2" style="min-width:160px"><span>من تاريخ</span><input class="ctl" type="date" id="is-from" value="' + ACC.is.from + '"></label>' +
        '<label class="field2" style="min-width:160px"><span>إلى تاريخ</span><input class="ctl" type="date" id="is-to" value="' + ACC.is.to + '"></label>' +
        '<button class="b p" id="is-go">' + icon('search', 13) + 'تطبيق</button>' +
      '</div></div>' +
      '<div class="stats" id="is-stats">' +
        accStat('banknote', 'violet', '—', 'إجمالي المبيعات') +
        accStat('boxes', 'blue', '—', 'تكلفة البضاعة المباعة') +
        accStat('chart-line', 'green', '—', 'مجمل الربح') +
        accStat('receipt', 'orange', '—', 'إجمالي المصروفات') +
        accStat('circle-check', 'green', '—', 'صافي الربح') +
      '</div>' +
      '<div class="card" id="is-body"><div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div></div>';
  }
  async function isLoad() {
    var box = document.getElementById('is-body');
    if (!box) return;
    box.innerHTML = '<div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div>';
    var from = (document.getElementById('is-from') || {}).value || ACC.is.from;
    var to = (document.getElementById('is-to') || {}).value || ACC.is.to;
    ACC.is = { from: from, to: to };
    var res;
    try { res = await sb.rpc('rpc_income_statement', { p_start: from, p_end: to }); }
    catch (e) { box.innerHTML = accFail(e, 'مقدرتش أحمّل قائمة الدخل، جرّب تاني'); return; }
    if (res.error) { box.innerHTML = accFail(res.error, 'مقدرتش أحمّل قائمة الدخل، جرّب تاني'); return; }
    var st = res.data || {};
    ACC.isData = st;
    var stats = document.getElementById('is-stats');
    if (stats) stats.innerHTML =
      accStat('banknote', 'violet', accMoney(st.totalSales), 'إجمالي المبيعات') +
      accStat('boxes', 'blue', accMoney(st.cogs), 'تكلفة البضاعة المباعة') +
      accStat('chart-line', 'green', accMoney(st.grossProfit), 'مجمل الربح') +
      accStat('receipt', 'orange', accMoney(st.totalExpenses), 'إجمالي المصروفات') +
      accStat('circle-check', 'green', accMoney(st.netProfitAfterTax), 'صافي الربح');
    var line = function (label, val, strong, kind) {
      var v = num2(val);
      if (kind === 'neg' && Number(val || 0) !== 0) v = '<span style="color:var(--red)">(' + num2(Math.abs(Number(val))) + ')</span>';
      return '<div class="row" style="' + (strong ? 'font-weight:700;font-size:13px' : '') + '"><span>' + label + '</span><b>' + v + '</b></div>';
    };
    var zero = !Number(st.totalSales || 0) && !Number(st.totalExpenses || 0) && !Number(st.otherRevenue || 0) && !Number(st.cogs || 0);
    box.innerHTML = '<div class="cardhead">' + icon('chart-line', 14) + 'قائمة الدخل<span class="mut" style="margin-inline-start:auto;font-weight:400">' + d(from) + ' — ' + d(to) + '</span></div>' +
      '<div class="sec" style="padding-top:6px">' +
      (zero ? '<div class="note" style="margin:8px 0 4px">مفيش حركة إيرادات أو مصروفات في الفترة دي، فكل بنود القائمة أصفار.</div>' : '') +
      line('إجمالي المبيعات', st.totalSales, 0) +
      line('تكلفة البضاعة المباعة', st.cogs, 0, 'neg') +
      line('مجمل الربح', st.grossProfit, 1) +
      line('مصروفات تشغيلية', st.operatingExpenses, 0, 'neg') +
      line('إجمالي المصروفات', st.totalExpenses, 0, 'neg') +
      line('إيرادات أخرى', st.otherRevenue, 0) +
      line('إجمالي الإيرادات', st.totalRevenue, 0) +
      line('صافي الربح قبل الضريبة', st.netProfitBeforeTax, 1) +
      (st.taxEnabled ? line('الضريبة', st.tax, 0, 'neg') : '') +
      line('صافي الربح بعد الضريبة', st.netProfitAfterTax, 1) +
      '</div>';
    var go = document.getElementById('is-go');
    if (go) go.onclick = function () { isLoad(); };
  }

  /* ---------- الميزانية العمومية ---------- */
  function bsHtml() {
    setTimeout(bsLoad, 30);
    return accHead('الميزانية العمومية', 'الأصول والخصوم وحقوق الملكية من الأرصدة الحالية',
        btn('تصدير', 'download', 'g', 'data-acc-csv="bs"') + btn('تحديث', 'rotate-ccw', 'g', 'data-acc-refresh="bs"')) +
      '<div class="stats" id="bs-stats">' +
        accStat('landmark', 'violet', '—', 'إجمالي الأصول') +
        accStat('banknote', 'orange', '—', 'إجمالي الخصوم') +
        accStat('shield-check', 'blue', '—', 'حقوق الملكية') +
        accStat('circle-check', 'green', '—', 'الأرباح المحتجزة') +
      '</div>' +
      '<div id="bs-body"><div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div></div>';
  }
  function bsTable(title, ic, list, total, totalLbl) {
    var rows = (list || []).map(function (x) {
      return '<tr><td>' + txt(x.name) + '</td><td>' + num2(x.balance) + '</td></tr>';
    }).join('');
    return '<div class="card" style="min-width:0"><div class="cardhead">' + icon(ic, 14) + title +
      '<span class="mut" style="margin-inline-start:auto;font-weight:400">' + (list || []).length + '</span></div>' +
      ((list || []).length ? '<div class="tw" style="margin:0"><table style="width:100%"><thead><tr><th>البند</th><th>الرصيد</th></tr></thead><tbody>' + rows + '</tbody>' +
        '<tfoot><tr style="font-weight:700;background:#f9f9fb"><td>' + totalLbl + '</td><td>' + num2(total) + '</td></tr></tfoot></table></div>'
        : accEmpty(ic, 'مفيش بنود هنا', 'أرصدة هذا القسم هتظهر أول ما تتسجل.')) +
      '</div>';
  }
  async function bsLoad() {
    var box = document.getElementById('bs-body');
    if (!box) return;
    box.innerHTML = '<div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div>';
    var res;
    try { res = await sb.rpc('rpc_balance_sheet', {}); }
    catch (e) { box.innerHTML = accFail(e, 'مقدرتش أحمّل الميزانية العمومية، جرّب تاني'); return; }
    if (res.error) { box.innerHTML = accFail(res.error, 'مقدرتش أحمّل الميزانية العمومية، جرّب تاني'); return; }
    var bsd = res.data || {};
    ACC.bsData = bsd;
    var sum = function (l) { return (l || []).reduce(function (s, x) { return s + Number(x.balance || 0); }, 0); };
    var aT = sum(bsd.assets), lT = sum(bsd.liabilities), eT = sum(bsd.equity) + Number(bsd.retainedEarnings || 0);
    var stats = document.getElementById('bs-stats');
    if (stats) stats.innerHTML =
      accStat('landmark', 'violet', accMoney(aT), 'إجمالي الأصول') +
      accStat('banknote', 'orange', accMoney(lT), 'إجمالي الخصوم') +
      accStat('shield-check', 'blue', accMoney(sum(bsd.equity)), 'حقوق الملكية') +
      accStat('circle-check', 'green', accMoney(bsd.retainedEarnings), 'الأرباح المحتجزة');
    var diff = Math.round((aT - (lT + eT)) * 100) / 100;
    box.innerHTML = '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:14px;align-items:start">' +
      bsTable('الأصول', 'landmark', bsd.assets, aT, 'إجمالي الأصول') +
      '<div style="display:flex;flex-direction:column;gap:14px;min-width:0">' +
        bsTable('الخصوم', 'banknote', bsd.liabilities, lT, 'إجمالي الخصوم') +
        bsTable('حقوق الملكية', 'shield-check', bsd.equity, sum(bsd.equity), 'إجمالي حقوق الملكية') +
        '<div class="card sec" style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:14px 18px">' +
          '<span style="font-weight:700">الأرباح المحتجزة</span><b>' + num2(bsd.retainedEarnings) + '</b></div>' +
        '<div class="card sec" style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:14px 18px;border-color:#cbb8fb">' +
          '<span style="font-weight:700">إجمالي حقوق الملكية والأرباح المحتجزة</span><b>' + num2(eT) + '</b></div>' +
      '</div></div>' +
      '<div class="note" style="display:flex;justify-content:space-between;align-items:center;gap:10px">' +
        '<span>الأصول مقابل الخصوم + حقوق الملكية</span>' +
        '<span>' + (diff === 0 ? tg('متوازنة', 'green') : tg('فرق ' + num2(Math.abs(diff)), 'red')) + '</span></div>';
  }

  function wireAccounting() {
    if (wired.acc) return; wired.acc = true;
    PAGES['trial-balance'] = { t: 'ميزان المراجعة', sec: 'المحاسبة', html: tbHtml };
    PAGES['income-statement'] = { t: 'قائمة الدخل', sec: 'المحاسبة', html: isHtml };
    PAGES['balance-sheet'] = { t: 'الميزانية العمومية', sec: 'المحاسبة', html: bsHtml };
    PAGES['journal-entries'] = { t: 'قيود اليومية', sec: 'المحاسبة', html: jeHtml };
    PAGES['chart-of-accounts'] = { t: 'شجرة الحسابات', sec: 'المحاسبة', html: coaHtml };
    PAGES['cost-centers'] = { t: 'مراكز التكلفة', sec: 'المحاسبة', html: ccHtml };
    PAGES['claim-letters'] = { t: 'خطابات المطالبة', sec: 'المحاسبة', html: clHtml };
    PAGES['accounting-settings'] = { t: 'إعدادات المحاسبة', sec: 'المحاسبة', html: setHtml };
    var selRaw = window.select;
    if (typeof selRaw === 'function') {
      window.select = function (b) {
        selRaw(b);
        try {
          var sub = b.closest && b.closest('.sub');
          var nm = ((b.querySelector('span') || b).textContent || '').trim();
          if (sub && ACC_ROUTES[nm]) accOpen(ACC_ROUTES[nm]);
        } catch (e) { console.warn('acc nav', e); }
      };
    }
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var rf = t.closest('[data-acc-refresh]');
      if (rf) {
        e.preventDefault(); e.stopPropagation();
        var k = rf.getAttribute('data-acc-refresh');
        if (k === 'tb') tbLoad(); else if (k === 'is') isLoad(); else if (k === 'bs') bsLoad();
        else if (k === 'je') jeLoad(); else if (k === 'coa') coaLoad(); else if (k === 'cc') ccLoad();
        else if (k === 'cl') clLoad(); else if (k === 'set') setLoad();
      }
    }, true);
  }
  wireAccounting();
  try { wireNavSnap(); } catch (e) {}

  /* ================= شاشات المحاسبة: قيود اليومية / شجرة الحسابات / مراكز التكلفة / خطابات المطالبة / إعدادات المحاسبة ================= */
  var ACC2 = { je: null, coa: null, cc: null, cl: null, set: null };

  function accCsv(name, header, rows) {
    download(name, csvText(header, rows));
    toast('تم تنزيل ' + name);
  }

  /* ---------- قيود اليومية ---------- */
  function jeHtml() {
    setTimeout(jeLoad, 30);
    return accHead('قيود اليومية', 'كل القيود المرحّلة من الدفاتر — رأس القيد وبنوده',
        btn('تصدير', 'download', 'g', 'data-acc-csv="je"') + btn('تحديث', 'rotate-ccw', 'g', 'data-acc-refresh="je"')) +
      '<div class="stats" id="je-stats">' +
        accStat('file-text', 'violet', '—', 'عدد القيود') +
        accStat('banknote', 'blue', '—', 'إجمالي المدين') +
        accStat('banknote', 'green', '—', 'إجمالي الدائن') +
        accStat('circle-check', 'orange', '—', 'الحالة') +
      '</div>' +
      '<div class="card"><div class="cardhead">' + icon('file-text', 14) + 'القيود<span class="mut" id="je-count" style="margin-inline-start:auto;font-weight:400"></span></div>' +
      '<div id="je-body"><div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div></div></div>' +
      '<div class="card" id="je-lines-card" style="display:none"><div class="cardhead">' + icon('table', 14) + '<span id="je-lines-title">بنود القيد</span></div>' +
      '<div id="je-lines"><div style="padding:18px;color:var(--mut)">اختار قيد من الجدول فوق.</div></div></div>';
  }
  async function jeLoad() {
    var box = document.getElementById('je-body');
    if (!box) return;
    box.innerHTML = '<div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div>';
    var hRes, lRes, aRes;
    try {
      hRes = await sb.from('journal_headers').select('id,entry_number,entry_date,description,reference,source,deleted_at').is('deleted_at', null).order('entry_date', { ascending: false }).limit(500);
      lRes = await sb.from('journal_lines').select('id,header_id,line_no,account_id,debit,credit,description,deleted_at').is('deleted_at', null).limit(5000);
      aRes = await sb.from('accounts').select('id,code,name,type').limit(1000);
    } catch (e) { box.innerHTML = accFail(e, 'مقدرتش أحمّل القيود، جرّب تاني'); return; }
    if (hRes.error) { box.innerHTML = accFail(hRes.error, 'مقدرتش أحمّل القيود، جرّب تاني'); return; }
    var heads = hRes.data || [], lines = lRes.data || [], accs = aRes.data || [];
    var accById = {}; accs.forEach(function (a) { accById[a.id] = a; });
    var byHead = {}; lines.forEach(function (l) { (byHead[l.header_id] = byHead[l.header_id] || []).push(l); });
    ACC2.je = { heads: heads, lines: lines, accById: accById, byHead: byHead };
    var tD = 0, tC = 0;
    heads.forEach(function (h) {
      (byHead[h.id] || []).forEach(function (l) { tD += Number(l.debit || 0); tC += Number(l.credit || 0); });
    });
    var stats = document.getElementById('je-stats');
    if (stats) stats.innerHTML =
      accStat('file-text', 'violet', String(heads.length), 'عدد القيود') +
      accStat('banknote', 'blue', accMoney(tD), 'إجمالي المدين') +
      accStat('banknote', 'green', accMoney(tC), 'إجمالي الدائن') +
      accStat('circle-check', 'orange', (Math.round(tD * 100) === Math.round(tC * 100) ? tg('متوازن', 'green') : tg('فرق', 'red')), 'الحالة');
    var cnt = document.getElementById('je-count');
    if (cnt) cnt.textContent = heads.length + ' قيد';
    if (!heads.length) {
      box.innerHTML = accEmpty('file-text', 'مفيش قيود يومية لسه', 'أول قيد يتسجل هنا، وبنوده تظهر تحته.');
      return;
    }
    var body = heads.map(function (h) {
      var ls = byHead[h.id] || [];
      var dsum = ls.reduce(function (s, l) { return s + Number(l.debit || 0); }, 0);
      var csum = ls.reduce(function (s, l) { return s + Number(l.credit || 0); }, 0);
      return '<tr data-je="' + h.id + '" style="cursor:pointer"><td class="k"><bdi dir="ltr">' + txt(h.entry_number) + '</bdi></td>' +
        '<td>' + d(h.entry_date) + '</td><td>' + txt(h.description) + '</td>' +
        '<td class="mut" style="white-space:normal;overflow:visible;text-overflow:clip;word-break:break-all;font-size:10px;height:auto;padding-top:6px;padding-bottom:6px"><bdi dir="ltr">' + txt(h.reference) + '</bdi></td>' +
        '<td>' + tg(txt(h.source), 'violet') + '</td>' +
        '<td>' + num2(dsum) + '</td><td>' + num2(csum) + '</td></tr>';
    }).join('');
    box.innerHTML = '<div class="tw" style="margin:0"><table style="min-width:820px;width:100%"><thead><tr><th>رقم القيد</th><th>التاريخ</th><th>البيان</th><th>المرجع</th><th>المصدر</th><th>مدين</th><th>دائن</th></tr></thead><tbody>' + body + '</tbody></table></div>';
    jePick(heads[0].id);
  }
  function jePick(id) {
    var d0 = ACC2.je;
    if (!d0) return;
    var h = (d0.heads || []).filter(function (x) { return x.id === id; })[0];
    var ls = (d0.byHead[id] || []).slice().sort(function (a, b) { return Number(a.line_no || 0) - Number(b.line_no || 0); });
    var card = document.getElementById('je-lines-card');
    var box = document.getElementById('je-lines');
    var title = document.getElementById('je-lines-title');
    if (!card || !box) return;
    card.style.display = '';
    if (title) title.textContent = 'بنود القيد ' + (h ? txt(h.entry_number) : '');
    if (!ls.length) {
      box.innerHTML = accEmpty('table', 'مفيش بنود على القيد ده', 'أي قيد لازم يكون فيه سطرين على الأقل، مدين ودائن.');
      return;
    }
    var tD = 0, tC = 0;
    var rows = ls.map(function (l) {
      tD += Number(l.debit || 0); tC += Number(l.credit || 0);
      var a = d0.accById[l.account_id] || {};
      return '<tr><td>' + txt(l.line_no) + '</td><td class="k"><bdi dir="ltr">' + txt(a.code) + '</bdi></td><td>' + txt(a.name) + '</td>' +
        '<td>' + txt(l.description) + '</td><td>' + num2(l.debit) + '</td><td>' + num2(l.credit) + '</td></tr>';
    }).join('');
    box.innerHTML = '<div class="tw" style="margin:0"><table style="min-width:700px;width:100%"><thead><tr><th>#</th><th>الحساب</th><th>الاسم</th><th>البيان</th><th>مدين</th><th>دائن</th></tr></thead><tbody>' + rows + '</tbody>' +
      '<tfoot><tr style="font-weight:700;background:#f9f9fb"><td colspan="4">الإجمالي</td><td>' + num2(tD) + '</td><td>' + num2(tC) + '</td></tr></tfoot></table></div>';
  }

  /* ---------- شجرة الحسابات ---------- */
  function coaHtml() {
    setTimeout(coaLoad, 30);
    return accHead('شجرة الحسابات', 'كل الحسابات بتسلسلها — المجموعات وفروعها',
        btn('تصدير', 'download', 'g', 'data-acc-csv="coa"') + btn('تحديث', 'rotate-ccw', 'g', 'data-acc-refresh="coa"')) +
      '<div class="stats" id="coa-stats">' +
        accStat('table', 'violet', '—', 'إجمالي الحسابات') +
        accStat('boxes', 'blue', '—', 'مجموعات') +
        accStat('file-text', 'green', '—', 'حسابات ترحيل') +
        accStat('circle-check', 'orange', '—', 'غير مفعّلة') +
      '</div>' +
      '<div class="card"><div class="cardhead">' + icon('table', 14) + 'الحسابات<span class="mut" id="coa-count" style="margin-inline-start:auto;font-weight:400"></span></div>' +
      '<div id="coa-body"><div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div></div></div>';
  }
  async function coaLoad() {
    var box = document.getElementById('coa-body');
    if (!box) return;
    box.innerHTML = '<div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div>';
    var res;
    try { res = await sb.from('accounts').select('id,code,name,type,parent_id,is_group,active').order('code').limit(2000); }
    catch (e) { box.innerHTML = accFail(e, 'مقدرتش أحمّل شجرة الحسابات، جرّب تاني'); return; }
    if (res.error) { box.innerHTML = accFail(res.error, 'مقدرتش أحمّل شجرة الحسابات، جرّب تاني'); return; }
    var list = res.data || [];
    ACC2.coa = list;
    var groups = list.filter(function (a) { return a.is_group; }).length;
    var inactive = list.filter(function (a) { return !a.active; }).length;
    var stats = document.getElementById('coa-stats');
    if (stats) stats.innerHTML =
      accStat('table', 'violet', String(list.length), 'إجمالي الحسابات') +
      accStat('boxes', 'blue', String(groups), 'مجموعات') +
      accStat('file-text', 'green', String(list.length - groups), 'حسابات ترحيل') +
      accStat('circle-check', 'orange', String(inactive), 'غير مفعّلة');
    var cnt = document.getElementById('coa-count');
    if (cnt) cnt.textContent = list.length + ' حساب';
    if (!list.length) {
      box.innerHTML = accEmpty('table', 'مفيش حسابات لسه', 'شجرة الحسابات بتتبني من إعدادات المحاسبة أو من الاستيراد.');
      return;
    }
    var byParent = {}, roots = [];
    list.forEach(function (a) { if (a.parent_id) (byParent[a.parent_id] = byParent[a.parent_id] || []).push(a); else roots.push(a); });
    var rows = [];
    var walk = function (node, depth) {
      rows.push({ a: node, depth: depth });
      (byParent[node.id] || []).forEach(function (c) { walk(c, depth + 1); });
    };
    roots.forEach(function (r) { walk(r, 0); });
    var body = rows.map(function (r) {
      var a = r.a;
      var pad = 10 + r.depth * 18;
      return '<tr><td class="k" style="padding-inline-start:' + pad + 'px"><bdi dir="ltr">' + txt(a.code) + '</bdi></td>' +
        '<td style="font-weight:' + (a.is_group ? '700' : '400') + '">' + txt(a.name) + '</td>' +
        '<td>' + txt(a.type) + '</td>' +
        '<td>' + (a.is_group ? tg('مجموعة', 'violet') : tg('ترحيل', '')) + '</td>' +
        '<td>' + (a.active ? tg('مفعّل', 'green') : tg('موقوف', 'red')) + '</td></tr>';
    }).join('');
    box.innerHTML = '<div class="tw" style="margin:0"><table style="min-width:720px;width:100%"><thead><tr><th>الكود</th><th>اسم الحساب</th><th>النوع</th><th>التصنيف</th><th>الحالة</th></tr></thead><tbody>' + body + '</tbody></table></div>';
  }

  /* ---------- مراكز التكلفة ---------- */
  function ccHtml() {
    setTimeout(ccLoad, 30);
    return accHead('مراكز التكلفة', 'تقسيم المصروفات والإيرادات على مراكز التكلفة',
        btn('تصدير', 'download', 'g', 'data-acc-csv="cc"') + btn('تحديث', 'rotate-ccw', 'g', 'data-acc-refresh="cc"')) +
      '<div class="stats" id="cc-stats">' +
        accStat('target', 'violet', '—', 'عدد المراكز') +
        accStat('circle-check', 'green', '—', 'المفعّلة') +
      '</div>' +
      '<div class="card"><div class="cardhead">' + icon('target', 14) + 'المراكز<span class="mut" id="cc-count" style="margin-inline-start:auto;font-weight:400"></span></div>' +
      '<div id="cc-body"><div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div></div></div>';
  }
  async function ccLoad() {
    var box = document.getElementById('cc-body');
    if (!box) return;
    box.innerHTML = '<div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div>';
    var res;
    try { res = await sb.from('cost_centers').select('*').limit(500); }
    catch (e) { box.innerHTML = accFail(e, 'مقدرتش أحمّل مراكز التكلفة، جرّب تاني'); return; }
    if (res.error) { box.innerHTML = accFail(res.error, 'مقدرتش أحمّل مراكز التكلفة، جرّب تاني'); return; }
    var list = res.data || [];
    ACC2.cc = list;
    var stats = document.getElementById('cc-stats');
    if (stats) stats.innerHTML =
      accStat('target', 'violet', String(list.length), 'عدد المراكز') +
      accStat('circle-check', 'green', String(list.filter(function (x) { return x.active !== false; }).length), 'المفعّلة');
    var cnt = document.getElementById('cc-count');
    if (cnt) cnt.textContent = list.length + ' مركز';
    if (!list.length) {
      box.innerHTML = accEmpty('target', 'مفيش مراكز تكلفة لسه', 'الجدول موجود في الداتابيز وفاضي — أول مركز يتضاف يظهر هنا.');
      return;
    }
    var body = list.map(function (x) {
      return '<tr><td class="k"><bdi dir="ltr">' + txt(x.code || x.id) + '</bdi></td><td>' + txt(x.name) + '</td><td>' + (x.active === false ? tg('موقوف', 'red') : tg('مفعّل', 'green')) + '</td></tr>';
    }).join('');
    box.innerHTML = '<div class="tw" style="margin:0"><table style="min-width:520px;width:100%"><thead><tr><th>الكود</th><th>المركز</th><th>الحالة</th></tr></thead><tbody>' + body + '</tbody></table></div>';
  }

  /* ---------- خطابات المطالبة ---------- */
  function clHtml() {
    setTimeout(clLoad, 30);
    return accHead('خطابات المطالبة', 'خطابات المطالبة المالية المرسلة للعملاء والموردين',
        btn('تحديث', 'rotate-ccw', 'g', 'data-acc-refresh="cl"')) +
      '<div class="card"><div class="cardhead">' + icon('file-text', 14) + 'الخطابات</div>' +
      '<div id="cl-body"><div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div></div></div>';
  }
  async function clLoad() {
    var box = document.getElementById('cl-body');
    if (!box) return;
    box.innerHTML = '<div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div>';
    var res;
    try { res = await sb.from('claim_letters').select('*').limit(200); }
    catch (e) { box.innerHTML = accEmpty('file-text', 'جدول خطابات المطالبة لسه مش موجود في الداتابيز', 'الشاشة جاهزة ومستنية الجدول — مش هعرض داتا وهمية مكانه.'); return; }
    if (res.error) {
      box.innerHTML = accEmpty('file-text', 'جدول خطابات المطالبة لسه مش موجود في الداتابيز', 'الشاشة جاهزة ومستنية الجدول — مش هعرض داتا وهمية مكانه.');
      return;
    }
    var list = res.data || [];
    if (!list.length) {
      box.innerHTML = accEmpty('file-text', 'مفيش خطابات مطالبة لسه', 'أول خطاب يتسجل يظهر هنا.');
      return;
    }
    var cols = Object.keys(list[0]).filter(function (k) { return k !== 'id'; }).slice(0, 6);
    var body = list.map(function (x) {
      return '<tr>' + cols.map(function (k, i) { return '<td class="' + (i === 0 ? 'k' : '') + '">' + txt(x[k]) + '</td>'; }).join('') + '</tr>';
    }).join('');
    box.innerHTML = '<div class="tw" style="margin:0"><table style="min-width:600px;width:100%"><thead><tr>' + cols.map(function (k) { return '<th>' + txt(k) + '</th>'; }).join('') + '</tr></thead><tbody>' + body + '</tbody></table></div>';
  }

  /* ---------- إعدادات المحاسبة ---------- */
  var ACC_SET_KEYS = [
    ['currency', 'العملة'], ['inventoryValuationMethod', 'طريقة تقييم المخزون'],
    ['taxEnabled', 'الضريبة مفعّلة'], ['taxRate', 'نسبة الضريبة %'],
    ['vatEnabled', 'ضريبة القيمة المضافة'], ['vatMode', 'طريقة حساب الضريبة'], ['vatDefaultRate', 'نسبة القيمة المضافة %'],
    ['vatPayableAccountId', 'حساب ضريبة القيمة المضافة المستحقة'],
    ['defaultTreasuryAccountId', 'الخزينة الافتراضية'], ['terms_days', 'مهلة السداد (يوم)'],
    ['operatingMode', 'وضع التشغيل'], ['brandName', 'اسم العلامة']
  ];
  function setHtml() {
    setTimeout(setLoad, 30);
    return accHead('إعدادات المحاسبة', 'الإعدادات المحاسبية المحفوظة في الداتابيز — للعرض فقط',
        btn('تحديث', 'rotate-ccw', 'g', 'data-acc-refresh="set"')) +
      '<div class="note">الإعدادات دي بتتحكم في الضريبة والتقييم والخزينة الافتراضية. الشاشة بتعرض المحفوظ فعلاً في الداتابيز؛ التعديل محتاج موافقة سيف قبل ما أوصّل الحفظ.</div>' +
      '<div class="card"><div class="cardhead">' + icon('settings', 14) + 'القيم الحالية</div>' +
      '<div id="set-body"><div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div></div></div>';
  }
  async function setLoad() {
    var box = document.getElementById('set-body');
    if (!box) return;
    box.innerHTML = '<div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div>';
    var res;
    try { res = await sb.from('settings').select('key,value'); }
    catch (e) { box.innerHTML = accFail(e, 'مقدرتش أحمّل الإعدادات، جرّب تاني'); return; }
    if (res.error) { box.innerHTML = accFail(res.error, 'مقدرتش أحمّل الإعدادات، جرّب تاني'); return; }
    var map = {}; (res.data || []).forEach(function (x) { map[x.key] = x.value; });
    ACC2.set = map;
    var accNames = {};
    if (ACC2.coa) ACC2.coa.forEach(function (a) { accNames[a.id] = a.code + ' — ' + a.name; });
    var rows = ACC_SET_KEYS.map(function (k) {
      var v = map[k[0]];
      var show = (v === undefined || v === null || v === '') ? '<span class="mut">— مش متسجل —</span>' : txt(v);
      if (/AccountId$/.test(k[0]) && v) show = txt(accNames[v] || v);
      if (/^(true|false)$/.test(String(v))) show = (String(v) === 'true' ? tg('مفعّل', 'green') : tg('موقوف', ''));
      return '<tr><td class="k"><bdi dir="ltr">' + txt(k[0]) + '</bdi><small>' + txt(k[1]) + '</small></td><td>' + show + '</td></tr>';
    }).join('');
    box.innerHTML = '<div class="tw" style="margin:0"><table style="min-width:560px;width:100%"><thead><tr><th>الإعداد</th><th>القيمة</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  /* ---------- تصدير CSV ---------- */
  function accExport(kind) {
    if (kind === 'tb') {
      var tb = ACC.tb;
      if (!tb || !(tb.rows || []).length) { toast('مفيش بيانات تتصدّر'); return; }
      accCsv('trial-balance.csv', ['كود الحساب', 'اسم الحساب', 'النوع', 'مدين الفترة', 'دائن الفترة', 'مدين تراكمي', 'دائن تراكمي'],
        tb.rows.map(function (r) { return [r.accountCode, r.accountName, r.accountType, r.periodDebit, r.periodCredit, r.finalDebit, r.finalCredit]; })
          .concat([['الإجمالي', '', '', tb.totals.periodDebit, tb.totals.periodCredit, tb.totals.finalDebit, tb.totals.finalCredit]]));
      return;
    }
    if (kind === 'je') {
      var d0 = ACC2.je;
      if (!d0 || !(d0.heads || []).length) { toast('مفيش بيانات تتصدّر'); return; }
      var rows = [];
      d0.heads.forEach(function (h) {
        (d0.byHead[h.id] || []).forEach(function (l) {
          var a = d0.accById[l.account_id] || {};
          rows.push([h.entry_number, h.entry_date, h.description, h.reference, a.code, a.name, l.description, l.debit, l.credit]);
        });
      });
      accCsv('journal-entries.csv', ['رقم القيد', 'التاريخ', 'البيان', 'المرجع', 'كود الحساب', 'اسم الحساب', 'بيان السطر', 'مدين', 'دائن'], rows);
      return;
    }
    if (kind === 'coa') {
      if (!ACC2.coa || !ACC2.coa.length) { toast('مفيش بيانات تتصدّر'); return; }
      accCsv('chart-of-accounts.csv', ['الكود', 'اسم الحساب', 'النوع', 'مجموعة', 'مفعّل'],
        ACC2.coa.map(function (a) { return [a.code, a.name, a.type, a.is_group ? 'نعم' : 'لا', a.active ? 'نعم' : 'لا']; }));
      return;
    }
    if (kind === 'cc') {
      if (!ACC2.cc || !ACC2.cc.length) { toast('مفيش بيانات تتصدّر'); return; }
      accCsv('cost-centers.csv', ['الكود', 'المركز', 'مفعّل'], ACC2.cc.map(function (x) { return [x.code || x.id, x.name, x.active === false ? 'لا' : 'نعم']; }));
      return;
    }
    if (kind === 'is') {
      var st = ACC.isData;
      if (!st) { toast('مفيش بيانات تتصدّر'); return; }
      accCsv('income-statement.csv', ['البند', 'المبلغ'], [
        ['إجمالي المبيعات', st.totalSales], ['تكلفة البضاعة المباعة', st.cogs], ['مجمل الربح', st.grossProfit],
        ['مصروفات تشغيلية', st.operatingExpenses], ['إجمالي المصروفات', st.totalExpenses], ['إيرادات أخرى', st.otherRevenue],
        ['إجمالي الإيرادات', st.totalRevenue], ['صافي الربح قبل الضريبة', st.netProfitBeforeTax], ['الضريبة', st.tax],
        ['صافي الربح بعد الضريبة', st.netProfitAfterTax]
      ]);
      return;
    }
    if (kind === 'bs') {
      var b = ACC.bsData;
      if (!b) { toast('مفيش بيانات تتصدّر'); return; }
      var rr = [];
      (b.assets || []).forEach(function (x) { rr.push(['الأصول', x.name, x.balance]); });
      (b.liabilities || []).forEach(function (x) { rr.push(['الخصوم', x.name, x.balance]); });
      (b.equity || []).forEach(function (x) { rr.push(['حقوق الملكية', x.name, x.balance]); });
      rr.push(['حقوق الملكية', 'الأرباح المحتجزة', b.retainedEarnings]);
      accCsv('balance-sheet.csv', ['القسم', 'البند', 'الرصيد'], rr);
      return;
    }
    toast('مفيش بيانات تتصدّر');
  }

  /* ---------- القائمة الجانبية: منع قطع أي صف نصفي ---------- */
  function navSnap() {
    var nav = document.getElementById('nav');
    if (!nav) return;
    var items = [].slice.call(nav.querySelectorAll('.item'));
    if (!items.length) return;
    var nr = nav.getBoundingClientRect();
    var cutTop = null;
    for (var i = 0; i < items.length; i++) {
      var r = items[i].getBoundingClientRect();
      if (r.top < nr.top - 1 && r.bottom > nr.top + 1) { cutTop = r.top; break; }
    }
    if (cutTop === null) return;
    var delta = nr.top - cutTop;
    if (Math.abs(delta) < 1) return;
    nav.scrollTop = nav.scrollTop + delta;
  }
  function wireNavSnap() {
    if (wired.navsnap) return; wired.navsnap = true;
    var nav = document.getElementById('nav');
    if (!nav) return;
    var t = null;
    nav.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(navSnap, 140); }, { passive: true });
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var tr = t.closest('#je-body tbody tr[data-je]');
    if (tr) { e.preventDefault(); e.stopPropagation(); jePick(tr.getAttribute('data-je')); return; }
    var cv = t.closest('[data-acc-csv]');
    if (cv) { e.preventDefault(); e.stopPropagation(); accExport(cv.getAttribute('data-acc-csv')); }
  }, true);

  window.__live = live;
  window.__gate = gate;
})();

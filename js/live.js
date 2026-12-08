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
      .then(function (r) { if (r.error) throw r.error; return r.data || []; });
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
      window.__profile = p.data || null; window.__userErr = (p.error && p.error.message) || null;
    } catch (e) { console.warn('user', e); }
  }

  async function loadAll() {
    live.months = months12();
    var res = await Promise.all([
      q('customers', { order: 'name', asc: true }),
      q('suppliers', { order: 'name', asc: true }),
      q('invoices', { order: 'invoice_date' }),
      q('purchase_orders', { order: 'order_date' }),
      q('purchase_invoices', { order: 'invoice_date' }),
      q('purchase_receipts', { order: 'id' }),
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
  }

  function ledgerBy(type) {
    var ids = {}; (live.accounts || []).forEach(function (a) { if (a.type === type) ids[a.id] = true; });
    var dr = 0, cr = 0;
    (live.jl || []).forEach(function (l) { if (ids[l.account_id]) { dr += Number(l.debit || 0); cr += Number(l.credit || 0); } });
    return { dr: dr, cr: cr };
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
  function ledgerIn(type, codePrefix) {
    var ids = {};
    (live.accounts || []).forEach(function (a) {
      if (a.type !== type) return;
      if (codePrefix && String(a.code || '').indexOf(codePrefix) !== 0) return;
      ids[a.id] = true;
    });
    var dr = 0, cr = 0;
    (live.jl || []).forEach(function (l) {
      if (!ids[l.account_id]) return;
      if (!inRange(live.headerDate[l.header_id])) return;
      dr += Number(l.debit || 0); cr += Number(l.credit || 0);
    });
    return { dr: dr, cr: cr };
  }

  function buildData() {
    var D = window.LIVE;
    var rev = ledgerIn('إيرادات'), cogsL = ledgerIn('مصروفات', '5.001'), expAll = ledgerIn('مصروفات');
    var revenue = rev.cr - rev.dr;
    var cogs = cogsL.dr - cogsL.cr;
    var expenses = (expAll.dr - expAll.cr) - cogs;
    if (expenses < 0) expenses = 0;
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var openInv = live.invoices.filter(function (i) { return (i.doc_status || '') !== 'voided'; });
    var receivables = openInv.reduce(function (s, i) { return s + Math.max(0, Number(i.remaining || 0)); }, 0);
    var payables = live.pos.filter(function (p) { return (p.doc_status || '') !== 'voided'; })
      .reduce(function (s, p) { return s + Math.max(0, Number(p.remaining || 0)); }, 0);
    var overdueSales = openInv.filter(function (i) { return Number(i.remaining || 0) > 0 && i.due_date && new Date(i.due_date) < today; })
      .map(function (i) { return [i.customer_name || '—', Math.round(Number(i.remaining || 0)), Math.round((today - new Date(i.due_date)) / 86400000)]; })
      .sort(function (a, b) { return b[1] - a[1]; }).slice(0, 5);
    var overdueBuy = live.pos.filter(function (p) { return (p.doc_status || '') !== 'voided' && Number(p.remaining || 0) > 0 && p.due_date && new Date(p.due_date) < today; })
      .map(function (p) { return [live.suppliersById[p.supplier_id] || '—', Math.round(Number(p.remaining || 0)), Math.round((today - new Date(p.due_date)) / 86400000)]; })
      .slice(0, 5);
    var draftSales = openInv.filter(function (i) { return i.doc_status === 'draft'; }).length;
    var draftBuy = live.pos.filter(function (p) { return p.doc_status === 'draft'; }).length;

    Object.assign(D, {
      sales: series(openInv.filter(function (i) { return inRange(i.invoice_date); }), 'invoice_date', 'total'),
      purchases: series(live.pinv.filter(function (p) { return inRange(p.invoice_date); }), 'invoice_date', 'total_base'),
      fin: { sales: Math.round(revenue), cogs: Math.round(cogs), opex: Math.round(expenses) },
      counts: {
        customers: live.customers.length, suppliers: live.suppliers.length,
        items: live.products.length, draftSales: draftSales, draftBuy: draftBuy,
        materials: 0
      },
      receivables: Math.round(receivables), payables: Math.round(payables),
      openOrders: openInv.filter(function (i) { return Number(i.remaining || 0) > 0; }).length,
      overdueSales: overdueSales, overdueBuy: overdueBuy,
      customers: live.customers.slice(0, 5).map(function (c) { return [c.name, Math.round(Number(c.total_purchases || 0))]; }),
      suppliers: live.suppliers.slice(0, 5).map(function (s) { return [s.name, 0]; }),
      cash: [], expenses: [], salesGroups: [], buyGroups: [],
      salesStatus: [], buyStatus: [],
      aging: { labels: ['غير متأخر', '1–30 يوماً', '31–60 يوماً', '61–90 يوماً', 'أكثر من 90 يوماً'], ar: [0, 0, 0, 0, 0], ap: [0, 0, 0, 0, 0] },
      stock: { value: 0, items: live.products.length, low: 0, out: 0, inQty: D.stock.inQty.map(function () { return 0; }), outQty: D.stock.outQty.map(function () { return 0; }), warehouses: [], top: [], groups: [] }
    });
    if (window.__recalc) window.__recalc();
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
          return [txt(s.name), '—', '—', '—', txt(s.contact), '—', tg('مفعّل', 'green')];
        });
      };
      L.suppliers.stats = [['users', 'violet', live.suppliers.length, 'إجمالي الموردين'],
        ['circle-check', 'green', live.suppliers.length, 'الموردون النشطون'],
        ['building-2', 'blue', 0, 'موردو الشركات'],
        ['user-check', 'orange', 0, 'الموردون الأفراد']];
    }

    if (L.invoices) {
      L.invoices.rows = function () {
        return live.invoices.map(function (i) {
          return ['<bdi dir="ltr">' + txt(i.invoice_number) + '</bdi>', nameCell(i.customer_name, i.customer_phone),
            invStatus(i), '—', d(i.invoice_date), d(i.due_date), m(i.total), m(i.remaining)];
        });
      };
      var open = live.invoices.filter(function (i) { return (i.doc_status || '') !== 'voided'; });
      var sum = function (a) { return a.reduce(function (s, x) { return s + Number(x || 0); }, 0); };
      var today = new Date(); today.setHours(0, 0, 0, 0);
      L.invoices.stats = [['banknote', 'violet', m(sum(open.map(function (i) { return i.total; }))), 'إجمالي الإيرادات'],
        ['file-text', 'orange', m(sum(open.filter(function (i) { return i.doc_status === 'draft'; }).map(function (i) { return i.total; }))), 'مسودة'],
        ['circle-alert', 'red', m(sum(open.filter(function (i) { return Number(i.remaining || 0) > 0 && i.due_date && new Date(i.due_date) < today; }).map(function (i) { return i.remaining; }))), 'متأخرة'],
        ['circle-check', 'green', m(sum(open.map(function (i) { return i.paid; }))), 'المحصل'],
        ['rotate-ccw', 'red', m(0), 'المرتجع']];
    }

    if (L['purchase-orders']) {
      L['purchase-orders'].rows = function () {
        return live.pos.map(function (p) {
          return ['<bdi dir="ltr">' + txt(p.order_number) + '</bdi>', nameCell(live.suppliersById[p.supplier_id] || '—'),
            poStatus(p), d(p.order_date), d(p.due_date), m(p.total), m(p.remaining)];
        });
      };
      var openPo = live.pos.filter(function (p) { return (p.doc_status || '') !== 'voided'; });
      L['purchase-orders'].stats = [['banknote', 'violet', m(openPo.reduce(function (s, p) { return s + Number(p.total || 0); }, 0)), 'إجمالي المشتريات'],
        ['package', 'orange', m(openPo.reduce(function (s, p) { return s + Number(p.remaining || 0); }, 0)), 'المتبقي'],
        ['file-text', 'blue', openPo.filter(function (p) { return p.doc_status === 'draft'; }).length, 'مسودة'],
        ['circle-check', 'green', openPo.filter(function (p) { return p.doc_status === 'posted'; }).length, 'معتمد']];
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
      'rep-expenses', 'customer-groups', 'payment-term-rules', 'loyalty-programs', 'debit-notes', 'cash-expense',
      'stock', 'transfers', 'adjustments', 'supplier-groups', 'buy-config'].forEach(function (k) {
        if (!L[k]) return;
        L[k].rows = function () { return []; };
        if (L[k].stats) L[k].stats = L[k].stats.map(function (x) {
          var money0 = (typeof x[2] === 'string' && x[2].indexOf('ج.م') >= 0);
          return [x[0], x[1], money0 ? m(0) : 0, x[3]];
        });
      });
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
        toast('حفظ هذه الشاشة لسه مش موصول');
      } catch (e) { toast('تعذر الحفظ: ' + (e.message || e)); }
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
    var el = document.createElement('div');
    el.id = 'live-gate';
    el.setAttribute('dir', 'rtl');
    el.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(15,17,26,.45);backdrop-filter:blur(2px)';
    el.innerHTML = '<div class="card" style="width:min(380px,92vw);padding:22px;display:flex;flex-direction:column;gap:12px">' +
      '<h3 style="margin:0">تسجيل الدخول</h3>' +
      '<p class="mut" style="margin:0;font-size:12px">' + (msg || 'البيانات بتقرأ من حسابك. سجّل الدخول لعرضها.') + '</p>' +
      '<label class="field"><span>اسم المستخدم</span><input id="lg-u" autocomplete="username"></label>' +
      '<label class="field"><span>كلمة المرور</span><input id="lg-p" type="password" autocomplete="current-password"></label>' +
      '<div id="lg-err" style="color:var(--red);font-size:12px;min-height:14px"></div>' +
      '<button class="b p" id="lg-go">دخول</button></div>';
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
      el.remove(); boot();
    };
    $('#lg-p').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#lg-go').click(); });
  }

  async function boot() {
    var s = await sb.auth.getSession();
    if (!s.data || !s.data.session) { gate(); return; }
    try {
      await loadUser();
      await loadAll();
      buildData();
      applyLists();
      wireActions();
      wirePeriod();
      rerender();
      window.__liveOk = true;
    } catch (e) {
      console.error('live load failed', e);
      var t = document.createElement('div');
      t.style.cssText = 'position:fixed;inset-inline:0;bottom:0;z-index:9998;background:#fee;color:#900;padding:8px 14px;font-size:12px';
      t.textContent = 'تعذر تحميل البيانات: ' + (e.message || e);
      document.body.appendChild(t);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.__live = live;
  window.__gate = gate;
})();

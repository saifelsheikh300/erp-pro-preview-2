/* ============================================================
   lists219.js — شاشات القوايم على دوال الداتابيز (بدل DATA الثابت):
   العملاء (rpc_customers_list) · عروض الأسعار (rpc_quotations_list)
   · أوامر البيع (rpc_sales_orders_list) · إذونات التسليم (rpc_delivery_notes_list)
   · فواتير المبيعات (rpc_invoices_list) · إشعارات دائنة (rpc_credit_notes_list)
   ملف مستقل عشان يرفع لوحده من غير ما نلمس live.js ولا ملف سيف.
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
  function tx(v) { return (v === null || v === undefined || v === '') ? '—' : String(v); }
  function dt(v) {
    if (!v) return '—';
    try {
      var d = new Date(v); if (isNaN(d.getTime())) return String(v);
      var p = function (x) { return (x < 10 ? '0' : '') + x; };
      return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + String(d.getFullYear()).slice(2);
    } catch (e) { return String(v); }
  }
  function stat(i, c, v, l) { return '<div class="card stat"><span class="chip ' + c + '">' + ic(i, 13) + '</span><b>' + v + '</b><span class="l">' + l + '</span></div>'; }
  function head(t, s, a) { return '<div class="phead"><div class="ptitle"><div><h2>' + t + '</h2><small>' + s + '</small></div></div><div class="acts">' + (a || '') + '</div></div>'; }
  function empty(i, t, d) { return '<div class="empty2"><span class="chip">' + ic(i, 18) + '</span><b>' + t + '</b>' + d + '</div>'; }
  function fail(e) {
    var m = (e && (e.message || e.hint || e.details)) || 'خطأ غير معروف';
    return '<div class="empty2" style="color:var(--red)"><span class="chip" style="color:var(--red)">' + ic('triangle-alert', 18) + '</span><b>الدالة رجّعت خطأ</b>' + tx(m) + '</div>';
  }

  /* ---------- تسميات عربية لأعمدة الداتابيز ---------- */
  var LBL = {
    customer_number: 'رقم العميل', customer_no: 'رقم العميل', code: 'الكود', number: 'الرقم', doc_number: 'رقم المستند', document_number: 'رقم المستند',
    name: 'الاسم', customer_name: 'العميل', company_name: 'اسم الشركة', supplier_name: 'المورد', owner_name: 'اسم المالك', contact_name: 'جهة الاتصال',
    group_name: 'المجموعة', customer_group: 'المجموعة', category: 'التصنيف', type: 'النوع', status: 'الحالة', doc_status: 'الحالة',
    phone: 'الموبايل', mobile: 'الموبايل', email: 'البريد الإلكتروني', address: 'العنوان', city: 'المدينة', country: 'الدولة',
    date: 'التاريخ', doc_date: 'التاريخ', due_date: 'تاريخ الاستحقاق', created_at: 'تاريخ الإنشاء',
    total: 'الإجمالي', grand_total: 'الإجمالي', net_total: 'الصافي', subtotal: 'قبل الضريبة', tax: 'الضريبة', discount: 'الخصم',
    paid: 'المدفوع', remaining: 'المتبقي', amount: 'المبلغ', currency: 'العملة', payment_method: 'طريقة الدفع',
    items_count: 'عدد الأصناف', qty: 'الكمية', quantity: 'الكمية', rate: 'السعر', price: 'السعر',
    sales_channel: 'قناة البيع', territory: 'المنطقة', sales_person: 'المندوب', warehouse: 'المخزن',
    notes: 'ملاحظات', reference: 'المرجع', ref: 'المرجع', is_voided: 'ملغي', is_return: 'مرتجع',
    parentId: 'المجموعة الأم', parentName: 'اسم المجموعة الأم', productsCount: 'عدد الأصناف',
    groups: 'عدد المجموعات', products: 'عدد الأصناف', items: 'عدد الأصناف', accounts: 'عدد الحسابات',
    bank_balance: 'رصيد البنك', cash_balance: 'رصيد الكاش', total_balance: 'الإجمالي',
    code: 'الكود', name_ar: 'الاسم', count: 'العدد', amount: 'المبلغ', value_total: 'قيمة المخزون'
  };
  var ORDER = ['number', 'doc_number', 'document_number', 'customer_number', 'code', 'name', 'customer_name', 'company_name', 'supplier_name',
    'date', 'doc_date', 'status', 'doc_status', 'group_name', 'phone', 'mobile', 'email', 'type', 'total', 'grand_total', 'net_total',
    'paid', 'remaining', 'payment_method', 'items_count', 'notes'];

  function label(k) {
    if (LBL[k]) return LBL[k];
    return String(k).replace(/_/g, ' ');
  }
  function isNum(v) { return typeof v === 'number' || (typeof v === 'string' && v !== '' && !isNaN(Number(v)) && /^-?\d+(\.\d+)?$/.test(v)); }
  function cell(k, v) {
    if (v === null || v === undefined || v === '') return '—';
    if (k === 'is_voided') return v === true ? '<span class="tag2 red">ملغي</span>' : '<span class="tag2 green">سارية</span>';
    if (/^(date|doc_date|due_date|created_at)$/.test(k)) return dt(v);
    if (isNum(v) && /total|amount|paid|remaining|tax|discount|rate|price|subtotal/.test(k)) return n2(v);
    if (typeof v === 'object') return tx(JSON.stringify(v));
    return tx(v);
  }
  function colsFor(rows) {
    var keys = [], seen = {};
    (rows || []).slice(0, 20).forEach(function (r) { Object.keys(r || {}).forEach(function (k) { if (!seen[k]) { seen[k] = 1; keys.push(k); } }); });
    var out = ORDER.filter(function (k) { return seen[k]; });
    keys.forEach(function (k) { if (out.indexOf(k) < 0 && k !== 'id' && k.indexOf('_id') < 0) out.push(k); });
    return out.slice(0, 9);
  }
  function tableHtml(rows) {
    var cols = colsFor(rows);
    if (!cols.length) return '';
    var th = cols.map(function (c) { return '<th>' + label(c) + '</th>'; }).join('');
    var tr = rows.map(function (r) {
      return '<tr>' + cols.map(function (c) { return '<td>' + cell(c, r[c]) + '</td>'; }).join('') + '</tr>';
    }).join('');
    return '<div class="tw"><table><thead><tr>' + th + '</tr></thead><tbody>' + tr + '</tbody></table></div>';
  }
  function totalsHtml(totals) {
    if (!totals || typeof totals !== 'object') return '';
    var keys = Object.keys(totals).slice(0, 4);
    if (!keys.length) return '';
    return '<div class="stats" style="margin:0 0 12px">' + keys.map(function (k, i) {
      var v = totals[k];
      var cls = ['violet', 'green', 'blue', 'orange'][i % 4];
      var icon = /count|invoice|order|note|quote/i.test(k) ? 'files' : 'banknote';
      return stat(icon, cls, isNum(v) ? n2(v) : tx(v), label(k));
    }).join('') + '</div>';
  }

  /* ---------- تعريف الستة شاشات ---------- */
  var SCREENS = {
    'customers': { rpc: 'rpc_customers_list', t: 'العملاء', sec: 'المبيعات', icon: 'users', emptyT: 'لا يوجد عملاء', emptyD: 'مفيش عملاء مسجلين في الداتابيز لسه.' },
    'quotations': { rpc: 'rpc_quotations_list', t: 'عروض الأسعار', sec: 'المبيعات', icon: 'file-text', emptyT: 'لا توجد عروض أسعار', emptyD: 'مفيش عروض أسعار متسجلة لسه.' },
    'orders': { rpc: 'rpc_sales_orders_list', t: 'أوامر البيع', sec: 'المبيعات', icon: 'clipboard-list', emptyT: 'لا توجد أوامر بيع', emptyD: 'مفيش أوامر بيع متسجلة لسه.' },
    'delivery-notes': { rpc: 'rpc_delivery_notes_list', t: 'إذونات التسليم', sec: 'المبيعات', icon: 'truck', emptyT: 'لا توجد إذونات تسليم', emptyD: 'مفيش إذونات تسليم متسجلة لسه.' },
    'invoices': { rpc: 'rpc_invoices_list', t: 'فواتير المبيعات', sec: 'المبيعات', icon: 'file-chart-column', emptyT: 'لا توجد فواتير', emptyD: 'مفيش فواتير مبيعات متسجلة لسه.' },
    'credit-notes': { rpc: 'rpc_credit_notes_list', t: 'إشعارات دائنة', sec: 'المبيعات', icon: 'file-minus', emptyT: 'لا توجد إشعارات دائنة', emptyD: 'مفيش إشعارات دائنة متسجلة لسه.' },
    'item-groups': { rpc: 'rpc_item_groups_list', t: 'مجموعات الأصناف', sec: 'إدارة الأسطول', icon: 'boxes', emptyT: 'لا توجد مجموعات أصناف', emptyD: 'مفيش مجموعات أصناف متسجلة لسه.' },
  };
  var CACHE = {};

  function pageHtml(key) {
    var d = SCREENS[key];
    setTimeout(function () { load(key); }, 30);
    var nav = key === 'invoices' ? bt('مرتجعات المبيعات', 'rotate-ccw', 'g', 'data-l219="mods" data-l219mods="sales-returns"') : '';
    return head(d.t, 'بيانات مباشرة من قاعدة البيانات', nav + bt('تحديث', 'rotate-ccw', 'g', 'data-l219="refresh" data-k="' + key + '"')) +
      '<div class="stats" id="l219-st-' + key + '">' + stat(d.icon, 'violet', '—', 'جارٍ التحميل') + '</div>' +
      '<div class="card"><div class="cardhead">' + ic(d.icon, 14) + d.t +
      '<span class="mut" id="l219-cnt-' + key + '" style="margin-inline-start:auto;font-weight:400"></span></div>' +
      '<div id="l219-body-' + key + '"><div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div></div></div>';
  }

  function rowsOf(d, data) {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (Array.isArray(data.rows)) return data.rows;
    if (Array.isArray(data.orders)) return data.orders;
    if (Array.isArray(data.notes)) return data.notes;
    if (Array.isArray(d.listKey && data[d.listKey])) return data[d.listKey];
    return [];
  }

  async function load(key) {
    var d = SCREENS[key];
    var body = document.getElementById('l219-body-' + key);
    if (!body) return;
    body.innerHTML = '<div style="padding:18px;color:var(--mut)">جارٍ التحميل…</div>';
    var st = document.getElementById('l219-st-' + key);
    var cnt = document.getElementById('l219-cnt-' + key);
    var r = await sb().rpc(d.rpc);
    if (r.error) {
      body.innerHTML = fail(r.error);
      if (st) st.innerHTML = stat('triangle-alert', 'red', '—', 'خطأ في القراءة');
      if (cnt) cnt.textContent = '';
      return;
    }
    var data = r.data || {};
    var rows = rowsOf(d, data);
    CACHE[key] = rows;
    var total = (data.total !== undefined && data.total !== null) ? data.total : rows.length;
    if (st) {
      st.innerHTML = stat(d.icon, 'violet', n2(total), 'عدد السجلات') +
        (rows.length ? stat('eye', 'blue', n2(rows.length), 'ظاهر في الصفحة') : '') +
        totalsHtml(data.totals);
    }
    if (cnt) cnt.textContent = Number(total || 0).toLocaleString('en-US') + ' سجل';
    if (!rows.length) {
      body.innerHTML = empty(d.icon, d.emptyT, d.emptyD);
      return;
    }
    body.innerHTML = tableHtml(rows);
  }

  /* ---------- التركيب على الراوتر ---------- */
  function apply() {
    if (typeof PAGES === 'undefined') return;
    Object.keys(SCREENS).forEach(function (k) {
      var d = SCREENS[k];
      PAGES[k] = { t: d.t, sec: d.sec, html: function () { return pageHtml(k); } };
    });
    if (!window.__l219) {
      var orig = window.openRoute;
      if (typeof orig === 'function') {
        window.__l219 = true;
        window.openRoute = function (r, t) {
          try { if (SCREENS[r] && typeof LISTS !== 'undefined' && LISTS[r]) { delete LISTS[r]; LISTS[r] = undefined; } } catch (e) { }
          var out = orig.apply(this, arguments);
          try {
            if (SCREENS[r] && !document.getElementById('l219-body-' + r)) {
              var scr = document.getElementById('screen');
              if (scr) { scr.innerHTML = pageHtml(r); }
            }
          } catch (e) { }
          return out;
        };
      }
    }
  }

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-l219]') : null;
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (b.getAttribute('data-l219') === 'refresh') load(b.getAttribute('data-k'));
    var go = b.getAttribute('data-l219mods');
    if (go && typeof window.__mods219show === 'function') window.__mods219show(go);
  }, true);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(apply, 1300); });
  else setTimeout(apply, 1300);
  setTimeout(apply, 3600);
})();

/* ============================================================
   erp-live.js — يوصّل شيل سيف الأزرق (dashboard_v2_blue) بالداتابيز الحي.
   مفيش بيانات وهمية هنا: أي شاشة مالهاش دالة، بتقول إنها محتاجة دالة.
   ============================================================ */
(function () {
  'use strict';
  var SB = 'https://tmeeujfsjslcbddbhgsd.supabase.co';
  var KEY = 'sb_publishable_6mFEehK4a8_kvJNXs0aNQg_W93K9-0u';
  var sb = window.supabase.createClient(SB, KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
  window.__sb = sb;

  var FAILS = [];
  var $ = function (s) { return document.querySelector(s); };
  var txt = function (v) { return (v === null || v === undefined || v === '') ? '—' : String(v); };
  var n2 = function (v) { return '<bdi dir="ltr">' + Number(v || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</bdi>'; };
  var sk = function (key, html) { return '<span data-k="' + String(key == null ? '' : key).replace(/"/g, '') + '">' + html + '</span>'; };
  var q2 = function (v) { return '<bdi dir="ltr">' + Number(v || 0).toLocaleString('en-US') + '</bdi>'; };
  var dt = function (v) {
    if (!v) return '—';
    var x = new Date(v); if (isNaN(x)) return '—';
    return x.toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  /* قاموس حالة المستند الموحد (قرار سيف: مسودة / معتمد / ملغي / مرحّل) */
  var DOC = {
    'مسودة': 'مسودة', 'draft': 'مسودة', 'DRAFT': 'مسودة',
    'مفتوح': 'معتمد', 'open': 'معتمد', 'مطلوبة': 'معتمد', 'قيد التسليم': 'معتمد', 'قيد الاستلام': 'معتمد',
    'قيد الفوترة': 'معتمد', 'مفوتر جزئياً': 'معتمد', 'مؤكد': 'معتمد', 'approved': 'معتمد', 'معتمد': 'معتمد',
    'مكتمل': 'مرحّل', 'مرحّل': 'مرحّل', 'posted': 'مرحّل', 'مدفوعة': 'مرحّل', 'completed': 'مرحّل', 'مقفل': 'مرحّل',
    'ملغي': 'ملغي', 'cancelled': 'ملغي', 'canceled': 'ملغي', 'void': 'ملغي', 'مرتجع': 'ملغي', 'مرفوض': 'ملغي'
  };
  var DOCCOL = { 'مسودة': 'orange', 'معتمد': 'blue', 'مرحّل': 'green', 'ملغي': 'red' };
  function onClick(fn) { document.addEventListener('click', fn, true); }
  function udoc(v) {
    var u = DOC[String(v || '').trim()] || 'مسودة';
    return '<span class="tag2 ' + (DOCCOL[u] || '') + '">' + u + '</span>';
  }

  function rpc(fn, args, label) {
    return sb.rpc(fn, args || {}).then(function (r) {
      if (r.error) { FAILS.push({ fn: fn, label: label || fn, msg: r.error.message || String(r.error) }); return null; }
      return r.data;
    }, function (e) {
      FAILS.push({ fn: fn, label: label || fn, msg: (e && e.message) ? e.message : String(e) });
      return null;
    });
  }
  function failPanel() {
    var host = $('#screen'); if (!host) return;
    var old = document.getElementById('xl-fail'); if (old) old.remove();
    if (!FAILS.length) return;
    var box = document.createElement('div'); box.id = 'xl-fail';
    box.innerHTML = '<div class="card" style="border:1px solid #e0b4b4;background:#fdf4f4;padding:12px 14px;font-size:12px;line-height:1.9">' +
      '<div style="color:#a12626;font-weight:700;margin-bottom:6px">حاجات مجتش من السيرفر</div>' +
      FAILS.map(function (f) { return '<div>• <b>' + f.label + '</b>: <span class="mut">' + f.msg + '</span></div>'; }).join('') + '</div>';
    host.insertBefore(box, host.firstChild);
    FAILS = [];
  }

  /* ---------- محتاج دالة في الداتابيز ---------- */
  function needsDb(title, what, why) {
    return '<div class="phead"><div class="ptitle"><h2>' + title + '</h2></div></div>' +
      '<div class="card sec" style="border:1px solid #e5d5b4;background:#fdf9f0">' +
      '<div style="display:flex;gap:10px;align-items:flex-start"><span class="chip orange">' + icon('database', 14) + '</span>' +
      '<div><h4 style="margin:0 0 6px">الشاشة دي محتاجة دالة في الداتابيز</h4>' +
      '<p class="mut" style="margin:0 0 8px">' + what + '</p>' +
      '<p style="margin:0;font-size:12px">المطلوب: <b>' + why + '</b></p></div></div></div>';
  }

  /* ---------- تحميل الأصناف ---------- */
  var ITEMS = [], ITEMS_TOT = {}, VERIFY = {};
  function loadItems() {
    return rpc('rpc_items_list', { p_page: 1, p_size: 500, p_status: null }, 'الأصناف').then(function (d) {
      ITEMS = (d && d.rows) || [];
      ITEMS_TOT = (d && d.totals) || {};
      return ITEMS;
    });
  }
  function itemStatus(r) {
    var q = Number(r.quantity || 0);
    if (q <= 0) return '<span class="tag2 red">ناقص</span>';
    if (r.is_low_stock) return '<span class="tag2 orange">قليل</span>';
    return '<span class="tag2 green">متاح</span>';
  }
  function plainStatus(r) {
    var q = Number(r.quantity || 0);
    if (q <= 0) return 'ناقص';
    if (r.is_low_stock) return 'قليل';
    return 'متاح';
  }
  function itemsList() {
    var low = Number(ITEMS_TOT.low_stock_count != null ? ITEMS_TOT.low_stock_count : 0), out = 0, val = Number(ITEMS_TOT.stock_value || 0);
    ITEMS.forEach(function (r) { if (Number(r.quantity || 0) <= 0) out++; });
    LISTS['inv-items'] = {
      t: 'الأصناف', sec: 'المخزون',
      pills: ['الكل', 'متاح', 'قليل', 'ناقص'], pillCol: 7,
      stats: [
        ['box', 'violet', q2(ITEMS_TOT.count != null ? ITEMS_TOT.count : ITEMS.length), 'إجمالي الأصناف'],
        ['circle-alert', 'orange', q2(low), 'تحت حد الطلب'],
        ['circle-x', 'red', q2(out), 'ناقص'],
        ['banknote', 'green', n2(val) + ' ج.م', 'قيمة المخزون']
      ],
      cols: [['رمز الصنف', 150], ['اسم الصنف', 230], ['المجموعة', 130], ['المخزن', 130], ['الكمية', 90], ['سعر البيع', 110], ['التكلفة', 110], ['الحالة', 100]],
      rows: function () {
        return ITEMS.map(function (r) {
          return [
            '<bdi dir="ltr">' + txt(r.variant_code || r.product_code) + '</bdi>',
            txt(r.product_name) + (r.variant_label ? ' <small>' + r.variant_label + '</small>' : ''),
            txt(r.category_name), r.warehouse_name || 'كل المستودعات',
            q2(r.quantity), n2(r.price) + ' ج.م', n2(r.cost) + ' ج.م', itemStatus(r)
          ];
        });
      }
    };
  }


  /* ---------- المشتريات ---------- */
  var SUPS = [], SUPT = {}, PORD = [], PORDT = {}, PRCP = [], PRCPT = {}, PINV = [], PINVT = {};
  var pick = function (o, keys) {
    for (var i = 0; i < keys.length; i++) {
      var v = o[keys[i]];
      if (v !== undefined && v !== null && v !== '') return v;
    }
    return undefined;
  };
  function loadPurch() {
    return Promise.all([
      rpc('rpc_suppliers_list', { p_page: 1, p_size: 300 }, 'الموردون'),
      rpc('rpc_purchase_orders_list', { p_page: 1, p_size: 300 }, 'أوامر الشراء'),
      rpc('rpc_purchase_receipts_list', { p_page: 1, p_size: 300 }, 'إذونات الاستلام'),
      rpc('rpc_purchase_invoices_list', { p_page: 1, p_size: 300 }, 'فواتير المشتريات')
    ]).then(function (r) {
      SUPS = (r[0] && r[0].rows) || []; SUPT = (r[0] && r[0].totals) || {};
      PORD = (r[1] && r[1].rows) || []; PORDT = (r[1] && r[1].totals) || {};
      PRCP = (r[2] && r[2].rows) || []; PRCPT = (r[2] && r[2].totals) || {};
      PINV = (r[3] && r[3].rows) || []; PINVT = (r[3] && r[3].totals) || {};
    });
  }
  var egp = function (v) { return n2(v) + ' ج.م'; };
  function buildBuy() {
    /* الموردون */
    LISTS['suppliers'] = {
      t: 'الموردون', sec: 'المشتريات',
      stats: [
        ['users', 'violet', q2(SUPT.count != null ? SUPT.count : SUPS.length), 'إجمالي الموردين'],
        ['circle-dollar-sign', 'orange', q2(SUPT.with_balance != null ? SUPT.with_balance : 0), 'عليهم رصيد'],
        ['layout-list', 'blue', q2(SUPT.with_open_orders != null ? SUPT.with_open_orders : 0), 'لهم أوامر مفتوحة'],
        ['ban', 'red', q2(SUPT.without_orders != null ? SUPT.without_orders : 0), 'بدون تعاملات']
      ],
      cols: [['اسم المورد', 240], ['جهة الاتصال', 160], ['عدد الأوامر', 110], ['إجمالي المشتريات', 150], ['المدفوع', 130], ['الرصيد', 130], ['دفعات مقدمة', 130]],
      rows: function () {
        return SUPS.map(function (r) {
          return [txt(r.name), txt(r.contact), q2(r.orders_count), egp(r.total_purchases), egp(r.amount_paid), egp(r.balance), egp(r.advances_open)];
        });
      },
      emptyHTML: function () { return '<div class="note">مفيش موردين مسجّلين على الحي. لازم مورد واحد على الأقل قبل أي أمر شراء أو فاتورة مشتريات — أول ما يتسجّل هيظهر هنا.</div>'; }
    };
    /* أوامر الشراء */
    LISTS['purchase-orders'] = {
      t: 'أوامر الشراء', sec: 'المشتريات',
      stats: [
        ['layout-list', 'violet', q2(PORDT.count != null ? PORDT.count : PORD.length), 'عدد الأوامر'],
        ['banknote', 'blue', egp(PORDT.total), 'إجمالي الأوامر'],
        ['circle-check', 'green', egp(PORDT.amount_paid), 'المدفوع'],
        ['circle-alert', 'orange', egp(PORDT.remaining), 'المتبقي']
      ],
      cols: [['رقم الأمر', 180], ['المورد', 220], ['الحالة', 120], ['التاريخ', 130], ['الإجمالي', 130], ['المدفوع', 130], ['المتبقي', 130]],
      rows: function () {
        return PORD.map(function (r) {
          return ['<bdi dir="ltr">' + txt(pick(r, ['doc_no', 'order_no', 'number', 'id'])) + '</bdi>', txt(pick(r, ['supplier_name', 'supplier'])), udoc(pick(r, ['doc_status', 'status'])), sk(pick(r, ['doc_date', 'order_date', 'created_at']), arDate(pick(r, ['doc_date', 'order_date', 'created_at']))), egp(pick(r, ['total', 'total_net'])), egp(r.amount_paid), egp(r.remaining)];
        });
      },
      emptyHTML: function () { return '<div class="note">مفيش أوامر شراء على الحي. أمر الشراء بيتسجّل على الحي، ومنه بتتولّد إذونات الاستلام وفواتير المشتريات — أول أمر يتسجّل هيظهر هنا.</div>'; }
    };
    /* إذونات الاستلام */
    LISTS['receipts'] = {
      t: 'إذونات الاستلام', sec: 'المشتريات',
      stats: [
        ['package', 'violet', q2(PRCPT.count != null ? PRCPT.count : PRCP.length), 'عدد الإذونات'],
        ['boxes', 'blue', q2(PRCPT.total_qty), 'إجمالي الكميات'],
        ['banknote', 'green', egp(PRCPT.total_base), 'قيمة الاستلام']
      ],
      cols: [['رقم الإذن', 180], ['المورد', 220], ['الحالة', 120], ['المستودع', 150], ['التاريخ', 130], ['الكمية', 110], ['الإجمالي', 130]],
      rows: function () {
        return PRCP.map(function (r) {
          return ['<bdi dir="ltr">' + txt(pick(r, ['doc_no', 'receipt_no', 'number', 'id'])) + '</bdi>', txt(pick(r, ['supplier_name', 'supplier'])), udoc(pick(r, ['doc_status', 'status'])), txt(pick(r, ['warehouse_name', 'warehouse'])), sk(pick(r, ['doc_date', 'receipt_date', 'created_at']), arDate(pick(r, ['doc_date', 'receipt_date', 'created_at']))), q2(pick(r, ['total_qty', 'qty'])), egp(r.total_base)];
        });
      },
      emptyHTML: function () { return '<div class="note">مفيش إذونات استلام على الحي. الإذن بيتعمل بعد أمر الشراء وبيزيد مخزون المستودع — أول إذن يتسجّل هيظهر هنا.</div>'; }
    };
    /* فواتير المشتريات */
    LISTS['purchase-invoices'] = {
      t: 'فواتير المشتريات', sec: 'المشتريات',
      stats: [
        ['file-text', 'violet', q2(PINVT.count != null ? PINVT.count : PINV.length), 'عدد الفواتير'],
        ['banknote', 'blue', egp(PINVT.total_net), 'الصافي'],
        ['percent', 'orange', egp(PINVT.total_tax), 'الضريبة'],
        ['calculator', 'green', egp(PINVT.total_base), 'قبل الضريبة']
      ],
      cols: [['رقم الفاتورة', 180], ['المورد', 220], ['الحالة', 120], ['التاريخ', 130], ['قبل الضريبة', 130], ['الضريبة', 110], ['الصافي', 130]],
      rows: function () {
        return PINV.map(function (r) {
          return ['<bdi dir="ltr">' + txt(pick(r, ['doc_no', 'invoice_no', 'number', 'id'])) + '</bdi>', txt(pick(r, ['supplier_name', 'supplier'])), udoc(pick(r, ['doc_status', 'status'])), sk(pick(r, ['doc_date', 'invoice_date', 'created_at']), arDate(pick(r, ['doc_date', 'invoice_date', 'created_at']))), egp(r.total_base), egp(r.total_tax), egp(r.total_net)];
        });
      },
      emptyHTML: function () { return '<div class="note">مفيش فواتير مشتريات على الحي. الفاتورة بتتسجّل بعد الاستلام وبتظهر هنا أول ما تتعمل.</div>'; }
    };
  }


  /* ---------- المالية: سندات القبض والصرف (بنية منظومة + هوية سيف) ---------- */
  var VOUCH = [], VOUCHT = 0, MZS = null;
  function loadFin() {
    return rpc('rpc_payment_vouchers_list', { p_page: 1, p_size: 200 }, 'سندات القبض والصرف').then(function (d) {
      VOUCH = (d && d.vouchers) || []; VOUCHT = (d && d.total != null) ? Number(d.total) : VOUCH.length;
    });
  }
  function vType(r) { var t = String(r.voucherType || '').toLowerCase(); return t === 'receipt' ? 'قبض' : 'صرف'; }
  function vStat(r) { return DOC[String(r.status || '').trim()] || 'مسودة'; }
  function vRows() {
    return VOUCH.filter(function (r) { return !MZS || vStat(r) === MZS; });
  }
  function buildFin() {
    PAGES['vouchers'] = {
      t: 'سندات القبض والصرف', sec: 'المالية',
      html: function () {
        var rows = vRows();
        var sum = function (a) { return a.reduce(function (x, r) { return x + Number(r.amount || 0); }, 0); };
        var rec = VOUCH.filter(function (r) { return vType(r) === 'قبض'; });
        var pay = VOUCH.filter(function (r) { return vType(r) === 'صرف'; });
        var pill = function (k, t) { return '<button data-mzs="' + k + '" class="' + (MZS === k ? 'on' : '') + '">' + t + '</button>'; };
        var body = rows.length ? '<table><thead><tr><th></th><th>رقم السند</th><th>الطرف</th><th>النوع</th><th>وسيلة الدفع</th><th>الحالة</th><th>التاريخ</th><th>المبلغ</th></tr></thead><tbody>' +
          rows.map(function (r) {
            return '<tr><td style="width:34px"><input type="checkbox" aria-label="تحديد"></td><td><bdi dir="ltr">' + txt(r.voucherNo || r.id) + '</bdi></td><td>' + txt(r.partyName) + '</td><td>' + vType(r) + '</td><td>' + txt(r.paymentMethod) + '</td><td>' + udoc(r.status) + '</td><td>' + arDate(r.entryDate) + '</td><td>' + n2(r.amount) + ' ج.م</td></tr>';
          }).join('') + '</tbody></table>' +
          '<div class="mz-foot">عرض ' + (rows.length ? '1-' + rows.length : '0') + ' من ' + VOUCH.length + '</div>'
          : '<div class="mz-empty">مفيش سندات ' + (MZS ? MZS : 'قبض أو صرف') + ' مسجّلة على الحي. السند بيتعمل من زرار «سند جديد» بعد ما تدوس عليه بنفسك.</div>';
        return '<div class="mz">' +
          '<div class="mz-head"><div style="display:flex;align-items:center;gap:10px"><h2>سندات القبض والصرف</h2><span class="mz-count">' + q2(VOUCH.length) + '</span></div><div class="acts">' + btn('سند جديد', 'plus', 'p', 'data-go="voucher-new"') + '</div></div>' +
          '<div class="mz-kpis two">' +
          '<div class="mz-kpi"><span>إجمالي المحصّل (للصفحة الحالية)</span><b class="pos">' + n2(sum(rec)) + ' ج.م</b></div>' +
          '<div class="mz-kpi"><span>إجمالي المدفوعات (للصفحة الحالية)</span><b class="neg">' + n2(sum(pay)) + ' ج.م</b></div>' +
          '</div>' +
          '<div class="note" style="margin:8px 0 0">الرقمين دول مجموع السندات المعروضة على الشاشة (' + q2(VOUCH.length) + ' من ' + q2(VOUCHT) + ')، مش إجمالي كل السندات.</div>' +
          '<div class="mz-pills">' + pill('مسودة', 'مسودة') + pill('معتمد', 'معتمد') + pill('ملغي', 'ملغي') + '</div>' +
          '<div class="mz-card">' + body + '</div></div>';
      }
    };
    try {
      if (typeof ROUTES2 === 'object' && ROUTES2) {
        ROUTES2['المالية'] = ROUTES2['المالية'] || {};
        ROUTES2['المالية']['سندات القبض والصرف'] = 'vouchers';
      }
    } catch (e) {}
  }
  onClick(function (e) {
    var b = e.target.closest && e.target.closest('[data-mzs]');
    if (!b) return;
    var k = b.getAttribute('data-mzs');
    MZS = (MZS === k) ? null : k;
    try { show('vouchers'); } catch (err) {}
  });

  /* ---------- المالية: سند جديد (حفظ على زرار صريح فقط) ---------- */
  var ACC = [], ACC_OK = false;
  function loadAccounts() {
    return window.__sb.from('accounts').select('code,name,type,is_group,active').eq('is_group', false).eq('active', true).order('code').limit(800).then(function (r) {
      if (r && r.error) { ACC = []; ACC_OK = false; return; }
      ACC = r.data || []; ACC_OK = true;
    }, function () { ACC = []; ACC_OK = false; });
  }
  function isTreasuryAcc(a) {
    return String(a.type || '') === 'أصول' && /^(ال)?(خزينة|بنك)/.test(String(a.name || '').trim());
  }
  function accOptions(sel) {
    return '<option value="">اختر الحساب...</option>' + ACC.filter(function (a) { return !isTreasuryAcc(a); }).map(function (a) {
      return '<option value="' + txt(a.name) + '"' + (a.name === sel ? ' selected' : '') + '>' + txt(a.code) + ' — ' + txt(a.name) + '</option>';
    }).join('');
  }
  function localToday() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

  function voucherForm() {
    return '<div class="mz">' +
      '<div class="mz-head"><div style="display:flex;align-items:center;gap:10px"><h2>سند جديد</h2></div></div>' +
      '<div class="mz-card"><div class="cols" style="--n:2">' +
      field('نوع السند', '<select class="ctl" id="v-type"><option value="receipt">سند قبض</option><option value="payment">سند صرف</option></select>', 1) +
      field('المبلغ', '<input class="ctl" id="v-amount" inputmode="decimal" placeholder="0.00">', 1) +
      field('الخزينة / الحساب', '<select class="ctl" id="v-treasury"><option value="">اختر الحساب...</option>' + CASH.map(function (a) { return '<option value="' + a.id + '">' + a.name + '</option>'; }).join('') + '</select>', 1) +
      field('طريقة الدفع', '<select class="ctl" id="v-method"><option value="نقدي">نقدي</option><option value="تحويل بنكي">تحويل بنكي</option><option value="شيك">شيك</option></select>', 1) +
      field('اسم الطرف', '<input class="ctl" id="v-party" placeholder="اسم العميل أو المورد">') +
      field('رقم الموبايل', '<input class="ctl" id="v-phone" inputmode="tel" placeholder="01xxxxxxxxx">') +
      field('الحساب المقابل', '<select class="ctl" id="v-account">' + accOptions('') + '</select>', 1) +
      field('التاريخ', '<input class="ctl" id="v-date" type="date" dir="ltr" value="' + (function(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');})() + '">') +
      field('البيان', '<input class="ctl" id="v-notes" placeholder="بيان السند">') +
      '</div>' +
      '<div class="note" style="margin:14px 0 0">الحفظ بيتم لما تدوس «حفظ السند» بس. مفيش حفظ تلقائي ومفيش كتابة على الحي قبل الضغط.</div>' +
      '<div style="margin-top:14px;display:flex;gap:10px;align-items:center">' + btn('حفظ السند', 'save', 'p', 'data-xvoucher="1"') + '<span id="v-out" style="font-size:12px"></span></div>' +
      '</div></div>';
  }
  function buildVoucherForm() {
    PAGES['voucher-new'] = { t: 'سند جديد', sec: 'المالية', up: 'vouchers', html: voucherForm };
  }
  onClick(function (e) {
    var b = e.target.closest && e.target.closest('[data-xvoucher]');
    if (!b) return;
    var g = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
    var out = document.getElementById('v-out');
    var type = g('v-type'), amount = Number(g('v-amount')), treas = g('v-treasury'), acc = g('v-account');
    var miss = [];
    if (!amount) miss.push('المبلغ'); else if (!(amount > 0)) miss.push('المبلغ (لازم أكبر من صفر)');
    if (!treas) miss.push('الخزينة / الحساب');
    if (!acc) miss.push('الحساب المقابل');
    if (!g('v-date')) miss.push('التاريخ');
    if (miss.length) { if (out) { out.style.color = '#a12626'; out.textContent = missTxt(miss); } return; }
    if (out) { out.style.color = '#667085'; out.textContent = 'جاري الحفظ...'; }
    var args = { p_amount: amount, p_treasury_account_id: treas, p_payment_method: g('v-method'), p_entry_date: g('v-date'), p_notes: g('v-notes') };
    if (type === 'receipt') { args.p_customer_name = g('v-party'); args.p_customer_phone = g('v-phone'); args.p_offset_account = acc; }
    else { args.p_supplier_name = g('v-party'); args.p_expense_account = acc; }
    var fn = type === 'receipt' ? 'rpc_receipt_voucher' : 'rpc_payment_voucher';
    b.disabled = true;
    window.__sb.rpc(fn, args).then(function (r) {
      b.disabled = false;
      if (r.error) { if (out) { out.style.color = '#a12626'; out.textContent = 'مرفوض: ' + r.error.message; } return; }
      if (out) { out.style.color = '#0f9d58'; out.textContent = 'تم إنشاء السند'; }
      try { show('vouchers'); } catch (err) {}
    }, function (err) {
      b.disabled = false;
      if (out) { out.style.color = '#a12626'; out.textContent = 'فشل: ' + (err && err.message ? err.message : err); }
    });
  });

  /* ---------- المالية: الحسابات البنكية والخزائن (نفس تصميم سيف، داتا حقيقية) ---------- */
  var CASH = [];
  function loadCash() {
    return rpc('rpc_cash_accounts', { p_page: 1, p_size: 200 }, 'الحسابات البنكية والخزائن').then(function (d) {
      CASH = Array.isArray(d) ? d : ((d && (d.rows || d.accounts)) || []);
    });
  }
  function buildCash() {
    PAGES['bank-accounts'] = {
      t: 'الحسابات البنكية والخزائن', sec: 'المالية',
      html: function () {
        var cards = CASH.length ? CASH.map(function (a) {
          var tone = a.type === 'بنك' ? 'green' : 'violet';
          return '<div class="card sec bankc"><div class="row1"><span class="chip violet">' + icon(a.type === 'بنك' ? 'landmark' : 'banknote', 14) + '</span>' +
            '<div><b>' + txt(a.name) + '</b> <span class="tag2 ' + tone + '">' + txt(a.type) + '</span>' +
            '<small>' + (a.bankName ? txt(a.bankName) : 'خزينة نقدية') + (a.accountNumber ? ' - ' + txt(a.accountNumber) : '') + '</small></div>' +
            '<div class="acts">' + (a.active ? '<span class="tag2 green">مفعّل</span>' : '<span class="tag2 red">معطّل</span>') + '</div></div>' +
            '<div class="kv"><span>الرصيد الحالي</span><b><bdi dir="ltr">' + Number(a.currentBalance || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</bdi> جنيه مصري</b></div>' +
            '<div class="kv"><span>الرصيد الافتتاحي</span><b><bdi dir="ltr">' + Number(a.openingBalance || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</bdi> جنيه مصري</b></div></div>';
        }).join('') : '<div class="note">مفيش حسابات بنكية أو خزائن مسجّلة على الحي.</div>';
        return '<div class="phead"><div class="ptitle"><h2>الحسابات البنكية والخزائن</h2><span class="count">' + q2(CASH.length) + '</span></div></div>' + cards;
      }
    };
  }


  /* ---------- المحاسبة: ميزان المراجعة (بنية منظومة + هوية سيف) ---------- */
  var TB = null, TBF = null, TBT = null;
  function tbToday() {
    var d = new Date(), p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function tbMonthStart() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-01';
  }
  function tbLoad(from, to) {
    TBF = from; TBT = to;
    return rpc('rpc_trial_balance', { p_start_date: from, p_end_date: to }, 'ميزان المراجعة').then(function (d) { TB = d || null; });
  }
  function buildTb() {
    PAGES['trial-balance'] = {
      t: 'ميزان المراجعة', sec: 'المحاسبة', up: 'journal-entries',
      html: function () {
        var rows = (TB && TB.rows) || [];
        var from = TBF || tbMonthStart(), to = TBT || tbToday();
        var TT = (TB && TB.totals) || {};
        var s = function (k) { return TT[k] != null ? Number(TT[k] || 0) : rows.reduce(function (a, r) { return a + Number(r[k] || 0); }, 0); };
        var body = rows.length ? '<table><thead><tr><th>الحساب</th><th>افتتاحي مدين</th><th>افتتاحي دائن</th><th>مدين</th><th>دائن</th><th>ختامي مدين</th><th>ختامي دائن</th></tr></thead><tbody>' +
          rows.map(function (r) {
            return '<tr><td><bdi dir="ltr">' + txt(r.accountCode) + '</bdi> — ' + txt(r.accountName) + '</td><td>' + n2(r.prevDebit) + '</td><td>' + n2(r.prevCredit) + '</td><td>' + n2(r.periodDebit) + '</td><td>' + n2(r.periodCredit) + '</td><td>' + n2(r.finalDebit) + '</td><td>' + n2(r.finalCredit) + '</td></tr>';
          }).join('') +
          '<tr class="tb-tot"><td>الإجمالي</td><td>' + n2(s('prevDebit')) + '</td><td>' + n2(s('prevCredit')) + '</td><td>' + n2(s('periodDebit')) + '</td><td>' + n2(s('periodCredit')) + '</td><td>' + n2(s('finalDebit')) + '</td><td>' + n2(s('finalCredit')) + '</td></tr>' +
          '</tbody></table>'
          : '<div class="mz-empty">مفيش حركة على الحسابات في الفترة دي. غيّر التاريخ واضغط «عرض التقرير».</div>';
        return '<div class="mz">' +
          '<div class="mz-head"><div style="display:flex;align-items:center;gap:10px"><h2>ميزان المراجعة</h2><span class="mz-count">' + q2(rows.length) + '</span>' +
          (rows.length ? '<span class="mz-count" style="background:' + (TB && TB.balanced ? 'var(--green)' : 'var(--red)') + ';color:#fff">' + (TB && TB.balanced ? 'متوازن' : 'غير متوازن') + '</span>' : '') + '</div></div>' +
          '<div class="mz-card" style="margin-bottom:16px"><div class="cols" style="--n:3">' +
          field('من تاريخ', '<input class="ctl" id="tb-from" type="date" dir="ltr" value="' + from + '">') +
          field('إلى تاريخ', '<input class="ctl" id="tb-to" type="date" dir="ltr" value="' + to + '">') +
          '<div style="display:flex;align-items:flex-end;gap:10px">' + btn('عرض التقرير', 'search', 'p', 'data-tb="1"') + '<span id="tb-out" style="font-size:12px;color:#a12626"></span></div>' +
          '</div></div>' +
          '<div class="mz-kpis">' +
          '<div class="mz-kpi"><span>حركة المدين خلال الفترة</span><b>' + n2(s('periodDebit')) + ' ج.م</b></div>' +
          '<div class="mz-kpi"><span>حركة الدائن خلال الفترة</span><b>' + n2(s('periodCredit')) + ' ج.م</b></div>' +
          '<div class="mz-kpi"><span>ختامي (مدين)</span><b>' + n2(s('finalDebit')) + ' ج.م</b></div>' +
          '<div class="mz-kpi"><span>ختامي (دائن)</span><b>' + n2(s('finalCredit')) + ' ج.م</b></div>' +
          '</div>' +
          '<div class="mz-card">' + body + '</div></div>';
      }
    };
  }
  onClick(function (e) {
    var b = e.target.closest && e.target.closest('[data-tb]');
    if (!b) return;
    var f = (document.getElementById('tb-from') || {}).value, t = (document.getElementById('tb-to') || {}).value;
    var mo = document.getElementById('tb-out'), miss = [];
    if (!f) miss.push('من تاريخ');
    if (!t) miss.push('إلى تاريخ');
    if (!miss.length && f > t) { if (mo) mo.textContent = '«من تاريخ» بعد «إلى تاريخ» — اعكسهم'; return; }
    if (miss.length) { if (mo) mo.textContent = missTxt(miss); return; }
    if (mo) mo.textContent = '';
    b.disabled = true;
    tbLoad(f, t).then(function () { b.disabled = false; try { show('trial-balance'); } catch (err) {} });
  });

  /* ---------- المحاسبة: قيود اليومية (نفس تصميم سيف، داتا حقيقية) ---------- */
  var JRN = [], JRNT = {};
  function loadJrn() {
    return rpc('rpc_journals_list', { p_page: 1, p_size: 200 }, 'قيود اليومية').then(function (d) {
      JRN = (d && d.rows) || []; JRNT = (d && d.totals) || {};
    });
  }
  function buildJrn() {
    var cnt = function (name) {
      return JRN.filter(function (r) { return jst(r) === name; }).length;
    };
    LISTS['journal-entries'] = {
      t: 'قيود اليومية', sec: 'المحاسبة', add: 'قيد يومية جديد', date: 1,
      pills: ['مسودة', 'معتمد', 'ملغي'], pillCol: 7,
      stats: [
        ['banknote', 'violet', n2(JRNT.debit_total) + ' ج.م', 'إجمالي المدين'],
        ['file-text', 'blue', q2(cnt('مسودة')), 'مسودة'],
        ['circle-check', 'green', q2(cnt('معتمد')), 'معتمد'],
        ['circle-x', '', q2(cnt('ملغي')), 'ملغي']
      ],
      cols: [['رقم القيد', 170], ['النوع', 110], ['التاريخ', 120], ['رقم المرجع', 130], ['إجمالي المدين', 130], ['إجمالي الدائن', 130], ['البيان', 190], ['الحالة', 100]],
      rows: function () {
        return JRN.map(function (r) {
          return ['<bdi dir="ltr">' + txt(r.number) + '</bdi>', txt(r.source), sk(r.date, arDate(r.date)), '<bdi dir="ltr">' + txt(r.reference) + '</bdi>', n2(r.totalDebit), n2(r.totalCredit), txt(r.description), stBadge(jst(r))];
        });
      },
      emptyHTML: function () { return '<div class="note">مفيش قيود يومية على الحي. القيود بتتولد من المستندات أو من قيد يدوي.</div>'; }
    };
  }
  onClick(function (e) {
    var ex = e.target.closest && e.target.closest('[data-jrn-export]');
    var rf = e.target.closest && e.target.closest('[data-jrn-refresh]');
    if (ex) {
      var head = ['رقم القيد', 'النوع', 'التاريخ', 'رقم المرجع', 'مدين', 'دائن', 'البيان', 'الحالة'];
      var lines = [head.join(',')].concat(JRN.map(function (r) {
        return ['"' + String(r.number || '') + '"', '"' + String(r.source || '') + '"', arDate(r.date), '"' + String(r.reference || '') + '"', Number(r.totalDebit || 0), Number(r.totalCredit || 0), '"' + String(r.description || '').replace(/"/g, '""') + '"', '"' + jst(r) + '"'].join(',');
      }));
      var blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'journal-entries.csv';
      document.body.appendChild(a); a.click(); a.remove();
      toast('تم تصدير ' + q2(JRN.length) + ' قيد');
      return;
    }
    if (rf) {
      rf.disabled = true;
      loadJrn().then(function () { rf.disabled = false; try { buildJrn(); } catch (err) {} try { openRoute('journal-entries'); } catch (err) {} toast('تم التحديث'); });
    }
  });

  /* ---------- قائمة الدخل ---------- */
  var IS = null, ISF = '', IST = '';
  function isLoad(f, t) {
    ISF = f; IST = t;
    return rpc('rpc_income_statement', { p_start: f, p_end: t }, 'قائمة الدخل').then(function (d) { IS = d || null; });
  }
  function buildIs() {
    PAGES['income-statement'] = {
      t: 'قائمة الدخل', sec: 'التقارير', up: 'journal-entries',
      html: function () {
        var d = IS || {};
        var n = function (k) { var v = Number(d[k] || 0); return v; };
        var from = ISF || tbMonthStart(), to = IST || tbToday();
        var zero = !n('totalRevenue') && !n('totalExpenses') && !n('totalSales');
        var line = function (label, val, cls, sign) {
          var v = n(val);
          var shown = sign === 'minus' && v ? -v : v;
          return '<tr class="' + (cls || '') + '"><td>' + label + '</td><td>' + n2(shown) + '</td></tr>';
        };
        var body = '<table><thead><tr><th>البيان</th><th style="width:200px">الفترة</th></tr></thead><tbody>' +
          line('إجمالي المبيعات', 'totalSales') +
          line('تكلفة المبيعات', 'cogs', '', 'minus') +
          line('تسويات المخزون', 'inventoryAdjustments', '', 'minus') +
          line('مجمل الربح', 'grossProfit', 'tb-tot') +
          line('المصروفات التشغيلية', 'operatingExpenses', '', 'minus') +
          line('إيرادات أخرى', 'otherRevenue') +
          line('إجمالي الإيرادات', 'totalRevenue', 'tb-tot') +
          line('إجمالي المصروفات', 'totalExpenses', 'tb-tot') +
          line('صافي الربح قبل الضريبة', 'netProfitBeforeTax', 'tb-tot') +
          (d.taxEnabled ? line('الضريبة', 'tax', '', 'minus') : '') +
          '<tr class="tb-tot"><td><b>صافي الربح بعد الضريبة</b></td><td><b>' + n2(n('netProfitAfterTax')) + '</b></td></tr>' +
          '</tbody></table>';
        var profit = n('netProfitAfterTax');
        return '<div class="mz">' +
          '<div class="mz-head"><div style="display:flex;align-items:center;gap:10px"><h2>قائمة الدخل</h2></div></div>' +
          '<div class="mz-card" style="margin-bottom:16px"><div class="cols" style="--n:3">' +
          field('من تاريخ', '<input class="ctl" id="is-from" type="date" dir="ltr" value="' + from + '">') +
          field('إلى تاريخ', '<input class="ctl" id="is-to" type="date" dir="ltr" value="' + to + '">') +
          '<div style="display:flex;align-items:flex-end;gap:10px">' + btn('عرض التقرير', 'search', 'p', 'data-is="1"') + '<span id="is-out" style="font-size:12px;color:#a12626"></span></div>' +
          '</div></div>' +
          '<div class="mz-kpis">' +
          '<div class="mz-kpi"><span>إجمالي الإيرادات</span><b>' + n2(n('totalRevenue')) + ' ج.م</b></div>' +
          '<div class="mz-kpi"><span>إجمالي المصروفات</span><b style="color:var(--red)">' + n2(n('totalExpenses')) + ' ج.م</b></div>' +
          '<div class="mz-kpi"><span>صافي الربح</span><b style="color:' + (profit < 0 ? 'var(--red)' : 'var(--green)') + '">' + n2(profit) + ' ج.م</b></div>' +
          '</div>' +
          '<div class="mz-card">' + body + (zero ? '<div class="note" style="margin-top:12px">مفيش حركة على الفترة دي. غيّر التاريخ واضغط «عرض التقرير».</div>' : '') + '</div></div>';
      }
    };
  }
  onClick(function (e) {
    var b = e.target.closest && e.target.closest('[data-is]');
    if (!b) return;
    var f = (document.getElementById('is-from') || {}).value, t = (document.getElementById('is-to') || {}).value;
    var mo = document.getElementById('is-out'), miss = [];
    if (!f) miss.push('من تاريخ');
    if (!t) miss.push('إلى تاريخ');
    if (!miss.length && f > t) { if (mo) mo.textContent = '«من تاريخ» بعد «إلى تاريخ» — اعكسهم'; return; }
    if (miss.length) { if (mo) mo.textContent = missTxt(miss); return; }
    if (mo) mo.textContent = '';
    b.disabled = true;
    isLoad(f, t).then(function () { b.disabled = false; try { openRoute('income-statement'); } catch (err) {} });
  });

  /* ---------- شاشات المخزون المربوطة (مستودعات · طلبات مواد · تحميل مندوب · عهدة) ---------- */
  var WH = [], MREQ = [], MREQT = {}, RCROWS = [], RCUST = {}, REPS = [];
  function loadWarehouses() {
    return rpc('rpc_warehouses_list', { p_page: 1, p_size: 200 }, 'المستودعات').then(function (d) { WH = (d && d.rows) || []; });
  }
  function loadMaterialRequests() {
    return rpc('rpc_material_requests_list', { p_page: 1, p_size: 100 }, 'طلبات المواد').then(function (d) {
      MREQ = (d && d.rows) || []; MREQT = (d && d.totals) || {};
    });
  }
  function loadRepCustody() {
    return rpc('rpc_rep_custody_list', { p_page: 1, p_size: 100 }, 'تسوية عهدة المناديب').then(function (d) {
      RCROWS = (d && d.rows) || []; RCUST = (d && d.totals) || {};
    });
  }
  function loadReps() {
    return rpc('rpc_sales_persons_list', { p_page: 1, p_size: 200 }, 'المناديب').then(function (d) { REPS = (d && d.rows) || []; }, function () { REPS = []; });
  }
  function whSelect(id) {
    return '<select class="ctl" id="' + id + '"><option value="">اختر المخزن...</option>' + WH.map(function (w) {
      return '<option value="' + txt(w.id) + '">' + txt(w.code) + ' — ' + txt(w.name) + '</option>';
    }).join('') + '</select>';
  }
  function repSelect(id) {
    return '<select class="ctl" id="' + id + '"><option value="">اختر المندوب...</option>' + REPS.map(function (p) {
      return '<option value="' + txt(p.id) + '">' + txt(pick(p, ['name', 'fullName', 'agentName', 'personName', 'code'])) + '</option>';
    }).join('') + '</select>';
  }
  var LINE_LABELS = { code: ['كود الصنف', 'مثال: 01010007'], qty: ['الكمية', '0'], notes: ['ملاحظات السطر', '—'], cost: ['سعر التكلفة', '0'], price: ['سعر البيع', '0'] };
  function lineRow(prefix, keys) {
    return '<div class="cols" data-lrow style="--n:' + (keys.length + 1) + '">' + keys.map(function (k) {
      var l = LINE_LABELS[k];
      return field(l[0], input(l[1], '', 'data-lk="' + k + '"' + (k === 'qty' || k === 'cost' || k === 'price' ? ' inputmode="decimal"' : '')));
    }).join('') + '<div style="display:flex;align-items:flex-end"><button class="b sq g" data-lrm aria-label="حذف السطر">✕</button></div></div>';
  }
  function readLines(hostId, keys) {
    var host = document.getElementById(hostId);
    if (!host) return [];
    var rows = [].slice.call(host.querySelectorAll('[data-lrow]')), out = [];
    rows.forEach(function (row) {
      var o = {}, any = false;
      keys.forEach(function (k) {
        var el = row.querySelector('[data-lk="' + k + '"]');
        var v = el ? String(el.value || '').trim() : '';
        if (k === 'code') { o.variant_code = v; if (v) any = true; }
        else if (k === 'qty') { o.qty = Number(v || 0); if (Number(v || 0)) any = true; }
        else if (k === 'cost') { o.unit_cost = Number(v || 0); }
        else if (k === 'price') { o.unit_price = Number(v || 0); }
        else { o.notes = v; }
      });
      if (any && o.variant_code) out.push(o);
    });
    return out;
  }
  function missTxt(names) { return 'ناقص: ' + names.join(' · '); }
  function lineErrs(hostId, keys) {
    var host = document.getElementById(hostId);
    if (!host) return 'مفيش سطور في الطلب';
    var rows = [].slice.call(host.querySelectorAll('[data-lrow]')), errs = [];
    rows.forEach(function (row, i) {
      var n = i + 1;
      keys.forEach(function (k) {
        var el = row.querySelector('[data-lk="' + k + '"]');
        var v = el ? String(el.value || '').trim() : '';
        if (k === 'code' && !v) errs.push('السطر ' + n + ': كود الصنف مطلوب');
        if (k === 'qty' && !(Number(v) > 0)) errs.push('السطر ' + n + ': الكمية لازم تكون أكبر من صفر');
      });
    });
    return errs.join(' — ');
  }
  function lineMsg(id, txt2, ok) {
    var o = document.getElementById(id);
    if (o) { o.style.color = ok ? '#1c7c3c' : '#a12626'; o.textContent = txt2; }
  }
  onClick(function (e) {
    var add = e.target.closest && e.target.closest('[data-addline]');
    if (add) {
      var p = add.getAttribute('data-addline');
      var host = document.getElementById(p + '-lines');
      var keys = p === 'rl' ? ['code', 'qty', 'cost', 'price'] : (p === 'cs' ? ['code', 'qty'] : ['code', 'qty', 'notes']);
      if (host) host.insertAdjacentHTML('beforeend', lineRow(p, keys));
      return;
    }
    var rm = e.target.closest && e.target.closest('[data-lrm]');
    if (rm) { var row = rm.closest('[data-lrow]'); if (row && row.parentElement.children.length > 1) row.remove(); return; }
  });
  onClick(function (e) {
    var b = e.target.closest && e.target.closest('[data-mrsave]');
    if (!b) return;
    var wh = (document.getElementById('mr-wh') || {}).value, lines = readLines('mr-lines', ['code', 'qty', 'notes']);
    var e1 = []; if (!wh) e1.push('المخزن');
    if (!(document.getElementById('mr-date') || {}).value) e1.push('التاريخ');
    if (e1.length) { lineMsg('mr-out', missTxt(e1)); return; }
    var le = lineErrs('mr-lines', ['code', 'qty']);
    if (le) { lineMsg('mr-out', le); return; }
    b.disabled = true; lineMsg('mr-out', 'جاري الحفظ...', true);
    window.__sb.rpc('rpc_material_request_save', {
      p_date: (document.getElementById('mr-date') || {}).value,
      p_warehouse_id: wh, p_status: 'مسودة',
      p_notes: (document.getElementById('mr-notes') || {}).value || '', p_lines: lines
    }).then(function (r) {
      b.disabled = false;
      if (r.error) { lineMsg('mr-out', 'مرفوض: ' + r.error.message); return; }
      lineMsg('mr-out', 'تم حفظ الطلب: ' + txt((r.data && (r.data.requestNo || r.data.id)) || ''), true);
      loadMaterialRequests().then(function () { try { openRoute('inv-material-requests'); } catch (err) {} });
    }, function (err) { b.disabled = false; lineMsg('mr-out', 'فشل: ' + (err && err.message ? err.message : err)); });
  });
  onClick(function (e) {
    var b = e.target.closest && e.target.closest('[data-rlsave]');
    if (!b) return;
    var rep = (document.getElementById('rl-rep') || {}).value, wh = (document.getElementById('rl-wh') || {}).value;
    var lines = readLines('rl-lines', ['code', 'qty', 'cost', 'price']);
    var e1 = []; if (!rep) e1.push('المندوب'); if (!wh) e1.push('المخزن');
    if (!(document.getElementById('rl-date') || {}).value) e1.push('تاريخ التحميل');
    if (e1.length) { lineMsg('rl-out', missTxt(e1)); return; }
    var le = lineErrs('rl-lines', ['code', 'qty']);
    if (le) { lineMsg('rl-out', le); return; }
    b.disabled = true; lineMsg('rl-out', 'جاري الترحيل...', true);
    window.__sb.rpc('rpc_rep_load_create', {
      p_rep_id: rep, p_warehouse_id: wh, p_lines: lines,
      p_load_date: (document.getElementById('rl-date') || {}).value,
      p_notes: (document.getElementById('rl-notes') || {}).value || ''
    }).then(function (r) {
      b.disabled = false;
      if (r.error) { lineMsg('rl-out', 'مرفوض: ' + r.error.message); return; }
      lineMsg('rl-out', 'تم التحميل: ' + txt((r.data && (r.data.loadNo || r.data.id)) || ''), true);
    }, function (err) { b.disabled = false; lineMsg('rl-out', 'فشل: ' + (err && err.message ? err.message : err)); });
  });
  onClick(function (e) {
    var b = e.target.closest && e.target.closest('[data-cssave]');
    if (!b) return;
    var rep = (document.getElementById('cs-rep') || {}).value, lines = readLines('cs-lines', ['code', 'qty']);
    var e1 = []; if (!rep) e1.push('المندوب');
    if (!(document.getElementById('cs-date') || {}).value) e1.push('تاريخ التسوية');
    if (e1.length) { lineMsg('cs-out', missTxt(e1)); return; }
    var le = lineErrs('cs-lines', ['code', 'qty']);
    if (le) { lineMsg('cs-out', le); return; }
    b.disabled = true; lineMsg('cs-out', 'جاري الحفظ...', true);
    window.__sb.rpc('rpc_rep_custody_settle', {
      p_rep_id: rep, p_lines: lines,
      p_settle_date: (document.getElementById('cs-date') || {}).value,
      p_notes: (document.getElementById('cs-notes') || {}).value || ''
    }).then(function (r) {
      b.disabled = false;
      if (r.error) { lineMsg('cs-out', 'مرفوض: ' + r.error.message); return; }
      lineMsg('cs-out', 'تم حفظ التسوية', true);
      loadRepCustody().then(function () { try { openRoute('inv-rep-custody'); } catch (err) {} });
    }, function (err) { b.disabled = false; lineMsg('cs-out', 'فشل: ' + (err && err.message ? err.message : err)); });
  });

  /* ---------- الشاشات ---------- */
  var STK = [], SER = [], REORDER = [], BATCH = null;
  function buildScreens() {
    /* الجرد */
    LISTS['inv-stocktake'] = {
      t: 'الجرد', sec: 'المخزون',
      note: 'الجرد بيتفتح على مستودع واحد. عدّ الأصناف وترحيل الفروق بيتم من الشاشة دي.',
      stats: [['layout-list', 'violet', q2(STK.length), 'عمليات جرد']],
      cols: [['رقم المستند', 160], ['المستودع', 170], ['الحالة', 110], ['التاريخ', 140]],
      rows: function () {
        return STK.map(function (r) {
          return ['<bdi dir="ltr">' + txt(r.doc_no || r.id) + '</bdi>', txt(r.warehouse_name), udoc(r.status), sk(r.created_at || r.started_at, arDate(r.created_at || r.started_at))];
        });
      },
      emptyHTML: function () { return '<div class="note">مفيش عمليات جرد على الحي. الجرد بيتفتح على مستودع واحد، ولسه مفيش عملية مفتوحة — أول عملية تتفتح هتظهر هنا.</div>'; }
    };
    /* تسوية المخزون */
    LISTS['inv-adjust'] = {
      t: 'تسوية المخزون', sec: 'المخزون',
      note: 'التسوية بتكتب الرصيد الفعلي للصنف وبتفرق تلقائيًا عن رصيد الدفاتر. عمود «الفرق» محسوب في الواجهة للصفحة الحالية من رصيد الأصناف ورصيد الدفاتر اللي راجعين من الدالة؛ باقي الأرقام من الدالة مباشرة.',
      stats: [['check', 'green', VERIFY.ok ? 'سليم' : 'فيه فروق', 'فحص الأرصدة'], ['banknote', 'violet', n2(VERIFY.stock_value_ledger), 'قيمة المخزون بالدفاتر'], ['boxes', 'blue', n2(VERIFY.stock_value_batches), 'قيمة الدفعات'], ['calculator', 'orange', n2(VERIFY.inventory_gl_balance), 'رصيد حساب المخزون']],
      cols: [['الصنف', 200], ['رصيد الدفاتر', 130], ['رصيد الدفعات', 130], ['الفرق', 110]],
      rows: function () {
        return (BATCH && BATCH.mismatch ? BATCH.mismatch : []).map(function (r) {
          return ['<bdi dir="ltr">' + txt(r.variant_code) + '</bdi>', q2(r.variant_qty), q2(r.ledger_qty), q2(Number(r.variant_qty || 0) - Number(r.ledger_qty || 0))];
        });
      },
      emptyHTML: function () { return '<div class="note">مفيش فروق بين أرصدة الأصناف ودفعاتها. الفحص بيتم تلقائيًا كل مرة تفتح الشاشة — لو ظهر فرق هيتكتب هنا.</div>'; }
    };
    /* الأذون المخزنية */
    PAGES['inv-vouchers'] = {
      t: 'الأذون المخزنية', sec: 'المخزون',
      html: function () {
        return formHead('إذن صرف / استلام مخزني', '') +
          '<div class="grid g2"><div class="card sec"><h4>إذن صرف</h4>' +
          '<div class="cols">' + field('كود الصنف', input('مثال: ITM-001-1', '', 'id="iss-code"'), 1) + field('الكمية', input('0', '', 'id="iss-qty" inputmode="decimal"'), 1) + field('تاريخ الإذن', '<input class="ctl" id="iss-date" type="date" dir="ltr" value="' + localToday() + '">', 1) + '</div>' +
          field('البيان', input('صرف لأمر تشغيل / تالف / هالك', '', 'id="iss-note"')) +
          '<div style="margin-top:14px">' + btn('ترحيل إذن الصرف', 'arrow-up-right', 'p', 'data-xl="issue"') + '</div><div id="iss-out" style="margin-top:10px;font-size:12px"></div></div>' +
          '<div class="card sec"><h4>إذن استلام</h4>' +
          '<div class="cols">' + field('كود الصنف', input('مثال: ITM-001-1', '', 'id="rec-code"'), 1) + field('الكمية', input('0', '', 'id="rec-qty" inputmode="decimal"'), 1) + field('سعر التكلفة', input('0', '', 'id="rec-rate" inputmode="decimal"'), 1) + field('تاريخ الإذن', '<input class="ctl" id="rec-date" type="date" dir="ltr" value="' + localToday() + '">', 1) + '</div>' +
          field('البيان', input('استلام مشتريات / مرتجع عميل', '', 'id="rec-note"')) +
          '<div style="margin-top:14px">' + btn('ترحيل إذن الاستلام', 'arrow-down-right', 'p', 'data-xl="receipt"') + '</div><div id="rec-out" style="margin-top:10px;font-size:12px"></div></div></div>' +
          '<div class="note">الترحيل بيكتب على الحي. مش هيتنفذ غير لما تضغط الزرار بنفسك.</div>';
      }
    };
    /* السيريالات */
    LISTS['inv-serials'] = {
      t: 'السيريالات', sec: 'المخزون',
      stats: [['table', 'violet', q2(SER.length), 'سيريالات']],
      cols: [['السيريال', 180], ['الصنف', 200], ['الحالة', 120], ['المستودع', 150]],
      rows: function () {
        return SER.map(function (r) {
          return ['<bdi dir="ltr">' + txt(r.serial || r.serial_no || r.code) + '</bdi>', txt(r.product_name || r.variant_code), '<span class="tag2 blue">' + txt(r.status) + '</span>', txt(r.warehouse_name)];
        });
      },
      emptyHTML: function () { return '<div class="note">مفيش سيريالات مسجّلة على الحي. السيريال بيتسجّل مع استلام صنف بيتتبّع بسيريال — أول ما يتسجّل هيظهر هنا.</div>'; }
    };
    /* التشغيلات */
    PAGES['inv-batches'] = {
      t: 'التشغيلات', sec: 'المخزون',
      html: function () {
        var rows = (BATCH && BATCH.rows) || [];
        return '<div class="phead"><div class="ptitle"><h2>التشغيلات</h2></div></div>' +
          '<div class="card sec"><div class="cols">' + field('كود الصنف', input('اكتب كود الصنف واضغط بحث', '', 'id="bt-code"'), 1) +
          '<div style="display:flex;align-items:flex-end">' + btn('بحث', 'search', 'p', 'data-xl="batch"') + '</div></div><div id="bt-out" style="margin-top:10px;font-size:12px"></div></div>' +
          '<div class="card sec">' + (rows.length ?
            '<div class="tw"><table style="min-width:620px"><thead><tr><th>الصنف</th><th>المستودع</th><th>تاريخ الاستلام</th><th>الكمية</th><th>المتبقي</th><th>التكلفة</th></tr></thead><tbody>' +
            rows.map(function (r) { return '<tr><td class="k">' + txt(r.product) + '</td><td>' + txt(r.warehouse) + '</td><td>' + arDate(r.received_at) + '</td><td>' + q2(r.quantity_original) + '</td><td>' + q2(r.quantity_remaining) + '</td><td>' + n2(r.unit_cost) + '</td></tr>'; }).join('') +
            '</tbody></table></div>'
            : '<div class="note">اكتب كود صنف فوق عشان تشوف تشغيلاته.</div>') + '</div>';
      }
    };
    /* تنبيهات المخزون */
    LISTS['inv-alerts'] = {
      t: 'تنبيهات المخزون', sec: 'المخزون',
      note: 'الأصناف اللي وصلت لحد الطلب أو عدّته، مرتبة بأكبر نقص.',
      stats: [['circle-alert', 'orange', q2(REORDER.length), 'أصناف تحت حد الطلب']],
      cols: [['الصنف', 220], ['الكود', 150], ['الرصيد', 90], ['حد الطلب', 100], ['النقص', 90], ['المورد', 160]],
      rows: function () {
        return REORDER.map(function (r) {
          return [txt(r.productName), '<bdi dir="ltr">' + txt(r.variantCode) + '</bdi>', q2(r.quantity), q2(r.reorderPoint), q2(r.shortfall), txt(r.supplierName)];
        });
      },
      emptyHTML: function () { return '<div class="note">مفيش صنف تحت حد الطلب دلوقتي — كل الأصناف فوق الحد. لو عايز تغيّر الحد الافتراضي، افتح «إعدادات المخزون».</div>'; }
    };
    /* المستودعات */
    LISTS['inv-warehouses'] = {
      t: 'المستودعات', sec: 'المخزون',
      note: 'كارت «قيمة المخزون» محسوب للصفحة الحالية (المستودعات المعروضة)، مش إجمالي الحي. الإجمالي الكلي هييجي من دالة الداتابيز.',
      stats: [
        ['box', 'violet', q2(WH.length), 'مستودعات'],
        ['building-2', 'blue', q2(WH.filter(function (w) { return String(w.branchType || '') === 'مخزن'; }).length), 'مخازن'],
        ['banknote', 'green', n2(WH.reduce(function (a, w) { return a + Number(w.stockValue || 0); }, 0)) + ' ج.م', 'قيمة المخزون (للصفحة الحالية)']
      ],
      cols: [['الكود', 110], ['الاسم', 180], ['الفرع', 160], ['النوع', 110], ['قيمة المخزون', 130], ['عدد الأصناف', 110], ['مدير المخزن', 140]],
      rows: function () {
        return WH.map(function (w) {
          return ['<bdi dir="ltr">' + txt(w.code) + '</bdi>', txt(w.name), txt(w.branchName), txt(w.branchType), n2(w.stockValue), q2(w.variantsCount), txt(w.managerName)];
        });
      },
      emptyHTML: function () { return '<div class="note">مفيش مستودعات مسجّلة على الحي. أي حركة مخزون محتاجة مستودع، فلازم مستودع واحد على الأقل قبل الأذون وطلبات المواد — أول ما يتسجّل هيظهر هنا.</div>'; }
    };
    /* طلبات المواد */
    LISTS['inv-material-requests'] = {
      t: 'طلبات المواد', sec: 'المخزون', add: 'طلب مواد جديد', addTo: 'inv-material-request-new',
      stats: [
        ['file-text', 'violet', q2(MREQT.count), 'طلبات'],
        ['layout-list', 'blue', q2(MREQT.lines), 'سطور'],
        ['boxes', 'green', q2(MREQT.qty), 'إجمالي الكميات']
      ],
      cols: [['رقم الطلب', 150], ['التاريخ', 130], ['المخزن', 170], ['الحالة', 110], ['عدد السطور', 110], ['إجمالي الكمية', 120], ['ملاحظات', 180]],
      rows: function () {
        return MREQ.map(function (r) {
          return ['<bdi dir="ltr">' + txt(pick(r, ['requestNo', 'request_no', 'doc_no', 'number', 'id'])) + '</bdi>', sk(pick(r, ['requestDate', 'date', 'created_at']), arDate(pick(r, ['requestDate', 'date', 'created_at']))), txt(pick(r, ['warehouseName', 'warehouse_name', 'warehouse'])), udoc(pick(r, ['status'])), q2(pick(r, ['linesCount', 'lines_count'])), q2(pick(r, ['totalQty', 'total_qty'])), txt(pick(r, ['notes']))];
        });
      },
      emptyHTML: function () { return '<div class="note">مفيش طلبات مواد على الحي. أول طلب بيتعمل من زر «طلب مواد جديد».</div>'; }
    };
    PAGES['inv-material-request-new'] = {
      t: 'طلب مواد جديد', sec: 'المخزون', up: 'inv-material-requests',
      html: function () {
        return '<div class="mz"><div class="mz-head"><div style="display:flex;align-items:center;gap:10px"><h2>طلب مواد جديد</h2></div></div>' +
          '<div class="mz-card"><div class="cols" style="--n:3">' +
          field('المخزن', whSelect('mr-wh'), 1) +
          field('التاريخ', '<input class="ctl" id="mr-date" type="date" dir="ltr" value="' + localToday() + '">', 1) +
          field('ملاحظات', input('ملاحظات الطلب', '', 'id="mr-notes"')) +
          '</div>' +
          '<h4 style="margin:18px 0 8px">سطور الطلب</h4>' +
          '<div id="mr-lines">' + lineRow('mr', ['code', 'qty', 'notes']) + '</div>' +
          '<div style="margin-top:10px">' + btn('إضافة سطر', 'plus', 'g', 'data-addline="mr"') + '</div>' +
          '<div style="margin-top:16px;display:flex;gap:10px;align-items:center">' + btn('حفظ الطلب', 'save', 'p', 'data-mrsave="1"') + '<span id="mr-out" style="font-size:12px"></span></div>' +
          '<div class="note" style="margin-top:12px">الحفظ بيتم لما تدوس «حفظ الطلب» بس.</div>' +
          '</div></div>';
      }
    };
    /* تحميل المندوب */
    PAGES['inv-rep-load'] = {
      t: 'تحميل المندوب', sec: 'المخزون',
      html: function () {
        return '<div class="mz"><div class="mz-head"><div style="display:flex;align-items:center;gap:10px"><h2>تحميل مخزون على مندوب</h2></div></div>' +
          '<div class="mz-card"><div class="cols" style="--n:3">' +
          field('المندوب', repSelect('rl-rep'), 1) +
          field('المخزن', whSelect('rl-wh'), 1) +
          field('تاريخ التحميل', '<input class="ctl" id="rl-date" type="date" dir="ltr" value="' + localToday() + '">', 1) +
          field('ملاحظات', input('ملاحظات التحميل', '', 'id="rl-notes"')) +
          '</div>' +
          '<h4 style="margin:18px 0 8px">الأصناف المحمّلة</h4>' +
          '<div id="rl-lines">' + lineRow('rl', ['code', 'qty', 'cost', 'price']) + '</div>' +
          '<div style="margin-top:10px">' + btn('إضافة سطر', 'plus', 'g', 'data-addline="rl"') + '</div>' +
          '<div style="margin-top:16px;display:flex;gap:10px;align-items:center">' + btn('ترحيل التحميل', 'save', 'p', 'data-rlsave="1"') + '<span id="rl-out" style="font-size:12px"></span></div>' +
          '<div class="note" style="margin-top:12px">الترحيل بيمسك مخزون من المستودع ويحطه في عهدة المندوب.</div>' +
          '</div></div>';
      }
    };
    /* تسوية عهدة المناديب */
    LISTS['inv-rep-custody'] = {
      t: 'تسوية عهدة المندوبين', sec: 'المخزون', add: 'تسوية جديدة', addTo: 'inv-rep-custody-new',
      stats: [
        ['users', 'violet', q2(RCUST.count), 'مناديب عليهم عهدة'],
        ['boxes', 'blue', q2(RCUST.qtyLoaded), 'كمية محمّلة'],
        ['circle-check', 'green', q2(RCUST.qtySettled), 'كمية مسوّاة'],
        ['circle-alert', 'orange', q2(RCUST.qtyRemaining), 'كمية متبقية']
      ],
      cols: [['المندوب', 180], ['الكمية المحمّلة', 130], ['المسوّاة', 120], ['المتبقية', 120], ['قيمة المتبقي', 140], ['آخر تحميل', 140]],
      rows: function () {
        return RCROWS.map(function (r) {
          return [txt(pick(r, ['repName', 'rep_name', 'name'])), q2(pick(r, ['qtyLoaded', 'qty_loaded'])), q2(pick(r, ['qtySettled', 'qty_settled'])), q2(pick(r, ['qtyRemaining', 'qty_remaining'])), n2(pick(r, ['valueRemaining', 'value_remaining'])), sk(pick(r, ['lastLoadDate', 'last_load_date', 'loadDate']), arDate(pick(r, ['lastLoadDate', 'last_load_date', 'loadDate'])))];
        });
      },
      emptyHTML: function () { return '<div class="note">مفيش عهد مفتوحة على المناديب دلوقتي. العهدة بتتفتح لما تعمل تحميل مخزون على مندوب من شاشة «تحميل المندوب».</div>'; }
    };
    PAGES['inv-rep-custody-new'] = {
      t: 'تسوية عهدة جديدة', sec: 'المخزون', up: 'inv-rep-custody',
      html: function () {
        return '<div class="mz"><div class="mz-head"><div style="display:flex;align-items:center;gap:10px"><h2>تسوية عهدة مندوب</h2></div></div>' +
          '<div class="mz-card"><div class="cols" style="--n:3">' +
          field('المندوب', repSelect('cs-rep'), 1) +
          field('تاريخ التسوية', '<input class="ctl" id="cs-date" type="date" dir="ltr" value="' + localToday() + '">', 1) +
          field('ملاحظات', input('ملاحظات التسوية', '', 'id="cs-notes"')) +
          '</div>' +
          '<h4 style="margin:18px 0 8px">الأصناف المسوّاة</h4>' +
          '<div id="cs-lines">' + lineRow('cs', ['code', 'qty']) + '</div>' +
          '<div style="margin-top:10px">' + btn('إضافة سطر', 'plus', 'g', 'data-addline="cs"') + '</div>' +
          '<div style="margin-top:16px;display:flex;gap:10px;align-items:center">' + btn('حفظ التسوية', 'save', 'p', 'data-cssave="1"') + '<span id="cs-out" style="font-size:12px"></span></div>' +
          '</div></div>';
      }
    };
    PAGES['inv-settings'] = {
      t: 'إعدادات المخزون', sec: 'المخزون',
      html: function () {
        return '<div class="phead"><div class="ptitle"><h2>إعدادات المخزون</h2></div></div>' +
          '<div class="card sec"><h4>حد الطلب الافتراضي</h4><p class="mut">بيتطبق على كل صنف مالوش حد طلب مخصص.</p>' +
          '<div class="cols">' + field('حد الطلب الافتراضي', input('0', '', 'id="set-low" inputmode="numeric"'), 1) + '</div>' +
          '<div style="margin-top:14px">' + btn('تطبيق على كل الأصناف', 'check', 'p', 'data-xl="apply-low"') + '</div><div id="set-out" style="margin-top:10px;font-size:12px"></div></div>';
      }
    };
  }

  /* ---------- تحميل الشاشات ---------- */
  var LOADERS = {
    'voucher-new': function () { return ACC_OK ? null : loadAccounts(); },
    'inv-warehouses': function () { return loadWarehouses(); },
    'inv-material-requests': function () { return Promise.all([loadMaterialRequests(), WH.length ? null : loadWarehouses()]); },
    'inv-material-request-new': function () { return Promise.all([loadWarehouses()]); },
    'inv-rep-load': function () { return Promise.all([loadWarehouses(), loadReps()]); },
    'inv-rep-custody': function () { return Promise.all([loadRepCustody(), loadReps()]); },
    'inv-rep-custody-new': function () { return Promise.all([loadReps()]); },
    'inv-items': function () { return loadItems().then(itemsList); },
    'inv-stocktake': function () {
      return rpc('rpc_stocktakes_list', { p_limit: 100, p_offset: 0 }, 'الجرد').then(function (d) { STK = (d && d.rows) || []; });
    },
    'inv-adjust': function () {
      return rpc('rpc_verify_stock', {}, 'فحص أرصدة المخزون').then(function (d) {
        VERIFY = d || {};
        BATCH = { mismatch: (d && (d.mismatched_variants || d.rows)) || [] };
      });
    },
    'inv-serials': function () {
      return rpc('rpc_serials_list', { p_limit: 200, p_offset: 0 }, 'السيريالات').then(function (d) { SER = (d && (d.serials || d.rows)) || []; });
    },
    'inv-batches': function () { BATCH = { rows: [] }; },
    'inv-alerts': function () {
      return rpc('rpc_reorder_report', { p_include_all: false }, 'تنبيهات المخزون').then(function (d) {
        REORDER = (d && (d.rows || d.items)) || [];
      });
    }
  };

  /* ---------- الأفعال ---------- */
  function out(id, html) { var e = document.getElementById(id); if (e) e.innerHTML = html; }
  var ACTS = {
    issue: function () {
      var code = ($('#iss-code') || {}).value, qty = ($('#iss-qty') || {}).value, note = ($('#iss-note') || {}).value;
      var miss = [];
      if (!code) miss.push('كود الصنف');
      if (!qty) miss.push('الكمية'); else if (!(Number(qty) > 0)) miss.push('الكمية (لازم أكبر من صفر)');
      if (!($('#iss-date') || {}).value) miss.push('تاريخ الإذن');
      if (miss.length) { out('iss-out', '<span style="color:#a12626">' + missTxt(miss) + '</span>'); return; }
      rpc('rpc_stock_issue', { p_variant_code: code.trim(), p_qty: Number(qty), p_entry_date: ($('#iss-date') || {}).value, p_note: note || '' }, 'إذن صرف').then(function (d) {
        if (!d) { out('iss-out', '<span style="color:#a12626">' + (FAILS.length ? FAILS[FAILS.length - 1].msg : 'فشل') + '</span>'); failPanel(); return; }
        out('iss-out', '<span style="color:#1c7c3c">تم الترحيل: ' + txt(d.code || d.ref) + '</span>');
      });
    },
    receipt: function () {
      var code = ($('#rec-code') || {}).value, qty = ($('#rec-qty') || {}).value, rate = ($('#rec-rate') || {}).value, note = ($('#rec-note') || {}).value;
      var miss = [];
      if (!code) miss.push('كود الصنف');
      if (!qty) miss.push('الكمية'); else if (!(Number(qty) > 0)) miss.push('الكمية (لازم أكبر من صفر)');
      if (!($('#rec-date') || {}).value) miss.push('تاريخ الإذن');
      if (miss.length) { out('rec-out', '<span style="color:#a12626">' + missTxt(miss) + '</span>'); return; }
      rpc('rpc_stock_receipt', { p_variant_code: code.trim(), p_qty: Number(qty), p_rate: Number(rate || 0), p_entry_date: ($('#rec-date') || {}).value, p_note: note || '' }, 'إذن استلام').then(function (d) {
        if (!d) { out('rec-out', '<span style="color:#a12626">' + (FAILS.length ? FAILS[FAILS.length - 1].msg : 'فشل') + '</span>'); failPanel(); return; }
        out('rec-out', '<span style="color:#1c7c3c">تم الترحيل: ' + txt(d.code || d.ref) + '</span>');
      });
    },
    batch: function () {
      var code = ($('#bt-code') || {}).value;
      if (!code) { var o = document.getElementById('bt-out'); if (o) { o.style.color = '#a12626'; o.textContent = 'اكتب كود الصنف الأول'; } return; }
      rpc('rpc_inventory_batches', { p_variant_code: code.trim() }, 'التشغيلات').then(function (d) {
        BATCH = { rows: (d && d.rows) || [] };
        openRoute('inv-batches');
      });
    },
    'apply-low': function () {
      var v = ($('#set-low') || {}).value;
      if (!v || v === '') { out('set-out', '<span style="color:#a12626">' + missTxt(['حد الطلب الافتراضي']) + '</span>'); return; }
      if (!(Number(v) >= 0)) { out('set-out', '<span style="color:#a12626">حد الطلب الافتراضي لازم يكون رقم صفر أو أكبر</span>'); return; }
      rpc('rpc_apply_default_low_stock_threshold', {}, 'حد الطلب الافتراضي').then(function (d) {
        if (!d) { out('set-out', '<span style="color:#a12626">' + (FAILS.length ? FAILS[FAILS.length - 1].msg : 'فشل') + '</span>'); failPanel(); return; }
        out('set-out', '<span style="color:#1c7c3c">تم التطبيق</span>');
      });
    }
  };
  onClick(function (e) {
    var b = e.target.closest('[data-xl]'); if (!b) return;
    e.preventDefault();
    var f = ACTS[b.getAttribute('data-xl')]; if (f) f(b);
  });

  /* ---------- ربط المسارات ---------- */
  function wireRoutes() {
    var inv = {
      'الأصناف': 'inv-items', 'طلبات المواد': 'inv-material-requests', 'الأذون المخزنية': 'inv-vouchers',
      'الجرد': 'inv-stocktake', 'تحميل المندوب': 'inv-rep-load', 'تسوية عهدة المندوبين': 'inv-rep-custody',
      'تسوية المخزون': 'inv-adjust', 'المستودعات': 'inv-warehouses', 'السيريالات': 'inv-serials',
      'التشغيلات': 'inv-batches', 'تنبيهات المخزون': 'inv-alerts', 'إعدادات المخزون': 'inv-settings'
    };
    ROUTES2['المخزون'] = inv;
    CFG2['المخزون'] = 'inv-items';
  }

  var rawOpen = null;
  function wrapOpen() {
    rawOpen = window.openRoute;
    window.openRoute = function (r, title) {
      var load = LOADERS[r];
      var go = function () { try { buildScreens(); } catch (e) {} rawOpen(r, title); setTimeout(failPanel, 30); };
      if (!load) return go();
      var host = $('#screen');
      if (host) { host.hidden = false; host.innerHTML = '<div class="card sec"><p class="mut">جارٍ تحميل البيانات…</p></div>'; }
      var home = $('#home'); if (home) home.hidden = true;
      return Promise.resolve(load()).then(go, function (e) { FAILS.push({ fn: r, label: r, msg: (e && e.message) || String(e) }); go(); });
    };
  }

  /* ---------- لوحة التحكم: أرقام حقيقية بدل الوهمية ---------- */
  function hydrateHome() {
    var to = new Date(), from = new Date(to.getFullYear(), to.getMonth() - 11, 1);
    var iso = function (x) { return x.toISOString().slice(0, 10); };
    var num = function (v) { var n = Number(v); return isNaN(n) ? 0 : n; };
    var zero = function () {
      DATA.fin = { sales: 0, cogs: 0, opex: 0 };
      DATA.counts = { customers: 0, suppliers: 0, items: 0, draftSales: 0, draftBuy: 0, materials: 0 };
      DATA.receivables = 0; DATA.payables = 0; DATA.openOrders = 0;
      DATA.customers = []; DATA.suppliers = []; DATA.overdueSales = []; DATA.overdueBuy = [];
      DATA.sales = DATA.sales.map(function () { return 0; });
      DATA.purchases = DATA.purchases.map(function () { return 0; });
      DATA.aging = { labels: DATA.aging.labels, ar: [0, 0, 0, 0, 0], ap: [0, 0, 0, 0, 0] };
      DATA.cash = []; DATA.expenses = []; DATA.salesGroups = []; DATA.buyGroups = [];
      DATA.salesStatus = []; DATA.buyStatus = [];
      DATA.stock = { value: 0, items: 0, low: 0, out: 0, inQty: DATA.stock.inQty.map(function () { return 0; }), outQty: DATA.stock.outQty.map(function () { return 0; }), warehouses: [], top: [], groups: [] };
    };
    return rpc('rpc_dashboard_summary', { p_from: iso(from), p_to: iso(to) }, 'لوحة التحكم').then(function (d) {
      zero();
      if (!d) return;
      var c = d.counts || {}, sa = d.sales || {};
      DATA.fin = { sales: num(sa.total), cogs: num(sa.cogs), opex: num(d.expenses), gross: (sa.gross_profit != null ? num(sa.gross_profit) : null), net: (d.net_profit != null ? num(d.net_profit) : null) };
      DATA.counts = {
        customers: num(c.customers), suppliers: num(c.suppliers),
        items: num(c.variants || c.products), draftSales: num(c.draft_sales),
        draftBuy: num(c.draft_purchase), materials: 0
      };
      DATA.receivables = num(d.receivables); DATA.payables = num(d.payables);
      DATA.openOrders = num(c.open_orders);
      if (d.cash_total != null) DATA.cash = [['النقدية المتاحة', num(d.cash_total)]];
      if (Array.isArray(d.top_customers) && d.top_customers.length) {
        DATA.customers = d.top_customers.map(function (x) { return [x.name || x.customer_name || '—', num(x.total || x.amount)]; });
      }
      if (Array.isArray(d.overdue_sales)) {
        DATA.overdueSales = d.overdue_sales.map(function (x) { return [x.name || x.customer_name || '—', num(x.total || x.amount), num(x.days)]; });
      }
      if (Array.isArray(d.overdue_purchase)) {
        DATA.overdueBuy = d.overdue_purchase.map(function (x) { return [x.name || x.supplier_name || '—', num(x.total || x.amount), num(x.days)]; });
      }
      if (Array.isArray(d.series) && d.series.length) {
        DATA.sales = d.series.map(function (x) { return num(x.sales); });
        DATA.purchases = d.series.map(function (x) { return num(x.purchases); });
      }
      if (Array.isArray(d.top_products) && d.top_products.length) {
        DATA.stock.top = d.top_products.map(function (x) { return [x.name || x.product_name || '—', num(x.total || x.amount)]; });
      }
    });
  }

  /* ---------- المستخدم ---------- */
  function loadUser() {
    return sb.auth.getUser().then(function (u) {
      var id = u.data && u.data.user && u.data.user.id;
      if (!id) return null;
      return sb.from('profiles').select('full_name,username,role').eq('id', id).single().then(function (p) {
        var prof = p.data || {};
        window.__profile = prof;
        DATA.user = { name: prof.full_name || prof.username || '', company: DATA.user.company };
        return sb.from('settings').select('key,value').then(function (s) {
          var company = '';
          ((s.data) || []).forEach(function (r) { if (/^(companyName|company_name|brandName|company)$/.test(r.key)) company = r.value; });
          if (company) DATA.user.company = company;
        });
      });
    });
  }



  /* ---------- حالة «مفيش بيانات» جوه الرسمة ---------- */

  /* الأرقام المحسوبة في ملف سيف تُحسب مرة واحدة عند البناء، فنعيد ضبطها بعد كل رسم */
  function patchFin() {
    var f = DATA.fin || {}, sales = Number(f.sales) || 0, cogs = Number(f.cogs) || 0, opex = Number(f.opex) || 0;
    var gross = (f.gross != null && !isNaN(Number(f.gross))) ? Number(f.gross) : (sales - cogs);
    var net = (f.net != null && !isNaN(Number(f.net))) ? Number(f.net) : (gross - opex);
    var fm = (window.money || function (v) { return (Number(v) || 0).toFixed(2) + ' ج.م'; });
    Array.prototype.forEach.call(document.querySelectorAll('.card.fin'), function (c) {
      var t = ((c.querySelector('.top span') || {}).textContent || '');
      var v = c.querySelector('.val'); if (!v) return;
      if (t.indexOf('مجمل الربح') >= 0) {
        v.textContent = fm(gross);
        var u = c.querySelector('.under');
        if (u) { if (sales > 0) { u.style.display = ''; var em = u.querySelector('em'); if (em) em.textContent = (gross / sales * 100).toFixed(1) + '% هامش مجمل الربح'; } else { u.style.display = 'none'; } }
      }
    });
    var nb = document.querySelector('.card.net b');
    if (nb) { nb.textContent = fm(net); nb.style.color = net < 0 ? 'var(--red)' : 'var(--green)'; }
  }
  /* ---------- مساعد جاهز (مش مربوط بأي زرار): تغيير حالة قيد ---------- */
  function setJournalStatus(id, status) {
    return window.__sb.rpc('rpc_journal_set_status', { p_id: id, p_status: status });
  }

  /* ---------- التاريخ: عرض عربي + إدخال نصي dd/mm/yyyy ---------- */
  var AR_M = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function arDate(v) {
    if (v == null || v === '') return '';
    var x = String(v).trim();
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(x);
    if (m) return Number(m[3]) + ' ' + AR_M[Number(m[2]) - 1] + ' ' + m[1];
    m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(x);
    if (m) return Number(m[1]) + ' ' + AR_M[Number(m[2]) - 1] + ' ' + m[3];
    return txt(x);
  }
  var ST_AR = { draft: 'مسودة', approved: 'معتمد', cancelled: 'ملغي', posted: 'مرحّل', void: 'ملغي' };
  function jst(r) { var v = String((r && (r.status || r.docStatus || r.documentStatus || r.state)) || '').trim(); return ST_AR[v] || v; }
  function stBadge(v) {
    if (!v) return '<span class="mut">—</span>';
    try { if (typeof st === 'function') return st(v); } catch (e) {}
    return '<span class="tag2 blue">' + txt(v) + '</span>';
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function isoToDmy(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; }
  function dmyToIso(s) {
    s = String(s || '').trim().replace(/[.\-\s]+/g, '/');
    var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s);
    if (!m) return '';
    var d = +m[1], mo = +m[2], y = +m[3];
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return '';
    var t = new Date(y, mo - 1, d);
    if (t.getFullYear() !== y || t.getMonth() !== mo - 1 || t.getDate() !== d) return '';
    return y + '-' + pad2(mo) + '-' + pad2(d);
  }
  function convertDates(root) {
    [].forEach.call((root || document).querySelectorAll('input[type="date"]:not([data-mzd])'), function (inp) {
      inp.setAttribute('data-mzd', '1');
      var t = document.createElement('input');
      t.type = 'text'; t.dir = 'ltr'; t.autocomplete = 'off';
      t.className = (inp.className || 'ctl') + ' mzd-txt';
      t.placeholder = 'dd/mm/yyyy';
      t.setAttribute('inputmode', 'numeric');
      t.value = isoToDmy(inp.value);
      if (inp.id) t.id = inp.id + '-txt';
      inp.style.display = 'none'; inp.tabIndex = -1;
      inp.parentNode.insertBefore(t, inp.nextSibling);
      t.addEventListener('input', function () {
        var iso = dmyToIso(t.value);
        if (iso) { inp.value = iso; inp.dispatchEvent(new Event('change', { bubbles: true })); }
      });
      t.addEventListener('blur', function () {
        var iso = dmyToIso(t.value);
        if (iso) { inp.value = iso; t.value = isoToDmy(iso); }
        else { t.value = isoToDmy(inp.value); }
      });
    });
  }
  function watchDates() {
    try { convertDates(document); } catch (e) {}
    var host = document.getElementById('screen') || document.body;
    if (!host || host.__mzdObs) return;
    var tmr = null;
    var mo = new MutationObserver(function () { clearTimeout(tmr); tmr = setTimeout(function () { try { convertDates(document); } catch (e) {} }, 40); });
    mo.observe(host, { childList: true, subtree: true });
    host.__mzdObs = mo;
  }

  /* ---------- قائمة التقارير في السايدبار ---------- */
  function wireReports() {
    try { if (typeof ROUTES2 !== 'undefined') ROUTES2['التقارير'] = { 'ميزان المراجعة': 'trial-balance', 'قائمة الدخل': 'income-statement' }; } catch (e) {}
  }

  function wrapShow() {
    if (typeof window.show !== 'function' || window.show.__wrapped) return;
    var orig = window.show;
    window.show = function () {
      var r = orig.apply(this, arguments);
      setTimeout(function () { try { patchFin(); markEmptyCharts(); } catch (e) {} try { watchDates(); } catch (e) {} }, 30);
      return r;
    };
    window.show.__wrapped = true;
  }

  function markEmptyCharts() {
    if (typeof charts === 'undefined' || !Array.isArray(charts)) return;
    [].forEach.call(document.querySelectorAll('[data-chart]'), function (p) {
      var c = charts[p.getAttribute('data-chart')]; if (!c || !c[1]) return;
      var o = c[1], zero = false;
      if (Array.isArray(o.items)) zero = o.items.every(function (i) { return !Number(i[1]); });
      else if (Array.isArray(o.series)) zero = o.series.every(function (s) { return (s.v || []).every(function (v) { return !Number(v); }); });
      p.classList.toggle('empty-plot', zero);
      var has = p.querySelector('.no-data');
      if (zero && !has) p.insertAdjacentHTML('beforeend', '<div class="no-data">مفيش بيانات للفترة دي</div>');
      if (!zero && has) has.remove();
    });
  }

  /* ---------- اسم المستخدم والشركة في الشيل ---------- */
  function paintUser() {
    var nm = (DATA.user && DATA.user.name) || '', co = (DATA.user && DATA.user.company) || '';
    [].forEach.call(document.querySelectorAll('h1,h2,h3'), function (el) {
      if (nm && el.textContent.indexOf('صباح الخير') === 0) el.textContent = 'صباح الخير، ' + nm;
    });
    [].forEach.call(document.querySelectorAll('span,div,b,small'), function (el) {
      if (co && el.children.length === 0 && el.textContent.trim() === 'اسم الشركة') el.textContent = co;
    });
  }

  /* ---------- بوابة الدخول ---------- */
  function gate(msg) {
    if (document.getElementById('xl-gate')) return;
    var el = document.createElement('div');
    el.id = 'xl-gate';
    el.setAttribute('dir', 'rtl');
    el.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:#f4f6fb;padding:20px;font-family:inherit';
    el.innerHTML = '<div class="card" style="width:min(392px,100%);padding:26px 24px;display:flex;flex-direction:column;gap:14px">' +
      '<div style="display:flex;align-items:center;gap:11px"><span style="width:40px;height:40px;border-radius:12px;background:#2f5bd7;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px">ERP</span>' +
      '<div><div style="font-size:15px;font-weight:700">تسجيل الدخول</div><div class="mut" style="font-size:11px">' + (msg || 'ادخل ببيانات حسابك لعرض بيانات شركتك.') + '</div></div></div>' +
      '<div class="field2"><label for="xl-u">اسم المستخدم</label><input class="ctl" id="xl-u" autocomplete="username" placeholder="saif"></div>' +
      '<div class="field2"><label for="xl-p">كلمة المرور</label><input class="ctl" id="xl-p" type="password" autocomplete="current-password" placeholder="••••••••"></div>' +
      '<div id="xl-err" style="color:#a12626;font-size:11px;min-height:14px"></div>' +
      '<button class="b p" id="xl-go" style="height:36px">دخول</button></div>';
    document.body.appendChild(el);
    var go = function () {
      var u = $('#xl-u').value.trim(), p = $('#xl-p').value;
      if (!u || !p) { $('#xl-err').textContent = 'اكتب اليوزر وكلمة المرور'; return; }
      $('#xl-go').disabled = true; $('#xl-err').textContent = '';
      var email = u.indexOf('@') > 0 ? u : u + '@erp-pro.local';
      sb.auth.signInWithPassword({ email: email, password: p }).then(function (r) {
        if (r.error) {
          return sb.rpc('rpc_get_email_by_username', { p_username: u }).then(function (lk) {
            if (!lk.error && lk.data) return sb.auth.signInWithPassword({ email: lk.data, password: p });
            return r;
          });
        }
        return r;
      }).then(function (r) {
        if (r && r.error) { $('#xl-err').textContent = 'اليوزر أو كلمة المرور غلط'; $('#xl-go').disabled = false; return; }
        el.remove(); boot();
      });
    };
    $('#xl-go').onclick = go;
    $('#xl-p').addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
  }

  /* ---------- الإقلاع ---------- */
  var started = false;
  function boot() {
    sb.auth.getSession().then(function (s) {
      if (!s.data || !s.data.session) { gate(); return; }
      if (started) return; started = true;
      buildScreens(); buildBuy(); buildFin(); buildCash(); buildJrn(); buildVoucherForm(); buildTb(); buildIs(); wireReports(); wireRoutes();
      Promise.resolve().then(loadUser).then(loadAccounts).then(hydrateHome).then(loadPurch).then(loadFin).then(loadCash).then(loadJrn).then(function () { return tbLoad(tbMonthStart(), tbToday()); }).then(function () {
        try { if (typeof show === 'function') show(typeof current === 'string' ? current : 'overview'); } catch (e) { console.warn('home rerender', e); }
        paintUser();
        try { if (typeof draw === 'function') draw(); } catch (e) {}
        try { buildBuy(); buildFin(); buildCash(); buildJrn(); buildTb(); buildIs(); } catch (e) {}
        markEmptyCharts();
        patchFin();
        failPanel();
        window.__liveOk = true;
      });
    });
  }

  /* ترتيب الأعمدة: الأرقام والمبالغ تترتب رقميًا مش كنص */
  function installSort() {
    try {
      if (typeof window.visibleRows !== 'function') return;
      if (typeof L === 'undefined' || typeof plain !== 'function') return;
      var cellNum = function (v) {
        var t = String(v).trim();
        if (!/^-?[\d,]+(\.\d+)?\s*(ج\.م)?$/.test(t)) return null;
        var n = Number(t.replace(/,/g, '').replace(/\s*ج\.م$/, ''));
        return isNaN(n) ? null : n;
      };
      var sortKey = function (html) {
        var m = /data-k="([^"]*)"/.exec(String(html));
        return m ? m[1] : plain(html);
      };
      window.visibleRows = function () {
        var rows = L.rows.map(function (cells, id) { return { cells: cells, id: id }; });
        if (L.q) rows = rows.filter(function (x) { return x.cells.some(function (c) { return plain(c).indexOf(L.q) >= 0; }); });
        if (L.pill) rows = rows.filter(function (x) { return (L.d.pillCol != null && plain(x.cells[L.d.pillCol]) === L.pill) || (L.pill === 'نقطة بيع' && plain(x.cells[3]) === L.pill); });
        if (L.sort != null) rows.sort(function (a, b) {
          var x = sortKey(a.cells[L.sort]), y = sortKey(b.cells[L.sort]);
          var blank = function (v) { return v === '' || v === '—' || v === '-' || v === 'null' || v === 'undefined'; };
          if (blank(x) !== blank(y)) return (blank(x) ? 1 : -1) * L.dir;
          var nx = cellNum(x), ny = cellNum(y);
          if (nx != null && ny != null) return (nx - ny) * L.dir;
          return x.localeCompare(y, 'ar', { numeric: true }) * L.dir;
        });
        return rows;
      };
    } catch (e) { console.warn('sort patch', e); }
  }

  function init() {
    try { wrapOpen(); } catch (e) {}
    try { installSort(); } catch (e) {}
    try { wrapShow(); } catch (e) { console.warn('openRoute wrap failed', e); }
    try { watchDates(); } catch (e) {}
    boot();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

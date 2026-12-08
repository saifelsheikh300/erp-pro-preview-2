/* ============================================================
   mods219.js — شاشات الموديولات اللي المنطق بتاعها جاهز على الداتابيز:
   المشاريع · الأصول · فئات الأصول · الموظفون · العملاء المحتملون
   قايمة بتصميم الشاشة نفسه (بحث + ترقيم على السيرفر)، حالة فاضية مصممة،
   وكارت خطأ بالرسالة الحرفية من السيرفر.
   الأعمدة بتتبني من صفوف الدالة الحقيقية — مفيش أعمدة ولا صفوف مخترعة.
   ============================================================ */
(function () {
  'use strict';

  var SCREENS = {
    'projects': { rpc: 'rpc_projects_list', t: 'المشاريع', sec: 'المشاريع', icon: 'folder-kanban', emptyT: 'لا توجد مشاريع', emptyD: 'مفيش مشاريع متسجلة لسه. أول مشروع هيتضاف هيظهر هنا.' },
    'assets': { rpc: 'rpc_assets_list', t: 'الأصول', sec: 'الأصول', icon: 'landmark', emptyT: 'لا توجد أصول', emptyD: 'مفيش أصول متسجلة لسه. أول أصل هيتضاف هيظهر هنا.' },
    'asset-categories': { rpc: 'rpc_asset_categories_list', t: 'فئات الأصول', sec: 'الأصول', icon: 'boxes', emptyT: 'لا توجد فئات أصول', emptyD: 'مفيش فئات أصول متسجلة لسه.' },
    'employees': { rpc: 'rpc_employees_list', t: 'الموظفون', sec: 'الموارد البشرية', icon: 'user-cog', emptyT: 'لا يوجد موظفون', emptyD: 'مفيش موظفين متسجلين لسه.' },
    'crm-leads': { rpc: 'rpc_crm_leads_list', t: 'العملاء المحتملون', sec: 'إدارة العملاء', icon: 'target', emptyT: 'لا يوجد عملاء محتملون', emptyD: 'مفيش عملاء محتملين متسجلين لسه.' }
  };

  // تسميات عربية للحقول الشائعة؛ أي حقل مش معروف بيظهر باسمه زي ما الدالة رجّعته
  var LABELS = {
    id: 'المعرف', code: 'الكود', name: 'الاسم', title: 'العنوان', description: 'الوصف',
    status: 'الحالة', type: 'النوع', category: 'الفئة', category_name: 'الفئة',
    customer_name: 'العميل', customer: 'العميل', supplier_name: 'المورد',
    project_name: 'المشروع', employee_name: 'الموظف', employee: 'الموظف',
    start_date: 'تاريخ البداية', end_date: 'تاريخ النهاية', due_date: 'تاريخ الاستحقاق',
    created_at: 'تاريخ الإنشاء', updated_at: 'آخر تحديث', date: 'التاريخ',
    budget: 'الميزانية', cost: 'التكلفة', amount: 'المبلغ', total: 'الإجمالي',
    progress: 'نسبة الإنجاز', priority: 'الأولوية', manager: 'المدير',
    email: 'البريد الإلكتروني', phone: 'الهاتف', mobile: 'الموبايل',
    department: 'القسم', designation: 'المسمى الوظيفي', branch: 'الفرع',
    salary: 'الراتب', hire_date: 'تاريخ التعيين', is_active: 'مفعّل',
    company: 'الشركة', source: 'المصدر', stage: 'المرحلة', value: 'القيمة',
    assigned_to: 'مسند إلى', owner: 'المسؤول', notes: 'ملاحظات',
    purchase_date: 'تاريخ الشراء', purchase_cost: 'قيمة الشراء',
    current_value: 'القيمة الحالية', depreciation: 'الإهلاك',
    location: 'الموقع', serial: 'السيريال', asset_code: 'كود الأصل',
    parent: 'الأب', parent_name: 'الأب', rate: 'المعدل', quantity: 'الكمية'
  };

  var ST = {};
  function st(key) {
    if (!ST[key]) ST[key] = { page: 1, size: 20, search: '', total: 0, rows: [], keys: [], err: null, busy: false };
    return ST[key];
  }
  function label(k) { return LABELS[k] || k; }
  function esc(v) {
    return String(v === null || v === undefined ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function fmt(v) {
    if (v === null || v === undefined || v === '') return '—';
    if (typeof v === 'boolean') return v ? '✓' : '○';
    if (typeof v === 'object') return '—';
    return esc(v);
  }
  function num(v) {
    if (typeof v === 'number') return v.toLocaleString('en-US');
    return v;
  }

  function emptyCard(d) {
    return '<div class="card" style="text-align:center;padding:44px 16px">' +
      '<div style="width:46px;height:46px;border-radius:12px;background:#f4f4f7;display:inline-flex;align-items:center;justify-content:center;margin-bottom:12px">' +
      icon(d.icon || 'inbox', 20) + '</div>' +
      '<div style="font-size:13.5px;font-weight:600;margin-bottom:4px">' + esc(d.emptyT) + '</div>' +
      '<div class="mut" style="font-size:11.5px">' + esc(d.emptyD) + '</div></div>';
  }

  function html(key) {
    var d = SCREENS[key], s = st(key);
    return '<div class="phead"><div class="ptitle"><h2>' + esc(d.t) + '</h2>' +
      '<span class="count">' + s.total + '</span></div>' +
      '<div class="acts">' + btn('تحديث', 'rotate-ccw', 'g', 'data-m219="reload"') + '</div></div>' +
      '<div class="bar2"><div class="sbox">' + icon('search', 14) +
      '<input id="m219q" placeholder="بحث..." aria-label="بحث" value="' + esc(s.search) + '"></div></div>' +
      '<div id="m219tbl"></div>';
  }

  function tableHtml(key) {
    var d = SCREENS[key], s = st(key);
    if (s.err) {
      return '<div class="card" style="border-color:#e7b7b7;background:#fff6f6;color:#a01b1b;padding:12px;font-size:12.5px">' +
        'تعذّر تحميل البيانات: ' + esc(s.err) + '</div>';
    }
    if (!s.rows.length) return emptyCard(d);

    var cols = s.keys.filter(function (k) { return k !== 'id'; });
    var pages = Math.max(1, Math.ceil(s.total / s.size));
    var from = (s.page - 1) * s.size;
    var shown = Math.min(s.size, Math.max(0, s.total - from));
    var head = '<th class="ck"><input type="checkbox" aria-label="تحديد الكل"></th>' +
      cols.map(function (k) { return '<th>' + esc(label(k)) + '</th>'; }).join('');
    var body = s.rows.map(function (r) {
      return '<tr>' + '<td class="ck"><input type="checkbox" aria-label="تحديد"></td>' +
        cols.map(function (k, i) {
          var v = r[k];
          var isNum = typeof v === 'number';
          return '<td class="' + (i === 0 ? 'k' : '') + '"' + (isNum ? ' dir="ltr" style="text-align:right"' : '') + '>' + (isNum ? num(v) : fmt(v)) + '</td>';
        }).join('') + '</tr>';
    }).join('');

    return '<div class="tw"><table style="min-width:100%"><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table></div>' +
      '<div class="pager" style="margin-top:10px"><span>' +
      (s.total ? 'عرض <bdi dir="ltr">' + (from + 1) + '–' + (from + shown) + '</bdi> من ' + s.total : '0') +
      '</span><span class="acts">' +
      btn('السابق', 'chevron-right', '', 'data-m219="prev"' + (s.page <= 1 ? ' disabled' : '')) +
      btn('التالي', 'chevron-left', '', 'data-m219="next"' + (s.page >= pages ? ' disabled' : '')) +
      '</span></div>';
  }

  function paint(key) {
    var t = document.getElementById('m219tbl');
    if (t) t.innerHTML = tableHtml(key);
    var c = document.querySelector('#screen .ptitle .count');
    if (c) c.textContent = String(st(key).total);
  }

  async function load(key) {
    var s = st(key);
    if (s.busy) return;
    s.busy = true;
    try {
      var args = { p_page: s.page, p_size: s.size };
      if (s.search) args.p_search = s.search;
      var r = await window.__sb.rpc(SCREENS[key].rpc, args);
      if (r.error) { s.err = r.error.message; s.rows = []; s.total = 0; }
      else {
        s.err = null;
        s.rows = (r.data && r.data.rows) || [];
        s.total = (r.data && r.data.total) || 0;
        if (s.rows.length) {
          var k = Object.keys(s.rows[0]);
          s.keys = k;
        }
      }
    } catch (e) {
      s.err = (e && e.message) || String(e);
      s.rows = []; s.total = 0;
    } finally { s.busy = false; }
    paint(key);
  }

  function show(key) {
    var d = SCREENS[key], s = st(key);
    if (typeof ROUTE !== 'undefined') { try { ROUTE = key; } catch (e) { } }
    var scr = document.getElementById('screen');
    if (!scr) return;
    scr.innerHTML = html(key);
    paint(key);
    var q = document.getElementById('m219q');
    if (q) {
      var tm = null;
      q.addEventListener('input', function () {
        clearTimeout(tm);
        tm = setTimeout(function () {
          s.search = q.value.trim(); s.page = 1; load(key);
        }, 350);
      });
      q.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); clearTimeout(tm); s.search = q.value.trim(); s.page = 1; load(key); }
      });
    }
    scr.querySelectorAll('[data-m219]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.getAttribute('data-m219');
        if (a === 'reload') return load(key);
        var pages = Math.max(1, Math.ceil(s.total / s.size));
        if (a === 'prev' && s.page > 1) { s.page--; load(key); }
        if (a === 'next' && s.page < pages) { s.page++; load(key); }
      });
    });
    load(key);
  }

  // عناوين السايدبار اللي بتفتح شاشات الموديولات (كانت بتضرب توست «لسه مش مبني»)
  var LABEL2KEY = {
    'المشاريع': 'projects',
    'الأصول': 'assets',
    'فئات الأصول': 'asset-categories',
    'الموظفون': 'employees',
    'العملاء المحتملون': 'crm-leads'
  };

  function install() {
    if (window.__mods219) return;
    window.__mods219 = true;
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button[data-todo]');
      if (!b) return;
      var key = LABEL2KEY[(b.textContent || '').trim()];
      if (!key) return;
      e.preventDefault();
      e.stopPropagation();
      show(key);
    }, true);
    window.__mods219show = show;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(install, 1400); });
  else setTimeout(install, 1400);
  setTimeout(install, 3200);
})();

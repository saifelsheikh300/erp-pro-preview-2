/* ============================================================
   mods219.js — شاشات الموديولات على دوال الداتابيز الحقيقية
   المشاريع · الأصول · فئات الأصول · الموظفون · هيكل الرواتب · مكونات الرواتب
   · فحوصات الجودة · قوالب الجودة · معايير الجودة · العملاء المحتملون
   الأعمدة والبارامترات مأخوذة بالحرف من API_CONTRACT.txt.
   البحث والفلترة والترقيم بيتبعتوا للدالة (p_search / p_status / p_page / p_size).
   ============================================================ */
(function () {
  'use strict';

  var TAGS = {
    'مخطط': 'blue', 'قيد التنفيذ': 'violet', 'متوقف': 'orange', 'منتهي': 'green', 'ملغي': 'red',
    'قيد الاستخدام': 'green', 'موقوف': 'orange', 'مباع': 'blue', 'مشطوب': 'red',
    'بانتظار': 'orange', 'مفتوح': 'blue', 'مغلق': 'green', 'جديد': 'blue', 'مؤهل': 'green', 'مرفوض': 'red',
    'نشط': 'green', 'غير نشط': 'red', 'مفعّل': 'green', 'معطّل': 'red', 'مكتمل': 'green'
  };

  var MODULES = {
    'projects': {
      rpc: 'rpc_projects_list', t: 'المشاريع', icon: 'folder-kanban',
      emptyT: 'لا توجد مشاريع', emptyD: 'مفيش مشاريع متسجلة لسه. أول مشروع هيتضاف هيظهر هنا.',
      cols: [['code', 'الكود'], ['name', 'اسم المشروع'], ['customerName', 'العميل'], ['managerName', 'المدير'],
      ['startDate', 'البداية'], ['endDate', 'النهاية'], ['status', 'الحالة', 'tag'], ['budget', 'الميزانية', 'money'],
      ['contractValue', 'قيمة العقد', 'money'], ['progressPct', 'الإنجاز', 'pct'], ['tasksDone', 'مهام منتهية', 'int'],
      ['tasksCount', 'إجمالي المهام', 'int']],
      status: ['مخطط', 'قيد التنفيذ', 'متوقف', 'منتهي', 'ملغي'],
      totals: [['projects', 'إجمالي المشاريع'], ['active', 'المشاريع النشطة'], ['budget_total', 'إجمالي الميزانيات', 'money'], ['contract_total', 'إجمالي العقود', 'money']],
      links: [['المهام', 'project-tasks']]
    },
    'assets': {
      rpc: 'rpc_assets_list', t: 'الأصول', icon: 'landmark',
      emptyT: 'لا توجد أصول', emptyD: 'مفيش أصول متسجلة لسه. أول أصل هيتضاف هيظهر هنا.',
      cols: [['code', 'الكود'], ['name', 'اسم الأصل'], ['categoryName', 'الفئة'], ['location', 'الموقع'],
      ['cost', 'قيمة الشراء', 'money'], ['accumulated', 'مجمع الإهلاك', 'money'], ['netBookValue', 'القيمة الدفترية', 'money'],
      ['acquiredAt', 'تاريخ الشراء'], ['status', 'الحالة', 'tag']],
      status: ['قيد الاستخدام', 'موقوف', 'مباع', 'مشطوب'],
      totals: [['assets', 'إجمالي الأصول'], ['cost_total', 'إجمالي التكلفة', 'money'], ['accumulated_total', 'مجمع الإهلاك', 'money'], ['net_book_value', 'القيمة الدفترية', 'money']],
      links: [['فئات الأصول', 'asset-categories']]
    },
    'asset-categories': {
      rpc: 'rpc_asset_categories_list', t: 'فئات الأصول', icon: 'boxes',
      emptyT: 'لا توجد فئات أصول', emptyD: 'مفيش فئات أصول متسجلة لسه.',
      cols: [['code', 'الكود'], ['name', 'اسم الفئة'], ['usefulLifeMonths', 'العمر (شهور)', 'int'],
      ['depreciationMethod', 'طريقة الإهلاك'], ['assetsCount', 'عدد الأصول', 'int'], ['notes', 'ملاحظات']],
      totals: [['categories', 'الفئات'], ['assets', 'الأصول']]
    },
    'employees': {
      rpc: 'rpc_employees_list', t: 'الموظفون', icon: 'user-cog',
      emptyT: 'لا يوجد موظفون', emptyD: 'مفيش موظفين متسجلين لسه.',
      cols: [['name', 'الاسم'], ['jobTitle', 'المسمى الوظيفي'], ['departmentName', 'القسم'], ['gradeName', 'الدرجة'],
      ['baseSalary', 'الراتب الأساسي', 'money'], ['phone', 'الهاتف'], ['hiredAt', 'تاريخ التعيين'], ['status', 'الحالة', 'tag']],
      totals: [['employees', 'إجمالي الموظفين'], ['active', 'الموظفون النشطون'], ['base_salary_total', 'إجمالي الرواتب', 'money']]
    },
    'payroll-structures': {
      rpc: 'rpc_salary_structures_list', t: 'هياكل الرواتب', icon: 'calculator',
      emptyT: 'لا توجد هياكل رواتب', emptyD: 'مفيش هياكل رواتب متسجلة لسه.',
      cols: [['code', 'الكود'], ['name', 'الاسم'], ['isActive', 'مفعّل', 'bool'], ['lines', 'عدد البنود', 'int']],
      totals: [['structures', 'الهياكل']]
    },
    'payroll-components': {
      rpc: 'rpc_salary_components_list', t: 'مكونات الرواتب', icon: 'sliders-horizontal',
      emptyT: 'لا توجد مكونات رواتب', emptyD: 'مفيش مكونات رواتب متسجلة لسه.',
      cols: [['code', 'الكود'], ['name', 'الاسم'], ['type', 'النوع'], ['account', 'الحساب'], ['isStatutory', 'قانوني', 'bool']],
      totals: [['components', 'المكونات']]
    },
    'qm-inspections': {
      rpc: 'rpc_qm_inspections_list', t: 'فحوصات الجودة', icon: 'shield-check',
      emptyT: 'لا توجد فحوصات جودة', emptyD: 'مفيش فحوصات جودة متسجلة لسه.',
      cols: [['number', 'الرقم'], ['templateName', 'القالب'], ['referenceType', 'نوع المرجع'], ['referenceName', 'المرجع'],
      ['reportDate', 'تاريخ التقرير'], ['sampleSize', 'حجم العينة', 'int'], ['readings', 'القراءات', 'int'], ['status', 'الحالة', 'tag']],
      status: ['جديد', 'قيد التنفيذ', 'مكتمل', 'ملغي'],
      totals: [['inspections', 'الفحوصات']],
      links: [['قوالب الجودة', 'qm-templates'], ['معايير الجودة', 'qm-parameters']]
    },
    'qm-templates': {
      rpc: 'rpc_qm_templates_list', t: 'قوالب الجودة', icon: 'file-chart-column',
      emptyT: 'لا توجد قوالب جودة', emptyD: 'مفيش قوالب جودة متسجلة لسه.',
      cols: [['name', 'اسم القالب'], ['itemName', 'الصنف'], ['lines', 'عدد البنود', 'int']],
      totals: [['templates', 'القوالب']]
    },
    'qm-parameters': {
      rpc: 'rpc_qm_parameters_list', t: 'معايير الجودة', icon: 'sliders-horizontal',
      emptyT: 'لا توجد معايير جودة', emptyD: 'مفيش معايير جودة متسجلة لسه.',
      cols: [['name', 'اسم المعيار'], ['notes', 'ملاحظات']],
      totals: [['parameters', 'المعايير']]
    },
    'crm-leads': {
      rpc: 'rpc_crm_leads_list', t: 'العملاء المحتملون', icon: 'target',
      emptyT: 'لا يوجد عملاء محتملون', emptyD: 'مفيش عملاء محتملين متسجلين لسه.',
      cols: [['number', 'الرقم'], ['personName', 'الاسم'], ['organizationName', 'الجهة'], ['email', 'البريد'],
      ['phone', 'الهاتف'], ['type', 'النوع'], ['source', 'المصدر'], ['status', 'الحالة', 'tag']]
    }
  };

  var ST = {};
  function st(k) {
    if (!ST[k]) ST[k] = { page: 1, size: 25, search: '', status: '', total: 0, rows: [], totals: {}, err: null, busy: false };
    return ST[k];
  }
  function esc(v) {
    return String(v === null || v === undefined ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function money(v) {
    var n = Number(v || 0);
    if (typeof egp === 'function') return egp(n);
    return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ج.م';
  }
  function fmtCell(v, type) {
    if (type === 'bool') return v ? '✓' : '○';
    if (v === null || v === undefined || v === '') return '—';
    if (type === 'money') return money(v);
    if (type === 'pct') return Number(v || 0) + '%';
    if (type === 'int') return Number(v || 0).toLocaleString('en-US');
    if (typeof v === 'object') return '—';
    return esc(v);
  }

  function statCards(m) {
    var s = st(m.rpc);
    if (!m.totals || !s.totals) return '';
    return '<div class="stats">' + m.totals.map(function (t) {
      var v = s.totals[t[0]];
      var val = t[2] === 'money' ? money(v) : Number(v || 0).toLocaleString('en-US');
      return '<div class="card stat"><span class="chip violet">' + icon(m.icon || 'boxes', 13) + '</span><b>' + val + '</b><span class="l">' + esc(t[1]) + '</span></div>';
    }).join('') + '</div>';
  }

  function tableHtml(key) {
    var m = MODULES[key], s = st(key);
    if (s.err) {
      return '<div class="card" style="border-color:#e7b7b7;background:#fff6f6;color:#a01b1b;padding:12px;font-size:12.5px">تعذّر تحميل البيانات: ' + esc(s.err) + '</div>';
    }
    if (!s.rows.length) {
      return '<div class="card" style="text-align:center;padding:44px 16px">' +
        '<div style="width:46px;height:46px;border-radius:12px;background:#f4f4f7;display:inline-flex;align-items:center;justify-content:center;margin-bottom:12px">' + icon(m.icon || 'inbox', 20) + '</div>' +
        '<div style="font-size:13.5px;font-weight:600;margin-bottom:4px">' + esc(m.emptyT) + '</div>' +
        '<div class="mut" style="font-size:11.5px">' + esc(m.emptyD) + '</div></div>';
    }
    var pages = Math.max(1, Math.ceil(s.total / s.size));
    var from = (s.page - 1) * s.size;
    var shown = Math.min(s.size, Math.max(0, s.total - from));
    var head = '<th class="ck"><input type="checkbox" aria-label="تحديد الكل"></th>' +
      m.cols.map(function (c) { return '<th>' + esc(c[1]) + '</th>'; }).join('');
    var body = s.rows.map(function (r) {
      return '<tr><td class="ck"><input type="checkbox" aria-label="تحديد"></td>' + m.cols.map(function (c, i) {
        var v = r[c[0]], type = c[2];
        var inner = type === 'tag'
          ? '<span class="tag2 ' + (TAGS[v] || 'blue') + '">' + esc(v || '—') + '</span>'
          : fmtCell(v, type);
        var numeric = type === 'money' || type === 'int' || type === 'pct';
        return '<td class="' + (i === 0 ? 'k' : '') + '"' + (numeric ? ' dir="ltr" style="text-align:right"' : '') + '>' + inner + '</td>';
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

  function html(key) {
    var m = MODULES[key], s = st(key);
    var pills = (m.status || []).length
      ? '<div class="pills">' + ['الكل'].concat(m.status).map(function (v) {
        return '<button data-m219st="' + esc(v) + '" class="' + ((s.status || 'الكل') === v ? 'on' : '') + '">' + esc(v) + '</button>';
      }).join('') + '</div>' : '';
    var links = (m.links || []).map(function (l) {
      return btn(l[0], 'arrow-left', 'g', 'data-m219go="' + l[1] + '"');
    }).join('');
    return '<div class="phead"><div class="ptitle"><h2>' + esc(m.t) + '</h2><span class="count">' + s.total + '</span></div>' +
      '<div class="acts">' + links + btn('تحديث', 'rotate-ccw', 'g', 'data-m219="reload"') + '</div></div>' +
      statCards(m) +
      '<div class="bar2"><div class="sbox">' + icon('search', 14) +
      '<input id="m219q" placeholder="بحث..." aria-label="بحث" value="' + esc(s.search) + '"></div></div>' +
      pills + '<div id="m219tbl"></div>';
  }

  function paint(key) {
    var m = MODULES[key], s = st(key);
    var host = document.getElementById('m219wrap');
    if (!host) return;
    host.innerHTML = '<div id="m219stats">' + statCards(m) + '</div>' + tableHtml(key);
    var c = document.querySelector('#screen .ptitle .count');
    if (c) c.textContent = String(s.total);
    host.querySelectorAll('[data-m219]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.getAttribute('data-m219');
        var pages = Math.max(1, Math.ceil(s.total / s.size));
        if (a === 'reload') load(key);
        if (a === 'prev' && s.page > 1) { s.page--; load(key); }
        if (a === 'next' && s.page < pages) { s.page++; load(key); }
      });
    });
  }

  async function load(key) {
    var m = MODULES[key], s = st(key);
    if (s.busy) return;
    s.busy = true;
    try {
      var args = { p_page: s.page, p_size: s.size };
      if (s.search) args.p_search = s.search;
      if (s.status && s.status !== 'الكل') args.p_status = s.status;
      var r = await window.__sb.rpc(m.rpc, args);
      if (r.error) { s.err = r.error.message; s.rows = []; s.total = 0; s.totals = {}; }
      else {
        s.err = null;
        s.rows = (r.data && r.data.rows) || [];
        s.total = (r.data && r.data.total) || 0;
        s.totals = (r.data && r.data.totals) || {};
      }
    } catch (e) { s.err = (e && e.message) || String(e); s.rows = []; s.total = 0; }
    finally { s.busy = false; }
    paint(key);
  }

  function show(key) {
    var m = MODULES[key];
    if (!m) return;
    var s = st(key);
    var scr = document.getElementById('screen');
    if (!scr) return;
    scr.innerHTML = html(key) + '<div id="m219wrap"></div>';
    paint(key);
    var q = document.getElementById('m219q');
    if (q) {
      var tm = null;
      q.addEventListener('input', function () {
        clearTimeout(tm);
        tm = setTimeout(function () { s.search = q.value.trim(); s.page = 1; load(key); }, 350);
      });
      q.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); clearTimeout(tm); s.search = q.value.trim(); s.page = 1; load(key); }
      });
    }
    scr.querySelectorAll('[data-m219st]').forEach(function (b) {
      b.addEventListener('click', function () {
        scr.querySelectorAll('[data-m219st]').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        s.status = b.getAttribute('data-m219st'); s.page = 1; load(key);
      });
    });
    scr.querySelectorAll('[data-m219go]').forEach(function (b) {
      b.addEventListener('click', function () { show(b.getAttribute('data-m219go')); });
    });
    load(key);
  }

  var LABEL2KEY = {
    'المشاريع': 'projects',
    'الأصول': 'assets',
    'الموظفون': 'employees',
    'مسيرات الرواتب': 'payroll-structures',
    'الجودة': 'qm-inspections', 'الجودة*': 'qm-inspections',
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

/* mods219c.js — الجودة: الفحوصات وقوالب الفحص والمعايير وعدم المطابقة */
(function () {
  'use strict';
  var H = window.__m219h || {};
  var esc = H.esc, m219Empty = H.m219Empty, m219Table = H.m219Table, m219Val = H.m219Val, m219Err = H.m219Err;

  var QM = {
    inspRpc: 'rpc_qm_inspections_list',
    inspSaveRpc: 'rpc_qm_inspection_save',
    tmplRpc: 'rpc_qm_templates_list',
    tmplSaveRpc: 'rpc_qm_template_save',
    parRpc: 'rpc_qm_parameters_list',
    parSaveRpc: 'rpc_qm_parameter_save',
    ncRpc: 'rpc_qm_nc_save'
  };
  var QS = { tab: 'insp', insp: null, tmpl: null, par: null, err: null, errTab: '', busy: false, q: '', status: '', page: 1, size: 25, total: 0 };
  var STATUSES = ['مسودة', 'مقبول', 'مرفوض', 'ملغي'];

  function rpc(name, args) { return window.__sb.rpc(name, args); }
  function msg(e) { return (e && (e.message || e.details || e.hint)) || String(e); }
  function chip(s) {
    var v = String(s || '');
    var c = v === 'مقبول' ? 'green' : v === 'مرفوض' ? 'red' : v === 'ملغي' ? 'gray' : 'orange';
    return '<span class="chip ' + c + '">' + esc(v || '—') + '</span>';
  }
  function fld(label, id, value, type, extra) {
    return '<label><div class="mut" style="font-size:11px;margin-bottom:4px">' + esc(label) + '</div>' +
      '<input class="ctl" id="' + id + '" type="' + (type || 'text') + '" value="' + esc(value === null || value === undefined ? '' : String(value)) + '" style="height:32px;width:100%"' + (extra || '') + '></label>';
  }
  function modal(title, body, okLabel, onOk) {
    var over = document.createElement('div');
    over.className = 'over';
    over.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="' + esc(title) + '" style="max-width:600px">' +
      '<header><h4>' + esc(title) + '</h4><button data-x aria-label="إغلاق">' + icon('x') + '</button></header>' +
      '<div class="mb">' + body + '<div id="qmErr" style="display:none;margin-top:10px"></div></div>' +
      '<div class="mf">' + btn(okLabel, 'check', 'p', 'data-ok') + btn('إلغاء', '', '', 'data-x') + '</div></div>';
    document.body.append(over);
    over.addEventListener('click', async function (e) {
      e.stopPropagation();
      if (e.target === over || e.target.closest('[data-x]')) { over.remove(); return; }
      if (!e.target.closest('[data-ok]')) return;
      var box = over.querySelector('#qmErr');
      box.style.display = 'none';
      var okb = over.querySelector('[data-ok]');
      if (okb) okb.setAttribute('disabled', 'disabled');
      try { await onOk(over); over.remove(); }
      catch (err) { if (okb) okb.removeAttribute('disabled'); box.style.display = 'block'; box.innerHTML = m219Err(msg(err)); }
    });
    return over;
  }

  function showQuality() {
    var scr = document.getElementById('screen');
    if (!scr) return;
    window.__m219cur = 'qm';
    var hh = document.querySelector('header h1');
    if (hh) hh.textContent = 'الجودة';
    scr.innerHTML = '<div class="phead"><div class="ptitle"><h2>الجودة</h2><span class="count" id="qmCount">—</span></div>' +
      '<div class="acts" id="qmActs"></div></div>' +
      '<div class="card sec"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px" id="qmTabs">' +
      '<button class="btn g" data-qtab="insp">الفحوصات</button>' +
      '<button class="btn g" data-qtab="tmpl">قوالب الفحص</button>' +
      '<button class="btn g" data-qtab="par">المعايير</button>' +
      '</div><div id="qmBox"><div class="mut" style="font-size:12px">بيجيب البيانات…</div></div>' +
      '<div id="qmPager" style="display:flex;gap:8px;align-items:center;justify-content:flex-end;margin-top:10px"></div></div>';

    var box = scr.querySelector('#qmBox');
    var cnt = scr.querySelector('#qmCount');
    var acts = scr.querySelector('#qmActs');
    var pager = scr.querySelector('#qmPager');
    scr.querySelector('#qmTabs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-qtab]');
      if (!b) return;
      QS.tab = b.getAttribute('data-qtab');
      QS.err = null; QS.errTab = ''; QS.page = 1;
      paint();
      load();
    });

    function paint() {
      var t = QS.tab;
      Array.prototype.forEach.call(scr.querySelectorAll('[data-qtab]'), function (b) {
        var on = b.getAttribute('data-qtab') === t;
        b.className = on ? 'btn p' : 'btn g';
      });
      if (t === 'insp') {
        acts.innerHTML = '<input class="ctl" id="qmQ" placeholder="بحث برقم الفحص أو المرجع" value="' + esc(QS.q) + '" style="height:32px;width:220px">' +
          '<select class="ctl" id="qmS" style="height:32px"><option value="">كل الحالات</option>' +
          STATUSES.map(function (s) { return '<option value="' + esc(s) + '"' + (QS.status === s ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('') +
          '</select>' + btn('بحث', 'search', 'g', 'data-qsearch') + btn('فحص جديد', 'plus', 'p', 'data-qnew');
      } else if (t === 'tmpl') {
        acts.innerHTML = btn('قالب فحص جديد', 'plus', 'p', 'data-qtnew');
      } else {
        acts.innerHTML = btn('معيار جديد', 'plus', 'p', 'data-qpnew');
      }
      if (QS.busy) { box.innerHTML = '<div class="mut" style="font-size:12px">بيجيب البيانات…</div>'; cnt.textContent = '—'; pager.innerHTML = ''; return; }
      if (QS.err && QS.errTab === t) { box.innerHTML = m219Err(QS.err); cnt.textContent = '—'; pager.innerHTML = ''; return; }
      if (t === 'insp') paintInsp(); else if (t === 'tmpl') paintTmpl(); else paintPar();
    }

    function paintInsp() {
      var rows = (QS.insp && QS.insp.rows) || [];
      var total = QS.insp && QS.insp.total !== undefined ? QS.insp.total : rows.length;
      cnt.textContent = rows.length ? rows.length + ' من ' + total : 'فاضي';
      if (!rows.length) {
        box.innerHTML = m219Empty('مفيش فحوصات جودة',
          'اضغط «فحص جديد»: اختار قالب الفحص والمرجع وحجم العينة، والنظام يرقّم الفحص ويحفظ قراءاته.', 'shield');
        pager.innerHTML = '';
        return;
      }
      box.innerHTML = m219Table(
        [{ k: 'number', t: 'رقم الفحص' }, { k: 'templateName', t: 'قالب الفحص' }, { k: 'referenceName', t: 'المرجع' },
         { k: 'status', t: 'الحالة' }, { k: 'reportDate', t: 'تاريخ التقرير' }, { k: 'sampleSize', t: 'حجم العينة' }, { k: 'nc', t: '' }],
        rows,
        function (r, k) {
          if (k === 'number') return '<span dir="ltr">' + esc(String(m219Val(r, ['number']) || '—')) + '</span>';
          if (k === 'templateName') return esc(String(m219Val(r, ['templateName', 'template_name']) || '—'));
          if (k === 'referenceName') {
            var rt = m219Val(r, ['referenceType', 'reference_type']);
            var rn = m219Val(r, ['referenceName', 'reference_name']);
            return esc(String(rn || '—')) + (rt ? ' <span class="mut" style="font-size:11px">(' + esc(String(rt)) + ')</span>' : '');
          }
          if (k === 'status') return chip(m219Val(r, ['status']));
          if (k === 'reportDate') return '<span dir="ltr">' + esc(String(m219Val(r, ['reportDate', 'report_date']) || '—').slice(0, 10)) + '</span>';
          if (k === 'sampleSize') return esc(String(m219Val(r, ['sampleSize', 'sample_size']) || '—'));
          var id = m219Val(r, ['id']);
          return '<button class="btn g" data-qnc="' + esc(String(id || '')) + '" style="padding:2px 8px;font-size:11px">عدم مطابقة</button>';
        }
      );
      var pages = Math.max(1, Math.ceil(Number(total || 0) / QS.size));
      pager.innerHTML = '<button class="btn g" data-qprev' + (QS.page <= 1 ? ' disabled' : '') + '>السابق</button>' +
        '<span class="mut" style="font-size:11.5px">صفحة ' + QS.page + ' من ' + pages + '</span>' +
        '<button class="btn g" data-qnext' + (QS.page >= pages ? ' disabled' : '') + '>التالي</button>';
      Array.prototype.forEach.call(box.querySelectorAll('[data-qnc]'), function (b) {
        b.addEventListener('click', function (ev) {
          ev.stopPropagation();
          ncForm(b.getAttribute('data-qnc'));
        });
      });
      var pv = pager.querySelector('[data-qprev]'), nx = pager.querySelector('[data-qnext]');
      if (pv) pv.addEventListener('click', function () { if (QS.page > 1) { QS.page--; load(); } });
      if (nx) nx.addEventListener('click', function () { if (QS.page < pages) { QS.page++; load(); } });
    }

    function paintTmpl() {
      var rows = (QS.tmpl && QS.tmpl.rows) || [];
      cnt.textContent = rows.length ? rows.length + ' قالب' : 'فاضي';
      if (!rows.length) {
        box.innerHTML = m219Empty('مفيش قوالب فحص',
          'اضغط «قالب فحص جديد»: اسم القالب وملاحظاته، وبعدها الفحوصات بتتسجل عليه.', 'clipboard-list');
        return;
      }
      box.innerHTML = m219Table(
        [{ k: 'name', t: 'اسم القالب' }, { k: 'itemName', t: 'الصنف' }, { k: 'lines', t: 'عدد البنود' }],
        rows,
        function (r, k) {
          if (k === 'name') return esc(String(m219Val(r, ['name']) || '—'));
          if (k === 'itemName') {
            var it = m219Val(r, ['itemName', 'item_name']);
            return it ? esc(String(it)) : '<span class="mut">قالب عام بدون صنف</span>';
          }
          var ln = m219Val(r, ['lines']);
          return Array.isArray(ln) ? esc(String(ln.length)) : '<span class="mut">0</span>';
        }
      );
      pager.innerHTML = '';
    }

    function paintPar() {
      var rows = (QS.par && QS.par.rows) || [];
      cnt.textContent = rows.length ? rows.length + ' معيار' : 'فاضي';
      if (!rows.length) {
        box.innerHTML = m219Empty('مفيش معايير جودة',
          'اضغط «معيار جديد»: اسم المعيار وملاحظاته، والمعايير بتتستخدم جوه بنود قوالب الفحص.', 'list-checks');
        return;
      }
      box.innerHTML = m219Table([{ k: 'name', t: 'المعيار' }, { k: 'notes', t: 'ملاحظات' }], rows, function (r, k) {
        if (k === 'name') return esc(String(m219Val(r, ['name']) || '—'));
        var n = m219Val(r, ['notes']);
        return n ? esc(String(n)) : '<span class="mut">—</span>';
      });
      pager.innerHTML = '';
    }

    async function load() {
      QS.busy = true; QS.err = null; paint();
      try {
        if (QS.tab === 'insp') {
          var r = await rpc(QM.inspRpc, { p_search: QS.q || null, p_status: QS.status || null, p_page: QS.page, p_size: QS.size });
          if (r && r.error) throw r.error;
          QS.insp = r && r.data ? r.data : r;
        } else if (QS.tab === 'tmpl') {
          var t = await rpc(QM.tmplRpc, { p_search: null });
          if (t && t.error) throw t.error;
          QS.tmpl = t && t.data ? t.data : t;
        } else {
          var p = await rpc(QM.parRpc, { p_search: null });
          if (p && p.error) throw p.error;
          QS.par = p && p.data ? p.data : p;
        }
      } catch (e) { QS.err = msg(e); QS.errTab = QS.tab; }
      QS.busy = false; paint();
    }

    function inspForm() {
      modal('فحص جودة جديد',
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
        '<label><div class="mut" style="font-size:11px;margin-bottom:4px">قالب الفحص</div><select class="ctl" id="qiTmpl" style="height:32px;width:100%"><option value="">— بدون قالب —</option>' +
        (((QS.tmpl && QS.tmpl.rows) || []).map(function (t) {
          var id = m219Val(t, ['id']);
          return '<option value="' + esc(String(id || '')) + '">' + esc(String(m219Val(t, ['name']) || '')) + '</option>';
        }).join('')) + '</select></label>' +
        fld('نوع المرجع', 'qiType', '', 'text', ' placeholder="أمر تشغيل / توريد / عميل"') +
        fld('اسم المرجع', 'qiName', '') +
        fld('حجم العينة', 'qiSample', '1', 'number', ' min="1"') +
        fld('تاريخ التقرير', 'qiDate', new Date().toISOString().slice(0, 10), 'date') +
        '</div>' + fld('ملاحظات', 'qiNotes', '') + '',
        'حفظ الفحص', async function (over) {
          var sample = over.querySelector('#qiSample').value.trim();
          var body = {
            p_template_id: over.querySelector('#qiTmpl').value || null,
            p_reference_type: over.querySelector('#qiType').value.trim() || null,
            p_reference_name: over.querySelector('#qiName').value.trim() || null,
            p_sample_size: sample === '' ? 1 : Number(sample),
            p_report_date: over.querySelector('#qiDate').value || null,
            p_notes: over.querySelector('#qiNotes').value.trim() || null
          };
          if (!body.p_template_id && !body.p_reference_name) throw new Error('اختار قالب فحص أو اكتب اسم المرجع.');
          var r = await rpc(QM.inspSaveRpc, body);
          if (r && r.error) throw r.error;
          toast('تم حفظ الفحص');
          QS.page = 1;
          load();
        });
    }

    function tmplForm() {
      modal('قالب فحص جديد',
        fld('اسم القالب', 'qtName', '', 'text', ' placeholder="فحص استلام خامات"') +
        fld('ملاحظات', 'qtNotes', '') +
        '<div class="mut" style="font-size:11px;margin-top:8px">القالب بيتسجل بدون صنف مخصص، وبنود الفحص بتتضاف على القالب من شاشة القوالب.</div>',
        'حفظ القالب', async function (over) {
          var name = over.querySelector('#qtName').value.trim();
          if (!name) throw new Error('اسم القالب مطلوب.');
          var r = await rpc(QM.tmplSaveRpc, { p_name: name, p_item_id: null, p_lines: [], p_notes: over.querySelector('#qtNotes').value.trim() || null });
          if (r && r.error) throw r.error;
          toast('تم حفظ القالب');
          load();
        });
    }

    function parForm() {
      modal('معيار جودة جديد',
        fld('اسم المعيار', 'qpName', '', 'text', ' placeholder="نسبة الرطوبة"') +
        fld('ملاحظات', 'qpNotes', ''),
        'حفظ المعيار', async function (over) {
          var name = over.querySelector('#qpName').value.trim();
          if (!name) throw new Error('اسم المعيار مطلوب.');
          var r = await rpc(QM.parSaveRpc, { p_name: name, p_notes: over.querySelector('#qpNotes').value.trim() || null });
          if (r && r.error) throw r.error;
          toast('تم حفظ المعيار');
          load();
        });
    }

    function ncForm(inspectionId) {
      modal('تسجيل عدم مطابقة',
        fld('الموضوع', 'qnSubject', '', 'text', ' placeholder="مقاس أقل من المواصفة"') +
        '<label><div class="mut" style="font-size:11px;margin-bottom:4px">التفاصيل</div>' +
        '<textarea class="ctl" id="qnDetails" rows="3" style="width:100%"></textarea></label>' +
        '<div class="mut" style="font-size:11px;margin-top:8px">عدم المطابقة بيتسجل على الفحص المحدد وحالته «مفتوح» لحد ما يتقفل بإجراء تصحيحي.</div>',
        'تسجيل', async function (over) {
          var subj = over.querySelector('#qnSubject').value.trim();
          if (!subj) throw new Error('موضوع عدم المطابقة مطلوب.');
          var r = await rpc(QM.ncRpc, {
            p_subject: subj, p_inspection_id: inspectionId || null,
            p_details: over.querySelector('#qnDetails').value.trim() || null, p_status: 'مفتوح'
          });
          if (r && r.error) throw r.error;
          toast('تم تسجيل عدم المطابقة');
        });
    }

    scr.addEventListener('click', function (e) {
      if (e.target.closest('[data-qnew]')) { e.preventDefault(); inspForm(); return; }
      if (e.target.closest('[data-qtnew]')) { e.preventDefault(); tmplForm(); return; }
      if (e.target.closest('[data-qpnew]')) { e.preventDefault(); parForm(); return; }
      if (e.target.closest('[data-qsearch]')) {
        e.preventDefault();
        var q = scr.querySelector('#qmQ'), s = scr.querySelector('#qmS');
        QS.q = q ? q.value.trim() : ''; QS.status = s ? s.value : ''; QS.page = 1;
        load(); return;
      }
    });

    paint();
    load();
  }


  /* ===== ميزان المراجعة: عرض داخل نافذة ===== */
  function showTrialBalanceBox() {
    var over = document.createElement('div');
    over.className = 'over';
    over.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="ميزان المراجعة" style="max-width:720px">' +
      '<header><h4>ميزان المراجعة</h4><button data-x aria-label="إغلاق">' + icon('x') + '</button></header>' +
      '<div class="mb" id="tbBody"><div class="mut" style="font-size:12px">جاري التحقق...</div></div>' +
      '<div class="mf">' + btn('إغلاق', '', '', 'data-x') + '</div></div>';
    document.body.append(over);
    over.addEventListener('click', function (e) {
      if (e.target === over || e.target.closest('[data-x]')) over.remove();
    });
    rpc('rpc_verify_trial_balance', {}).then(function (r) {
      var box = over.querySelector('#tbBody');
      if (!box) return;
      if (r && r.error) { box.innerHTML = m219Err(msg(r.error)); return; }
      var d = r && r.data ? r.data : r;
      var ok = d && (d.balanced === true || d.ok === true);
      var rows = (d && (d.rows || d.lines)) || [];
      var head = '<div class="stats" style="margin-bottom:10px">' +
        '<div class="stat"><b>' + esc(String(d && (d.totalDebit !== undefined ? d.totalDebit : d.debit) !== undefined ? (d.totalDebit !== undefined ? d.totalDebit : d.debit) : '—')) + '</b><span>إجمالي المدين</span></div>' +
        '<div class="stat"><b>' + esc(String(d && (d.totalCredit !== undefined ? d.totalCredit : d.credit) !== undefined ? (d.totalCredit !== undefined ? d.totalCredit : d.credit) : '—')) + '</b><span>إجمالي الدائن</span></div>' +
        '<div class="stat"><b>' + (ok ? 'متوازن' : 'غير متوازن') + '</b><span>النتيجة</span></div></div>';
      var body = rows.length
        ? m219Table([{ k: 'code', t: 'الحساب' }, { k: 'name', t: 'الاسم' }, { k: 'debit', t: 'مدين' }, { k: 'credit', t: 'دائن' }], rows, function (row, k) {
            if (k === 'code') return '<span dir="ltr">' + esc(String(m219Val(row, ['code', 'account_code']) || '—')) + '</span>';
            if (k === 'name') return esc(String(m219Val(row, ['name', 'account_name']) || '—'));
            var v = m219Val(row, [k]);
            return v === null || v === undefined ? '<span class="mut">—</span>' : esc(Number(v).toLocaleString('en-US', { maximumFractionDigits: 2 }));
          })
        : '<div class="mut" style="font-size:12px">مفيش فروق: كل الحسابات متوازنة، مفيش سطور محتاجة مراجعة.</div>';
      box.innerHTML = head + body;
    }).catch(function (e) { var box = over.querySelector('#tbBody'); if (box) box.innerHTML = m219Err(msg(e)); });
  }

  /* ===== توجيه عناصر القائمة للشاشات الحقيقية ===== */
  function menuRoute(label) {
    var t = String(label || '').replace(/قريبًا/g, '').replace(/\*/g, '').trim();
    if (t === 'الجودة') { showQuality(); return true; }
    if (t === 'ميزان المراجعة') {
      var hh = document.querySelector('header h1'); if (hh) hh.textContent = 'ميزان المراجعة';
      showTrialBalanceBox(); return true;
    }
    if (t === 'العناوين' && typeof window.__mods219show === 'function') { window.__mods219show('addresses'); return true; }
    return false;
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#nav button, #nav a, .item, .sub button');
    if (!b) return;
    if (menuRoute(b.textContent)) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  window.__showQualityReal = showQuality;
})();

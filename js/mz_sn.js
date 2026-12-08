/* mz_sn.js — serial numbers (السيريالات), live from the database. */
(function () {
  var E = window.ERP15 || window.E;
  if (!E) return;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function num(v) { return (Number(v) || 0).toLocaleString('en-US'); }
  function dateAr(d) { if (!d) return '—'; var dt = new Date(d); if (isNaN(dt)) return esc(d); try { return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(dt); } catch (e) { return esc(d); } }
  var state = { q: '' };
  var LIVE = null;

  async function load() {
    var c = (typeof supabaseClient !== 'undefined') ? supabaseClient : null;
    if (!c) throw new Error('لا توجد طبقة اتصال بقاعدة البيانات.');
    var s = await c.auth.getSession();
    if (!s || !s.data || !s.data.session) return { noAuth: true };
    var r = await c.from('serial_numbers').select('id,serial,status,created_at,notes,variant_id').order('created_at', { ascending: false });
    if (r.error) throw r.error;
    var v = await c.from('product_variants').select('id,product_id');
    var p = await c.from('products').select('id,name');
    var vp = {}, pn = {};
    (v.data || []).forEach(function (x) { vp[x.id] = x.product_id; });
    (p.data || []).forEach(function (x) { pn[x.id] = x.name || ''; });
    return { rows: (r.data || []).map(function (x) {
      var pid = x.variant_id ? vp[x.variant_id] : null;
      return { id: x.id, serial: x.serial || '—', status: x.status || '', date: x.created_at || null,
        product: pid && pn[pid] ? pn[pid] : '', notes: x.notes || '' };
    }) };
  }

  function render() {
    var app = document.getElementById('app'); if (!app) return;
    if (!LIVE) {
      app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="serials" style="padding:44px;text-align:center;color:#667085;font-size:13px">جارٍ تحميل السيريالات من قاعدة البيانات…</div>';
      load().then(function (res) {
        if (res && res.noAuth) { if (window.MZGateLost) window.MZGateLost(); app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="serials" style="padding:44px;text-align:center;font-size:13px;color:#b45309">سجّل الدخول لعرض السيريالات من قاعدة البيانات.</div>'; return; }
        LIVE = res.rows; render();
      }).catch(function (e) {
        app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="serials" style="padding:44px;text-align:center;font-size:13px;color:#b91c1c">تعذّر تحميل السيريالات: ' + esc(e && e.message || e) + '</div>';
      });
      return;
    }
    var all = LIVE;
    var rows = all.filter(function (r) {
      if (!state.q) return true;
      var q = state.q.toLowerCase();
      return (r.serial + ' ' + r.product + ' ' + r.status).toLowerCase().indexOf(q) >= 0;
    });
    var statuses = {};
    all.forEach(function (r) { var k = r.status || 'غير محدد'; statuses[k] = (statuses[k] || 0) + 1; });
    var keys = Object.keys(statuses);
    var noProduct = all.filter(function (r) { return !r.product; }).length;

    var tag = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 4h7l9 9-7 7-9-9z"/><circle cx="8" cy="8" r="1.4"/></svg>';
    var mag = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>';
    function kpi(label, val, tint) { return '<div class="mz-kcard"><div class="v">' + val + '</div><div class="l">' + label + '</div><span class="kic" style="background:' + tint + '">' + tag + '</span></div>'; }
    var head = '<div class="mz-inv-head"><div class="rh"><h1>السيريالات</h1><span class="cnt">' + all.length + '</span><span class="ic">' + tag + '</span></div><div class="lh"></div></div>';
    var kpis = '<div class="mz-inv-kpis">'
      + kpi('إجمالي السيريالات', num(all.length), 'rgba(124,58,237,.12)')
      + kpi('حالات مسجّلة', num(keys.length), 'rgba(234,138,0,.12)')
      + kpi('بدون صنف مرتبط', num(noProduct), 'rgba(220,38,38,.12)')
      + '</div>';
    var tools = '<div class="mz-inv-tools"><div class="mz-isearch">' + mag + '<input type="text" placeholder="بحث بالسيريال أو الصنف…" value="' + esc(state.q) + '"></div></div>';
    var body = rows.map(function (r) {
      return '<tr data-nid="' + esc(r.id) + '">'
        + '<td dir="ltr" style="text-align:right;font-weight:600">' + esc(r.serial) + '</td>'
        + '<td class="no">' + (r.product ? esc(r.product) : '—') + '</td>'
        + '<td>' + (r.status ? esc(r.status) : '—') + '</td>'
        + '<td>' + dateAr(r.date) + '</td></tr>';
    }).join('');
    var emptyRow = '<tr><td colspan="4" style="text-align:center;color:#98a2b3;padding:26px;font-size:13px">'
      + (all.length ? 'لا يوجد سيريال مطابق للبحث.' : 'لا توجد سيريالات مسجّلة في قاعدة البيانات بعد.') + '</td></tr>';
    var table = '<div class="mz-inv-wrap"><table class="mz-inv-tbl mz-sn-tbl" style="min-width:0;width:100%"><thead><tr>'
      + '<th>السيريال</th><th>الصنف</th><th>الحالة</th><th>تاريخ التسجيل</th>'
      + '</tr></thead><tbody>' + (body || emptyRow) + '</tbody></table></div>';
    var fix = '<style>'
      + 'body.mz .mz-inv .mz-sn-tbl{ width:100% !important; min-width:0 !important; table-layout:auto !important }'
      + 'body.mz .mz-inv .mz-sn-tbl th:nth-child(n), body.mz .mz-inv .mz-sn-tbl td:nth-child(n){ width:auto !important; white-space:nowrap }'
      + 'body.mz .mz-inv .mz-sn-tbl th:nth-child(2){ width:40% !important }'
      + '</style>';
    app.innerHTML = fix + '<div class="e15-page mz-page mz-inv" data-mzpage="serials">' + head + kpis + tools + table + '</div>';
    var inp = app.querySelector('.mz-isearch input');
    if (inp) inp.addEventListener('input', function () {
      state.q = inp.value; var pos = inp.selectionStart; render();
      var n2 = app.querySelector('.mz-isearch input'); if (n2) { n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (e) {} }
    });
  }

  E.mzSerials = render;
  if (window.MZREG) window.MZREG('serials', render);
})();

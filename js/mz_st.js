/* mz_st.js — stock permits (الأذون المخزنية). The only stock-movement table in the
   database today is stock_transfers (transfers between warehouses), and the screen
   says so plainly instead of pretending to be a full permit system. */
(function () {
  var E = window.ERP15 || window.E;
  if (!E) return;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function num(v) { return (Number(v) || 0).toLocaleString('en-US'); }
  var state = { q: '' };
  var LIVE = null;

  async function load() {
    var c = (typeof supabaseClient !== 'undefined') ? supabaseClient : null;
    if (!c) throw new Error('لا توجد طبقة اتصال بقاعدة البيانات.');
    var s = await c.auth.getSession();
    if (!s || !s.data || !s.data.session) return { noAuth: true };
    var r = await c.from('stock_transfers').select('id,notes,from_warehouse_id,to_warehouse_id,deleted_at');
    if (r.error) throw r.error;
    var w = await c.from('warehouses').select('id,name');
    var wn = {};
    (w.data || []).forEach(function (x) { wn[x.id] = x.name || ''; });
    return { rows: (r.data || []).filter(function (x) { return !x.deleted_at; }).map(function (x) {
      return { id: x.id, from: wn[x.from_warehouse_id] || '', to: wn[x.to_warehouse_id] || '', notes: x.notes || '' };
    }) };
  }

  function render() {
    var app = document.getElementById('app'); if (!app) return;
    if (!LIVE) {
      app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="stockpermits" style="padding:44px;text-align:center;color:#667085;font-size:13px">جارٍ تحميل الأذون المخزنية من قاعدة البيانات…</div>';
      load().then(function (res) {
        if (res && res.noAuth) { if (window.MZGateLost) window.MZGateLost(); app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="stockpermits" style="padding:44px;text-align:center;font-size:13px;color:#b45309">سجّل الدخول لعرض الأذون المخزنية من قاعدة البيانات.</div>'; return; }
        LIVE = res.rows; render();
      }).catch(function (e) {
        app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="stockpermits" style="padding:44px;text-align:center;font-size:13px;color:#b91c1c">تعذّر تحميل الأذون المخزنية: ' + esc(e && e.message || e) + '</div>';
      });
      return;
    }
    var all = LIVE;
    var rows = all.filter(function (r) {
      if (!state.q) return true;
      var q = state.q.toLowerCase();
      return (r.from + ' ' + r.to + ' ' + r.notes).toLowerCase().indexOf(q) >= 0;
    });
    var box = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 8h11l-3-3M20 16H9l3 3"/><path d="M4 8v8M20 16V8"/></svg>';
    var mag = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>';
    var head = '<div class="mz-inv-head"><div class="rh"><h1>الأذون المخزنية</h1><span class="cnt">' + all.length + '</span><span class="ic">' + box + '</span></div><div class="lh"></div></div>';
    var note = '<div dir="rtl" style="margin:0 0 14px;padding:10px 14px;background:#f8fafc;border:1px solid #e4e7ec;border-radius:10px;font-size:12.5px;line-height:1.8;color:#475467">'
      + 'البيانات المتاحة في قاعدة البيانات حاليًا هي <b>تحويلات المخزون بين المستودعات</b> (stock_transfers). '
      + 'مفيش جدول منفصل لأذون الإضافة أو الصرف أو الجرد، فالشاشة دي بتعرض التحويلات المسجّلة فعلًا وبس.</div>';
    var kpis = '<div class="mz-inv-kpis"><div class="mz-kcard"><div class="v">' + num(all.length) + '</div><div class="l">عدد التحويلات المسجّلة</div><span class="kic" style="background:rgba(124,58,237,.12)">' + box + '</span></div></div>';
    var tools = '<div class="mz-inv-tools"><div class="mz-isearch">' + mag + '<input type="text" placeholder="بحث بالمستودع أو الملاحظات…" value="' + esc(state.q) + '"></div></div>';
    var body = rows.map(function (r) {
      return '<tr data-sid="' + esc(r.id) + '">'
        + '<td style="font-weight:600">' + (r.from ? esc(r.from) : '—') + '</td>'
        + '<td style="font-weight:600">' + (r.to ? esc(r.to) : '—') + '</td>'
        + '<td>' + (r.notes ? esc(r.notes) : '—') + '</td></tr>';
    }).join('');
    var emptyRow = '<tr><td colspan="3" style="text-align:center;color:#98a2b3;padding:26px;font-size:13px">'
      + (all.length ? 'لا يوجد إذن مطابق للبحث.' : 'لا توجد تحويلات مخزون مسجّلة في قاعدة البيانات بعد.') + '</td></tr>';
    var table = '<div class="mz-inv-wrap"><table class="mz-inv-tbl mz-st-tbl" style="min-width:0;width:100%"><thead><tr>'
      + '<th>من مستودع</th><th>إلى مستودع</th><th>ملاحظات</th>'
      + '</tr></thead><tbody>' + (body || emptyRow) + '</tbody></table></div>';
    var fix = '<style>'
      + 'body.mz .mz-inv .mz-st-tbl{ width:100% !important; min-width:0 !important; table-layout:auto !important }'
      + 'body.mz .mz-inv .mz-st-tbl th:nth-child(n), body.mz .mz-inv .mz-st-tbl td:nth-child(n){ width:auto !important; white-space:nowrap }'
      + 'body.mz .mz-inv .mz-st-tbl th:nth-child(3){ width:40% !important }'
      + '</style>';
    app.innerHTML = fix + '<div class="e15-page mz-page mz-inv" data-mzpage="stockpermits">' + head + note + kpis + tools + table + '</div>';
    var inp = app.querySelector('.mz-isearch input');
    if (inp) inp.addEventListener('input', function () {
      state.q = inp.value; var pos = inp.selectionStart; render();
      var n2 = app.querySelector('.mz-isearch input'); if (n2) { n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (e) {} }
    });
  }

  E.mzStockPermits = render;
  if (window.MZREG) window.MZREG('stockpermits', render);
})();

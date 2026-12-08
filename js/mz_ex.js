/* mz_ex.js — cash expenses (مصروفات نقدية), new Manzuma shell, live from the database. */
(function () {
  var E = window.ERP15 || window.E;
  if (!E) return;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function num(v) { return (Number(v) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  function dateAr(d) {
    if (!d) return '—';
    var dt = new Date(d); if (isNaN(dt)) return esc(d);
    try { return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(dt); }
    catch (e) { return esc(d); }
  }
  var state = { q: '' };
  var LIVE = null;

  async function load() {
    var c = (typeof supabaseClient !== 'undefined') ? supabaseClient : null;
    if (!c) throw new Error('لا توجد طبقة اتصال بقاعدة البيانات.');
    var s = await c.auth.getSession();
    if (!s || !s.data || !s.data.session) return { noAuth: true };
    var r = await c.from('expenses').select('id,expense_date,description,amount,payment_method,created_at,deleted_at').order('expense_date', { ascending: false });
    if (r.error) throw r.error;
    return { rows: (r.data || []).map(function (x) {
      return { id: x.id, date: x.expense_date || x.created_at || null, desc: x.description || '',
        amount: Number(x.amount) || 0, pay: x.payment_method || '', deleted: !!x.deleted_at };
    }) };
  }

  function render() {
    var app = document.getElementById('app'); if (!app) return;
    if (!LIVE) {
      app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="expenses" style="padding:44px;text-align:center;color:#667085;font-size:13px">جارٍ تحميل المصروفات من قاعدة البيانات…</div>';
      load().then(function (res) {
        if (res && res.noAuth) { if (window.MZGateLost) window.MZGateLost(); app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="expenses" style="padding:44px;text-align:center;font-size:13px;color:#b45309">سجّل الدخول لعرض مصروفاتك من قاعدة البيانات.</div>'; return; }
        LIVE = res.rows; render();
      }).catch(function (e) {
        app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="expenses" style="padding:44px;text-align:center;font-size:13px;color:#b91c1c">تعذّر تحميل المصروفات: ' + esc(e && e.message || e) + '</div>';
      });
      return;
    }
    var all = LIVE.filter(function (r) { return !r.deleted; });
    var rows = all.filter(function (r) {
      if (!state.q) return true;
      var q = state.q.toLowerCase();
      return (r.desc + ' ' + r.pay).toLowerCase().indexOf(q) >= 0;
    });
    var tot = all.reduce(function (s, r) { return s + r.amount; }, 0);
    var now = new Date();
    var mo = all.filter(function (r) { var d = r.date ? new Date(r.date) : null; return d && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); });
    var moTot = mo.reduce(function (s, r) { return s + r.amount; }, 0);
    var pays = {};
    all.forEach(function (r) { if (r.pay) pays[r.pay] = 1; });

    var wallet = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5.5A2.5 2.5 0 0 1 3 16.5z"/><path d="M16 12h3"/></svg>';
    var mag = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>';
    function kpi(label, val, tint) {
      return '<div class="mz-kcard"><div class="v">' + val + '</div><div class="l">' + label + '</div><span class="kic" style="background:' + tint + '">' + wallet + '</span></div>';
    }
    var head = '<div class="mz-inv-head"><div class="rh"><h1>مصروفات نقدية</h1><span class="cnt">' + all.length + '</span><span class="ic">' + wallet + '</span></div><div class="lh"></div></div>';
    var kpis = '<div class="mz-inv-kpis">'
      + kpi('عدد المصروفات', num(all.length), 'rgba(124,58,237,.12)')
      + kpi('إجمالي المصروفات', num(tot) + ' ج.م.', 'rgba(220,38,38,.12)')
      + kpi('هذا الشهر', num(mo.length) + ' / ' + num(moTot) + ' ج.م.', 'rgba(234,138,0,.12)')
      + kpi('طرق الدفع المستخدمة', num(Object.keys(pays).length), 'rgba(22,163,74,.12)')
      + '</div>';
    var tools = '<div class="mz-inv-tools"><div class="mz-isearch">' + mag + '<input type="text" placeholder="بحث بالبيان أو طريقة الدفع…" value="' + esc(state.q) + '"></div></div>';
    var body = rows.map(function (r) {
      return '<tr data-xid="' + esc(r.id) + '">'
        + '<td>' + dateAr(r.date) + '</td>'
        + '<td class="no" style="font-weight:600">' + (r.desc ? esc(r.desc) : '—') + '</td>'
        + '<td>' + (r.pay ? esc(r.pay) : '—') + '</td>'
        + '<td>' + num(r.amount) + ' ج.م.</td>'
        + '<td><span class="mz-chip" style="color:#15803d;border-color:#15803d">مسجّل</span></td></tr>';
    }).join('');
    var emptyRow = '<tr><td colspan="5" style="text-align:center;color:#98a2b3;padding:26px;font-size:13px">'
      + (all.length ? 'لا يوجد مصروف مطابق للبحث.' : 'لا توجد مصروفات مسجّلة في قاعدة البيانات بعد.') + '</td></tr>';
    var table = '<div class="mz-inv-wrap"><table class="mz-inv-tbl mz-ex-tbl" style="min-width:0;width:100%"><thead><tr>'
      + '<th>التاريخ</th><th>البيان</th><th>طريقة الدفع</th><th>المبلغ</th><th>الحالة</th>'
      + '</tr></thead><tbody>' + (body || emptyRow) + '</tbody></table></div>';
    var fix = '<style>'
      + 'body.mz .mz-inv .mz-ex-tbl{ width:100% !important; min-width:0 !important; table-layout:auto !important }'
      + 'body.mz .mz-inv .mz-ex-tbl th:nth-child(n), body.mz .mz-inv .mz-ex-tbl td:nth-child(n){ width:auto !important; white-space:nowrap }'
      + 'body.mz .mz-inv .mz-ex-tbl th:nth-child(2){ width:44% !important }'
      + '</style>';
    app.innerHTML = fix + '<div class="e15-page mz-page mz-inv" data-mzpage="expenses">' + head + kpis + tools + table + '</div>';
    var inp = app.querySelector('.mz-isearch input');
    if (inp) inp.addEventListener('input', function () {
      state.q = inp.value; var pos = inp.selectionStart; render();
      var n2 = app.querySelector('.mz-isearch input'); if (n2) { n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (e) {} }
    });
  }

  E.mzExpenses = render;
  if (window.MZREG) window.MZREG('expenses', render);
})();

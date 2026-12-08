/* mz_je.js — journal entries (قيود اليومية), new Manzuma shell, live from the database. */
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
    var r = await c.from('journal_entries')
      .select('id,entry_number,entry_date,description,debit_account,credit_account,amount,reference')
      .order('entry_date', { ascending: false });
    if (r.error) throw r.error;
    return { rows: (r.data || []).map(function (x) {
      return { id: x.id, number: x.entry_number || '—', date: x.entry_date || null,
        desc: x.description || '', debit: x.debit_account || '', credit: x.credit_account || '',
        amount: Number(x.amount) || 0, ref: x.reference || '' };
    }) };
  }

  function render() {
    var app = document.getElementById('app'); if (!app) return;
    if (!LIVE) {
      app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="journal" style="padding:44px;text-align:center;color:#667085;font-size:13px">جارٍ تحميل قيود اليومية من قاعدة البيانات…</div>';
      load().then(function (res) {
        if (res && res.noAuth) { if (window.MZGateLost) window.MZGateLost(); app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="journal" style="padding:44px;text-align:center;font-size:13px;color:#b45309">سجّل الدخول لعرض قيود اليومية من قاعدة البيانات.</div>'; return; }
        LIVE = res.rows; render();
      }).catch(function (e) {
        app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="journal" style="padding:44px;text-align:center;font-size:13px;color:#b91c1c">تعذّر تحميل قيود اليومية: ' + esc(e && e.message || e) + '</div>';
      });
      return;
    }
    var all = LIVE;
    var rows = all.filter(function (r) {
      if (!state.q) return true;
      var q = state.q.toLowerCase();
      return (r.number + ' ' + r.desc + ' ' + r.debit + ' ' + r.credit + ' ' + r.ref).toLowerCase().indexOf(q) >= 0;
    });
    var totDebit = all.reduce(function (s, r) { return s + r.amount; }, 0);
    var totCredit = totDebit; /* single amount per entry: debit equals credit by construction */
    var last = all.length ? all[0].date : null;

    var book = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v18H6.5A2.5 2.5 0 0 1 4 18.5z"/><path d="M8 3v18"/><path d="M11 8h5M11 12h5"/></svg>';
    var mag = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>';
    function kpi(label, val, tint) {
      return '<div class="mz-kcard"><div class="v">' + val + '</div><div class="l">' + label + '</div><span class="kic" style="background:' + tint + '">' + book + '</span></div>';
    }
    var head = '<div class="mz-inv-head"><div class="rh"><h1>قيود اليومية</h1><span class="cnt">' + all.length + '</span><span class="ic">' + book + '</span></div><div class="lh"></div></div>';
    var kpis = '<div class="mz-inv-kpis">'
      + kpi('عدد القيود', num(all.length), 'rgba(124,58,237,.12)')
      + kpi('إجمالي المدين', num(totDebit) + ' ج.م.', 'rgba(22,163,74,.12)')
      + kpi('إجمالي الدائن', num(totCredit) + ' ج.م.', 'rgba(234,138,0,.12)')
      + kpi('آخر قيد', last ? dateAr(last) : '—', 'rgba(220,38,38,.12)')
      + '</div>';
    var tools = '<div class="mz-inv-tools"><div class="mz-isearch">' + mag + '<input type="text" placeholder="بحث برقم القيد أو البيان أو الحساب…" value="' + esc(state.q) + '"></div></div>';
    var body = rows.map(function (r) {
      return '<tr data-jid="' + esc(r.id) + '">'
        + '<td dir="ltr" style="text-align:right;font-weight:600">' + esc(r.number) + '</td>'
        + '<td>' + dateAr(r.date) + '</td>'
        + '<td class="no" style="font-weight:600">' + esc(r.desc) + '</td>'
        + '<td>' + (r.debit ? esc(r.debit) : '—') + '</td>'
        + '<td>' + (r.credit ? esc(r.credit) : '—') + '</td>'
        + '<td>' + num(r.amount) + ' ج.م.</td>'
        + '<td dir="ltr" style="text-align:right;color:#667085">' + (r.ref ? esc(r.ref) : '—') + '</td></tr>';
    }).join('');
    var emptyRow = '<tr><td colspan="7" style="text-align:center;color:#98a2b3;padding:26px;font-size:13px">'
      + (all.length ? 'لا يوجد قيد مطابق للبحث.' : 'لا توجد قيود يومية مسجّلة في قاعدة البيانات بعد.') + '</td></tr>';
    var table = '<div class="mz-inv-wrap"><table class="mz-inv-tbl mz-je-tbl" style="min-width:0;width:100%"><thead><tr>'
      + '<th>رقم القيد</th><th>التاريخ</th><th>البيان</th><th>الحساب المدين</th><th>الحساب الدائن</th><th>المبلغ</th><th>المرجع</th>'
      + '</tr></thead><tbody>' + (body || emptyRow) + '</tbody></table></div>';
    var fix = '<style>'
      + 'body.mz .mz-inv .mz-je-tbl{ width:100% !important; min-width:0 !important; table-layout:auto !important }'
      + 'body.mz .mz-inv .mz-je-tbl th:nth-child(n), body.mz .mz-inv .mz-je-tbl td:nth-child(n){ width:auto !important; white-space:nowrap }'
      + 'body.mz .mz-inv .mz-je-tbl th:nth-child(3){ width:34% !important; white-space:normal !important }'
      + 'body.mz .mz-inv .mz-je-tbl td:nth-child(3){ white-space:normal !important }'
      + '</style>';
    app.innerHTML = fix + '<div class="e15-page mz-page mz-inv" data-mzpage="journal">' + head + kpis + tools + table + '</div>';
    var inp = app.querySelector('.mz-isearch input');
    if (inp) inp.addEventListener('input', function () {
      state.q = inp.value; var pos = inp.selectionStart; render();
      var n2 = app.querySelector('.mz-isearch input'); if (n2) { n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (e) {} }
    });
  }

  E.mzJournal = render;
  if (window.MZREG) window.MZREG('journal', render);
})();

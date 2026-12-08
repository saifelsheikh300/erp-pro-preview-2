/* mz_pv.js — receipts and payment vouchers (سندات القبض والصرف), live from the database. */
(function () {
  var E = window.ERP15 || window.E;
  if (!E) return;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function num(v) { return (Number(v) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  function dateAr(d) { if (!d) return '—'; var dt = new Date(d); if (isNaN(dt)) return esc(d); try { return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(dt); } catch (e) { return esc(d); } }
  var state = { q: '' };
  var LIVE = null;

  async function load() {
    var c = (typeof supabaseClient !== 'undefined') ? supabaseClient : null;
    if (!c) throw new Error('لا توجد طبقة اتصال بقاعدة البيانات.');
    var s = await c.auth.getSession();
    if (!s || !s.data || !s.data.session) return { noAuth: true };
    var r = await c.from('payment_vouchers').select('id,voucher_type,amount,party_name,payment_method,notes,status,created_at,reference').order('created_at', { ascending: false });
    if (r.error) throw r.error;
    return { rows: (r.data || []).map(function (x) {
      return { id: x.id, type: x.voucher_type || '', party: x.party_name || '', pay: x.payment_method || '',
        amount: Number(x.amount) || 0, status: x.status || '', date: x.created_at || null, ref: x.reference || '', notes: x.notes || '' };
    }) };
  }

  function render() {
    var app = document.getElementById('app'); if (!app) return;
    if (!LIVE) {
      app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="vouchers" style="padding:44px;text-align:center;color:#667085;font-size:13px">جارٍ تحميل السندات من قاعدة البيانات…</div>';
      load().then(function (res) {
        if (res && res.noAuth) { if (window.MZGateLost) window.MZGateLost(); app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="vouchers" style="padding:44px;text-align:center;font-size:13px;color:#b45309">سجّل الدخول لعرض السندات من قاعدة البيانات.</div>'; return; }
        LIVE = res.rows; render();
      }).catch(function (e) {
        app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="vouchers" style="padding:44px;text-align:center;font-size:13px;color:#b91c1c">تعذّر تحميل السندات: ' + esc(e && e.message || e) + '</div>';
      });
      return;
    }
    var all = LIVE;
    var rows = all.filter(function (r) {
      if (!state.q) return true;
      var q = state.q.toLowerCase();
      return (r.party + ' ' + r.type + ' ' + r.ref + ' ' + r.notes).toLowerCase().indexOf(q) >= 0;
    });
    var rec = all.filter(function (r) { return /قبض|receipt/i.test(r.type); });
    var pay = all.filter(function (r) { return /صرف|payment/i.test(r.type); });
    var recT = rec.reduce(function (s, r) { return s + r.amount; }, 0);
    var payT = pay.reduce(function (s, r) { return s + r.amount; }, 0);
    var otherT = all.filter(function (r) { return rec.indexOf(r) < 0 && pay.indexOf(r) < 0; }).reduce(function (s, r) { return s + r.amount; }, 0);

    var doc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 3h9l4 4v14H6z"/><path d="M9 12h6M9 16h4"/></svg>';
    var mag = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>';
    function kpi(label, val, tint) { return '<div class="mz-kcard"><div class="v">' + val + '</div><div class="l">' + label + '</div><span class="kic" style="background:' + tint + '">' + doc + '</span></div>'; }
    var head = '<div class="mz-inv-head"><div class="rh"><h1>سندات القبض والصرف</h1><span class="cnt">' + all.length + '</span><span class="ic">' + doc + '</span></div><div class="lh"></div></div>';
    var kpis = '<div class="mz-inv-kpis">'
      + kpi('عدد السندات', num(all.length), 'rgba(124,58,237,.12)')
      + kpi('إجمالي القبض', num(recT) + ' ج.م.', 'rgba(22,163,74,.12)')
      + kpi('إجمالي الصرف', num(payT) + ' ج.م.', 'rgba(220,38,38,.12)')
      + kpi('غير محدد النوع', num(otherT) + ' ج.م.', 'rgba(234,138,0,.12)')
      + '</div>';
    var tools = '<div class="mz-inv-tools"><div class="mz-isearch">' + mag + '<input type="text" placeholder="بحث بالجهة أو النوع أو المرجع…" value="' + esc(state.q) + '"></div></div>';
    var body = rows.map(function (r) {
      return '<tr data-vid="' + esc(r.id) + '">'
        + '<td>' + (r.type ? esc(r.type) : '—') + '</td>'
        + '<td class="no" style="font-weight:600">' + (r.party ? esc(r.party) : '—') + '</td>'
        + '<td>' + (r.pay ? esc(r.pay) : '—') + '</td>'
        + '<td>' + num(r.amount) + ' ج.م.</td>'
        + '<td>' + (r.status ? esc(r.status) : '—') + '</td>'
        + '<td>' + dateAr(r.date) + '</td>'
        + '<td dir="ltr" style="text-align:right;color:#667085">' + (r.ref ? esc(r.ref) : '—') + '</td></tr>';
    }).join('');
    var emptyRow = '<tr><td colspan="7" style="text-align:center;color:#98a2b3;padding:26px;font-size:13px">'
      + (all.length ? 'لا يوجد سند مطابق للبحث.' : 'لا توجد سندات قبض أو صرف مسجّلة في قاعدة البيانات بعد.') + '</td></tr>';
    var table = '<div class="mz-inv-wrap"><table class="mz-inv-tbl mz-pv-tbl" style="min-width:0;width:100%"><thead><tr>'
      + '<th>النوع</th><th>الجهة</th><th>طريقة الدفع</th><th>المبلغ</th><th>الحالة</th><th>التاريخ</th><th>المرجع</th>'
      + '</tr></thead><tbody>' + (body || emptyRow) + '</tbody></table></div>';
    var fix = '<style>'
      + 'body.mz .mz-inv .mz-pv-tbl{ width:100% !important; min-width:0 !important; table-layout:auto !important }'
      + 'body.mz .mz-inv .mz-pv-tbl th:nth-child(n), body.mz .mz-inv .mz-pv-tbl td:nth-child(n){ width:auto !important; white-space:nowrap }'
      + 'body.mz .mz-inv .mz-pv-tbl th:nth-child(2){ width:26% !important }'
      + '</style>';
    app.innerHTML = fix + '<div class="e15-page mz-page mz-inv" data-mzpage="vouchers">' + head + kpis + tools + table + '</div>';
    var inp = app.querySelector('.mz-isearch input');
    if (inp) inp.addEventListener('input', function () {
      state.q = inp.value; var pos = inp.selectionStart; render();
      var n2 = app.querySelector('.mz-isearch input'); if (n2) { n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (e) {} }
    });
  }

  E.mzVouchers = render;
  if (window.MZREG) window.MZREG('vouchers', render);
})();

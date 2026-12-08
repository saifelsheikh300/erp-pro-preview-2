/* mz_inv.js — sales invoices list, new Manzuma shell. Values measured live at 1280x720. */
(function () {
  var E = window.ERP15 || window.E;
  if (!E) return;

  var ST = {
    draft:    { t: 'مسودة',          c: '#475467' },
    unpaid:   { t: 'غير مسدد',       c: '#b45309' },
    overdue:  { t: 'متأخر السداد',   c: '#dc2626' },
    partial:  { t: 'مسدد جزئيًا',    c: '#1d4ed8' },
    paid:     { t: 'مدفوعة',         c: '#15803d' },
    cancelled:{ t: 'ملغي',           c: '#667085' },
    returned: { t: 'مرتجع',          c: '#dc2626' },
    credit:   { t: 'فاتورة مرتجعة',  c: '#b45309' },
    pos:      { t: 'نقطة بيع',        c: '#475467' }
  };
  var TABS = ['draft', 'unpaid', 'overdue', 'partial', 'paid', 'cancelled', 'pos'];

  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function num(v) { var n = Number(v) || 0; return n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  function amt(r) {
    if (typeof E.amt === 'function') { try { return Number(E.amt(r)) || 0; } catch (e) {} }
    return (r.items || []).reduce(function (s, it) { return s + (Number(it.q) || 0) * (Number(it.r) || 0); }, 0);
  }
  function docNo(r) { var n = String(r.no || r.id || ''); return /^ACC-/.test(n) ? n : 'ACC-' + n; }
  function dateAr(d) {
    if (!d) return '—';
    var dt = new Date(d); if (isNaN(dt)) return esc(d);
    try { return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(dt); }
    catch (e) { return esc(d); }
  }
  var state = { tab: '', q: '' };

  E.mzInvoices = function () {
    var app = document.getElementById('app'); if (!app) return;
    var S = E.store || {};
    var all = (S.invoices || []).slice();
    var total = all.reduce(function (s, r) { return s + amt(r); }, 0);
    var draft = all.filter(function (r) { return r.status === 'draft'; }).reduce(function (s, r) { return s + amt(r); }, 0);
    var over = all.filter(function (r) { return r.status === 'overdue'; }).reduce(function (s, r) { return s + amt(r); }, 0);
    var paid = all.filter(function (r) { return r.status === 'paid'; }).reduce(function (s, r) { return s + amt(r); }, 0);
    var ret = all.filter(function (r) { return r.status === 'returned' || r.status === 'credit'; }).reduce(function (s, r) { return s + amt(r); }, 0);

    var rows = all.filter(function (r) {
      if (state.tab && r.status !== state.tab) return false;
      if (state.q) { var q = state.q.toLowerCase(); return (String(r.no || '') + ' ' + String(r.customer || '')).toLowerCase().indexOf(q) >= 0; }
      return true;
    });

    function kpi(label, val, ic, tint) {
      return '<div class="mz-kcard"><div class="v">' + num(val) + ' ج.م.</div>'
        + '<div class="l">' + label + '</div><span class="kic" style="background:' + tint + '">' + ic + '</span></div>';
    }
    function tabBtn(k) {
      var s = ST[k];
      return '<button class="mz-ftab' + (state.tab === k ? ' on' : '') + '" data-tab="' + k + '">' + s.t + '</button>';
    }
    var eye = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/></svg>';
    var list = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg>';
    var grid = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/></svg>';
    var kan = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="5" height="16" rx="1.6"/><rect x="10" y="4" width="5" height="11" rx="1.6"/><rect x="17" y="4" width="4" height="7" rx="1.6"/></svg>';
    var dots = '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>';
    var docIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/></svg>';
    var plusIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>';
    var colsIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 7h16M4 12h16M4 17h10"/></svg>';
    var magIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>';
    var calIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3.5" y="5" width="17" height="15.5" rx="2.4"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>';
    var filtIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 6h16M7 12h10M10 18h4"/></svg>';
    var sortIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 7h9M4 12h6M4 17h3"/><path d="M17 5v14M14 16l3 3 3-3"/></svg>';

    var head = '<div class="mz-inv-head"><div class="rh">'
      + '<h1>فواتير المبيعات</h1><span class="cnt">' + all.length + '</span>'
      + '<span class="ic">' + docIc + '</span></div>'
      + '<div class="lh"><button class="mz-btn">' + colsIc + 'الأعمدة</button>'
      + '<button class="mz-btn primary" onclick="ERP15.mzNewInvoice&&ERP15.mzNewInvoice()">' + plusIc + 'فاتورة جديدة</button></div></div>';

    var kpis = '<div class="mz-inv-kpis">'
      + kpi('إجمالي الإيرادات', total, docIc, 'rgba(124,58,237,.12)')
      + kpi('مسودة', draft, docIc, 'rgba(234,138,0,.12)')
      + kpi('متأخرة', over, docIc, 'rgba(220,38,38,.12)')
      + kpi('المحصّل', paid, docIc, 'rgba(22,163,74,.12)')
      + kpi('المرتجع', ret, docIc, 'rgba(107,114,128,.12)')
      + '</div>';

    var tools = '<div class="mz-inv-tools">'
      + '<div class="mz-isearch">' + magIc + '<input type="text" placeholder="بحث…" value="' + esc(state.q) + '"></div>'
      + '<button class="mz-tbtn">' + calIc + 'كل الأوقات</button>'
      + '<button class="mz-tbtn">' + filtIc + 'تصفية</button>'
      + '<button class="mz-tbtn">' + sortIc + 'ترتيب</button>'
      + '<button class="mz-vbtn">' + dots + '</button>'
      + '<button class="mz-vbtn on">' + list + '</button>'
      + '<button class="mz-vbtn">' + grid + '</button>'
      + '<button class="mz-vbtn">' + kan + '</button>'
      + '</div>';

    var tabs = '<div class="mz-inv-tabs">' + TABS.map(tabBtn).join('') + '</div>';

    var body = rows.map(function (r) {
      var s = ST[r.status] || ST.unpaid;
      return '<tr data-id="' + esc(r.id) + '"><td class="cb"><span class="box"></span></td>'
        + '<td class="no">' + esc(docNo(r)) + '</td>'
        + '<td>' + esc(r.customer || '—') + '</td>'
        + '<td><span class="mz-chip" style="color:' + s.c + ';border-color:' + s.c + '">' + s.t + '</span></td>'
        + '<td><span class="mz-chan">يدوي</span></td>'
        + '<td>' + dateAr(r.date) + '</td>'
        + '<td>' + dateAr(r.due) + '</td>'
        + '<td>' + num(amt(r)) + ' ج.م.</td>'
        + '<td>' + num(r.status === 'paid' ? 0 : amt(r)) + ' ج.م.</td></tr>';
    }).join('');

    function hc(t) { return '<th><span class="hl">' + t + '</span></th>'; }
    var table = '<div class="mz-tblwrap"><table class="mz-inv-tbl"><thead><tr>'
      + '<th class="cb"><span class="box"></span></th>' + hc('رقم الفاتورة') + hc('العميل') + hc('الحالة')
      + hc('قناة البيع') + hc('التاريخ') + hc('تاريخ الاستحقاق') + hc('المبلغ') + hc('المتبقي')
      + '</tr></thead><tbody>' + body + '</tbody></table></div>';

    app.innerHTML = '<div class="e15-page mz-page mz-inv">' + head + kpis + tools + tabs + table + '</div>';

    // resizable columns: a handle on every header except the last, widths kept per table
    (function () {
      var KEY = 'mz_cols_invoices';
      var tbl = app.querySelector('.mz-inv-tbl'); if (!tbl) return;
      var ths = [].slice.call(tbl.querySelectorAll('thead th'));
      var saved = {};
      try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = {}; }
      ths.forEach(function (th, i) {
        if (saved[i]) th.style.width = saved[i] + 'px';
        if (i === ths.length - 1) return;
        var h = document.createElement('span'); h.className = 'column-resizer';
        th.appendChild(h);
        h.addEventListener('mousedown', function (ev) {
          ev.preventDefault(); ev.stopPropagation();
          var startX = ev.clientX, startW = th.getBoundingClientRect().width;
          document.body.classList.add('mz-col-resizing');
          function move(e2) {
            var dx = startX - e2.clientX;           // RTL: dragging left widens
            var w = Math.max(56, Math.round(startW + dx));
            th.style.width = w + 'px';
          }
          function up() {
            document.removeEventListener('mousemove', move);
            document.removeEventListener('mouseup', up);
            document.body.classList.remove('mz-col-resizing');
            saved[i] = Math.round(th.getBoundingClientRect().width);
            try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
          }
          document.addEventListener('mousemove', move);
          document.addEventListener('mouseup', up);
        });
      });
    })();

    app.querySelectorAll('.mz-ftab').forEach(function (b) {
      b.addEventListener('click', function () { state.tab = state.tab === b.getAttribute('data-tab') ? '' : b.getAttribute('data-tab'); E.mzInvoices(); });
    });
    var inp = app.querySelector('.mz-isearch input');
    if (inp) inp.addEventListener('input', function () {
      state.q = inp.value;
      var pos = inp.selectionStart;
      E.mzInvoices();
      var n2 = app.querySelector('.mz-isearch input'); if (n2) { n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (e) {} }
    });
  };
})();

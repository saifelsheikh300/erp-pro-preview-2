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
    pos:      { t: 'نقطة بيع',       c: '#475467' }
  };
  var TABS = ['draft', 'unpaid', 'overdue', 'partial', 'paid', 'cancelled', 'pos'];
  var COLS = [
    { k: 'customer', t: 'العميل', on: true },
    { k: 'status',   t: 'الحالة', on: true },
    { k: 'channel',  t: 'قناة البيع', on: true },
    { k: 'date',     t: 'التاريخ', on: true },
    { k: 'due',      t: 'تاريخ الاستحقاق', on: true },
    { k: 'amount',   t: 'المبلغ', on: true },
    { k: 'remain',   t: 'المتبقي', on: true }
  ];
  var RANGES = [['all', 'كل الأوقات'], ['today', 'اليوم'], ['yesterday', 'أمس'], ['7', 'آخر 7 أيام'], ['30', 'آخر 30 يوم'], ['custom', 'نطاق مخصص']];

  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function num(v) { var n = Number(v) || 0; return n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  function amt(r) {
    if (r && r.total != null && r.total !== '') return Number(r.total) || 0;
    if (typeof E.amt === 'function') { try { return Number(E.amt(r)) || 0; } catch (e) {} }
    return (r.items || []).reduce(function (s, it) { return s + (Number(it.q) || 0) * (Number(it.r) || 0); }, 0);
  }
  function docNo(r) { var n = String(r.no || r.id || ''); return /^(ACC-|INV-)/.test(n) ? n : 'ACC-' + n; }
  function dateAr(d) {
    if (!d) return '—';
    var dt = new Date(d); if (isNaN(dt)) return esc(d);
    try { return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(dt); }
    catch (e) { return esc(d); }
  }
  function daysAgo(n) { var d = new Date(); d.setDate(d.getDate() - n); d.setHours(0, 0, 0, 0); return d; }
  function inRange(r, range) {
    if (!range || range === 'all' || range === 'custom') return true;
    var d = new Date(r.date); if (isNaN(d)) return true;
    if (range === 'today') return d >= daysAgo(0);
    if (range === 'yesterday') return d >= daysAgo(1) && d < daysAgo(0);
    if (range === '7') return d >= daysAgo(7);
    if (range === '30') return d >= daysAgo(30);
    return true;
  }
  var state = { tab: '', q: '', range: 'all', sort: null, pop: '' };

  var LIVE = null;
  async function loadLiveInvoices() {
    var c = (typeof supabaseClient !== 'undefined') ? supabaseClient : null;
    if (!c) throw new Error('لا توجد طبقة اتصال بقاعدة البيانات.');
    var s = await c.auth.getSession();
    if (!s || !s.data || !s.data.session) return { noAuth: true };
    var r = await c.from('invoices').select('*').order('invoice_date', { ascending: false });
    if (r.error) throw r.error;
    var today = new Date();
    return { rows: (r.data || []).map(function (x) {
      var rem = Number(x.remaining) || 0, tot = Number(x.total) || 0, pd = Number(x.paid) || 0;
      var st = String(x.doc_status || '') === 'draft' ? 'draft'
        : (rem <= 0 && tot > 0 ? 'paid'
          : (pd > 0 ? 'partial' : (x.due_date && new Date(x.due_date) < today ? 'overdue' : 'unpaid')));
      return { id: x.id, no: x.invoice_number, customer: x.customer_name || '—', status: st,
        channel: 'يدوي', date: x.invoice_date, due: x.due_date, total: tot, paid: pd, remain: rem, raw: x };
    }) };
  }

  E.mzInvoices = function () {
    var app = document.getElementById('app'); if (!app) return;
    if (!LIVE) {
      app.innerHTML = '<div style="padding:44px;text-align:center;color:#667085;font-size:13px">جارٍ تحميل الفواتير من قاعدة البيانات…</div>';
      loadLiveInvoices().then(function (res) {
        if (res && res.noAuth) { app.innerHTML = '<div style="padding:44px;text-align:center;font-size:13px;color:#b45309">سجّل الدخول لعرض فواتيرك من قاعدة البيانات — لا تُعرض أرقام تجريبية.</div>'; return; }
        LIVE = res.rows; E.mzInvoices();
      }).catch(function (e) {
        app.innerHTML = '<div style="padding:44px;text-align:center;font-size:13px;color:#b91c1c">تعذّر تحميل الفواتير: ' + esc(e && e.message || e) + '</div>';
      });
      return;
    }
    var all = LIVE.slice();
    var total = all.reduce(function (s, r) { return s + amt(r); }, 0);
    var draft = all.filter(function (r) { return r.status === 'draft'; }).reduce(function (s, r) { return s + amt(r); }, 0);
    var over = all.filter(function (r) { return r.status === 'overdue'; }).reduce(function (s, r) { return s + amt(r); }, 0);
    var paid = all.filter(function (r) { return r.status === 'paid'; }).reduce(function (s, r) { return s + amt(r); }, 0);
    var ret = all.filter(function (r) { return r.status === 'returned' || r.status === 'credit'; }).reduce(function (s, r) { return s + amt(r); }, 0);

    var rows = all.filter(function (r) {
      if (state.tab && r.status !== state.tab) return false;
      if (!inRange(r, state.range)) return false;
      if (state.q) { var q = state.q.toLowerCase(); return (String(r.no || '') + ' ' + String(r.customer || '')).toLowerCase().indexOf(q) >= 0; }
      return true;
    });
    if (state.sort) {
      var k = state.sort.k, dir = state.sort.dir;
      rows.sort(function (a, b) {
        var va = k === 'amount' || k === 'remain' ? amt(a) : (k === 'date' || k === 'due' ? new Date(a[k] || 0).getTime() : String(a[k] || ''));
        var vb = k === 'amount' || k === 'remain' ? amt(b) : (k === 'date' || k === 'due' ? new Date(b[k] || 0).getTime() : String(b[k] || ''));
        if (va < vb) return dir === 'asc' ? -1 : 1;
        if (va > vb) return dir === 'asc' ? 1 : -1;
        return 0;
      });
    }

    function kpi(label, val, tint) {
      return '<div class="mz-kcard"><div class="v">' + num(val) + ' ج.م.</div>'
        + '<div class="l">' + label + '</div><span class="kic" style="background:' + tint + '">' + docIc + '</span></div>';
    }
    function tabBtn(k) { var s = ST[k]; return '<button class="mz-ftab' + (state.tab === k ? ' on' : '') + '" data-tab="' + k + '">' + s.t + '</button>'; }
    var docIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/></svg>';
    var plusIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>';
    var colsIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 7h16M4 12h16M4 17h10"/></svg>';
    var magIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>';
    var calIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3.5" y="5" width="17" height="15.5" rx="2.4"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>';
    var filtIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 6h16M7 12h10M10 18h4"/></svg>';
    var sortIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 7h9M4 12h6M4 17h3"/><path d="M17 5v14M14 16l3 3 3-3"/></svg>';
    var eye = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/></svg>';
    var listIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg>';
    var gridIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/></svg>';
    var kanIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="5" height="16" rx="1.6"/><rect x="10" y="4" width="5" height="11" rx="1.6"/><rect x="17" y="4" width="4" height="7" rx="1.6"/></svg>';
    var dotsIc = '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>';

    var head = '<div class="mz-inv-head"><div class="rh">'
      + '<h1>فواتير المبيعات</h1><span class="cnt">' + all.length + '</span>'
      + '<span class="ic">' + docIc + '</span></div>'
      + '<div class="lh"><button class="mz-btn" data-pop="cols">' + colsIc + 'الأعمدة</button>'
      + '<button class="mz-btn primary" onclick="ERP15.mzNewInvoice&&ERP15.mzNewInvoice()">' + plusIc + 'فاتورة جديدة</button></div></div>';

    var kpis = '<div class="mz-inv-kpis">'
      + kpi('إجمالي الإيرادات', total, 'rgba(124,58,237,.12)')
      + kpi('مسودة', draft, 'rgba(234,138,0,.12)')
      + kpi('متأخرة', over, 'rgba(220,38,38,.12)')
      + kpi('المحصّل', paid, 'rgba(22,163,74,.12)')
      + kpi('المرتجع', ret, 'rgba(107,114,128,.12)')
      + '</div>';

    var rangeLabel = (RANGES.filter(function (r) { return r[0] === state.range; })[0] || RANGES[0])[1];
    var tools = '<div class="mz-inv-tools">'
      + '<div class="mz-isearch">' + magIc + '<input type="text" placeholder="بحث…" value="' + esc(state.q) + '"></div>'
      + '<div class="mz-popwrap"><button class="mz-tbtn" data-pop="range">' + calIc + esc(rangeLabel) + '</button></div>'
      + '<div class="mz-popwrap"><button class="mz-tbtn" data-pop="filter">' + filtIc + 'تصفية</button></div>'
      + '<div class="mz-popwrap"><button class="mz-tbtn" data-pop="sort">' + sortIc + 'ترتيب</button></div>'
      + '<button class="mz-vbtn">' + dotsIc + '</button>'
      + '<button class="mz-vbtn on">' + listIc + '</button>'
      + '<button class="mz-vbtn">' + gridIc + '</button>'
      + '<button class="mz-vbtn">' + kanIc + '</button>'
      + '</div>';

    var tabs = '<div class="mz-inv-tabs">' + TABS.map(tabBtn).join('') + '</div>';

    var visible = COLS.filter(function (c) { return c.on; });
    function cell(r, k) {
      var s = ST[r.status] || ST.unpaid;
      if (k === 'customer') return '<td title="' + esc(r.customer || '') + '">' + esc(r.customer || '—') + '</td>';
      if (k === 'status') return '<td><span class="mz-chip" style="color:' + s.c + ';border-color:' + s.c + '">' + s.t + '</span></td>';
      if (k === 'channel') return '<td><span class="mz-chan">يدوي</span></td>';
      if (k === 'date') return '<td>' + dateAr(r.date) + '</td>';
      if (k === 'due') return '<td>' + dateAr(r.due) + '</td>';
      if (k === 'amount') return '<td>' + num(amt(r)) + ' ج.م.</td>';
      if (k === 'remain') return '<td>' + num(r.status === 'paid' ? 0 : amt(r)) + ' ج.م.</td>';
      return '<td></td>';
    }
    var body = rows.map(function (r) {
      return '<tr data-id="' + esc(r.id) + '"><td class="cb"><span class="box"></span></td>'
        + '<td class="no">' + esc(docNo(r)) + '</td>' + visible.map(function (c) { return cell(r, c.k); }).join('') + '</tr>';
    }).join('');

    function hc(t, k) {
      var arrow = state.sort && state.sort.k === k ? '<i class="sa">' + (state.sort.dir === 'asc' ? '▲' : '▼') + '</i>' : '';
      return '<th data-k="' + k + '"><span class="hl">' + t + '</span>' + arrow + '</th>';
    }
    var table = '<div class="mz-tblwrap"><table class="mz-inv-tbl"><thead><tr>'
      + '<th class="cb"><span class="box"></span></th><th data-k="no"><span class="hl">رقم الفاتورة</span></th>'
      + visible.map(function (c) { return hc(c.t, c.k); }).join('')
      + '</tr></thead><tbody>' + body + '</tbody></table></div>';

    var pops = '';
    if (state.pop === 'cols') {
      pops = '<div class="mz-pop" data-pop-panel="cols"><div class="ph"><b>تخصيص الأعمدة</b><button class="rs" data-reset="1">إعادة تعيين</button></div>'
        + '<div class="ps">معروض ' + visible.length + '</div>'
        + COLS.map(function (c) { return '<label class="pr"><input type="checkbox" data-col="' + c.k + '"' + (c.on ? ' checked' : '') + '><span>' + c.t + '</span></label>'; }).join('')
        + '</div>';
    } else if (state.pop === 'range') {
      pops = '<div class="mz-pop" data-pop-panel="range">' + RANGES.map(function (r) {
        return '<button class="pi' + (state.range === r[0] ? ' on' : '') + '" data-range="' + r[0] + '">' + r[1] + '</button>';
      }).join('') + '</div>';
    } else if (state.pop === 'sort') {
      pops = '<div class="mz-pop" data-pop-panel="sort"><div class="ps">ترتيب حسب</div>'
        + [['modified', 'آخر تعديل'], ['no', 'رقم الفاتورة'], ['customer', 'العميل'], ['status', 'الحالة'], ['channel', 'قناة البيع'], ['date', 'التاريخ'], ['due', 'تاريخ الاستحقاق'], ['amount', 'المبلغ'], ['remain', 'المتبقي']]
          .map(function (o) { return '<button class="pi' + (state.sort && state.sort.k === o[0] ? ' on' : '') + '" data-sort="' + o[0] + '">' + o[1] + '</button>'; }).join('')
        + '</div>';
    } else if (state.pop === 'filter') {
      pops = '<div class="mz-pop" data-pop-panel="filter"><div class="ps">تصفية حسب الحالة</div>'
        + TABS.map(function (k) { return '<button class="pi' + (state.tab === k ? ' on' : '') + '" data-ftab="' + k + '">' + ST[k].t + '</button>'; }).join('')
        + '</div>';
    }

    app.innerHTML = '<div class="e15-page mz-page mz-inv">' + head + kpis + tools + tabs + table + pops + '</div>';

    // column resizers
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
          function move(e2) { th.style.width = Math.max(56, Math.round(startW + (startX - e2.clientX))) + 'px'; }
          function up() {
            document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up);
            document.body.classList.remove('mz-col-resizing');
            saved[i] = Math.round(th.getBoundingClientRect().width);
            try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
          }
          document.addEventListener('mousemove', move); document.addEventListener('mouseup', up);
        });
      });
    })();

    app.querySelectorAll('.mz-inv-tbl tbody tr').forEach(function (tr) {
      tr.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('.column-resizer')) return;
        var id = tr.getAttribute('data-id');
        var isLive = (LIVE || []).some(function (x) { return String(x.id) === String(id); });
        if (isLive) {
          var n = document.createElement('div');
          n.setAttribute('style', 'position:sticky;top:0;z-index:9;margin:0 0 10px;padding:10px 14px;border:1px solid #fcd34d;background:#fffbeb;color:#92400e;border-radius:8px;font-size:12.5px');
          n.textContent = 'الفاتورة ' + (tr.innerText.split('\t')[1] || '') + ' من قاعدة البيانات. شاشة عرض وتعديل الفاتورة الحية لسه مش متوصّلة — ولن نفتح نموذجاً ببيانات تجريبية بدالها.';
          var host = document.querySelector('.mz-inv-head');
          if (host && host.parentNode) host.parentNode.insertBefore(n, host.nextSibling);
          return;
        }
        if (E.mzInvoiceForm) E.mzInvoiceForm(id);
      });
    });
    app.querySelectorAll('.mz-ftab').forEach(function (b) {
      b.addEventListener('click', function () { state.tab = state.tab === b.getAttribute('data-tab') ? '' : b.getAttribute('data-tab'); state.pop = ''; E.mzInvoices(); });
    });
    app.querySelectorAll('[data-pop]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var p = b.getAttribute('data-pop');
        state.pop = state.pop === p ? '' : p;
        E.mzInvoices();
      });
    });
    app.querySelectorAll('[data-col]').forEach(function (c) {
      c.addEventListener('change', function () {
        var k = c.getAttribute('data-col');
        COLS.forEach(function (x) { if (x.k === k) x.on = c.checked; });
        E.mzInvoices();
      });
    });
    var rs = app.querySelector('[data-reset]');
    if (rs) rs.addEventListener('click', function () { COLS.forEach(function (c) { c.on = true; }); E.mzInvoices(); });
    app.querySelectorAll('[data-range]').forEach(function (b) {
      b.addEventListener('click', function () { state.range = b.getAttribute('data-range'); state.pop = ''; E.mzInvoices(); });
    });
    app.querySelectorAll('[data-sort]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-sort');
        state.sort = (state.sort && state.sort.k === k) ? { k: k, dir: state.sort.dir === 'asc' ? 'desc' : 'asc' } : { k: k, dir: 'desc' };
        state.pop = ''; E.mzInvoices();
      });
    });
    app.querySelectorAll('[data-ftab]').forEach(function (b) {
      b.addEventListener('click', function () { state.tab = b.getAttribute('data-ftab'); state.pop = ''; E.mzInvoices(); });
    });
    var inp = app.querySelector('.mz-isearch input');
    if (inp) inp.addEventListener('input', function () {
      state.q = inp.value;
      var pos = inp.selectionStart;
      E.mzInvoices();
      var n2 = app.querySelector('.mz-isearch input'); if (n2) { n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (e) {} }
    });
    document.addEventListener('click', function closePops(ev) {
      if (!state.pop) { document.removeEventListener('click', closePops); return; }
      if (ev.target.closest && (ev.target.closest('[data-pop]') || ev.target.closest('.mz-pop'))) return;
      state.pop = ''; document.removeEventListener('click', closePops); E.mzInvoices();
    });
  };
})();

/* mz_pu.js — supplier invoices (فواتير المشتريات). ERPNext three-step cycle:
   order (request only) -> receipt (moves stock) -> supplier invoice (records the liability).
   The 2.1.004 card is the health check: what was received but not yet invoiced.
   Read-only: never writes received_qty / invoiced_qty. */
(function () {
  var E = window.ERP15 || window.E;
  if (!E) return;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function num(v) { return (Number(v) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  function money(v) { return num(v) + ' ج.م.'; }
  function dateAr(d) {
    if (!d) return '—';
    var dt = new Date(d); if (isNaN(dt)) return esc(d);
    try { return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(dt); }
    catch (e) { return esc(d); }
  }
  var state = { q: '' };
  var LIVE = null;
  var CNT = { orders: 0, receipts: 0, invoices: 0 };

  async function load() {
    var c = (typeof supabaseClient !== 'undefined') ? supabaseClient : null;
    if (!c) throw new Error('لا توجد طبقة اتصال بقاعدة البيانات.');
    var s = await c.auth.getSession();
    if (!s || !s.data || !s.data.session) return { noAuth: true };
    var r = await c.from('purchase_invoices')
      .select('id,invoice_number,supplier_invoice_number,invoice_date,due_date,supplier_id,purchase_order_id,receipt_id,doc_status,total_qty,total_net,total_tax,total_base,currency_code,deleted_at')
      .order('invoice_date', { ascending: false });
    if (r.error) throw r.error;
    var sp = await c.from('suppliers').select('id,name');
    var po = await c.from('purchase_orders').select('id,order_number');
    var pr = await c.from('purchase_receipts').select('id,receipt_number');
    var nm = {}, on = {}, rn = {};
    (sp.data || []).forEach(function (x) { nm[x.id] = x.name || ''; });
    (po.data || []).forEach(function (x) { on[x.id] = x.order_number || ''; });
    (pr.data || []).forEach(function (x) { rn[x.id] = x.receipt_number || ''; });
    var counts = { orders: (po.data || []).length, receipts: (pr.data || []).length, invoices: (r.data || []).filter(function (x) { return !x.deleted_at; }).length };
    return { counts: counts, rows: (r.data || []).filter(function (x) { return !x.deleted_at; }).map(function (x) {
      return { id: x.id, number: x.invoice_number || '—', supNum: x.supplier_invoice_number || '',
        date: x.invoice_date || null, due: x.due_date || null,
        supplier: nm[x.supplier_id] || '—', order: on[x.purchase_order_id] || '—',
        receipt: rn[x.receipt_id] || '—', status: String(x.doc_status || '').toLowerCase(),
        qty: Number(x.total_qty) || 0, net: Number(x.total_net) || 0,
        tax: Number(x.total_tax) || 0, base: Number(x.total_base) || 0, cur: x.currency_code || 'EGP' };
    }) };
  }

  function flow(cur, cnt) {
    var steps = [
      { k: 'purchaseorders', t: 'أمر الشراء', d: 'طلب — مش بيحرّك مخزون', n: cnt.orders },
      { k: 'receipts', t: 'إذن الاستلام', d: 'بيحرّك المخزون', n: cnt.receipts },
      { k: 'purchases', t: 'فاتورة المورد', d: 'بتسجل الالتزام', n: cnt.invoices }
    ];
    var h = '<div class="mz-flow" dir="rtl">';
    steps.forEach(function (s, i) {
      if (i) h += '<span class="ar">\u2190</span>';
      h += '<button type="button" class="st' + (s.k === cur ? ' cur' : '') + '" data-go="' + s.k + '">'
        + '<b>' + num(s.n) + '</b><span class="t">' + esc(s.t) + '</span><span class="d">' + esc(s.d) + '</span></button>';
    });
    return h + '</div>';
  }

  function wireFlow(app) {
    Array.prototype.forEach.call(app.querySelectorAll('.mz-flow .st'), function (b) {
      b.addEventListener('click', function () { location.href = 'index.html?embed=1&screen=' + b.getAttribute('data-go'); });
    });
  }

  function statusChip(s) {
    var map = { posted: ['مرحّل', '#15803d'], draft: ['مسودة', '#b45309'], cancelled: ['ملغي', '#b91c1c'] };
    var m = map[s] || [s || '—', '#667085'];
    return '<span class="mz-chip" style="color:' + m[1] + ';border-color:' + m[1] + '">' + esc(m[0]) + '</span>';
  }

  /* رصيد 2.1.004 = مدين - دائن. صفر بعد دورة كاملة ≠ صفر من غير أي حركة. */
  function paintGap(app) {
    var vEl = app.querySelector('#mzGap'), nEl = app.querySelector('#mzGapNote');
    if (!vEl) return;
    var c = (typeof supabaseClient !== 'undefined') ? supabaseClient : window.supabaseClient;
    if (!c) { vEl.textContent = '—'; if (nEl) nEl.textContent = 'مفيش اتصال بقاعدة البيانات.'; return; }
    (async function () {
      try {
        var name = 'بضاعة مستلمة غير مفوّترة';
        var acc = await c.from('accounts').select('name,code').eq('code', '2.1.004').limit(1);
        if (acc && acc.data && acc.data[0] && acc.data[0].name) name = acc.data[0].name;
        var dr = await c.from('journal_entries').select('amount').eq('debit_account', name);
        var cr = await c.from('journal_entries').select('amount').eq('credit_account', name);
        if (dr.error) throw dr.error;
        if (cr.error) throw cr.error;
        var drRows = dr.data || [], crRows = cr.data || [];
        var sum = function (a) { return a.reduce(function (s, x) { return s + (Number(x.amount) || 0); }, 0); };
        var bal = sum(drRows) - sum(crRows);
        vEl.textContent = money(bal);
        if (!drRows.length && !crRows.length) {
          vEl.style.color = '#667085';
          if (nEl) nEl.textContent = 'لسه مفيش أي حركة على الحساب: مفيش استلام ولا فاتورة مرحّلة عليه. الرقم ده مش معناه إن الدورة اتقفلت — معناها إنها لسه ما اشتغلتش.';
        } else if (Math.abs(bal) < 0.005) {
          vEl.style.color = '#15803d';
          if (nEl) nEl.textContent = 'مطابق: كل اللي استلمناه اتفوتر. الدورة مقفولة على صفر.';
        } else {
          vEl.style.color = '#b45309';
          if (nEl) nEl.textContent = 'فرق حقيقي: بضاعة اتستلمت ولسه ما اتفوترتش (' + num(drRows.length) + ' قيد مدين / ' + num(crRows.length) + ' قيد دائن). لازم يتبص عليه مش يتخبى.';
        }
      } catch (e) {
        vEl.textContent = '—';
        if (nEl) nEl.textContent = 'تعذّر قراءة رصيد الحساب: ' + ((e && e.message) || e);
      }
    })();
  }

  function render() {
    var app = document.getElementById('app'); if (!app) return;
    if (!LIVE) {
      app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="purchases" style="padding:44px;text-align:center;color:#667085;font-size:13px">جارٍ تحميل فواتير المشتريات من قاعدة البيانات…</div>';
      load().then(function (res) {
        if (res && res.noAuth) { if (window.MZGateLost) window.MZGateLost(); app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="purchases" style="padding:44px;text-align:center;font-size:13px;color:#b45309">سجّل الدخول لعرض فواتير المشتريات.</div>'; return; }
        LIVE = res.rows; CNT = res.counts || CNT; render();
      }).catch(function (e) {
        app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="purchases" style="padding:44px;text-align:center;font-size:13px;color:#b91c1c">تعذّر تحميل فواتير المشتريات: ' + esc(e && e.message || e) + '</div>';
      });
      return;
    }
    var all = LIVE;
    var rows = all.filter(function (r) {
      if (!state.q) return true;
      var q = state.q.toLowerCase();
      return (r.number + ' ' + r.supNum + ' ' + r.supplier + ' ' + r.order).toLowerCase().indexOf(q) >= 0;
    });
    var posted = all.filter(function (r) { return r.status === 'posted'; });
    var baseTot = posted.reduce(function (s, r) { return s + r.base; }, 0);
    var taxTot = posted.reduce(function (s, r) { return s + r.tax; }, 0);
    var netTot = posted.reduce(function (s, r) { return s + r.net; }, 0);

    var box = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 3h9l4 4v14H6z"/><path d="M9 9h6M9 13h6M9 17h4"/></svg>';
    var mag = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>';
    function kpi(label, val, tint) {
      return '<div class="mz-kcard"><div class="v">' + val + '</div><div class="l">' + label + '</div><span class="kic" style="background:' + tint + '">' + box + '</span></div>';
    }
    var head = '<div class="mz-inv-head"><div class="rh"><h1>فواتير المشتريات</h1><span class="cnt">' + all.length + '</span><span class="ic">' + box + '</span></div><div class="lh"></div></div>';
    var strip = flow('purchases', CNT);
    var card = '<div class="mz-pu-gap" dir="rtl"><div class="g">'
      + '<div class="t">بضاعة مستلمة غير مفوّترة <span class="c">2.1.004</span></div>'
      + '<div class="v" id="mzGap">…</div>'
      + '<div class="n" id="mzGapNote">بنجيب الرصيد من القيود…</div></div></div>';
    var kpis = '<div class="mz-inv-kpis">'
      + kpi('فواتير المشتريات', num(all.length), 'rgba(124,58,237,.12)')
      + kpi('مرحّلة', num(posted.length), 'rgba(22,163,74,.12)')
      + kpi('الصافي', money(netTot), 'rgba(37,99,235,.12)')
      + kpi('الضريبة', money(taxTot), 'rgba(234,138,0,.12)')
      + kpi('الإجمالي', money(baseTot), 'rgba(220,38,38,.12)')
      + '</div>';
    var note = '<div class="mz-pu-note" dir="rtl">الدورة تلات خطوات: أمر الشراء طلب بس ومش بيحرّك مخزون، إذن الاستلام هو اللي بيحرّك المخزون، وفاتورة المورد هي اللي بتسجل الالتزام. '
      + 'الفرق بين المستلم والمفوتر بيقعد على حساب 2.1.004 فوق، وأول ما يتقفل بيرجع صفر.</div>';
    var tools = '<div class="mz-inv-tools"><div class="mz-isearch">' + mag + '<input type="text" placeholder="بحث برقم الفاتورة أو المورد…" value="' + esc(state.q) + '"></div></div>';
    var body = rows.map(function (r) {
      return '<tr>'
        + '<td dir="ltr" style="text-align:right;font-weight:600">' + esc(r.number) + '</td>'
        + '<td dir="ltr" style="text-align:right;color:#667085">' + (r.supNum ? esc(r.supNum) : '—') + '</td>'
        + '<td class="no" style="font-weight:600">' + esc(r.supplier) + '</td>'
        + '<td dir="ltr" style="text-align:right;color:#667085">' + esc(r.receipt) + '</td>'
        + '<td>' + dateAr(r.date) + '</td>'
        + '<td>' + statusChip(r.status) + '</td>'
        + '<td>' + num(r.qty) + '</td>'
        + '<td>' + money(r.net) + '</td>'
        + '<td>' + money(r.tax) + '</td>'
        + '<td>' + money(r.base) + '</td></tr>';
    }).join('');
    var emptyRow = '<tr><td colspan="10" style="text-align:center;color:#98a2b3;padding:26px;font-size:13px">'
      + (all.length ? 'لا توجد فاتورة مطابقة للبحث.' : 'لسه مفيش فواتير مشتريات مسجّلة. أول فاتورة مورد تتسجل هيظهر هنا بالالتزام بتاعها.') + '</td></tr>';
    var table = '<div class="mz-inv-wrap"><table class="mz-inv-tbl mz-pu-tbl" style="min-width:0;width:100%"><thead><tr>'
      + '<th>رقم الفاتورة</th><th>فاتورة المورد</th><th>المورد</th><th>إذن الاستلام</th><th>التاريخ</th><th>الحالة</th><th>الكمية</th><th>الصافي</th><th>الضريبة</th><th>الإجمالي</th>'
      + '</tr></thead><tbody>' + (body || emptyRow) + '</tbody></table></div>';
    var fix = '<style>'
      + 'body.mz .mz-inv .mz-pu-tbl{ width:100% !important; min-width:0 !important; table-layout:auto !important }'
      + 'body.mz .mz-inv .mz-pu-tbl th:nth-child(n), body.mz .mz-inv .mz-pu-tbl td:nth-child(n){ width:auto !important; white-space:nowrap }'
            + 'body.mz .mz-flow{display:flex !important;flex-direction:row !important;align-items:center;gap:8px;margin:0 0 14px;flex-wrap:wrap}' + 'body.mz .mz-flow .st{display:flex;flex-direction:column;gap:2px;align-items:flex-start;background:#fff;border:1px solid #e4e7ec;border-radius:12px;padding:9px 14px;cursor:pointer;flex:0 0 auto;width:auto !important;min-width:150px;max-width:230px;text-align:right;font-family:inherit}' + 'body.mz .mz-flow .st b{font-size:18px;color:#101828}' + 'body.mz .mz-flow .st .t{font-size:12.5px;font-weight:600;color:#101828}' + 'body.mz .mz-flow .st .d{font-size:11px;color:#667085}' + 'body.mz .mz-flow .st.cur{border-color:#7c3aed;box-shadow:0 0 0 3px rgba(124,58,237,.09)}' + 'body.mz .mz-flow .ar{align-self:center;color:#98a2b3;font-size:16px}'
      + 'body.mz .mz-pu-note{ background:#f8fafc; border:1px solid #e4e7ec; border-radius:12px; padding:12px 16px; font-size:12.5px; line-height:1.9; color:#344054; margin:0 0 14px; max-width:820px }'
      + 'body.mz .mz-pu-gap{max-width:460px;margin:0 0 14px}'
      + 'body.mz .mz-pu-gap .g{background:#fff;border:1px solid #e4e7ec;border-radius:12px;padding:14px 16px}'
      + 'body.mz .mz-pu-gap .t{font-size:12px;color:#667085}'
      + 'body.mz .mz-pu-gap .c{font:11px Plex;color:#98a2b3;margin-inline-start:6px}'
      + 'body.mz .mz-pu-gap .v{font-size:24px;font-weight:700;margin:6px 0 2px}'
      + 'body.mz .mz-pu-gap .n{font-size:11.5px;color:#667085;line-height:1.8}'
      + '</style>';
    app.innerHTML = fix + '<div class="e15-page mz-page mz-inv" data-mzpage="purchases">' + head + strip + card + kpis + note + tools + table + '</div>';
    paintGap(app);
    wireFlow(app);
    var inp = app.querySelector('.mz-isearch input');
    if (inp) inp.addEventListener('input', function () {
      state.q = inp.value; var pos = inp.selectionStart; render();
      var n2 = app.querySelector('.mz-isearch input'); if (n2) { n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (e) {} }
    });
  }

  E.mzPurchaseInvoices = render;
  if (window.MZREG) window.MZREG('purchases', render);
})();

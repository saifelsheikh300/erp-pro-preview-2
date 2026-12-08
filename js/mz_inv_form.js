/* mz_inv_form.js — sales invoice form, new shell. Values measured live at 1280x720. */
(function () {
  var E = window.ERP15 || window.E;
  if (!E) return;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function num(v) { var n = Number(v) || 0; return n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  function docNo(r) { var n = String(r.no || r.id || ''); return /^(ACC-|INV-)/.test(n) ? n : 'ACC-' + n; }
  var ST = { draft: ['مسودة', '#475467'], unpaid: ['غير مسدد', '#b45309'], overdue: ['متأخر السداد', '#dc2626'], partial: ['مسدد جزئيًا', '#1d4ed8'], paid: ['مدفوعة', '#15803d'], cancelled: ['ملغي', '#667085'], returned: ['مرتجع', '#dc2626'] };

  function drawForm(id, r, itemsIn) {
    var app = document.getElementById('app'); if (!app) return;
    var st = ST[r.status] || ST.unpaid;
    var items = itemsIn || r.items || [];
    var sub = items.reduce(function (s, it) { return s + (Number(it.q) || 0) * (Number(it.r) || 0); }, 0);
    var tax = Math.round(sub * 0.14 * 100) / 100;

    var back = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 6l-6 6 6 6"/></svg>';
    var eye = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/></svg>';
    var plus = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 5v14M5 12h14"/></svg>';
    var ban = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="8"/><path d="M7 7l10 10"/></svg>';
    var dots = '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>';
    var fields = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>';
    var clip = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M15 7v9a4 4 0 0 1-8 0V6a2.5 2.5 0 0 1 5 0v9.5a1.2 1.2 0 0 1-2.4 0V8"/></svg>';
    var up = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>';
    var cal = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3.5" y="5" width="17" height="15.5" rx="2.4"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>';
    var trash = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/></svg>';
    var search = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>';

    var head = '<div class="mz-invf-head"><button class="mz-invf-back" data-act="back">' + back + '</button>'
      + '<h1>' + esc(docNo(r)) + '</h1><span class="mz-chan">' + (r.channel === 'pos' ? 'نقطة بيع' : 'يدوي') + '</span></div>';

    var actions = '<div class="mz-invf-acts">'
      + '<span class="mz-chip" style="color:' + st[1] + ';border-color:' + st[1] + '">' + st[0] + '</span>'
      + '<button class="mz-ibtn" title="عرض">' + eye + '</button>'
      + '<button class="mz-abtn blue">' + plus + 'إنشاء دفعة</button>'
      + '<button class="mz-abtn blue">' + plus + 'إنشاء إشعار دائن</button>'
      + '<button class="mz-abtn red">' + ban + 'إلغاء</button>'
      + '<button class="mz-abtn white">' + fields + 'تعديل الحقول 3</button>'
      + '<button class="mz-ibtn">' + dots + '</button></div>';

    var upload = '<div class="mz-card mz-invf-upload"><div class="ch"><b>رفع الفاتورة / الإيصال</b>' + clip + '</div>'
      + '<div class="dz">' + up + '<span>اسحب وأفلت الملفات هنا، أو انقر للتصفح</span><em>Word, Excel, صور, PDF</em></div></div>';

    function fld(label, val, icon, req) {
      return '<div class="mz-fld"><label>' + label + (req ? ' <i>*</i>' : '') + '</label>'
        + '<div class="inp">' + (icon || '') + '<span>' + esc(val) + '</span></div></div>';
    }
    var fcard = '<div class="mz-card mz-invf-fields"><div class="grid4">'
      + fld('العميل', r.customer || '—', search, true)
      + fld('تاريخ القيد', String(r.date || ''), cal, true)
      + fld('تاريخ الاستحقاق', String(r.due || ''), cal, false)
      + fld('العملة', 'جنيه مصري', '', false)
      + '</div><div class="grid4">' + fld('المستودع', 'المخازن', '', true) + '</div></div>';

    var rows = items.map(function (it, i) {
      var q = Number(it.q) || 0, rt = Number(it.r) || 0;
      return '<tr>'
        + '<td class="c-item"><span class="inpico">' + search + '</span><input disabled value="' + esc(it.n || '') + '"></td>'
        + '<td class="c-uom"><input disabled value=""></td>'
        + '<td class="c-qty"><input disabled class="n" value="' + q + '"></td>'
        + '<td class="c-rate"><input disabled class="n" value="' + num(rt) + '"></td>'
        + '<td class="c-amt"><span class="curwrap"><i>ج.م.</i><input disabled class="n" value="' + num(q * rt) + '"></span></td>'
        + '<td class="c-act"><button class="mz-invf-x" title="حذف">&#215;</button></td>'
        + '</tr>';
    }).join('');

    var segbar = '<div class="mz-segbar"><button class="sg">خدمة</button><button class="sg">معدل ضريبي</button>'
      + '<button class="sg">الخصم</button><button class="sg">متكرر</button></div>';

    var itemsCard = '<div class="mz-card mz-invf-items">'
      + '<div class="mz-invf-sechead"><h2>الأصناف</h2><span class="mz-invf-toggle">تحديث المخزون</span></div>'
      + '<div class="mz-invf-tblwrap"><table class="mz-invf-tbl"><thead><tr>'
      + '<th class="c-item">الصنف</th><th class="c-uom">وحدة القياس</th><th class="c-qty">الكمية</th>'
      + '<th class="c-rate">السعر</th><th class="c-amt">المبلغ</th><th class="c-act"></th>'
      + '</tr></thead><tbody>' + rows + '</tbody></table></div>'
      + '<div class="mz-invf-itemsfoot"><button class="mz-invf-b purple">' + plus + 'إضافة صنف</button>'
      + '<button class="mz-invf-b green">' + trash + 'مسح</button></div></div>';

    var totCard = '<div class="mz-card mz-invf-totcard"><div class="mz-invf-tot">'
      + '<div><span>الإجمالي الفرعي</span><b>' + num(sub) + ' ج.م.</b></div>'
      + '<div><span>الضريبة (14%)</span><b>' + num(tax) + ' ج.م.</b></div>'
      + '<div class="tot"><span>الإجمالي</span><b>' + num(sub + tax) + ' ج.م.</b></div></div></div>';

    app.innerHTML = '<div class="e15-page mz-page mz-invf">' + head + actions + upload + fcard + segbar + itemsCard + totCard + '</div>';
    app.querySelectorAll('[data-act=back]').forEach(function (b) {
      b.addEventListener('click', function () { if (E.mzInvoices) E.mzInvoices(); });
    });
  }

  function mapLive(d) {
    var inv = (d && d.invoice) || {};
    var items = ((d && d.items) || []).map(function (it) {
      return { name: it.product_name || it.name || it.item_name || '—',
        q: Number(it.quantity != null ? it.quantity : (it.qty != null ? it.qty : it.q)) || 0,
        r: Number(it.unit_price != null ? it.unit_price : (it.price != null ? it.price : (it.rate != null ? it.rate : it.r))) || 0 };
    });
    var rem = Number(inv.remaining) || 0, tot = Number(inv.total) || 0, pd = Number(inv.paid) || 0;
    var st = String(inv.doc_status || '') === 'draft' ? 'draft'
      : (rem <= 0 && tot > 0 ? 'paid' : (pd > 0 ? 'partial' : (inv.due_date && new Date(inv.due_date) < new Date() ? 'overdue' : 'unpaid')));
    return { id: inv.id, no: inv.invoice_number, customer: inv.customer_name || '—', status: st,
      channel: 'manual', date: String(inv.invoice_date || '').slice(0, 10), due: String(inv.due_date || '').slice(0, 10),
      total: tot, paid: pd, remain: rem, items: items };
  }

  E.mzInvoiceForm = function (id) {
    var app = document.getElementById('app'); if (!app) return;
    var S = E.store || {};
    var hit = (S.invoices || []).filter(function (x) { return String(x.id) === String(id); })[0];
    if (hit) return drawForm(id, hit);
    if (typeof api === 'undefined' || typeof supabaseClient === 'undefined') {
      app.innerHTML = '<div class="e15-page mz-page mz-invf"><div class="mz-emptyf">لا توجد طبقة اتصال بقاعدة البيانات.</div></div>'; return;
    }
    app.innerHTML = '<div class="e15-page mz-page mz-invf"><div style="padding:44px;text-align:center;color:#667085;font-size:13px">جارٍ تحميل الفاتورة من قاعدة البيانات…</div></div>';
    api.getInvoiceDetails(id).then(function (d) {
      var row = mapLive(d);
      if (!row || !row.id) {
        app.innerHTML = '<div class="e15-page mz-page mz-invf"><div class="mz-emptyf">الفاتورة غير موجودة في قاعدة البيانات.</div></div>'; return;
      }
      drawForm(id, row, row.items);
    }).catch(function (e) {
      app.innerHTML = '<div class="e15-page mz-page mz-invf"><div style="padding:44px;text-align:center;color:#b91c1c;font-size:13px">تعذّر تحميل الفاتورة: ' + esc(e && e.message || e) + '</div></div>';
    });
  };
})();

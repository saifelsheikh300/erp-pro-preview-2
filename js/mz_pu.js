/* mz_pu.js — purchase invoices (فواتير المشتريات). The database has no purchase-invoice
   table yet, so this page says so plainly instead of showing borrowed or invented data. */
(function () {
  var E = window.ERP15 || window.E;
  if (!E) return;
  function render() {
    var app = document.getElementById('app'); if (!app) return;
    var box = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 3h9l4 4v14H6z"/><path d="M9 9h6M9 13h6M9 17h4"/></svg>';
    var head = '<div class="mz-inv-head"><div class="rh"><h1>فواتير المشتريات</h1><span class="cnt">0</span><span class="ic">' + box + '</span></div><div class="lh"></div></div>';
    var card = '<div class="mz-pu-gap" dir="rtl"><div class="g"><div class="t">بضاعة مستلمة غير مفوّترة <span class="c">2.1.004</span></div><div class="v" id="mzGap">…</div><div class="n" id="mzGapNote">بنجيب الرصيد من القيود…</div></div></div>';
    var panel = '<div class="mz-pu-note" dir="rtl">'
      + '<div style="display:flex;gap:10px;align-items:flex-start">'
      + '<span style="font-size:18px;line-height:1">ⓘ</span>'
      + '<div>'
      + '<div style="font-weight:700;margin-bottom:6px">القائمة نفسها لسه بتتوصل بالدورة الجديدة.</div>'
      + '<p style="margin:0 0 8px">دورة المشتريات بقت تلات خطوات: أمر الشراء (طلب بس) ثم إذن الاستلام (اللي بيحرّك المخزون) ثم فاتورة المورد (اللي بتسجل الالتزام). '
      + 'الجداول اتعملت، والشاشات بتتوصل بيها. لحد ما تتم، مفيش صفوف ولا أرقام مخترعة هنا.</p>'
      + '<p style="margin:0">الرقم فوق هو اللي بيقول إذا كانت الدورة مقفولة: صفر معناه كل المستلم اتفوتر، وأي رقم تاني فرق حقيقي لازم يتبص.</p>'
      + '</div></div></div>';
    var fix = '<style>body.mz .mz-pu-note{ background:#f8fafc; border:1px solid #e4e7ec; border-radius:12px; padding:18px 20px; font-size:13px; line-height:1.9; color:#344054; max-width:760px }'
      + 'body.mz .mz-pu-gap{max-width:420px;margin:0 0 16px}'
      + 'body.mz .mz-pu-gap .g{background:#fff;border:1px solid #e4e7ec;border-radius:12px;padding:14px 16px}'
      + 'body.mz .mz-pu-gap .t{font-size:12px;color:#667085}'
      + 'body.mz .mz-pu-gap .c{font:11px Plex;color:#98a2b3;margin-inline-start:6px}'
      + 'body.mz .mz-pu-gap .v{font-size:24px;font-weight:700;margin:6px 0 2px}'
      + 'body.mz .mz-pu-gap .n{font-size:11.5px;color:#667085}'
      + '</style>';
    app.innerHTML = fix + '<div class="e15-page mz-page mz-inv" data-mzpage="purchases">' + head + card + panel + '</div>';
    var c = (typeof supabaseClient !== 'undefined') ? supabaseClient : window.supabaseClient;
    var vEl = app.querySelector('#mzGap'), nEl = app.querySelector('#mzGapNote');
    if (!vEl) return;
    if (!c) { vEl.textContent = '—'; if (nEl) nEl.textContent = 'مفيش اتصال بقاعدة البيانات.'; return; }
    (async function () {
      try {
        var name = 'بضاعة مستلمة غير مفوّترة';
        var acc = await c.from('accounts').select('name,code').eq('code', '2.1.004').limit(1);
        if (acc && acc.data && acc.data[0] && acc.data[0].name) name = acc.data[0].name;
        var dr = await c.from('journal_entries').select('amount').eq('debit_account', name);
        var cr = await c.from('journal_entries').select('amount').eq('credit_account', name);
        if (dr.error || cr.error) throw (dr.error || cr.error);
        var sum = function (a) { return (a || []).reduce(function (s, x) { return s + (Number(x.amount) || 0); }, 0); };
        var bal = sum(dr.data) - sum(cr.data);
        vEl.textContent = bal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ج.م.';
        if (Math.abs(bal) < 0.005) {
          vEl.style.color = '#15803d';
          nEl.textContent = 'مطابق: كل اللي استلمناه اتفوتر. مفيش فرق.';
        } else {
          vEl.style.color = '#b45309';
          nEl.textContent = 'فرق حقيقي: بضاعة اتستلمت ولسه ما اتفوترتش. لازم يتبص عليه مش يتخبى.';
        }
      } catch (e) {
        vEl.textContent = '—';
        nEl.textContent = 'تعذّر قراءة رصيد الحساب: ' + ((e && e.message) || e);
      }
    })();
  }
  E.mzPurchaseInvoices = render;
  if (window.MZREG) window.MZREG('purchases', render);
})();

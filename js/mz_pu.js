/* mz_pu.js — purchase invoices (فواتير المشتريات). The database has no purchase-invoice
   table yet, so this page says so plainly instead of showing borrowed or invented data. */
(function () {
  var E = window.ERP15 || window.E;
  if (!E) return;
  function render() {
    var app = document.getElementById('app'); if (!app) return;
    var box = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 3h9l4 4v14H6z"/><path d="M9 9h6M9 13h6M9 17h4"/></svg>';
    var head = '<div class="mz-inv-head"><div class="rh"><h1>فواتير المشتريات</h1><span class="cnt">0</span><span class="ic">' + box + '</span></div><div class="lh"></div></div>';
    var panel = '<div class="mz-pu-note" dir="rtl">'
      + '<div style="display:flex;gap:10px;align-items:flex-start">'
      + '<span style="font-size:18px;line-height:1">ⓘ</span>'
      + '<div>'
      + '<div style="font-weight:700;margin-bottom:6px">الشاشة دي مش موصولة، والسبب إن الجدول نفسه مش موجود.</div>'
      + '<p style="margin:0 0 8px">قاعدة البيانات فيها حاليًا جدول <b>أوامر الشراء</b> (purchase_orders) وجدول <b>الموردين</b>، لكن مفيش جدول لفواتير المشتريات. '
      + 'عشان كده مفيش أرقام ولا صفوف هنا، ومفيش فاتورة شراء بتتسجل في مكان تاني بيظهر مكانها.</p>'
      + '<p style="margin:0 0 12px">لحد ما يتحدد شكل فواتير المشتريات (جدول مستقل، ولا تسجيلها على نفس أوامر الشراء)، الشاشة دي هتفضل فاضية عن قصد.</p>'
      + '<button class="e15-btn primary" onclick="ERP15.mzGo(\'purchaseorders\',\'أوامر الشراء\',\'المشتريات\')">افتح أوامر الشراء الموصولة</button>'
      + '</div></div></div>';
    var fix = '<style>body.mz .mz-pu-note{ background:#f8fafc; border:1px solid #e4e7ec; border-radius:12px; padding:18px 20px; font-size:13px; line-height:1.9; color:#344054; max-width:760px }</style>';
    app.innerHTML = fix + '<div class="e15-page mz-page mz-inv" data-mzpage="purchases">' + head + panel + '</div>';
  }
  E.mzPurchaseInvoices = render;
  if (window.MZREG) window.MZREG('purchases', render);
})();

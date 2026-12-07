/* الشاشة الرئيسية — «اختصاراتك» على نمط منظومة */
(function () {
  var E = window.ERP15 || window.E;
  if (!E) return;
  function n(a) { return (a || []).length; }

  var COLS = [
    { h: 'المحاسبة', links: [
      ['accounts', 'الشجرة المحاسبية'], ['#company', 'شركة'], ['customers', 'العميل'], ['suppliers', 'المورد']] },
    { h: 'المخازن', links: [
      ['inventory', 'السلعة'], ['warehouses', 'المستودعات'], [null, 'العلامة التجارية'],
      [null, 'وحدة القياس'], [null, 'جرد المخزون']] },
    { h: 'إدارة علاقات الزبائن', links: [
      [null, 'مبادرة البيع'], [null, 'مجموعة العميل'], [null, 'فلم']] },
    { h: 'استيراد البيانات والإعدادات', links: [
      [null, 'استيراد البيانات'], [null, 'أداة إنشاء فاتورة افتتاحية'], [null, 'مخطط حسابات المستورد'],
      [null, 'ترئيس الرسالة'], [null, 'حسابات البريد الإلكتروني']] }
  ];

  E.homeShortcuts = function () {
    var S = E.store || {};
    var cnt = [
      ['السلعة', n(S.items), 'inventory', 'products'],
      ['العميل', n(S.customers), 'customers', null],
      ['المورد', n(S.suppliers), 'suppliers', 'suppliers'],
      ['فاتورة مبيعات', n(S.invoices), 'invoices', null]
    ];
    var html = '<div class="mz-home"><div class="mz-hcard">';
    html += '<div class="mz-hhead"><div class="mz-htitle">اختصاراتك</div><div class="mz-hcnts">';
    cnt.forEach(function (c) {
      html += '<a class="mz-hcnt" href="javascript:void(0)" onclick="navigate(\'' + c[2] + '\')">'
        + '<span class="l">' + c[0] + '</span><i class="ar">\u2197</i><b class="b" data-t="' + (c[3] || '') + '">' + c[1] + '</b></a>';
    });
    html += '</div></div>';
    html += '<div class="mz-hlead">المتصدرين</div>';
    html += '<div class="mz-hmasters"><div class="mz-hmhead">Reports &amp; Masters</div><div class="mz-hcols">';
    COLS.forEach(function (col) {
      html += '<div class="mz-hcol"><div class="h">' + col.h + '</div>';
      col.links.forEach(function (l) {
        if (l[0] && l[0].charAt(0) !== '#') {
          html += '<a class="lnk" href="javascript:void(0)" onclick="navigate(\'' + l[0] + '\')">' + l[1] + '<i>\u2197</i></a>';
        } else {
          html += '<span class="lnk soon">' + l[1] + '<i>\u2197</i></span>';
        }
      });
      html += '</div>';
    });
    html += '</div></div>';
    html += '<div class="mz-hfoot">'
      + '<button class="mz-hbtn" onclick="document.getElementById(\'mzSearchBox\').click()">جديد <span class="pl">+</span></button>'
      + '<button class="mz-hbtn" onclick="if(ERP15.mzSoon)ERP15.mzSoon(\'تصحيح الاختصارات\',\'الإعدادات\')">تصحيح</button>'
      + '</div>';
    html += '</div></div>';
    document.getElementById('app').innerHTML = html;
    var sb = (typeof supabaseClient !== 'undefined') ? supabaseClient : null;
    if (!sb) return;
    ['products', 'suppliers'].forEach(function (t) {
      try {
        sb.from(t).select('id', { count: 'exact', head: true }).then(function (r) {
          if (!r || r.error || typeof r.count !== 'number') return;
          var b = document.querySelector('.mz-hcnt .b[data-t="' + t + '"]');
          if (b) b.textContent = r.count;
        });
      } catch (e) {}
    });
  };
})();

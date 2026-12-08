/* mz_pos.js v0 — نقاط البيع: six screens, honest stubs while they are built.
   Each one states what the screen will do and which live function it will run on.
   Replace each stub with the real screen as it lands. */
(function () {
  var E = window.ERP15 || window.E;
  if (!E) return;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }

  var SCREENS = {
    pos: {
      title: 'شاشة البيع',
      icon: '🛒',
      what: 'شاشة الكاشير: تختار الصنف والكمية، تختار طريقة الدفع، وتطبع الفاتورة. البيع بيتسجل على الوردية المفتوحة، وبترجع رقم الفاتورة ورقم الوردية.',
      on: 'rpc_pos_sale مع rpc_pos_settings',
      points: ['البيع مرفوض لو مفيش وردية مفتوحة', 'البيع الآجل بيتقفل لما الإعداد يمنعه', 'التقريب على المدفوع والباقي، مش على إجمالي الفاتورة']
    },
    posopen: {
      title: 'فتح نقطة البيع',
      icon: '🔓',
      what: 'تفتح وردية جديدة على خزنة أو بنك بمبلغ افتتاحي، والوردية هي اللي كل فواتير الكاشير بتتسجل عليها.',
      on: 'rpc_shift_open و rpc_shift_current',
      points: ['وردية واحدة مفتوحة في نفس الوقت', 'المبلغ الافتتاحي بيفضل في الدرج ويظهر في الإقفال']
    },
    posclose: {
      title: 'إقفال نقطة البيع',
      icon: '🔒',
      what: 'تقفل الوردية: بتشوف الكاش المتوقع، تكتب الكاش اللي عدّيته، والنظام يطلع الفرق.',
      on: 'rpc_shift_close و rpc_shift_current',
      points: ['الكاش المتوقع = افتتاحي + مبيعات كاش', 'الإيداع النقدي اليدوي بيظهر كفرق كاش، مش خطأ', 'فاتورة واحدة مكتوبة ومردودة تظهر كـ«10 فاتورة، صافي 0»']
    },
    posinvoices: {
      title: 'فواتير نقاط البيع',
      icon: '🧾',
      what: 'كل فواتير الكاشير مقسّمة على الورديات، مع عدد الفواتير الصافي والإجمالي لكل وردية.',
      on: 'sales.shift_id مع rpc_shifts_list',
      points: ['الفلترة بالوردية نفسها، مش بالتاريخ واليوزر', 'عدد صافي وعدد إجمالي جنب بعض']
    },
    posmerge: {
      title: 'سجل دمج الفواتير',
      icon: '🔗',
      what: 'سجل الفواتير اللي اتدمجت في فاتورة واحدة، ومين دمجها وإمتى.',
      on: 'سجل الدمج في قاعدة البيانات',
      points: ['بيعرض الفاتورة الأصلية والفاتورة الناتجة']
    },
    possettings: {
      title: 'إعدادات نقاط البيع',
      icon: '⚙️',
      what: 'إعدادات الكاشير: العملة، المخزن الافتراضي، السماح بالبيع الآجل، طباعة الإيصال، تقريب الكاش، وبادئة رقم الفاتورة.',
      on: 'rpc_pos_settings',
      points: ['الشاشة بتقرأ القيم من الداتابيز مش من كود', 'إيقاف البيع الآجل بيمنع البيع الآجل في شاشة البيع']
    }
  };

  function render(key) {
    return function () {
      var app = document.getElementById('app'); if (!app) return;
      var s = SCREENS[key] || { title: 'نقاط البيع', icon: '🛒', what: '', on: '', points: [] };
      var pts = (s.points || []).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('');
      app.innerHTML = '<style>'
        + 'body.mz .mz-pos-stub{max-width:760px;margin:34px auto;background:#fff;border:1px solid #e4e7ec;border-radius:16px;padding:26px 28px;font-size:13.5px;color:#344054}'
        + 'body.mz .mz-pos-stub h1{font-size:19px;margin:0 0 8px;color:#101828}'
        + 'body.mz .mz-pos-stub .sub{margin:0 0 6px}'
        + 'body.mz .mz-pos-stub .badge{display:inline-block;background:#fff7ed;color:#b54708;border:1px solid #fed7aa;border-radius:999px;padding:3px 12px;font-size:11.5px;font-weight:600}'
        + 'body.mz .mz-pos-stub p{line-height:1.9;margin:14px 0}'
        + 'body.mz .mz-pos-stub ul{margin:12px 0 0;padding-inline-start:20px;line-height:2}'
        + 'body.mz .mz-pos-stub .on{margin-top:16px;font-size:12px;color:#667085;border-top:1px solid #f2f4f7;padding-top:12px;direction:ltr;text-align:right}'
        + '</style>'
        + '<div class="e15-page mz-page mz-inv" data-mzpage="' + esc(key) + '">'
        + '<div class="mz-pos-stub" dir="rtl">'
        + '<h1>' + esc(s.icon) + ' ' + esc(s.title) + '</h1>'
        + '<div class="sub"><span class="badge">قيد البناء</span></div>'
        + '<p>' + esc(s.what) + '</p>'
        + (pts ? '<ul>' + pts + '</ul>' : '')
        + '<div class="on">الدالة: ' + esc(s.on) + '</div>'
        + '</div></div>';
    };
  }

  Object.keys(SCREENS).forEach(function (k) {
    var fn = render(k);
    if (window.MZREG) window.MZREG(k, fn);
    E['mzPos_' + k] = fn;
  });
})();

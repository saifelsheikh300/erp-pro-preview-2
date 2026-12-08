/* mz_acc.js — chart of accounts (شجرة الحسابات), new Manzuma shell, live from the database. */
(function () {
  var E = window.ERP15 || window.E;
  if (!E) return;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function num(v) { return (Number(v) || 0).toLocaleString('en-US'); }
  var state = { q: '' };
  var LIVE = null;

  async function load() {
    var c = (typeof supabaseClient !== 'undefined') ? supabaseClient : null;
    if (!c) throw new Error('لا توجد طبقة اتصال بقاعدة البيانات.');
    var s = await c.auth.getSession();
    if (!s || !s.data || !s.data.session) return { noAuth: true };
    var r = await c.from('accounts').select('id,code,name,type,parent_id,is_group,active,sub_group,legacy_code').order('code', { ascending: true });
    if (r.error) throw r.error;
    return { rows: (r.data || []).map(function (x) {
      return { id: x.id, code: x.code || '', name: x.name || '—', type: x.type || '',
        group: !!x.is_group, active: x.active !== false, sub: x.sub_group || '', parent: x.parent_id || null };
    }) };
  }

  var TYPE_AR = { asset: 'أصول', liability: 'التزامات', equity: 'حقوق ملكية', revenue: 'إيرادات', expense: 'مصروفات' };
  function typeAr(t) { return TYPE_AR[String(t || '').toLowerCase()] || (t || '—'); }

  function render() {
    var app = document.getElementById('app'); if (!app) return;
    if (!LIVE) {
      app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="accounts" style="padding:44px;text-align:center;color:#667085;font-size:13px">جارٍ تحميل شجرة الحسابات من قاعدة البيانات…</div>';
      load().then(function (res) {
        if (res && res.noAuth) { if (window.MZGateLost) window.MZGateLost(); app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="accounts" style="padding:44px;text-align:center;font-size:13px;color:#b45309">سجّل الدخول لعرض شجرة حساباتك من قاعدة البيانات.</div>'; return; }
        LIVE = res.rows; render();
      }).catch(function (e) {
        app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="accounts" style="padding:44px;text-align:center;font-size:13px;color:#b91c1c">تعذّر تحميل شجرة الحسابات: ' + esc(e && e.message || e) + '</div>';
      });
      return;
    }
    var all = LIVE;
    var rows = all.filter(function (r) {
      if (!state.q) return true;
      var q = state.q.toLowerCase();
      return (r.code + ' ' + r.name + ' ' + typeAr(r.type) + ' ' + r.sub).toLowerCase().indexOf(q) >= 0;
    });
    var groups = all.filter(function (r) { return r.group; }).length;
    var leaves = all.length - groups;
    var inactive = all.filter(function (r) { return !r.active; }).length;

    var book = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v18H6.5A2.5 2.5 0 0 1 4 18.5z"/><path d="M8 3v18"/><path d="M11 8h5M11 12h5"/></svg>';
    var mag = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>';
    function kpi(label, val, tint) {
      return '<div class="mz-kcard"><div class="v">' + val + '</div><div class="l">' + label + '</div><span class="kic" style="background:' + tint + '">' + book + '</span></div>';
    }
    var head = '<div class="mz-inv-head"><div class="rh"><h1>شجرة الحسابات</h1><span class="cnt">' + all.length + '</span><span class="ic">' + book + '</span></div><div class="lh"></div></div>';
    var kpis = '<div class="mz-inv-kpis">'
      + kpi('إجمالي الحسابات', num(all.length), 'rgba(124,58,237,.12)')
      + kpi('حسابات رئيسية', num(groups), 'rgba(234,138,0,.12)')
      + kpi('حسابات فرعية', num(leaves), 'rgba(22,163,74,.12)')
      + kpi('غير نشطة', num(inactive), 'rgba(220,38,38,.12)')
      + '</div>';
    var tools = '<div class="mz-inv-tools"><div class="mz-isearch">' + mag + '<input type="text" placeholder="بحث بالكود أو اسم الحساب…" value="' + esc(state.q) + '"></div></div>';
    var body = rows.map(function (r) {
      return '<tr data-aid="' + esc(r.id) + '">'
        + '<td dir="ltr" style="text-align:right;font-weight:600">' + esc(r.code) + '</td>'
        + '<td class="no"' + (r.group ? ' style="font-weight:700"' : '') + '>' + esc(r.name) + '</td>'
        + '<td>' + typeAr(r.type) + '</td>'
        + '<td>' + (r.sub ? esc(r.sub) : '—') + '</td>'
        + '<td><span class="mz-chip" style="color:' + (r.active ? '#15803d' : '#667085') + ';border-color:' + (r.active ? '#15803d' : '#667085') + '">' + (r.active ? 'نشط' : 'موقوف') + '</span></td></tr>';
    }).join('');
    var emptyRow = '<tr><td colspan="5" style="text-align:center;color:#98a2b3;padding:26px;font-size:13px">'
      + (all.length ? 'لا يوجد حساب مطابق للبحث.' : 'لا توجد حسابات مسجّلة في قاعدة البيانات بعد.') + '</td></tr>';
    var table = '<div class="mz-inv-wrap"><table class="mz-inv-tbl mz-acc-tbl" style="min-width:0;width:100%"><thead><tr>'
      + '<th>الكود</th><th>اسم الحساب</th><th>النوع</th><th>التصنيف</th><th>الحالة</th>'
      + '</tr></thead><tbody>' + (body || emptyRow) + '</tbody></table></div>';
    var fix = '<style>'
      + 'body.mz .mz-inv .mz-acc-tbl{ width:100% !important; min-width:0 !important; table-layout:auto !important }'
      + 'body.mz .mz-inv .mz-acc-tbl th:nth-child(n), body.mz .mz-inv .mz-acc-tbl td:nth-child(n){ width:auto !important; white-space:nowrap }'
      + 'body.mz .mz-inv .mz-acc-tbl th:nth-child(2){ width:38% !important }'
      + '</style>';
    app.innerHTML = fix + '<div class="e15-page mz-page mz-inv" data-mzpage="accounts">' + head + kpis + tools + table + '</div>';
    var inp = app.querySelector('.mz-isearch input');
    if (inp) inp.addEventListener('input', function () {
      state.q = inp.value; var pos = inp.selectionStart; render();
      var n2 = app.querySelector('.mz-isearch input'); if (n2) { n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (e) {} }
    });
  }

  E.mzAccounts = render;
  if (window.MZREG) window.MZREG('accounts', render);
})();

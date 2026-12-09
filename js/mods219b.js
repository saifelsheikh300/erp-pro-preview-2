/* mods219b.js — الربط مع المتاجر (شاشة كاملة على دوال الداتابيز الحقيقية) */
(function () {
  'use strict';
  var H = window.__m219h || {};
  var esc = H.esc, m219Empty = H.m219Empty, m219Table = H.m219Table, m219Val = H.m219Val, m219Err = H.m219Err;
  /* ===== الربط مع المتاجر ===== */
  var STORES_API = {
    channelsRpc: 'rpc_sales_channels_list',
    channelsArgs: function () { return {}; },
    storesRpc: 'rpc_stores_list',
    storesArgs: function () { return {}; },
    storeSaveRpc: 'rpc_store_save',
    storeSaveArgs: function (st) { return { p_store: st }; },
    connsRpc: 'rpc_store_connections_list',
    connsArgs: function (storeId) { return { p_store_id: storeId || null }; },
    connSaveRpc: 'rpc_store_connection_save',
    connSaveArgs: function (c) { return { p_connection: c }; }
  };
  var STORE_STEPS_TXT = [
    { n: 1, t: 'اختيار المنصة', d: 'تختار المتجر اللي هتربطه.' },
    { n: 2, t: 'ربط الحساب', d: 'تفويض البرنامج على المتجر.' },
    { n: 3, t: 'نشر الأصناف', d: 'الأصناف والأسعار تتنشر على المتجر.' },
    { n: 4, t: 'استقبال الأوردرات', d: 'أوردرات المتجر تنزل كفواتير.' },
    { n: 5, t: 'المزامنة', d: 'المخزون والأسعار يتحدّثوا باستمرار.' }
  ];
  var STORE = { channels: null, stores: null, conns: null, sel: null, busy: false, err: null, cerr: null };

  function showStores() {
    var scr = document.getElementById('screen');
    if (!scr) return;
    window.__m219cur = 'stores';
    scr.innerHTML = '<div class="phead"><div class="ptitle"><h2>الربط مع المتاجر</h2>' +
      '<span class="count" id="stCnt">—</span></div>' +
      '<div class="acts">' + btn('متجر جديد', 'plus', 'p', 'data-stnew') + '</div></div>' +
      '<div class="card sec"><h4>١. اختيار المنصة</h4>' +
      '<div class="mut" style="font-size:11.5px;line-height:1.8;margin-bottom:10px">قنوات البيع المسجّلة على البرنامج. اختار قناة تشوف متاجرها.</div>' +
      '<div id="stChannels"><div class="mut" style="font-size:12px">بيجيب القنوات…</div></div></div>' +
      '<div class="card sec"><h4>المتاجر</h4>' +
      '<div id="stStores"><div class="mut" style="font-size:12px">بيجيب المتاجر…</div></div></div>' +
      '<div id="stConnWrap"></div>';

    var chBox = scr.querySelector('#stChannels');
    var stBox = scr.querySelector('#stStores');
    var connWrap = scr.querySelector('#stConnWrap');
    var cnt = scr.querySelector('#stCnt');

    function paintChannels() {
      var rows = STORE.channels || [];
      if (!rows.length) {
        chBox.innerHTML = m219Empty('مفيش قنوات بيع مسجّلة', 'قنوات البيع بتتضاف من إعدادات المبيعات، وبعدها تظهر هنا للربط.', 'shopping-bag');
        return;
      }
      chBox.innerHTML = '<div class="mcards">' + rows.map(function (c) {
        var id = String(m219Val(c, ['id']) || '');
        var nm = String(m219Val(c, ['name_ar', 'name']) || id);
        var tp = String(m219Val(c, ['channel_type']) || '');
        var on = STORE.selChannel === id;
        return '<button class="card mcard" data-stch="' + esc(id) + '" style="text-align:start;cursor:pointer' +
          (on ? ';border-color:#6d28d9;box-shadow:0 0 0 2px #ede9fe' : '') + '">' +
          '<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">' +
          '<span class="chip violet">' + icon('shopping-bag', 14) + '</span><b style="font-size:12.5px">' + esc(nm) + '</b></div>' +
          '<div class="mut" style="font-size:11px">' + esc(tp || '—') + '</div></button>';
      }).join('') + '</div>';
    }

    function paintStores() {
      if (STORE.busy) { stBox.innerHTML = '<div class="mut" style="font-size:12px">بيجيب المتاجر…</div>'; return; }
      if (STORE.err) { stBox.innerHTML = m219Err(STORE.err); return; }
      var rows = STORE.stores || [];
      cnt.textContent = rows.length ? rows.length + ' متجر' : 'فاضي';
      if (!rows.length) {
        stBox.innerHTML = m219Empty('مفيش متاجر مربوطة', 'أضف متجر بالزرار فوق: الكود والاسم والقناة ورابط المتجر.', 'shopping-bag');
        return;
      }
      stBox.innerHTML = m219Table(
        [{ k: 'code', t: 'الكود' }, { k: 'name', t: 'المتجر' }, { k: 'ch', t: 'القناة' }, { k: 'url', t: 'الرابط' }, { k: 'active', t: 'الحالة' }],
        rows,
        function (r, k) {
          if (k === 'code') return '<span dir="ltr">' + esc(String(m219Val(r, ['code']) || '—')) + '</span>';
          if (k === 'name') return esc(String(m219Val(r, ['name']) || '—'));
          if (k === 'ch') {
            var cid = m219Val(r, ['channel_id']);
            var c = (STORE.channels || []).filter(function (x) { return String(m219Val(x, ['id'])) === String(cid); })[0];
            return c ? esc(String(m219Val(c, ['name_ar', 'name']) || '')) : '<span class="mut">—</span>';
          }
          if (k === 'url') {
            var u = m219Val(r, ['url']);
            return u ? '<span dir="ltr" style="font-size:11px">' + esc(String(u)) + '</span>' : '<span class="mut">—</span>';
          }
          var a = m219Val(r, ['is_active', 'active']);
          return a === false ? '<span class="chip red">موقوف</span>' : '<span class="chip green">مفعّل</span>';
        }
      );
      stBox.querySelectorAll('[data-row]').forEach(function (tr) {
        tr.style.cursor = 'pointer';
        tr.addEventListener('click', function () {
          STORE.sel = m219Val(rows[Number(tr.getAttribute('data-row'))], ['id']);
          loadConns();
        });
      });
    }

    function paintConns() {
      if (!STORE.sel) { connWrap.innerHTML = ''; return; }
      var store = (STORE.stores || []).filter(function (x) { return String(m219Val(x, ['id'])) === String(STORE.sel); })[0] || {};
      var sName = String(m219Val(store, ['name']) || '');
      var head = '<div class="card sec"><h4>خطوات الربط — ' + esc(sName) + '</h4>';
      if (STORE.cbusy) { connWrap.innerHTML = head + '<div class="mut" style="font-size:12px">بيجيب حالة الربط…</div></div>'; return; }
      if (STORE.cerr) { connWrap.innerHTML = head + m219Err(STORE.cerr) + '</div>'; return; }
      var conns = STORE.conns || [];
      var conn = conns[0] || null;
      var steps = (conn && Array.isArray(conn.steps)) ? conn.steps : [];
      var body = '';
      if (conn) {
        var st = String(m219Val(conn, ['status']) || '');
        var acc = m219Val(conn, ['account_label']);
        var err = m219Val(conn, ['last_error']);
        var sync = m219Val(conn, ['last_sync_at']);
        body += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">' +
          '<span class="chip">' + esc(st || 'بدون حالة') + '</span>' +
          (acc ? '<span class="chip">' + esc(String(acc)) + '</span>' : '') +
          (sync ? '<span class="chip">آخر مزامنة: ' + esc(String(sync).slice(0, 10)) + '</span>' : '') + '</div>';
        if (err) body += m219Err(String(err));
      }
      var byNo = {};
      steps.forEach(function (x) { byNo[Number(m219Val(x, ['step_no']))] = x; });
      body += STORE_STEPS_TXT.map(function (sd) {
        var st2 = byNo[sd.n];
        var status = st2 ? String(m219Val(st2, ['status']) || '') : '';
        var done = /done|complete|تم|مكتمل/i.test(status);
        var title = st2 ? String(m219Val(st2, ['title_ar']) || sd.t) : sd.t;
        var notes = st2 ? m219Val(st2, ['notes']) : null;
        return '<div style="display:flex;gap:10px;align-items:flex-start;padding:9px 0' +
          (sd.n < 5 ? ';border-bottom:1px solid #f0eff5' : '') + '">' +
          '<span class="chip ' + (done ? 'green' : '') + '" style="flex:0 0 auto">' + sd.n + '</span>' +
          '<div style="flex:1"><div style="font-size:12.5px;font-weight:700">' + esc(title) +
          (done ? ' <span class="mut" style="font-weight:400;font-size:11px">✓ تم</span>' : '') +
          (status && !done ? ' <span class="mut" style="font-weight:400;font-size:11px">(' + esc(status) + ')</span>' : '') +
          '</div><div class="mut" style="font-size:11px;line-height:1.75">' + esc(String(notes || sd.d)) + '</div></div>' +
          (sd.n === 2 && !done ? btn('ربط الحساب', 'link', 'p', 'data-stconnect') : '') + '</div>';
      }).join('');
      connWrap.innerHTML = head + body + '<div id="stNote" style="display:none;margin-top:10px"></div></div>';
      var cb = connWrap.querySelector('[data-stconnect]');
      if (cb) cb.addEventListener('click', function () { connectForm(store, conn); });
    }

    function connectForm(store, conn) {
      var chId = m219Val(store, ['channel_id']);
      var ch = (STORE.channels || []).filter(function (x) { return String(m219Val(x, ['id'])) === String(chId); })[0] || {};
      var provider = String(m219Val(ch, ['code']) || m219Val(ch, ['name_ar']) || '');
      var over = document.createElement('div');
      over.className = 'over';
      over.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="ربط الحساب" style="max-width:520px">' +
        '<header><h4>ربط حساب ' + esc(String(m219Val(store, ['name']) || '')) + '</h4><button data-x aria-label="إغلاق">' + icon('x') + '</button></header>' +
        '<div class="mb"><div class="mut" style="font-size:11.5px;line-height:1.8;margin-bottom:10px">' +
        'اكتب اسم الحساب على المتجر (البريد أو اسم المتجر عند المزوّد). الربط نفسه بيتفعّل من مزوّد المنصة — ' +
        'الحفظ هنا بيسجّل الحساب وحالته على البرنامج.</div>' +
        '<label><div class="mut" style="font-size:11px;margin-bottom:4px">اسم الحساب على المتجر</div>' +
        '<input class="ctl" id="stAcc" dir="ltr" style="height:32px;width:100%" value="' + esc(String(m219Val(conn || {}, ['account_label']) || '')) + '"></label>' +
        '<div class="mut" style="font-size:11px;margin-top:8px">المنصة: ' + esc(provider || '—') + '</div>' +
        '<div id="stFormErr" style="display:none;margin-top:10px"></div></div>' +
        '<div class="mf">' + btn('حفظ', 'check', 'p', 'data-stok') + btn('إلغاء', '', '', 'data-x') + '</div></div>';
      document.body.append(over);
      over.addEventListener('click', async function (e) {
        e.stopPropagation();
        if (e.target === over || e.target.closest('[data-x]')) { over.remove(); return; }
        if (!e.target.closest('[data-stok]')) return;
        var errBox = over.querySelector('#stFormErr');
        var acc = over.querySelector('#stAcc').value.trim();
        if (!acc) { errBox.style.display = 'block'; errBox.innerHTML = m219Err('اسم الحساب مطلوب.'); return; }
        var payload = { store_id: m219Val(store, ['id']), provider: provider || null, account_label: acc };
        if (conn && m219Val(conn, ['id'])) payload.id = m219Val(conn, ['id']);
        var okb = over.querySelector('[data-stok]');
        okb.disabled = true;
        var r = await window.__sb.rpc(STORES_API.connSaveRpc, STORES_API.connSaveArgs(payload));
        okb.disabled = false;
        if (r.error) { errBox.style.display = 'block'; errBox.innerHTML = m219Err(r.error.message); return; }
        over.remove();
        loadConns();
      });
    }

    function storeForm(row, after) {
      var v = row || {};
      var chOpts = (STORE.channels || []).map(function (c) {
        var id = String(m219Val(c, ['id']));
        var nm = String(m219Val(c, ['name_ar', 'name']) || id);
        var sel = String(m219Val(v, ['channel_id']) || STORE.selChannel || '') === id ? ' selected' : '';
        return '<option value="' + esc(id) + '"' + sel + '>' + esc(nm) + '</option>';
      }).join('');
      var over = document.createElement('div');
      over.className = 'over';
      over.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="متجر" style="max-width:520px">' +
        '<header><h4>' + (row ? 'تعديل متجر' : 'متجر جديد') + '</h4><button data-x aria-label="إغلاق">' + icon('x') + '</button></header>' +
        '<div class="mb"><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
        '<label><div class="mut" style="font-size:11px;margin-bottom:4px">الكود</div><input class="ctl" id="stC" dir="ltr" value="' + esc(String(m219Val(v, ['code']) || '')) + '" style="height:32px;width:100%"></label>' +
        '<label><div class="mut" style="font-size:11px;margin-bottom:4px">الاسم</div><input class="ctl" id="stN" value="' + esc(String(m219Val(v, ['name']) || '')) + '" style="height:32px;width:100%"></label>' +
        '<label><div class="mut" style="font-size:11px;margin-bottom:4px">القناة</div><select class="ctl" id="stCh" style="height:32px;width:100%"><option value="">— اختار قناة —</option>' + chOpts + '</select></label>' +
        '<label><div class="mut" style="font-size:11px;margin-bottom:4px">رابط المتجر</div><input class="ctl" id="stU" dir="ltr" value="' + esc(String(m219Val(v, ['url']) || '')) + '" placeholder="https://" style="height:32px;width:100%"></label>' +
        '</div><div style="margin-top:12px"><label style="display:flex;gap:6px;align-items:center;font-size:12px">' +
        '<input type="checkbox" id="stAct"' + (m219Val(v, ['is_active', 'active']) === false ? '' : ' checked') + '> مفعّل</label></div>' +
        '<div id="stErr" style="display:none;margin-top:10px"></div></div>' +
        '<div class="mf">' + btn('حفظ', 'check', 'p', 'data-stsave') + btn('إلغاء', '', '', 'data-x') + '</div></div>';
      document.body.append(over);
      over.addEventListener('click', async function (e) {
        e.stopPropagation();
        if (e.target === over || e.target.closest('[data-x]')) { over.remove(); return; }
        if (!e.target.closest('[data-stsave]')) return;
        var errBox = over.querySelector('#stErr');
        var code = over.querySelector('#stC').value.trim();
        var name = over.querySelector('#stN').value.trim();
        if (!code || !name) { errBox.style.display = 'block'; errBox.innerHTML = m219Err('الكود والاسم مطلوبين.'); return; }
        var payload = { code: code, name: name, channel_id: over.querySelector('#stCh').value || null,
          url: over.querySelector('#stU').value.trim() || null, is_active: over.querySelector('#stAct').checked };
        if (row && m219Val(row, ['id'])) payload.id = m219Val(row, ['id']);
        var okb = over.querySelector('[data-stsave]');
        okb.disabled = true;
        var r = await window.__sb.rpc(STORES_API.storeSaveRpc, STORES_API.storeSaveArgs(payload));
        okb.disabled = false;
        if (r.error) { errBox.style.display = 'block'; errBox.innerHTML = m219Err(r.error.message); return; }
        over.remove();
        after();
      });
    }

    async function loadChannels() {
      var r = await window.__sb.rpc(STORES_API.channelsRpc, STORES_API.channelsArgs());
      if (r.error) { STORE.channels = []; STORE.err = r.error.message; }
      else {
        var d = r.data;
        if (d && !Array.isArray(d)) d = d.rows || d.channels || d.data || [];
        STORE.channels = Array.isArray(d) ? d : [];
      }
      paintChannels();
    }
    async function loadStores() {
      STORE.busy = true; STORE.err = null; paintStores();
      var r = await window.__sb.rpc(STORES_API.storesRpc, STORES_API.storesArgs());
      STORE.busy = false;
      if (r.error) { STORE.err = r.error.message; STORE.stores = []; }
      else {
        var d = r.data;
        if (d && !Array.isArray(d)) d = d.rows || d.stores || d.data || [];
        STORE.stores = Array.isArray(d) ? d : [];
      }
      paintStores();
    }
    async function loadConns() {
      if (!STORE.sel) return;
      STORE.cbusy = true; STORE.cerr = null; paintConns();
      var r = await window.__sb.rpc(STORES_API.connsRpc, STORES_API.connsArgs(STORE.sel));
      STORE.cbusy = false;
      if (r.error) { STORE.cerr = r.error.message; STORE.conns = []; }
      else {
        var d = r.data;
        if (d && !Array.isArray(d)) d = d.rows || d.connections || d.data || (d.id ? [d] : []);
        STORE.conns = Array.isArray(d) ? d : [];
      }
      paintConns();
    }

    chBox.addEventListener('click', function (e) {
      var b = e.target.closest('[data-stch]');
      if (!b) return;
      STORE.selChannel = b.getAttribute('data-stch');
      paintChannels();
    });
    scr.querySelector('[data-stnew]').addEventListener('click', function () { storeForm(null, loadStores); });
    loadChannels();
    loadStores();
  }
  window.__showStoresReal = showStores;
})();

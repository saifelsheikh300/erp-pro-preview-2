/* ============================================================
   masters219.js — شاشات الماستر بتقرا من الداتابيز وبتتفلتر من السيرفر
   مجموعات العملاء · مناطق المبيعات · قواعد شروط الدفع · برامج الولاء · مناديب المبيعات
   البحث والترقيم بيتبعتوا للدالة نفسها (p_search / p_page / p_size)
   وتصميم الشاشة زي ما هو. أي فشل بيظهر برسالة السيرفر الحقيقية مش بصفوف فاضية.
   ============================================================ */
(function () {
  'use strict';

  function sb() { return window.__sb; }

  var MAP = {
    'customer-groups': { rpc: 'rpc_customer_groups_list', cols: ['code', 'name', 'parentName', 'priceListName'] },
    'territories': { rpc: 'rpc_territories_list', cols: ['code', 'name', 'parentName', 'regionName'] },
    'payment-term-rules': { rpc: 'rpc_payment_terms_list', cols: ['code', 'name', 'days', 'discountPercent'] },
    'loyalty-programs': { rpc: 'rpc_loyalty_programs_list', cols: ['code', 'name', 'type', 'pointsPerAmount'] },
    'sales-persons': { rpc: 'rpc_sales_persons_list', cols: ['code', 'name', 'team', 'isActive'] }
  };

  var SRV = {};   // حالة كل شاشة: الصفحة الحالية، حجم الصفحة، نص البحث، الإجمالي

  function st(key) {
    if (!SRV[key]) SRV[key] = { page: 1, size: 20, search: '', total: 0, cells: [], err: null, loading: false };
    return SRV[key];
  }

  function cell(v) {
    if (v === null || v === undefined || v === '') return '—';
    if (typeof v === 'boolean') return v ? '✓' : '○';
    if (typeof v === 'object') return '—';
    return String(v);
  }
  function pick(row, keys) {
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (row && row[k] !== undefined && row[k] !== null && row[k] !== '') return row[k];
    }
    return '';
  }
  function toCells(rows, cols) {
    return (rows || []).map(function (r) {
      var c = cols.map(function (k) { return cell(pick(r, [k, k.replace('Name', '_name'), k.replace('Percent', '_percent')])); });
      if (c.every(function (x) { return x === '—'; })) {
        c = Object.keys(r).filter(function (k) { return k !== 'id' && k.indexOf('_id') < 0; })
          .slice(0, 4).map(function (k) { return cell(r[k]); });
      }
      return c;
    });
  }
  function rowsOf(data) {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (Array.isArray(data.rows)) return data.rows;
    return [];
  }

  function apply(key) {
    if (typeof LISTS === 'undefined' || !LISTS[key]) return false;
    var entry = LISTS[key], s = st(key);
    entry.rows = function () { return s.cells; };
    entry.__db = true;
    return true;
  }

  async function load(key) {
    var s = st(key);
    if (s.loading) return;
    s.loading = true;
    try {
      var args = { p_page: s.page, p_size: s.size };
      if (s.search) args.p_search = s.search;
      var r = await sb().rpc(MAP[key].rpc, args);
      if (r.error) {
        s.err = r.error.message;
        s.cells = []; s.total = 0;
      } else {
        s.err = null;
        s.total = (r.data && r.data.total) || 0;
        s.cells = toCells(rowsOf(r.data), MAP[key].cols);
      }
    } catch (e) {
      s.err = (e && e.message) || String(e);
      s.cells = []; s.total = 0;
    } finally {
      s.loading = false;
    }
    render(key);
  }

  function render(key) {
    if (typeof ROUTE !== 'undefined' && ROUTE !== key) return;
    var s = st(key);
    if (typeof L === 'undefined' || !L || L.key !== key) return;
    try {
      L.rows = s.cells;
      L.q = '';        // الفلترة بقت على السيرفر، مش على الصفوف الظاهرة
      L.page = 0;
      table();
    } catch (e) { return; }

    var tbl = document.getElementById('tbl');
    if (!tbl) return;

    // رسالة السيرفر الحقيقية لو الدالة رجعت خطأ
    if (s.err) {
      var box = document.createElement('div');
      box.className = 'card';
      box.setAttribute('style', 'border-color:#e7b7b7;background:#fff6f6;color:#a01b1b;padding:12px;margin-bottom:10px;font-size:12.5px');
      box.textContent = 'تعذّر تحميل البيانات: ' + s.err;
      tbl.parentNode.insertBefore(box, tbl);
    }

    // الإجمالي في عنوان الشاشة
    var cnt = document.querySelector('#screen .ptitle .count');
    if (cnt) cnt.textContent = String(s.total);

    // نص الترقيم من إجمالي السيرفر
    var pager = tbl.querySelector('.pager');
    if (pager) {
      var pages = Math.max(1, Math.ceil(s.total / s.size));
      var from = (s.page - 1) * s.size;
      var shown = Math.min(s.size, Math.max(0, s.total - from));
      var label = pager.querySelector('span');
      if (label) {
        label.innerHTML = s.total
          ? 'عرض <bdi dir="ltr">' + (from + 1) + '–' + (from + shown) + '</bdi> من ' + s.total
          : '0';
      }
      var prev = pager.querySelector('[data-act="prev"]');
      var next = pager.querySelector('[data-act="next"]');
      if (prev) prev.disabled = s.page <= 1;
      if (next) next.disabled = s.page >= pages;
    }

    // بحث السيرفر
    var q = document.getElementById('q');
    if (q && !q.__m219) {
      var fresh = q.cloneNode(true);
      fresh.__m219 = true;
      fresh.value = s.search;
      q.parentNode.replaceChild(fresh, q);
      var timer = null;
      fresh.addEventListener('input', function () {
        var v = fresh.value.trim();
        clearTimeout(timer);
        timer = setTimeout(function () {
          s.search = v;
          s.page = 1;
          load(key);
        }, 350);
      });
      fresh.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          clearTimeout(timer);
          s.search = fresh.value.trim();
          s.page = 1;
          load(key);
        }
      });
    }
  }

  function install() {
    if (window.__m219) return;
    if (typeof window.openRoute !== 'function' || typeof ACT === 'undefined') return;
    window.__m219 = true;

    var origOpen = window.openRoute;
    window.openRoute = function (r, t) {
      if (!MAP[r]) return origOpen.apply(this, arguments);
      var s = st(r);
      s.page = 1; s.search = '';
      apply(r);
      var out = origOpen.apply(this, arguments);
      load(r);
      return out;
    };

    // الترقيم من السيرفر
    var oPrev = ACT.prev, oNext = ACT.next, oClear = ACT.clear;
    ACT.prev = function () {
      if (!MAP[ROUTE]) return oPrev.apply(this, arguments);
      var s = st(ROUTE);
      if (s.page > 1) { s.page--; load(ROUTE); }
    };
    ACT.next = function () {
      if (!MAP[ROUTE]) return oNext.apply(this, arguments);
      var s = st(ROUTE);
      var pages = Math.max(1, Math.ceil(s.total / s.size));
      if (s.page < pages) { s.page++; load(ROUTE); }
    };
    ACT.clear = function () {
      if (!MAP[ROUTE]) return oClear.apply(this, arguments);
      var s = st(ROUTE);
      s.search = ''; s.page = 1;
      var q = document.getElementById('q');
      if (q) q.value = '';
      load(ROUTE);
    };
  }

  // أداة اختبار: تغيير حجم الصفحة من الكونسول فقط
  window.__m219set = function (key, size) {
    if (!MAP[key]) return 'no key';
    var s = st(key);
    s.size = size; s.page = 1;
    if (typeof ROUTE !== 'undefined' && ROUTE === key) load(key);
    return { size: s.size, page: s.page };
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(install, 1200); });
  else setTimeout(install, 1200);
  setTimeout(install, 3000);
})();

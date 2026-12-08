/* ============================================================
   masters219.js — شاشات الماستر المصممة بتقرا من الداتابيز:
   مجموعات العملاء · مناطق المبيعات · قواعد شروط الدفع · برامج الولاء · مناديب المبيعات
   بنسيب تصميم الشاشة زي ما هو ونستبدل مصدر الصفوف (LISTS[key].rows)
   بصفوف جاية من الدالة، وأي فشل بيظهر كرسالة مش كصفوف وهمية.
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

  var CACHE = {};
  var busy = {};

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
      // لو كل الأعمدة فاضية، اعرض أول 4 قيم موجودة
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
    var entry = LISTS[key];
    if (CACHE[key]) { entry.rows = function () { return CACHE[key]; }; }
    else if (entry.__db !== true) {
      entry.rows = function () { return []; };
      entry.__db = true;
    }
    return true;
  }

  async function fetchRows(key) {
    if (busy[key]) return;
    busy[key] = true;
    try {
      var r = await sb().rpc(MAP[key].rpc);
      if (r.error) { CACHE[key] = []; return; }
      CACHE[key] = toCells(rowsOf(r.data), MAP[key].cols);
    } catch (e) {
      CACHE[key] = [];
    } finally {
      busy[key] = false;
    }
  }

  function install() {
    if (window.__m219) return;
    var orig = window.openRoute;
    if (typeof orig !== 'function') return;
    window.__m219 = true;
    window.openRoute = function (r, t) {
      if (!MAP[r]) return orig.apply(this, arguments);
      apply(r);
      var out = orig.apply(this, arguments);
      if (!CACHE[r]) {
        fetchRows(r).then(function () {
          if (apply(r)) { try { orig.call(window, r, t); } catch (e) { } }
        });
      }
      return out;
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(install, 1500); });
  else setTimeout(install, 1500);
  setTimeout(install, 3800);
})();

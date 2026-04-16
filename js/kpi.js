/* ═══════════════════════════════════════
   kpi.js — KPI calculation helpers
═══════════════════════════════════════ */

'use strict';

window.KPI = (function () {

  /* ─── Format helpers ─── */
  function fmtCurrency(val) {
    if (val >= 1_000_000) return '$' + (val / 1_000_000).toFixed(2) + 'M';
    if (val >= 1_000)     return '$' + (val / 1_000).toFixed(1) + 'K';
    return '$' + val.toFixed(2);
  }

  function fmtNumber(val) {
    if (val >= 1_000_000) return (val / 1_000_000).toFixed(2) + 'M';
    if (val >= 1_000)     return (val / 1_000).toFixed(1) + 'K';
    return String(Math.round(val));
  }

  function fmtPct(val) {
    const sign = val >= 0 ? '+' : '';
    return sign + val.toFixed(1) + '%';
  }

  /* ─── Compute main KPIs from filtered rows ─── */
  function compute(rows, allRows) {
    if (!rows || rows.length === 0) {
      return {
        totalRevenue: 0,
        totalOrders:  0,
        avgOrderValue: 0,
        totalUnits:   0,
      };
    }

    const totalRevenue  = rows.reduce((s, r) => s + r.revenue, 0);
    const totalOrders   = rows.length;
    const avgOrderValue = totalRevenue / totalOrders;
    const totalUnits    = rows.reduce((s, r) => s + r.quantity, 0);

    return { totalRevenue, totalOrders, avgOrderValue, totalUnits };
  }

  /* ─── Compute trend vs prior period ─── */
  function computeTrend(currentRows, allRows, dateFrom, dateTo) {
    if (!dateFrom || !dateTo || !allRows || allRows.length === 0) return null;

    const from = new Date(dateFrom);
    const to   = new Date(dateTo);
    const periodMs = to - from;

    const prevTo   = new Date(from - 1);          // day before range
    const prevFrom = new Date(prevTo - periodMs);  // same duration before

    const prevFStr = prevFrom.toISOString().slice(0, 10);
    const prevTStr = prevTo.toISOString().slice(0, 10);

    const prevRows = allRows.filter(r => r.date >= prevFStr && r.date <= prevTStr);
    const currKpi  = compute(currentRows, allRows);
    const prevKpi  = compute(prevRows, allRows);

    return {
      revenue: prevKpi.totalRevenue  ? ((currKpi.totalRevenue  - prevKpi.totalRevenue)  / prevKpi.totalRevenue  * 100) : null,
      orders:  prevKpi.totalOrders   ? ((currKpi.totalOrders   - prevKpi.totalOrders)   / prevKpi.totalOrders   * 100) : null,
      aov:     prevKpi.avgOrderValue ? ((currKpi.avgOrderValue - prevKpi.avgOrderValue) / prevKpi.avgOrderValue * 100) : null,
      units:   prevKpi.totalUnits    ? ((currKpi.totalUnits    - prevKpi.totalUnits)    / prevKpi.totalUnits    * 100) : null,
    };
  }

  /* ─── Animate count-up effect ─── */
  function animateValue(el, startNum, endNum, duration, formatter) {
    if (!el) return;
    const start = performance.now();
    function update(ts) {
      const elapsed = ts - start;
      const progress = Math.min(elapsed / duration, 1);
      // ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startNum + (endNum - startNum) * eased;
      el.textContent = formatter(current);
      el.classList.add('updating');
      if (progress < 1) requestAnimationFrame(update);
      else {
        el.textContent = formatter(endNum);
        el.classList.remove('updating');
      }
    }
    requestAnimationFrame(update);
  }

  /* ─── Render the KPI strip ─── */
  function render(rows, allRows, dateFrom, dateTo) {
    const kpi   = compute(rows, allRows);
    const trend = computeTrend(rows, allRows, dateFrom, dateTo);

    // Revenue
    animateValue(
      document.getElementById('kpi-revenue-val'),
      0, kpi.totalRevenue, 800, fmtCurrency
    );
    renderTrend('kpi-revenue-trend', trend?.revenue);

    // Orders
    animateValue(
      document.getElementById('kpi-orders-val'),
      0, kpi.totalOrders, 800, fmtNumber
    );
    renderTrend('kpi-orders-trend', trend?.orders);

    // AOV
    animateValue(
      document.getElementById('kpi-aov-val'),
      0, kpi.avgOrderValue, 800, fmtCurrency
    );
    renderTrend('kpi-aov-trend', trend?.aov);

    // Units
    animateValue(
      document.getElementById('kpi-units-val'),
      0, kpi.totalUnits, 800, fmtNumber
    );
    renderTrend('kpi-units-trend', trend?.units);
  }

  function renderTrend(elId, pct) {
    const el = document.getElementById(elId);
    if (!el) return;
    if (pct === null || pct === undefined) {
      el.textContent = '';
      el.className = 'kpi-trend neutral';
      return;
    }
    const isUp = pct >= 0;
    el.className = 'kpi-trend ' + (isUp ? 'up' : 'down');
    el.textContent = (isUp ? '▲ ' : '▼ ') + fmtPct(Math.abs(pct)) + ' vs prior period';
  }

  return { compute, computeTrend, render, fmtCurrency, fmtNumber, fmtPct };
})();

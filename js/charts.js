/* ═══════════════════════════════════════
   charts.js — All Chart.js chart definitions
═══════════════════════════════════════ */

'use strict';

window.Charts = (function () {

  /* ─── Global Chart.js defaults ─── */
  Chart.defaults.color = '#94a3b8';
  Chart.defaults.font.family = "'Inter', system-ui, sans-serif";
  Chart.defaults.font.size = 12;

  const charts = {};

  /* ─── Palette helpers ─── */
  const ACCENT    = '#7c3aed';
  const ACCENT_2  = '#06b6d4';
  const GRADIENT_STOPS = ['#7c3aed', '#9333ea', '#a855f7', '#06b6d4'];

  function makeGradient(ctx, colorStops, alpha = 0.7) {
    const g = ctx.createLinearGradient(0, 0, 0, ctx.canvas.height);
    g.addColorStop(0,   hexAlpha(colorStops[0], alpha));
    g.addColorStop(1,   hexAlpha(colorStops[colorStops.length - 1], 0.05));
    return g;
  }

  function hexAlpha(hex, alpha) {
    const r = parseInt(hex.slice(1,3),16);
    const g = parseInt(hex.slice(3,5),16);
    const b = parseInt(hex.slice(5,7),16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  /* ─── Shared tooltip style ─── */
  const tooltipPlugin = {
    backgroundColor: '#1e293b',
    titleColor: '#f1f5f9',
    bodyColor: '#94a3b8',
    borderColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    padding: 12,
    cornerRadius: 10,
    titleFont: { weight: '700', size: 13 },
    bodyFont: { size: 12 },
    displayColors: true,
    boxPadding: 4,
  };

  const gridStyle = {
    color: 'rgba(255,255,255,0.05)',
    drawBorder: false,
  };

  const tickStyle = {
    color: '#475569',
    font: { size: 11 },
    maxRotation: 0,
  };

  /* ══════════════════════════════════════
     1. REVENUE TREND — Line Chart
  ══════════════════════════════════════ */
  function buildTrendChart(labels, datasets) {
    destroyChart('trend');
    const ctx = document.getElementById('chart-trend').getContext('2d');
    const grad = makeGradient(ctx, GRADIENT_STOPS, 0.6);

    charts.trend = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: datasets[0]?.label || 'Revenue',
          data: datasets[0]?.data || [],
          borderColor: ACCENT,
          backgroundColor: grad,
          borderWidth: 2.5,
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointHoverRadius: 7,
          pointBackgroundColor: ACCENT,
          pointBorderColor: '#0a0e1a',
          pointBorderWidth: 2,
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        animation: { duration: 800, easing: 'easeOutQuart' },
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            ...tooltipPlugin,
            callbacks: {
              label: (ctx) => {
                const metric = ctx.dataset.label;
                const val = ctx.parsed.y;
                if (metric === 'Revenue' || metric === 'AOV')
                  return ` ${metric}: ${KPI.fmtCurrency(val)}`;
                return ` ${metric}: ${KPI.fmtNumber(val)}`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: gridStyle,
            ticks: { ...tickStyle, maxTicksLimit: 12 },
          },
          y: {
            grid: gridStyle,
            ticks: {
              ...tickStyle,
              callback: (v) => {
                const metric = charts.trend?.data?.datasets?.[0]?.label;
                if (metric === 'Revenue' || metric === 'AOV') return KPI.fmtCurrency(v);
                return KPI.fmtNumber(v);
              },
            },
          },
        },
      },
    });
  }

  function updateTrendDataset(label, data) {
    if (!charts.trend) return;
    charts.trend.data.datasets[0].label = label;
    charts.trend.data.datasets[0].data  = data;
    charts.trend.update('active');
  }

  /* ══════════════════════════════════════
     2. REGION — Doughnut Chart
  ══════════════════════════════════════ */
  function buildRegionChart(labels, values, colors) {
    destroyChart('region');
    const ctx = document.getElementById('chart-region').getContext('2d');

    charts.region = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data: values,
          backgroundColor: colors.map(c => hexAlpha(c, 0.85)),
          borderColor: colors,
          borderWidth: 2,
          hoverOffset: 8,
          hoverBorderWidth: 3,
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        animation: { duration: 900, easing: 'easeOutQuart' },
        cutout: '70%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#94a3b8', font: { size: 11 },
              padding: 12,
              boxWidth: 12, boxHeight: 12,
            },
          },
          tooltip: {
            ...tooltipPlugin,
            callbacks: {
              label: (ctx) => {
                const total = ctx.dataset.data.reduce((a,b)=>a+b, 0);
                const pct   = ((ctx.parsed / total) * 100).toFixed(1);
                return ` ${ctx.label}: ${KPI.fmtCurrency(ctx.parsed)} (${pct}%)`;
              },
            },
          },
        },
      },
    });
  }

  /* ══════════════════════════════════════
     3. CATEGORY — Horizontal Bar Chart
  ══════════════════════════════════════ */
  function buildCategoryChart(labels, values, colors) {
    destroyChart('category');
    const ctx = document.getElementById('chart-category').getContext('2d');

    charts.category = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Revenue',
          data: values,
          backgroundColor: colors.map(c => hexAlpha(c, 0.8)),
          borderColor: colors,
          borderWidth: 1.5,
          borderRadius: 6,
          borderSkipped: false,
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        indexAxis: 'y',
        animation: { duration: 800, easing: 'easeOutQuart' },
        plugins: {
          legend: { display: false },
          tooltip: {
            ...tooltipPlugin,
            callbacks: {
              label: (ctx) => ` Revenue: ${KPI.fmtCurrency(ctx.parsed.x)}`,
            },
          },
        },
        scales: {
          x: {
            grid: gridStyle,
            ticks: { ...tickStyle, callback: v => KPI.fmtCurrency(v) },
          },
          y: {
            grid: { display: false },
            ticks: { color: '#94a3b8', font: { size: 11.5, weight: '500' } },
          },
        },
      },
    });
  }

  /* ══════════════════════════════════════
     4. TOP PRODUCTS — Vertical Bar Chart
  ══════════════════════════════════════ */
  function buildProductsChart(labels, values) {
    destroyChart('products');
    const ctx = document.getElementById('chart-products').getContext('2d');

    // Gradient bars
    const maxVal = Math.max(...values);
    const bgColors = values.map((v, i) => {
      const t = i / Math.max(values.length - 1, 1);
      return hexAlpha(lerpColor('#7c3aed', '#06b6d4', t), 0.85);
    });
    const borderColors = bgColors.map(c => c.replace(/[\d.]+\)$/, '1)'));

    charts.products = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Revenue',
          data: values,
          backgroundColor: bgColors,
          borderColor: borderColors,
          borderWidth: 1.5,
          borderRadius: 6,
          borderSkipped: false,
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        animation: { duration: 800, easing: 'easeOutQuart' },
        plugins: {
          legend: { display: false },
          tooltip: {
            ...tooltipPlugin,
            callbacks: {
              label: (ctx) => ` Revenue: ${KPI.fmtCurrency(ctx.parsed.y)}`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              color: '#94a3b8', font: { size: 10.5 },
              maxRotation: 35, minRotation: 20,
            },
          },
          y: {
            grid: gridStyle,
            ticks: { ...tickStyle, callback: v => KPI.fmtCurrency(v) },
          },
        },
      },
    });
  }

  /* ══════════════════════════════════════
     5. MONTHLY HEATMAP — Grouped Bar
  ══════════════════════════════════════ */
  function buildHeatmapChart(months, categories, matrix, catColors) {
    destroyChart('heatmap');
    const ctx = document.getElementById('chart-heatmap').getContext('2d');

    const datasets = categories.map((cat, i) => ({
      label: cat,
      data: matrix[i],
      backgroundColor: hexAlpha(catColors[i], 0.75),
      borderColor: catColors[i],
      borderWidth: 1,
      borderRadius: 4,
    }));

    charts.heatmap = new Chart(ctx, {
      type: 'bar',
      data: { labels: months, datasets },
      options: {
        responsive: true, maintainAspectRatio: false,
        animation: { duration: 800 },
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: {
              color: '#94a3b8', font: { size: 11 },
              padding: 10, boxWidth: 10, boxHeight: 10,
            },
          },
          tooltip: {
            ...tooltipPlugin,
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${KPI.fmtCurrency(ctx.parsed.y)}`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { ...tickStyle },
            stacked: false,
          },
          y: {
            grid: gridStyle,
            ticks: { ...tickStyle, callback: v => KPI.fmtCurrency(v) },
          },
        },
      },
    });
  }

  /* ─── Destroy utility ─── */
  function destroyChart(key) {
    if (charts[key]) {
      charts[key].destroy();
      charts[key] = null;
    }
  }

  /* ─── Color lerp ─── */
  function lerpColor(a, b, t) {
    const ah = a.replace('#',''), bh = b.replace('#','');
    const ar = parseInt(ah.slice(0,2),16), ag = parseInt(ah.slice(2,4),16), ab = parseInt(ah.slice(4,6),16);
    const br = parseInt(bh.slice(0,2),16), bg = parseInt(bh.slice(2,4),16), bb = parseInt(bh.slice(4,6),16);
    const rr = Math.round(ar+(br-ar)*t), rg = Math.round(ag+(bg-ag)*t), rb = Math.round(ab+(bb-ab)*t);
    return '#' + [rr,rg,rb].map(v=>v.toString(16).padStart(2,'0')).join('');
  }

  /* ─── PUBLIC: main render call ─── */
  function renderAll(filtered, granularity, topN, trendMetric) {
    _renderTrend(filtered, granularity, trendMetric);
    _renderRegion(filtered);
    _renderCategory(filtered);
    _renderProducts(filtered, topN);
    _renderHeatmap(filtered);
  }

  /* ─── Trend ─── */
  function _renderTrend(rows, granularity, metric) {
    const buckets = bucketByTime(rows, granularity);
    const labels = Object.keys(buckets).sort();
    const data   = labels.map(k => {
      const g = buckets[k];
      if (metric === 'orders')  return g.length;
      if (metric === 'aov')     return g.reduce((s,r)=>s+r.revenue,0) / (g.length || 1);
      return g.reduce((s,r)=>s+r.revenue,0);  // revenue (default)
    });

    const labelMap = { revenue: 'Revenue', orders: 'Orders', aov: 'AOV' };
    if (!charts.trend) {
      buildTrendChart(labels, [{ label: labelMap[metric] || 'Revenue', data }]);
    } else {
      charts.trend.data.labels = labels;
      updateTrendDataset(labelMap[metric] || 'Revenue', data);
    }
  }

  /* ─── Region ─── */
  function _renderRegion(rows) {
    const map = groupBy(rows, 'region', r => r.revenue);
    const labels = Object.keys(map).sort((a,b)=>map[b]-map[a]);
    const values = labels.map(k => map[k]);
    const colors = labels.map(k => SalesData.getRegionColor(k));

    buildRegionChart(labels, values, colors);
  }

  /* ─── Category ─── */
  function _renderCategory(rows) {
    const map = groupBy(rows, 'category', r => r.revenue);
    const labels = Object.keys(map).sort((a,b)=>map[b]-map[a]);
    const values = labels.map(k => map[k]);
    const colors = labels.map(k => SalesData.getCategoryColor(k));

    buildCategoryChart(labels, values, colors);
  }

  /* ─── Products ─── */
  function _renderProducts(rows, topN) {
    const map = groupBy(rows, 'product', r => r.revenue);
    const sorted = Object.entries(map).sort((a,b)=>b[1]-a[1]).slice(0, topN);
    const labels = sorted.map(e => e[0]);
    const values = sorted.map(e => e[1]);
    buildProductsChart(labels, values);
  }

  /* ─── Heatmap ─── */
  function _renderHeatmap(rows) {
    const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    // Get top 5 categories by revenue
    const catMap = groupBy(rows, 'category', r => r.revenue);
    const topCats = Object.entries(catMap).sort((a,b)=>b[1]-a[1]).slice(0,5).map(e=>e[0]);

    // Get available months
    const monthSet = new Set(rows.map(r => r.date.slice(0,7)));
    const months   = Array.from(monthSet).sort();
    const monthLabels = months.map(m => {
      const [y, mo] = m.split('-');
      return MONTH_NAMES[parseInt(mo,10)-1] + ' ' + y.slice(2);
    });

    const matrix = topCats.map(cat => {
      const catRows = rows.filter(r => r.category === cat);
      return months.map(m => catRows.filter(r=>r.date.startsWith(m)).reduce((s,r)=>s+r.revenue,0));
    });

    const catColors = topCats.map(c => SalesData.getCategoryColor(c));
    buildHeatmapChart(monthLabels, topCats, matrix, catColors);
  }

  /* ─── Utils ─── */
  function groupBy(rows, key, valFn) {
    const map = {};
    for (const row of rows) {
      const k = row[key];
      map[k] = (map[k] || 0) + valFn(row);
    }
    return map;
  }

  function bucketByTime(rows, granularity) {
    const buckets = {};
    for (const row of rows) {
      const key = timeBucketKey(row.date, granularity);
      if (!buckets[key]) buckets[key] = [];
      buckets[key].push(row);
    }
    return buckets;
  }

  function timeBucketKey(dateStr, granularity) {
    const d = new Date(dateStr + 'T00:00:00');
    if (granularity === 'weekly') {
      // ISO week: find Monday
      const day = d.getDay() || 7;
      d.setDate(d.getDate() - day + 1);
      return d.toISOString().slice(0, 10);
    }
    if (granularity === 'quarterly') {
      const q = Math.ceil((d.getMonth() + 1) / 3);
      return `${d.getFullYear()}-Q${q}`;
    }
    // monthly (default)
    return dateStr.slice(0, 7);
  }

  return { renderAll, buildTrendChart, updateTrendDataset };
})();

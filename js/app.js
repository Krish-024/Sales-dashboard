/* ═══════════════════════════════════════
   app.js — Bootstrap, state, event wiring
═══════════════════════════════════════ */

'use strict';

(function () {

  /* ═══════════ APPLICATION STATE ═══════════ */
  const state = {
    allRows:     [],       // full parsed dataset
    filtered:    [],       // after filter application
    region:      [],       // active region filters (empty = all)
    category:    [],       // active category filters
    dateFrom:    '',
    dateTo:      '',
    granularity: 'monthly',
    topN:        10,
    trendMetric: 'revenue',
  };

  /* ═══════════ DOM REFS ═══════════ */
  const $ = id => document.getElementById(id);

  const emptyState      = $('empty-state');
  const dashContent     = $('dashboard-content');
  const importModal     = $('import-modal');
  const importFeedback  = $('import-feedback');
  const fileInput       = $('file-input');
  const dropZone        = $('drop-zone');
  const dateFrom        = $('date-from');
  const dateTo          = $('date-to');
  const topNSlider      = $('top-n-slider');
  const topNValue       = $('top-n-value');

  /* ═══════════ INIT ═══════════ */
  function init() {
    // Set default date range to current year
    const now = new Date();
    const yearStart = `${now.getFullYear()}-01-01`;
    const yearEnd   = now.toISOString().slice(0,10);
    if (dateFrom) { dateFrom.value = yearStart; state.dateFrom = yearStart; }
    if (dateTo)   { dateTo.value   = yearEnd;   state.dateTo   = yearEnd;   }

    wireEvents();
  }

  /* ═══════════ EVENT WIRING ═══════════ */
  function wireEvents() {
    // Import modal open/close
    $('open-import-btn')?.addEventListener('click', openModal);
    $('empty-import-btn')?.addEventListener('click', openModal);
    $('modal-close')?.addEventListener('click', closeModal);
    $('modal-cancel')?.addEventListener('click', closeModal);
    importModal?.addEventListener('click', e => {
      if (e.target === importModal) closeModal();
    });

    // Sample data
    $('load-sample-btn')?.addEventListener('click', loadSample);
    $('empty-sample-btn')?.addEventListener('click', loadSample);

    // File input
    fileInput?.addEventListener('change', e => {
      const f = e.target.files?.[0];
      if (f) handleFile(f);
    });

    // Drag & drop
    dropZone?.addEventListener('dragover', e => {
      e.preventDefault();
      dropZone.classList.add('drag-over');
    });
    dropZone?.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone?.addEventListener('drop', e => {
      e.preventDefault();
      dropZone.classList.remove('drag-over');
      const f = e.dataTransfer.files?.[0];
      if (f) handleFile(f);
    });

    // Date range
    $('apply-date-btn')?.addEventListener('click', () => {
      state.dateFrom = dateFrom?.value || '';
      state.dateTo   = dateTo?.value   || '';
      refresh();
    });

    // Granularity segmented control
    $('granularity-control')?.addEventListener('click', e => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      document.querySelectorAll('.seg-btn').forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-checked','false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-checked','true');
      state.granularity = btn.dataset.value;
      refresh();
    });

    // Top N slider
    topNSlider?.addEventListener('input', () => {
      state.topN = parseInt(topNSlider.value, 10);
      if (topNValue) topNValue.textContent = state.topN;
      refresh();
    });

    // Trend metric toggle
    ['revenue','orders','aov'].forEach(metric => {
      const btn = $(`trend-toggle-${metric}`);
      btn?.addEventListener('click', () => {
        document.querySelectorAll('.chart-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.trendMetric = metric;
        refresh();
      });
    });

    // Table search
    $('table-search')?.addEventListener('input', e => {
      Filters.setSearch(e.target.value);
    });

    // Table sort
    $('table-sort')?.addEventListener('change', e => {
      Filters.setSort(e.target.value);
    });

    // Clear filters
    $('clear-filters-btn')?.addEventListener('click', () => {
      state.region   = [];
      state.category = [];
      state.dateFrom = dateFrom?.value || '';
      state.dateTo   = dateTo?.value   || '';
      Filters.syncSlicers(state);
      refresh();
    });

    // Export CSV
    $('export-csv-btn')?.addEventListener('click', () => {
      if (state.filtered.length === 0) return;
      SalesData.exportCSV(state.filtered, 'sales_export.csv');
    });

    // ESC closes modal
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeModal();
    });
  }

  /* ═══════════ MODAL ═══════════ */
  function openModal() {
    importModal?.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    hideImportFeedback();
  }

  function closeModal() {
    importModal?.classList.add('hidden');
    document.body.style.overflow = '';
    if (fileInput) fileInput.value = '';
  }

  function showImportFeedback(msg, type) {
    if (!importFeedback) return;
    importFeedback.textContent = msg;
    importFeedback.className   = `import-feedback ${type}`;
    importFeedback.classList.remove('hidden');
  }

  function hideImportFeedback() {
    importFeedback?.classList.add('hidden');
  }

  /* ═══════════ DATA LOADING ═══════════ */
  async function handleFile(file) {
    showImportFeedback('⏳ Parsing file…', '');
    try {
      const rows = await SalesData.parseFile(file);
      if (!rows || rows.length === 0) throw new Error('File contains no valid data rows');
      showImportFeedback(`✓ Imported ${rows.length.toLocaleString()} records from "${file.name}"`, 'success');
      setTimeout(() => {
        closeModal();
        loadData(rows);
      }, 1200);
    } catch (err) {
      showImportFeedback('✗ ' + err.message, 'error');
    }
  }

  function loadSample() {
    closeModal();
    const rows = SalesData.generateSampleData();
    loadData(rows);
  }

  function loadData(rows) {
    state.allRows = rows;

    // Auto-set date range from data
    const dates = rows.map(r => r.date).sort();
    state.dateFrom = dates[0];
    state.dateTo   = dates[dates.length - 1];
    if (dateFrom) dateFrom.value = state.dateFrom;
    if (dateTo)   dateTo.value   = state.dateTo;

    // Build slicers
    Filters.buildSlicers(rows, state, refresh);

    // Show dashboard
    showDashboard();
    refresh();
  }

  /* ═══════════ DASHBOARD SHOW/HIDE ═══════════ */
  function showDashboard() {
    emptyState?.classList.add('hidden');
    dashContent?.classList.remove('hidden');
  }

  /* ═══════════ REFRESH ═══════════ */
  function refresh() {
    if (state.allRows.length === 0) return;

    // Apply filters
    state.filtered = Filters.applyFilters(state.allRows, state);

    // KPIs
    KPI.render(state.filtered, state.allRows, state.dateFrom, state.dateTo);

    // Charts
    Charts.renderAll(state.filtered, state.granularity, state.topN, state.trendMetric);

    // Table
    Filters.renderTable(state.filtered);

    // Info panel
    Filters.updateDatasetInfo(state.allRows, state.filtered);
  }

  /* ─── Start ─── */
  document.addEventListener('DOMContentLoaded', init);

})();

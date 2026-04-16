/* ═══════════════════════════════════════
   filters.js — Filter/slicer logic + table
═══════════════════════════════════════ */

'use strict';

window.Filters = (function () {

  const PAGE_SIZE = 12;
  let _currentPage = 1;
  let _tableRows   = [];
  let _searchQuery = '';
  let _sortKey     = 'date-desc';

  /* ─── Category badge colours ─── */
  const BADGE_BG = {
    'Electronics':    'rgba(124,58,237,0.15)',
    'Clothing':       'rgba(6,182,212,0.15)',
    'Home & Garden':  'rgba(245,158,11,0.15)',
    'Sports':         'rgba(16,185,129,0.15)',
    'Beauty':         'rgba(236,72,153,0.15)',
    'Books':          'rgba(249,115,22,0.15)',
    'Toys':           'rgba(139,92,246,0.15)',
    'Automotive':     'rgba(239,68,68,0.15)',
  };
  const BADGE_COLOR = {
    'Electronics':    '#a78bfa',
    'Clothing':       '#67e8f9',
    'Home & Garden':  '#fcd34d',
    'Sports':         '#6ee7b7',
    'Beauty':         '#f9a8d4',
    'Books':          '#fdba74',
    'Toys':           '#c4b5fd',
    'Automotive':     '#fca5a5',
  };

  /* ─── Build slicer chips from data ─── */
  function buildSlicers(allRows, state, onChange) {
    const regions    = [...new Set(allRows.map(r => r.region))].sort();
    const categories = [...new Set(allRows.map(r => r.category))].sort();

    _buildSlicer('filter-region',   regions,    'region',   state, onChange);
    _buildSlicer('filter-category', categories, 'category', state, onChange);
  }

  function _buildSlicer(containerId, items, dimension, state, onChange) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';

    // "All" chip
    const allChip = _createChip('All', 'all', dimension, state, onChange);
    container.appendChild(allChip);

    items.forEach(item => {
      const chip = _createChip(item, item, dimension, state, onChange);
      container.appendChild(chip);
    });

    _syncSlicerActive(containerId, state[dimension]);
  }

  function _createChip(label, value, dimension, state, onChange) {
    const chip = document.createElement('div');
    chip.className = 'slicer-chip';
    chip.dataset.value = value;
    chip.dataset.dim   = dimension;

    // Colour dot for regions/categories
    const dot = document.createElement('span');
    dot.className = 'slicer-dot';
    if (value === 'all') {
      dot.style.background = 'linear-gradient(135deg, #7c3aed, #06b6d4)';
    } else if (dimension === 'region') {
      dot.style.background = SalesData.getRegionColor(value);
    } else {
      dot.style.background = SalesData.getCategoryColor(value);
    }

    chip.appendChild(dot);
    chip.appendChild(document.createTextNode(label));

    chip.addEventListener('click', () => {
      if (value === 'all') {
        state[dimension] = [];
      } else {
        const idx = state[dimension].indexOf(value);
        if (idx >= 0) {
          state[dimension].splice(idx, 1);
        } else {
          state[dimension].push(value);
        }
      }
      _syncSlicerActive(chip.closest('.slicer-group').id, state[dimension]);
      onChange();
    });

    return chip;
  }

  function _syncSlicerActive(containerId, selected) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const chips = container.querySelectorAll('.slicer-chip');
    chips.forEach(c => {
      const v = c.dataset.value;
      if (v === 'all') {
        c.classList.toggle('active', selected.length === 0);
      } else {
        c.classList.toggle('active', selected.includes(v));
      }
    });
  }

  function syncSlicers(state) {
    _syncSlicerActive('filter-region', state.region);
    _syncSlicerActive('filter-category', state.category);
  }

  /* ─── Apply filters to full dataset ─── */
  function applyFilters(allRows, state) {
    return allRows.filter(row => {
      if (state.region.length   && !state.region.includes(row.region))     return false;
      if (state.category.length && !state.category.includes(row.category)) return false;
      if (state.dateFrom && row.date < state.dateFrom) return false;
      if (state.dateTo   && row.date > state.dateTo)   return false;
      return true;
    });
  }

  /* ─── Dataset info panel ─── */
  function updateDatasetInfo(allRows, filteredRows) {
    const dates = allRows.map(r => r.date).sort();
    document.getElementById('info-records').textContent   = filteredRows.length.toLocaleString();
    document.getElementById('info-daterange').textContent = dates[0] + ' – ' + dates[dates.length-1];
    document.getElementById('info-products').textContent  = new Set(allRows.map(r => r.product)).size;
    document.getElementById('info-regions').textContent   = new Set(allRows.map(r => r.region)).size;
  }

  /* ═══════════ TABLE ═══════════ */

  function renderTable(rows) {
    _tableRows   = rows;
    _currentPage = 1;
    _renderCurrentPage();
  }

  function _getProcessedRows() {
    let rows = [..._tableRows];

    // Search
    if (_searchQuery) {
      const q = _searchQuery.toLowerCase();
      rows = rows.filter(r =>
        r.product.toLowerCase().includes(q) ||
        r.region.toLowerCase().includes(q)  ||
        r.category.toLowerCase().includes(q)
      );
    }

    // Sort
    rows.sort((a, b) => {
      switch (_sortKey) {
        case 'date-desc':     return b.date.localeCompare(a.date);
        case 'date-asc':      return a.date.localeCompare(b.date);
        case 'revenue-desc':  return b.revenue - a.revenue;
        case 'revenue-asc':   return a.revenue - b.revenue;
        case 'quantity-desc': return b.quantity - a.quantity;
        default:              return 0;
      }
    });

    return rows;
  }

  function _renderCurrentPage() {
    const processed = _getProcessedRows();
    const total     = processed.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    _currentPage = Math.min(_currentPage, totalPages);

    const slice = processed.slice((_currentPage-1)*PAGE_SIZE, _currentPage*PAGE_SIZE);
    _renderRows(slice);
    _renderPagination(totalPages, total);
  }

  function _renderRows(rows) {
    const tbody = document.getElementById('orders-tbody');
    if (!tbody) return;

    tbody.innerHTML = rows.map(r => {
      const badgeBg    = BADGE_BG[r.category]    || 'rgba(148,163,184,0.1)';
      const badgeColor = BADGE_COLOR[r.category]  || '#94a3b8';
      return `
        <tr>
          <td>${r.date}</td>
          <td>${escHtml(r.product)}</td>
          <td>
            <span class="category-badge"
              style="background:${badgeBg};color:${badgeColor}">
              ${escHtml(r.category)}
            </span>
          </td>
          <td>${escHtml(r.region)}</td>
          <td class="text-right qty-cell">${r.quantity}</td>
          <td class="text-right qty-cell">$${r.unit_price.toFixed(2)}</td>
          <td class="text-right revenue-cell">${KPI.fmtCurrency(r.revenue)}</td>
        </tr>`;
    }).join('');
  }

  function _renderPagination(totalPages, total) {
    const countEl = document.getElementById('table-count');
    const pageEl  = document.getElementById('pagination');
    if (!countEl || !pageEl) return;

    const processed = _getProcessedRows();
    const start = Math.min((_currentPage-1)*PAGE_SIZE + 1, total);
    const end   = Math.min(_currentPage * PAGE_SIZE, processed.length);
    countEl.textContent = total === 0
      ? 'No records found'
      : `Showing ${start}–${end} of ${processed.length.toLocaleString()} records`;

    pageEl.innerHTML = '';

    const addBtn = (label, page, disabled, active) => {
      const btn = document.createElement('button');
      btn.className = 'page-btn' + (active ? ' active' : '');
      btn.textContent = label;
      btn.disabled = disabled;
      if (!disabled && !active) {
        btn.addEventListener('click', () => {
          _currentPage = page;
          _renderCurrentPage();
        });
      }
      pageEl.appendChild(btn);
    };

    addBtn('«', 1, _currentPage === 1, false);
    addBtn('‹', _currentPage - 1, _currentPage === 1, false);

    // Page buttons (max 5 around current)
    const lo = Math.max(1, _currentPage - 2);
    const hi = Math.min(totalPages, _currentPage + 2);
    for (let p = lo; p <= hi; p++) {
      addBtn(p, p, false, p === _currentPage);
    }

    addBtn('›', _currentPage + 1, _currentPage === totalPages, false);
    addBtn('»', totalPages, _currentPage === totalPages, false);
  }

  function setSearch(q) {
    _searchQuery = q;
    _currentPage = 1;
    _renderCurrentPage();
  }
  function setSort(key) {
    _sortKey     = key;
    _currentPage = 1;
    _renderCurrentPage();
  }

  /* ─── Escape HTML ─── */
  function escHtml(str) {
    return String(str)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  }

  return {
    buildSlicers, syncSlicers, applyFilters,
    updateDatasetInfo, renderTable, setSearch, setSort,
  };
})();

/* ═══════════════════════════════════════
   data.js — Sample data generator + file parsing
═══════════════════════════════════════ */

'use strict';

window.SalesData = (function () {

  /* ─── Category colour palette ─── */
  const CATEGORY_COLORS = {
    'Electronics':    '#7c3aed',
    'Clothing':       '#06b6d4',
    'Home & Garden':  '#f59e0b',
    'Sports':         '#10b981',
    'Beauty':         '#ec4899',
    'Books':          '#f97316',
    'Toys':           '#8b5cf6',
    'Automotive':     '#ef4444',
  };

  const REGION_COLORS = {
    'North America': '#7c3aed',
    'Europe':        '#06b6d4',
    'Asia Pacific':  '#f59e0b',
    'Latin America': '#10b981',
    'Middle East':   '#ec4899',
  };

  /* Expose palettes */
  function getCategoryColor(cat) {
    return CATEGORY_COLORS[cat] || '#94a3b8';
  }
  function getRegionColor(region) {
    return REGION_COLORS[region] || '#94a3b8';
  }
  function getCategoryColors() { return CATEGORY_COLORS; }
  function getRegionColors()   { return REGION_COLORS; }

  /* ─── Generate realistic sample dataset ─── */
  function generateSampleData() {
    const products = [
      { name: 'ProMax Laptop',       category: 'Electronics',   basePrice: 1299 },
      { name: 'UltraSound Speaker',  category: 'Electronics',   basePrice: 199  },
      { name: 'SmartWatch Pro',      category: 'Electronics',   basePrice: 349  },
      { name: 'Wireless Earbuds',    category: 'Electronics',   basePrice: 129  },
      { name: '4K Monitor',          category: 'Electronics',   basePrice: 499  },
      { name: 'Running Shoes',       category: 'Sports',        basePrice: 89   },
      { name: 'Yoga Mat Premium',    category: 'Sports',        basePrice: 49   },
      { name: 'Protein Powder',      category: 'Sports',        basePrice: 59   },
      { name: 'Denim Jacket',        category: 'Clothing',      basePrice: 79   },
      { name: 'Casual T-Shirt',      category: 'Clothing',      basePrice: 29   },
      { name: 'Winter Coat',         category: 'Clothing',      basePrice: 149  },
      { name: 'Garden Hose Set',     category: 'Home & Garden', basePrice: 39   },
      { name: 'Robot Vacuum',        category: 'Home & Garden', basePrice: 299  },
      { name: 'Coffee Maker Deluxe', category: 'Home & Garden', basePrice: 89   },
      { name: 'Face Serum Gold',     category: 'Beauty',        basePrice: 69   },
      { name: 'Hair Dryer Pro',      category: 'Beauty',        basePrice: 119  },
      { name: 'Mystery Novel Pack',  category: 'Books',         basePrice: 29   },
      { name: 'Kids LEGO Set',       category: 'Toys',          basePrice: 59   },
      { name: 'Car Dash Cam',        category: 'Automotive',    basePrice: 109  },
      { name: 'Microphone Studio',   category: 'Electronics',   basePrice: 229  },
    ];

    const regions = ['North America', 'Europe', 'Asia Pacific', 'Latin America', 'Middle East'];

    // Seasonal multipliers (month 0-11)
    const seasonality = [0.7, 0.75, 0.85, 0.9, 0.95, 1.0, 1.05, 1.1, 1.05, 1.15, 1.4, 1.8];

    const rows = [];
    const startDate = new Date('2024-01-01');
    const endDate   = new Date('2024-12-31');

    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const month = d.getMonth();
      const mult = seasonality[month];

      // 3-8 orders per day
      const ordersToday = Math.floor(rand(3, 9) * mult);
      for (let i = 0; i < ordersToday; i++) {
        const product = products[Math.floor(Math.random() * products.length)];
        const region  = regions[Math.floor(Math.random() * regions.length)];
        const qty     = Math.floor(rand(1, 6));
        const priceVariance = 1 + (Math.random() - 0.5) * 0.15; // ±7.5%
        const unitPrice = +(product.basePrice * priceVariance).toFixed(2);
        const revenue   = +(unitPrice * qty).toFixed(2);

        rows.push({
          date:       formatDate(d),
          product:    product.name,
          category:   product.category,
          region:     region,
          quantity:   qty,
          unit_price: unitPrice,
          revenue:    revenue,
        });
      }
    }

    return rows;
  }

  function rand(min, max) { return Math.random() * (max - min) + min; }
  function formatDate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${dd}`;
  }

  /* ─── Parse CSV using PapaParse ─── */
  function parseCSV(file) {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: true,
        complete: (result) => {
          if (result.errors.length && result.data.length === 0) {
            reject(new Error('CSV parse error: ' + result.errors[0].message));
          } else {
            resolve(normalise(result.data));
          }
        },
        error: (err) => reject(err),
      });
    });
  }

  /* ─── Parse Excel using SheetJS ─── */
  function parseExcel(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const wb = XLSX.read(e.target.result, { type: 'array', cellDates: true });
          const ws = wb.Sheets[wb.SheetNames[0]];
          const rows = XLSX.utils.sheet_to_json(ws, { raw: false });
          resolve(normalise(rows));
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(new Error('Could not read file'));
      reader.readAsArrayBuffer(file);
    });
  }

  /* ─── Parse JSON file ─── */
  function parseJSON(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const parsed = JSON.parse(e.target.result);
          const rows = Array.isArray(parsed) ? parsed : parsed.data || parsed.rows || parsed.records || [];
          resolve(normalise(rows));
        } catch (err) {
          reject(new Error('Invalid JSON: ' + err.message));
        }
      };
      reader.onerror = () => reject(new Error('Could not read file'));
      reader.readAsText(file);
    });
  }

  /* ─── Normalise column names ─── */

  /**
   * COLUMN_MAP: for each internal field, list every known alias.
   * Matching is ALSO done case-insensitively and with spaces/underscores/hyphens
   * stripped, so "Order Date", "order_date", "ORDERDATE" all resolve to `date`.
   */
  const COLUMN_MAP = {
    date: [
      'date', 'Date', 'DATE',
      'order_date', 'Order Date', 'Order_Date', 'OrderDate', 'ORDER_DATE',
      'sale_date', 'Sale Date', 'SaleDate', 'SALE_DATE',
      'transaction_date', 'Transaction Date', 'TransactionDate',
      'invoice_date', 'Invoice Date', 'InvoiceDate',
      'purchase_date', 'Purchase Date', 'PurchaseDate',
      'created_at', 'Created At', 'created_date',
      'ship_date', 'Ship Date', 'ShipDate',
      'period', 'Period',
    ],
    product: [
      'product', 'Product', 'PRODUCT',
      'product_name', 'Product Name', 'ProductName', 'PRODUCT_NAME',
      'product_title', 'Product Title', 'ProductTitle',
      'item', 'Item', 'ITEM',
      'item_name', 'Item Name', 'ItemName',
      'item_description', 'Item Description',
      'description', 'Description', 'DESC',
      'sku', 'SKU', 'Sku',
      'product_id', 'Product ID', 'ProductID',
      'goods', 'Goods', 'merchandise', 'Merchandise',
      'name', 'Name',
    ],
    category: [
      'category', 'Category', 'CATEGORY',
      'cat', 'Cat', 'CAT',
      'product_category', 'Product Category', 'ProductCategory',
      'item_category', 'Item Category', 'ItemCategory',
      'type', 'Type', 'TYPE',
      'product_type', 'Product Type', 'ProductType',
      'department', 'Department', 'DEPT',
      'segment', 'Segment', 'SEGMENT',
      'division', 'Division',
      'group', 'Group', 'GROUP',
      'class', 'Class',
    ],
    region: [
      'region', 'Region', 'REGION',
      'territory', 'Territory', 'TERRITORY',
      'area', 'Area', 'AREA',
      'market', 'Market', 'MARKET',
      'zone', 'Zone', 'ZONE',
      'country', 'Country', 'COUNTRY',
      'state', 'State', 'STATE',
      'location', 'Location', 'LOCATION',
      'geography', 'Geography', 'geo', 'Geo',
      'city', 'City', 'CITY',
      'store_region', 'Store Region', 'StoreRegion',
      'sales_region', 'Sales Region', 'SalesRegion',
      'branch', 'Branch',
    ],
    quantity: [
      'quantity', 'Quantity', 'QUANTITY',
      'qty', 'Qty', 'QTY',
      'units', 'Units', 'UNITS',
      'unit', 'Unit',
      'units_sold', 'Units Sold', 'UnitsSold',
      'quantity_sold', 'Quantity Sold', 'QuantitySold',
      'items_sold', 'Items Sold', 'ItemsSold',
      'count', 'Count', 'COUNT',
      'volume', 'Volume', 'VOL',
      'num_items', 'Num Items', 'NumItems',
      'order_qty', 'Order Qty', 'OrderQty',
      'pieces', 'Pieces',
    ],
    unit_price: [
      'unit_price', 'Unit Price', 'UnitPrice', 'UNIT_PRICE',
      'price', 'Price', 'PRICE',
      'unit price', 'unit cost', 'Unit Cost', 'UnitCost',
      'selling_price', 'Selling Price', 'SellingPrice',
      'sale_price', 'Sale Price', 'SalePrice',
      'list_price', 'List Price', 'ListPrice',
      'item_price', 'Item Price', 'ItemPrice', 'ITEM_PRICE',
      'price_per_unit', 'Price Per Unit', 'PricePerUnit',
      'rate', 'Rate', 'RATE',
      'mrp', 'MRP',
    ],
    revenue: [
      'revenue', 'Revenue', 'REVENUE',
      'total', 'Total', 'TOTAL',
      'total_revenue', 'Total Revenue', 'TotalRevenue',
      'total_sales', 'Total Sales', 'TotalSales',
      'sales', 'Sales', 'SALES',
      'amount', 'Amount', 'AMOUNT',
      'total_amount', 'Total Amount', 'TotalAmount',
      'order_total', 'Order Total', 'OrderTotal',
      'net_revenue', 'Net Revenue', 'NetRevenue',
      'gross_revenue', 'Gross Revenue', 'GrossRevenue',
      'line_total', 'Line Total', 'LineTotal',
      'extended_price', 'Extended Price', 'ExtendedPrice',
      'subtotal', 'Subtotal', 'SubTotal', 'SUBTOTAL',
      'turnover', 'Turnover', 'TURNOVER',
      'income', 'Income', 'INCOME',
      'value', 'Value', 'VALUE',
      'net_sales', 'Net Sales', 'NetSales',
    ],
  };

  /**
   * Normalize a column name for fuzzy matching:
   * lower-case, strip spaces / underscores / hyphens / dots.
   */
  function fuzzyKey(s) {
    return String(s).toLowerCase().replace(/[\s_\-\.]+/g, '');
  }

  /**
   * Build a lookup map: fuzzyKey(colName) → original colName
   * for all columns present in the first row.
   */
  function buildFuzzyLookup(colKeys) {
    const lookup = {};
    for (const col of colKeys) {
      lookup[fuzzyKey(col)] = col;
    }
    return lookup;
  }

  function normalise(rows) {
    if (!rows || rows.length === 0) throw new Error('No data rows found.');

    const firstRow = rows[0];
    const colKeys  = Object.keys(firstRow);
    const fuzzyLookup = buildFuzzyLookup(colKeys);

    /* Build key map — try exact match first, then case-insensitive fuzzy */
    const keyMap = {};
    for (const [standard, aliases] of Object.entries(COLUMN_MAP)) {
      // 1. Exact match (fastest)
      let found = aliases.find(a => colKeys.includes(a));

      // 2. Case-insensitive / punctuation-normalized match
      if (!found) {
        const fuzzyAlias = aliases.map(fuzzyKey);
        for (const fk of fuzzyAlias) {
          if (fuzzyLookup[fk]) {
            found = fuzzyLookup[fk];
            break;
          }
        }
      }

      if (found) keyMap[standard] = found;
    }

    /* Must have at minimum: date + revenue */
    const missing = [];
    if (!keyMap.date)    missing.push('date');
    if (!keyMap.revenue) missing.push('revenue');

    if (missing.length) {
      const detected = colKeys.map(c => `"${c}"`).join(', ');
      throw new Error(
        `Could not find required column(s): ${missing.join(', ')}.\n` +
        `Columns detected in your file: ${detected}.\n` +
        `Accepted names — date: "date", "Order Date", "sale_date", "transaction_date" …  ` +
        `revenue: "revenue", "Revenue", "total", "sales", "amount", "subtotal" …`
      );
    }

    /* Warn about optional columns that were not found */
    const optionalMissing = ['product','category','region','quantity','unit_price']
      .filter(k => !keyMap[k]);
    if (optionalMissing.length) {
      console.info(
        `[SalesIQ] Optional columns not found (defaults will be used): ` +
        optionalMissing.join(', ')
      );
    }

    return rows.map((row, i) => {
      const dateRaw = row[keyMap.date];
      const dateStr = normDate(dateRaw);
      if (!dateStr) {
        console.warn(`[SalesIQ] Row ${i + 1}: cannot parse date "${dateRaw}" — row skipped.`);
        return null;
      }

      const rev = parseFloat(String(row[keyMap.revenue]).replace(/[^\d.-]/g, '')) || 0;
      const qty = keyMap.quantity
        ? parseFloat(String(row[keyMap.quantity]).replace(/[^\d.-]/g, '')) || 1
        : 1;
      const unitPrice = keyMap.unit_price
        ? parseFloat(String(row[keyMap.unit_price]).replace(/[^\d.-]/g, '')) || (rev / qty)
        : rev / qty;

      return {
        date:       dateStr,
        product:    String(row[keyMap.product]  ?? 'Unknown').trim()      || 'Unknown',
        category:   String(row[keyMap.category] ?? 'Uncategorised').trim() || 'Uncategorised',
        region:     String(row[keyMap.region]   ?? 'Unknown').trim()      || 'Unknown',
        quantity:   Math.max(qty, 0),
        unit_price: +unitPrice.toFixed(2),
        revenue:    +rev.toFixed(2),
      };
    }).filter(Boolean);
  }

  function normDate(val) {
    if (!val) return null;
    if (val instanceof Date) {
      return val.toISOString().slice(0, 10);
    }
    const s = String(val).trim();
    // Try YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
    // Try MM/DD/YYYY
    const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (m) return `${m[3]}-${m[1].padStart(2,'0')}-${m[2].padStart(2,'0')}`;
    // Try DD-Mon-YYYY
    const d = new Date(s);
    if (!isNaN(d)) return d.toISOString().slice(0, 10);
    return null;
  }

  /* ─── File dispatcher ─── */
  async function parseFile(file) {
    const ext = file.name.split('.').pop().toLowerCase();
    if (ext === 'csv')  return parseCSV(file);
    if (ext === 'json') return parseJSON(file);
    if (ext === 'xlsx' || ext === 'xls') return parseExcel(file);
    throw new Error(`Unsupported file type: .${ext}`);
  }

  /* ─── Export filtered data as CSV ─── */
  function exportCSV(rows, filename = 'sales_export.csv') {
    const headers = ['date','product','category','region','quantity','unit_price','revenue'];
    const csv = [
      headers.join(','),
      ...rows.map(r =>
        headers.map(h => {
          const v = r[h];
          return typeof v === 'string' && v.includes(',') ? `"${v}"` : v;
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return {
    generateSampleData,
    parseFile,
    exportCSV,
    getCategoryColor,
    getRegionColor,
    getCategoryColors,
    getRegionColors,
  };
})();

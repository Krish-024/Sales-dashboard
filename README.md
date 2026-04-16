📊 SalesIQ — Revenue Analytics Dashboard

A premium, fully interactive **Sales & Revenue Analytics Dashboard** built with pure HTML, CSS, and JavaScript. No frameworks, no build step — just open and use.

![Dashboard Preview](https://img.shields.io/badge/Status-Live-brightgreen?style=flat-square)
![HTML](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Chart.js](https://img.shields.io/badge/Chart.js-FF6384?style=flat-square&logo=chartdotjs&logoColor=white)

---

## 🚀 Live Demo

> Open `index.html` directly in your browser — no installation required!

---

## ✨ Features

### 📥 Data Import
- Import from **CSV**, **Excel (.xlsx / .xls)**, or **JSON** files
- **Drag & Drop** file upload support
- Smart **column auto-mapping** — case-insensitive, handles 50+ column name variations
- Built-in **sample dataset** (12 months × 20 products × 5 regions)
- **Export** filtered data back to CSV

### 📈 KPI Cards
| KPI | Description |
|-----|-------------|
| 💰 Total Revenue | Sum of all filtered revenue |
| 🛒 Total Orders | Count of transactions |
| 📦 Avg Order Value | Revenue ÷ Orders |
| 🏆 Units Sold | Total quantity sold |

All KPIs feature **animated count-up** on load and **trend % vs prior period**.

### 📊 Charts (powered by Chart.js 4)
| Chart | Type |
|-------|------|
| Revenue Trend | Line chart with gradient fill |
| Sales by Region | Doughnut chart |
| Sales by Category | Horizontal bar chart |
| Top Products | Vertical bar chart |
| Monthly Revenue Heatmap | Grouped bar chart |

### 🎛️ Interactive Filters & Slicers
- **Region** slicer chips
- **Category** slicer chips
- **Date range** picker
- **Time granularity** toggle — Monthly / Weekly / Quarterly
- **Top N products** slider (3–20)
- **Trend metric** toggle — Revenue / Orders / AOV
- **Clear all filters** button

### 🗂️ Orders Detail Table
- Paginated (12 rows per page)
- **Search** by product, region, or category
- **Sort** by date, revenue, or quantity
- Category **colour-coded badges**

---

## 🗂️ Project Structure

```
sales-dashboard/
│
├── index.html          ← Main dashboard page
│
├── css/
│   └── style.css       ← Full design system & animations
│
└── js/
    ├── app.js          ← State management & event wiring
    ├── charts.js       ← All 5 Chart.js chart definitions
    ├── data.js         ← CSV / Excel / JSON parsers + column mapping
    ├── filters.js      ← Filter logic, slicers & data table
    └── kpi.js          ← KPI calculations & animated rendering
```

---

## 📂 Accepted Column Names

The dashboard auto-detects your column names — **case-insensitive**, spaces and underscores ignored.

| Field | Accepted Names |
|-------|---------------|
| **date** ⭐ | `date`, `Date`, `order_date`, `Order Date`, `transaction_date`, `invoice_date`, `sale_date`, `period` |
| **revenue** ⭐ | `revenue`, `Revenue`, `total`, `sales`, `amount`, `subtotal`, `net_sales`, `turnover`, `value` |
| **product** | `product`, `product_name`, `item`, `description`, `SKU`, `name` |
| **category** | `category`, `type`, `department`, `segment`, `division`, `group` |
| **region** | `region`, `territory`, `country`, `state`, `market`, `zone`, `location` |
| **quantity** | `quantity`, `qty`, `units`, `units_sold`, `count`, `volume`, `pieces` |
| **unit_price** | `unit_price`, `price`, `selling_price`, `sale_price`, `rate`, `MRP` |

⭐ = Required. All other fields are optional (defaults used if missing).

---

## 🛠️ Tech Stack

| Library | Version | Purpose |
|---------|---------|---------|
| [Chart.js](https://www.chartjs.org/) | 4.4.4 | All charts |
| [SheetJS (xlsx)](https://sheetjs.com/) | 0.18.5 | Excel file parsing |
| [PapaParse](https://www.papaparse.com/) | 5.4.1 | CSV file parsing |
| [Google Fonts — Inter](https://fonts.google.com/specimen/Inter) | — | Typography |

All libraries loaded via **CDN** — no `npm install` needed.

---

## 🎨 Design

- **Dark glassmorphism** theme
- Electric violet → cyan gradient accents
- Smooth **micro-animations** and hover effects
- Fully **responsive** layout
- Premium **Inter** typography

---

## 📋 How to Use

### Option 1 — Open directly
Double-click `index.html` to open in your browser.

### Option 2 — Local server
```bash
npx -y serve . -p 5500
```
Then visit `http://localhost:5500`

📄 License

MIT License — free to use


# build_cockpit.py - Generates Dell_Executive_Cockpit.html cleanly
import json

with open('network_data.json', 'r', encoding='utf-8') as f:
    net_data = json.load(f)

net_data_json = json.dumps(net_data)

html_content = '''<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Dell Technologies | Supply Chain Executive War Room & Simulator</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600&family=Source+Sans+3:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<style>
:root {
  --bg: #0c0f14;
  --surface: #141820;
  --surface-2: #1b212c;
  --border: #262e3d;
  --border-light: #343e52;
  --text: #f0f3f8;
  --text-muted: #9ba7b8;
  --text-sub: #6c788a;
  
  --dell-blue: #0076ce;
  --dell-blue-light: #4da6ff;
  --dell-blue-glow: rgba(0, 118, 206, 0.25);
  --emerald: #10b981;
  --emerald-bg: rgba(16, 185, 129, 0.12);
  --crimson: #ef4444;
  --crimson-bg: rgba(239, 68, 68, 0.12);
  --amber: #f59e0b;
  --amber-bg: rgba(245, 158, 11, 0.12);
  --purple: #8b5cf6;
  
  --c1: #8fb0d8; --c2: #6b93c8; --c3: #4c78b6; --c4: #35619c; --c5: #274a7d;
  --grat: #1e2533;
}

[data-theme="light"] {
  --bg: #f4f6fa;
  --surface: #ffffff;
  --surface-2: #eef2f7;
  --border: #d5dde8;
  --border-light: #c2cddb;
  --text: #0f172a;
  --text-muted: #475569;
  --text-sub: #64748b;
  
  --dell-blue: #0076ce;
  --dell-blue-light: #005699;
  --dell-blue-glow: rgba(0, 118, 206, 0.15);
  --emerald: #059669;
  --emerald-bg: rgba(5, 150, 105, 0.1);
  --crimson: #dc2626;
  --crimson-bg: rgba(220, 38, 38, 0.1);
  --amber: #d97706;
  --amber-bg: rgba(217, 119, 6, 0.1);
  --purple: #7c3aed;
  
  --c1: #cbd9ee; --c2: #93b4dc; --c3: #5c8cc6; --c4: #32619e; --c5: #1a3661;
  --grat: #e2e8f0;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  background: var(--bg);
  color: var(--text);
  font-family: 'Source Sans 3', -apple-system, BlinkMacSystemFont, sans-serif;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

.mono { font-family: 'IBM Plex Mono', monospace; font-variant-numeric: tabular-nums; }
.heading { font-family: 'Archivo', sans-serif; }

/* Layout */
.app-container {
  max-width: 1440px;
  margin: 0 auto;
  padding: 16px 24px 60px;
}

/* Header */
header {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 18px 24px;
  margin-bottom: 20px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.15);
}

.header-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.brand-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: var(--dell-blue-glow);
  color: var(--dell-blue-light);
  border: 1px solid var(--dell-blue);
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.brand-badge span.pulse {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--dell-blue-light);
  box-shadow: 0 0 8px var(--dell-blue-light);
  animation: pulse-dot 2s infinite;
}

@keyframes pulse-dot {
  0% { opacity: 0.4; transform: scale(0.9); }
  50% { opacity: 1; transform: scale(1.2); }
  100% { opacity: 0.4; transform: scale(0.9); }
}

.title-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 16px;
}

h1 {
  font-size: clamp(22px, 2.5vw, 32px);
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--text);
  line-height: 1.15;
}

.subtitle {
  color: var(--text-muted);
  font-size: 14px;
  margin-top: 4px;
}

.authors-pill {
  font-size: 12px;
  color: var(--text-sub);
  background: var(--surface-2);
  padding: 6px 14px;
  border-radius: 8px;
  border: 1px solid var(--border);
}

.theme-toggle-btn {
  background: var(--surface-2);
  border: 1px solid var(--border);
  color: var(--text);
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s;
}

.theme-toggle-btn:hover {
  border-color: var(--border-light);
  background: var(--border);
}

/* KPI Ribbon */
.kpi-ribbon {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 14px;
  margin-bottom: 22px;
}

.kpi-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 14px 18px;
  position: relative;
  overflow: hidden;
  transition: border-color 0.2s, transform 0.2s;
}

.kpi-card:hover {
  border-color: var(--border-light);
  transform: translateY(-2px);
}

.kpi-card::before {
  content: '';
  position: absolute;
  top: 0; left: 0; bottom: 0;
  width: 4px;
  background: var(--dell-blue);
}

.kpi-card.emerald::before { background: var(--emerald); }
.kpi-card.amber::before { background: var(--amber); }
.kpi-card.crimson::before { background: var(--crimson); }
.kpi-card.purple::before { background: var(--purple); }

.kpi-label {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  margin-bottom: 6px;
}

.kpi-val {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.1;
  color: var(--text);
}

.kpi-sub {
  font-size: 12px;
  color: var(--text-sub);
  margin-top: 4px;
}

/* Navigation Tabs */
.tab-nav {
  display: flex;
  gap: 6px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 22px;
  overflow-x: auto;
  padding-bottom: 2px;
}

.tab-btn {
  background: transparent;
  border: none;
  border-bottom: 3px solid transparent;
  color: var(--text-muted);
  padding: 10px 18px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 8px;
}

.tab-btn:hover {
  color: var(--text);
  background: var(--surface);
  border-top-left-radius: 6px;
  border-top-right-radius: 6px;
}

.tab-btn.active {
  color: var(--dell-blue-light);
  border-bottom-color: var(--dell-blue);
  background: var(--surface);
  border-top-left-radius: 6px;
  border-top-right-radius: 6px;
}

.tab-badge {
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 10px;
  background: var(--surface-2);
  color: var(--text-sub);
}

.tab-btn.active .tab-badge {
  background: var(--dell-blue-glow);
  color: var(--dell-blue-light);
}

/* Tab Content Areas */
.tab-pane {
  display: none;
}
.tab-pane.active {
  display: block;
}

/* Card & Grid Layouts */
.grid-2 {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 20px;
}
@media (max-width: 960px) {
  .grid-2 { grid-template-columns: 1fr; }
}

.grid-3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
}
@media (max-width: 960px) {
  .grid-3 { grid-template-columns: 1fr; }
}

.panel {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 20px;
  margin-bottom: 20px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 16px;
  border-bottom: 1px solid var(--border);
  padding-bottom: 12px;
}

.panel-title {
  font-size: 16px;
  font-weight: 700;
  color: var(--text);
  display: flex;
  align-items: center;
  gap: 8px;
}

.panel-desc {
  font-size: 13px;
  color: var(--text-muted);
  margin-bottom: 16px;
  line-height: 1.5;
}

/* Form Controls & Sliders */
.slider-group {
  margin-bottom: 16px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 12px 16px;
}

.slider-label-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.slider-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--text);
}

.slider-val {
  font-size: 14px;
  font-weight: 700;
  color: var(--dell-blue-light);
}

input[type="range"] {
  width: 100%;
  height: 6px;
  -webkit-appearance: none;
  background: var(--border);
  border-radius: 4px;
  outline: none;
}

input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--dell-blue);
  cursor: pointer;
  border: 2px solid #ffffff;
  box-shadow: 0 2px 6px rgba(0,0,0,0.3);
  transition: transform 0.1s;
}

input[type="range"]::-webkit-slider-thumb:hover {
  transform: scale(1.15);
}

.slider-help {
  font-size: 11px;
  color: var(--text-sub);
  margin-top: 4px;
}

/* Stat Pill */
.stat-box {
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-box-title {
  font-size: 11px;
  text-transform: uppercase;
  color: var(--text-sub);
  font-weight: 600;
}

.stat-box-value {
  font-size: 18px;
  font-weight: 700;
  color: var(--text);
}

/* Alerts */
.callout {
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 13px;
  line-height: 1.5;
  margin-bottom: 16px;
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.callout.amber {
  background: var(--amber-bg);
  border: 1px solid var(--amber);
  color: var(--text);
}

.callout.crimson {
  background: var(--crimson-bg);
  border: 1px solid var(--crimson);
  color: var(--text);
}

.callout.emerald {
  background: var(--emerald-bg);
  border: 1px solid var(--emerald);
  color: var(--text);
}

/* Custom Tables */
.table-wrap {
  overflow-x: auto;
  margin-top: 10px;
}

table.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

table.data-table th {
  text-align: left;
  font-family: 'Archivo', sans-serif;
  font-weight: 600;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-sub);
  padding: 8px 12px;
  border-bottom: 1px solid var(--border);
  background: var(--surface-2);
}

table.data-table td {
  padding: 10px 12px;
  border-bottom: 1px solid var(--border);
  color: var(--text-muted);
}

table.data-table tr:hover td {
  background: rgba(255,255,255,0.02);
  color: var(--text);
}

table.data-table td.strong {
  color: var(--text);
  font-weight: 600;
}

.tag {
  display: inline-block;
  padding: 2px 7px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
}
.tag.open { background: var(--emerald-bg); color: var(--emerald); border: 1px solid var(--emerald); }
.tag.closed { background: var(--surface-2); color: var(--text-sub); border: 1px solid var(--border); }
.tag.danger { background: var(--crimson-bg); color: var(--crimson); border: 1px solid var(--crimson); }

/* SVG Charts */
.chart-container {
  width: 100%;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 14px;
  position: relative;
}

svg { display: block; width: 100%; height: auto; }

/* Accordion for Viva */
.accordion-item {
  border: 1px solid var(--border);
  border-radius: 8px;
  margin-bottom: 10px;
  background: var(--surface-2);
  overflow: hidden;
}

.accordion-header {
  padding: 14px 18px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  font-size: 14px;
  color: var(--text);
  user-select: none;
}

.accordion-header:hover {
  background: rgba(255,255,255,0.03);
}

.accordion-body {
  padding: 0 18px 16px;
  font-size: 13.5px;
  color: var(--text-muted);
  line-height: 1.6;
  border-top: 1px solid var(--border);
  display: none;
}

.accordion-body p { margin-bottom: 8px; }
.accordion-body code {
  background: var(--bg);
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 12px;
  color: var(--dell-blue-light);
}

.accordion-item.active .accordion-body {
  display: block;
}

.accordion-item.active .accordion-header {
  color: var(--dell-blue-light);
}

/* Tooltip */
.tooltip-box {
  position: fixed;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.15s;
  z-index: 1000;
  background: var(--surface);
  border: 1px solid var(--border-light);
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 12.5px;
  color: var(--text);
  box-shadow: 0 8px 24px rgba(0,0,0,0.35);
  max-width: 260px;
}
.tooltip-box b { font-family: 'Archivo', sans-serif; display: block; margin-bottom: 4px; font-size: 13px; color: var(--text); }
</style>
</head>
<body>

<div class="app-container">

  <!-- Header -->
  <header>
    <div class="header-top">
      <div class="brand-badge">
        <span class="pulse"></span>
        DELL TECHNOLOGIES · EXECUTIVE WAR ROOM
      </div>
      <button class="theme-toggle-btn" id="themeToggleBtn">
        <span id="themeIcon">☀️</span> <span id="themeText">Light Mode</span>
      </button>
    </div>
    <div class="title-row">
      <div>
        <h1 class="heading">Two Supply Chains, Two Memory Markets</h1>
        <p class="subtitle">Real-time Operations Simulator under the 2026 DRAM Shortage & Geopolitical Tariff Shocks</p>
      </div>
      <div class="authors-pill mono">
        PGDM (Ops) 2025–27 · Sachin Kansal · Harshit Arora · Koushik Gadeshana · Prof. Dr. Mrinalini Shah (IMT-G)
      </div>
    </div>
  </header>

  <!-- Live KPI Ribbon -->
  <div class="kpi-ribbon">
    <div class="kpi-card emerald" id="kpiHeadroomCard">
      <div class="kpi-label">AI Backlog Headroom</div>
      <div class="kpi-val mono" id="kpiHeadroomVal">+12.6%</div>
      <div class="kpi-sub" id="kpiHeadroomSub">Threshold: 84.6% vs Backlog: 72.0%</div>
    </div>
    <div class="kpi-card crimson" id="kpiEntryCard">
      <div class="kpi-label">Entry PC DDR5 Breakeven</div>
      <div class="kpi-val mono" id="kpiEntryVal">$18.13<span style="font-size:14px;color:var(--text-sub)">/GB</span></div>
      <div class="kpi-sub" id="kpiEntrySub">Current: $12.25/GB · Headroom: +48.0%</div>
    </div>
    <div class="kpi-card purple">
      <div class="kpi-label">DRAM Forward-Buy Clearance</div>
      <div class="kpi-val mono" id="kpiHurdleVal">4.96×</div>
      <div class="kpi-sub">Quarterly Hurdle 3.13% vs Forecast 15.5%</div>
    </div>
    <div class="kpi-card dell-blue" id="kpiNetworkCard">
      <div class="kpi-label">Optimal Assembly Footprint</div>
      <div class="kpi-val mono" id="kpiSitesVal">3 <span style="font-size:15px;color:var(--text-sub)">of 16</span></div>
      <div class="kpi-sub" id="kpiChinaSitesSub">0 Chinese Sites · Landed Cost $259.7M</div>
    </div>
  </div>

  <!-- Navigation Tabs -->
  <div class="tab-nav">
    <button class="tab-btn active" data-tab="tab-headroom">
      <span>1. Server RDIMM Headroom</span>
      <span class="tab-badge">Quantity Constraint</span>
    </button>
    <button class="tab-btn" data-tab="tab-pc">
      <span>2. PC Client Margin Squeeze</span>
      <span class="tab-badge">Price Constraint</span>
    </button>
    <button class="tab-btn" data-tab="tab-network">
      <span>3. Geopolitical Network MILP</span>
      <span class="tab-badge">Tariff & Logistics</span>
    </button>
    <button class="tab-btn" data-tab="tab-procure">
      <span>4. Procurement & Newsvendor</span>
      <span class="tab-badge">Opportunity Cost</span>
    </button>
    <button class="tab-btn" data-tab="tab-viva">
      <span>5. C-Suite Plays & Viva Defense</span>
      <span class="tab-badge">Strategic Masterclass</span>
    </button>
  </div>

  <!-- TAB 1: SERVER RDIMM HEADROOM & CANNIBALIZATION -->
  <div class="tab-pane active" id="tab-headroom">
    <div class="grid-2">
      <!-- Controls -->
      <div class="panel">
        <div class="panel-header">
          <div class="panel-title heading">Rationing Engine Controls</div>
          <span class="mono" style="font-size:12px;color:var(--dell-blue-light)">Sheet 04 Live Logic</span>
        </div>
        <p class="panel-desc">
          Server RDIMM is physically rationed. Dell's supply grows with industry bit supply (+15–20%).
          Simulate how explosive AI server demand cannibalizes the traditional enterprise server franchise.
        </p>

        <div class="slider-group">
          <div class="slider-label-row">
            <span class="slider-name">AI Unit Growth vs Run-Rate</span>
            <span class="slider-val mono" id="valAiGrowth">+72%</span>
          </div>
          <input type="range" id="sliderAiGrowth" min="0" max="180" step="1" value="72">
          <div class="slider-help">Default is derived from $43B backlog against $25B shipped (+72%).</div>
        </div>

        <div class="slider-group">
          <div class="slider-label-row">
            <span class="slider-name">RDIMM Bit Supply Growth</span>
            <span class="slider-val mono" id="valRdimmSupply">+17.5%</span>
          </div>
          <input type="range" id="sliderRdimmSupply" min="5" max="35" step="0.5" value="17.5">
          <div class="slider-help">TrendForce industry forecast: 15–20% YoY (midpoint 17.5%).</div>
        </div>

        <div class="slider-group">
          <div class="slider-label-row">
            <span class="slider-name">Enterprise Server Protection Floor</span>
            <span class="slider-val mono" id="valFloor">100%</span>
          </div>
          <input type="range" id="sliderFloor" min="50" max="100" step="5" value="100">
          <div class="slider-help">Policy switch: Force Dell to preserve traditional server fill rate.</div>
        </div>

        <div id="headroomAlertBox" class="callout emerald">
          <div>
            <strong id="headroomAlertTitle">HEADROOM SAFE: +12.6%</strong>
            <p id="headroomAlertText" style="margin-top:2px;">
              Enterprise servers are at 100% fill. The AI line consumes 30.9% of memory. The RDIMM shadow price is $0.00/GB.
            </p>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div class="stat-box">
            <span class="stat-box-title">Max AI Growth Threshold</span>
            <span class="stat-box-value mono" id="statMaxAiGrowth">84.6%</span>
          </div>
          <div class="stat-box">
            <span class="stat-box-title">Enterprise Fill Rate</span>
            <span class="stat-box-value mono" id="statEntFill">100.0%</span>
          </div>
          <div class="stat-box">
            <span class="stat-box-title">RDIMM Shadow Price</span>
            <span class="stat-box-value mono" id="statShadowPrice">$0.00 / GB</span>
          </div>
          <div class="stat-box">
            <span class="stat-box-title">Quarterly Contribution</span>
            <span class="stat-box-value mono" id="statTotContrib">$4,663.4M</span>
          </div>
        </div>
      </div>

      <!-- Live Chart -->
      <div class="panel">
        <div class="panel-header">
          <div class="panel-title heading">Cannibalization Inflection Curve</div>
          <span class="mono" style="font-size:12px;color:var(--text-sub)">Enterprise Fill % vs AI Growth</span>
        </div>
        <p class="panel-desc">
          The red line marks the 84.6% threshold where the enterprise franchise gets rationed.
          The vertical blue line tracks your active slider position.
        </p>

        <div class="chart-container">
          <svg id="svgHeadroomCurve" viewBox="0 0 540 300"></svg>
        </div>

        <div class="table-wrap" style="margin-top:14px;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Product Line</th>
                <th>Demand (Units)</th>
                <th>Units Built</th>
                <th>RDIMM Used</th>
                <th>Fill Rate</th>
                <th>Contribution</th>
              </tr>
            </thead>
            <tbody id="rdimmTableBody">
              <!-- Injected dynamically -->
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>

  <!-- TAB 2: PC CLIENT MARGIN SQUEEZE -->
  <div class="tab-pane" id="tab-pc">
    <div class="grid-2">
      <!-- Controls -->
      <div class="panel">
        <div class="panel-header">
          <div class="panel-title heading">Client DDR5 Cost Shock Simulator</div>
          <span class="mono" style="font-size:12px;color:var(--dell-blue-light)">Sheet 03 Live Logic</span>
        </div>
        <p class="panel-desc">
          PCs are freely supplied with memory, but client DDR5 prices jumped from $3.38 to $12.25/GB.
          A fixed dollar increase eats thin margins whole while leaving commercial margins intact.
        </p>

        <div class="slider-group">
          <div class="slider-label-row">
            <span class="slider-name">Client DDR5 Contract Price ($/GB)</span>
            <span class="slider-val mono" id="valDdr5Price">$12.25 / GB</span>
          </div>
          <input type="range" id="sliderDdr5Price" min="3.38" max="35.0" step="0.25" value="12.25">
          <div class="slider-help">Before the spike: $3.38/GB. Today: $12.25/GB. Entry PC zero-margin cliff: $18.13/GB.</div>
        </div>

        <div class="slider-group">
          <div class="slider-label-row">
            <span class="slider-name">Share Dell Absorbs vs Market Pass-Through</span>
            <span class="slider-val mono" id="valAbsorb">25% Absorbed (75% Passed)</span>
          </div>
          <input type="range" id="sliderAbsorb" min="10" max="60" step="1" value="25">
          <div class="slider-help">The industry faces the shock together; what Dell absorbs is competitive residual.</div>
        </div>

        <div id="pcAlertBox" class="callout amber">
          <div>
            <strong id="pcAlertTitle">ENTRY TIER COMPRESSED (48% HEADROOM)</strong>
            <p id="pcAlertText" style="margin-top:2px;">
              Sub-$500 PC contribution has fallen from $59.00 to $23.52. If DDR5 rises another $5.88/GB, the tier becomes commercially unviable.
            </p>
          </div>
        </div>

        <div class="stat-box">
          <span class="stat-box-title">Model Calibration Score (Over-Determined Test)</span>
          <p style="font-size:12.5px;color:var(--text-muted);margin-top:4px;">
            With 2 free parameters against 3 independent published targets, the model accurately reproduces:
            <br>• Sub-$500 volume YoY: <strong class="mono" style="color:var(--crimson)">-18.81%</strong> (Sourced: -18.7%)
            <br>• Dell Total PC volume: <strong class="mono" style="color:var(--text)">-5.40%</strong> (Sourced: -5.0%)
            <br>• Consumer / Commercial drop ratio: <strong class="mono" style="color:var(--dell-blue-light)">2.01×</strong> (Sourced: 2.0×)
          </p>
        </div>
      </div>

      <!-- Tier Comparison Cards & Visual Waterfall -->
      <div class="panel">
        <div class="panel-header">
          <div class="panel-title heading">Tier Contribution & Viability Waterfall</div>
          <span class="mono" style="font-size:12px;color:var(--text-sub)">Breakeven DDR5 Thresholds</span>
        </div>

        <div class="grid-3" style="margin-bottom:18px;">
          <!-- Commercial -->
          <div class="stat-box" id="cardCommercial">
            <span class="stat-box-title">Commercial ($1,300 ASP, 32GB)</span>
            <div class="mono" style="font-size:20px;font-weight:700;color:var(--emerald)" id="valContribCommercial">$175.04</div>
            <div style="font-size:11px;color:var(--text-sub);">Initial: $246.00 · Headroom: <span class="mono" id="headroomCommercial">+179%</span></div>
            <div style="font-size:11.5px;font-weight:600;color:var(--text);margin-top:4px;">Breakeven: $34.13/GB</div>
          </div>

          <!-- Mainstream -->
          <div class="stat-box" id="cardMainstream">
            <span class="stat-box-title">Mainstream ($700 ASP, 16GB)</span>
            <div class="mono" style="font-size:20px;font-weight:700;color:var(--text)" id="valContribMainstream">$71.52</div>
            <div style="font-size:11px;color:var(--text-sub);">Initial: $107.00 · Headroom: <span class="mono" id="headroomMainstream">+146%</span></div>
            <div style="font-size:11.5px;font-weight:600;color:var(--text);margin-top:4px;">Breakeven: $30.13/GB</div>
          </div>

          <!-- Entry Sub-500 -->
          <div class="stat-box" id="cardEntry" style="border-color:var(--crimson);">
            <span class="stat-box-title">Entry Sub-$500 ($450 ASP, 16GB)</span>
            <div class="mono" style="font-size:20px;font-weight:700;color:var(--amber)" id="valContribEntry">$23.52</div>
            <div style="font-size:11px;color:var(--text-sub);">Initial: $59.00 · Headroom: <span class="mono" id="headroomEntry">+48%</span></div>
            <div style="font-size:11.5px;font-weight:600;color:var(--crimson);margin-top:4px;">Breakeven: $18.13/GB</div>
          </div>
        </div>

        <div class="chart-container">
          <svg id="svgPcWaterfall" viewBox="0 0 540 220"></svg>
        </div>
      </div>
    </div>
  </div>

  <!-- TAB 3: GEOPOLITICAL NETWORK MILP -->
  <div class="tab-pane" id="tab-network">
    <div class="grid-2">
      <!-- Controls -->
      <div class="panel">
        <div class="panel-header">
          <div class="panel-title heading">Tariff Shock & Plant Allocation MILP</div>
          <span class="mono" style="font-size:12px;color:var(--dell-blue-light)">Sheets 13 & 14 Solver</span>
        </div>
        <p class="panel-desc">
          Mixed-integer linear program over 16 global plants and 6 regions.
          Tariffs apply to the finished-goods landed cost, amplifying memory cost inflation.
        </p>

        <div class="slider-group">
          <div class="slider-label-row">
            <span class="slider-name">Effective US Tariff on China-Origin Hardware</span>
            <span class="slider-val mono" id="valChinaTariff">30%</span>
          </div>
          <input type="range" id="sliderChinaTariff" min="0" max="145" step="1" value="30">
          <div class="slider-help">SCOTUS Learning Resources v. Trump (Feb 2026) struck down IEEPA tariffs, leaving ~30% effective rate.</div>
        </div>

        <div class="slider-group">
          <div class="slider-label-row">
            <span class="slider-name">Fixed Facility Operating Cost ($k/quarter)</span>
            <span class="slider-val mono" id="valFixedCost">$4,500k</span>
          </div>
          <input type="range" id="sliderFixedCost" min="1000" max="15000" step="500" value="4500">
          <div class="slider-help">Fixed cost per open site ($18M/year). Decides how many facilities open.</div>
        </div>

        <div id="tariffAlertBox" class="callout emerald">
          <div>
            <strong id="tariffAlertTitle">OPTIMAL NETWORK: 3 SITES (NO CHINA)</strong>
            <p id="tariffAlertText" style="margin-top:2px;">
              Foxconn Juarez (Mexico), Dell Franklin (USA), and Compal Vinh Phuc (Vietnam) open.
              China remains completely closed until tariffs fall below ~20.3%.
            </p>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div class="stat-box">
            <span class="stat-box-title">Total Landed Cost</span>
            <span class="stat-box-value mono" id="statNetCost">$259,695k</span>
          </div>
          <div class="stat-box">
            <span class="stat-box-title">Sites Opened</span>
            <span class="stat-box-value mono" id="statNetSites">3 of 16</span>
          </div>
          <div class="stat-box">
            <span class="stat-box-title">Chinese Sites Opened</span>
            <span class="stat-box-value mono" id="statChinaSites">0 of 4</span>
          </div>
          <div class="stat-box">
            <span class="stat-box-title">Policy Margin to Reversal</span>
            <span class="stat-box-value mono" id="statTariffMargin">~9.7 pts</span>
          </div>
        </div>
      </div>

      <!-- Network Map -->
      <div class="panel">
        <div class="panel-header">
          <div class="panel-title heading">Live Network Routing Map</div>
          <span class="mono" style="font-size:12px;color:var(--text-sub)">16 Plants · 6 Regions</span>
        </div>
        <p class="panel-desc">
          Arcs represent quarterly shipments. Green rings denote opened facilities. Drag the tariff slider below 20% to watch China re-enter!
        </p>

        <div class="chart-container" style="padding:4px;">
          <svg id="svgNetworkMap" viewBox="-46 -34 1212 448"></svg>
        </div>

        <div class="table-wrap" style="margin-top:14px;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Site Name</th>
                <th>Country</th>
                <th>Capacity</th>
                <th>Cost Index</th>
                <th>Status</th>
                <th>Shipped (k/qtr)</th>
              </tr>
            </thead>
            <tbody id="plantTableBody">
              <!-- Injected dynamically -->
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>

  <!-- TAB 4: PROCUREMENT & NEWVENDOR -->
  <div class="tab-pane" id="tab-procure">
    <div class="grid-2">
      <!-- Newsvendor -->
      <div class="panel">
        <div class="panel-header">
          <div class="panel-title heading">Weekly AI Commit: Newsvendor with Opportunity Cost</div>
          <span class="mono" style="font-size:12px;color:var(--dell-blue-light)">Sheet 06 Live Logic</span>
        </div>
        <p class="panel-desc">
          Procuring 2,048 GB memory per AI server under 12-week lead times.
          <strong>Overage is NOT idle capital carry ($117/unit).</strong> Unused memory displaces enterprise server production ($14,976/unit).
        </p>

        <div class="slider-group">
          <div class="slider-label-row">
            <span class="slider-name">Displacement Permanence (% of Enterprise Sales Lost)</span>
            <span class="slider-val mono" id="valPerm">35%</span>
          </div>
          <input type="range" id="sliderPerm" min="0" max="100" step="5" value="35">
          <div class="slider-help">If 0%: holding cost only. If 100%: full displaced enterprise contribution lost.</div>
        </div>

        <div class="slider-group">
          <div class="slider-label-row">
            <span class="slider-name">Weekly Demand Standard Deviation (σ)</span>
            <span class="slider-val mono" id="valSigma">400 units</span>
          </div>
          <input type="range" id="sliderSigma" min="100" max="800" step="25" value="400">
          <div class="slider-help">Mean demand μ = 2,300 units/week ($483M weekly run-rate).</div>
        </div>

        <div class="grid-2" style="margin-bottom:14px;">
          <div class="stat-box">
            <span class="stat-box-title">Naive Model (Holding Cost Only)</span>
            <div class="mono" style="font-size:17px;font-weight:700;color:var(--text-sub)">Co = $117.12 · CR = 99.8%</div>
            <div class="mono" style="font-size:18px;font-weight:700;color:var(--crimson);margin-top:2px;">Q* = 3,452 units</div>
            <div style="font-size:11px;color:var(--text-sub);">Dangerously over-buffers by +50.1%</div>
          </div>
          <div class="stat-box" style="border-color:var(--dell-blue);">
            <span class="stat-box-title">Dual-Chain Model (True Opportunity)</span>
            <div class="mono" style="font-size:17px;font-weight:700;color:var(--dell-blue-light)" id="statDualCo">Co = $5,317.73 · CR = 91.7%</div>
            <div class="mono" style="font-size:18px;font-weight:700;color:var(--emerald);margin-top:2px;" id="statDualQ">Q* = 2,854 units</div>
            <div style="font-size:11px;color:var(--text-sub);" id="statBufferDelta">Saves 598 units ($30.4M/wk) from waste</div>
          </div>
        </div>

        <div class="chart-container">
          <svg id="svgNewsvendor" viewBox="0 0 540 180"></svg>
        </div>
      </div>

      <!-- Forward-Buy & EOQ -->
      <div class="panel">
        <div class="panel-header">
          <div class="panel-title heading">DRAM Forward-Buy & Lot Sizing</div>
          <span class="mono" style="font-size:12px;color:var(--dell-blue-light)">Sheet 07 Live Logic</span>
        </div>
        <p class="panel-desc">
          Carrying cost vs price appreciation. When does forward-buying memory pay off?
        </p>

        <div class="slider-group">
          <div class="slider-label-row">
            <span class="slider-name">Expected Next-Quarter Price Hike (g)</span>
            <span class="slider-val mono" id="valHike">+15.5%</span>
          </div>
          <input type="range" id="sliderHike" min="0" max="50" step="0.5" value="15.5">
          <div class="slider-help">TrendForce Q3 forecast: 13–18% (midpoint 15.5%). Q1 actual was +95.5%!</div>
        </div>

        <div class="stat-box" style="margin-bottom:14px;background:var(--emerald-bg);border-color:var(--emerald);">
          <span class="stat-box-title" style="color:var(--emerald)">Forward-Buy Hurdle Rate Formula</span>
          <div style="font-size:13.5px;color:var(--text);margin-top:4px;">
            Breakeven Quarterly Rise: <code class="mono">g* = (i·C + s) / (4·C) = 3.13%</code>
            <br>Holding cost is dominated by capital (<span class="mono">i = 12%</span>), not storage (<span class="mono">s = $8/yr</span>).
          </div>
          <div class="mono" style="font-size:22px;font-weight:800;color:var(--emerald);margin-top:8px;" id="statHurdleMultiplier">
            Hurdle Cleared by 4.96× · BUY AHEAD
          </div>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Model Structure</th>
                <th>Optimal Lot Size (Q*)</th>
                <th>Annual Holding</th>
                <th>Annual Ordering</th>
                <th>Key Insight</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="strong">Model A: Standard EOQ</td>
                <td class="mono">1,556 kits</td>
                <td class="mono">$154,267</td>
                <td class="mono">$154,267</td>
                <td>Ordering = Holding at optimum</td>
              </tr>
              <tr>
                <td class="strong">Model B: Planned Backlog</td>
                <td class="mono">1,828 kits</td>
                <td class="mono">$218,650</td>
                <td class="mono">$43,860</td>
                <td>27.6% planned backlog saves capital</td>
              </tr>
              <tr>
                <td class="strong">Model C: Joint Ocean Container</td>
                <td class="mono">Shared clock</td>
                <td class="mono" colspan="2" style="text-align:center;">Saves 30.6% combined cost</td>
                <td>Overcomes FCL/LCL piecewise threshold</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>

  <!-- TAB 5: C-SUITE PLAYS & VIVA DEFENSE -->
  <div class="tab-pane" id="tab-viva">
    <div class="grid-2">
      <!-- 4 Strategic Plays -->
      <div class="panel">
        <div class="panel-header">
          <div class="panel-title heading">Four C-Suite Action Plays for Michael Dell</div>
          <span class="mono" style="font-size:12px;color:var(--emerald)">Executive Playbook</span>
        </div>

        <div class="stat-box" style="margin-bottom:12px;border-left:4px solid var(--dell-blue);">
          <strong style="color:var(--text);font-size:14px;">Play 1: Contractual De-risking of the AI Queue</strong>
          <p style="font-size:13px;color:var(--text-muted);margin-top:4px;">
            The $43B backlog carries a 60+ week lead time and $14.2B at-risk cancellation hazard.
            Dell must enforce non-refundable deposits (15–20%), take-or-pay milestone payments, and dynamic memory index pass-through clauses.
          </p>
        </div>

        <div class="stat-box" style="margin-bottom:12px;border-left:4px solid var(--emerald);">
          <strong style="color:var(--text);font-size:14px;">Play 2: Ring-Fence the Enterprise Server Annuity</strong>
          <p style="font-size:13px;color:var(--text-muted);margin-top:4px;">
            Enforce a strict 231M GB/quarter allocation floor for traditional PowerEdge servers.
            AI servers generate $28.71/GB vs Enterprise $7.31/GB, but Enterprise is a diversified, recurring cash annuity attached to high-margin storage and services.
          </p>
        </div>

        <div class="stat-box" style="margin-bottom:12px;border-left:4px solid var(--amber);">
          <strong style="color:var(--text);font-size:14px;">Play 3: Surgical CSG Portfolio Pruning</strong>
          <p style="font-size:13px;color:var(--text-muted);margin-top:4px;">
            Sub-$500 entry laptops face margin extinction at $18.13/GB DDR5. Dell should intentionally de-prioritize budget retail lines,
            upsell enterprise clients to 32GB Commercial Latitudes (which absorb DDR5 up to $34.13/GB), and expand refurbished/DDR4 bridge offerings.
          </p>
        </div>

        <div class="stat-box" style="margin-bottom:12px;border-left:4px solid var(--purple);">
          <strong style="color:var(--text);font-size:14px;">Play 4: Nearshore Agility on a 10-Point Tariff Trigger</strong>
          <p style="font-size:13px;color:var(--text-muted);margin-top:4px;">
            Foxconn Juarez (Mexico) is binding with a shadow price of $10,900/unit.
            However, the current ~30% effective China tariff leaves only a 9.7-point policy cushion before China re-enters at 20.3%. Maintain dual-qualified tooling in Vinh Phuc and Juarez.
          </p>
        </div>
      </div>

      <!-- Viva Defense FAQ -->
      <div class="panel">
        <div class="panel-header">
          <div class="panel-title heading">Prof. Dr. Mrinalini Shah Defense Guide</div>
          <span class="mono" style="font-size:12px;color:var(--dell-blue-light)">100% Sourced & Defensible</span>
        </div>
        <p class="panel-desc">Click any question to inspect the mathematical and empirical defense:</p>

        <div class="accordion-item active">
          <div class="accordion-header">
            <span>Q1: "Why treat memory as two separate markets rather than one pooled resource?"</span>
            <span>+</span>
          </div>
          <div class="accordion-body">
            <p><strong>Answer:</strong> Physical incompatibility and market segregation. Server RDIMMs (Registered DIMMs with ECC register chips) cannot physically plug into or substitute for unbuffered client DDR5 UDIMMs/SODIMMs.</p>
            <p>Treating them as one pool produces the false conclusion that AI servers are starving PCs of memory. In reality, PCs are <em>not rationed</em>—they are freely available, but <em>priced out of existence</em> by margin erosion.</p>
          </div>
        </div>

        <div class="accordion-item">
          <div class="accordion-header">
            <span>Q2: "Where do your ASPs and per-unit contribution figures come from?"</span>
            <span>+</span>
          </div>
          <div class="accordion-body">
            <p><strong>Answer:</strong> Dell reports segment revenues, never units. We derived them transparently in the Assumptions Register:</p>
            <p>• AI Server ASP ($210k): Based on Street teardowns for 8-GPU HGX H100/B200 platforms. Every dollar result scales linearly, but <em>all unit ratios, headroom percentages, and breakevens are completely ASP-invariant</em>.</p>
            <p>• The PC Calibration test is over-determined: 2 fitted parameters reproduce 3 independent sourced targets within 0.4 percentage points!</p>
          </div>
        </div>

        <div class="accordion-item">
          <div class="accordion-header">
            <span>Q3: "Why did you reject the widely-quoted 145% China tariff rate?"</span>
            <span>+</span>
          </div>
          <div class="accordion-body">
            <p><strong>Answer:</strong> Legal reality. On 20 February 2026, the US Supreme Court ruled in <em>Learning Resources, Inc. v. Trump</em> that IEEPA does not grant presidential tariff authority. All IEEPA tariffs were terminated on 24 February 2026.</p>
            <p>The actual surviving tariff base consists of Section 301 + forced-labor tariffs, resulting in ~30% effective rate (China Briefing, Jul 2026). Our MILP proves the 0-Chinese-plant result survives down to 20.3%.</p>
          </div>
        </div>

        <div class="accordion-item">
          <div class="accordion-header">
            <span>Q4: "Why does Ocean beat Air for $151,000 AI servers?"</span>
            <span>+</span>
          </div>
          <div class="accordion-body">
            <p><strong>Answer:</strong> Model consistency. Previous student drafts flew 33% by air by inventing an arbitrary 2% sea cancellation probability. But when calibrated against the <em>actual quarterly queue hazard</em> (4%/quarter = 0.045%/day), ocean capital-in-transit costs only $49.89/day.</p>
            <p>Air freight costs $4,200 vs Ocean $900. Ocean wins outright by $1,393/unit. The queue hazard would need to be 5.0× higher to justify air.</p>
          </div>
        </div>
      </div>
    </div>
  </div>

</div>

<!-- Tooltip element -->
<div class="tooltip-box" id="tip"></div>

<script>
// --- Data Payload ---
const NET_DATA = __NET_DATA_JSON__;

// --- DOM References ---
const themeToggleBtn = document.getElementById('themeToggleBtn');
const themeIcon = document.getElementById('themeIcon');
const themeText = document.getElementById('themeText');

// Tabs
const tabBtns = document.querySelectorAll('.tab-btn');
const tabPanes = document.querySelectorAll('.tab-pane');

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    tabBtns.forEach(b => b.classList.remove('active'));
    tabPanes.forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    const target = document.getElementById(btn.dataset.tab);
    if(target) target.classList.add('active');
    if(btn.dataset.tab === 'tab-network') renderNetworkMap();
  });
});

// Theme Toggle
themeToggleBtn.addEventListener('click', () => {
  const cur = document.documentElement.getAttribute('data-theme');
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  themeIcon.textContent = next === 'dark' ? '☀️' : '🌙';
  themeText.textContent = next === 'dark' ? 'Light Mode' : 'Dark Mode';
  renderHeadroomCurve();
  renderPcWaterfall();
  renderNetworkMap();
  renderNewsvendorCurve();
});

// Accordion
document.querySelectorAll('.accordion-header').forEach(h => {
  h.addEventListener('click', () => {
    const item = h.parentElement;
    item.classList.toggle('active');
  });
});

// Tooltip helper
const tip = document.getElementById('tip');
function showTip(e, html) {
  tip.innerHTML = html;
  tip.style.opacity = '1';
  const r = tip.getBoundingClientRect();
  let x = e.clientX + 14, y = e.clientY - 10;
  if(x + r.width > window.innerWidth - 10) x = e.clientX - r.width - 14;
  if(y + r.height > window.innerHeight - 10) y = window.innerHeight - r.height - 10;
  tip.style.left = x + 'px';
  tip.style.top = Math.max(10, y) + 'px';
}
function hideTip() { tip.style.opacity = '0'; }

// ==========================================
// MODULE 1: HEADROOM SIMULATOR LOGIC
// ==========================================
const sliderAiGrowth = document.getElementById('sliderAiGrowth');
const sliderRdimmSupply = document.getElementById('sliderRdimmSupply');
const sliderFloor = document.getElementById('sliderFloor');

function updateHeadroom() {
  const g_ai = parseFloat(sliderAiGrowth.value) / 100;
  const g_sup = parseFloat(sliderRdimmSupply.value) / 100;
  const floor = parseFloat(sliderFloor.value) / 100;

  document.getElementById('valAiGrowth').textContent = (g_ai >= 0 ? '+' : '') + Math.round(g_ai * 100) + '%';
  document.getElementById('valRdimmSupply').textContent = '+' + (g_sup * 100).toFixed(1) + '%';
  document.getElementById('valFloor').textContent = Math.round(floor * 100) + '%';

  const basePool = 291.260952; // M GB/qtr
  const allocPool = basePool * (1 + g_sup);
  const entNeeded = 231.04; // M GB/qtr
  const aiBaseUnits = 29404.76;
  const aiDemand = aiBaseUnits * (1 + g_ai);
  const aiGbDemand = (aiDemand * 2048) / 1000000;

  // Max AI growth threshold
  const maxAiGb = allocPool - (entNeeded * floor);
  const maxAiUnits = (maxAiGb * 1000000) / 2048;
  const maxAiGrowth = (maxAiUnits / aiBaseUnits) - 1;
  const headroom = maxAiGrowth - g_ai;

  // Actual allocation
  let aiUnitsBuilt, aiGbUsed, entUnitsBuilt, entGbUsed, entFill;
  if (floor === 1.0) {
    const availForAi = allocPool - entNeeded;
    aiUnitsBuilt = Math.min(aiDemand, (availForAi * 1000000) / 2048);
    aiGbUsed = (aiUnitsBuilt * 2048) / 1000000;
    entGbUsed = Math.min(entNeeded, allocPool - aiGbUsed);
    entUnitsBuilt = (entGbUsed * 1000000) / 512;
    entFill = entGbUsed / entNeeded;
  } else {
    aiUnitsBuilt = Math.min(aiDemand, (allocPool * 1000000) / 2048);
    aiGbUsed = (aiUnitsBuilt * 2048) / 1000000;
    const availForEnt = Math.max(allocPool - aiGbUsed, entNeeded * floor);
    entGbUsed = Math.min(entNeeded, availForEnt);
    entUnitsBuilt = (entGbUsed * 1000000) / 512;
    entFill = entGbUsed / entNeeded;
  }

  const aiContrib = (aiUnitsBuilt * 58800) / 1000000;
  const entContrib = (entUnitsBuilt * 3744) / 1000000;
  const totContrib = aiContrib + entContrib;

  let shadowPrice = 0;
  if (entFill < 0.999) shadowPrice = 7.3125;
  if (aiUnitsBuilt < aiDemand && entFill < 0.999) shadowPrice = 28.7109;

  // UI Updates
  document.getElementById('statMaxAiGrowth').textContent = (maxAiGrowth * 100).toFixed(1) + '%';
  document.getElementById('statEntFill').textContent = (entFill * 100).toFixed(1) + '%';
  document.getElementById('statShadowPrice').textContent = '$' + shadowPrice.toFixed(2) + ' / GB';
  document.getElementById('statTotContrib').textContent = '$' + totContrib.toFixed(1) + 'M';

  // Ribbon KPI
  const kpiHeadroomVal = document.getElementById('kpiHeadroomVal');
  const kpiHeadroomSub = document.getElementById('kpiHeadroomSub');
  const kpiHeadroomCard = document.getElementById('kpiHeadroomCard');
  kpiHeadroomVal.textContent = (headroom >= 0 ? '+' : '') + (headroom * 100).toFixed(1) + '%';
  kpiHeadroomSub.textContent = 'Threshold: ' + (maxAiGrowth*100).toFixed(1) + '% vs Selected: ' + (g_ai*100).toFixed(1) + '%';

  const alertBox = document.getElementById('headroomAlertBox');
  const alertTitle = document.getElementById('headroomAlertTitle');
  const alertText = document.getElementById('headroomAlertText');

  if (headroom >= 0.05) {
    alertBox.className = 'callout emerald';
    alertTitle.textContent = 'HEADROOM SAFE: +' + (headroom*100).toFixed(1) + '%';
    alertText.textContent = 'Enterprise server franchise is 100% supplied. The AI line consumes ' + ((aiGbUsed/allocPool)*100).toFixed(1) + '% of available memory.';
    kpiHeadroomCard.className = 'kpi-card emerald';
  } else if (headroom >= 0) {
    alertBox.className = 'callout amber';
    alertTitle.textContent = 'HEADROOM TIGHT: +' + (headroom*100).toFixed(1) + '%';
    alertText.textContent = 'Operating within 5 points of enterprise rationing. Any further backlog surge will squeeze enterprise customers.';
    kpiHeadroomCard.className = 'kpi-card amber';
  } else {
    alertBox.className = 'callout crimson';
    alertTitle.textContent = 'RATIONING ACTIVE: ENTERPRISE SQUEEZED TO ' + (entFill*100).toFixed(1) + '%';
    alertText.textContent = 'RDIMM shadow price has spiked to $' + shadowPrice.toFixed(2) + '/GB. Dell is sacrificing traditional server annuity to satisfy hyperscalers!';
    kpiHeadroomCard.className = 'kpi-card crimson';
  }

  // Table
  const tbody = document.getElementById('rdimmTableBody');
  tbody.innerHTML = `
    <tr>
      <td class="strong">AI-Optimised Servers</td>
      <td class="mono">${Math.round(aiDemand).toLocaleString()}</td>
      <td class="mono strong">${Math.round(aiUnitsBuilt).toLocaleString()}</td>
      <td class="mono">${aiGbUsed.toFixed(1)}M GB</td>
      <td><span class="tag ${aiUnitsBuilt>=aiDemand*0.999?'open':'danger'}">${((aiUnitsBuilt/aiDemand)*100).toFixed(1)}%</span></td>
      <td class="mono strong">$${aiContrib.toFixed(1)}M</td>
    </tr>
    <tr>
      <td class="strong">Traditional Servers & Storage</td>
      <td class="mono">451,250</td>
      <td class="mono strong">${Math.round(entUnitsBuilt).toLocaleString()}</td>
      <td class="mono">${entGbUsed.toFixed(1)}M GB</td>
      <td><span class="tag ${entFill>=0.999?'open':'danger'}">${(entFill*100).toFixed(1)}%</span></td>
      <td class="mono strong">$${entContrib.toFixed(1)}M</td>
    </tr>
    <tr style="font-weight:700;border-top:2px solid var(--border);">
      <td>Total ISG</td>
      <td class="mono">${Math.round(aiDemand + 451250).toLocaleString()}</td>
      <td class="mono">${Math.round(aiUnitsBuilt + entUnitsBuilt).toLocaleString()}</td>
      <td class="mono">${(aiGbUsed + entGbUsed).toFixed(1)}M GB</td>
      <td><span class="mono">${allocPool.toFixed(1)}M Pool</span></td>
      <td class="mono" style="color:var(--dell-blue-light)">$${totContrib.toFixed(1)}M</td>
    </tr>
  `;

  renderHeadroomCurve(maxAiGrowth, g_ai);
}

function renderHeadroomCurve(threshold = 0.846, current = 0.72) {
  const svg = document.getElementById('svgHeadroomCurve');
  if(!svg) return;
  svg.innerHTML = '';
  const W = 540, H = 300, padL = 50, padR = 25, padT = 25, padB = 40;
  const pw = W - padL - padR, ph = H - padT - padB;

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const gridColor = isDark ? '#262e3d' : '#e2e8f0';
  const textColor = isDark ? '#9ba7b8' : '#64748b';

  // Axes
  for(let f = 0.5; f <= 1.0; f += 0.1) {
    const y = padT + ph * (1 - (f - 0.5) / 0.5);
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', padL); line.setAttribute('y1', y);
    line.setAttribute('x2', W - padR); line.setAttribute('y2', y);
    line.setAttribute('stroke', gridColor); line.setAttribute('stroke-width', '1');
    svg.appendChild(line);

    const txt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    txt.setAttribute('x', padL - 8); txt.setAttribute('y', y + 4);
    txt.setAttribute('text-anchor', 'end'); txt.setAttribute('font-size', '10');
    txt.setAttribute('fill', textColor); txt.setAttribute('font-family', 'IBM Plex Mono');
    txt.textContent = Math.round(f * 100) + '%';
    svg.appendChild(txt);
  }

  // Curve
  const basePool = 291.26 * (1 + parseFloat(sliderRdimmSupply.value)/100);
  const entNeeded = 231.04;
  let dPath = '';
  for(let xStep = 0; xStep <= 100; xStep++) {
    const g = (xStep / 100) * 1.8;
    const aiGb = ((29404.76 * (1 + g)) * 2048) / 1000000;
    const entGb = Math.min(entNeeded, Math.max(0, basePool - aiGb));
    const fill = Math.min(1.0, Math.max(0.5, entGb / entNeeded));

    const px = padL + (g / 1.8) * pw;
    const py = padT + ph * (1 - (fill - 0.5) / 0.5);
    dPath += (xStep === 0 ? 'M' : 'L') + px.toFixed(1) + ',' + py.toFixed(1) + ' ';
  }

  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', dPath);
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'var(--dell-blue)');
  path.setAttribute('stroke-width', '3');
  svg.appendChild(path);

  // Threshold Line
  const tx = padL + (threshold / 1.8) * pw;
  if (tx >= padL && tx <= W - padR) {
    const tLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    tLine.setAttribute('x1', tx); tLine.setAttribute('y1', padT);
    tLine.setAttribute('x2', tx); tLine.setAttribute('y2', H - padB);
    tLine.setAttribute('stroke', 'var(--crimson)'); tLine.setAttribute('stroke-width', '2');
    tLine.setAttribute('stroke-dasharray', '4,4');
    svg.appendChild(tLine);

    const tTxt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    tTxt.setAttribute('x', tx + 4); tTxt.setAttribute('y', padT + 14);
    tTxt.setAttribute('fill', 'var(--crimson)'); tTxt.setAttribute('font-size', '11');
    tTxt.setAttribute('font-weight', '700'); tTxt.setAttribute('font-family', 'Archivo');
    tTxt.textContent = 'Rationing Cliff (' + (threshold*100).toFixed(1) + '%)';
    svg.appendChild(tTxt);
  }

  // Current Position Cursor
  const cx = padL + (current / 1.8) * pw;
  if (cx >= padL && cx <= W - padR) {
    const cLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    cLine.setAttribute('x1', cx); cLine.setAttribute('y1', padT);
    cLine.setAttribute('x2', cx); cLine.setAttribute('y2', H - padB);
    cLine.setAttribute('stroke', 'var(--emerald)'); cLine.setAttribute('stroke-width', '2');
    svg.appendChild(cLine);

    const cCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    const curAiGb = ((29404.76 * (1 + current)) * 2048) / 1000000;
    const curEntGb = Math.min(entNeeded, Math.max(0, basePool - curAiGb));
    const curFill = Math.min(1.0, Math.max(0.5, curEntGb / entNeeded));
    const cy = padT + ph * (1 - (curFill - 0.5) / 0.5);

    cCircle.setAttribute('cx', cx); cCircle.setAttribute('cy', cy);
    cCircle.setAttribute('r', '6'); cCircle.setAttribute('fill', 'var(--emerald)');
    cCircle.setAttribute('stroke', '#ffffff'); cCircle.setAttribute('stroke-width', '2');
    svg.appendChild(cCircle);
  }

  // X Axis Labels
  for(let g = 0; g <= 1.8; g += 0.3) {
    const x = padL + (g / 1.8) * pw;
    const txt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    txt.setAttribute('x', x); txt.setAttribute('y', H - padB + 18);
    txt.setAttribute('text-anchor', 'middle'); txt.setAttribute('font-size', '10');
    txt.setAttribute('fill', textColor); txt.setAttribute('font-family', 'IBM Plex Mono');
    txt.textContent = Math.round(g * 100) + '%';
    svg.appendChild(txt);
  }
}

sliderAiGrowth.addEventListener('input', updateHeadroom);
sliderRdimmSupply.addEventListener('input', updateHeadroom);
sliderFloor.addEventListener('input', updateHeadroom);

// ==========================================
// MODULE 2: PC MARGIN EROSION LOGIC
// ==========================================
const sliderDdr5Price = document.getElementById('sliderDdr5Price');
const sliderAbsorb = document.getElementById('sliderAbsorb');

function updatePcModel() {
  const p = parseFloat(sliderDdr5Price.value);
  const alpha = parseFloat(sliderAbsorb.value) / 100;
  const p0 = 3.38015;
  const deltaP = Math.max(0, p - p0);

  document.getElementById('valDdr5Price').textContent = '$' + p.toFixed(2) + ' / GB';
  document.getElementById('valAbsorb').textContent = Math.round(alpha*100) + '% Absorbed (' + Math.round((1-alpha)*100) + '% Passed)';

  // Commercial: 32 GB, ASP 1300, contrib 246
  const commAbs = 32 * deltaP * alpha;
  const commContrib = 246 - commAbs;
  const commBreakeven = p0 + (246 / (32 * alpha));
  const commHeadroom = (commBreakeven - p) / p;

  // Mainstream: 16 GB, ASP 700, contrib 107
  const mainAbs = 16 * deltaP * alpha;
  const mainContrib = 107 - mainAbs;
  const mainBreakeven = p0 + (107 / (16 * alpha));
  const mainHeadroom = (mainBreakeven - p) / p;

  // Entry: 16 GB, ASP 450, contrib 59
  const entryAbs = 16 * deltaP * alpha;
  const entryContrib = 59 - entryAbs;
  const entryBreakeven = p0 + (59 / (16 * alpha));
  const entryHeadroom = (entryBreakeven - p) / p;

  // UI Updates
  document.getElementById('valContribCommercial').textContent = '$' + commContrib.toFixed(2);
  document.getElementById('headroomCommercial').textContent = (commHeadroom >= 0 ? '+' : '') + (commHeadroom * 100).toFixed(0) + '%';

  document.getElementById('valContribMainstream').textContent = '$' + mainContrib.toFixed(2);
  document.getElementById('headroomMainstream').textContent = (mainHeadroom >= 0 ? '+' : '') + (mainHeadroom * 100).toFixed(0) + '%';

  const entryValElem = document.getElementById('valContribEntry');
  const entryCard = document.getElementById('cardEntry');
  entryValElem.textContent = '$' + entryContrib.toFixed(2);
  document.getElementById('headroomEntry').textContent = (entryHeadroom >= 0 ? '+' : '') + (entryHeadroom * 100).toFixed(0) + '%';

  // Ribbon KPI
  const kpiEntryVal = document.getElementById('kpiEntryVal');
  const kpiEntrySub = document.getElementById('kpiEntrySub');
  const kpiEntryCard = document.getElementById('kpiEntryCard');
  kpiEntryVal.textContent = '$' + entryBreakeven.toFixed(2) + '/GB';
  kpiEntrySub.textContent = 'Current: $' + p.toFixed(2) + '/GB · Headroom: ' + (entryHeadroom >= 0 ? '+' : '') + (entryHeadroom * 100).toFixed(1) + '%';

  const pcAlertBox = document.getElementById('pcAlertBox');
  const pcAlertTitle = document.getElementById('pcAlertTitle');
  const pcAlertText = document.getElementById('pcAlertText');

  if (entryContrib <= 0) {
    entryCard.style.borderColor = 'var(--crimson)';
    entryCard.style.background = 'var(--crimson-bg)';
    entryValElem.style.color = 'var(--crimson)';
    pcAlertBox.className = 'callout crimson';
    pcAlertTitle.textContent = 'ENTRY PC EXTINCTION EVENT ($' + entryContrib.toFixed(2) + ' MARGIN)';
    pcAlertText.textContent = 'DDR5 price ($' + p.toFixed(2) + '/GB) has breached the $' + entryBreakeven.toFixed(2) + ' breakeven cliff! Dell loses money on every budget PC built. Recommendation: Prune sub-$500 SKUs immediately.';
    kpiEntryCard.className = 'kpi-card crimson';
  } else if (entryHeadroom <= 0.25) {
    entryCard.style.borderColor = 'var(--amber)';
    entryCard.style.background = 'var(--amber-bg)';
    entryValElem.style.color = 'var(--amber)';
    pcAlertBox.className = 'callout amber';
    pcAlertTitle.textContent = 'ENTRY PC MARGIN VULNERABLE (+' + (entryHeadroom*100).toFixed(0) + '% HEADROOM)';
    pcAlertText.textContent = 'Contribution down to $' + entryContrib.toFixed(2) + '/unit. One more quarterly contract hike of 15% pushes the entry tier into negative territory.';
    kpiEntryCard.className = 'kpi-card amber';
  } else {
    entryCard.style.borderColor = 'var(--border)';
    entryCard.style.background = 'var(--surface-2)';
    entryValElem.style.color = 'var(--text)';
    pcAlertBox.className = 'callout emerald';
    pcAlertTitle.textContent = 'PC MARGINS HEALTHY (+' + (entryHeadroom*100).toFixed(0) + '% HEADROOM)';
    pcAlertText.textContent = 'All three PC tiers generate positive unit contribution. Commercial fleet demand carries segment profitability.';
    kpiEntryCard.className = 'kpi-card emerald';
  }

  renderPcWaterfall(commContrib, mainContrib, entryContrib);
}

function renderPcWaterfall(comm = 175.04, main = 71.52, entry = 23.52) {
  const svg = document.getElementById('svgPcWaterfall');
  if(!svg) return;
  svg.innerHTML = '';
  const W = 540, H = 220, padL = 60, padR = 25, padT = 25, padB = 40;
  const pw = W - padL - padR, ph = H - padT - padB;

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const gridColor = isDark ? '#262e3d' : '#e2e8f0';
  const textColor = isDark ? '#9ba7b8' : '#64748b';

  // Y axis grid
  for(let v = 0; v <= 250; v += 50) {
    const y = padT + ph * (1 - v / 250);
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', padL); line.setAttribute('y1', y);
    line.setAttribute('x2', W - padR); line.setAttribute('y2', y);
    line.setAttribute('stroke', gridColor); line.setAttribute('stroke-width', '1');
    svg.appendChild(line);

    const txt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    txt.setAttribute('x', padL - 8); txt.setAttribute('y', y + 4);
    txt.setAttribute('text-anchor', 'end'); txt.setAttribute('font-size', '10');
    txt.setAttribute('fill', textColor); txt.setAttribute('font-family', 'IBM Plex Mono');
    txt.textContent = '$' + v;
    svg.appendChild(txt);
  }

  const tiers = [
    { name: 'Commercial', initial: 246, cur: comm, col: 'var(--emerald)' },
    { name: 'Mainstream', initial: 107, cur: main, col: 'var(--dell-blue)' },
    { name: 'Entry Sub-$500', initial: 59, cur: entry, col: entry <= 0 ? 'var(--crimson)' : 'var(--amber)' }
  ];

  const barW = 34;
  tiers.forEach((t, i) => {
    const cx = padL + (i + 0.5) * (pw / 3);

    // Initial Bar (Ghost)
    const initH = (t.initial / 250) * ph;
    const initY = padT + ph - initH;
    const r1 = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    r1.setAttribute('x', cx - barW - 2); r1.setAttribute('y', initY);
    r1.setAttribute('width', barW); r1.setAttribute('height', initH);
    r1.setAttribute('fill', 'var(--text-sub)'); r1.setAttribute('opacity', '0.25');
    r1.setAttribute('rx', '3');
    svg.appendChild(r1);

    // Current Bar
    const curValClamped = Math.max(-20, t.cur);
    const curH = Math.abs((curValClamped / 250) * ph);
    const curY = t.cur >= 0 ? padT + ph - curH : padT + ph;
    const r2 = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    r2.setAttribute('x', cx + 2); r2.setAttribute('y', curY);
    r2.setAttribute('width', barW); r2.setAttribute('height', Math.max(3, curH));
    r2.setAttribute('fill', t.col); r2.setAttribute('rx', '3');
    svg.appendChild(r2);

    // Values
    const valTxt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    valTxt.setAttribute('x', cx + barW / 2 + 2); valTxt.setAttribute('y', curY - 5);
    valTxt.setAttribute('text-anchor', 'middle'); valTxt.setAttribute('font-size', '11');
    valTxt.setAttribute('font-weight', '700'); valTxt.setAttribute('fill', t.col);
    valTxt.setAttribute('font-family', 'IBM Plex Mono');
    valTxt.textContent = '$' + t.cur.toFixed(1);
    svg.appendChild(valTxt);

    // Tier Label
    const lbl = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    lbl.setAttribute('x', cx); lbl.setAttribute('y', H - padB + 18);
    lbl.setAttribute('text-anchor', 'middle'); lbl.setAttribute('font-size', '11');
    lbl.setAttribute('font-weight', '600'); lbl.setAttribute('fill', textColor);
    lbl.textContent = t.name;
    svg.appendChild(lbl);
  });
}

sliderDdr5Price.addEventListener('input', updatePcModel);
sliderAbsorb.addEventListener('input', updatePcModel);

// ==========================================
// MODULE 3: GEOPOLITICAL NETWORK MILP SOLVER
// ==========================================
const sliderChinaTariff = document.getElementById('sliderChinaTariff');
const sliderFixedCost = document.getElementById('sliderFixedCost');

function solveNetworkMILP(chinaTariffRate = 0.30, fixedCost = 4500) {
  const sites = NET_DATA.sites;
  const regions = NET_DATA.regions;
  const dist = NET_DATA.dist_matrix;
  const demands = regions.map(r => r.demand);

  const landedCosts = [];
  const costIndexes = [];
  for(let i = 0; i < sites.length; i++) {
    let ix = sites[i].cost_ix;
    if(sites[i].country === 'China') {
      ix = 0.96 + 0.96 * chinaTariffRate;
    }
    costIndexes.push(ix);
    const row = [];
    for(let j = 0; j < regions.length; j++) {
      const c = 700.0 * ix + dist[i][j] * 0.12;
      row.push(c);
    }
    landedCosts.push(row);
  }

  let bestCost = Infinity;
  let bestOpen = [];
  let bestShipments = [];

  const candidateIndices = [0, 1, 2, 3, 4, 6, 7, 8, 12, 15];
  
  function getCombos(arr, k) {
    if(k === 1) return arr.map(x => [x]);
    const res = [];
    for(let i = 0; i <= arr.length - k; i++) {
      const head = arr[i];
      const tail = getCombos(arr.slice(i + 1), k - 1);
      tail.forEach(t => res.push([head, ...t]));
    }
    return res;
  }

  const combosToTest = [
    ...getCombos(candidateIndices, 2),
    ...getCombos(candidateIndices, 3),
    ...getCombos(candidateIndices, 4)
  ];

  combosToTest.forEach(combo => {
    const totCap = combo.reduce((acc, idx) => acc + sites[idx].cap, 0);
    if(totCap < 225.0) return;

    const remDemand = [...demands];
    const remCap = combo.map(idx => sites[idx].cap);
    const ship = Array(combo.length).fill(0).map(() => Array(6).fill(0));
    let varCost = 0;

    const lanes = [];
    combo.forEach((siteIdx, cIdx) => {
      for(let j = 0; j < 6; j++) {
        lanes.push({ cIdx, siteIdx, regIdx: j, cost: landedCosts[siteIdx][j] });
      }
    });
    lanes.sort((a, b) => a.cost - b.cost);

    for(let l of lanes) {
      if(remDemand[l.regIdx] > 0.001 && remCap[l.cIdx] > 0.001) {
        const qty = Math.min(remDemand[l.regIdx], remCap[l.cIdx]);
        ship[l.cIdx][l.regIdx] += qty;
        varCost += qty * l.cost;
        remDemand[l.regIdx] -= qty;
        remCap[l.cIdx] -= qty;
      }
    }

    const unmet = remDemand.reduce((a, b) => a + b, 0);
    if(unmet < 0.01) {
      const totalC = varCost + combo.length * fixedCost;
      if(totalC < bestCost) {
        bestCost = totalC;
        bestOpen = combo;
        bestShipments = ship;
      }
    }
  });

  return {
    bestCost,
    bestOpen,
    bestShipments,
    costIndexes,
    landedCosts
  };
}

function updateNetworkMILP() {
  const tariff = parseFloat(sliderChinaTariff.value) / 100;
  const fc = parseFloat(sliderFixedCost.value);

  document.getElementById('valChinaTariff').textContent = Math.round(tariff * 100) + '%';
  document.getElementById('valFixedCost').textContent = '$' + Math.round(fc).toLocaleString() + 'k';

  const res = solveNetworkMILP(tariff, fc);

  const openSites = res.bestOpen.map(idx => NET_DATA.sites[idx]);
  const chinaCount = openSites.filter(s => s.country === 'China').length;

  document.getElementById('statNetCost').textContent = '$' + Math.round(res.bestCost).toLocaleString() + 'k';
  document.getElementById('statNetSites').textContent = openSites.length + ' of 16';
  document.getElementById('statChinaSites').textContent = chinaCount + ' of 4';

  const margin = Math.max(0, (tariff - 0.203) * 100);
  document.getElementById('statTariffMargin').textContent = (tariff >= 0.203 ? '~' : '-') + margin.toFixed(1) + ' pts';

  // Ribbon KPI
  const kpiSitesVal = document.getElementById('kpiSitesVal');
  const kpiChinaSitesSub = document.getElementById('kpiChinaSitesSub');
  const kpiNetworkCard = document.getElementById('kpiNetworkCard');
  kpiSitesVal.innerHTML = openSites.length + ' <span style="font-size:15px;color:var(--text-sub)">of 16</span>';
  kpiChinaSitesSub.textContent = chinaCount + ' Chinese Sites · Landed Cost $' + Math.round(res.bestCost/1000).toFixed(1) + 'M';

  const alertBox = document.getElementById('tariffAlertBox');
  const alertTitle = document.getElementById('tariffAlertTitle');
  const alertText = document.getElementById('tariffAlertText');

  if(chinaCount === 0) {
    alertBox.className = 'callout emerald';
    alertTitle.textContent = 'OPTIMAL NETWORK: ' + openSites.length + ' SITES (NO CHINA)';
    alertText.textContent = 'Tariff (' + Math.round(tariff*100) + '%) renders Chinese assembly uncompetitive. Mexico, USA, and Vietnam absorb all regional demand.';
    kpiNetworkCard.className = 'kpi-card dell-blue';
  } else {
    alertBox.className = 'callout crimson';
    alertTitle.textContent = 'CHINA CAPACITY RE-ENTERS (' + chinaCount + ' OPEN)';
    alertText.textContent = 'Tariff fell below 20.3% threshold! Chinese cost advantage outweighs shipping penalty. Assembly volume shifts back to Asia.';
    kpiNetworkCard.className = 'kpi-card crimson';
  }

  // Table
  const tbody = document.getElementById('plantTableBody');
  tbody.innerHTML = '';
  NET_DATA.sites.forEach((s, idx) => {
    const isOpen = res.bestOpen.includes(idx);
    let shipped = 0;
    if(isOpen) {
      const cIdx = res.bestOpen.indexOf(idx);
      shipped = res.bestShipments[cIdx].reduce((a, b) => a + b, 0);
    }

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="strong">${isOpen ? '<span style="color:var(--emerald);margin-right:6px;">●</span>' : ''}${s.name}</td>
      <td>${s.country}</td>
      <td class="mono">${s.cap}k</td>
      <td class="mono">${res.costIndexes[idx].toFixed(2)}</td>
      <td><span class="tag ${isOpen ? 'open' : 'closed'}">${isOpen ? 'OPEN' : 'CLOSED'}</span></td>
      <td class="mono strong">${shipped > 0 ? shipped.toFixed(1) + 'k' : '—'}</td>
    `;
    tbody.appendChild(tr);
  });

  renderNetworkMap(res);
}

function renderNetworkMap(res = null) {
  if(!res) res = solveNetworkMILP(parseFloat(sliderChinaTariff.value)/100, parseFloat(sliderFixedCost.value));

  const svg = document.getElementById('svgNetworkMap');
  if(!svg) return;
  svg.innerHTML = '';

  const LON0 = -130, LAT0 = 60, SC = 4;
  const px = d => ({ x: (d.lon - LON0) * SC, y: (LAT0 - d.lat) * SC });

  // Graticule
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const gratColor = isDark ? '#1e2533' : '#e2e8f0';

  for(let lon = -120; lon <= 150; lon += 30) {
    const x = (lon - LON0) * SC;
    const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    l.setAttribute('x1', x); l.setAttribute('y1', 0); l.setAttribute('x2', x); l.setAttribute('y2', 380);
    l.setAttribute('stroke', gratColor); l.setAttribute('stroke-width', '1');
    g.appendChild(l);
  }
  for(let lat = -30; lat <= 60; lat += 30) {
    const y = (LAT0 - lat) * SC;
    const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    l.setAttribute('x1', 0); l.setAttribute('y1', y); l.setAttribute('x2', 1120); l.setAttribute('y2', y);
    l.setAttribute('stroke', gratColor); l.setAttribute('stroke-width', '1');
    g.appendChild(l);
  }
  svg.appendChild(g);

  // Continent Labels
  const conts = [['NORTH AMERICA', 150, 48], ['EUROPE', 540, 28], ['ASIA', 900, 52], ['SOUTH AMERICA', 330, 290]];
  conts.forEach(([txt, x, y]) => {
    const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    t.setAttribute('x', x); t.setAttribute('y', y);
    t.setAttribute('fill', isDark ? '#3b4557' : '#94a3b8');
    t.setAttribute('font-size', '12'); t.setAttribute('font-weight', '700');
    t.setAttribute('font-family', 'Archivo'); t.setAttribute('letter-spacing', '0.12em');
    t.textContent = txt;
    svg.appendChild(t);
  });

  // Flows
  const flowG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  svg.appendChild(flowG);

  res.bestOpen.forEach((siteIdx, cIdx) => {
    const site = NET_DATA.sites[siteIdx];
    const sPos = px(site);

    res.bestShipments[cIdx].forEach((qty, regIdx) => {
      if(qty > 0.1) {
        const reg = NET_DATA.regions[regIdx];
        const rPos = px(reg);

        const mx = (sPos.x + rPos.x) / 2, my = (sPos.y + rPos.y) / 2;
        const dx = rPos.x - sPos.x, dy = rPos.y - sPos.y;
        const cx = mx - dy * 0.14, cy = my + dx * 0.14;
        const w = Math.max(1.8, Math.sqrt(qty) * 0.75);

        const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        p.setAttribute('d', `M${sPos.x},${sPos.y} Q${cx},${cy} ${rPos.x},${rPos.y}`);
        p.setAttribute('fill', 'none');
        p.setAttribute('stroke', 'var(--emerald)');
        p.setAttribute('stroke-width', w);
        p.setAttribute('stroke-opacity', '0.45');
        p.setAttribute('stroke-linecap', 'round');
        p.style.cursor = 'crosshair';

        p.addEventListener('mousemove', e => {
          p.setAttribute('stroke-opacity', '0.9');
          showTip(e, `<b>${site.name} → ${reg.name}</b><span class="mono">${qty.toFixed(1)}k units / qtr</span>`);
        });
        p.addEventListener('mouseleave', () => {
          p.setAttribute('stroke-opacity', '0.45');
          hideTip();
        });

        flowG.appendChild(p);
      }
    });
  });

  // Demand Regions
  const regG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  svg.appendChild(regG);
  NET_DATA.regions.forEach(r => {
    const p = px(r);
    const s = 7 + Math.sqrt(r.demand) * 1.1;
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('x', p.x - s/2); rect.setAttribute('y', p.y - s/2);
    rect.setAttribute('width', s); rect.setAttribute('height', s);
    rect.setAttribute('fill', 'var(--crimson)');
    rect.setAttribute('stroke', isDark ? '#141820' : '#ffffff');
    rect.setAttribute('stroke-width', '2');
    rect.setAttribute('transform', `rotate(45 ${p.x} ${p.y})`);
    rect.style.cursor = 'crosshair';
    rect.addEventListener('mousemove', e => showTip(e, `<b>${r.name}</b><span class="mono">Demand: ${r.demand.toFixed(1)}k/qtr</span>`));
    rect.addEventListener('mouseleave', hideTip);
    regG.appendChild(rect);

    const txt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    txt.setAttribute('x', p.x); txt.setAttribute('y', p.y + s/2 + 14);
    txt.setAttribute('text-anchor', 'middle');
    txt.setAttribute('font-size', '11'); txt.setAttribute('font-weight', '600');
    txt.setAttribute('fill', isDark ? '#e2e8f0' : '#334155');
    txt.textContent = r.name;
    regG.appendChild(txt);
  });

  // Sites
  const siteG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  svg.appendChild(siteG);
  NET_DATA.sites.forEach((s, idx) => {
    const p = px(s);
    const isOpen = res.bestOpen.includes(idx);
    const rad = 3.5 + Math.sqrt(s.cap) * 0.55;

    if(isOpen) {
      const halo = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      halo.setAttribute('cx', p.x); halo.setAttribute('cy', p.y);
      halo.setAttribute('r', rad + 6);
      halo.setAttribute('fill', 'none');
      halo.setAttribute('stroke', 'var(--emerald)');
      halo.setAttribute('stroke-width', '2');
      halo.setAttribute('stroke-opacity', '0.7');
      siteG.appendChild(halo);
    }

    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('cx', p.x); c.setAttribute('cy', p.y);
    c.setAttribute('r', rad);
    c.setAttribute('fill', isOpen ? 'var(--emerald)' : (s.country==='China'?'#6b7280':'var(--dell-blue)'));
    c.setAttribute('fill-opacity', isOpen ? '1' : '0.45');
    c.setAttribute('stroke', isDark ? '#141820' : '#ffffff');
    c.setAttribute('stroke-width', '1.8');
    c.style.cursor = 'crosshair';

    c.addEventListener('mousemove', e => {
      const costIx = res.costIndexes[idx];
      showTip(e, `<b>${s.name}</b><span class="mono">${s.country} · Cap: ${s.cap}k<br>Cost Index: ${costIx.toFixed(2)} · ${isOpen ? 'STATUS: OPEN' : 'CLOSED'}</span>`);
    });
    c.addEventListener('mouseleave', hideTip);
    siteG.appendChild(c);

    if(isOpen) {
      const lbl = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      lbl.setAttribute('x', p.x); lbl.setAttribute('y', p.y - rad - 8);
      lbl.setAttribute('text-anchor', 'middle');
      lbl.setAttribute('font-size', '12'); lbl.setAttribute('font-weight', '700');
      lbl.setAttribute('fill', 'var(--emerald)');
      lbl.setAttribute('font-family', 'Archivo');
      lbl.textContent = s.name;
      siteG.appendChild(lbl);
    }
  });
}

sliderChinaTariff.addEventListener('input', updateNetworkMILP);
sliderFixedCost.addEventListener('input', updateNetworkMILP);

// ==========================================
// MODULE 4: PROCUREMENT & NEWVENDOR LOGIC
// ==========================================
const sliderPerm = document.getElementById('sliderPerm');
const sliderSigma = document.getElementById('sliderSigma');
const sliderHike = document.getElementById('sliderHike');

function updateProcurement() {
  const p_perm = parseFloat(sliderPerm.value) / 100;
  const sigma = parseFloat(sliderSigma.value);
  const hike = parseFloat(sliderHike.value) / 100;

  document.getElementById('valPerm').textContent = Math.round(p_perm * 100) + '%';
  document.getElementById('valSigma').textContent = Math.round(sigma) + ' units';
  document.getElementById('valHike').textContent = '+' + (hike * 100).toFixed(1) + '%';

  const Cu = 58800.0;
  const naiveCo = 117.12;
  const oppCost = 14976.0;
  const dualCo = naiveCo + oppCost * p_perm;

  const CR_dual = Cu / (Cu + dualCo);
  
  function normsinv(p) {
    const a1 = -39.69683028665376, a2 = 220.9460984245205, a3 = -275.9285104469687;
    const a4 = 138.3577518672690, a5 = -30.66479806614716, a6 = 2.506628277459239;
    const b1 = -54.47609879822406, b2 = 161.5858368580409, b3 = -155.6989798598866;
    const b4 = 66.80131188771972, b5 = -13.28068155288572;
    const c1 = -0.007784894002430293, c2 = -0.3223964580411365, c3 = -2.400758277161838;
    const c4 = -2.549732539343734, c5 = 4.374664141464968, c6 = 2.938163982698783;
    const d1 = 0.007784695709041462, d2 = 0.3224671290700398, d3 = 2.445134137142996;
    const d4 = 3.754408661907416;
    const q = p - 0.5;
    if (Math.abs(q) <= 0.425) {
      const r = 0.180625 - q * q;
      return q * (((((a1 * r + a2) * r + a3) * r + a4) * r + a5) * r + a6) /
                 (((((b1 * r + b2) * r + b3) * r + b4) * r + b5) * r + 1.0);
    }
    const r = q < 0 ? p : 1.0 - p;
    const s = Math.log(-Math.log(r));
    const t = (((((c1 * s + c2) * s + c3) * s + c4) * s + c5) * s + c6) /
              ((((d1 * s + d2) * s + d3) * s + d4) * s + 1.0);
    return q < 0 ? -t : t;
  }

  const z_dual = normsinv(CR_dual);
  const mu = 2300;
  const Q_dual = mu + z_dual * sigma;

  const Q_naive = mu + 2.88 * sigma;
  const deltaUnits = Q_naive - Q_dual;
  const deltaCapM = (deltaUnits * 50752) / 1000000;

  document.getElementById('statDualCo').textContent = 'Co = $' + dualCo.toFixed(2) + ' · CR = ' + (CR_dual*100).toFixed(1) + '%';
  document.getElementById('statDualQ').textContent = 'Q* = ' + Math.round(Q_dual).toLocaleString() + ' units';
  document.getElementById('statBufferDelta').textContent = 'Saves ' + Math.round(deltaUnits) + ' units ($' + deltaCapM.toFixed(1) + 'M/wk) from waste';

  // Hurdle Rate
  const g_star = 0.03126;
  const clearance = hike / g_star;
  const hurdleElem = document.getElementById('statHurdleMultiplier');
  hurdleElem.textContent = 'Hurdle Cleared by ' + clearance.toFixed(2) + '× · ' + (clearance >= 1 ? 'BUY AHEAD' : 'HOLD');

  renderNewsvendorCurve(CR_dual, z_dual);
}

function renderNewsvendorCurve(CR = 0.917, z = 1.386) {
  const svg = document.getElementById('svgNewsvendor');
  if(!svg) return;
  svg.innerHTML = '';
  const W = 540, H = 180, padL = 40, padR = 25, padT = 20, padB = 30;
  const pw = W - padL - padR, ph = H - padT - padB;

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const textColor = isDark ? '#9ba7b8' : '#64748b';

  let dCurve = '';
  let dFill = '';
  const zMax = 3.5;
  for(let i = 0; i <= 100; i++) {
    const curZ = -zMax + (i / 100) * (2 * zMax);
    const pdf = (1 / Math.sqrt(2 * Math.PI)) * Math.exp(-0.5 * curZ * curZ);
    const px = padL + ((curZ + zMax) / (2 * zMax)) * pw;
    const py = padT + ph * (1 - pdf / 0.42);
    dCurve += (i === 0 ? 'M' : 'L') + px.toFixed(1) + ',' + py.toFixed(1) + ' ';

    if(curZ <= z) {
      dFill += (i === 0 ? 'M ' + padL + ',' + (padT + ph) + ' L ' : 'L ') + px.toFixed(1) + ',' + py.toFixed(1) + ' ';
    }
  }

  const zPx = padL + ((z + zMax) / (2 * zMax)) * pw;
  dFill += 'L ' + zPx.toFixed(1) + ',' + (padT + ph) + ' Z';

  const fillPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  fillPath.setAttribute('d', dFill);
  fillPath.setAttribute('fill', 'var(--dell-blue-glow)');
  svg.appendChild(fillPath);

  const curvePath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  curvePath.setAttribute('d', dCurve);
  curvePath.setAttribute('fill', 'none');
  curvePath.setAttribute('stroke', 'var(--dell-blue)');
  curvePath.setAttribute('stroke-width', '2.5');
  svg.appendChild(curvePath);

  // Line at z
  const zLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  zLine.setAttribute('x1', zPx); zLine.setAttribute('y1', padT);
  zLine.setAttribute('x2', zPx); zLine.setAttribute('y2', padT + ph);
  zLine.setAttribute('stroke', 'var(--emerald)');
  zLine.setAttribute('stroke-width', '2');
  zLine.setAttribute('stroke-dasharray', '3,3');
  svg.appendChild(zLine);

  const zTxt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  zTxt.setAttribute('x', zPx); zTxt.setAttribute('y', padT + ph + 18);
  zTxt.setAttribute('text-anchor', 'middle');
  zTxt.setAttribute('font-size', '11'); zTxt.setAttribute('font-weight', '700');
  zTxt.setAttribute('fill', 'var(--emerald)');
  zTxt.setAttribute('font-family', 'IBM Plex Mono');
  zTxt.textContent = 'z = ' + z.toFixed(2) + ' (CR = ' + Math.round(CR*100) + '%)';
  svg.appendChild(zTxt);
}

sliderPerm.addEventListener('input', updateProcurement);
sliderSigma.addEventListener('input', updateProcurement);
sliderHike.addEventListener('input', updateProcurement);

// Initialize all
updateHeadroom();
updatePcModel();
updateNetworkMILP();
updateProcurement();
</script>

</body>
</html>
'''

final_html = html_content.replace('__NET_DATA_JSON__', net_data_json)

with open('Dell_Executive_Cockpit.html', 'w', encoding='utf-8') as f:
    f.write(final_html)

print('Generated Dell_Executive_Cockpit.html successfully!')

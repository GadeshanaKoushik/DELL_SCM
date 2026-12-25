# Dell Technologies: Two Supply Chains, Two Memory Markets

> **Allocation, procurement, and global network design under the 2026 DRAM shortage**  
> Supply Chain Modelling (SCMO) · PGDM (Operations) 2025–27 · IMT Ghaziabad  
> **Faculty:** Prof. Dr. Mrinalini Shah  
> **Team:** Sachin Kansal · Harshit Arora · Koushik Gadeshana

---

## Core Thesis

Dell Technologies in FY26 (**$113.5B revenue**) is not one supply chain under stress — it is **two incompatible supply chains** coupled through shared scarce resources:

- **AI / ISG chain (Make-to-Order):** Uses **Server RDIMM** (2,048 GB/unit, ~$210k ASP). Binding mechanism is **physical quantity rationing** — RDIMM bit supply grows only **15–20% YoY** (midpoint **17.5%**).
- **PC / CSG chain (Make-to-Stock):** Uses **Client DDR5** (16–32 GB/unit, $450–$1,300 ASP). Binding mechanism is **price & margin erosion** — client DDR5 surged from **$3.38/GB to $12.25/GB**, pricing entry-level sub-$500 PCs out of existence.

---

## Headline Results

| Decision Area | Key Result | Underlying Basis |
| :--- | :--- | :--- |
| **Server RDIMM Headroom** | **84.6%** max AI growth before enterprise rationing (**12.6 pts** headroom above 72% backlog) | Sheet `04_RDIMM_Alloc` (LP + Duals) |
| **PC Margin Extinction Cliff** | Sub-$500 entry PC hits zero contribution at **$18.13/GB DDR5** (**+48%** headroom vs $12.25/GB today) | Sheet `03_PC_DemandModel` (Over-determined calibration) |
| **PC Calibration Check** | Sub-$500: **−18.8%** (actual **−18.7%**) · Total PC: **−5.4%** (actual **−5.0%**) · Ratio: **2.01×** (actual **2.00×**) | IDC Q2 CY26 & Omdia Q1 CY26 |
| **Newsvendor Opportunity Cost** | Weekly AI commit drops **3,452 → 2,854 units** (**$30.4M/wk** saved) using displaced enterprise margin ($5,318 Co) | Sheet `06_Newsvendor` |
| **DRAM Forward-Buy Hurdle** | Breakeven **3.13%/qtr** vs Q3 forecast **15.5%** (**4.96×** clearance) | Sheet `07_EOQ` |
| **Joint Ordering (JRP)** | **30.6% saving** ($1,058k → $734k/yr); 2 FCL containers ($5,600) beat 1 FCL + LCL ($6,258) | Sheet `08_JointOrder` (GRG Multistart) |
| **Safety Stock Pooling** | Independent **42.0%** saving erodes to **26.8%** under global demand correlation (`ρ = 0.30`) | Sheet `09_SafetyStock` |
| **Mode Choice (Ocean vs Air)** | **100% Ocean** ($2,956/u vs $4,350/u); queue hazard would need to be **5.0×** higher to justify air | Sheet `11_ModeChoice` |
| **Global Network MILP (16 Sites)** | Opens **3 sites**: Dell Franklin (US), Foxconn Juarez (MX), Compal Vinh Phuc (VN); **0 of 4 Chinese sites** (**$259.7M/qtr**) | Sheets `13–14` (Exact MILP) |
| **China Tariff Breakeven** | China re-enters below **~20.3%** tariff (**~9.7 pts** margin vs verified **~30%** effective rate) | Post-SCOTUS Feb 2026 IEEPA ruling |

---

## Repository Structure

```text
dell-scm-dashboard/
├── src/                                   # Interactive React + TypeScript + Vite dashboard & world map
│   ├── components/                        # Server RDIMM, Client DDR5, Network Map, Procurement tabs
│   ├── data/dellData.ts                   # Verified model dataset
│   └── utils/                             # Live network MILP solver & supply chain math
├── models/
│   ├── Dell_SC_Model_v3.xlsx              # Master 17-sheet workbook (live formulas & Solver layouts)
│   ├── Dell_SC_Model_v2.xlsx              # Earlier iteration for audit trail
│   ├── build_cockpit.py                   # Generator for standalone HTML executive cockpit
│   └── build_deck.py                      # Generator for 16:9 widescreen PowerPoint deck
├── data/
│   ├── dell_factories.csv                 # 16 candidate manufacturing plants & landed cost indices
│   ├── dell_demand_regions.csv            # 6 global demand regions (annual volume & coordinates)
│   ├── network_data.json                  # Pre-computed great-circle distance matrix & metadata
│   └── slides_parsed.json                 # Parsed presentation content
├── docs/
│   ├── Dell_SCM_Report.docx               # Full academic & executive report with provenance register
│   ├── Dell_SCM_Executive_Presentation.pptx  # 16-slide widescreen deck with presenter notes
│   └── Dell_SCM_Presentation_Content.docx # Source presentation script & Q&A notes
└── standalone-visuals/
    ├── Dell_Executive_Cockpit.html        # Zero-dependency single-file HTML simulator
    ├── Dell_network_map.html              # Interactive SVG network map
    └── Dell_network_map.png               # Static high-res map export
```

---

## Run the Interactive Dashboard Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

Deploy directly on **Vercel** or **Netlify** (framework preset: **Vite**; `vite.config.ts` uses `base: './'`).

---

## Preview

![Dell Global Network Map](standalone-visuals/Dell_network_map.png)

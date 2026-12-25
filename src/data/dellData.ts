export interface CandidatePlant {
  id: string;
  name: string;
  country: string;
  lat: number;
  lon: number;
  capacityKQtr: number;
  costIndexBase: number; // baseline cost index reported at 30% China tariff (non-China fixed)
}

export interface DemandRegion {
  id: string;
  name: string;
  lat: number;
  lon: number;
  demandKQtr: number;
}

export const FY26_FINANCIALS = {
  totalRevenueB: 113.5,
  totalRevenueYoY: 19,
  grossMarginPct: 20.0,
  grossMarginPrevPct: 22.2,
  isg: {
    revenueB: 60.8,
    yoyPct: 40,
    opMarginPct: 11.7,
    aiServersShippedB: 24.7,
    aiServersYoYPct: 166,
    tradServerNetB: 19.5,
    storageB: 16.6,
    aiOrdersBookedB: 64,
    aiBacklogB: 43,
    impliedAiGrowthPct: 72.0,
  },
  csg: {
    revenueB: 51.0,
    yoyPct: 5,
    opMarginPct: 5.56,
    opMarginNote: '6-yr low',
    pcQ2UnitsM: 9.3,
    pcQ2SharePct: 13.6,
    pcQ2YoYPct: -5.0,
  },
};

export const RDIMM_BASE = {
  baselineConsumptionMGB: 291.26144, // 29,405 * 2048 + 451,250 * 512 = 291.26M GB (291.3M)
  defaultBitGrowthPct: 17.5,
  defaultAiGrowthPct: 72.0,
  defaultEnterpriseFloorPct: 100,
  ai: {
    gbPerUnit: 2048,
    aspUSD: 210_000,
    contributionUSD: 58_800,
    contribPerGB: 58_800 / 2048, // $28.7109375/GB
    baseUnitsQtr: 29_405,
    gpuCeilingQtr: 70_000,
  },
  enterprise: {
    gbPerUnit: 512,
    aspUSD: 20_000,
    contributionUSD: 3_744,
    contribPerGB: 3_744 / 512, // $7.3125/GB
    demandUnitsQtr: 451_250,
    demandMGB: (451_250 * 512) / 1_000_000, // 231.04M GB
  },
};

export interface ClientTier {
  id: 'commercial' | 'mainstream' | 'entry';
  name: string;
  mixPct: number;
  aspUSD: number;
  ramGB: number;
  initialContribUSD: number;
  currentContribRefUSD: number; // at $12.25/GB & 25% absorption
  breakevenRefUSD: number;
  headroomRefPct: number;
}

export const DDR5_BASE = {
  preSpikePrice: 3.38,
  currentPrice: 12.25,
  defaultAbsorptionPct: 25,
  tiers: [
    {
      id: 'commercial',
      name: 'Commercial',
      mixPct: 65,
      aspUSD: 1300,
      ramGB: 32,
      initialContribUSD: 246,
      currentContribRefUSD: 175.04,
      breakevenRefUSD: 34.13,
      headroomRefPct: 179,
    },
    {
      id: 'mainstream',
      name: 'Mainstream',
      mixPct: 25,
      aspUSD: 700,
      ramGB: 16,
      initialContribUSD: 107,
      currentContribRefUSD: 71.52,
      breakevenRefUSD: 30.13,
      headroomRefPct: 146,
    },
    {
      id: 'entry',
      name: 'Entry Sub-$500',
      mixPct: 10,
      aspUSD: 450,
      ramGB: 16,
      initialContribUSD: 59,
      currentContribRefUSD: 23.52,
      breakevenRefUSD: 18.13,
      headroomRefPct: 48,
    },
  ] as ClientTier[],
  calibration: [
    { metric: 'Sub-$500 Volume', model: '-18.8%', actual: '-18.7%', status: 'Aligned' },
    { metric: 'Total PC Volume', model: '-5.4%', actual: '-5.0%', status: 'Aligned' },
    { metric: 'Consumer / Comm Ratio', model: '2.01x', actual: '2.00x', status: 'Aligned' },
  ],
};

export const NETWORK_PARAMS = {
  baseLandedCostPerK: 700, // $k per k units -> $700/unit
  transportRatePerKKm: 0.12, // $k per k units per km
  defaultChinaTariffPct: 30,
  defaultFixedCostK: 4500, // $4,500k/qtr
  baselineOptimalTotalK: 259695,
  chinaReentryTariffPct: 20.3,
  centersOfGravity: {
    pc: { label: 'PC Centre of Gravity', lat: 35.14, lon: -21.75 },
    ai: { label: 'AI Centre of Gravity', lat: 38.54, lon: -57.14 },
  },
};

export const CANDIDATE_PLANTS: CandidatePlant[] = [
  { id: 'dell-austin', name: 'Dell Austin', country: 'USA', lat: 30.2672, lon: -97.7431, capacityKQtr: 120, costIndexBase: 1.00 },
  { id: 'dell-franklin', name: 'Dell Franklin', country: 'USA', lat: 35.9251, lon: -86.8689, capacityKQtr: 80, costIndexBase: 1.00 },
  { id: 'foxconn-juarez', name: 'Foxconn Juarez', country: 'Mexico', lat: 31.6904, lon: -106.4245, capacityKQtr: 220, costIndexBase: 0.78 },
  { id: 'foxconn-gdl', name: 'Foxconn Guadalajara', country: 'Mexico', lat: 20.6597, lon: -103.3496, capacityKQtr: 160, costIndexBase: 0.80 },
  { id: 'compal-kunshan', name: 'Compal Kunshan', country: 'China', lat: 31.3856, lon: 120.9787, capacityKQtr: 260, costIndexBase: 2.35 },
  { id: 'wistron-chengdu', name: 'Wistron Chengdu', country: 'China', lat: 30.5728, lon: 104.0668, capacityKQtr: 200, costIndexBase: 2.30 },
  { id: 'foxconn-shenzhen', name: 'Foxconn Shenzhen', country: 'China', lat: 22.5431, lon: 114.0579, capacityKQtr: 240, costIndexBase: 2.35 },
  { id: 'quanta-shanghai', name: 'Quanta Shanghai', country: 'China', lat: 31.2304, lon: 121.4737, capacityKQtr: 200, costIndexBase: 2.32 },
  { id: 'compal-vp', name: 'Compal Vinh Phuc', country: 'Vietnam', lat: 21.3609, lon: 105.5474, capacityKQtr: 180, costIndexBase: 1.05 },
  { id: 'foxconn-bg', name: 'Foxconn Bac Giang', country: 'Vietnam', lat: 21.2731, lon: 106.1946, capacityKQtr: 220, costIndexBase: 1.05 },
  { id: 'wistron-hn', name: 'Wistron Ha Nam', country: 'Vietnam', lat: 20.5835, lon: 105.9230, capacityKQtr: 120, costIndexBase: 1.08 },
  { id: 'celestica-lc', name: 'Celestica Laem Chabang', country: 'Thailand', lat: 13.0827, lon: 100.8830, capacityKQtr: 100, costIndexBase: 1.12 },
  { id: 'inventec-ty', name: 'Inventec Taoyuan', country: 'Taiwan', lat: 24.9936, lon: 121.3010, capacityKQtr: 140, costIndexBase: 1.18 },
  { id: 'wistron-kh', name: 'Wistron Kaohsiung', country: 'Taiwan', lat: 22.6273, lon: 120.3014, capacityKQtr: 110, costIndexBase: 1.18 },
  { id: 'flex-penang', name: 'Flex Penang', country: 'Malaysia', lat: 5.4141, lon: 100.3288, capacityKQtr: 160, costIndexBase: 1.15 },
  { id: 'dell-sriperumbudur', name: 'Dell Sriperumbudur', country: 'India', lat: 12.9675, lon: 79.9440, capacityKQtr: 90, costIndexBase: 1.20 },
];

export const DEMAND_REGIONS: DemandRegion[] = [
  { id: 'us-east', name: 'US East', lat: 39.9526, lon: -75.1652, demandKQtr: 65.0 },
  { id: 'us-west', name: 'US West', lat: 34.0522, lon: -118.2437, demandKQtr: 45.0 },
  { id: 'emea', name: 'EMEA Central', lat: 50.1109, lon: 8.6821, demandKQtr: 50.0 },
  { id: 'india', name: 'India NCR', lat: 28.6139, lon: 77.2090, demandKQtr: 22.5 },
  { id: 'apj', name: 'APJ North', lat: 35.6762, lon: 139.6903, demandKQtr: 27.5 },
  { id: 'latam', name: 'LatAm', lat: -23.5505, lon: -46.6333, demandKQtr: 15.0 },
];

export const PROCUREMENT_DATA = {
  forwardBuy: {
    hurdleRatePct: 3.13,
    trendForceQ3Pct: 15.5,
    clearanceMultiple: 4.96,
    scenarios: [
      { label: 'Bear (+5.0%/qtr)', growthPct: 5.0 },
      { label: 'Moderate (+10.0%/qtr)', growthPct: 10.0 },
      { label: 'TrendForce Q3 (+15.5%/qtr)', growthPct: 15.5 },
      { label: 'Severe Spike (+22.0%/qtr)', growthPct: 22.0 },
    ],
  },
  newsvendor: {
    naiveCo: 117,
    naiveCommitUnits: 3452,
    dualChainCo: 5318, // at 35% permanence
    dualChainCommitUnits: 2854,
    defaultPermanencePct: 35,
    unitsSaved: 598,
    weeklySavingM: 30.4,
  },
  jointOrdering: {
    separateAnnualUSD: 1_058_310,
    jointAnnualUSD: 734_395,
    savingPct: 30.6,
    palletsPerOrder: 38.2,
    twoFclCostUSD: 5_600,
    oneFclLclCostUSD: 6_258,
  },
  safetyStock: {
    decentralizedUnits: 6838,
    independentSavingPct: 42.0,
    defaultRho: 0.3,
    correlatedSavingPct: 26.8,
  },
  modeChoice: {
    oceanCostPerUnit: 2956,
    airCostPerUnit: 4350,
    baseQueueHazardPct: 4.0,
    breakevenMultiplier: 5.0,
  },
};

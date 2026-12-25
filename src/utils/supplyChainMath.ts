import { DDR5_BASE, RDIMM_BASE } from '../data/dellData';

export interface RdimmAllocationResult {
  poolMGB: number;
  aiDemandUnits: number;
  aiDemandMGB: number;
  aiAllocatedUnits: number;
  aiAllocatedMGB: number;
  aiFillPct: number;
  entDemandUnits: number;
  entDemandMGB: number;
  entFloorMGB: number;
  entAllocatedUnits: number;
  entAllocatedMGB: number;
  entFillPct: number;
  maxAiGrowthBeforeRationingPct: number;
  headroomAboveBacklogPts: number;
  shadowPricePerGB: number;
  totalContributionM: number;
  gpuCeilingActive: boolean;
  slackMGB: number;
  status: 'unconstrained' | 'enterprise-rationing' | 'ai-capped' | 'gpu-ceiling';
}

export function solveRdimmAllocation(
  aiGrowthPct: number,
  bitGrowthPct: number,
  enterpriseFloorPct: number
): RdimmAllocationResult {
  const poolMGB = RDIMM_BASE.baselineConsumptionMGB * (1 + bitGrowthPct / 100);
  const entDemandMGB = RDIMM_BASE.enterprise.demandMGB;
  const entDemandUnits = RDIMM_BASE.enterprise.demandUnitsQtr;
  const entFloorMGB = entDemandMGB * (enterpriseFloorPct / 100);

  const aiDemandUnits = RDIMM_BASE.ai.baseUnitsQtr * (1 + aiGrowthPct / 100);
  const aiCappedDemandUnits = Math.min(aiDemandUnits, RDIMM_BASE.ai.gpuCeilingQtr);
  const aiCappedDemandMGB = (aiCappedDemandUnits * RDIMM_BASE.ai.gbPerUnit) / 1_000_000;
  const aiDemandMGB = (aiDemandUnits * RDIMM_BASE.ai.gbPerUnit) / 1_000_000;

  // Max AI growth before enterprise falls below 100% fill
  const availForAiFullEntMGB = Math.max(0, poolMGB - entDemandMGB);
  const maxAiUnitsBeforeRationing = (availForAiFullEntMGB * 1_000_000) / RDIMM_BASE.ai.gbPerUnit;
  const maxAiGrowthBeforeRationingPct =
    ((maxAiUnitsBeforeRationing / RDIMM_BASE.ai.baseUnitsQtr) - 1) * 100;
  const headroomAboveBacklogPts =
    maxAiGrowthBeforeRationingPct - 72.0; // vs FY27 implied AI backlog growth

  // Optimal LP allocation: AI ($28.71/GB) > Enterprise ($7.31/GB) subject to Enterprise >= floor
  const entMinAllocMGB = Math.min(poolMGB, entFloorMGB);
  const remAfterEntMin = Math.max(0, poolMGB - entMinAllocMGB);

  const aiAllocatedMGB = Math.min(aiCappedDemandMGB, remAfterEntMin);
  const aiAllocatedUnits = (aiAllocatedMGB * 1_000_000) / RDIMM_BASE.ai.gbPerUnit;

  const remAfterAi = Math.max(0, poolMGB - entMinAllocMGB - aiAllocatedMGB);
  const entBonusMGB = Math.min(Math.max(0, entDemandMGB - entMinAllocMGB), remAfterAi);
  const entAllocatedMGB = entMinAllocMGB + entBonusMGB;
  const entAllocatedUnits = (entAllocatedMGB * 1_000_000) / RDIMM_BASE.enterprise.gbPerUnit;

  const slackMGB = Math.max(0, poolMGB - aiAllocatedMGB - entAllocatedMGB);
  const entFillPct = (entAllocatedMGB / entDemandMGB) * 100;
  const aiFillPct = aiDemandMGB > 0 ? (aiAllocatedMGB / aiDemandMGB) * 100 : 100;
  const gpuCeilingActive = aiDemandUnits > RDIMM_BASE.ai.gpuCeilingQtr;

  // Dual shadow price of 1 marginal GB of RDIMM pool
  let shadowPricePerGB = 0;
  let status: RdimmAllocationResult['status'] = 'unconstrained';

  if (slackMGB > 0.05) {
    shadowPricePerGB = 0;
    status = gpuCeilingActive ? 'gpu-ceiling' : 'unconstrained';
  } else if (entAllocatedMGB < entDemandMGB - 0.05 && entAllocatedMGB > entFloorMGB + 0.05) {
    shadowPricePerGB = RDIMM_BASE.enterprise.contribPerGB;
    status = 'enterprise-rationing';
  } else if (aiAllocatedUnits < aiCappedDemandUnits - 1) {
    shadowPricePerGB = RDIMM_BASE.ai.contribPerGB;
    status = 'ai-capped';
  } else if (entAllocatedMGB < entDemandMGB - 0.05) {
    shadowPricePerGB = RDIMM_BASE.enterprise.contribPerGB;
    status = 'enterprise-rationing';
  } else {
    shadowPricePerGB = RDIMM_BASE.enterprise.contribPerGB;
    status = 'ai-capped';
  }

  const totalContributionM =
    (aiAllocatedUnits * RDIMM_BASE.ai.contributionUSD +
      entAllocatedUnits * RDIMM_BASE.enterprise.contributionUSD) /
    1_000_000;

  return {
    poolMGB,
    aiDemandUnits,
    aiDemandMGB,
    aiAllocatedUnits,
    aiAllocatedMGB,
    aiFillPct,
    entDemandUnits,
    entDemandMGB,
    entFloorMGB,
    entAllocatedUnits,
    entAllocatedMGB,
    entFillPct,
    maxAiGrowthBeforeRationingPct,
    headroomAboveBacklogPts,
    shadowPricePerGB,
    totalContributionM,
    gpuCeilingActive,
    slackMGB,
    status,
  };
}

export interface RdimmCurvePoint {
  aiGrowthPct: number;
  enterpriseFillPct: number;
  unconstrainedFillPct: number;
  shadowPrice: number;
  aiFillPct: number;
}

export function buildRdimmCurve(
  bitGrowthPct: number,
  enterpriseFloorPct: number
): RdimmCurvePoint[] {
  const points: RdimmCurvePoint[] = [];
  for (let g = 0; g <= 180; g += 4) {
    const active = solveRdimmAllocation(g, bitGrowthPct, enterpriseFloorPct);
    const flex = solveRdimmAllocation(g, bitGrowthPct, 0);
    points.push({
      aiGrowthPct: g,
      enterpriseFillPct: Number(active.entFillPct.toFixed(1)),
      unconstrainedFillPct: Number(flex.entFillPct.toFixed(1)),
      shadowPrice: Number(active.shadowPricePerGB.toFixed(2)),
      aiFillPct: Number(active.aiFillPct.toFixed(1)),
    });
  }
  return points;
}

export interface Ddr5TierResult {
  id: 'commercial' | 'mainstream' | 'entry';
  name: string;
  mixPct: number;
  aspUSD: number;
  effectiveAspUSD: number;
  ramGB: number;
  initialContribUSD: number;
  ramCostIncreaseUSD: number;
  dellAbsorbedUSD: number;
  customerPassThroughUSD: number;
  currentContribUSD: number;
  breakevenPriceUSD: number;
  headroomPct: number;
  isNegative: boolean;
  isNearCliff: boolean;
  marginPct: number;
}

export function solveClientDdr5(ddr5PriceUSD: number, absorptionPct: number): {
  tiers: Ddr5TierResult[];
  blendedContribUSD: number;
  blendedInitialUSD: number;
  priceDeltaPerGB: number;
  absorptionRatio: number;
  estTotalPcVolChangePct: number;
  estEntryVolChangePct: number;
} {
  const priceDeltaPerGB = ddr5PriceUSD - DDR5_BASE.preSpikePrice;
  const absorptionRatio = absorptionPct / 100;

  const tiers: Ddr5TierResult[] = DDR5_BASE.tiers.map((tier) => {
    const ramCostIncreaseUSD = tier.ramGB * priceDeltaPerGB;
    const dellAbsorbedUSD = ramCostIncreaseUSD * absorptionRatio;
    const customerPassThroughUSD = ramCostIncreaseUSD * (1 - absorptionRatio);
    const currentContribUSD = tier.initialContribUSD - dellAbsorbedUSD;
    const effectiveAspUSD = tier.aspUSD + customerPassThroughUSD;
    const breakevenPriceUSD =
      absorptionRatio > 0
        ? DDR5_BASE.preSpikePrice + tier.initialContribUSD / (tier.ramGB * absorptionRatio)
        : 999;
    const headroomPct =
      ddr5PriceUSD > 0 ? ((breakevenPriceUSD - ddr5PriceUSD) / ddr5PriceUSD) * 100 : 0;

    return {
      id: tier.id,
      name: tier.name,
      mixPct: tier.mixPct,
      aspUSD: tier.aspUSD,
      effectiveAspUSD,
      ramGB: tier.ramGB,
      initialContribUSD: tier.initialContribUSD,
      ramCostIncreaseUSD,
      dellAbsorbedUSD,
      customerPassThroughUSD,
      currentContribUSD,
      breakevenPriceUSD,
      headroomPct,
      isNegative: currentContribUSD <= 0,
      isNearCliff: currentContribUSD > 0 && currentContribUSD < 30,
      marginPct: effectiveAspUSD > 0 ? (currentContribUSD / effectiveAspUSD) * 100 : 0,
    };
  });

  const blendedInitialUSD = tiers.reduce((s, t) => s + t.initialContribUSD * (t.mixPct / 100), 0);
  const blendedContribUSD = tiers.reduce((s, t) => s + t.currentContribUSD * (t.mixPct / 100), 0);

  // Calibrated elasticity mapping anchored exactly at $12.25 & 25% absorption (-18.8% entry, -5.4% total PC)
  const entryTier = tiers[2];
  const entryPctPriceHike = entryTier.customerPassThroughUSD / entryTier.aspUSD;
  const estEntryVolChangePct = Math.max(-65, Math.min(25, -0.7946 * entryPctPriceHike * 100));

  const avgHikePct =
    tiers.reduce((s, t) => s + (t.customerPassThroughUSD / t.aspUSD) * (t.mixPct / 100), 0);
  const estTotalPcVolChangePct = Math.max(-35, Math.min(12, -0.3208 * avgHikePct * 100));

  return {
    tiers,
    blendedContribUSD,
    blendedInitialUSD,
    priceDeltaPerGB,
    absorptionRatio,
    estTotalPcVolChangePct,
    estEntryVolChangePct,
  };
}

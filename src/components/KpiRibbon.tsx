import React from 'react';
import { FY26_FINANCIALS } from '../data/dellData';
import type { RdimmAllocationResult } from '../utils/supplyChainMath';
import type { NetworkSolution } from '../utils/networkSolver';

interface KpiRibbonProps {
  rdimm: RdimmAllocationResult;
  entryContribUSD: number;
  entryBreakevenUSD: number;
  ddr5PriceUSD: number;
  network: NetworkSolution;
  aiGrowthPct: number;
}

export const KpiRibbon: React.FC<KpiRibbonProps> = ({
  rdimm,
  entryContribUSD,
  entryBreakevenUSD,
  ddr5PriceUSD,
  network,
  aiGrowthPct,
}) => {
  const kpis = [
    {
      label: 'FY26 Total Revenue',
      value: `$${FY26_FINANCIALS.totalRevenueB.toFixed(1)}B`,
      sub: `+${FY26_FINANCIALS.totalRevenueYoY}% YoY · GM ${FY26_FINANCIALS.grossMarginPct.toFixed(1)}% (vs ${FY26_FINANCIALS.grossMarginPrevPct.toFixed(1)}%)`,
      color: 'var(--ink)',
    },
    {
      label: 'ISG / AI Backlog',
      value: `$${FY26_FINANCIALS.isg.revenueB.toFixed(1)}B`,
      sub: `Backlog $${FY26_FINANCIALS.isg.aiBacklogB}B · Orders >$${FY26_FINANCIALS.isg.aiOrdersBookedB}B`,
      color: 'var(--accent)',
    },
    {
      label: 'RDIMM Rationing Cap',
      value: `+${rdimm.maxAiGrowthBeforeRationingPct.toFixed(1)}%`,
      sub:
        rdimm.headroomAboveBacklogPts >= 0
          ? `${rdimm.headroomAboveBacklogPts.toFixed(1)} pts above 72% backlog`
          : `${Math.abs(rdimm.headroomAboveBacklogPts).toFixed(1)} pts below 72% backlog`,
      color: rdimm.headroomAboveBacklogPts >= 0 ? 'var(--forest)' : 'var(--crimson)',
    },
    {
      label: 'RDIMM Shadow Price',
      value: `$${rdimm.shadowPricePerGB.toFixed(2)}/GB`,
      sub: `AI +${aiGrowthPct.toFixed(0)}% · Ent fill ${rdimm.entFillPct.toFixed(1)}%`,
      color:
        rdimm.shadowPricePerGB >= 20
          ? 'var(--crimson)'
          : rdimm.shadowPricePerGB > 0
          ? 'var(--amber)'
          : 'var(--forest)',
    },
    {
      label: 'Sub-$500 Contrib',
      value: `$${entryContribUSD.toFixed(2)}`,
      sub:
        entryContribUSD <= 0
          ? `Negative · BE $${entryBreakevenUSD.toFixed(2)}/GB`
          : `DDR5 $${ddr5PriceUSD.toFixed(2)}/GB · BE $${entryBreakevenUSD.toFixed(2)}`,
      color:
        entryContribUSD <= 0
          ? 'var(--crimson)'
          : entryContribUSD < 30
          ? 'var(--amber)'
          : 'var(--forest)',
    },
    {
      label: 'Optimal Network Cost',
      value: `$${(network.totalCostK / 1000).toFixed(2)}M`,
      sub: `${network.openPlants.length} plants · China ${network.chinaOpenCount}/4 open`,
      color: network.chinaOpenCount > 0 ? 'var(--amber)' : 'var(--forest)',
    },
  ];

  return (
    <section
      aria-label="Key performance indicators"
      style={{
        backgroundColor: 'var(--card-bg)',
        borderBottom: '1px solid var(--ink)',
      }}
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
        {kpis.map((kpi, idx) => (
          <div
            key={kpi.label}
            className="px-5 py-4 lg:px-6"
            style={{
              borderRight:
                idx < kpis.length - 1 ? '1px solid var(--ink-faint)' : 'none',
            }}
          >
            <div
              className="font-mono text-[10px] uppercase tracking-[0.1em]"
              style={{ color: 'var(--ink-muted)' }}
            >
              {kpi.label}
            </div>
            <div
              className="my-1 text-[1.95rem] font-medium leading-none tracking-[-0.03em] tabular-nums sm:text-[2.1rem]"
              style={{ fontFamily: 'var(--font-serif)', color: kpi.color }}
            >
              {kpi.value}
            </div>
            <div
              className="truncate font-mono text-[10.5px] tabular-nums"
              style={{ color: 'var(--ink-muted)' }}
            >
              {kpi.sub}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from 'recharts';
import { PROCUREMENT_DATA } from '../data/dellData';
import { SliderControl } from './SliderControl';

interface ProcurementTabProps {
  isDark: boolean;
}

export const ProcurementTab: React.FC<ProcurementTabProps> = ({ isDark }) => {
  const [permanencePct, setPermanencePct] = useState(
    PROCUREMENT_DATA.newsvendor.defaultPermanencePct
  );
  const [rho, setRho] = useState(PROCUREMENT_DATA.safetyStock.defaultRho);
  const [hazardMult, setHazardMult] = useState(1.0);

  const axisColor = isDark ? '#9FA3AA' : '#5F6368';
  const gridColor = isDark ? '#2A2E35' : '#E2DFD8';
  const tooltipBg = isDark ? '#181B20' : '#FFFFFF';
  const tooltipBorder = isDark ? '#3A3F48' : '#17191C';
  const accentHex = isDark ? '#4DA8EE' : '#0076CE';
  const forestHex = isDark ? '#34D399' : '#1A5336';
  const crimsonHex = isDark ? '#F87171' : '#991B1B';
  const amberHex = isDark ? '#FBBF24' : '#B45309';

  const forwardBuyData = PROCUREMENT_DATA.forwardBuy.scenarios.map((s) => ({
    shortLabel: s.label.split(' ')[0],
    growthPct: s.growthPct,
    isTrendForce: s.growthPct === 15.5,
  }));

  const newsvendorCalc = useMemo(() => {
    const pRatio = permanencePct / 35;
    const co = 117 + (5318 - 117) * pRatio;
    const commitUnits = Math.round(
      3452 - 598 * Math.min(2.2, Math.pow(Math.max(0, permanencePct) / 35, 0.72))
    );
    const unitsSaved = 3452 - commitUnits;
    const weeklySavingM = (unitsSaved / 598) * 30.4;
    return { co, commitUnits, unitsSaved, weeklySavingM };
  }, [permanencePct]);

  const poolingCalc = useMemo(() => {
    const dec = PROCUREMENT_DATA.safetyStock.decentralizedUnits;
    const nEff = 1 / Math.pow(1 - 0.42, 2);
    const ratio = Math.sqrt((1 + (nEff - 1) * rho) / nEff);
    const pooledUnits = Math.round(dec * ratio);
    const savingPct = (1 - ratio) * 100;
    const indUnits = Math.round(dec * (1 - 0.42));
    return { pooledUnits, savingPct, indUnits, dec };
  }, [rho]);

  const poolingBarData = [
    { name: 'Decent.', units: poolingCalc.dec, fill: axisColor },
    { name: `ρ=${rho.toFixed(1)}`, units: poolingCalc.pooledUnits, fill: accentHex },
    { name: 'ρ=0', units: poolingCalc.indUnits, fill: forestHex },
  ];

  const modeCurve = useMemo(() => {
    const oceanBase = PROCUREMENT_DATA.modeChoice.oceanCostPerUnit;
    const airCost = PROCUREMENT_DATA.modeChoice.airCostPerUnit;
    const penaltyPerUnitX = (airCost - oceanBase) / (5.0 - 1.0);
    const pts = [];
    for (let m = 1; m <= 7; m += 0.5) {
      pts.push({
        mult: `${m.toFixed(1)}x`,
        Ocean: Math.round(oceanBase + (m - 1) * penaltyPerUnitX),
        Air: airCost,
      });
    }
    const activeOcean = Math.round(oceanBase + (hazardMult - 1) * penaltyPerUnitX);
    return { pts, activeOcean, airCost, oceanWins: activeOcean <= airCost };
  }, [hazardMult]);

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.15fr_0.85fr] items-stretch">
      {/* Left Column: Forward-Buy Exhibit + 3 Mini Cards */}
      <div className="flex flex-col gap-7">
        {/* Forward-Buy Hurdle Rate */}
        <div className="editorial-card flex flex-col p-6">
          <div
            className="mb-3 flex flex-wrap items-baseline justify-between gap-2 pb-2.5"
            style={{ borderBottom: '1px solid var(--ink-faint)' }}
          >
            <h2
              className="text-xl font-semibold tracking-tight"
              style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}
            >
              Forward-Buy Hurdle Rate
            </h2>
            <span className="font-mono text-[10px] tracking-[0.1em]" style={{ color: 'var(--ink-muted)' }}>
              [ EXHIBIT 4.1 · CLEARANCE 4.96x ]
            </span>
          </div>

          <p className="mb-4 text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
            Quarterly price growth hurdle g* = 3.13% vs TrendForce Q3 forecast 15.5%
          </p>

          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={forwardBuyData} margin={{ top: 14, right: 16, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="2 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="shortLabel"
                  tick={{ fontSize: 11, fill: axisColor, fontFamily: 'Space Mono' }}
                  stroke={gridColor}
                />
                <YAxis
                  domain={[0, 24]}
                  tick={{ fontSize: 10.5, fill: axisColor, fontFamily: 'Space Mono' }}
                  tickFormatter={(v) => `${v}%`}
                  stroke={gridColor}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: 0,
                    fontSize: 11,
                    fontFamily: 'Space Mono',
                  }}
                  formatter={(v) => [`+${Number(v).toFixed(1)}%/qtr`, 'Price Growth']}
                />
                <ReferenceLine
                  y={PROCUREMENT_DATA.forwardBuy.hurdleRatePct}
                  stroke={crimsonHex}
                  strokeDasharray="3 3"
                  strokeWidth={1.5}
                  label={{
                    value: 'Hurdle g* = 3.13%',
                    position: 'insideTopRight',
                    fill: crimsonHex,
                    fontSize: 10,
                    fontFamily: 'Space Mono',
                    fontWeight: 700,
                  }}
                />
                <Bar dataKey="growthPct">
                  {forwardBuyData.map((d) => (
                    <Cell key={d.shortLabel} fill={d.isTrendForce ? accentHex : forestHex} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <p
            className="mt-4 pt-3 text-[13px] italic leading-relaxed"
            style={{
              fontFamily: 'var(--font-serif)',
              color: 'var(--ink-muted)',
              borderTop: '1px solid var(--ink-faint)',
            }}
          >
            “Even in a Bear scenario (+5.0%/qtr), pre-buying DRAM beats holding cash by +187 bps/qtr. At TrendForce Q3 (+15.5%), the forward-buy rule clears the hurdle by{' '}
            <strong className="not-italic font-sans" style={{ color: 'var(--ink)' }}>
              4.96x
            </strong>
            .”
          </p>
        </div>

        {/* 3 Small Subpanels matching Variation 2 tri-col-grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {/* Joint Ordering & FCL */}
          <div className="editorial-mini-card flex flex-col p-4">
            <div className="font-mono text-[10px] font-bold tracking-[0.04em]" style={{ color: 'var(--forest)' }}>
              SAVINGS −30.6%
            </div>
            <h3
              className="mt-1 text-base font-semibold"
              style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}
            >
              Joint Ordering &amp; FCL
            </h3>
            <p className="mt-0.5 mb-3 text-[11px] leading-snug" style={{ color: 'var(--ink-muted)' }}>
              Consolidating SKUs into shared PO cycles
            </p>

            <div className="space-y-2.5">
              <div>
                <div className="mb-1 flex justify-between font-mono text-[10.5px] tabular-nums">
                  <span>Separate</span>
                  <span>$1,058K</span>
                </div>
                <div className="h-1.5 w-full" style={{ backgroundColor: 'var(--ink-faint)' }}>
                  <div className="h-full w-full" style={{ backgroundColor: 'var(--ink)' }} />
                </div>
              </div>
              <div>
                <div className="mb-1 flex justify-between font-mono text-[10.5px] tabular-nums" style={{ color: 'var(--accent)' }}>
                  <span>Joint</span>
                  <span>$734K</span>
                </div>
                <div className="h-1.5 w-full" style={{ backgroundColor: 'var(--ink-faint)' }}>
                  <div className="h-full" style={{ width: '69.4%', backgroundColor: 'var(--accent)' }} />
                </div>
              </div>
            </div>

            <div className="mt-3 pt-2.5 text-[10.5px]" style={{ borderTop: '1px solid var(--ink-faint)', color: 'var(--ink-muted)' }}>
              38.2 pallets/order: <strong style={{ color: 'var(--ink)' }}>2 FCL ($5,600)</strong> beats 1 FCL + LCL ($6,258), saving <strong style={{ color: 'var(--forest)' }}>$658/shipment</strong>.
            </div>
          </div>

          {/* Safety Stock Pooling */}
          <div className="editorial-mini-card flex flex-col p-4">
            <div className="font-mono text-[10px] font-bold tracking-[0.04em]" style={{ color: 'var(--accent)' }}>
              SAVINGS −{poolingCalc.savingPct.toFixed(1)}%
            </div>
            <h3
              className="mt-1 text-base font-semibold"
              style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}
            >
              Safety Stock Pooling
            </h3>
            <p className="mt-0.5 mb-2 text-[11px] leading-snug" style={{ color: 'var(--ink-muted)' }}>
              Decentralized 6,838 u · Ind. 42% · ρ=0.3 gives 26.8%
            </p>

            <div className="h-[88px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={poolingBarData} margin={{ top: 4, right: 2, left: -24, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 9, fill: axisColor, fontFamily: 'Space Mono' }} stroke={gridColor} />
                  <YAxis tick={{ fontSize: 8.5, fill: axisColor, fontFamily: 'Space Mono' }} stroke={gridColor} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: 0,
                      fontSize: 10,
                      fontFamily: 'Space Mono',
                    }}
                    formatter={(v) => [`${Number(v).toLocaleString()} u`, 'Stock']}
                  />
                  <Bar dataKey="units">
                    {poolingBarData.map((d) => (
                      <Cell key={d.name} fill={d.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-auto pt-2">
              <div className="mb-1 flex justify-between font-mono text-[10px]">
                <span style={{ color: 'var(--ink-muted)' }}>Corr. ρ</span>
                <span className="font-bold">{rho.toFixed(2)}</span>
              </div>
              <input
                type="range"
                aria-label="Regional demand correlation"
                min={0}
                max={1}
                step={0.05}
                value={rho}
                onChange={(e) => setRho(parseFloat(e.target.value))}
                className="dell-slider"
              />
            </div>
          </div>

          {/* Mode Choice */}
          <div className="editorial-mini-card flex flex-col p-4">
            <div
              className="font-mono text-[10px] font-bold tracking-[0.04em]"
              style={{ color: modeCurve.oceanWins ? 'var(--forest)' : 'var(--crimson)' }}
            >
              DECISION: {modeCurve.oceanWins ? 'OCEAN' : 'AIR'}
            </div>
            <h3
              className="mt-1 text-base font-semibold"
              style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}
            >
              Mode Choice
            </h3>
            <p className="mt-0.5 mb-2 text-[11px] leading-snug" style={{ color: 'var(--ink-muted)' }}>
              Ocean ($2,956/u) vs Air ($4,350/u) at 4%/qtr hazard
            </p>

            <div className="h-[88px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={modeCurve.pts} margin={{ top: 4, right: 2, left: -20, bottom: 0 }}>
                  <XAxis dataKey="mult" tick={{ fontSize: 8.5, fill: axisColor, fontFamily: 'Space Mono' }} stroke={gridColor} />
                  <YAxis domain={[2600, 5100]} hide />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: 0,
                      fontSize: 10,
                      fontFamily: 'Space Mono',
                    }}
                    formatter={(v, name) => [`$${Number(v).toLocaleString()}/u`, name]}
                  />
                  <ReferenceLine x="5.0x" stroke={amberHex} strokeDasharray="2 2" />
                  <Line type="monotone" dataKey="Ocean" stroke={accentHex} strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="Air" stroke={crimsonHex} strokeDasharray="3 2" strokeWidth={1.6} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-auto pt-2">
              <div className="mb-1 flex justify-between font-mono text-[10px]">
                <span style={{ color: 'var(--ink-muted)' }}>Hazard mult.</span>
                <span className="font-bold">{hazardMult.toFixed(1)}x ({(hazardMult * 4).toFixed(0)}%)</span>
              </div>
              <input
                type="range"
                aria-label="Queue hazard multiplier"
                min={1}
                max={7}
                step={0.25}
                value={hazardMult}
                onChange={(e) => setHazardMult(parseFloat(e.target.value))}
                className="dell-slider"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Accented Full-Height Newsvendor Weekly Commit */}
      <div className="editorial-card-accented flex flex-col p-6">
        <div
          className="mb-3 flex flex-wrap items-baseline justify-between gap-2 pb-2.5"
          style={{ borderBottom: '1px solid var(--ink-faint)' }}
        >
          <h2
            className="text-xl font-semibold tracking-tight"
            style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}
          >
            Newsvendor Weekly Memory Commit
          </h2>
          <span className="font-mono text-[10px] tracking-[0.1em]" style={{ color: 'var(--ink-muted)' }}>
            [ EXHIBIT 4.2 · DUAL-MARKET CO ]
          </span>
        </div>

        <p className="mb-4 text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
          Naive holding ($117 Co) vs Dual-Chain opportunity cost ($5,318 Co at 35% permanence)
        </p>

        <SliderControl
          id="slider-permanence"
          label="Dual-Chain Permanence Share"
          value={permanencePct}
          min={0}
          max={60}
          step={1}
          defaultValue={35}
          formatValue={(v) => `${v}%`}
          note={`Overage Co = $${Math.round(newsvendorCalc.co).toLocaleString()}/u`}
          onChange={setPermanencePct}
          accent="blue"
        />

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div
            className="p-3.5"
            style={{ border: '1px solid var(--ink-faint)', backgroundColor: 'var(--card-bg)' }}
          >
            <div className="font-mono text-[10px] uppercase tracking-[0.05em]" style={{ color: 'var(--ink-muted)' }}>
              Naive Holding Model
            </div>
            <div
              className="my-1 text-3xl font-medium tabular-nums"
              style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}
            >
              3,452{' '}
              <span className="font-mono text-xs font-normal" style={{ color: 'var(--ink-muted)' }}>
                u/wk
              </span>
            </div>
            <div className="font-mono text-[10px]" style={{ color: 'var(--ink-muted)' }}>
              Co = $117/unit · Ignores AI pull
            </div>
          </div>

          <div
            className="p-3.5"
            style={{ border: '1px solid var(--accent)', backgroundColor: 'var(--accent-soft)' }}
          >
            <div className="font-mono text-[10px] uppercase tracking-[0.05em]" style={{ color: 'var(--accent)' }}>
              Dual-Chain Model ({permanencePct}% Perm.)
            </div>
            <div
              className="my-1 text-3xl font-medium tabular-nums"
              style={{ fontFamily: 'var(--font-serif)', color: 'var(--accent)' }}
            >
              {newsvendorCalc.commitUnits.toLocaleString()}{' '}
              <span className="font-mono text-xs font-normal" style={{ color: 'var(--accent)' }}>
                u/wk
              </span>
            </div>
            <div className="font-mono text-[10px]" style={{ color: 'var(--accent)' }}>
              Co = ${Math.round(newsvendorCalc.co).toLocaleString()}/u · −{newsvendorCalc.unitsSaved} units
            </div>
          </div>
        </div>

        {/* Executive Allocation Impact Dashed Callout */}
        <div
          className="my-5 border border-dashed p-5"
          style={{ borderColor: 'var(--ink-faint)', backgroundColor: 'var(--bg)' }}
        >
          <div className="font-mono text-[10px] uppercase tracking-[0.08em]" style={{ color: 'var(--ink-muted)' }}>
            Executive Allocation Impact
          </div>
          <div
            className="mt-1.5 text-3xl leading-tight tabular-nums"
            style={{ fontFamily: 'var(--font-serif)', color: 'var(--accent)' }}
          >
            ${newsvendorCalc.weeklySavingM.toFixed(1)}M / week saved
          </div>
          <div className="mt-1 font-mono text-[11px]" style={{ color: 'var(--forest)' }}>
            Equivalent to {newsvendorCalc.unitsSaved} conserved server-grade units per week
          </div>
        </div>

        <p
          className="mt-auto pt-3 text-[13px] italic leading-relaxed"
          style={{
            fontFamily: 'var(--font-serif)',
            color: 'var(--ink-muted)',
            borderTop: '1px solid var(--ink-faint)',
          }}
        >
          “At 35% permanence, over-committing client memory carries $5,318/unit shadow opportunity cost, cutting weekly commit from 3,452 to 2,854 units (
          <strong className="not-italic font-sans" style={{ color: 'var(--ink)' }}>
            saving 598 units / $30.4M per week
          </strong>
          ).”
        </p>
      </div>
    </div>
  );
};

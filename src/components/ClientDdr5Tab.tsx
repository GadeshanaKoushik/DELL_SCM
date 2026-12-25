import React, { useMemo } from 'react';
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
  Legend,
  Cell,
} from 'recharts';
import { AlertOctagon, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { DDR5_BASE } from '../data/dellData';
import { solveClientDdr5 } from '../utils/supplyChainMath';
import { SliderControl } from './SliderControl';

interface ClientDdr5TabProps {
  ddr5PriceUSD: number;
  absorptionPct: number;
  onChangePrice: (v: number) => void;
  onChangeAbsorption: (v: number) => void;
  isDark: boolean;
}

export const ClientDdr5Tab: React.FC<ClientDdr5TabProps> = ({
  ddr5PriceUSD,
  absorptionPct,
  onChangePrice,
  onChangeAbsorption,
  isDark,
}) => {
  const result = useMemo(
    () => solveClientDdr5(ddr5PriceUSD, absorptionPct),
    [ddr5PriceUSD, absorptionPct]
  );

  const axisColor = isDark ? '#9FA3AA' : '#5F6368';
  const gridColor = isDark ? '#2A2E35' : '#E2DFD8';
  const tooltipBg = isDark ? '#181B20' : '#FFFFFF';
  const tooltipBorder = isDark ? '#3A3F48' : '#17191C';
  const accentHex = isDark ? '#4DA8EE' : '#0076CE';
  const forestHex = isDark ? '#34D399' : '#1A5336';
  const amberHex = isDark ? '#FBBF24' : '#B45309';
  const crimsonHex = isDark ? '#F87171' : '#991B1B';

  const barData = result.tiers.map((t) => ({
    name: `${t.name} (${t.mixPct}%)`,
    initial: Number(t.initialContribUSD.toFixed(2)),
    absorbedLoss: Number((-t.dellAbsorbedUSD).toFixed(2)),
    current: Number(t.currentContribUSD.toFixed(2)),
    isNegative: t.isNegative,
  }));

  const curveData = useMemo(() => {
    const pts: Array<{ price: number; Commercial: number; Mainstream: number; 'Entry Sub-$500': number }> = [];
    for (let p = 3.38; p <= 35.1; p += 1.5) {
      const s = solveClientDdr5(p, absorptionPct);
      pts.push({
        price: Number(p.toFixed(2)),
        Commercial: Number(s.tiers[0].currentContribUSD.toFixed(2)),
        Mainstream: Number(s.tiers[1].currentContribUSD.toFixed(2)),
        'Entry Sub-$500': Number(s.tiers[2].currentContribUSD.toFixed(2)),
      });
    }
    return pts;
  }, [absorptionPct]);

  const negTiers = result.tiers.filter((t) => t.isNegative);
  const nearCliffTiers = result.tiers.filter((t) => t.isNearCliff);

  return (
    <div className="space-y-7">
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 items-stretch">
        {/* Controls */}
        <div className="editorial-card-accented flex flex-col gap-4 p-6 lg:col-span-4">
          <div
            className="flex items-baseline justify-between gap-2 pb-2.5"
            style={{ borderBottom: '1px solid var(--ink-faint)' }}
          >
            <h2
              className="text-xl font-semibold tracking-tight"
              style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}
            >
              DDR5 Controls
            </h2>
            <span className="font-mono text-[10px] tracking-[0.08em]" style={{ color: 'var(--ink-muted)' }}>
              [ PASS-THROUGH ]
            </span>
          </div>

          <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
            Pre-spike $3.38/GB · Current $12.25/GB (+$8.87/GB)
          </p>

          <div className="space-y-3">
            <SliderControl
              id="slider-ddr5-price"
              label="DDR5 Spot / Contract Price"
              value={ddr5PriceUSD}
              min={3.38}
              max={35}
              step={0.05}
              defaultValue={DDR5_BASE.currentPrice}
              formatValue={(v) => `$${v.toFixed(2)}/GB`}
              note={`${result.priceDeltaPerGB >= 0 ? '+' : ''}$${result.priceDeltaPerGB.toFixed(2)} vs base`}
              onChange={onChangePrice}
              accent={negTiers.length > 0 ? 'crimson' : nearCliffTiers.length > 0 ? 'amber' : 'blue'}
            />

            <SliderControl
              id="slider-absorption"
              label="Dell Absorption Share"
              value={absorptionPct}
              min={10}
              max={60}
              step={1}
              defaultValue={DDR5_BASE.defaultAbsorptionPct}
              formatValue={(v) => `${v.toFixed(0)}%`}
              note={`Pass-through ${(100 - absorptionPct).toFixed(0)}%`}
              onChange={onChangeAbsorption}
              accent="amber"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Pre-Spike $3.38', p: 3.38, a: 25 },
              { label: 'Current $12.25', p: 12.25, a: 25 },
              { label: 'Entry Cliff $18.13', p: 18.13, a: 25 },
              { label: 'Severe $30.00', p: 30.0, a: 25 },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  onChangePrice(preset.p);
                  onChangeAbsorption(preset.a);
                }}
                className="editorial-btn px-2.5 py-1 text-[10px] cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>

          {negTiers.length > 0 ? (
            <div
              className="mt-auto flex items-start gap-2.5 border border-dashed p-3.5 text-xs"
              style={{ borderColor: 'var(--crimson)', backgroundColor: 'var(--bg)' }}
            >
              <AlertOctagon className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--crimson)' }} />
              <div>
                <div className="font-mono text-[11px] font-bold uppercase" style={{ color: 'var(--crimson)' }}>
                  Zero-Margin Cliff Breached
                </div>
                <p className="mt-0.5 leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                  {negTiers.map((t) => `${t.name} ($${t.currentContribUSD.toFixed(2)})`).join(', ')} negative at ${ddr5PriceUSD.toFixed(2)}/GB ({absorptionPct}% absorption).
                </p>
              </div>
            </div>
          ) : nearCliffTiers.length > 0 ? (
            <div
              className="mt-auto flex items-start gap-2.5 border border-dashed p-3.5 text-xs"
              style={{ borderColor: 'var(--amber)', backgroundColor: 'var(--bg)' }}
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--amber)' }} />
              <div>
                <div className="font-mono text-[11px] font-bold uppercase" style={{ color: 'var(--amber)' }}>
                  Approaching Zero-Margin Cliff
                </div>
                <p className="mt-0.5 leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                  Entry Sub-$500 has ${result.tiers[2].currentContribUSD.toFixed(2)}/u left (BE ${result.tiers[2].breakevenPriceUSD.toFixed(2)}/GB, +{Math.max(0, result.tiers[2].headroomPct).toFixed(0)}% headroom).
                </p>
              </div>
            </div>
          ) : (
            <div
              className="mt-auto flex items-start gap-2.5 border border-dashed p-3.5 text-xs"
              style={{ borderColor: 'var(--forest)', backgroundColor: 'var(--bg)' }}
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--forest)' }} />
              <div>
                <div className="font-mono text-[11px] font-bold uppercase" style={{ color: 'var(--forest)' }}>
                  All Tiers Positive
                </div>
                <p className="mt-0.5 leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                  Blended PC contribution: ${result.blendedContribUSD.toFixed(2)}/u vs ${result.blendedInitialUSD.toFixed(2)} pre-spike.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Tier Contribution Comparison Chart */}
        <div className="editorial-card flex flex-col p-6 lg:col-span-8">
          <div
            className="mb-3 flex flex-wrap items-baseline justify-between gap-2 pb-2.5"
            style={{ borderBottom: '1px solid var(--ink-faint)' }}
          >
            <h2
              className="text-xl font-semibold tracking-tight"
              style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}
            >
              Tier Contribution Bridge &amp; Zero-Margin Cliff
            </h2>
            <span className="font-mono text-[10px] tracking-[0.08em]" style={{ color: 'var(--ink-muted)' }}>
              [ EXHIBIT 2.1 · ${ddr5PriceUSD.toFixed(2)}/GB ]
            </span>
          </div>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <p style={{ color: 'var(--ink-muted)' }}>
              Pre-spike contribution ($3.38/GB) vs Dell-absorbed DDR5 shock vs remaining unit contribution
            </p>
            <div className="flex items-center gap-4 font-mono text-[11px] tabular-nums">
              <span>
                <span style={{ color: 'var(--ink-muted)' }}>Blended: </span>
                <strong>${result.blendedContribUSD.toFixed(2)}/u</strong>
              </span>
              <span>
                <span style={{ color: 'var(--ink-muted)' }}>Est. PC Vol: </span>
                <strong style={{ color: 'var(--crimson)' }}>{result.estTotalPcVolChangePct.toFixed(1)}%</strong>
              </span>
            </div>
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 12, right: 16, left: 4, bottom: 8 }} barGap={6}>
                <CartesianGrid strokeDasharray="2 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10.5, fill: axisColor, fontFamily: 'Space Mono' }} stroke={gridColor} />
                <YAxis tick={{ fontSize: 10.5, fill: axisColor, fontFamily: 'Space Mono' }} tickFormatter={(v) => `$${v}`} stroke={gridColor} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: 0,
                    fontSize: 11,
                    fontFamily: 'Space Mono',
                  }}
                  formatter={(v, name) => [`$${Number(v).toFixed(2)}`, name]}
                />
                <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'Space Mono' }} />
                <ReferenceLine
                  y={0}
                  stroke={crimsonHex}
                  strokeWidth={2}
                  label={{
                    value: 'Zero-Margin Cliff ($0)',
                    position: 'insideBottomRight',
                    fill: crimsonHex,
                    fontSize: 10,
                    fontFamily: 'Space Mono',
                    fontWeight: 700,
                  }}
                />
                <Bar dataKey="initial" name="Pre-Spike ($3.38)" fill={axisColor} />
                <Bar dataKey="absorbedLoss" name="Dell Absorbed Loss" fill={amberHex} />
                <Bar dataKey="current" name="Remaining Contrib">
                  {barData.map((entry) => (
                    <Cell key={entry.name} fill={entry.isNegative ? crimsonHex : accentHex} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row: Trajectory + Tier Table & Calibration */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        <div className="editorial-card p-6 lg:col-span-5">
          <div
            className="mb-3 flex items-baseline justify-between gap-2 pb-2.5"
            style={{ borderBottom: '1px solid var(--ink-faint)' }}
          >
            <h3
              className="text-lg font-semibold"
              style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}
            >
              Contribution Trajectory
            </h3>
            <span className="font-mono text-[10px] tracking-[0.08em]" style={{ color: 'var(--ink-muted)' }}>
              [ EXHIBIT 2.2 · {absorptionPct}% ABS. ]
            </span>
          </div>
          <div className="h-[235px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={curveData} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="2 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="price"
                  tick={{ fontSize: 10.5, fill: axisColor, fontFamily: 'Space Mono' }}
                  tickFormatter={(v) => `$${v}`}
                  stroke={gridColor}
                />
                <YAxis
                  tick={{ fontSize: 10.5, fill: axisColor, fontFamily: 'Space Mono' }}
                  tickFormatter={(v) => `$${v}`}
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
                  labelFormatter={(v) => `DDR5: $${v}/GB`}
                  formatter={(v, name) => [`$${Number(v).toFixed(2)}`, name]}
                />
                <ReferenceLine y={0} stroke={crimsonHex} strokeDasharray="4 3" />
                <ReferenceLine x={Number(ddr5PriceUSD.toFixed(2))} stroke={accentHex} strokeDasharray="3 3" />
                <Line type="monotone" dataKey="Commercial" stroke={accentHex} strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Mainstream" stroke={forestHex} strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Entry Sub-$500" stroke={crimsonHex} strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="editorial-card p-6 lg:col-span-7">
          <div
            className="mb-3 flex items-baseline justify-between gap-2 pb-2.5"
            style={{ borderBottom: '1px solid var(--ink-faint)' }}
          >
            <h3
              className="text-lg font-semibold"
              style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}
            >
              Client Tier Economics &amp; Calibration
            </h3>
            <span className="font-mono text-[10px] tracking-[0.08em]" style={{ color: 'var(--ink-muted)' }}>
              [ EXHIBIT 2.3 · Q2 CY26 FIT ]
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="font-mono text-[10px] uppercase tracking-[0.06em]" style={{ borderBottom: '1px solid var(--ink)', color: 'var(--ink-muted)' }}>
                  <th className="py-2 pr-3 font-normal">Tier (Mix)</th>
                  <th className="py-2 px-2 text-right font-normal">ASP</th>
                  <th className="py-2 px-2 text-right font-normal">RAM</th>
                  <th className="py-2 px-2 text-right font-normal">Initial</th>
                  <th className="py-2 px-2 text-right font-normal">Current</th>
                  <th className="py-2 px-2 text-right font-normal">Breakeven</th>
                  <th className="py-2 pl-2 text-right font-normal">Headroom</th>
                </tr>
              </thead>
              <tbody className="font-mono tabular-nums">
                {result.tiers.map((t, idx) => (
                  <tr key={t.id} style={{ borderBottom: idx < result.tiers.length - 1 ? '1px solid var(--ink-faint)' : 'none' }}>
                    <td className="py-2.5 pr-3 font-sans font-medium" style={{ color: 'var(--ink)' }}>
                      {t.name} <span className="font-mono text-[10px]" style={{ color: 'var(--ink-muted)' }}>({t.mixPct}%)</span>
                    </td>
                    <td className="py-2.5 px-2 text-right">${t.aspUSD.toLocaleString()}</td>
                    <td className="py-2.5 px-2 text-right">{t.ramGB} GB</td>
                    <td className="py-2.5 px-2 text-right">${t.initialContribUSD.toFixed(0)}</td>
                    <td
                      className="py-2.5 px-2 text-right font-bold"
                      style={{
                        color: t.isNegative ? 'var(--crimson)' : t.isNearCliff ? 'var(--amber)' : 'var(--accent)',
                      }}
                    >
                      ${t.currentContribUSD.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-2 text-right">${t.breakevenPriceUSD.toFixed(2)}/GB</td>
                    <td
                      className="py-2.5 pl-2 text-right font-bold"
                      style={{
                        color: t.headroomPct <= 0 ? 'var(--crimson)' : t.headroomPct < 60 ? 'var(--amber)' : 'var(--forest)',
                      }}
                    >
                      {t.headroomPct > 0 ? '+' : ''}
                      {t.headroomPct.toFixed(0)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--ink-faint)' }}>
            <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.06em]">
              <span style={{ color: 'var(--ink)' }}>Empirical Calibration Check</span>
              <span style={{ color: 'var(--forest)' }}>Aligned @ $12.25/GB · 25% Abs.</span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {DDR5_BASE.calibration.map((c) => (
                <div
                  key={c.metric}
                  className="px-3 py-2"
                  style={{ border: '1px solid var(--ink-faint)', backgroundColor: 'var(--bg)' }}
                >
                  <div className="font-mono text-[10px]" style={{ color: 'var(--ink-muted)' }}>{c.metric}</div>
                  <div className="mt-1 flex items-baseline justify-between tabular-nums">
                    <span className="text-xl font-medium" style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}>
                      {c.model}
                    </span>
                    <span className="font-mono text-[10px]" style={{ color: 'var(--ink-muted)' }}>vs {c.actual}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

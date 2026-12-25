import React, { useMemo } from 'react';
import {
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  ReferenceDot,
  Legend,
} from 'recharts';
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { FY26_FINANCIALS, RDIMM_BASE } from '../data/dellData';
import { buildRdimmCurve, type RdimmAllocationResult } from '../utils/supplyChainMath';
import { SliderControl } from './SliderControl';

interface ServerRdimmTabProps {
  aiGrowthPct: number;
  bitGrowthPct: number;
  enterpriseFloorPct: number;
  onChangeAiGrowth: (v: number) => void;
  onChangeBitGrowth: (v: number) => void;
  onChangeEnterpriseFloor: (v: number) => void;
  allocation: RdimmAllocationResult;
  isDark: boolean;
}

export const ServerRdimmTab: React.FC<ServerRdimmTabProps> = ({
  aiGrowthPct,
  bitGrowthPct,
  enterpriseFloorPct,
  onChangeAiGrowth,
  onChangeBitGrowth,
  onChangeEnterpriseFloor,
  allocation,
  isDark,
}) => {
  const curve = useMemo(
    () => buildRdimmCurve(bitGrowthPct, enterpriseFloorPct),
    [bitGrowthPct, enterpriseFloorPct]
  );

  const axisColor = isDark ? '#9FA3AA' : '#5F6368';
  const gridColor = isDark ? '#2A2E35' : '#E2DFD8';
  const tooltipBg = isDark ? '#181B20' : '#FFFFFF';
  const tooltipBorder = isDark ? '#3A3F48' : '#17191C';
  const accentHex = isDark ? '#4DA8EE' : '#0076CE';
  const forestHex = isDark ? '#34D399' : '#1A5336';
  const crimsonHex = isDark ? '#F87171' : '#991B1B';
  const amberHex = isDark ? '#FBBF24' : '#B45309';

  const aiBarPct = Math.min(100, (allocation.aiAllocatedMGB / allocation.poolMGB) * 100);
  const entBarPct = Math.min(
    100 - aiBarPct,
    (allocation.entAllocatedMGB / allocation.poolMGB) * 100
  );
  const slackBarPct = Math.max(0, 100 - aiBarPct - entBarPct);

  const statusConfig = {
    unconstrained: {
      icon: CheckCircle2,
      label: 'Unconstrained Pool',
      detail: `Both AI (${allocation.aiFillPct.toFixed(1)}%) and Enterprise (${allocation.entFillPct.toFixed(1)}%) receive full demand. Slack: ${allocation.slackMGB.toFixed(1)}M GB/qtr.`,
      color: 'var(--forest)',
    },
    'enterprise-rationing': {
      icon: AlertTriangle,
      label: 'Enterprise Rationing Active',
      detail: `AI priority ($28.71/GB) displaces Traditional Enterprise ($7.31/GB). Enterprise fill drops to ${allocation.entFillPct.toFixed(1)}% (floor ${enterpriseFloorPct}%).`,
      color: 'var(--amber)',
    },
    'ai-capped': {
      icon: ShieldAlert,
      label: 'AI Growth Capped by Enterprise Floor',
      detail: `Enterprise protected at ${enterpriseFloorPct}% floor. Marginal RDIMM GB now binds on AI Servers ($28.71/GB shadow price); AI fill is ${allocation.aiFillPct.toFixed(1)}%.`,
      color: 'var(--crimson)',
    },
    'gpu-ceiling': {
      icon: AlertTriangle,
      label: 'GPU Supply Ceiling Reached (70,000 units/qtr)',
      detail: `AI server build is bounded by GPU allocation rather than RDIMM memory. Excess memory returns to Enterprise/slack.`,
      color: 'var(--amber)',
    },
  }[allocation.status];

  const StatusIcon = statusConfig.icon;
  const maxAiThresholdClamped = Math.max(0, Math.min(180, allocation.maxAiGrowthBeforeRationingPct));

  return (
    <div className="space-y-7">
      {/* Main Interactive Allocation Grid */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 items-stretch">
        {/* Controls & Parameters */}
        <div className="editorial-card-accented flex flex-col gap-4 p-6 lg:col-span-4">
          <div
            className="flex items-baseline justify-between gap-2 pb-2.5"
            style={{ borderBottom: '1px solid var(--ink-faint)' }}
          >
            <h2
              className="text-xl font-semibold tracking-tight"
              style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}
            >
              RDIMM Controls
            </h2>
            <span
              className="font-mono text-[10px] tracking-[0.08em]"
              style={{ color: 'var(--ink-muted)' }}
            >
              [ PARAMETERS ]
            </span>
          </div>

          <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
            Baseline pool: 291.3M GB/qtr · Default +17.5% → 342.2M GB/qtr
          </p>

          <div className="space-y-3">
            <SliderControl
              id="slider-ai-growth"
              label="AI Server Growth (vs base)"
              value={aiGrowthPct}
              min={0}
              max={180}
              step={1}
              defaultValue={RDIMM_BASE.defaultAiGrowthPct}
              formatValue={(v) => `+${v.toFixed(0)}%`}
              note="FY27 backlog +72%"
              onChange={onChangeAiGrowth}
              accent={aiGrowthPct > allocation.maxAiGrowthBeforeRationingPct ? 'crimson' : 'blue'}
            />

            <SliderControl
              id="slider-bit-growth"
              label="RDIMM Bit Supply Growth"
              value={bitGrowthPct}
              min={5}
              max={35}
              step={0.5}
              defaultValue={RDIMM_BASE.defaultBitGrowthPct}
              formatValue={(v) => `+${v.toFixed(1)}%`}
              note={`${allocation.poolMGB.toFixed(1)}M GB/qtr`}
              onChange={onChangeBitGrowth}
              accent="emerald"
            />

            <SliderControl
              id="slider-ent-floor"
              label="Enterprise Protection Floor"
              value={enterpriseFloorPct}
              min={50}
              max={100}
              step={1}
              defaultValue={RDIMM_BASE.defaultEnterpriseFloorPct}
              formatValue={(v) => `${v.toFixed(0)}%`}
              note={`${allocation.entFloorMGB.toFixed(1)}M GB min`}
              onChange={onChangeEnterpriseFloor}
              accent="amber"
            />
          </div>

          {/* Preset Scenario Buttons */}
          <div className="flex flex-wrap gap-2 pt-1">
            {[
              { label: 'FY27 Backlog (+72%)', ai: 72, bit: 17.5, fl: 100 },
              { label: 'Rationing Edge (+85%)', ai: 85, bit: 17.5, fl: 100 },
              { label: 'AI Surge (+120%)', ai: 120, bit: 17.5, fl: 80 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  onChangeAiGrowth(p.ai);
                  onChangeBitGrowth(p.bit);
                  onChangeEnterpriseFloor(p.fl);
                }}
                className="editorial-btn px-2.5 py-1 text-[10px] cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Status Block */}
          <div
            className="mt-auto flex items-start gap-2.5 border border-dashed p-3.5 text-xs"
            style={{
              borderColor: statusConfig.color,
              backgroundColor: 'var(--bg)',
              color: 'var(--ink)',
            }}
          >
            <StatusIcon className="mt-0.5 h-4 w-4 shrink-0" style={{ color: statusConfig.color }} />
            <div>
              <div className="font-mono text-[11px] font-bold uppercase tracking-[0.04em]" style={{ color: statusConfig.color }}>
                {statusConfig.label}
              </div>
              <p className="mt-0.5 leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                {statusConfig.detail}
              </p>
            </div>
          </div>
        </div>

        {/* Dual-Axis Chart Panel */}
        <div className="editorial-card flex flex-col p-6 lg:col-span-8">
          <div
            className="mb-3 flex flex-wrap items-baseline justify-between gap-2 pb-2.5"
            style={{ borderBottom: '1px solid var(--ink-faint)' }}
          >
            <h2
              className="text-xl font-semibold tracking-tight"
              style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}
            >
              Enterprise Fill % &amp; RDIMM Shadow Price vs AI Growth
            </h2>
            <span
              className="font-mono text-[10px] tracking-[0.08em]"
              style={{ color: 'var(--ink-muted)' }}
            >
              [ EXHIBIT 1.1 · THRESHOLD +{allocation.maxAiGrowthBeforeRationingPct.toFixed(1)}% ]
            </span>
          </div>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <p style={{ color: 'var(--ink-muted)' }}>
              Dual-value step function ($0 → $7.31/GB Enterprise → $28.71/GB AI) · Headroom:{' '}
              <span className="font-mono font-bold tabular-nums" style={{ color: 'var(--ink)' }}>
                {allocation.headroomAboveBacklogPts >= 0 ? '+' : ''}
                {allocation.headroomAboveBacklogPts.toFixed(1)} pts
              </span>{' '}
              vs 72.0% FY27 backlog
            </p>
            <div className="flex items-center gap-4 font-mono text-[11px] tabular-nums">
              <span>
                <span style={{ color: 'var(--ink-muted)' }}>Contrib: </span>
                <strong style={{ color: 'var(--ink)' }}>
                  ${(allocation.totalContributionM / 1000).toFixed(2)}B/qtr
                </strong>
              </span>
              <span>
                <span style={{ color: 'var(--ink-muted)' }}>Shadow: </span>
                <strong
                  style={{
                    color:
                      allocation.shadowPricePerGB >= 20
                        ? 'var(--crimson)'
                        : allocation.shadowPricePerGB > 0
                        ? 'var(--amber)'
                        : 'var(--forest)',
                  }}
                >
                  ${allocation.shadowPricePerGB.toFixed(2)}/GB
                </strong>
              </span>
            </div>
          </div>

          <div className="h-[310px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={curve} margin={{ top: 12, right: 16, left: 4, bottom: 8 }}>
                <CartesianGrid strokeDasharray="2 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="aiGrowthPct"
                  tick={{ fontSize: 10.5, fill: axisColor, fontFamily: 'Space Mono' }}
                  tickFormatter={(v) => `+${v}%`}
                  stroke={gridColor}
                />
                <YAxis
                  yAxisId="fill"
                  domain={[40, 105]}
                  tick={{ fontSize: 10.5, fill: axisColor, fontFamily: 'Space Mono' }}
                  tickFormatter={(v) => `${v}%`}
                  stroke={gridColor}
                />
                <YAxis
                  yAxisId="price"
                  orientation="right"
                  domain={[0, 34]}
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
                  labelFormatter={(v) => `AI Growth: +${v}%`}
                  formatter={(val, name) => {
                    const num = Number(val);
                    if (name === 'Shadow Price ($/GB)') return [`$${num.toFixed(2)}/GB`, name];
                    return [`${num.toFixed(1)}%`, name];
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'Space Mono', paddingTop: 6 }} />
                <ReferenceLine
                  yAxisId="fill"
                  x={72}
                  stroke={accentHex}
                  strokeDasharray="4 3"
                  label={{
                    value: 'Backlog +72%',
                    position: 'insideTopLeft',
                    fill: accentHex,
                    fontSize: 10,
                    fontFamily: 'Space Mono',
                    fontWeight: 700,
                  }}
                />
                <ReferenceLine
                  yAxisId="fill"
                  x={Math.round(maxAiThresholdClamped / 4) * 4}
                  stroke={amberHex}
                  strokeDasharray="4 3"
                  label={{
                    value: `Max +${allocation.maxAiGrowthBeforeRationingPct.toFixed(1)}%`,
                    position: 'insideTopRight',
                    fill: amberHex,
                    fontSize: 10,
                    fontFamily: 'Space Mono',
                    fontWeight: 700,
                  }}
                />
                <Area
                  yAxisId="price"
                  type="stepAfter"
                  dataKey="shadowPrice"
                  name="Shadow Price ($/GB)"
                  stroke={crimsonHex}
                  fill={crimsonHex}
                  fillOpacity={0.1}
                  strokeWidth={2}
                />
                <Line
                  yAxisId="fill"
                  type="monotone"
                  dataKey="enterpriseFillPct"
                  name="Enterprise Fill % (Floor)"
                  stroke={forestHex}
                  strokeWidth={2.2}
                  dot={false}
                />
                <Line
                  yAxisId="fill"
                  type="monotone"
                  dataKey="unconstrainedFillPct"
                  name="Enterprise Fill % (Unconstrained)"
                  stroke={axisColor}
                  strokeDasharray="3 3"
                  strokeWidth={1.4}
                  dot={false}
                />
                <ReferenceDot
                  yAxisId="price"
                  x={Math.round(aiGrowthPct / 4) * 4}
                  y={allocation.shadowPricePerGB}
                  r={5}
                  fill={crimsonHex}
                  stroke={tooltipBg}
                  strokeWidth={2}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Pool Capacity Breakdown Bar */}
          <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--ink-faint)' }}>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tabular-nums">
              <span style={{ color: 'var(--ink)' }}>
                Pool Allocation ({allocation.poolMGB.toFixed(1)}M GB/qtr)
              </span>
              <span style={{ color: 'var(--ink-muted)' }}>
                AI {allocation.aiAllocatedMGB.toFixed(1)}M · Ent {allocation.entAllocatedMGB.toFixed(1)}M · Slack {allocation.slackMGB.toFixed(1)}M GB
              </span>
            </div>
            <div className="flex h-2.5 w-full overflow-hidden" style={{ backgroundColor: 'var(--ink-faint)' }}>
              <div
                className="h-full transition-all duration-200"
                style={{ width: `${aiBarPct}%`, backgroundColor: 'var(--accent)' }}
              />
              <div
                className="h-full transition-all duration-200"
                style={{ width: `${entBarPct}%`, backgroundColor: 'var(--forest)' }}
              />
              {slackBarPct > 0.1 && (
                <div
                  className="h-full transition-all duration-200"
                  style={{ width: `${slackBarPct}%`, backgroundColor: 'var(--ink-muted)', opacity: 0.3 }}
                />
              )}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-5 font-mono text-[10px]" style={{ color: 'var(--ink-muted)' }}>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2" style={{ backgroundColor: 'var(--accent)' }} />
                AI Servers ({Math.round(allocation.aiAllocatedUnits).toLocaleString()} u/qtr)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2" style={{ backgroundColor: 'var(--forest)' }} />
                Trad. Server + Storage ({Math.round(allocation.entAllocatedUnits).toLocaleString()} u/qtr)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2" style={{ backgroundColor: 'var(--ink-muted)', opacity: 0.4 }} />
                Slack ({allocation.slackMGB.toFixed(1)}M GB)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Unit Economics & FY26 Financials */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        <div className="editorial-card flex flex-col p-6 lg:col-span-6">
          <div
            className="mb-3 flex items-baseline justify-between gap-2 pb-2.5"
            style={{ borderBottom: '1px solid var(--ink-faint)' }}
          >
            <h3
              className="text-lg font-semibold"
              style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}
            >
              Server RDIMM Unit Economics
            </h3>
            <span className="font-mono text-[10px] tracking-[0.08em]" style={{ color: 'var(--ink-muted)' }}>
              [ EXHIBIT 1.2 · PRIORITY STACK ]
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="font-mono text-[10px] uppercase tracking-[0.06em]" style={{ borderBottom: '1px solid var(--ink)', color: 'var(--ink-muted)' }}>
                  <th className="py-2 pr-3 font-normal">Platform</th>
                  <th className="py-2 px-2 text-right font-normal">GB/U</th>
                  <th className="py-2 px-2 text-right font-normal">ASP</th>
                  <th className="py-2 px-2 text-right font-normal">Contrib</th>
                  <th className="py-2 px-2 text-right font-normal">$/GB</th>
                  <th className="py-2 pl-2 text-right font-normal">Fill %</th>
                </tr>
              </thead>
              <tbody className="font-mono tabular-nums">
                <tr style={{ borderBottom: '1px solid var(--ink-faint)' }}>
                  <td className="py-3 pr-3 font-sans font-medium" style={{ color: 'var(--ink)' }}>
                    AI Server
                    <span className="block font-mono text-[10px] font-normal" style={{ color: 'var(--ink-muted)' }}>
                      Base {RDIMM_BASE.ai.baseUnitsQtr.toLocaleString()} · GPU cap 70,000/qtr
                    </span>
                  </td>
                  <td className="py-3 px-2 text-right">2,048</td>
                  <td className="py-3 px-2 text-right">$210,000</td>
                  <td className="py-3 px-2 text-right">$58,800</td>
                  <td className="py-3 px-2 text-right font-bold" style={{ color: 'var(--accent)' }}>
                    $28.71
                  </td>
                  <td className="py-3 pl-2 text-right font-bold">{allocation.aiFillPct.toFixed(1)}%</td>
                </tr>
                <tr>
                  <td className="py-3 pr-3 font-sans font-medium" style={{ color: 'var(--ink)' }}>
                    Trad. Server + Storage
                    <span className="block font-mono text-[10px] font-normal" style={{ color: 'var(--ink-muted)' }}>
                      Demand 451,250 units (231.04M GB)
                    </span>
                  </td>
                  <td className="py-3 px-2 text-right">512</td>
                  <td className="py-3 px-2 text-right">$20,000</td>
                  <td className="py-3 px-2 text-right">$3,744</td>
                  <td className="py-3 px-2 text-right font-bold" style={{ color: 'var(--forest)' }}>
                    $7.31
                  </td>
                  <td
                    className="py-3 pl-2 text-right font-bold"
                    style={{
                      color: allocation.entFillPct < 99.9 ? 'var(--amber)' : 'var(--forest)',
                    }}
                  >
                    {allocation.entFillPct.toFixed(1)}%
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <p
            className="mt-auto pt-3 text-[13px] italic leading-relaxed"
            style={{
              fontFamily: 'var(--font-serif)',
              color: 'var(--ink-muted)',
              borderTop: '1px solid var(--ink-faint)',
            }}
          >
            “AI Servers earn <strong className="not-italic font-sans" style={{ color: 'var(--ink)' }}>3.93x higher contribution per GB</strong> than traditional enterprise servers, creating a sharp rationing cliff once AI growth crosses +84.6%.”
          </p>
        </div>

        <div className="editorial-card p-6 lg:col-span-6">
          <div
            className="mb-3 flex items-baseline justify-between gap-2 pb-2.5"
            style={{ borderBottom: '1px solid var(--ink-faint)' }}
          >
            <h3
              className="text-lg font-semibold"
              style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}
            >
              FY26 Reported Financials
            </h3>
            <span className="font-mono text-[10px] tracking-[0.08em]" style={{ color: 'var(--ink-muted)' }}>
              [ EXHIBIT 1.3 · $113.5B REV ]
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="pt-2" style={{ borderTop: '2px solid var(--accent)' }}>
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.08em]" style={{ color: 'var(--accent)' }}>
                  ISG · Infrastructure
                </span>
                <span className="font-mono text-xs font-bold tabular-nums">$60.8B (+40%)</span>
              </div>
              <dl className="mt-2.5 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <dt style={{ color: 'var(--ink-muted)' }}>Operating Margin</dt>
                  <dd className="font-mono tabular-nums">11.7%</dd>
                </div>
                <div className="flex justify-between">
                  <dt style={{ color: 'var(--ink-muted)' }}>AI Servers Shipped</dt>
                  <dd className="font-mono font-bold tabular-nums" style={{ color: 'var(--forest)' }}>
                    $24.7B (+166%)
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt style={{ color: 'var(--ink-muted)' }}>Trad. Server + Net</dt>
                  <dd className="font-mono tabular-nums">$19.5B</dd>
                </div>
                <div className="flex justify-between">
                  <dt style={{ color: 'var(--ink-muted)' }}>Storage</dt>
                  <dd className="font-mono tabular-nums">$16.6B</dd>
                </div>
                <div className="flex justify-between pt-1.5" style={{ borderTop: '1px solid var(--ink-faint)' }}>
                  <dt style={{ color: 'var(--ink-muted)' }}>Orders / Backlog</dt>
                  <dd className="font-mono font-bold tabular-nums">&gt;$64B / $43B</dd>
                </div>
              </dl>
            </div>

            <div className="pt-2" style={{ borderTop: '2px solid var(--crimson)' }}>
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.08em]" style={{ color: 'var(--crimson)' }}>
                  CSG · Client Solutions
                </span>
                <span className="font-mono text-xs font-bold tabular-nums">$51.0B (+5%)</span>
              </div>
              <dl className="mt-2.5 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <dt style={{ color: 'var(--ink-muted)' }}>Operating Margin</dt>
                  <dd className="font-mono font-bold tabular-nums" style={{ color: 'var(--crimson)' }}>
                    5.56% (6-yr low)
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt style={{ color: 'var(--ink-muted)' }}>Q2 CY26 PC Units</dt>
                  <dd className="font-mono tabular-nums">9.3M units</dd>
                </div>
                <div className="flex justify-between">
                  <dt style={{ color: 'var(--ink-muted)' }}>Global PC Share</dt>
                  <dd className="font-mono tabular-nums">13.6%</dd>
                </div>
                <div className="flex justify-between">
                  <dt style={{ color: 'var(--ink-muted)' }}>Q2 YoY Unit Δ</dt>
                  <dd className="font-mono font-bold tabular-nums" style={{ color: 'var(--crimson)' }}>
                    -5.0% YoY
                  </dd>
                </div>
                <div className="flex justify-between pt-1.5" style={{ borderTop: '1px solid var(--ink-faint)' }}>
                  <dt style={{ color: 'var(--ink-muted)' }}>Implied AI Growth</dt>
                  <dd className="font-mono font-bold tabular-nums">
                    +{FY26_FINANCIALS.isg.impliedAiGrowthPct.toFixed(1)}% FY27
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

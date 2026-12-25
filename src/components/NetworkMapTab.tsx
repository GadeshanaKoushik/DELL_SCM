import React, { useMemo, useState } from 'react';
import { geoNaturalEarth1, geoPath, geoGraticule10 } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { FeatureCollection, Geometry } from 'geojson';
import worldAtlas from 'world-atlas/countries-110m.json';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { Crosshair, Factory, MapPin } from 'lucide-react';
import {
  CANDIDATE_PLANTS,
  DEMAND_REGIONS,
  NETWORK_PARAMS,
  type CandidatePlant,
  type DemandRegion,
} from '../data/dellData';
import {
  buildTariffSweep,
  getEffectiveCostIndex,
  type NetworkFlow,
  type NetworkSolution,
} from '../utils/networkSolver';
import { SliderControl } from './SliderControl';

interface NetworkMapTabProps {
  chinaTariffPct: number;
  fixedCostPerSiteK: number;
  onChangeTariff: (v: number) => void;
  onChangeFixedCost: (v: number) => void;
  solution: NetworkSolution;
  isDark: boolean;
}

type HoverInfo =
  | { type: 'plant'; plant: CandidatePlant; x: number; y: number }
  | { type: 'region'; region: DemandRegion; x: number; y: number }
  | { type: 'flow'; flow: NetworkFlow; x: number; y: number }
  | { type: 'cog'; label: string; lat: number; lon: number; note: string; x: number; y: number }
  | null;

const MAP_WIDTH = 980;
const MAP_HEIGHT = 460;

export const NetworkMapTab: React.FC<NetworkMapTabProps> = ({
  chinaTariffPct,
  fixedCostPerSiteK,
  onChangeTariff,
  onChangeFixedCost,
  solution,
  isDark,
}) => {
  const [showCoG, setShowCoG] = useState(true);
  const [showClosedPlants, setShowClosedPlants] = useState(true);
  const [hoverInfo, setHoverInfo] = useState<HoverInfo>(null);

  const worldGeo = useMemo(() => {
    const topo = worldAtlas as unknown as Topology<{ countries: GeometryCollection }>;
    return feature(topo, topo.objects.countries) as unknown as FeatureCollection<Geometry>;
  }, []);

  const projection = useMemo(() => {
    return geoNaturalEarth1().fitExtent(
      [
        [10, 12],
        [MAP_WIDTH - 10, MAP_HEIGHT - 12],
      ],
      worldGeo
    );
  }, [worldGeo]);

  const pathGenerator = useMemo(() => geoPath(projection), [projection]);
  const graticulePath = useMemo(() => pathGenerator(geoGraticule10()) || '', [pathGenerator]);

  const sweep = useMemo(
    () => buildTariffSweep(fixedCostPerSiteK),
    [fixedCostPerSiteK]
  );

  const openPlantMap = useMemo(() => {
    const m = new Map<string, (typeof solution.openPlants)[number]>();
    for (const o of solution.openPlants) m.set(o.plant.id, o);
    return m;
  }, [solution.openPlants]);

  const plantById = useMemo(() => {
    const m = new Map<string, CandidatePlant>();
    for (const p of CANDIDATE_PLANTS) m.set(p.id, p);
    return m;
  }, []);

  const regionById = useMemo(() => {
    const m = new Map<string, DemandRegion>();
    for (const r of DEMAND_REGIONS) m.set(r.id, r);
    return m;
  }, []);

  const pcPoint = projection([
    NETWORK_PARAMS.centersOfGravity.pc.lon,
    NETWORK_PARAMS.centersOfGravity.pc.lat,
  ]);
  const aiPoint = projection([
    NETWORK_PARAMS.centersOfGravity.ai.lon,
    NETWORK_PARAMS.centersOfGravity.ai.lat,
  ]);

  const axisColor = isDark ? '#9FA3AA' : '#5F6368';
  const gridColor = isDark ? '#2A2E35' : '#E2DFD8';
  const tooltipBg = isDark ? '#181B20' : '#FFFFFF';
  const tooltipBorder = isDark ? '#3A3F48' : '#17191C';
  const accentHex = isDark ? '#4DA8EE' : '#0076CE';
  const forestHex = isDark ? '#34D399' : '#1A5336';
  const amberHex = isDark ? '#FBBF24' : '#B45309';
  const crimsonHex = isDark ? '#F87171' : '#991B1B';

  const handleSvgHover = (
    info: NonNullable<HoverInfo>,
    e: React.MouseEvent<SVGElement>
  ) => {
    const svg = e.currentTarget.ownerSVGElement;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setHoverInfo({ ...info, x, y } as HoverInfo);
  };

  return (
    <div className="space-y-7">
      {/* Controls & Key Network Metrics Bar */}
      <div className="editorial-card-accented p-6">
        <div
          className="mb-4 flex flex-wrap items-baseline justify-between gap-2 pb-2.5"
          style={{ borderBottom: '1px solid var(--ink-faint)' }}
        >
          <h2
            className="text-xl font-semibold tracking-tight"
            style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}
          >
            Tariff &amp; Facility Location Controls
          </h2>
          <span className="font-mono text-[10px] tracking-[0.08em]" style={{ color: 'var(--ink-muted)' }}>
            [ EXHIBIT 3.1 · EXACT CFLP SOLVER ]
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
            <SliderControl
              id="slider-china-tariff"
              label="China Import Tariff"
              value={chinaTariffPct}
              min={0}
              max={145}
              step={1}
              defaultValue={NETWORK_PARAMS.defaultChinaTariffPct}
              formatValue={(v) => `${v.toFixed(0)}%`}
              note={`China ix ${(0.96 + 0.96 * (chinaTariffPct / 100)).toFixed(2)}`}
              onChange={onChangeTariff}
              accent={solution.chinaOpenCount > 0 ? 'amber' : 'blue'}
            />

            <SliderControl
              id="slider-fixed-cost"
              label="Fixed Cost / Open Site"
              value={fixedCostPerSiteK}
              min={1000}
              max={15000}
              step={250}
              defaultValue={NETWORK_PARAMS.defaultFixedCostK}
              formatValue={(v) => `$${(v / 1000).toFixed(2)}M/qtr`}
              formatBound={(v) => `$${(v / 1000).toFixed(0)}M`}
              note={`${solution.openPlants.length} sites open`}
              onChange={onChangeFixedCost}
              accent="emerald"
            />
          </div>

          <div className="flex flex-col gap-3 lg:col-span-6 lg:items-end">
            <div className="flex flex-wrap gap-2">
              {[
                { label: '0% Free Trade', t: 0, f: 4500 },
                { label: '15% Low', t: 15, f: 4500 },
                { label: '30% Baseline', t: 30, f: 4500 },
                { label: '60% Escalated', t: 60, f: 4500 },
                { label: '145% Decoupled', t: 145, f: 4500 },
              ].map((s) => {
                const isActive = chinaTariffPct === s.t && fixedCostPerSiteK === s.f;
                return (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => {
                      onChangeTariff(s.t);
                      onChangeFixedCost(s.f);
                    }}
                    className={`${isActive ? 'editorial-btn-active' : 'editorial-btn'} px-2.5 py-1 text-[10px] cursor-pointer whitespace-nowrap`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setShowCoG((v) => !v)}
                className={`${showCoG ? 'editorial-btn-active' : 'editorial-btn'} inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] cursor-pointer`}
              >
                <Crosshair className="h-3 w-3" />
                {showCoG ? 'Hide' : 'Show'} PC vs AI CoG
              </button>

              <button
                type="button"
                onClick={() => setShowClosedPlants((v) => !v)}
                className={`${showClosedPlants ? 'editorial-btn-active' : 'editorial-btn'} inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] cursor-pointer`}
              >
                <Factory className="h-3 w-3" />
                All 16 Candidates
              </button>
            </div>
          </div>
        </div>

        {/* Summary Strip */}
        <div
          className="mt-5 grid grid-cols-2 gap-4 pt-4 sm:grid-cols-5"
          style={{ borderTop: '1px solid var(--ink-faint)' }}
        >
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.06em]" style={{ color: 'var(--ink-muted)' }}>
              Total Quarterly Cost
            </div>
            <div className="text-2xl font-medium tabular-nums" style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}>
              ${Math.round(solution.totalCostK).toLocaleString()}k
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.06em]" style={{ color: 'var(--ink-muted)' }}>
              Variable (Build + Freight)
            </div>
            <div className="text-2xl font-medium tabular-nums" style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}>
              ${Math.round(solution.variableCostTotalK).toLocaleString()}k
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.06em]" style={{ color: 'var(--ink-muted)' }}>
              Fixed Overhead
            </div>
            <div className="text-2xl font-medium tabular-nums" style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}>
              ${Math.round(solution.fixedCostTotalK).toLocaleString()}k
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.06em]" style={{ color: 'var(--ink-muted)' }}>
              China Sites Open
            </div>
            <div
              className="text-2xl font-medium tabular-nums"
              style={{
                fontFamily: 'var(--font-serif)',
                color: solution.chinaOpenCount > 0 ? 'var(--amber)' : 'var(--forest)',
              }}
            >
              {solution.chinaOpenCount} of 4
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.06em]" style={{ color: 'var(--ink-muted)' }}>
              Avg Haul Distance
            </div>
            <div className="text-2xl font-medium tabular-nums" style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}>
              {Math.round(solution.avgDistanceKm).toLocaleString()} km
            </div>
          </div>
        </div>
      </div>

      {/* Archival Cartography World Map */}
      <div className="editorial-card overflow-hidden">
        <div
          className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5"
          style={{ borderBottom: '1px solid var(--ink-faint)' }}
        >
          <div>
            <h2
              className="text-lg font-semibold"
              style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}
            >
              Global Supply Network Map
            </h2>
            <p className="font-mono text-[10px]" style={{ color: 'var(--ink-muted)' }}>
              Natural Earth projection · 225k units/qtr · Animated great-circle lanes scaled by volume
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-mono text-[10px]" style={{ color: 'var(--ink-muted)' }}>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: forestHex }} />
              Open Plant ({solution.openPlants.length})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border-2 bg-transparent" style={{ borderColor: crimsonHex }} />
              Closed China Site
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5" style={{ backgroundColor: accentHex }} />
              Demand Region (6)
            </span>
            {showCoG && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rotate-45" style={{ backgroundColor: amberHex }} />
                PC / AI CoG
              </span>
            )}
          </div>
        </div>

        <div className="relative w-full overflow-x-auto" style={{ backgroundColor: 'var(--map-ocean)' }}>
          <svg
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
            className="h-auto w-full min-w-[720px] select-none"
            role="img"
            aria-label="Global supply chain network map showing manufacturing plants, demand regions, and optimal shipment arcs"
            onMouseLeave={() => setHoverInfo(null)}
          >
            {/* Ocean Graticule */}
            <path
              d={graticulePath}
              fill="none"
              stroke={isDark ? 'rgba(241,239,233,0.06)' : 'rgba(23,25,28,0.07)'}
              strokeWidth={0.6}
            />

            {/* Country Coastlines */}
            <g>
              {worldGeo.features.map((f, idx) => {
                const d = pathGenerator(f);
                if (!d) return null;
                return (
                  <path
                    key={f.id ?? idx}
                    d={d}
                    fill="var(--map-land)"
                    stroke="var(--map-border)"
                    strokeWidth={0.65}
                  />
                );
              })}
            </g>

            {/* Shipment Flow Arcs */}
            <g>
              {solution.flows.map((flow) => {
                const p = plantById.get(flow.plantId);
                const r = regionById.get(flow.regionId);
                if (!p || !r) return null;
                const d = pathGenerator({
                  type: 'LineString',
                  coordinates: [
                    [p.lon, p.lat],
                    [r.lon, r.lat],
                  ],
                });
                if (!d) return null;
                const strokeW = Math.max(1.4, Math.min(5.0, flow.volumeKQtr / 14));
                const isChinaFlow = p.country === 'China';
                const arcColor = isChinaFlow ? amberHex : accentHex;
                return (
                  <g
                    key={`${flow.plantId}-${flow.regionId}`}
                    className="cursor-pointer"
                    onMouseMove={(e) => handleSvgHover({ type: 'flow', flow, x: 0, y: 0 }, e)}
                  >
                    <path
                      d={d}
                      fill="none"
                      stroke={arcColor}
                      strokeOpacity={0.18}
                      strokeWidth={strokeW + 4}
                      strokeLinecap="round"
                    />
                    <path
                      d={d}
                      fill="none"
                      stroke={arcColor}
                      strokeOpacity={0.94}
                      strokeWidth={strokeW}
                      strokeLinecap="round"
                      className="flow-arc-animated"
                    />
                  </g>
                );
              })}
            </g>

            {/* PC vs AI Centre of Gravity */}
            {showCoG && pcPoint && aiPoint && (
              <g>
                <line
                  x1={pcPoint[0]}
                  y1={pcPoint[1]}
                  x2={aiPoint[0]}
                  y2={aiPoint[1]}
                  stroke={amberHex}
                  strokeWidth={1.5}
                  strokeDasharray="3 3"
                  opacity={0.9}
                />
                <g
                  transform={`translate(${pcPoint[0]}, ${pcPoint[1]})`}
                  className="cursor-pointer"
                  onMouseMove={(e) =>
                    handleSvgHover(
                      {
                        type: 'cog',
                        label: 'PC Centre of Gravity',
                        lat: NETWORK_PARAMS.centersOfGravity.pc.lat,
                        lon: NETWORK_PARAMS.centersOfGravity.pc.lon,
                        note: 'Mid-Atlantic balance reflecting global EMEA/APJ/US PC demand',
                        x: 0,
                        y: 0,
                      },
                      e
                    )
                  }
                >
                  <polygon
                    points="0,-7 7,0 0,7 -7,0"
                    fill={amberHex}
                    stroke={tooltipBg}
                    strokeWidth={1.5}
                  />
                  <text
                    y={-11}
                    textAnchor="middle"
                    fontSize={9.5}
                    fontWeight={700}
                    fill={amberHex}
                    fontFamily="Space Mono"
                  >
                    PC CoG
                  </text>
                </g>

                <g
                  transform={`translate(${aiPoint[0]}, ${aiPoint[1]})`}
                  className="cursor-pointer"
                  onMouseMove={(e) =>
                    handleSvgHover(
                      {
                        type: 'cog',
                        label: 'AI Centre of Gravity',
                        lat: NETWORK_PARAMS.centersOfGravity.ai.lat,
                        lon: NETWORK_PARAMS.centersOfGravity.ai.lon,
                        note: 'Pulled 35° West toward US hyperscaler AI cluster demand',
                        x: 0,
                        y: 0,
                      },
                      e
                    )
                  }
                >
                  <polygon
                    points="0,-7 7,0 0,7 -7,0"
                    fill={crimsonHex}
                    stroke={tooltipBg}
                    strokeWidth={1.5}
                  />
                  <text
                    y={-11}
                    textAnchor="middle"
                    fontSize={9.5}
                    fontWeight={700}
                    fill={crimsonHex}
                    fontFamily="Space Mono"
                  >
                    AI CoG
                  </text>
                </g>
              </g>
            )}

            {/* Demand Regions */}
            <g>
              {DEMAND_REGIONS.map((region) => {
                const pt = projection([region.lon, region.lat]);
                if (!pt) return null;
                const size = 7 + (region.demandKQtr / 65) * 6;
                return (
                  <g
                    key={region.id}
                    transform={`translate(${pt[0]}, ${pt[1]})`}
                    className="cursor-pointer"
                    onMouseMove={(e) =>
                      handleSvgHover({ type: 'region', region, x: 0, y: 0 }, e)
                    }
                  >
                    <rect
                      x={-size / 2}
                      y={-size / 2}
                      width={size}
                      height={size}
                      fill={accentHex}
                      stroke={tooltipBg}
                      strokeWidth={1.5}
                    />
                    <text
                      y={size / 2 + 11}
                      textAnchor="middle"
                      fontSize={9}
                      fontWeight={700}
                      fontFamily="Space Mono"
                      fill={isDark ? '#F1EFE9' : '#17191C'}
                    >
                      {region.name}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* Candidate & Open Plants */}
            <g>
              {CANDIDATE_PLANTS.map((plant) => {
                const openSummary = openPlantMap.get(plant.id);
                const isOpen = Boolean(openSummary);
                if (!isOpen && !showClosedPlants) return null;
                const pt = projection([plant.lon, plant.lat]);
                if (!pt) return null;
                const isChina = plant.country === 'China';
                const r = isOpen
                  ? 5.5 + Math.min(5, (openSummary!.assignedKQtr / 100) * 4.5)
                  : 3.6;
                return (
                  <g
                    key={plant.id}
                    transform={`translate(${pt[0]}, ${pt[1]})`}
                    className="cursor-pointer"
                    onMouseMove={(e) =>
                      handleSvgHover({ type: 'plant', plant, x: 0, y: 0 }, e)
                    }
                  >
                    {isOpen && (
                      <circle
                        r={r + 5}
                        fill={isChina ? amberHex : forestHex}
                        fillOpacity={0.22}
                      />
                    )}
                    <circle
                      r={r}
                      fill={
                        isOpen
                          ? isChina
                            ? amberHex
                            : forestHex
                          : isChina
                          ? 'transparent'
                          : axisColor
                      }
                      stroke={isOpen ? tooltipBg : isChina ? crimsonHex : tooltipBg}
                      strokeWidth={isOpen ? 1.8 : isChina ? 1.8 : 1}
                    />
                    {isOpen && (
                      <text
                        y={-r - 5}
                        textAnchor="middle"
                        fontSize={9.5}
                        fontWeight={700}
                        fontFamily="Space Mono"
                        fill={isChina ? amberHex : forestHex}
                      >
                        {plant.name.replace('Foxconn ', '').replace('Compal ', '').replace('Dell ', '')}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          </svg>

          {/* Interactive Hover Tooltip */}
          {hoverInfo && (
            <div
              className="pointer-events-none absolute z-30 w-60 p-3 text-xs shadow-lg"
              style={{
                left: Math.min(Math.max(hoverInfo.x + 14, 12), 700),
                top: Math.max(hoverInfo.y - 12, 12),
                backgroundColor: tooltipBg,
                border: `1px solid ${tooltipBorder}`,
              }}
            >
              {hoverInfo.type === 'plant' && (() => {
                const open = openPlantMap.get(hoverInfo.plant.id);
                const ix = getEffectiveCostIndex(hoverInfo.plant, chinaTariffPct);
                return (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold" style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}>
                        {hoverInfo.plant.name}
                      </span>
                      <span
                        className="font-mono text-[10px] font-bold"
                        style={{ color: open ? 'var(--forest)' : 'var(--ink-muted)' }}
                      >
                        {open ? 'OPEN' : 'CLOSED'}
                      </span>
                    </div>
                    <div className="font-mono text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                      {hoverInfo.plant.country} · {hoverInfo.plant.lat.toFixed(2)}°, {hoverInfo.plant.lon.toFixed(2)}°
                    </div>
                    <div
                      className="mt-1 grid grid-cols-2 gap-1 pt-1.5 font-mono text-[10px] tabular-nums"
                      style={{ borderTop: '1px solid var(--ink-faint)' }}
                    >
                      <span style={{ color: 'var(--ink-muted)' }}>Capacity</span>
                      <span className="text-right">{hoverInfo.plant.capacityKQtr}k/qtr</span>
                      <span style={{ color: 'var(--ink-muted)' }}>Cost Index</span>
                      <span className="text-right">{ix.toFixed(2)}x</span>
                      {open && (
                        <>
                          <span style={{ color: 'var(--ink-muted)' }}>Assigned</span>
                          <span className="text-right font-bold" style={{ color: 'var(--forest)' }}>
                            {open.assignedKQtr.toFixed(1)}k ({open.utilizationPct.toFixed(0)}%)
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                );
              })()}

              {hoverInfo.type === 'region' && (
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 font-semibold" style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}>
                    <MapPin className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                    {hoverInfo.region.name}
                  </div>
                  <div className="font-mono text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                    Demand: <strong style={{ color: 'var(--ink)' }}>{hoverInfo.region.demandKQtr}k units/qtr</strong>
                  </div>
                  <div className="pt-1 font-mono text-[10px]" style={{ borderTop: '1px solid var(--ink-faint)' }}>
                    {solution.flows
                      .filter((f) => f.regionId === hoverInfo.region.id)
                      .map((f) => (
                        <div key={f.plantId} className="flex justify-between tabular-nums">
                          <span>{f.plantName}</span>
                          <span>{f.volumeKQtr.toFixed(1)}k</span>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {hoverInfo.type === 'flow' && (
                <div className="space-y-1">
                  <div className="font-semibold" style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}>
                    {hoverInfo.flow.plantName} → {hoverInfo.flow.regionName}
                  </div>
                  <div className="grid grid-cols-2 gap-1 font-mono text-[10px] tabular-nums">
                    <span style={{ color: 'var(--ink-muted)' }}>Volume</span>
                    <span className="text-right font-bold" style={{ color: 'var(--accent)' }}>
                      {hoverInfo.flow.volumeKQtr.toFixed(1)}k u/qtr
                    </span>
                    <span style={{ color: 'var(--ink-muted)' }}>Distance</span>
                    <span className="text-right">{Math.round(hoverInfo.flow.distanceKm).toLocaleString()} km</span>
                    <span style={{ color: 'var(--ink-muted)' }}>Unit Cost</span>
                    <span className="text-right">${Math.round(hoverInfo.flow.unitCostK).toLocaleString()}/u</span>
                    <span style={{ color: 'var(--ink-muted)' }}>Flow Cost</span>
                    <span className="text-right font-bold">${Math.round(hoverInfo.flow.flowCostK).toLocaleString()}k</span>
                  </div>
                </div>
              )}

              {hoverInfo.type === 'cog' && (
                <div className="space-y-1">
                  <div className="font-semibold" style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}>
                    {hoverInfo.label}
                  </div>
                  <div className="font-mono text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                    {hoverInfo.lat.toFixed(2)}°N, {Math.abs(hoverInfo.lon).toFixed(2)}°W
                  </div>
                  <p className="text-[11px] leading-snug" style={{ color: 'var(--ink-muted)' }}>
                    {hoverInfo.note}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row: Tariff Sweep Chart + Active Lanes */}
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
              Total Cost vs China Tariff
            </h3>
            <span className="font-mono text-[10px] tracking-[0.08em]" style={{ color: 'var(--ink-muted)' }}>
              [ EXHIBIT 3.2 · 0–145% ]
            </span>
          </div>
          <p className="mb-3 text-xs" style={{ color: 'var(--ink-muted)' }}>
            {sweep.chinaExitTariffPct !== null
              ? `China exits above ~${sweep.chinaExitTariffPct}% tariff at $${(fixedCostPerSiteK / 1000).toFixed(2)}M fixed cost/site (baseline ref: ~20.3%)`
              : 'No Chinese sites open across 0–145% tariff band'}
          </p>
          <div className="h-[225px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sweep.points} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="2 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="tariffPct"
                  tick={{ fontSize: 10.5, fill: axisColor, fontFamily: 'Space Mono' }}
                  tickFormatter={(v) => `${v}%`}
                  stroke={gridColor}
                />
                <YAxis
                  domain={['auto', 'auto']}
                  tick={{ fontSize: 10.5, fill: axisColor, fontFamily: 'Space Mono' }}
                  tickFormatter={(v) => `$${v}M`}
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
                  labelFormatter={(v) => `China Tariff: ${v}%`}
                  formatter={(v, name) => {
                    if (name === 'Total Cost ($M/qtr)') return [`$${Number(v).toFixed(2)}M`, name];
                    return [v, name];
                  }}
                />
                <ReferenceLine
                  x={20.3}
                  stroke={amberHex}
                  strokeDasharray="4 3"
                  label={{ value: '~20.3%', position: 'insideTopRight', fill: amberHex, fontSize: 10, fontFamily: 'Space Mono' }}
                />
                <ReferenceLine x={chinaTariffPct} stroke={accentHex} strokeWidth={1.8} />
                <Area
                  type="monotone"
                  dataKey="totalCostM"
                  name="Total Cost ($M/qtr)"
                  stroke={accentHex}
                  fill={accentHex}
                  fillOpacity={0.14}
                  strokeWidth={2}
                />
              </AreaChart>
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
              Optimal Shipment Lanes
            </h3>
            <span className="font-mono text-[10px] tracking-[0.08em]" style={{ color: 'var(--ink-muted)' }}>
              [ EXHIBIT 3.3 · {solution.flows.length} LANES ]
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="font-mono text-[10px] uppercase tracking-[0.06em]" style={{ borderBottom: '1px solid var(--ink)', color: 'var(--ink-muted)' }}>
                  <th className="py-2 pr-3 font-normal">Open Plant</th>
                  <th className="py-2 px-2 font-normal">Region</th>
                  <th className="py-2 px-2 text-right font-normal">Vol (k/qtr)</th>
                  <th className="py-2 px-2 text-right font-normal">Dist (km)</th>
                  <th className="py-2 px-2 text-right font-normal">Unit Cost</th>
                  <th className="py-2 pl-2 text-right font-normal">Flow Cost</th>
                </tr>
              </thead>
              <tbody className="font-mono tabular-nums">
                {solution.flows.map((f, idx) => (
                  <tr key={`${f.plantId}-${f.regionId}`} style={{ borderBottom: idx < solution.flows.length - 1 ? '1px solid var(--ink-faint)' : 'none' }}>
                    <td className="py-2 pr-3 font-sans font-medium" style={{ color: 'var(--ink)' }}>
                      {f.plantName}{' '}
                      <span className="font-mono text-[10px] font-normal" style={{ color: 'var(--ink-muted)' }}>
                        ({f.country})
                      </span>
                    </td>
                    <td className="py-2 px-2 font-sans" style={{ color: 'var(--ink-muted)' }}>{f.regionName}</td>
                    <td className="py-2 px-2 text-right font-bold" style={{ color: 'var(--forest)' }}>
                      {f.volumeKQtr.toFixed(1)}k
                    </td>
                    <td className="py-2 px-2 text-right">{Math.round(f.distanceKm).toLocaleString()}</td>
                    <td className="py-2 px-2 text-right">${Math.round(f.unitCostK).toLocaleString()}</td>
                    <td className="py-2 pl-2 text-right">${Math.round(f.flowCostK).toLocaleString()}k</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

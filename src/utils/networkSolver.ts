import {
  CANDIDATE_PLANTS,
  DEMAND_REGIONS,
  NETWORK_PARAMS,
  type CandidatePlant,
  type DemandRegion,
} from '../data/dellData';

export interface NetworkFlow {
  plantId: string;
  plantName: string;
  country: string;
  regionId: string;
  regionName: string;
  volumeKQtr: number;
  distanceKm: number;
  unitCostK: number; // cost in $k per k units
  flowCostK: number; // $k/qtr
}

export interface OpenPlantSummary {
  plant: CandidatePlant;
  assignedKQtr: number;
  utilizationPct: number;
  effectiveCostIndex: number;
  variableCostK: number;
}

export interface NetworkSolution {
  openPlants: OpenPlantSummary[];
  openPlantIds: Set<string>;
  chinaOpenCount: number;
  flows: NetworkFlow[];
  fixedCostTotalK: number;
  variableCostTotalK: number;
  totalCostK: number;
  avgDistanceKm: number;
  chinaTariffPct: number;
  fixedCostPerSiteK: number;
}

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

export function getEffectiveCostIndex(plant: CandidatePlant, chinaTariffPct: number): number {
  if (plant.country === 'China') {
    return 0.96 + 0.96 * (chinaTariffPct / 100);
  }
  return plant.costIndexBase;
}

// Precompute pairwise distances once
const DIST_MATRIX: number[][] = CANDIDATE_PLANTS.map((p) =>
  DEMAND_REGIONS.map((r) => haversineKm(p.lat, p.lon, r.lat, r.lon))
);

// Scale capacities and demands by 2 so all flows are exact integers (total demand 225 -> 450 half-k units)
const REGION_DEMAND_INT = DEMAND_REGIONS.map((r) => Math.round(r.demandKQtr * 2));
const PLANT_CAP_INT = CANDIDATE_PLANTS.map((p) => Math.round(p.capacityKQtr * 2));
const TOTAL_DEMAND_INT = REGION_DEMAND_INT.reduce((s, v) => s + v, 0);

interface Edge {
  to: number;
  rev: number;
  cap: number;
  cost: number;
}

/**
 * Exact Min-Cost Flow (Successive Shortest Augmenting Path with Bellman-Ford)
 * on the small bipartite graph of selected open plants -> 6 demand regions.
 */
function solveMinCostFlow(
  plantIndices: number[],
  unitCosts: number[][]
): { cost: number; allocations: Array<{ pIdx: number; rIdx: number; volK: number }> } | null {
  const m = plantIndices.length;
  const n = DEMAND_REGIONS.length;
  let totalCap = 0;
  for (let i = 0; i < m; i++) totalCap += PLANT_CAP_INT[plantIndices[i]];
  if (totalCap < TOTAL_DEMAND_INT) return null;

  const S = 0;
  const plantOffset = 1;
  const regionOffset = 1 + m;
  const T = 1 + m + n;
  const N = T + 1;

  const adj: Edge[][] = Array.from({ length: N }, () => []);
  const addEdge = (u: number, v: number, cap: number, cost: number) => {
    adj[u].push({ to: v, rev: adj[v].length, cap, cost });
    adj[v].push({ to: u, rev: adj[u].length - 1, cap: 0, cost: -cost });
  };

  for (let i = 0; i < m; i++) {
    addEdge(S, plantOffset + i, PLANT_CAP_INT[plantIndices[i]], 0);
    const pIdx = plantIndices[i];
    for (let j = 0; j < n; j++) {
      // unit cost per half-k unit
      addEdge(plantOffset + i, regionOffset + j, REGION_DEMAND_INT[j], unitCosts[pIdx][j] / 2);
    }
  }
  for (let j = 0; j < n; j++) {
    addEdge(regionOffset + j, T, REGION_DEMAND_INT[j], 0);
  }

  let flow = 0;
  let totalCost = 0;
  const dist = new Float64Array(N);
  const prevNode = new Int32Array(N);
  const prevEdge = new Int32Array(N);
  const inQueue = new Uint8Array(N);
  const queue: number[] = [];

  while (flow < TOTAL_DEMAND_INT) {
    dist.fill(Infinity);
    inQueue.fill(0);
    dist[S] = 0;
    queue.length = 0;
    queue.push(S);
    inQueue[S] = 1;

    let head = 0;
    while (head < queue.length) {
      const u = queue[head++];
      inQueue[u] = 0;
      const edges = adj[u];
      for (let ei = 0; ei < edges.length; ei++) {
        const e = edges[ei];
        if (e.cap > 0 && dist[u] + e.cost + 1e-9 < dist[e.to]) {
          dist[e.to] = dist[u] + e.cost;
          prevNode[e.to] = u;
          prevEdge[e.to] = ei;
          if (!inQueue[e.to]) {
            queue.push(e.to);
            inQueue[e.to] = 1;
          }
        }
      }
    }

    if (!Number.isFinite(dist[T])) return null;

    let push = TOTAL_DEMAND_INT - flow;
    for (let v = T; v !== S; v = prevNode[v]) {
      const e = adj[prevNode[v]][prevEdge[v]];
      if (e.cap < push) push = e.cap;
    }

    for (let v = T; v !== S; v = prevNode[v]) {
      const u = prevNode[v];
      const e = adj[u][prevEdge[v]];
      e.cap -= push;
      adj[v][e.rev].cap += push;
    }

    flow += push;
    totalCost += push * dist[T];
  }

  const allocations: Array<{ pIdx: number; rIdx: number; volK: number }> = [];
  for (let i = 0; i < m; i++) {
    const pNode = plantOffset + i;
    for (const e of adj[pNode]) {
      if (e.to >= regionOffset && e.to < T) {
        const usedInt = REGION_DEMAND_INT[e.to - regionOffset] - e.cap;
        if (usedInt > 0) {
          allocations.push({
            pIdx: plantIndices[i],
            rIdx: e.to - regionOffset,
            volK: usedInt / 2,
          });
        }
      }
    }
  }

  return { cost: totalCost, allocations };
}

export function solveOptimalNetwork(
  chinaTariffPct: number,
  fixedCostPerSiteK: number
): NetworkSolution {
  const numPlants = CANDIDATE_PLANTS.length;
  const unitCosts: number[][] = CANDIDATE_PLANTS.map((p, pi) => {
    const ix = getEffectiveCostIndex(p, chinaTariffPct);
    return DEMAND_REGIONS.map(
      (_, ri) => NETWORK_PARAMS.baseLandedCostPerK * ix + NETWORK_PARAMS.transportRatePerKKm * DIST_MATRIX[pi][ri]
    );
  });

  // Strong lower bound: sum of minimum possible variable cost per region
  const regionMinCost = DEMAND_REGIONS.map((r, ri) => {
    let minC = Infinity;
    for (let pi = 0; pi < numPlants; pi++) {
      if (unitCosts[pi][ri] < minC) minC = unitCosts[pi][ri];
    }
    return minC * r.demandKQtr;
  });
  const globalVarLB = regionMinCost.reduce((s, v) => s + v, 0);

  let bestTotal = Infinity;
  let bestSubset: number[] = [];
  let bestAllocations: Array<{ pIdx: number; rIdx: number; volK: number }> = [];
  let bestVarCost = Infinity;

  const evalSubset = (subset: number[]) => {
    const fixed = subset.length * fixedCostPerSiteK;
    if (fixed + globalVarLB >= bestTotal - 1e-6) return;
    const res = solveMinCostFlow(subset, unitCosts);
    if (!res) return;
    const tot = fixed + res.cost;
    if (tot < bestTotal - 1e-6) {
      bestTotal = tot;
      bestVarCost = res.cost;
      bestSubset = subset.slice();
      bestAllocations = res.allocations;
    }
  };

  // Exhaustive search for k = 1, 2, 3 sites (exact)
  for (let i = 0; i < numPlants; i++) {
    evalSubset([i]);
  }
  for (let i = 0; i < numPlants; i++) {
    for (let j = i + 1; j < numPlants; j++) {
      evalSubset([i, j]);
    }
  }
  for (let i = 0; i < numPlants; i++) {
    for (let j = i + 1; j < numPlants; j++) {
      for (let k = j + 1; k < numPlants; k++) {
        evalSubset([i, j, k]);
      }
    }
  }

  // Exact search for k = 4 sites with fast lower-bound pruning
  if (4 * fixedCostPerSiteK + globalVarLB < bestTotal) {
    // Only test top 10 plants by average unit cost to stay instant even at $1M fixed cost
    const ranked = CANDIDATE_PLANTS.map((_, idx) => {
      const avg = unitCosts[idx].reduce((s, c) => s + c, 0) / unitCosts[idx].length;
      return { idx, avg };
    })
      .sort((a, b) => a.avg - b.avg)
      .slice(0, 11)
      .map((x) => x.idx);

    const len = ranked.length;
    for (let a = 0; a < len; a++) {
      for (let b = a + 1; b < len; b++) {
        for (let c = b + 1; c < len; c++) {
          for (let d = c + 1; d < len; d++) {
            evalSubset([ranked[a], ranked[b], ranked[c], ranked[d]]);
          }
        }
      }
    }
  }

  // Local 5th-site check if fixed cost is very low (< $2.5M)
  if (fixedCostPerSiteK <= 2500 && bestSubset.length === 4) {
    let improved = true;
    while (improved && bestSubset.length < 6) {
      improved = false;
      const openSet = new Set(bestSubset);
      for (let p = 0; p < numPlants; p++) {
        if (openSet.has(p)) continue;
        const cand = [...bestSubset, p];
        const fixed = cand.length * fixedCostPerSiteK;
        const res = solveMinCostFlow(cand, unitCosts);
        if (res && fixed + res.cost < bestTotal - 1e-6) {
          bestTotal = fixed + res.cost;
          bestVarCost = res.cost;
          bestSubset = cand;
          bestAllocations = res.allocations;
          improved = true;
          break;
        }
      }
    }
  }

  const plantAssigned = new Map<number, number>();
  const plantVarCost = new Map<number, number>();
  let totalDistVol = 0;
  let totalVol = 0;

  const flows: NetworkFlow[] = bestAllocations.map(({ pIdx, rIdx, volK }) => {
    const p = CANDIDATE_PLANTS[pIdx];
    const r = DEMAND_REGIONS[rIdx];
    const d = DIST_MATRIX[pIdx][rIdx];
    const uc = unitCosts[pIdx][rIdx];
    const fc = uc * volK;
    plantAssigned.set(pIdx, (plantAssigned.get(pIdx) ?? 0) + volK);
    plantVarCost.set(pIdx, (plantVarCost.get(pIdx) ?? 0) + fc);
    totalDistVol += d * volK;
    totalVol += volK;
    return {
      plantId: p.id,
      plantName: p.name,
      country: p.country,
      regionId: r.id,
      regionName: r.name,
      volumeKQtr: volK,
      distanceKm: d,
      unitCostK: uc,
      flowCostK: fc,
    };
  });

  const openPlants: OpenPlantSummary[] = bestSubset
    .filter((pIdx) => (plantAssigned.get(pIdx) ?? 0) > 0)
    .map((pIdx) => {
      const plant = CANDIDATE_PLANTS[pIdx];
      const assigned = plantAssigned.get(pIdx) ?? 0;
      return {
        plant,
        assignedKQtr: assigned,
        utilizationPct: (assigned / plant.capacityKQtr) * 100,
        effectiveCostIndex: getEffectiveCostIndex(plant, chinaTariffPct),
        variableCostK: plantVarCost.get(pIdx) ?? 0,
      };
    })
    .sort((a, b) => b.assignedKQtr - a.assignedKQtr);

  const openPlantIds = new Set(openPlants.map((o) => o.plant.id));
  const chinaOpenCount = openPlants.filter((o) => o.plant.country === 'China').length;
  const fixedCostTotalK = openPlants.length * fixedCostPerSiteK;

  return {
    openPlants,
    openPlantIds,
    chinaOpenCount,
    flows: flows.sort((a, b) => b.volumeKQtr - a.volumeKQtr),
    fixedCostTotalK,
    variableCostTotalK: bestVarCost,
    totalCostK: fixedCostTotalK + bestVarCost,
    avgDistanceKm: totalVol > 0 ? totalDistVol / totalVol : 0,
    chinaTariffPct,
    fixedCostPerSiteK,
  };
}

export interface TariffSweepPoint {
  tariffPct: number;
  totalCostM: number;
  chinaOpenCount: number;
  openSites: number;
}

export function buildTariffSweep(fixedCostPerSiteK: number): {
  points: TariffSweepPoint[];
  chinaExitTariffPct: number | null;
} {
  const points: TariffSweepPoint[] = [];
  let chinaExitTariffPct: number | null = null;
  for (let t = 0; t <= 145; t += 5) {
    const sol = solveOptimalNetwork(t, fixedCostPerSiteK);
    points.push({
      tariffPct: t,
      totalCostM: Number((sol.totalCostK / 1000).toFixed(2)),
      chinaOpenCount: sol.chinaOpenCount,
      openSites: sol.openPlants.length,
    });
  }

  // Binary search exact China exit threshold between 0% and 60%
  const lowSol = solveOptimalNetwork(0, fixedCostPerSiteK);
  if (lowSol.chinaOpenCount > 0) {
    let lo = 0;
    let hi = 60;
    for (let iter = 0; iter < 14; iter++) {
      const mid = (lo + hi) / 2;
      const mSol = solveOptimalNetwork(mid, fixedCostPerSiteK);
      if (mSol.chinaOpenCount > 0) lo = mid;
      else hi = mid;
    }
    chinaExitTariffPct = Number(((lo + hi) / 2).toFixed(1));
  }

  return { points, chinaExitTariffPct };
}

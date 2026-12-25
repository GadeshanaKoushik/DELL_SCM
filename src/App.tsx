import React, { useEffect, useMemo, useState } from 'react';
import { DDR5_BASE, NETWORK_PARAMS, RDIMM_BASE } from './data/dellData';
import { solveRdimmAllocation, solveClientDdr5 } from './utils/supplyChainMath';
import { solveOptimalNetwork } from './utils/networkSolver';
import { TopBar, type TabId } from './components/TopBar';
import { KpiRibbon } from './components/KpiRibbon';
import { ServerRdimmTab } from './components/ServerRdimmTab';
import { ClientDdr5Tab } from './components/ClientDdr5Tab';
import { NetworkMapTab } from './components/NetworkMapTab';
import { ProcurementTab } from './components/ProcurementTab';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>('rdimm');
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
  });

  // Tab 1: Server RDIMM Allocation sliders
  const [aiGrowthPct, setAiGrowthPct] = useState<number>(RDIMM_BASE.defaultAiGrowthPct);
  const [bitGrowthPct, setBitGrowthPct] = useState<number>(RDIMM_BASE.defaultBitGrowthPct);
  const [enterpriseFloorPct, setEnterpriseFloorPct] = useState<number>(
    RDIMM_BASE.defaultEnterpriseFloorPct
  );

  // Tab 2: Client PC DDR5 Margin Squeeze sliders
  const [ddr5PriceUSD, setDdr5PriceUSD] = useState<number>(DDR5_BASE.currentPrice);
  const [absorptionPct, setAbsorptionPct] = useState<number>(DDR5_BASE.defaultAbsorptionPct);

  // Tab 3: Global Network Map sliders
  const [chinaTariffPct, setChinaTariffPct] = useState<number>(
    NETWORK_PARAMS.defaultChinaTariffPct
  );
  const [fixedCostPerSiteK, setFixedCostPerSiteK] = useState<number>(
    NETWORK_PARAMS.defaultFixedCostK
  );

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('dell.sc.theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  const rdimm = useMemo(
    () => solveRdimmAllocation(aiGrowthPct, bitGrowthPct, enterpriseFloorPct),
    [aiGrowthPct, bitGrowthPct, enterpriseFloorPct]
  );

  const ddr5 = useMemo(
    () => solveClientDdr5(ddr5PriceUSD, absorptionPct),
    [ddr5PriceUSD, absorptionPct]
  );

  const network = useMemo(
    () => solveOptimalNetwork(chinaTariffPct, fixedCostPerSiteK),
    [chinaTariffPct, fixedCostPerSiteK]
  );

  const isDirty =
    aiGrowthPct !== RDIMM_BASE.defaultAiGrowthPct ||
    bitGrowthPct !== RDIMM_BASE.defaultBitGrowthPct ||
    enterpriseFloorPct !== RDIMM_BASE.defaultEnterpriseFloorPct ||
    Math.abs(ddr5PriceUSD - DDR5_BASE.currentPrice) > 0.01 ||
    absorptionPct !== DDR5_BASE.defaultAbsorptionPct ||
    chinaTariffPct !== NETWORK_PARAMS.defaultChinaTariffPct ||
    fixedCostPerSiteK !== NETWORK_PARAMS.defaultFixedCostK;

  const handleResetAll = () => {
    setAiGrowthPct(RDIMM_BASE.defaultAiGrowthPct);
    setBitGrowthPct(RDIMM_BASE.defaultBitGrowthPct);
    setEnterpriseFloorPct(RDIMM_BASE.defaultEnterpriseFloorPct);
    setDdr5PriceUSD(DDR5_BASE.currentPrice);
    setAbsorptionPct(DDR5_BASE.defaultAbsorptionPct);
    setChinaTariffPct(NETWORK_PARAMS.defaultChinaTariffPct);
    setFixedCostPerSiteK(NETWORK_PARAMS.defaultFixedCostK);
  };

  return (
    <div
      className="flex min-h-screen flex-col justify-between"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
    >
      <div>
        <TopBar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
          isDirty={isDirty}
          onResetAll={handleResetAll}
        />

        {/* Editorial Headline Bar */}
        <div
          style={{
            backgroundColor: 'var(--bg)',
            borderBottom: '1px solid var(--ink-faint)',
          }}
        >
          <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-3 px-5 pt-6 pb-4 sm:px-8 lg:flex-row lg:items-end lg:px-10">
            <h1
              className="max-w-3xl text-balance text-2xl font-normal leading-[1.06] tracking-[-0.03em] sm:text-[2.1rem]"
              style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}
            >
              Dell Technologies: Two Supply Chains, Two Memory Markets
            </h1>
            <div
              className="font-mono text-[11px] leading-[1.55] lg:text-right"
              style={{ color: 'var(--ink-muted)' }}
            >
              <div>FY26 &amp; 2026 DRAM Shortage Research</div>
              <div>Sachin Kansal, Harshit Arora, Koushik Gadeshana · IMT Ghaziabad</div>
              <div>Faculty Advisor: Prof. Dr. Mrinalini Shah</div>
            </div>
          </div>
        </div>

        {/* Live Reactive KPI Ribbon */}
        <KpiRibbon
          rdimm={rdimm}
          entryContribUSD={ddr5.tiers[2].currentContribUSD}
          entryBreakevenUSD={ddr5.tiers[2].breakevenPriceUSD}
          ddr5PriceUSD={ddr5PriceUSD}
          network={network}
          aiGrowthPct={aiGrowthPct}
        />

        {/* Active Tab Content */}
        <main className="mx-auto max-w-[1440px] px-5 py-7 sm:px-8 lg:px-10">
          {activeTab === 'rdimm' && (
            <ServerRdimmTab
              aiGrowthPct={aiGrowthPct}
              bitGrowthPct={bitGrowthPct}
              enterpriseFloorPct={enterpriseFloorPct}
              onChangeAiGrowth={setAiGrowthPct}
              onChangeBitGrowth={setBitGrowthPct}
              onChangeEnterpriseFloor={setEnterpriseFloorPct}
              allocation={rdimm}
              isDark={isDark}
            />
          )}

          {activeTab === 'ddr5' && (
            <ClientDdr5Tab
              ddr5PriceUSD={ddr5PriceUSD}
              absorptionPct={absorptionPct}
              onChangePrice={setDdr5PriceUSD}
              onChangeAbsorption={setAbsorptionPct}
              isDark={isDark}
            />
          )}

          {activeTab === 'network' && (
            <NetworkMapTab
              chinaTariffPct={chinaTariffPct}
              fixedCostPerSiteK={fixedCostPerSiteK}
              onChangeTariff={setChinaTariffPct}
              onChangeFixedCost={setFixedCostPerSiteK}
              solution={network}
              isDark={isDark}
            />
          )}

          {activeTab === 'procurement' && <ProcurementTab isDark={isDark} />}
        </main>
      </div>

      {/* Editorial Footer */}
      <footer
        style={{
          borderTop: '2px solid var(--ink)',
          backgroundColor: 'var(--card-bg)',
        }}
      >
        <div
          className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 py-3.5 font-mono text-[11px] sm:px-8 lg:px-10"
          style={{ color: 'var(--ink-muted)' }}
        >
          <span>Dell Technologies Supply Chain Analytics · FY26 Reported &amp; Calibrated DRAM Models</span>
          <span>IMT Ghaziabad · Faculty Advisor: Prof. Dr. Mrinalini Shah</span>
        </div>
      </footer>
    </div>
  );
};

export default App;

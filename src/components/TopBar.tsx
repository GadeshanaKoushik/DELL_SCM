import React from 'react';
import { Moon, RotateCcw, Sun } from 'lucide-react';

export type TabId = 'rdimm' | 'ddr5' | 'network' | 'procurement';

interface TopBarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  isDirty: boolean;
  onResetAll: () => void;
}

const TABS: Array<{ id: TabId; label: string }> = [
  { id: 'rdimm', label: 'Server RDIMM' },
  { id: 'ddr5', label: 'Client DDR5' },
  { id: 'network', label: 'Network Map' },
  { id: 'procurement', label: 'Procurement' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  isDark,
  onToggleTheme,
  isDirty,
  onResetAll,
}) => {
  return (
    <header
      className="sticky top-0 z-40"
      style={{
        backgroundColor: 'var(--bg)',
        borderBottom: '2px solid var(--ink)',
      }}
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-3.5 sm:px-8 lg:px-10">
        {/* Zone 1: Editorial Serif Masthead Wordmark */}
        <div className="flex items-baseline gap-3 shrink-0">
          <span
            className="text-xl font-semibold tracking-tight whitespace-nowrap"
            style={{ fontFamily: 'var(--font-serif)', color: 'var(--ink)' }}
          >
            <span className="italic" style={{ color: 'var(--accent)' }}>
              Dell
            </span>{' '}
            Supply Chain Analysis
          </span>
          <span
            className="hidden sm:inline font-mono text-[10px] tracking-[0.12em] uppercase pl-3 whitespace-nowrap"
            style={{
              color: 'var(--ink-muted)',
              borderLeft: '1px solid var(--ink-faint)',
            }}
          >
            FY26 Technical Memoranda
          </span>
        </div>

        {/* Zone 2 & 3: Boxed Mono Navigation + Actions */}
        <div className="flex items-center gap-3 shrink-0">
          <nav
            aria-label="Dashboard sections"
            className="hidden md:flex overflow-hidden rounded-[4px]"
            style={{ border: '1px solid var(--ink)' }}
          >
            {TABS.map((tab, idx) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  className="px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.05em] whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0076CE]"
                  style={{
                    backgroundColor: active ? 'var(--ink)' : 'var(--card-bg)',
                    color: active ? 'var(--bg)' : 'var(--ink-muted)',
                    fontWeight: active ? 700 : 400,
                    borderRight: idx < TABS.length - 1 ? '1px solid var(--ink)' : 'none',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {isDirty && (
            <button
              type="button"
              onClick={onResetAll}
              className="inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.05em] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              style={{
                border: '1px solid var(--ink-faint)',
                backgroundColor: 'var(--card-bg)',
                color: 'var(--ink-muted)',
              }}
              title="Reset all simulator sliders to FY26 baselines"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.05em] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            style={{
              border: '1px solid var(--ink)',
              backgroundColor: 'var(--card-bg)',
              color: 'var(--ink)',
            }}
          >
            {isDark ? (
              <Sun className="h-3 w-3" style={{ color: 'var(--amber)' }} />
            ) : (
              <Moon className="h-3 w-3" style={{ color: 'var(--accent)' }} />
            )}
            <span className="hidden sm:inline">{isDark ? 'Paper' : 'Night'}</span>
          </button>
        </div>
      </div>

      {/* Mobile horizontal tab bar */}
      <div
        className="flex md:hidden items-center gap-0 overflow-x-auto px-5 py-2"
        style={{ borderTop: '1px solid var(--ink-faint)' }}
      >
        <div
          className="flex overflow-hidden rounded-[4px]"
          style={{ border: '1px solid var(--ink)' }}
        >
          {TABS.map((tab, idx) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className="px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.05em] whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--ink)' : 'var(--card-bg)',
                  color: active ? 'var(--bg)' : 'var(--ink-muted)',
                  fontWeight: active ? 700 : 400,
                  borderRight: idx < TABS.length - 1 ? '1px solid var(--ink)' : 'none',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};

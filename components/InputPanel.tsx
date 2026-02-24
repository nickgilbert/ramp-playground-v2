'use client';

import { useParamsStore } from '../store/useParamsStore';
import type { SimParams } from '../lib/sim/types';

const C = {
  bg: '#111827',
  border: '#1e293b',
  text: '#f1f5f9',
  muted: '#64748b',
  accent: '#818cf8',
  label: '#94a3b8',
};

interface SliderConfig {
  key: keyof SimParams;
  label: string;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  description?: string;
}

const SLIDERS: SliderConfig[] = [
  {
    key: 'monthlyVolume',
    label: 'Monthly Volume',
    min: 100000,
    max: 10000000,
    step: 100000,
    format: (v) => v >= 1000000 ? `$${(v / 1000000).toFixed(1)}M` : `$${(v / 1000).toFixed(0)}K`,
    description: 'Total on + off-ramp volume per month',
  },
  {
    key: 'balanceSplit',
    label: 'On-ramp Fraction',
    min: 0.0,
    max: 1.0,
    step: 0.01,
    format: (v) => `${(v * 100).toFixed(0)}%`,
    description: 'Share of transactions that are on-ramps',
  },
  {
    key: 'minTxSize',
    label: 'Min Tx Size',
    min: 10,
    max: 250,
    step: 5,
    format: (v) => `$${v}`,
  },
  {
    key: 'avgTxSize',
    label: 'Avg Tx Size',
    min: 25,
    max: 250,
    step: 5,
    format: (v) => `$${v}`,
  },
  {
    key: 'maxTxSize',
    label: 'Max Tx Size',
    min: 250,
    max: 5000,
    step: 50,
    format: (v) => `$${(v / 1000).toFixed(v >= 1000 ? 1 : 0)}K`,
  },
  {
    key: 'inventoryValue',
    label: 'Inventory (per side)',
    min: 10000,
    max: 1000000,
    step: 5000,
    format: (v) => v >= 1000000 ? `$${(v / 1000000).toFixed(1)}M` : `$${(v / 1000).toFixed(0)}K`,
    description: 'Starting inventory on each side',
  },
  {
    key: 'userSpread',
    label: 'Your Spread',
    min: 0.0025,
    max: 0.03,
    step: 0.0025,
    format: (v) => `${(v * 100).toFixed(2)}%`,
    description: 'Fee charged to the customer',
  },
  {
    key: 'rebalanceSpread',
    label: 'Rebalance Spread',
    min: 0.001,
    max: 0.01,
    step: 0.001,
    format: (v) => `${(v * 100).toFixed(1)}%`,
    description: 'Scenario A: FX conversion cost',
  },
  {
    key: 'cetesUsdcSpread',
    label: 'CETES-USDC Spread',
    min: 0.0001,
    max: 0.001,
    step: 0.0001,
    format: (v) => `${(v * 100).toFixed(3)}%`,
    description: 'Scenario B: DEX swap cost per tx',
  },
  {
    key: 'cetesYieldAnnual',
    label: 'CETES Yield (annual)',
    min: 0.03,
    max: 0.11,
    step: 0.005,
    format: (v) => `${(v * 100).toFixed(1)}%`,
    description: 'Annual yield on CETES inventory',
  },
  {
    key: 'rebalanceDelayHours',
    label: 'Rebalance Delay',
    min: 1,
    max: 72,
    step: 1,
    format: (v) => `${v}h`,
    description: 'Scenario A: hours for intl wire + settlement',
  },
  {
    key: 'fxVolatilityDaily',
    label: 'FX Volatility (daily)',
    min: 0.001,
    max: 0.01,
    step: 0.001,
    format: (v) => `${(v * 100).toFixed(1)}%`,
    description: 'MXN/USD daily volatility during rebalancing',
  },
];

export function InputPanel() {
  const { params, setParam } = useParamsStore();

  return (
    <div
      style={{
        background: C.bg,
        border: `1px solid ${C.border}`,
        borderRadius: 12,
        padding: '20px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
      }}
    >
      <div style={{ color: C.text, fontWeight: 600, fontSize: 13, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 4 }}>
        Parameters
      </div>

      {SLIDERS.map((s) => {
        const value = params[s.key] as number;
        return (
          <div key={s.key}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 }}>
              <span style={{ fontSize: 12, color: C.label, fontWeight: 500 }}>{s.label}</span>
              <span style={{ fontSize: 12, color: C.accent, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                {s.format(value)}
              </span>
            </div>
            <input
              type="range"
              min={s.min}
              max={s.max}
              step={s.step}
              value={value}
              onChange={(e) => setParam(s.key, parseFloat(e.target.value) as SimParams[typeof s.key])}
              style={{ width: '100%', accentColor: C.accent, cursor: 'pointer', height: 4 }}
            />
            {s.description && (
              <div style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>{s.description}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}

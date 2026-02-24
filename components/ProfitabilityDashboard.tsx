'use client';

import { useSimulationStore } from '../store/useSimulationStore';
import type { ScenarioState } from '../lib/sim/types';

const C = {
  bg: '#111827',
  border: '#1e293b',
  text: '#f1f5f9',
  muted: '#64748b',
  aColor: '#f97316',
  bColor: '#06b6d4',
  green: '#22c55e',
  red: '#ef4444',
  subtle: '#0f172a',
};

function fmt(v: number | null | undefined): string {
  if (v == null) return '—';
  const abs = Math.abs(v);
  if (abs >= 1000) return `$${(v / 1000).toFixed(1)}K`;
  return `$${v.toFixed(0)}`;
}

function pct(v: number | null | undefined): string {
  if (v == null) return '—';
  return `${(v * 100).toFixed(3)}%`;
}

interface MetricRowProps {
  label: string;
  valueA: string;
  valueB: string;
  highlight?: boolean;
  isProfit?: boolean;
}

function MetricRow({ label, valueA, valueB, highlight, isProfit }: MetricRowProps) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr 1fr',
        alignItems: 'center',
        padding: '6px 0',
        borderBottom: `1px solid ${C.border}`,
        background: highlight ? '#0f172a' : 'transparent',
        borderRadius: highlight ? 6 : 0,
        paddingLeft: highlight ? 8 : 0,
        paddingRight: highlight ? 8 : 0,
        marginLeft: highlight ? -8 : 0,
        marginRight: highlight ? -8 : 0,
      }}
    >
      <span style={{ fontSize: 12, color: C.muted }}>{label}</span>
      <span
        style={{
          fontSize: 13,
          color: isProfit ? (valueA.startsWith('-') ? C.red : C.aColor) : C.aColor,
          textAlign: 'right',
          fontVariantNumeric: 'tabular-nums',
          fontWeight: highlight ? 700 : 500,
        }}
      >
        {valueA}
      </span>
      <span
        style={{
          fontSize: 13,
          color: isProfit ? (valueB.startsWith('-') ? C.red : C.bColor) : C.bColor,
          textAlign: 'right',
          fontVariantNumeric: 'tabular-nums',
          fontWeight: highlight ? 700 : 500,
        }}
      >
        {valueB}
      </span>
    </div>
  );
}

function ScenarioCard({
  label,
  color,
  state,
  totalVolume,
  tag,
}: {
  label: string;
  color: string;
  state: ScenarioState | null;
  totalVolume: number;
  tag: string;
}) {
  const margin =
    state && totalVolume > 0
      ? pct(state.cumulativeProfit / totalVolume)
      : '—';

  return (
    <div
      style={{
        flex: 1,
        background: C.subtle,
        border: `1px solid ${color}33`,
        borderRadius: 10,
        padding: '14px 16px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: color,
          }}
        />
        <span style={{ color, fontWeight: 700, fontSize: 13 }}>{label}</span>
        <span
          style={{
            marginLeft: 'auto',
            background: `${color}20`,
            color,
            fontSize: 10,
            fontWeight: 600,
            padding: '2px 8px',
            borderRadius: 4,
            letterSpacing: '0.05em',
          }}
        >
          {tag}
        </span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <Stat label="Revenue" value={fmt(state?.cumulativeRevenue)} color={color} />
        <Stat label="Costs" value={fmt(state?.cumulativeCost)} color="#94a3b8" />
        {state && state.yieldEarned > 0 && (
          <Stat label="Yield Earned" value={fmt(state.yieldEarned)} color="#22c55e" />
        )}
        <div style={{ height: 1, background: C.border, margin: '2px 0' }} />
        <Stat
          label="Net Profit"
          value={fmt(state?.cumulativeProfit)}
          color={state && state.cumulativeProfit >= 0 ? C.green : C.red}
          large
        />
        <Stat label="Net Margin" value={margin} color={C.muted} />
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  color,
  large,
}: {
  label: string;
  value: string;
  color: string;
  large?: boolean;
}) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
      <span style={{ fontSize: 11, color: C.muted }}>{label}</span>
      <span
        style={{
          fontSize: large ? 16 : 13,
          color,
          fontWeight: large ? 700 : 500,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {value}
      </span>
    </div>
  );
}

export function ProfitabilityDashboard() {
  const { currentStep, summary } = useSimulationStore();

  const stateA = currentStep?.scenarioA ?? null;
  const stateB = currentStep?.scenarioB ?? null;
  const totalVolume = summary?.totalVolume ?? 0;

  const profitDiff =
    stateA && stateB ? stateB.cumulativeProfit - stateA.cumulativeProfit : null;

  return (
    <div
      style={{
        background: C.bg,
        border: `1px solid ${C.border}`,
        borderRadius: 12,
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ color: '#f1f5f9', fontWeight: 600, fontSize: 14 }}>
          Profitability
        </div>
        {profitDiff !== null && (
          <div
            style={{
              fontSize: 12,
              color: profitDiff >= 0 ? C.bColor : C.aColor,
              fontWeight: 700,
            }}
          >
            CETES is {fmt(Math.abs(profitDiff))} {profitDiff >= 0 ? 'more' : 'less'} profitable
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: 12 }}>
        <ScenarioCard
          label="Traditional (USDC)"
          color={C.aColor}
          state={stateA}
          totalVolume={totalVolume}
          tag="SCENARIO A"
        />
        <ScenarioCard
          label="Optimized (CETES)"
          color={C.bColor}
          state={stateB}
          totalVolume={totalVolume}
          tag="SCENARIO B"
        />
      </div>

      {currentStep && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          <MetricRow
            label="Rebalance Events"
            valueA={`${stateA?.rebalanceCount ?? 0}`}
            valueB={`${stateB?.rebalanceCount ?? 0}`}
          />
          <MetricRow
            label="Failed Txns"
            valueA={`${stateA?.failedTxCount ?? 0}`}
            valueB={`${stateB?.failedTxCount ?? 0}`}
            isProfit
          />
        </div>
      )}
    </div>
  );
}

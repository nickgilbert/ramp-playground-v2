'use client';

import { useSimulationStore } from '../store/useSimulationStore';

const C = {
  bg: '#111827',
  border: '#1e293b',
  text: '#f1f5f9',
  muted: '#64748b',
  red: '#ef4444',
  green: '#22c55e',
  orange: '#f97316',
  teal: '#06b6d4',
};

export function RiskIndicator() {
  const { currentStep, steps, status } = useSimulationStore();

  const failedA = currentStep?.scenarioA.failedTxCount ?? 0;
  const failedB = currentStep?.scenarioB.failedTxCount ?? 0;
  const rebalanceCount = currentStep?.scenarioA.rebalanceCount ?? 0;
  const totalProcessed = steps.length;

  const failRate = totalProcessed > 0 ? failedA / totalProcessed : 0;

  const isEmpty = status === 'idle';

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
      <div style={{ color: '#f1f5f9', fontWeight: 600, fontSize: 14 }}>
        Risk of Ruin
      </div>

      {/* Scenario A risk */}
      <div
        style={{
          background: failedA > 0 ? '#450a0a' : '#052e16',
          border: `1px solid ${failedA > 0 ? '#991b1b' : '#166534'}`,
          borderRadius: 10,
          padding: '12px 14px',
        }}
      >
        <div style={{ fontSize: 11, color: C.muted, marginBottom: 6, letterSpacing: '0.05em' }}>
          SCENARIO A · TRADITIONAL
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <span
            style={{
              fontSize: 32,
              fontWeight: 800,
              color: failedA > 0 ? C.red : C.green,
              fontVariantNumeric: 'tabular-nums',
              lineHeight: 1,
            }}
          >
            {isEmpty ? '—' : failedA}
          </span>
          <span style={{ fontSize: 12, color: C.muted }}>
            {failedA === 1 ? 'failed transaction' : 'failed transactions'}
          </span>
        </div>
        {failedA > 0 && (
          <div style={{ fontSize: 11, color: '#fca5a5', marginTop: 6 }}>
            {(failRate * 100).toFixed(1)}% failure rate — customers turned away during rebalancing window
          </div>
        )}
        {failedA === 0 && !isEmpty && (
          <div style={{ fontSize: 11, color: '#86efac', marginTop: 4 }}>
            No failures yet
          </div>
        )}
      </div>

      {/* Scenario B — always 0 */}
      <div
        style={{
          background: '#052e16',
          border: '1px solid #166534',
          borderRadius: 10,
          padding: '12px 14px',
        }}
      >
        <div style={{ fontSize: 11, color: C.muted, marginBottom: 6, letterSpacing: '0.05em' }}>
          SCENARIO B · CETES
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <span
            style={{
              fontSize: 32,
              fontWeight: 800,
              color: C.green,
              fontVariantNumeric: 'tabular-nums',
              lineHeight: 1,
            }}
          >
            {isEmpty ? '—' : failedB}
          </span>
          <span style={{ fontSize: 12, color: C.muted }}>failed transactions</span>
        </div>
        <div style={{ fontSize: 11, color: '#86efac', marginTop: 4 }}>
          {isEmpty ? 'Instant DEX swap — no delay risk' : 'Instant DEX swap — no delay risk'}
        </div>
      </div>

      {/* Rebalance count */}
      {!isEmpty && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            padding: '8px 0',
            borderTop: `1px solid ${C.border}`,
          }}
        >
          <span style={{ fontSize: 12, color: C.muted }}>Rebalancing events (A)</span>
          <span style={{ fontSize: 13, color: C.orange, fontWeight: 600 }}>
            {rebalanceCount}×
          </span>
        </div>
      )}
    </div>
  );
}

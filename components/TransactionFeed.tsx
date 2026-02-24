'use client';

import { useSimulationStore } from '../store/useSimulationStore';

const C = {
  bg: '#111827',
  border: '#1e293b',
  text: '#f1f5f9',
  muted: '#64748b',
  aColor: '#f97316',
  bColor: '#06b6d4',
  green: '#22c55e',
  red: '#ef4444',
  yellow: '#fbbf24',
};

function fmt(v: number): string {
  return `$${v.toFixed(0)}`;
}

export function TransactionFeed() {
  const { recentTxs, status } = useSimulationStore();

  const isEmpty = status === 'idle' || recentTxs.length === 0;

  return (
    <div
      style={{
        background: C.bg,
        border: `1px solid ${C.border}`,
        borderRadius: 12,
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        minHeight: 200,
        maxHeight: 340,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 4,
        }}
      >
        <div style={{ color: '#f1f5f9', fontWeight: 600, fontSize: 14 }}>
          Live Feed
        </div>
        {recentTxs.length > 0 && (
          <span style={{ fontSize: 10, color: C.muted }}>most recent first</span>
        )}
      </div>

      {/* Header row */}
      {!isEmpty && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 60px 80px 80px',
            gap: 4,
            padding: '4px 0',
            borderBottom: `1px solid ${C.border}`,
          }}
        >
          {['Tx', 'Amount', 'Scenario A', 'Scenario B'].map((h) => (
            <span key={h} style={{ fontSize: 10, color: C.muted, fontWeight: 600 }}>
              {h}
            </span>
          ))}
        </div>
      )}

      {isEmpty ? (
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#334155',
            fontSize: 13,
          }}
        >
          Transactions will appear here
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'hidden' }}>
          {recentTxs.map((step) => {
            const aStatus = step.riskEvent
              ? '⚠ Failed'
              : step.rebalanceStarted
              ? '↺ Rebalancing'
              : 'OK';
            const aColor = step.riskEvent
              ? C.red
              : step.rebalanceStarted
              ? C.yellow
              : C.aColor;

            return (
              <div
                key={step.txIndex}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 60px 80px 80px',
                  gap: 4,
                  padding: '4px 0',
                  borderBottom: `1px solid ${C.border}20`,
                  opacity: step.txIndex === recentTxs[0]?.txIndex ? 1 : 0.7,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span
                    style={{
                      fontSize: 9,
                      fontWeight: 700,
                      padding: '1px 5px',
                      borderRadius: 3,
                      background:
                        step.tx.type === 'onramp' ? '#0c4a6e' : '#4c1d95',
                      color:
                        step.tx.type === 'onramp' ? '#7dd3fc' : '#c4b5fd',
                    }}
                  >
                    {step.tx.type === 'onramp' ? 'ON' : 'OFF'}
                  </span>
                  <span style={{ fontSize: 10, color: C.muted }}>#{step.txIndex}</span>
                </div>
                <span
                  style={{
                    fontSize: 11,
                    color: C.text,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {fmt(step.tx.amount)}
                </span>
                <span style={{ fontSize: 10, color: aColor, fontWeight: 500 }}>
                  {aStatus}
                </span>
                <span style={{ fontSize: 10, color: C.bColor }}>
                  ✓ DEX swap
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

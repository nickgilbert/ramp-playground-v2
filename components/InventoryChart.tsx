'use client';

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { useSimulationStore } from '../store/useSimulationStore';
import type { ChartPoint } from '../store/useSimulationStore';

const C = {
  bg: '#111827',
  border: '#1e293b',
  text: '#f1f5f9',
  muted: '#64748b',
  gridLine: '#1e293b',
  aOnChain: '#f97316',
  aOffChain: '#fb923c',
  bOnChain: '#06b6d4',
  bOffChain: '#22d3ee',
  risk: '#ef4444',
  rebalance: '#fbbf24',
};

function fmt(v: number): string {
  if (v >= 1000) return `$${(v / 1000).toFixed(0)}K`;
  return `$${Math.round(v)}`;
}

const CustomTooltip = ({ active, payload, label }: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: number;
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: '#0f172a',
        border: '1px solid #1e293b',
        borderRadius: 8,
        padding: '10px 14px',
        fontSize: 12,
      }}
    >
      <div style={{ color: '#94a3b8', marginBottom: 6 }}>Tx #{label}</div>
      {payload.map((p) => (
        <div key={p.name} style={{ color: p.color, marginBottom: 2 }}>
          {p.name}: {fmt(p.value)}
        </div>
      ))}
    </div>
  );
};

// Custom dot: highlight risk events in red
const RiskDot = (props: {
  cx?: number;
  cy?: number;
  payload?: ChartPoint;
}) => {
  const { cx, cy, payload } = props;
  if (!payload?.isRisk || cx == null || cy == null) return null;
  return (
    <circle
      cx={cx}
      cy={cy}
      r={5}
      fill={C.risk}
      stroke="#0f172a"
      strokeWidth={1.5}
    />
  );
};

export function InventoryChart() {
  const { chartData, status } = useSimulationStore();

  const rebalanceLines = chartData
    .filter((d) => d.isRebalance)
    .slice(0, 30); // cap to avoid chart clutter

  const isEmpty = chartData.length === 0;

  return (
    <div
      style={{
        background: C.bg,
        border: `1px solid ${C.border}`,
        borderRadius: 12,
        padding: '20px 16px 12px',
        height: 360,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 12,
        }}
      >
        <div style={{ color: '#f1f5f9', fontWeight: 600, fontSize: 14 }}>
          Inventory Health
        </div>
        <div style={{ display: 'flex', gap: 16, fontSize: 11 }}>
          <span style={{ color: C.aOnChain }}>■ A: On-chain USDC</span>
          <span style={{ color: C.aOffChain, opacity: 0.8 }}>· A: Off-chain MXN</span>
          <span style={{ color: C.bOnChain }}>■ B: On-chain CETES</span>
          <span style={{ color: C.bOffChain, opacity: 0.8 }}>· B: Off-chain MXN</span>
        </div>
      </div>

      {isEmpty ? (
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#334155',
            fontSize: 14,
          }}
        >
          {status === 'idle' ? 'Run the simulation to see inventory dynamics' : 'Loading…'}
        </div>
      ) : (
        <div style={{ flex: 1 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.gridLine} vertical={false} />
              <XAxis
                dataKey="txIndex"
                tick={{ fill: C.muted, fontSize: 10 }}
                tickLine={false}
                axisLine={{ stroke: C.border }}
                label={{ value: 'Transaction #', position: 'insideBottom', offset: -2, fill: C.muted, fontSize: 10 }}
              />
              <YAxis
                tick={{ fill: C.muted, fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={fmt}
                width={52}
              />
              <Tooltip content={<CustomTooltip />} />

              {/* Rebalancing event markers for Scenario A */}
              {rebalanceLines.map((d) => (
                <ReferenceLine
                  key={`rebal-${d.txIndex}`}
                  x={d.txIndex}
                  stroke={C.rebalance}
                  strokeDasharray="4 3"
                  strokeWidth={1}
                  strokeOpacity={0.6}
                />
              ))}

              {/* Scenario B — rendered first so A sits on top */}
              <Line
                type="monotone"
                dataKey="bOnChain"
                name="B: CETES On-chain"
                stroke={C.bOnChain}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 3 }}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="bOffChain"
                name="B: MXN Off-chain"
                stroke={C.bOffChain}
                strokeWidth={1.5}
                strokeDasharray="5 3"
                dot={false}
                activeDot={{ r: 3 }}
                isAnimationActive={false}
              />

              {/* Scenario A — rendered last so it sits on top */}
              <Line
                type="monotone"
                dataKey="aOffChain"
                name="A: MXN Off-chain"
                stroke={C.aOffChain}
                strokeWidth={1.5}
                strokeDasharray="5 3"
                dot={false}
                activeDot={{ r: 3 }}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="aOnChain"
                name="A: USDC On-chain"
                stroke={C.aOnChain}
                strokeWidth={2.5}
                dot={<RiskDot />}
                activeDot={{ r: 3 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {rebalanceLines.length > 0 && (
        <div style={{ fontSize: 10, color: C.muted, marginTop: 6, textAlign: 'right' }}>
          <span style={{ color: C.rebalance }}>│</span> = Scenario A rebalancing event &nbsp;
          <span style={{ color: C.risk }}>●</span> = Failed transaction (risk of ruin)
        </div>
      )}
    </div>
  );
}

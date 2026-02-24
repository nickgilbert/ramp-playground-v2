'use client';

import { InputPanel } from '../components/InputPanel';
import { SimulationControls } from '../components/SimulationControls';
import { InventoryChart } from '../components/InventoryChart';
import { ProfitabilityDashboard } from '../components/ProfitabilityDashboard';
import { RiskIndicator } from '../components/RiskIndicator';
import { TransactionFeed } from '../components/TransactionFeed';

export default function Page() {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#0a0e1a',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <header
        style={{
          borderBottom: '1px solid #1e293b',
          padding: '0 24px',
          height: 56,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: 'linear-gradient(135deg, #06b6d4, #818cf8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 16,
            }}
          >
            ⚡
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9', lineHeight: 1.2 }}>
              Stellar Ramp Simulator
            </div>
            <div style={{ fontSize: 11, color: '#64748b' }}>
              Traditional USDC vs CETES-Optimized On/Off-Ramp Economics
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 20, fontSize: 11 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                background: '#f97316',
                display: 'inline-block',
              }}
            />
            <span style={{ color: '#94a3b8' }}>Scenario A: Traditional (MXN → FX → USDC)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                background: '#06b6d4',
                display: 'inline-block',
              }}
            />
            <span style={{ color: '#94a3b8' }}>Scenario B: Optimized (MXN → CETES DEX → USDC)</span>
          </div>
        </div>
      </header>

      {/* Main layout: sidebar + content */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          gap: 16,
          padding: '16px 24px',
          overflow: 'auto',
        }}
      >
        {/* Left sidebar */}
        <div
          style={{
            width: 280,
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <InputPanel />
          <SimulationControls />
        </div>

        {/* Right content */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>
          {/* Row 1: chart */}
          <InventoryChart />

          {/* Row 2: profitability */}
          <ProfitabilityDashboard />

          {/* Row 3: risk + feed */}
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ width: 280, flexShrink: 0 }}>
              <RiskIndicator />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <TransactionFeed />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

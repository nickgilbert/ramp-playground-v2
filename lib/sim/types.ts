export interface SimParams {
  monthlyVolume: number;
  balanceSplit: number;       // 0-1: fraction of txns that are on-ramps
  minTxSize: number;
  maxTxSize: number;
  avgTxSize: number;
  inventoryValue: number;     // total starting inventory per side
  userSpread: number;         // fee charged to customer
  rebalanceSpread: number;    // cost of USDC<->MXN rebalancing
  cetesUsdcSpread: number;    // DEX swap cost per transaction (Scenario B)
  cetesYieldAnnual: number;   // CETES annual yield rate
  rebalanceDelayHours: number;
  fxVolatilityDaily: number;
}

export interface Transaction {
  id: number;
  type: 'onramp' | 'offramp';
  amount: number;
  timestamp: number;          // simulated ms within 30-day month
}

export interface ScenarioState {
  offChain: number;           // MXN-side liquidity
  onChain: number;            // USDC (A) or CETES (B) on-chain
  cumulativeProfit: number;
  cumulativeCost: number;
  cumulativeRevenue: number;
  yieldEarned: number;
  rebalanceCount: number;
  failedTxCount: number;
  rebalancingUntil: number | null;
  pendingRebalanceAmount: number;
}

export interface SimStep {
  txIndex: number;
  tx: Transaction;
  scenarioA: ScenarioState;
  scenarioB: ScenarioState;
  riskEvent: boolean;
  rebalanceStarted: boolean;
}

export interface ScenarioSummary {
  totalRevenue: number;
  totalCost: number;
  netProfit: number;
  netMargin: number;
  rebalanceCount: number;
  failedTxCount: number;
  yieldEarned: number;
  finalOnChain: number;
  finalOffChain: number;
}

export interface SimSummary {
  scenarioA: ScenarioSummary;
  scenarioB: ScenarioSummary;
  totalTransactions: number;
  totalVolume: number;
}

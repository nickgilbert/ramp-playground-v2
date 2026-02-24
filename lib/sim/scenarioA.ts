import type { SimParams, Transaction, ScenarioState } from './types';

const MS_PER_HOUR = 60 * 60 * 1000;

export function initStateA(inventoryValue: number): ScenarioState {
  return {
    offChain: inventoryValue,
    onChain: inventoryValue,
    cumulativeProfit: 0,
    cumulativeCost: 0,
    cumulativeRevenue: 0,
    yieldEarned: 0,
    rebalanceCount: 0,
    failedTxCount: 0,
    rebalancingUntil: null,
    pendingRebalanceAmount: 0,
  };
}

export function stepA(
  tx: Transaction,
  state: ScenarioState,
  params: SimParams
): { next: ScenarioState; riskEvent: boolean; rebalanceStarted: boolean } {
  const s = { ...state };
  let riskEvent = false;
  let rebalanceStarted = false;

  // Complete pending rebalance if delay has passed
  // pendingRebalanceAmount is signed: positive = add to onChain, negative = add to offChain
  if (s.rebalancingUntil !== null && tx.timestamp >= s.rebalancingUntil) {
    s.onChain = Math.max(s.onChain + s.pendingRebalanceAmount, 0);
    s.offChain = Math.max(s.offChain - s.pendingRebalanceAmount, 0);
    s.rebalancingUntil = null;
    s.pendingRebalanceAmount = 0;
  }

  // Check if we can fulfill the transaction
  if (tx.type === 'onramp') {
    if (s.onChain < tx.amount) {
      // Risk of ruin: insufficient USDC to send to customer
      riskEvent = true;
      s.failedTxCount += 1;
      // Transaction rejected — no balance changes, no revenue
    } else {
      s.offChain += tx.amount;
      s.onChain -= tx.amount;
      const revenue = tx.amount * params.userSpread;
      s.cumulativeRevenue += revenue;
      s.cumulativeProfit += revenue;
    }
  } else {
    // off-ramp
    if (s.offChain < tx.amount) {
      riskEvent = true;
      s.failedTxCount += 1;
    } else {
      s.onChain += tx.amount;
      s.offChain -= tx.amount;
      const revenue = tx.amount * params.userSpread;
      s.cumulativeRevenue += revenue;
      s.cumulativeProfit += revenue;
    }
  }

  // Rebalancing trigger: either side critically low, no active rebalance
  if (s.rebalancingUntil === null) {
    const total = s.onChain + s.offChain;
    // Trigger when either side drops below 25% of the starting per-side inventory
    const triggerThreshold = params.inventoryValue * 0.25;

    if (s.onChain < triggerThreshold || s.offChain < triggerThreshold) {
      const targetOnChain = total * 0.5;
      // Signed: positive means onChain needs to grow (buy USDC), negative means offChain needs to grow (sell USDC)
      const signedAmount = targetOnChain - s.onChain;
      const rebalanceAmount = Math.abs(signedAmount);

      if (rebalanceAmount > params.minTxSize) {
        // FX spread cost + volatility risk during the delay window
        const spreadCost = rebalanceAmount * params.rebalanceSpread;
        const fxRiskCost =
          rebalanceAmount * params.fxVolatilityDaily * (params.rebalanceDelayHours / 24);
        const totalCost = spreadCost + fxRiskCost;

        s.cumulativeCost += totalCost;
        s.cumulativeProfit -= totalCost;
        s.rebalanceCount += 1;
        s.rebalancingUntil = tx.timestamp + params.rebalanceDelayHours * MS_PER_HOUR;
        s.pendingRebalanceAmount = signedAmount; // store with direction
        rebalanceStarted = true;
      }
    }
  }

  return { next: s, riskEvent, rebalanceStarted };
}

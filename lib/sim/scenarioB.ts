import type { SimParams, Transaction, ScenarioState } from './types';

const MS_PER_YEAR = 365 * 24 * 60 * 60 * 1000;

export function initStateB(inventoryValue: number): ScenarioState {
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

export function stepB(
  tx: Transaction,
  state: ScenarioState,
  params: SimParams,
  prevTimestamp: number
): { next: ScenarioState } {
  const s = { ...state };

  // Accrue CETES yield on the on-chain balance (time-proportional)
  const elapsedMs = tx.timestamp - prevTimestamp;
  if (elapsedMs > 0 && s.onChain > 0) {
    const yieldAccrued = s.onChain * params.cetesYieldAnnual * (elapsedMs / MS_PER_YEAR);
    s.yieldEarned += yieldAccrued;
    s.cumulativeRevenue += yieldAccrued;
    s.cumulativeProfit += yieldAccrued;
    s.onChain += yieldAccrued; // reinvest yield into CETES
  }

  // Revenue from user spread
  const revenue = tx.amount * params.userSpread;
  s.cumulativeRevenue += revenue;
  s.cumulativeProfit += revenue;

  // DEX swap cost on every transaction (instant swap CETES <-> USDC)
  const swapCost = tx.amount * params.cetesUsdcSpread;
  s.cumulativeCost += swapCost;
  s.cumulativeProfit -= swapCost;

  // Execute transaction — CETES is MXN-denominated, so there's never a
  // "can't fulfill" scenario. Instant DEX swap always works.
  if (tx.type === 'onramp') {
    s.offChain += tx.amount;
    s.onChain = Math.max(s.onChain - tx.amount, 0);
  } else {
    s.onChain += tx.amount;
    s.offChain = Math.max(s.offChain - tx.amount, 0);
  }

  // Soft rebalance: instant local wire to CETES issuer in either direction
  // (no FX conversion, no delay, negligible cost)
  const total = s.onChain + s.offChain;
  if (total > 0) {
    const ratio = s.onChain / total;
    if (ratio < 0.15 && s.offChain > 0) {
      // onChain too low — move funds from offChain to onChain
      const needed = total * 0.5 - s.onChain;
      const movable = Math.min(needed, s.offChain * 0.5);
      s.onChain += movable;
      s.offChain -= movable;
      s.rebalanceCount += 1;
    } else if (ratio > 0.85 && s.onChain > 0) {
      // offChain too low — move funds from onChain to offChain
      const needed = total * 0.5 - s.offChain;
      const movable = Math.min(needed, s.onChain * 0.5);
      s.offChain += movable;
      s.onChain -= movable;
      s.rebalanceCount += 1;
    }
  }

  return { next: s };
}

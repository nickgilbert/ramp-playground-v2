import type { SimParams, Transaction, ScenarioState, SimStep, SimSummary } from './types';
import { generateTransactions } from './transactionGenerator';
import { initStateA, stepA } from './scenarioA';
import { initStateB, stepB } from './scenarioB';

export class SimulationEngine {
  private params: SimParams;
  transactions: Transaction[] = [];
  cursor = 0;
  private stateA!: ScenarioState;
  private stateB!: ScenarioState;
  private prevTimestampB = 0;

  constructor(params: SimParams) {
    this.params = params;
  }

  init(): void {
    this.transactions = generateTransactions(this.params);
    this.stateA = initStateA(this.params.inventoryValue);
    this.stateB = initStateB(this.params.inventoryValue);
    this.cursor = 0;
    this.prevTimestampB = 0;
  }

  get totalSteps(): number {
    return this.transactions.length;
  }

  get isComplete(): boolean {
    return this.cursor >= this.transactions.length;
  }

  stepOne(): SimStep | null {
    if (this.isComplete) return null;

    const tx = this.transactions[this.cursor];
    const txIndex = this.cursor;

    const { next: nextA, riskEvent, rebalanceStarted } = stepA(tx, this.stateA, this.params);
    const { next: nextB } = stepB(tx, this.stateB, this.params, this.prevTimestampB);

    this.stateA = nextA;
    this.stateB = nextB;
    this.prevTimestampB = tx.timestamp;
    this.cursor++;

    return {
      txIndex,
      tx,
      scenarioA: { ...this.stateA },
      scenarioB: { ...this.stateB },
      riskEvent,
      rebalanceStarted,
    };
  }

  getSummary(): SimSummary {
    const totalVolume = this.transactions.reduce((sum, t) => sum + t.amount, 0);

    const buildSummary = (state: ScenarioState) => ({
      totalRevenue: state.cumulativeRevenue,
      totalCost: state.cumulativeCost,
      netProfit: state.cumulativeProfit,
      netMargin: totalVolume > 0 ? state.cumulativeProfit / totalVolume : 0,
      rebalanceCount: state.rebalanceCount,
      failedTxCount: state.failedTxCount,
      yieldEarned: state.yieldEarned,
      finalOnChain: state.onChain,
      finalOffChain: state.offChain,
    });

    return {
      scenarioA: buildSummary(this.stateA),
      scenarioB: buildSummary(this.stateB),
      totalTransactions: this.transactions.length,
      totalVolume,
    };
  }
}

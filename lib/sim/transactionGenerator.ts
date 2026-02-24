import type { SimParams, Transaction } from './types';

function boxMullerRandom(): number {
  const u1 = Math.max(Math.random(), 1e-10);
  const u2 = Math.random();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

export function generateTransactions(params: SimParams): Transaction[] {
  const { monthlyVolume, balanceSplit, minTxSize, maxTxSize, avgTxSize } = params;
  const MS_PER_MONTH = 30 * 24 * 60 * 60 * 1000;

  const transactions: Transaction[] = [];
  let totalVolume = 0;
  let id = 0;

  // Log-normal: E[X] = e^(mu + sigma^2/2) = avgTxSize
  const sigma = 0.55;
  const mu = Math.log(avgTxSize) - (sigma * sigma) / 2;

  while (totalVolume < monthlyVolume) {
    const z = boxMullerRandom();
    let amount = Math.exp(mu + sigma * z);
    amount = Math.max(minTxSize, Math.min(maxTxSize, amount));

    const remaining = monthlyVolume - totalVolume;
    if (remaining < minTxSize) break;
    amount = Math.min(amount, remaining);

    const type: 'onramp' | 'offramp' = Math.random() < balanceSplit ? 'onramp' : 'offramp';
    const timestamp = Math.random() * MS_PER_MONTH;

    transactions.push({ id: id++, type, amount, timestamp });
    totalVolume += amount;
  }

  transactions.sort((a, b) => a.timestamp - b.timestamp);
  return transactions;
}

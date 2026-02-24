import { create } from 'zustand';
import type { SimParams } from '../lib/sim/types';

export const DEFAULT_PARAMS: SimParams = {
  monthlyVolume: 1000000,   // $1M
  balanceSplit: 0.30,       // 30% on-ramp
  minTxSize: 25,
  avgTxSize: 100,
  maxTxSize: 2500,
  inventoryValue: 50000,    // $50k per side
  userSpread: 0.01,         // 1.0%
  rebalanceSpread: 0.003,   // 0.3%
  cetesUsdcSpread: 0.0005,  // 0.05%
  cetesYieldAnnual: 0.065,  // 6.5%
  rebalanceDelayHours: 24,  // 24 hours
  fxVolatilityDaily: 0.005, // 0.5% daily MXN/USD volatility
};

interface ParamsStore {
  params: SimParams;
  setParam: <K extends keyof SimParams>(key: K, value: SimParams[K]) => void;
  resetParams: () => void;
}

export const useParamsStore = create<ParamsStore>((set) => ({
  params: DEFAULT_PARAMS,
  setParam: (key, value) =>
    set((state) => ({ params: { ...state.params, [key]: value } })),
  resetParams: () => set({ params: DEFAULT_PARAMS }),
}));

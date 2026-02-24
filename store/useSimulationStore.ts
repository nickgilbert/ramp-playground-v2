import { create } from 'zustand';
import type { SimStep, SimSummary } from '../lib/sim/types';

export type SimStatus = 'idle' | 'running' | 'paused' | 'complete';
export type SimSpeed = 'slow' | 'medium' | 'fast' | 'instant';

const MAX_CHART_POINTS = 500;

export interface ChartPoint {
  txIndex: number;
  aOnChain: number;
  aOffChain: number;
  bOnChain: number;
  bOffChain: number;
  isRisk: boolean;
  isRebalance: boolean;
}

function toChartPoint(step: SimStep): ChartPoint {
  return {
    txIndex: step.txIndex,
    aOnChain: Math.round(step.scenarioA.onChain),
    aOffChain: Math.round(step.scenarioA.offChain),
    bOnChain: Math.round(step.scenarioB.onChain),
    bOffChain: Math.round(step.scenarioB.offChain),
    isRisk: step.riskEvent,
    isRebalance: step.rebalanceStarted,
  };
}

function downsample(steps: SimStep[]): ChartPoint[] {
  if (steps.length <= MAX_CHART_POINTS) return steps.map(toChartPoint);

  const interval = Math.ceil(steps.length / MAX_CHART_POINTS);
  const result: ChartPoint[] = [];

  for (let i = 0; i < steps.length; i++) {
    if (i % interval === 0 || steps[i].riskEvent || steps[i].rebalanceStarted) {
      result.push(toChartPoint(steps[i]));
    }
  }
  return result;
}

interface SimulationStore {
  status: SimStatus;
  speed: SimSpeed;
  progress: number;
  totalSteps: number;
  steps: SimStep[];
  chartData: ChartPoint[];
  currentStep: SimStep | null;
  summary: SimSummary | null;
  recentTxs: SimStep[];

  setStatus: (s: SimStatus) => void;
  setSpeed: (s: SimSpeed) => void;
  setProgress: (p: number) => void;
  setTotalSteps: (n: number) => void;
  addStep: (step: SimStep) => void;
  setBatchResults: (steps: SimStep[], summary: SimSummary) => void;
  setSummary: (summary: SimSummary) => void;
  reset: () => void;
}

export const useSimulationStore = create<SimulationStore>((set) => ({
  status: 'idle',
  speed: 'medium',
  progress: 0,
  totalSteps: 0,
  steps: [],
  chartData: [],
  currentStep: null,
  summary: null,
  recentTxs: [],

  setStatus: (status) => set({ status }),
  setSpeed: (speed) => set({ speed }),
  setProgress: (progress) => set({ progress }),
  setTotalSteps: (totalSteps) => set({ totalSteps }),

  addStep: (step) =>
    set((state) => {
      const steps = [...state.steps, step];
      const point = toChartPoint(step);

      // Downsample: only keep chart points at intervals, plus risk/rebalance events
      let chartData: ChartPoint[];
      const n = steps.length;
      if (n <= MAX_CHART_POINTS) {
        chartData = [...state.chartData, point];
      } else {
        const interval = Math.ceil(n / MAX_CHART_POINTS);
        if (n % interval === 0 || step.riskEvent || step.rebalanceStarted) {
          chartData = [...state.chartData, point];
        } else {
          chartData = state.chartData;
        }
      }

      const recentTxs = [step, ...state.recentTxs].slice(0, 25);
      return { steps, chartData, currentStep: step, recentTxs };
    }),

  setBatchResults: (steps, summary) =>
    set({
      steps,
      chartData: downsample(steps),
      currentStep: steps[steps.length - 1] ?? null,
      summary,
      recentTxs: [...steps].reverse().slice(0, 25),
      progress: 1,
    }),

  setSummary: (summary) => set({ summary }),

  reset: () =>
    set({
      progress: 0,
      totalSteps: 0,
      steps: [],
      chartData: [],
      currentStep: null,
      summary: null,
      recentTxs: [],
    }),
}));

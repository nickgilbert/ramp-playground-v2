import type { SimParams, SimStep, SimSummary } from '../lib/sim/types';

export type WorkerInMessage =
  | { type: 'INIT'; params: SimParams }
  | { type: 'STEP_ONE' }
  | { type: 'PLAY' }
  | { type: 'PAUSE' }
  | { type: 'RESET' }
  | { type: 'SET_SPEED'; interval: number };

export type WorkerOutMessage =
  | { type: 'READY'; totalSteps: number }
  | { type: 'STEP_RESULT'; step: SimStep; progress: number }
  | { type: 'BATCH_RESULT'; steps: SimStep[]; summary: SimSummary; totalSteps: number }
  | { type: 'SIMULATION_COMPLETE'; summary: SimSummary }
  | { type: 'ERROR'; message: string };

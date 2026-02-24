import { SimulationEngine } from '../lib/sim/engine';
import type { WorkerInMessage, WorkerOutMessage } from './messages';
import type { SimStep } from '../lib/sim/types';

let engine: SimulationEngine | null = null;
let intervalId: ReturnType<typeof setInterval> | null = null;
let currentInterval = 40;

function post(msg: WorkerOutMessage): void {
  self.postMessage(msg);
}

function clearPlayback(): void {
  if (intervalId !== null) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

function startPlayback(): void {
  if (!engine || engine.isComplete) return;

  if (currentInterval === 0) {
    // Instant mode: run all steps synchronously and send one batch
    const steps: SimStep[] = [];
    let step: SimStep | null;
    while ((step = engine.stepOne()) !== null) {
      steps.push(step);
    }
    const summary = engine.getSummary();
    post({ type: 'BATCH_RESULT', steps, summary, totalSteps: steps.length });
    return;
  }

  intervalId = setInterval(() => {
    if (!engine) return;
    const step = engine.stepOne();
    if (step === null) {
      clearPlayback();
      post({ type: 'SIMULATION_COMPLETE', summary: engine.getSummary() });
      return;
    }
    const progress = engine.cursor / engine.totalSteps;
    post({ type: 'STEP_RESULT', step, progress });
  }, currentInterval);
}

self.onmessage = (event: MessageEvent) => {
  const msg = event.data as WorkerInMessage;

  switch (msg.type) {
    case 'INIT': {
      clearPlayback();
      engine = new SimulationEngine(msg.params);
      engine.init();
      post({ type: 'READY', totalSteps: engine.totalSteps });
      break;
    }
    case 'PLAY': {
      if (!engine) return;
      clearPlayback();
      startPlayback();
      break;
    }
    case 'PAUSE': {
      clearPlayback();
      break;
    }
    case 'STEP_ONE': {
      if (!engine) return;
      clearPlayback();
      const step = engine.stepOne();
      if (step) {
        const progress = engine.cursor / engine.totalSteps;
        post({ type: 'STEP_RESULT', step, progress });
      }
      if (engine.isComplete) {
        post({ type: 'SIMULATION_COMPLETE', summary: engine.getSummary() });
      }
      break;
    }
    case 'RESET': {
      clearPlayback();
      if (engine) {
        engine.init();
        post({ type: 'READY', totalSteps: engine.totalSteps });
      }
      break;
    }
    case 'SET_SPEED': {
      currentInterval = msg.interval;
      if (intervalId !== null) {
        clearPlayback();
        startPlayback();
      }
      break;
    }
  }
};

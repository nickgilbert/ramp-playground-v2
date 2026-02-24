'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useSimulationStore } from '../store/useSimulationStore';
import { useParamsStore } from '../store/useParamsStore';
import type { WorkerInMessage, WorkerOutMessage } from '../workers/messages';

const SPEED_INTERVALS: Record<string, number> = {
  slow: 150,
  medium: 40,
  fast: 8,
  instant: 0,
};

export function useSimulationWorker() {
  const workerRef = useRef<Worker | null>(null);
  const { params } = useParamsStore();
  const {
    speed,
    setStatus,
    setProgress,
    setTotalSteps,
    addStep,
    setBatchResults,
    setSummary,
    reset,
  } = useSimulationStore();

  useEffect(() => {
    const worker = new Worker(
      new URL('../workers/simulation.worker.ts', import.meta.url)
    );

    worker.onmessage = (event: MessageEvent<WorkerOutMessage>) => {
      const msg = event.data;
      switch (msg.type) {
        case 'READY':
          setTotalSteps(msg.totalSteps);
          break;
        case 'STEP_RESULT':
          addStep(msg.step);
          setProgress(msg.progress);
          break;
        case 'BATCH_RESULT':
          setBatchResults(msg.steps, msg.summary);
          setProgress(1);
          setStatus('complete');
          break;
        case 'SIMULATION_COMPLETE':
          setSummary(msg.summary);
          setStatus('complete');
          setProgress(1);
          break;
        case 'ERROR':
          console.error('Worker error:', msg.message);
          setStatus('idle');
          break;
      }
    };

    worker.onerror = (e) => {
      console.error('Worker runtime error:', e);
      setStatus('idle');
    };

    workerRef.current = worker;
    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const send = useCallback((msg: WorkerInMessage) => {
    workerRef.current?.postMessage(msg);
  }, []);

  const initAndPlay = useCallback(() => {
    if (!workerRef.current) return;
    reset();
    setStatus('running');
    const interval = SPEED_INTERVALS[speed] ?? 40;
    send({ type: 'INIT', params });
    setTimeout(() => {
      send({ type: 'SET_SPEED', interval });
      send({ type: 'PLAY' });
    }, 80);
  }, [params, speed, reset, setStatus, send]);

  const pause = useCallback(() => {
    send({ type: 'PAUSE' });
    setStatus('paused');
  }, [send, setStatus]);

  const resume = useCallback(() => {
    const interval = SPEED_INTERVALS[speed] ?? 40;
    send({ type: 'SET_SPEED', interval });
    send({ type: 'PLAY' });
    setStatus('running');
  }, [speed, send, setStatus]);

  const stepForward = useCallback(() => {
    send({ type: 'STEP_ONE' });
    setStatus('paused');
  }, [send, setStatus]);

  const resetSim = useCallback(() => {
    send({ type: 'PAUSE' });
    reset();
    setStatus('idle');
  }, [send, reset, setStatus]);

  const applySpeed = useCallback(
    (newSpeed: string) => {
      const interval = SPEED_INTERVALS[newSpeed] ?? 40;
      send({ type: 'SET_SPEED', interval });
    },
    [send]
  );

  return { initAndPlay, pause, resume, stepForward, resetSim, applySpeed };
}

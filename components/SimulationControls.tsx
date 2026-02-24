'use client';

import { useSimulationStore, SimSpeed } from '../store/useSimulationStore';
import { useSimulationWorker } from '../hooks/useSimulationWorker';

const C = {
  bg: '#111827',
  border: '#1e293b',
  text: '#f1f5f9',
  muted: '#64748b',
  teal: '#06b6d4',
  orange: '#f97316',
  green: '#22c55e',
  red: '#ef4444',
};

const SPEEDS: { key: SimSpeed; label: string }[] = [
  { key: 'slow', label: 'Slow' },
  { key: 'medium', label: 'Med' },
  { key: 'fast', label: 'Fast' },
  { key: 'instant', label: '⚡' },
];

export function SimulationControls() {
  const { status, speed, progress, totalSteps, steps, setSpeed } = useSimulationStore();
  const { initAndPlay, pause, resume, stepForward, resetSim, applySpeed } =
    useSimulationWorker();

  const isIdle = status === 'idle';
  const isRunning = status === 'running';
  const isPaused = status === 'paused';
  const isComplete = status === 'complete';

  const handleSpeed = (s: SimSpeed) => {
    setSpeed(s);
    if (isRunning) applySpeed(s);
  };

  const pct = Math.round(progress * 100);
  const txCount = steps.length;

  return (
    <div
      style={{
        background: C.bg,
        border: `1px solid ${C.border}`,
        borderRadius: 12,
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      {/* Main action button */}
      <button
        onClick={isIdle || isComplete ? initAndPlay : isRunning ? pause : resume}
        style={{
          background: isRunning ? C.orange : C.teal,
          color: '#fff',
          border: 'none',
          borderRadius: 8,
          padding: '12px 0',
          fontSize: 14,
          fontWeight: 700,
          cursor: 'pointer',
          letterSpacing: '0.03em',
          transition: 'opacity 0.15s',
        }}
      >
        {isIdle ? '▶  Run Simulation' : isRunning ? '⏸  Pause' : isComplete ? '↺  Run Again' : '▶  Resume'}
      </button>

      {/* Speed + step controls */}
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        {SPEEDS.map((s) => (
          <button
            key={s.key}
            onClick={() => handleSpeed(s.key)}
            style={{
              flex: 1,
              background: speed === s.key ? '#1e293b' : 'transparent',
              border: `1px solid ${speed === s.key ? C.teal : C.border}`,
              color: speed === s.key ? C.teal : C.muted,
              borderRadius: 6,
              padding: '6px 0',
              fontSize: 11,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {s.label}
          </button>
        ))}
        <button
          onClick={stepForward}
          disabled={isIdle || isRunning || isComplete}
          style={{
            flex: 1,
            background: 'transparent',
            border: `1px solid ${C.border}`,
            color: isPaused ? C.text : C.muted,
            borderRadius: 6,
            padding: '6px 0',
            fontSize: 13,
            cursor: isPaused ? 'pointer' : 'default',
            opacity: isPaused ? 1 : 0.4,
          }}
          title="Step forward one transaction"
        >
          ⏭
        </button>
        <button
          onClick={resetSim}
          disabled={isIdle}
          style={{
            flex: 1,
            background: 'transparent',
            border: `1px solid ${C.border}`,
            color: isIdle ? C.muted : C.text,
            borderRadius: 6,
            padding: '6px 0',
            fontSize: 13,
            cursor: isIdle ? 'default' : 'pointer',
            opacity: isIdle ? 0.4 : 1,
          }}
          title="Reset simulation"
        >
          ↺
        </button>
      </div>

      {/* Progress bar */}
      {!isIdle && (
        <div>
          <div
            style={{
              height: 4,
              background: '#1e293b',
              borderRadius: 4,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${pct}%`,
                background: isComplete ? C.green : C.teal,
                borderRadius: 4,
                transition: 'width 0.1s ease',
              }}
            />
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: 4,
              fontSize: 10,
              color: C.muted,
            }}
          >
            <span>{txCount.toLocaleString()} txns processed</span>
            <span>{isComplete ? 'Complete' : `${pct}%`}</span>
          </div>
        </div>
      )}

      {isIdle && totalSteps === 0 && (
        <div style={{ fontSize: 11, color: C.muted, textAlign: 'center', padding: '4px 0' }}>
          Adjust parameters above, then run the simulation
        </div>
      )}
    </div>
  );
}

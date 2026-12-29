import React, { Profiler, ProfilerOnRenderCallback } from 'react';
import { recordProfilerRender } from '../utils/perfRegistry';

interface PerfProfilerProps {
  id: string;
  children: React.ReactNode;
}

const handleRender: ProfilerOnRenderCallback = (
  id,
  phase,
  actualDuration,
  baseDuration,
  _startTime,
  commitTime
) => {
  recordProfilerRender(id, phase, actualDuration, baseDuration, commitTime);
};

export const PerfProfiler: React.FC<PerfProfilerProps> = ({ id, children }) => {
  return (
    <Profiler id={id} onRender={handleRender}>
      {children}
    </Profiler>
  );
};

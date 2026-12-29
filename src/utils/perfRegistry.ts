export interface ComponentPerfEntry {
  id: string;
  phase: 'mount' | 'update' | 'nested-update';
  actualDuration: number;
  baseDuration: number;
  renderCount: number;
  lastCommitTime: number;
}

const registry = new Map<string, ComponentPerfEntry>();

export function recordProfilerRender(
  id: string,
  phase: 'mount' | 'update' | 'nested-update',
  actualDuration: number,
  baseDuration: number,
  commitTime: number
): void {
  const prev = registry.get(id);
  registry.set(id, {
    id,
    phase,
    actualDuration,
    baseDuration,
    renderCount: (prev?.renderCount ?? 0) + 1,
    lastCommitTime: commitTime,
  });
}

export function getPerfSnapshot(): ComponentPerfEntry[] {
  return Array.from(registry.values()).sort(
    (a, b) => b.actualDuration - a.actualDuration
  );
}

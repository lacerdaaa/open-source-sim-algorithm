import type { Tool } from '../game/tools';

const FACE: Record<Exclude<Tool, 'inspect' | 'bulldoze'>, [string, string, string]> = {
  road: ['#6b6f78', '#4a4d55', '#3a3c42'],
  R: ['#a6d672', '#6fa34a', '#4f7d33'],
  C: ['#8cc2f0', '#4b8fd1', '#2f6aa3'],
  I: ['#f2b45a', '#c98a2c', '#93621a'],
  land: ['#ffd166', '#d9a93c', '#a8801f'],
};

const HEIGHT: Record<keyof typeof FACE, number> = { road: 0, R: 7, C: 12, I: 6, land: 0 };

/** Small isometric block icon matching the in-world colors. */
export function ToolIcon({ tool }: { tool: Tool }) {
  if (tool === 'inspect') {
    return (
      <svg className="tool-icon" viewBox="0 0 28 28" aria-hidden="true">
        <path d="M14 4v20M4 14h20M14 4l-3 3M14 4l3 3M14 24l-3-3M14 24l3-3M4 14l3-3M4 14l3 3M24 14l-3-3M24 14l-3 3" stroke="#cfcac0" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  if (tool === 'bulldoze') {
    return (
      <svg className="tool-icon" viewBox="0 0 28 28" aria-hidden="true">
        <path d="M14 8 L24 14 L14 20 L4 14 Z" fill="#5a2f2b" />
        <path d="M9 11l10 6M19 11L9 17" stroke="#ff7b72" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  const [top, left, right] = FACE[tool];
  const h = HEIGHT[tool];
  const pts = (list: [number, number][]) => list.map(([x, y]) => `${x},${y}`).join(' ');
  const T: [number, number] = [14, 13 - h / 2];
  const R: [number, number] = [24, 18 - h / 2];
  const B: [number, number] = [14, 23 - h / 2];
  const L: [number, number] = [4, 18 - h / 2];
  const up = ([x, y]: [number, number]): [number, number] => [x, y - h];
  return (
    <svg className="tool-icon" viewBox="0 0 28 28" aria-hidden="true">
      <polygon points={pts([L, B, up(B), up(L)])} fill={left} />
      <polygon points={pts([B, R, up(R), up(B)])} fill={right} />
      <polygon points={pts([up(T), up(R), up(B), up(L)])} fill={top} />
      {tool === 'road' && <line x1="9" y1="15.5" x2="19" y2="20.5" stroke="#e8d9a8" strokeWidth="1" strokeDasharray="2 2" />}
    </svg>
  );
}

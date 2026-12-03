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
  const y = 14 + h / 2;
  return (
    <svg className="tool-icon" viewBox="0 0 28 28" aria-hidden="true">
      <path d={`M4 ${y - 5} L14 ${y} L14 ${y + 5} L4 ${y} Z`} transform={`translate(0 ${-h})`} fill={left} />
      <path d={`M4 ${y - 5} L4 ${y - 5 + h} L14 ${y + h} L14 ${y} Z`} fill={left} transform={`translate(0 ${-h})`} />
      <path d={`M14 ${y} L24 ${y - 5} L24 ${y - 5 + h} L14 ${y + h} Z`} fill={right} transform={`translate(0 ${-h})`} />
      <path d={`M4 ${y - 5} L14 ${y - 10} L24 ${y - 5} L14 ${y} Z`} fill={top} transform={`translate(0 ${-h})`} />
      {tool === 'road' && <path d="M8 11.5 L20 17.5" stroke="#e8d9a8" strokeWidth="1" strokeDasharray="2 2" />}
    </svg>
  );
}

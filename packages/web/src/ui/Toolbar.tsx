import { chunkCost, COST } from '@city-sim/engine';
import { useEffect } from 'react';
import type { Tool } from '../game/tools';
import { useGame, useStore } from '../game/useGame';
import { formatMoney } from './format';
import { ToolIcon } from './ToolIcon';

interface ToolSpec {
  tool: Tool;
  name: string;
  key: string;
}

const TOOLS: ToolSpec[] = [
  { tool: 'inspect', name: 'Pan', key: '1' },
  { tool: 'road', name: 'Road', key: '2' },
  { tool: 'R', name: 'Residential', key: '3' },
  { tool: 'C', name: 'Commercial', key: '4' },
  { tool: 'I', name: 'Industrial', key: '5' },
  { tool: 'bulldoze', name: 'Bulldoze', key: '6' },
  { tool: 'land', name: 'Buy land', key: '7' },
];

export function Toolbar() {
  const store = useStore();
  const active = useGame((s) => s.tool);
  const city = useGame((s) => s.city);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === 'Escape') store.setTool('inspect');
      const spec = TOOLS.find((t) => t.key === e.key);
      if (spec) store.setTool(spec.tool);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [store]);

  const meta = (tool: Tool): string => {
    switch (tool) {
      case 'inspect':
        return 'Drag to move the map';
      case 'road':
        return `${formatMoney(COST.road)} per tile`;
      case 'R':
      case 'C':
      case 'I':
        return `${formatMoney(COST.zone)} per tile`;
      case 'bulldoze':
        return `${formatMoney(COST.bulldoze)} per tile`;
      case 'land':
        return `${formatMoney(chunkCost(city))} · ${city.chunkPermits} permit${city.chunkPermits === 1 ? '' : 's'}`;
    }
  };

  return (
    <div className="toolbar panel">
      {TOOLS.map(({ tool, name, key }) => (
        <button key={tool} className={`tool ${active === tool ? 'active' : ''}`} onClick={() => store.setTool(tool)}>
          <ToolIcon tool={tool} />
          <span>
            <span className="tool-name">{name}</span>
            <span className="kbd">{key}</span>
            <br />
            <span className="tool-meta">{meta(tool)}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

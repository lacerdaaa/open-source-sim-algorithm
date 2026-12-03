import { SCENARIOS, type ScenarioName } from '../src/balance/scenarios';
import { runTimeline } from '../src/balance/timeline';

const months = Number(process.argv[2] ?? 60);
const checkpoints = new Set([6, 12, 24, 36, 48, 60, 120].filter((m) => m <= months));
const fmt = (v: number) => (Number.isFinite(v) ? Math.round(v).toString() : '∞');

for (const name of Object.keys(SCENARIOS) as ScenarioName[]) {
  const timeline = runTimeline(SCENARIOS[name](1), months);
  console.log(`\n## ${name}`);
  console.log('month  pop  jobs   cash   debt   net  appr  land  chunkIn');
  for (const m of timeline) {
    const notable = m.events.filter((e) => e.type !== 'collapse');
    if (!checkpoints.has(m.month) && notable.length === 0 && !m.gameOver) continue;
    const row = [m.month, m.population, m.jobs, fmt(m.cash), fmt(m.debt), fmt(m.net), fmt(m.approval), fmt(m.averageLandValue), fmt(m.monthsToNextChunk)];
    const tags = notable.map((e) => (e.type === 'goalReached' ? e.goalId : `${e.type}:${e.reason}`));
    console.log(row.map((v) => String(v).padStart(5)).join(' '), tags.join(' '));
  }
}

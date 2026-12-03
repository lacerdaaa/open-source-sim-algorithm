import { MapView } from './components/MapView';
import type { GameStore } from './game/store';
import { GameContext } from './game/useGame';
import { CameraControls } from './ui/CameraControls';
import { DemandBars } from './ui/DemandBars';
import { EventModal } from './ui/EventModal';
import { OverlayPicker } from './ui/OverlayPicker';
import { PolicyPanel } from './ui/PolicyPanel';
import { StartTip } from './ui/StartTip';
import { TimeControls } from './ui/TimeControls';
import { ToastView } from './ui/ToastView';
import { Toolbar } from './ui/Toolbar';
import { TopBar } from './ui/TopBar';

export function App({ store }: { store: GameStore }) {
  return (
    <GameContext.Provider value={store}>
      <MapView />
      <TopBar />
      <Toolbar />
      <PolicyPanel />
      <OverlayPicker />
      <div className="hud-bottom">
        <CameraControls />
        <DemandBars />
        <TimeControls />
      </div>
      <StartTip />
      <ToastView />
      <EventModal />
    </GameContext.Provider>
  );
}

import { Application } from 'pixi.js';
import { useEffect, useRef } from 'react';
import { tileCenter } from '../iso/projection';
import { centerOn } from '../render/camera';
import { CityRenderer } from '../render/CityRenderer';
import { COLORS } from '../render/palette';
import { useStore } from '../game/useGame';

export function MapView() {
  const host = useRef<HTMLDivElement>(null);
  const store = useStore();

  useEffect(() => {
    const element = host.current!;
    const app = new Application();
    const renderer = new CityRenderer();
    let disposed = false;
    let unsubscribe = () => {};

    app
      .init({ resizeTo: element, background: COLORS.background, antialias: true, autoDensity: true, resolution: window.devicePixelRatio })
      .then(() => {
        if (disposed) return app.destroy(true);
        element.appendChild(app.canvas);
        app.stage.addChild(renderer.world);

        const { entry } = store.getState().city;
        const focus = tileCenter(entry.x + 3, entry.y);
        const camera = centerOn(focus.x, focus.y, app.screen.width, app.screen.height, 1.2);
        renderer.world.position.set(camera.x, camera.y);
        renderer.world.scale.set(camera.zoom);

        renderer.setCity(store.getState().city);
        unsubscribe = store.subscribe(() => renderer.setCity(store.getState().city));
      });

    return () => {
      disposed = true;
      unsubscribe();
      if (app.renderer) app.destroy(true);
    };
  }, [store]);

  return <div ref={host} style={{ position: 'absolute', inset: 0 }} />;
}

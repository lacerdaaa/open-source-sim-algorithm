import { Application } from 'pixi.js';
import { useEffect, useRef } from 'react';
import { cityFocus } from '../game/focus';
import { tileCenter } from '../iso/projection';
import { centerOn, keepCenterOnResize } from '../render/camera';
import { CityRenderer } from '../render/CityRenderer';
import { tilesForDrag } from '../game/tools';
import { attachInput } from '../render/input';
import { COLORS, TOOL_COLORS } from '../render/palette';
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
    let detachInput = () => {};

    app
      .init({ resizeTo: element, background: COLORS.background, antialias: true, autoDensity: true, resolution: window.devicePixelRatio })
      .then(() => {
        if (disposed) return app.destroy(true);
        element.appendChild(app.canvas);
        app.stage.addChild(renderer.world);

        const cameraOnCity = (zoom: number) => {
          const tile = cityFocus(store.getState().city);
          const focus = tileCenter(tile.x, tile.y);
          return centerOn(focus.x, focus.y, app.screen.width, app.screen.height, zoom);
        };
        const camera = cameraOnCity(1.2);
        const applyCamera = (c: typeof camera) => {
          renderer.world.position.set(c.x, c.y);
          renderer.world.scale.set(c.zoom);
        };
        applyCamera(camera);

        let hover: { x: number; y: number } | null = null;
        let dragging: { x: number; y: number }[] = [];
        const refreshPreview = () => {
          const { tool } = store.getState();
          renderer.setPreview(dragging, TOOL_COLORS[tool], hover, tool === 'land');
        };
        const input = attachInput(app.canvas, camera, {
          camera: applyCamera,
          leftPans: () => store.getState().tool === 'inspect',
          hover: (tile) => {
            hover = tile;
            refreshPreview();
          },
          drag: (from, to) => {
            dragging = tilesForDrag(store.getState().tool, from, to);
            refreshPreview();
          },
          commit: (from, to) => {
            store.useTool(tilesForDrag(store.getState().tool, from, to));
            dragging = [];
            refreshPreview();
          },
        });

        detachInput = input.detach;

        // The host frame may still be laying out at startup: follow its size changes.
        let size = { w: app.screen.width, h: app.screen.height };
        app.renderer.on('resize', (w: number, h: number) => {
          input.setCamera(keepCenterOnResize(input.getCamera(), size.w, size.h, w, h));
          size = { w, h };
        });

        app.ticker.add((ticker) => renderer.tick(ticker.deltaMS / 1000));

        let centerRequest = store.getState().centerRequest;
        const sync = () => {
          const { city, overlay, tool } = store.getState();
          if (store.getState().centerRequest !== centerRequest) {
            centerRequest = store.getState().centerRequest;
            const next = cameraOnCity(input.getCamera().zoom);
            input.setCamera(next);
          }
          renderer.setCity(city, overlay, tool === 'land');
        };
        sync();
        unsubscribe = store.subscribe(sync);
      });

    return () => {
      disposed = true;
      unsubscribe();
      detachInput();
      if (app.renderer) app.destroy(true);
    };
  }, [store]);

  return <div ref={host} style={{ position: 'absolute', inset: 0 }} />;
}

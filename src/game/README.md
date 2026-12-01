# MetroDrive source layout

The original game was one large inline JavaScript module. It is now stored as 12 ordered source fragments under `src/game/parts/`.

These files intentionally retain one shared JavaScript module scope. Do not load the fragments individually in the browser: declarations and imports are shared across the original module.

## Build

Run `npm run build` with Node.js 18+ to concatenate the fragments, byte-for-byte and in order, into `game.bundle.js`. The generated bundle is the file loaded by `index.html`.

The build script performs no transpilation, minification, renaming, code rewriting, or dependency changes. This is deliberate to preserve runtime behavior.

## Source order

1. `src/game/parts/01-core-and-world-setup.js.part`
2. `src/game/parts/02-road-network-and-city-layout.js.part`
3. `src/game/parts/03-guidance-and-road-rendering.js.part`
4. `src/game/parts/04-vehicle-models-and-physics.js.part`
5. `src/game/parts/05-traffic-ai-and-route-planning.js.part`
6. `src/game/parts/06-navigation-ui-and-map.js.part`
7. `src/game/parts/07-game-loop-and-dispatch.js.part`
8. `src/game/parts/08-missions-transit-and-city-systems.js.part`
9. `src/game/parts/09-environment-and-world-models.js.part`
10. `src/game/parts/10-vehicle-rendering-and-interactions.js.part`
11. `src/game/parts/11-ui-driver-and-parking-systems.js.part`
12. `src/game/parts/12-final-systems-and-navigation.js.part`

`game.bundle.js` is generated output. Edit the source parts, then rebuild it; do not edit the generated bundle directly.

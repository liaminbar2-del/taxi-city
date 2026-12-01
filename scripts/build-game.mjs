import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const parts = [
  "src/game/parts/01-core-and-world-setup.js.part",
  "src/game/parts/02-road-network-and-city-layout.js.part",
  "src/game/parts/03-guidance-and-road-rendering.js.part",
  "src/game/parts/04-vehicle-models-and-physics.js.part",
  "src/game/parts/05-traffic-ai-and-route-planning.js.part",
  "src/game/parts/06-navigation-ui-and-map.js.part",
  "src/game/parts/07-game-loop-and-dispatch.js.part",
  "src/game/parts/08-missions-transit-and-city-systems.js.part",
  "src/game/parts/09-environment-and-world-models.js.part",
  "src/game/parts/10-vehicle-rendering-and-interactions.js.part",
  "src/game/parts/11-ui-driver-and-parking-systems.js.part",
  "src/game/parts/12-final-systems-and-navigation.js.part"
];
const chunks = await Promise.all(parts.map((path) => readFile(resolve(root, path), "utf8")));
const bundle = chunks.join("");
if (!bundle.startsWith("\nimport * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js';")) {
  throw new Error("Unexpected game entry point; refusing to write bundle.");
}
await writeFile(resolve(root, "game.bundle.js"), bundle, "utf8");
console.log(`Built game.bundle.js from ${parts.length} ordered source parts (${bundle.length.toLocaleString()} characters).`);

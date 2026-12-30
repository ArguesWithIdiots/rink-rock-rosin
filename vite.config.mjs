import { defineConfig } from "vite";
import { basename } from "node:path";
// Only ship the puzzles that are playable in this build.
const enabled = {
  "rink.json": ["plays", 12],
  "bach.json": ["cards", 18],
  "bench.json": ["projects", 1],
};
export default defineConfig({
  plugins: [
    {
      name: "enabled-content",
      enforce: "pre",
      transform(raw, id) {
        const entry = enabled[basename(id)];
        if (!entry || !id.includes("/content/")) return;
        const [key, count] = entry,
          data = JSON.parse(raw);
        data[key] = data[key].slice(0, count);
        for (const play of data.plays ?? []) delete play.solution;
        return JSON.stringify(data);
      },
    },
  ],
});

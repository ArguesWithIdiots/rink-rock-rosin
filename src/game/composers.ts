import library from "../../content/composers.json" with { type: "json" };
import { quiz } from "./extra.ts";
export const composers = library;
export const eras = [...new Set(library.map((c) => c.era))];
export const studies = () => ({
  artist: library.findIndex((c) => c.name === "Johann Sebastian Bach"),
  era: -1,
  progress: {} as Record<number, ReturnType<typeof quiz>>,
});
export type Studies = ReturnType<typeof studies>;
export function validateStudies(s: Studies) {
  const artist = (i: number) => Number.isInteger(i) && !!library[i];
  return (
    artist(s.artist) &&
    Number.isInteger(s.era) &&
    s.era >= -1 &&
    s.era < eras.length &&
    Object.entries(s.progress).every(([k, q]) => {
      const i = Number(k);
      const valid = (n: number) => Number.isInteger(n) && !!questions(i)[n];
      return (
        artist(i) &&
        valid(q.index) &&
        [-1, 0, 1, 2, 3, 4].includes(q.answer) &&
        typeof q.browse === "boolean" &&
        Array.isArray(q.seen) &&
        q.seen.every(valid)
      );
    })
  );
}
export function questions(i: number) {
  const { works } = library[i];
  const music = works.map(([answer, prompt, note], n) => [
    prompt,
    answer,
    ...[1, 2, 3].map((j) => works[(n + j) % works.length][0]),
    note,
  ]);
  return music.flatMap((card, j) =>
    j < 4 ? [card, library[i].life[j]] : [card],
  );
}
export function study(s: Studies, a: string) {
  const q = (s.progress[s.artist] ??= quiz());
  const n = Number(a.match(/\d+$/)?.[0]);
  if (a === "studyNext" || a.startsWith("studyGo")) {
    q.index =
      a === "studyNext" ? (q.index + 1) % questions(s.artist).length : n;
    q.answer = q.browse ? 0 : -1;
  } else if (a === "studyBrowse") {
    q.browse = !q.browse;
    q.answer = q.browse ? 0 : -1;
  } else if (a.startsWith("studyPick")) q.answer = n;
  if (q.answer !== -1 && !q.seen.includes(q.index)) q.seen.push(q.index);
}

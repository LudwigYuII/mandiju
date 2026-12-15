import { bank } from "./canon";
import { shuffle, pick, range } from "./board";

const pairs = bank
  .map((a, n) => ({ n, parts: a[3].split("，") }))
  .filter(
    ({ parts }) =>
      parts.length === 2 &&
      parts[0].length === parts[1].length &&
      [5, 7].includes(parts[0].length),
  );
export function makeFlowers() {
  return shuffle(pairs)
    .slice(0, 10)
    .map(({ n, parts }) => {
      const wrong = shuffle([
        ...new Set(
          pairs
            .filter(
              (p) =>
                p.parts[1].length === parts[1].length &&
                p.parts[1] !== parts[1],
            )
            .map((p) => p.parts[1]),
        ),
      ]);
      return { n, choices: shuffle([parts[1], ...wrong.slice(0, 3)]) };
    });
}
export function riddles() {
  return shuffle(range(bank.length))
    .slice(0, 3)
    .map((index, i) => {
      const chars = [...new Set(bank[index][3].replace(/[^一-鿿]/g, ""))];
      const hidden = shuffle(chars).slice(0, i + 2);
      const extras = shuffle(
        [
          ...new Set(
            bank
              .map((a) => a[3])
              .join("")
              .replace(/[^一-鿿]/g, ""),
          ),
        ].filter((x) => !chars.includes(x)),
      ).slice(0, 4 + i * 2);
      return { index, hidden, keys: shuffle([...hidden, ...extras]) };
    });
}
export function winds() {
  return [0, pick([-1, 1]), pick([-2, 2]), pick([-3, 3]), pick([-4, 4])];
}
export function flight(power: number, angle: number, wind = 0) {
  const rad = (angle * Math.PI) / 180,
    vy = power * Math.sin(rad),
    vx = power * Math.cos(rad) + wind,
    duration = (vy + Math.sqrt(vy * vy + 160)) / 10;
  return { vx, vy, duration, land: vx * duration };
}

import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import path from "node:path";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Work = [string, string, string, string];
type Index = {
  keys: Work[];
  authors: [number, string, string][];
  stats: number[];
  ref: string;
  dict: Record<string, string>;
};
function read(name: string) {
  return JSON.parse(
    gunzipSync(
      readFileSync(path.join(process.cwd(), ".canghai", name + ".gz")),
    ).toString(),
  );
}
let index: Index | undefined;
const cache = new Map<number, Work[]>();
function work(i: number) {
  const p = Math.floor(i / 2000);
  if (!cache.has(p)) {
    if (cache.size >= 12) cache.delete(cache.keys().next().value!);
    cache.set(p, read(String(p)));
  }
  return cache.get(p)![i % 2000];
}
export function GET(request: Request) {
  const { keys, authors, stats, ref, dict } = (index ??= read(
    "index",
  ) as Index);
  const args = new URL(request.url).searchParams;
  const fold = (s: string) =>
    s
      .replace(/[\u3400-\u9fff]/g, (c) => dict[c] || c)
      .replace(/[\s\p{P}]/gu, "");
  const q = fold(args.get("q")?.trim().slice(0, 64) || "");
  const terms = (args.get("q") || "")
    .slice(0, 64)
    .split(/\s+/)
    .map(fold)
    .filter(Boolean)
    .slice(0, 5);
  const id = args.get("id") || "",
    who = fold((args.get("author") || "").slice(0, 40)),
    kind = args.get("kind") || "";
  const page = Math.min(
    50000,
    Math.max(0, Math.trunc(Number(args.get("p")) || 0)),
  );
  const exact: number[] = [],
    other: number[] = [];
  let total = 0;
  const cap = (page + 1) * 8;
  for (let i = 0; i < keys.length; i++) {
    const [key, a, t, b] = keys[i];
    if ((id && key !== id) || (kind && key[0] !== kind) || (who && a !== who))
      continue;
    if (
      terms.length &&
      !terms.every((x) => a.includes(x) || t.includes(x) || b.includes(x))
    )
      continue;
    total++;
    const bucket = q && (a === q || t === q) ? exact : other;
    if (bucket.length < cap) bucket.push(i);
  }
  const selected = exact.concat(other).slice(page * 8, cap);
  const name = who || q;
  const bios = name
    ? authors
        .filter(
          ([k, a]) =>
            a === name &&
            (!kind || (kind === "c" && k === 1) || kind === "ts"[k]),
        )
        .slice(0, 3)
    : [];
  const result = {
    rows: selected.map(work),
    total,
    stats,
    ref,
    bios,
    profiles: authors.length,
  };
  return Response.json(result, {
    headers: {
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=86400",
    },
  });
}

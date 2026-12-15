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
const aliases = new Map([
  ["苏东坡", "苏轼"],
  ["苏子瞻", "苏轼"],
  ["苏子由", "苏辙"],
  ["李太白", "李白"],
  ["杜子美", "杜甫"],
  ["王摩诘", "王维"],
  ["白乐天", "白居易"],
  ["易安居士", "李清照"],
  ["辛稼轩", "辛弃疾"],
  ["陆放翁", "陆游"],
  ["柳河东", "柳宗元"],
  ["欧阳永叔", "欧阳修"],
]);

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
  const term = (s: string) => {
    const value = fold(s);
    return aliases.get(value) || value;
  };
  const q = term(args.get("q")?.trim().slice(0, 64) || "");
  const terms = (args.get("q") || "")
    .slice(0, 64)
    .split(/\s+/)
    .map(term)
    .filter(Boolean)
    .slice(0, 5);
  const id = args.get("id") || "",
    who = term((args.get("author") || "").slice(0, 40)),
    kind = args.get("kind") || "";
  if (!id && terms.length === 0 && !who && !kind && args.get("pair") === "su") {
    const rows = ["s47000-755", "s44000-231"]
      .map((code) => keys.findIndex(([key]) => key === code))
      .filter((i) => i >= 0)
      .map(work);
    return Response.json({
      rows,
      total: rows.length,
      stats,
      ref,
      bios: [],
      profiles: authors.length,
    });
  }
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
    const searchableTitle = key === "s47000-755" ? t + "怀渑池寄子瞻兄" : t;
    if (
      terms.length &&
      !terms.every(
        (x) => a.includes(x) || searchableTitle.includes(x) || b.includes(x),
      )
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

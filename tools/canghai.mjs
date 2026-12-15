import { sampler } from "./harvest.mjs";
import { Converter } from "opencc-js";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { createHash } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
const ref = "b8594f81a89752241442f2ce267d6f66f96704ee";
const folder = ".next/cache/poetry-" + ref;
const names = ["全唐诗/poet.tang.", "全唐诗/poet.song.", "宋词/ci.song."];
const files = [58, 255, 22].flatMap((size, k) =>
  Array.from({ length: size }, (_, n) => [
    k,
    n * 1000,
    names[k] + n * 1000 + ".json",
  ]),
);
files.push(
  [0, -1, "全唐诗/authors.tang.json"],
  [1, -1, "全唐诗/authors.song.json"],
);
await mkdir(folder, { recursive: true });
await mkdir(".canghai", { recursive: true });
async function fetchPart([k, n, path]) {
  const dest = folder + "/" + k + "-" + n;
  try {
    const data = JSON.parse(await readFile(dest, "utf8"));
    if (data.length) return data;
  } catch {}
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(
        "https://raw.githubusercontent.com/chinese-poetry/chinese-poetry/" +
          ref +
          "/" +
          encodeURI(path),
        { signal: AbortSignal.timeout(30000) },
      );
      if (!r.ok) throw Error(path + " " + r.status);
      const data = await r.json();
      if (!Array.isArray(data) || !data.length) throw Error("Invalid " + path);
      await writeFile(dest, JSON.stringify(data));
      return data;
    } catch (e) {
      if (i === 3) throw e;
      await wait(1000 * 2 ** i);
    }
  }
}
let position = 0;
await Promise.all(
  Array.from({ length: 6 }, async () => {
    while (position < files.length) {
      const i = position++;
      await fetchPart(files[i]);
      if (!(i % 50)) console.log("诗文分卷", i + 1);
    }
  }),
);
const cc = Converter({ from: "tw", to: "cn" }),
  dict = new Map();
function fold(text) {
  return text
    .replace(/[\u3400-\u9fff]/g, (c) => {
      if (!dict.has(c)) dict.set(c, cc(c));
      return dict.get(c);
    })
    .replace(/[\s\p{P}]/gu, "");
}
const harvest = sampler(cc);
const daily = [],
  featured = new Set(
    "王维 李白 杜甫 王昌龄 白居易 刘禹锡 杜牧 柳宗元 李商隐 苏轼 王安石 杨万里 陆游 范成大 朱熹 孟浩然 韦应物 欧阳修 梅尧臣 黄庭坚".split(
      " ",
    ),
  );
const seen = new Set(),
  authors = [],
  labels = ["唐诗", "宋诗", "宋词"],
  stats = [0, 0, 0];
let keys = [],
  pack = [],
  part = 0;
async function save(name, obj) {
  await writeFile(
    ".canghai/" + name + ".gz",
    gzipSync(JSON.stringify(obj), { level: 5 }),
  );
}
async function flush() {
  await save(String(part++), pack);
  pack = [];
}
for (const file of files) {
  const [k, n] = file,
    rows = await fetchPart(file);
  if (n === -1) {
    for (const a of rows)
      if (a.name && a.desc) authors.push([k, fold(a.name), a.desc]);
    continue;
  }
  for (const [j, p] of rows.entries()) {
    const title = String(p.title || p.rhythmic || "").trim(),
      author = String(p.author || "").trim();
    if (!title || !author || !Array.isArray(p.paragraphs)) continue;
    const body = p.paragraphs
      .filter((x) => typeof x === "string")
      .join("\n")
      .trim();
    if (!body || body.length > 30000) continue;
    const a = fold(author),
      t = fold(title),
      b = fold(body);
    if (!b) continue;
    const hash = createHash("sha256")
      .update([k, a, t, b].join("|"))
      .digest("base64");
    if (seen.has(hash)) continue;
    seen.add(hash);
    const id = "tsc"[k] + n + "-" + j;
    harvest.add(k, id, a, title, body);
    keys.push([id, a, t, b]);
    pack.push([id, author, title, body]);
    if (
      k < 2 &&
      featured.has(a) &&
      t.length < 16 &&
      /^(?:[一-鿿]{5}，[一-鿿]{5}。\n[一-鿿]{5}，[一-鿿]{5}。|[一-鿿]{7}，[一-鿿]{7}。\n[一-鿿]{7}，[一-鿿]{7}。)$/.test(
        body,
      )
    )
      daily.push([hash, id, cc(author), cc(title), cc(body)]);
    stats[k]++;
    if (pack.length === 2000) await flush();
  }
}
if (pack.length) await flush();
if (keys.length < 100000 || authors.length < 3000) throw Error("书库不完整");
const calendar = daily
  .sort((a, b) => (a[0] < b[0] ? -1 : 1))
  .slice(0, 730)
  .map((row) => row.slice(1));
if (calendar.length < 365) throw Error("案头诗选不足");
await writeFile(".canghai/daily.json", JSON.stringify(calendar));
console.log("案头诗选", calendar.length);
await save("index", {
  keys,
  authors,
  stats,
  ref,
  dict: Object.fromEntries(dict),
});
console.log("藏海", labels, stats, "小传", authors.length, "分册", part);

const cards = harvest.rows();
if (cards.length < 500) throw Error("雅戏馆题库不足");
await writeFile("app/pastimes/hall/harvest.json", JSON.stringify(cards));
console.log(
  "雅戏馆新增候选",
  cards.length,
  new Set(cards.map((r) => r[1])).size,
);

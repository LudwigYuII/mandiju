import { mkdir, readFile, writeFile } from "node:fs/promises";
import { setTimeout as wait } from "node:timers/promises";
const corpus =
  "chinese-poetry/chinese-poetry/b8594f81a89752241442f2ce267d6f66f96704ee/";
const tunes =
  "charlesix59/chinese_word_rhyme/ff0e9c13fb037c43e0eaa5dc929c0fe4fa2ffb18/data/Ci_Tunes.json";
const books = [
  "论语/lunyu.json",
  "四书五经/mengzi.json",
  "四书五经/daxue.json",
  "四书五经/zhongyong.json",
  "诗经/shijing.json",
  "楚辞/chuci.json",
  "幽梦影/youmengying.json",
];
const out = "public/hanmo/",
  cache = ".next/cache/hanmo/";
await mkdir(cache, { recursive: true });
async function get(src) {
  const key = cache + src.split("/").slice(-3).join("_");
  try {
    return JSON.parse(await readFile(key, "utf8"));
  } catch {}
  for (let i = 0; i < 4; i++)
    try {
      const res = await fetch(
        "https://raw.githubusercontent.com/" + encodeURI(src),
        { signal: AbortSignal.timeout(45000) },
      );
      if (!res.ok) throw Error(src + " " + res.status);
      const data = await res.json();
      await writeFile(key, JSON.stringify(data));
      return data;
    } catch (e) {
      if (i === 3) throw e;
      await wait(1200 * (1 + i));
    }
}
const sections = await Promise.all(
  books.map(async (file, i) => {
    const raw = [].concat(await get(corpus + file));
    return raw.map((r, j) => [
      i < 4
        ? r.chapter
        : i === 4
          ? [r.chapter, r.section, r.title].join(" · ")
          : i === 5
            ? [r.author, r.section, r.title].filter(Boolean).join(" · ")
            : "第 " + (j + 1) + " 则",
      []
        .concat(r.paragraphs || r.content)
        .filter((s) => typeof s === "string" && s.trim()),
    ]);
  }),
);
if (sections.some((book) => !book.length || book.some((row) => !row[1].length)))
  throw Error("古籍原文缺失");
await writeFile(
  out + "texts.json",
  JSON.stringify({ corpus, books, sections }),
);
console.log("古籍各卷", sections.map((s) => s.length).join("/"));
const all = await get(tunes),
  patterns = [],
  tags = new Set();
for (const [name, value] of Object.entries(all)) {
  for (const f of value.formats || []) {
    const lines = [];
    let line = "";
    for (const pos of f.tunes || []) {
      if (!["平", "仄", "中"].includes(pos.tune)) {
        line = "";
        lines.length = 0;
        break;
      }
      line += pos.tune;
      if (pos.rhythm) {
        tags.add(pos.rhythm);
        if (["韵", "叠", "句", "换", "叶", "读"].includes(pos.rhythm)) {
          lines.push([line, pos.rhythm]);
          line = "";
        }
      }
    }
    if (line) lines.push([line, ""]);
    if (lines.length > 1)
      patterns.push([name, f.author || "", f.sketch || "", lines]);
  }
}
console.log(
  "词谱",
  new Set(patterns.map((f) => f[0])).size,
  patterns.length,
  [...tags].join("/").slice(0, 130),
);
if (patterns.length < 500) throw Error("词谱不足");
await writeFile(out + "patterns.json", JSON.stringify(patterns));

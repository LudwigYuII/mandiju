// Preserve pinned volume order. The original manual bank always precedes these rows.
const tang = new Set(
  "李白 杜甫 王维 孟浩然 王昌龄 王之涣 岑参 柳宗元 白居易 刘禹锡 杜牧 李商隐 贺知章 张九龄 高适 韩愈 贾岛".split(
    " ",
  ),
);
const song = new Set(
  "苏轼 晏殊 欧阳修 王安石 秦观 李清照 陆游 辛弃疾 杨万里 柳永 范仲淹 朱熹 文天祥".split(
    " ",
  ),
);
export function sampler(convert) {
  const pool = new Map(),
    seen = new Map();
  return {
    add(k, id, author, title, body) {
      if (
        !(k === 0 ? tang : song).has(author) ||
        title.length > 24 ||
        /[□�]|一作|佚句/.test(title) ||
        body.length > 500
      )
        return;
      const couplets = body
        .split("\n")
        .filter((s) =>
          /^([一-鿿]{5}，[一-鿿]{5}|[一-鿿]{7}，[一-鿿]{7})[。！？]$/.test(s),
        );
      for (const part of couplets) {
        const line = convert(part.slice(0, -1));
        if (line.includes(author) || new Set(line).size < 7) continue;
        const prev = seen.get(line);
        if (prev && prev !== author) {
          seen.set(line, "!");
          continue;
        }
        if (prev) continue;
        seen.set(line, author);
        const list = pool.get(author) || [];
        list.push([
          k === 0 ? "唐" : k === 1 ? "宋" : "宋词",
          author,
          convert(title),
          line,
          id,
        ]);
        pool.set(author, list);
      }
    },
    rows() {
      const output = [];
      for (const entries of pool.values()) {
        const ids = new Set();
        for (const row of entries) {
          if (ids.size === 60) break;
          if (ids.has(row[4]) || seen.get(row[3]) !== row[1]) continue;
          ids.add(row[4]);
          output.push(row);
        }
      }
      return output;
    },
  };
}

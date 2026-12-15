const test = require("node:test");
const assert = require("node:assert/strict");
const { gzipSync } = require("node:zlib");
const fs = require("node:fs");
const path = require("node:path");
const { GET } = require("../app/api/canghai/route.ts");
test("Archive handles punctuation, script variants, author scoping, pagination and links", async () => {
  const dir = fs.mkdtempSync(path.join(require("node:os").tmpdir(), "poetry-"));
  const original = process.cwd();
  try {
    process.chdir(dir);
    fs.mkdirSync(".canghai");
    const write = (name, value) =>
      fs.writeFileSync(
        ".canghai/" + name + ".gz",
        gzipSync(JSON.stringify(value)),
      );
    const rows = Array.from({ length: 9 }, (_, i) => [
      "s0-" + i,
      "蘇軾",
      "篇" + i,
      "飛鴻",
    ]);
    rows.push(["c0-0", "甲", "寄蘇軾", "飛鴻"]);
    const dict = { 蘇: "苏", 軾: "轼", 飛: "飞", 鴻: "鸿" };
    write("index", {
      dict,
      keys: rows.map((r) => r.map((x) => x.replace(/./g, (c) => dict[c] || c))),
      authors: [[1, "苏轼", "小传"]],
      ref: "fixture",
      stats: [0, 9, 1],
    });
    write("0", rows);
    const get = (params) =>
      GET(
        new Request("https://example.org/?" + new URLSearchParams(params)),
      ).json();
    const hit = await get({ q: "苏轼 飞鸿" });
    assert.deepEqual(hit, await get({ q: "蘇軾 飛，鴻。" }));
    assert.deepEqual(hit, await get({ q: "苏东坡 飞鸿" }));
    assert.equal(hit.total, 10);
    assert.equal(hit.rows.length, 8);
    assert.equal((await get({ author: "蘇軾", p: 1 })).rows.length, 1);
    assert.equal((await get({ author: "苏轼" })).bios.length, 1);
    assert.equal((await get({ q: "飞鸿", kind: "c" })).total, 1);
    assert.deepEqual((await get({ id: "s0-0" })).rows, [rows[0]]);
    assert.equal((await get({ q: "无此诗" })).total, 0);
  } finally {
    process.chdir(original);
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

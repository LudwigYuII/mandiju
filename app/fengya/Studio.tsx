"use client";
import { useState, useEffect } from "react";
import { images, classics } from "./atlas";
import { curated as bank, poets } from "../pastimes/hall/canon";
import { simple, useT } from "../pastimes/hall/words";
import { Ink } from "./Ink";
import Books from "./Books";
import Archive from "./Archive";
import Prosody from "./Prosody";
import Export from "../volumes/Export";
const library = [...classics, ...bank].map((r) => [
  ...r,
  ...(poets.find((p) => p[0] === r[1])?.slice(2, 4) || ["", ""]),
]);
type Leaf = { title: string; body: string; name: string; time: number };
export default function Studio({
  user,
  initial,
  motif,
  query,
  slug = "",
}: {
  user: string;
  initial: number;
  motif: number;
  query: string;
  slug?: string;
}) {
  const [full, toggleFull] = useState(initial === 1 && query !== "全诗"),
    [seed, seedSearch] = useState(query),
    [target, jump] = useState(slug);
  function explore(term: string) {
    seedSearch(term);
    jump("");
    toggleFull(true);
    show(1);
    window.scrollTo(0, 0);
  }
  const t = useT(),
    [tab, show] = useState(initial),
    [i, pick] = useState(motif),
    [q, search] = useState(query),
    [count, more] = useState(12);
  const [body, write] = useState(""),
    [title, name] = useState(""),
    [pen, sign] = useState(""),
    [vertical, set] = useState(false),
    [history, keep] = useState<Leaf[]>([]),
    [saved, like] = useState<number[]>([]),
    [note, say] = useState("");
  const [visited, visit] = useState(initial === 2);
  useEffect(() => {
    if (tab === 2) visit(true);
  }, [tab]);
  const a = images[i],
    storage = "fengya50:" + user;
  useEffect(() => {
    try {
      keep(JSON.parse(localStorage.getItem(storage) || "[]"));
      like(JSON.parse(localStorage.getItem(storage + ":saved") || "[]"));
    } catch {
      say("本机存储不可用，请及时导出。");
    }
  }, [storage]);
  function persist(leaf: Leaf) {
    try {
      const list = [leaf, ...history].slice(0, 30);
      localStorage.setItem(storage, JSON.stringify(list));
      keep(list);
      say("已存于此浏览器。");
    } catch {
      say("保存失败，请导出备份。");
    }
  }
  function toggle() {
    const list = saved.includes(i)
      ? saved.filter((x) => x !== i)
      : [...saved, i];
    try {
      localStorage.setItem(storage + ":saved", JSON.stringify(list));
      like(list);
    } catch {
      say("收藏失败，请检查浏览器存储。");
    }
  }
  function find(s: string) {
    search(s);
    more(12);
    show(1);
  }
  function draft(line: string) {
    write((x) => x + (x ? "\n" : "") + line);
    show(2);
  }
  const key = simple(q.trim()).split(/\s+/);
  const rows = library.filter((r) => key.every((x) => r.join(" ").includes(x)));
  const matched = library.filter((r) => r[3].includes(a[1]));
  return (
    <div className="fy">
      <div className="no50">
        <small>{t("书斋 / 风雅")}</small>
        <nav className="ribbon">
          {["万象谱", "文渊阁", "翰墨台", "古籍与典故"].map((s, j) => (
            <button
              key={s}
              aria-pressed={(tab === 4 ? 3 : tab) === j}
              onClick={() => {
                if (j === 1 && tab !== 1) toggleFull(true);
                show(j);
              }}
            >
              {t(s)}
            </button>
          ))}
          <a href="/pocket/read.html">{t("随身书卷")} ↗</a><a href="/lanting">{t("共读联诗")} ↗</a>
          <a href="/volumes">{t("私人文集")} ↗</a>
        </nav>
        <p role="status">{t(note)}</p>
        {tab === 0 && (
          <>
            <div className="spread">
              <div>
                <Ink index={i} sky={i === 3 ? "雨" : i === 6 ? "雪" : ""} />
                <div className="ribbon">
                  <button
                    onClick={() =>
                      pick(
                        (i +
                          1 +
                          Math.floor(Math.random() * (images.length - 1))) %
                          images.length,
                      )
                    }
                  >
                    {t("再抽一张")}
                  </button>
                  <button aria-pressed={saved.includes(i)} onClick={toggle}>
                    {t(saved.includes(i) ? "取消收藏" : "本机收藏")}
                  </button>
                </div>
              </div>
              <div>
                <small>{t("第 " + (i + 1) + " 景 · 联想地 " + a[3])}</small>
                <h1>{t(a[0])}</h1>
                <p>{t(a[4])}</p>
                <p>{t(a[5])}</p>
                <div className="ribbon">
                  <button
                    className="primary"
                    onClick={() => {
                      if (!title) name(a[0]);
                      show(2);
                    }}
                  >
                    {t("以此入诗")}
                  </button>
                  <a href={"/write?motif=" + i}>{t("写信")}</a>
                  <a href={"/literature/new?motif=" + i}>{t("邀人唱和")}</a>
                  <a href="/travel">{t("云游")}</a>
                </div>
              </div>
            </div>
            <div className="ribbon">
              {images.map(([s], n) => (
                <button key={s} aria-pressed={i === n} onClick={() => pick(n)}>
                  {saved.includes(n) ? "◆ " : ""}
                  {t(s)}
                </button>
              ))}
            </div>
            <h2>{t("同景异句")}</h2>
            <button onClick={() => explore(a[2])}>{t("读" + a[2])}</button>
            <button onClick={() => explore(a[1])}>
              {t("更多含「" + a[1] + "」的诗文")}
            </button>
            {matched.slice(0, 4).map((r, n) => (
              <article key={n}>
                <small>{t(r[1] + "《" + r[2] + "》")}</small>
                <p>{t(r[3])}</p>
              </article>
            ))}
          </>
        )}
        {tab === 1 && (
          <>
            <h1>{t("文渊阁")}</h1>
            <div className="ribbon">
              <button aria-pressed={full} onClick={() => toggleFull(true)}>
                {t("藏海 · 唐宋诗词检索")}
              </button>
              <button aria-pressed={!full} onClick={() => toggleFull(false)}>
                {t("选读 · 笔法与典故")}
              </button>
            </div>
            {!full && (
              <>
                <input
                  aria-label={t("检索")}
                  value={q}
                  placeholder={t("篇名、朝代、作者、诗句或笔法")}
                  onChange={(e) => find(e.target.value)}
                />
                <div className="ribbon">
                  {[
                    "",
                    "全诗",
                    "古文",
                    "典故",
                    "离别",
                    "山水",
                    "白描",
                    "苏轼",
                  ].map((x) => (
                    <button
                      key={x}
                      onClick={() => find(x)}
                      aria-pressed={x === q}
                    >
                      {t(x || "全部")}
                    </button>
                  ))}
                </div>
                <small>
                  {t(
                    rows.length +
                      " 条 · 诗文据通行本选录，短评为本站导读，标签按作者归纳。",
                  )}
                </small>
                {rows
                  .slice(0, count)
                  .map(([era, author, work, line, ...tail], n) => (
                    <article key={n}>
                      <small>
                        {t(era)} ·{" "}
                        <button onClick={() => explore(author)}>
                          {t(author)}
                        </button>{" "}
                        {t("《" + work + "》")}
                      </small>
                      <p style={{ fontSize: "1.22rem" }}>{t(line)}</p>
                      {tail.length > 2 && <p>{t(tail[0] + " · " + tail[1])}</p>}
                      <small>{t(tail.slice(-2).join(" "))}</small>
                      <div className="ribbon">
                        <button
                          onClick={() =>
                            explore(author + " " + work.split("·")[0])
                          }
                        >
                          {t("查原篇")}
                        </button>
                        <button
                          onClick={() =>
                            draft(line + "　——" + author + "《" + work + "》")
                          }
                        >
                          {t("摘入手稿")}
                        </button>
                        <button
                          onClick={() => {
                            if (!title) name("读《" + work + "》");
                            show(2);
                          }}
                        >
                          {t("仿作")}
                        </button>
                      </div>
                    </article>
                  ))}
                {count < rows.length && (
                  <button onClick={() => more(count + 12)}>
                    {t("再展十二条")}
                  </button>
                )}
              </>
            )}
          </>
        )}
        {full && (
          <div hidden={tab !== 1}>
            <Archive
              key={seed + target}
              seed={seed}
              slug={target}
              user={user}
              draft={(s) => {
                draft(s);
                window.scrollTo(0, 0);
              }}
              visit={(n) => {
                pick(n);
                show(0);
                window.scrollTo(0, 0);
              }}
              compose={(s) => {
                if (!title) name("读《" + s + "》");
                show(2);
                window.scrollTo(0, 0);
              }}
            />
          </div>
        )}
        {(tab === 3 || tab === 4) && (
          <Books
            key={tab}
            start={tab === 4}
            search={explore}
            draft={(s) => {
              draft(s);
              window.scrollTo(0, 0);
            }}
          />
        )}
        {(visited || tab === 2) && (
          <div hidden={tab !== 2}>
            <h1>{t("翰墨台")}</h1>
            <small>
              {t("手动存稿，最近三十版仅保存在本浏览器，共用设备请留意隐私。")}
            </small>
            <input
              aria-label={t("篇名")}
              placeholder={t("篇名")}
              value={title}
              onChange={(e) => name(e.target.value)}
              maxLength={60}
            />
            <textarea
              aria-label={t("正文")}
              placeholder={t(a[5])}
              rows={7}
              value={body}
              maxLength={12000}
              onChange={(e) => write(e.target.value)}
            />
            <input
              aria-label={t("落款")}
              placeholder={t("落款")}
              value={pen}
              maxLength={12}
              onChange={(e) => sign(e.target.value)}
            />
            <div className="ribbon">
              <button
                className="primary"
                disabled={!body.trim()}
                onClick={() =>
                  persist({ title, body, name: pen, time: Date.now() })
                }
              >
                {t("存一版")}
              </button>
              <button onClick={() => set(!vertical)}>
                {t(vertical ? "改横排" : "看竖排")}
              </button>
              <button
                onClick={() => {
                  show(4);
                  window.scrollTo(0, 0);
                }}
              >
                {t("查典故")}
              </button>
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(body);
                    say("正文已复制，可粘贴到信中或文集。");
                  } catch {
                    say("请选中正文手动复制。");
                  }
                }}
              >
                {t("复制正文")}
              </button>
            </div>
            <details>
              <summary>{t("历史手稿 · " + history.length)}</summary>
              {!!history.length && (
                <button
                  onClick={() => {
                    if (confirm(t("清空本浏览器中的所有历史手稿？"))) {
                      localStorage.removeItem(storage);
                      keep([]);
                      say("历史已清空。");
                    }
                  }}
                >
                  {t("清空本机手稿历史")}
                </button>
              )}
              {history.map((v, n) => (
                <p key={n}>
                  <button
                    onClick={() => {
                      if (
                        body &&
                        body !== v.body &&
                        !confirm(t("替换当前手稿？未存的修改会丢失。"))
                      )
                        return;
                      write(v.body);
                      name(v.title);
                      sign(v.name);
                    }}
                  >
                    {v.title || v.body.slice(0, 10)} ·{" "}
                    {new Date(v.time).toLocaleString()}
                  </button>
                </p>
              ))}
            </details>
            <Prosody body={body} />
            <Export />
            <button
              onClick={() => {
                const svg = document.querySelector(".print50 svg");
                if (!svg) return;
                const a = document.createElement("a");
                const pic = svg.cloneNode(true) as SVGElement;
                pic.setAttribute("width", "1680");
                pic.setAttribute("height", "816");
                a.href = URL.createObjectURL(
                  new Blob([new XMLSerializer().serializeToString(pic)], {
                    type: "image/svg+xml",
                  }),
                );
                a.download = images[i][0] + ".svg";
                a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 30000);
              }}
            >
              {t("保存本景矢量画")}
            </button>
          </div>
        )}
      </div>
      {tab === 2 && (
        <section className="print50">
          <div className={"leaf " + (vertical ? "upright" : "")}>
            <h2>{title}</h2>
            <p>{body}</p>
            {pen && <span className="seal50">{pen}</span>}
          </div>
          <Ink index={i} />
        </section>
      )}
    </div>
  );
}

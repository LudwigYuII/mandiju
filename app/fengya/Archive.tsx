"use client";
import { useEffect, useState, useRef } from "react";
import { simple, useT } from "../pastimes/hall/words";
import { images } from "./atlas";
type Result = {
  ref: string;
  stats: number[];
  total: number;
  profiles: number;
  bios: [number, string, string][];
  rows: [string, string, string, string][];
};
const labels = ["唐诗", "宋诗", "宋词"];
const paths = ["全唐诗/poet.tang.", "全唐诗/poet.song.", "宋词/ci.song."];
export default function Archive({
  seed,
  slug,
  user,
  draft,
  visit,
  compose,
}: {
  seed: string;
  slug: string;
  user: string;
  draft: (s: string) => void;
  visit: (i: number) => void;
  compose: (s: string) => void;
}) {
  const t = useT(),
    anchor = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState(seed),
    [q, set] = useState(seed),
    [author, by] = useState(""),
    [kind, limit] = useState(""),
    [page, at] = useState(0),
    [id, read] = useState(slug);
  const [pair, compare] = useState(false);
  const [data, load] = useState<Result | null>(null),
    [note, say] = useState(""),
    [raw, original] = useState(false),
    [attempt, retry] = useState(0);
  const [history, save] = useState<string[][]>([]),
    storage = "canghai55:" + user;
  useEffect(() => {
    try {
      save(JSON.parse(localStorage.getItem(storage) || "[]"));
    } catch {}
  }, [storage]);
  const uri =
    "/api/canghai?" +
    new URLSearchParams({
      q,
      kind,
      author,
      p: String(page),
      id,
      pair: pair ? "su" : "",
    });
  useEffect(() => {
    const controller = new AbortController();
    load(null);
    say("");
    fetch(uri, { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((r) => {
        if (!controller.signal.aborted) load(r);
      })
      .catch(() => {
        if (!controller.signal.aborted) say("分卷暂时未能打开，可先读选本。");
      });
    return () => controller.abort();
  }, [uri, attempt]);
  function start(term: string, writer = "", category = "", work = "") {
    compare(false);
    setQuery(term);
    set(term);
    by(writer);
    limit(category);
    at(0);
    read(work);
    anchor.current?.scrollIntoView({ block: "start" });
  }
  function compareSu() {
    start("");
    compare(true);
  }
  function mark(entry: string[]) {
    const next = history.some((r) => r[0] === entry[0])
      ? history.filter((r) => r[0] !== entry[0])
      : [entry, ...history].slice(0, 100);
    try {
      localStorage.setItem(storage, JSON.stringify(next));
      save(next);
      say("");
    } catch {
      say("本机无法保存书签。");
    }
  }
  const convert = (s: string) => (raw ? s : t(simple(s)));
  return (
    <div className="archive55" ref={anchor}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          start(query.trim(), author, kind);
        }}
      >
        <div className="seek55">
          <input
            type="search"
            aria-label={t("查唐宋诗词")}
            placeholder={t("篇名、作者、别号或诗句")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            maxLength={64}
          />
          <button className="primary">{t("查找")}</button>
        </div>
      </form>
      <div className="ribbon">
        {["", "t", "s", "c"].map((v, i) => (
          <button
            key={v}
            aria-pressed={kind === v}
            onClick={() => start(query, author, v)}
          >
            {t(i ? labels[i - 1] : "三集")}
          </button>
        ))}
        <button aria-pressed={raw} onClick={() => original(!raw)}>
          {t("底本文字")}
        </button>
      </div>
      {author && (
        <button onClick={() => start(q, "", kind)}>
          {t("作者 · " + simple(author))} ×
        </button>
      )}
      {id && <button onClick={() => start("")}>{t("回到全库")}</button>}
      <details>
        <summary>{t("本机书签 · " + history.length + " / 100")}</summary>
        {history.map(([code, a, title]) => (
          <button key={code} onClick={() => start("", "", "", code)}>
            {convert(a + " · " + title)}
          </button>
        ))}
      </details>
      {!author && !id && (
        <div className="ribbon">
          {["李白", "杜甫", "王维", "苏轼", "李清照", "水调歌头", "明月"].map(
            (x) => (
              <button key={x} onClick={() => start(x)}>
                {t(x)}
              </button>
            ),
          )}
        </div>
      )}
      {pair ? (
        <aside className="bio55">
          <h3>{t("雪泥鸿爪 · 兄弟对读")}</h3>
          <p>
            {t(
              "先读苏辙的「共道长途怕雪泥」，再看苏轼如何把雪泥里的足迹写成对人生的追问。",
            )}
          </p>
          <button onClick={() => start("")}>{t("回到全库")}</button>
        </aside>
      ) : (
        !id &&
        !q &&
        !author &&
        !kind && (
          <button onClick={compareSu}>
            {t("本期对读 · 苏轼与苏辙的两首渑池诗")} →
          </button>
        )
      )}
      <div aria-live="polite">
        {note && (
          <p>
            {t(note)}
            <button onClick={() => retry(attempt + 1)}>{t("重试")}</button>
          </p>
        )}
        {!data && !note && <p>{t("正在展卷…")}</p>}
      </div>
      {data && (
        <>
          <small>
            {t(
              data.stats
                .map((n, i) => labels[i] + " " + n.toLocaleString("en-US"))
                .join(" · ") +
                " · 小传 " +
                data.profiles.toLocaleString("en-US"),
            )}
          </small>
          <details>
            <summary>{t("底本、异文与收录说明")}</summary>
            <p>
              {t(
                "据 chinese-poetry 所收唐诗、宋诗、宋词分卷整理，保留来源署名。含残篇、佚句、同名作者及异文。按集别、作者、篇名与去标点正文去重，不计作独立完整篇数。默认随界面转换简繁，引用前可切回底本文字核对。",
              )}
            </p>
            <a
              href={
                "https://github.com/chinese-poetry/chinese-poetry/tree/" +
                data.ref
              }
            >
              chinese-poetry ↗
            </a>
            <a href="/poetry-license.txt">MIT · JackeyGao</a>
          </details>
          {data.bios.map(([n, a, bio], i) => (
            <details key={i} className="bio55">
              <summary>{t(labels[n] + " · " + a + "小传")}</summary>
              <p>{convert(bio)}</p>
              <a
                href={
                  "https://github.com/chinese-poetry/chinese-poetry/blob/" +
                  data.ref +
                  "/全唐诗/authors." +
                  (n ? "song" : "tang") +
                  ".json"
                }
              >
                {t("小传底本")} ↗
              </a>
            </details>
          ))}
          <p role="status">
            {t(
              data.total
                ? "找到 " +
                    data.total +
                    " 条　·　第 " +
                    (page + 1) +
                    " / " +
                    Math.ceil(data.total / 8) +
                    " 页"
                : "未找到。可去掉标点、缩短诗句或换一个集别。",
            )}
          </p>
          {data.rows.map(([key, writer, title, body]) => {
            const k = "tsc".indexOf(key[0]),
              [n, j] = key.slice(1).split("-");
            const text = convert(body),
              lines = text.split("\n"),
              short = lines.length <= 5 && text.length < 150;
            const normalized = simple(body);
            const related = images
              .map((m, i) => [m, i] as const)
              .filter(([m]) => normalized.includes(m[1]))
              .slice(0, 3);
            const cite = "　——" + convert(writer + "《" + title + "》");
            return (
              <article key={key}>
                <small>
                  {t(labels[k])}　
                  <button onClick={() => start("", writer)}>
                    {convert(writer)} ↗
                  </button>
                </small>
                <h3>{convert(title)}</h3>
                {key === "t8000-118" && (
                  <small>
                    {t(
                      "此本作「床前看月光」「举头望山月」。可切换底本文字查看原字形。",
                    )}
                  </small>
                )}
                {key === "s47000-755" && (
                  <aside className="bio55">
                    <p>
                      {t("底本题作「怀黾池寄子瞻兄」，也可用「渑池」检索。")}
                    </p>
                    {!pair && (
                      <button onClick={compareSu}>{t("并读苏轼的和诗")}</button>
                    )}
                  </aside>
                )}
                {key === "s44000-231" && (
                  <aside className="bio55">
                    <strong>{t("雪泥鸿爪")}</strong>
                    <p>
                      {t(
                        "鸿雁在雪地留下爪印，飞走以后，谁还知道它去了哪里？苏轼用这个比方答弟弟苏辙，写行踪难定，也写兄弟记得同一处旧地。",
                      )}
                    </p>
                    {!pair && (
                      <button onClick={compareSu}>{t("并读子由原诗")}</button>
                    )}
                    <button onClick={() => start("雪泥")}>
                      {t("查看雪泥在别处的用法")}
                    </button>
                  </aside>
                )}
                {short ? (
                  <p>{text}</p>
                ) : (
                  <details open={!!id}>
                    <summary>
                      {lines[0].slice(0, 45)}…　{t("展开原文")}
                    </summary>
                    <p>{text}</p>
                  </details>
                )}
                <div className="ribbon">
                  <button
                    aria-pressed={history.some((r) => r[0] === key)}
                    onClick={() => mark([key, writer, title])}
                  >
                    {t(history.some((r) => r[0] === key) ? "撤签" : "夹书签")}
                  </button>
                  <button onClick={() => draft(lines[0] + cite)}>
                    {t("摘首句")}
                  </button>
                  <button onClick={() => compose(convert(title))}>
                    {t("仿作")}
                  </button>
                  <a href={"/write?poem=" + key}>{t("引句写信")}</a>
                  <a href={"/fengya?poem=" + key}>{t("单篇")}</a>
                </div>
                <details>
                  <summary>{t("逐句摘录 · 同题与出处")}</summary>
                  <div className="ribbon">
                    {related.map(([m, i]) => (
                      <button key={i} onClick={() => visit(i)}>
                        {t("入画 · " + m[0])}
                      </button>
                    ))}
                    <button onClick={() => start(title, "", "tsc"[k])}>
                      {t(k === 2 ? "同词牌" : "同题")}
                    </button>
                    {simple(writer) === "苏轼" && (
                      <a href="/pastimes/hall#su">{t("故人游 · 东坡篇")}</a>
                    )}
                    <a href="/pastimes/hall#ink">{t("练习辨墨")}</a>
                  </div>
                  <a
                    href={
                      "https://github.com/chinese-poetry/chinese-poetry/blob/" +
                      data.ref +
                      "/" +
                      paths[k] +
                      n +
                      ".json"
                    }
                  >
                    {t("分卷 " + n + " · 第 " + (+j + 1) + " 条")} ↗
                  </a>
                  <p>
                    <small>{t("点一句，连同作者和篇名摘入当前手稿。")}</small>
                  </p>
                  {lines.map((line, l) => (
                    <div key={l}>
                      <button onClick={() => draft(line + cite)}>{line}</button>
                    </div>
                  ))}
                </details>
              </article>
            );
          })}
          <div className="ribbon">
            {[-1, 1].map((d) => (
              <button
                key={d}
                disabled={page + d < 0 || (page + d) * 8 >= data.total}
                onClick={() => {
                  at(page + d);
                  anchor.current?.scrollIntoView({ block: "start" });
                }}
              >
                {t(d < 0 ? "上一页" : "下一页")}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

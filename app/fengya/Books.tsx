import { useEffect, useMemo, useState } from "react";
import { simple, useT } from "../pastimes/hall/words";
import { lore } from "./lore";
const names = ["论语", "孟子", "大学", "中庸", "诗经", "楚辞", "幽梦影"];
type Library = {
  sections: [string, string[]][][];
  books: string[];
  corpus: string;
};
const clean = (x: string) => simple(x).replace(/[\s\p{P}]/gu, "");
export default function Books({
  start,
  draft,
  search,
}: {
  start: boolean;
  draft: (text: string) => void;
  search: (q: string) => void;
}) {
  const t = useT(),
    [data, set] = useState<Library>(),
    [fail, error] = useState(false),
    [trial, retry] = useState(0);
  const [book, choose] = useState(-1),
    [chapter, open] = useState(-1),
    [word, find] = useState(""),
    [raw, toggle] = useState(false),
    [page, turn] = useState(0),
    [topics, mode] = useState(start),
    [focus, mark] = useState(-1);
  useEffect(() => {
    const controller = new AbortController();
    error(false);
    fetch("/hanmo/texts.json", { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then(set)
      .catch(() => {
        if (!controller.signal.aborted) error(true);
      });
    return () => controller.abort();
  }, [trial]);
  const all = useMemo(
    () =>
      data?.sections.flatMap((b, i) =>
        b.flatMap(([title, text], j) =>
          text.map((body, k) => ({
            i,
            j,
            k,
            title,
            body,
            line: clean(body),
            key: clean(names[i] + title + body),
          })),
        ),
      ) ?? [],
    [data],
  );
  const terms = word.trim().split(/\s+/).map(clean);
  const matches = useMemo(
    () =>
      lore.map(([title, quote, note]) => {
        const key = clean(quote);
        return {
          title,
          quote,
          note,
          hit: all.find((x) => x.line.includes(key)),
        };
      }),
    [all],
  );
  const entries = matches.filter((m) =>
    terms.every((s) => clean(m.title + m.quote + m.note).includes(s)),
  );
  const results = all.filter(
    (r) =>
      (book < 0 || book === r.i) &&
      (chapter < 0 || chapter === r.j) &&
      terms.every((s) => r.key.includes(s)),
  );
  const render = (s: string) => (raw ? s : t(simple(s)));
  function go(p: number) {
    turn(p);
    document.getElementById("read56")?.scrollIntoView({ block: "start" });
  }
  function section(i: number, j = -1, k = 0) {
    choose(i);
    open(j);
    find("");
    mode(false);
    mark(k);
    go(Math.floor(k / 10));
  }
  function change(v: boolean) {
    mode(v);
    find("");
    choose(-1);
    open(-1);
    mark(-1);
    go(0);
  }
  if (!data)
    return (
      <p role="status">
        {t(fail ? "暂时无法展卷。" : "正在展卷…")}
        {fail && <button onClick={() => retry(trial + 1)}>{t("重试")}</button>}
      </p>
    );
  const total = topics ? entries.length : results.length;
  return (
    <section id="read56">
      <h1>{t("古籍与典故")}</h1>
      <div className="ribbon">
        <button aria-pressed={!topics} onClick={() => change(false)}>
          {t("古籍七种")}
        </button>
        <button aria-pressed={topics} onClick={() => change(true)}>
          {t("用典与意象")}
        </button>
        <button aria-pressed={raw} onClick={() => toggle(!raw)}>
          {t("底本文字")}
        </button>
      </div>
      {!topics && (
        <>
          <div className="ribbon">
            {names.map((name, i) => (
              <button
                key={i}
                aria-pressed={book === i}
                onClick={() => section(book === i ? -1 : i)}
              >
                {t(name)}
              </button>
            ))}
          </div>
          {book >= 0 && (
            <select
              value={chapter}
              aria-label={t("选篇")}
              onChange={(e) => section(book, +e.target.value)}
            >
              <option value={-1}>{t("全书")}</option>
              {data.sections[book].map(([name], j) => (
                <option key={j} value={j}>
                  {render(name)}
                </option>
              ))}
            </select>
          )}
        </>
      )}
      <input
        type="search"
        aria-label={t("古籍检索")}
        placeholder={t(
          topics ? "查典故、意象和含义" : "在所选范围查篇名、原句",
        )}
        value={word}
        maxLength={60}
        onChange={(e) => {
          find(e.target.value);
          turn(0);
          mark(-1);
        }}
      />
      <small role="status">
        {t(
          total
            ? total +
                (topics ? " 条" : " 段") +
                " · " +
                (page + 1) +
                " / " +
                Math.ceil(total / 10)
            : "未找到，可换一个词或切回全书。",
        )}
      </small>
      {topics
        ? entries
            .slice(page * 10, page * 10 + 10)
            .map(({ title, quote, note, hit }) => (
              <article key={title}>
                <h3>{t(title)}</h3>
                <p>{t(note)}</p>
                {hit && (
                  <>
                    <p>{render(hit.body)}</p>
                    <small>{render(names[hit.i] + " · " + hit.title)}</small>
                    <div className="ribbon">
                      <button onClick={() => section(hit.i, hit.j, hit.k)}>
                        {t("读上下文")}
                      </button>
                      <button
                        onClick={() =>
                          draft(
                            render(hit.body + "　——《" + names[hit.i] + "》"),
                          )
                        }
                      >
                        {t("摘入手稿")}
                      </button>
                      <button onClick={() => search(title)}>
                        {t("查唐宋用例")}
                      </button>
                    </div>
                  </>
                )}
              </article>
            ))
        : results
            .slice(page * 10, page * 10 + 10)
            .map(({ i, j, k, title, body }) => (
              <article
                className={focus === k && chapter === j ? "spot56" : ""}
                key={[i, j, k].join("-")}
              >
                <small>
                  {render(names[i] + " · " + title)}　
                  {t("第 " + (k + 1) + " 段")}
                </small>
                <p>{render(body)}</p>
                <div className="ribbon">
                  <button
                    onClick={() =>
                      draft(render(body + "　——《" + names[i] + "》" + title))
                    }
                  >
                    {t("摘入手稿")}
                  </button>
                  {(chapter < 0 || word) && (
                    <button onClick={() => section(i, j, k)}>
                      {t("读上下文")}
                    </button>
                  )}
                  <a
                    target="_blank"
                    rel="noreferrer"
                    href={
                      "https://github.com/" +
                      data.corpus.split("/").slice(0, 2).join("/") +
                      "/blob/" +
                      data.corpus.split("/")[2] +
                      "/" +
                      data.books[i]
                    }
                  >
                    {t("底本")} ↗
                  </a>
                </div>
              </article>
            ))}
      <div className="ribbon">
        <button disabled={!page} onClick={() => go(page - 1)}>
          {t("上一页")}
        </button>
        <button
          disabled={(page + 1) * 10 >= total}
          onClick={() => go(page + 1)}
        >
          {t("下一页")}
        </button>
      </div>
      <small>
        {t("段落依所用电子底本划分。典故释义为本站导读，引用请核对原文。")}
      </small>
      <a href="/poetry-license.txt">chinese-poetry · MIT</a>
    </section>
  );
}

import sounds from "./sounds.json";
import { useEffect, useMemo, useState } from "react";
import { simple, useT } from "../pastimes/hall/words";
import { dictionary, poems, scan, type Pattern, type Group } from "./meter";
const modern: Group[] = Object.entries(sounds).map(([s, v]) => [s, s[0], v]);
function useBook<T>(path: string, active: boolean) {
  const [data, set] = useState<T>(),
    [failed, fail] = useState(false),
    [trial, retry] = useState(0);
  useEffect(() => {
    if (!active || data) return;
    const ctrl = new AbortController();
    fail(false);
    fetch("/hanmo/" + path + ".json", { signal: ctrl.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then(set)
      .catch(() => {
        if (!ctrl.signal.aborted) fail(true);
      });
    return () => ctrl.abort();
  }, [active, data, path, trial]);
  const t = useT();
  return {
    data,
    notice: !data && active && (
      <p role="status">
        {failed ? (
          <button onClick={() => retry(trial + 1)}>
            {t("未能载入，点此重试")}
          </button>
        ) : (
          t("正在展卷…")
        )}
      </p>
    ),
  };
}
export default function Prosody({ body }: { body: string }) {
  const t = useT(),
    [mode, set] = useState(0),
    [source, select] = useState("new"),
    [term, find] = useState("忆江南"),
    [index, pick] = useState(0),
    [word, look] = useState("春"),
    [group, browse] = useState(""),
    [choices, decide] = useState<Record<string, string>>({});
  const rhymes = useBook<Record<string, Group[]>>("rhyme", source !== "new"),
    tunes = useBook<Pattern[]>("patterns", mode === 2);
  const groups = source === "new" ? modern : rhymes.data?.[source];
  const dict = useMemo(() => dictionary(groups || []), [groups]);
  const options = useMemo(
    () =>
      mode === 1
        ? poems
        : mode === 2
          ? tunes.data?.filter(([name, author]) =>
              simple(term.trim())
                .split(/\s+/)
                .every((x) => simple(name + " " + author).includes(x)),
            ) || []
          : [],
    [term, mode, tunes.data],
  );
  const pattern = options[index];
  function change(s: string) {
    select(s);
    decide({});
    browse("");
  }
  function search(s: string) {
    find(s);
    pick(0);
  }
  const lines = simple(body.slice(0, 800))
    .split(/[，。！？；、,.!?;：:\n]+/)
    .map((x) => x.replace(/[^一-鿿]/g, ""))
    .filter(Boolean)
    .slice(0, 60);
  const rows = scan(lines, dict, pattern, choices),
    matches = dict.get(simple(word.trim())[0]) || [];
  const selected = groups?.find((g) => g[0] === group) ?? matches[0];
  return (
    <section className="meter56">
      <h3>{t("格律笺")}</h3>
      <div className="ribbon">
        {["自由写作", "近体诗", "填词"].map((s, i) => (
          <button
            key={s}
            aria-pressed={mode === i}
            onClick={() => {
              if (mode !== i) {
                set(i);
                pick(0);
                change(["new", "ps", "cl"][i]);
              }
            }}
          >
            {t(s)}
          </button>
        ))}
      </div>
      {mode === 2 && (
        <>
          <input
            aria-label={t("查词牌")}
            placeholder={t("输入词牌或作者，留空看全部")}
            value={term}
            maxLength={40}
            onChange={(e) => search(e.target.value)}
          />
          <div className="ribbon">
            {["忆江南", "如梦令", "浣溪沙", "水调歌头"].map((s) => (
              <button key={s} onClick={() => search(s)}>
                {t(s)}
              </button>
            ))}
          </div>
          {tunes.notice}
          {tunes.data && (
            <small role="status">
              {t(
                options.length
                  ? options.length + " 种谱式"
                  : "未找到，试试只输入词牌中的两个字。",
              )}
            </small>
          )}
        </>
      )}
      {pattern && (
        <>
          <select
            aria-label={t("选格式")}
            value={index}
            onChange={(e) => pick(+e.target.value)}
          >
            {options.map(([name, author, desc], i) => (
              <option key={i} value={i}>
                {t([name, author, desc].filter(Boolean).join(" · "))}
              </option>
            ))}
          </select>
          <p>
            {t(pattern.slice(0, 3).filter(Boolean).join(" · "))}
            {mode === 2 && (
              <a
                target="_blank"
                rel="noreferrer"
                href={"/fengya?q=" + encodeURIComponent(pattern[0])}
              >
                {t("读同调")} ↗
              </a>
            )}
          </p>
          <div className="score56">
            {pattern[3].map(([s, end], i) => (
              <span key={i}>
                {t(s)} <small>{t(end)}</small>
              </span>
            ))}
          </div>
          <p>
            {t(
              "已写 " +
                lines.length +
                " / " +
                pattern[3].length +
                " 句段。按标点或换行分句，谱中「读」处也请断开。",
            )}
          </p>
        </>
      )}
      <div className="ribbon">
        <label>
          {t("依韵书　")}
          <select
            aria-label={t("韵书")}
            value={source}
            onChange={(e) => change(e.target.value)}
          >
            <option value="new">{t("中华新韵 · 今音")}</option>
            <option value="ps">{t("平水韵 · 106 部")}</option>
            <option value="cl">{t("词林正韵 · 19 部")}</option>
          </select>
        </label>
      </div>
      {rhymes.notice}
      <small>
        {t(
          "只看前 800 字、60 句段。下划线提示与谱不同，中为可平可仄，问号为未收。今音取常读音，古韵可点字下方选韵部。变格、拗救、换韵与叠句请自校。",
        )}
      </small>
      {groups &&
        rows.map(({ row, mismatch }, i) => {
          const ref = pattern?.[3][i],
            foot = row.at(-1)?.one;
          return (
            <article key={i}>
              <div className="chars56">
                {row.map(({ c, key, options, one, wrong, tone }, j) => (
                  <span key={key}>
                    {t(c)}
                    {options.length > 1 ? (
                      <select
                        className={wrong ? "diff56" : ""}
                        aria-label={t(
                          "第" + (i + 1) + "句第" + (j + 1) + "字" + c + "选韵",
                        )}
                        value={one?.[0] || ""}
                        onChange={(e) =>
                          decide({ ...choices, [key]: e.target.value })
                        }
                      >
                        <option value="">{t(tone)}</option>
                        {options.map(([n, s]) => (
                          <option key={n} value={n}>
                            {t(s + " · " + n)}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <small className={wrong ? "diff56" : ""}>{tone}</small>
                    )}
                  </span>
                ))}
              </div>
              <small>
                {t(
                  [
                    ref ? ref.join(" · ") : pattern ? "谱外" : "",
                    ref && ref[0].length !== row.length
                      ? "应为 " + ref[0].length + " 字"
                      : "",
                    foot?.[0] || "韵脚待查",
                    mismatch ? "与前面已定韵脚不同" : "",
                  ]
                    .filter(Boolean)
                    .join("　"),
                )}
              </small>
            </article>
          );
        })}
      <details>
        <summary>{t("查同韵字与对仗")}</summary>
        <input
          aria-label={t("查一个字")}
          value={word}
          maxLength={1}
          onChange={(e) => {
            look(e.target.value);
            browse("");
          }}
        />
        <div className="ribbon">
          {matches.map(([n]) => (
            <button
              key={n}
              aria-pressed={selected?.[0] === n}
              onClick={() => browse(n)}
            >
              {t(n)}
            </button>
          ))}
          {word && !matches.length && t("暂未收录")}
        </div>
        <select
          aria-label={t("浏览韵部")}
          value={selected?.[0] || ""}
          onChange={(e) => browse(e.target.value)}
        >
          <option disabled value="">
            {t("选择韵部")}
          </option>
          {groups?.map(([n]) => (
            <option key={n} value={n}>
              {t(n)}
            </option>
          ))}
        </select>
        <p className="bank56">{selected ? t(selected[2]) : ""}</p>
        <p>{t("山 ↔ 水　松 ↔ 竹　孤帆 ↔ 远树　落日 ↔ 浮云　故国 ↔ 他乡")}</p>
        {lines
          .slice(0, 8)
          .map((x, i) =>
            i % 2 ? (
              <p key={i}>
                {t(
                  "第" +
                    i +
                    "、" +
                    (i + 1) +
                    "句 · " +
                    (x.length === lines[i - 1].length
                      ? "等长，逐字对看词性"
                      : "句长不齐"),
                )}
              </p>
            ) : null,
          )}
      </details>
      <a href="/hanmo/NOTICE.txt" target="_blank" rel="noreferrer">
        {t("韵书与词谱来源")} ↗
      </a>
    </section>
  );
}

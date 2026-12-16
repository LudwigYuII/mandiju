"use client";
import { useState, useEffect, useRef } from "react";
import { useT } from "../pastimes/hall/words";
import { useSound } from "../pastimes/hall/Garden";
import { Ink } from "../fengya/Ink";
import { images } from "../fengya/atlas";
import { tea, teas, cups } from "./tea";
const scents = ["沉香", "檀香", "梅花", "桂花", "橘皮", "松针"];
const notes = [
  "深木微甜",
  "温润绵长",
  "清冷疏淡",
  "花香甜润",
  "明亮微苦",
  "清冽带风",
];
export default function Life({
  initial,
  code,
  pen,
  user,
  term,
  caption,
  seats,
}: {
  initial: number;
  code: string;
  pen: string;
  user: string;
  term: string;
  caption: string;
  seats: string[];
}) {
  const t = useT(),
    sound = useSound(),
    [tab, go] = useState(Math.max(initial, 0)),
    [msg, say] = useState(""),
    [stock, save] = useState<string[]>([]),
    key = "life60:" + user;
  const [poem, write] = useState(""),
    [seal, carve] = useState(pen.slice(0, 4) || "闲章"),
    [red, reverse] = useState(true),
    [scene, pick] = useState(0),
    [x, shift] = useState(385),
    [y, rise] = useState(24),
    art = useRef<SVGSVGElement>(null);
  const [base, choose] = useState(0),
    [top, blend] = useState(3),
    [ratio, mix] = useState(3),
    [burn, light] = useState(false);
  const [leaf, select] = useState(tea(code)?.i ?? 0),
    [cup, serve] = useState(tea(code)?.j ?? 0),
    [step, next] = useState(0);
  useEffect(() => {
    try {
      const data = JSON.parse(localStorage.getItem(key) || "[]");
      if (Array.isArray(data)) save(data.filter((v) => typeof v === "string"));
    } catch {
      say("无法读取本机收藏");
    }
  }, [key]);
  function keep(value: string) {
    if (stock.length >= 60 && !stock.includes(value))
      return say("收藏已满，请先移除一件。");
    try {
      const list = stock.includes(value)
        ? stock.filter((s) => s !== value)
        : [value, ...stock].slice(0, 60);
      localStorage.setItem(key, JSON.stringify(list));
      save(list);
      say(list.includes(value) ? "已存入本机收藏" : "已移除");
    } catch {
      say("本机存储不可用");
    }
  }
  function collect(s: string) {
    return (
      <button aria-pressed={stock.includes(s)} onClick={() => keep(s)}>
        {t(stock.includes(s) ? "移出收藏" : "收入收藏")}
      </button>
    );
  }
  const allLines = poem.split("\n").flatMap((v) => v.match(/.{1,9}/gu) || [""]);
  const lines = allLines.slice(0, 6);
  const words = Array.from(seal).slice(0, 4);
  const recipe = base + "-" + top + "-" + ratio;
  function download(stamp = false) {
    if (!art.current) return;
    const copy = art.current.cloneNode(true) as SVGSVGElement;
    if (stamp) {
      copy
        .querySelectorAll(":scope > :not(.stamp60)")
        .forEach((el) => el.remove());
      copy.setAttribute("viewBox", "0 0 24 24");
      copy.querySelector(".stamp60")?.removeAttribute("transform");
    }
    copy.setAttribute("width", stamp ? "480" : "1680");
    copy.setAttribute("height", stamp ? "480" : "816");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([new XMLSerializer().serializeToString(copy)], {
        type: "image/svg+xml",
      }),
    );
    link.download = stamp ? "闲章.svg" : "题画.svg";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 20000);
  }
  return (
    <div className="life60">
      <a href="/">{t("← 回园")}</a>
      <h1>{t("园中闲事")}</h1>
      <nav className="bar60">
        {["制印题画", "焚香", "品茗", "岁时"].map((s, i) => (
          <button
            aria-pressed={tab === i}
            key={s}
            onClick={() => {
              go(i);
              say("");
            }}
          >
            {t(s)}
          </button>
        ))}
      </nav>
      {tab === 0 && (
        <>
          <svg
            ref={art}
            viewBox="0 0 420 204"
            aria-label={t("题画预览")}
            style={{ width: "100%" }}
            fontFamily="serif"
          >
            <rect width="420" height="204" fill="#eee6d4" />
            <Ink index={scene} />
            {lines.map((line, i) => (
              <text
                key={i}
                fill="#202820"
                fontSize="13"
                writingMode="vertical-rl"
                x={x - 18 * i}
                y={y}
              >
                {line}
              </text>
            ))}
            <g
              className="stamp60"
              transform={
                "translate(" +
                (x - 18 * lines.length - 11) +
                " " +
                (y + 8) +
                ")"
              }
            >
              <rect
                x="1"
                y="1"
                width="22"
                height="22"
                rx="2"
                stroke="#9f3324"
                strokeWidth="1.5"
                fill={red ? "#9f3324" : "#f8ecd4"}
              />
              {words.map((w, i) => (
                <text
                  key={i}
                  x={words.length < 3 ? 12 : i < 2 ? 17 : 7}
                  y={words.length === 1 ? 18 : i % 2 ? 20 : 11}
                  textAnchor="middle"
                  fontSize={words.length === 1 ? 17 : 10}
                  fill={red ? "#fff1d4" : "#9f3324"}
                >
                  {w}
                </text>
              ))}
            </g>
          </svg>
          <div className="bar60">
            <select
              aria-label={t("画景")}
              value={scene}
              onChange={(e) => pick(+e.target.value)}
            >
              {images.map(([name], i) => (
                <option key={i} value={i}>
                  {t(name)}
                </option>
              ))}
            </select>
            <input
              aria-label={t("印文")}
              value={seal}
              maxLength={4}
              onChange={(e) => carve(e.target.value)}
              size={6}
            />
            <button onClick={() => reverse(!red)}>
              {t(red ? "改朱文" : "改白文")}
            </button>
            <button
              disabled={!seal}
              onClick={() => keep("印" + Number(red) + seal)}
            >
              {t(
                stock.includes("印" + Number(red) + seal)
                  ? "移除印章"
                  : "收藏印章",
              )}
            </button>
          </div>
          <div className="bar60">
            {stock
              .filter((s) => s.startsWith("印"))
              .map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    carve(s.slice(2));
                    reverse(s[1] === "1");
                  }}
                >
                  {s.slice(2)}
                </button>
              ))}
          </div>
          <textarea
            placeholder={t("题诗与落款，每列九字，最多六列")}
            value={poem}
            maxLength={54}
            onChange={(e) => write(e.target.value)}
          />
          <div className="bar60">
            <label>
              {t("左右")}
              <input
                type="range"
                min="125"
                max="404"
                value={x}
                onChange={(e) => shift(+e.target.value)}
              />
            </label>
            <label>
              {t("高低")}
              <input
                type="range"
                min="10"
                max="68"
                value={y}
                onChange={(e) => rise(+e.target.value)}
              />
            </label>
            <button disabled={!seal} onClick={() => download(true)}>
              {t("导出印章")}
            </button>
            {allLines.length > 6 && (
              <p role="alert">{t("已超过六列，请减少换行或字数后再导出。")}</p>
            )}
            <button disabled={allLines.length > 6} onClick={() => download()}>
              {t("导出题画")}
            </button>
          </div>
        </>
      )}
      {tab === 1 && (
        <>
          <div className="bowl60">
            <svg viewBox="0 0 360 160" width="100%">
              {burn &&
                [0, 1, 2].map((i) => (
                  <path
                    key={i}
                    className="smoke60"
                    transform={"translate(" + i * 5 + " 0)"}
                    d="M174 99 Q196 77 174 63 T183 27 T165 -8"
                    fill="none"
                    stroke="#ffeccc"
                    strokeWidth="3"
                    style={{ animationDelay: -i * 1.3 + "s" }}
                  />
                ))}
              <path
                d="M139 102Q119 81 129 78L143 92H217L231 78Q241 81 221 102Q230 122 204 132L208 140H198L193 134H167L162 140H152L156 132Q130 122 139 102"
                fill="#b99b67"
                stroke="#f8d79d"
              />
              <ellipse cx="180" cy="95" rx="40" ry="6" fill="#554437" />
              <ellipse
                cx="180"
                cy="95"
                rx="8"
                ry="2"
                fill={burn ? "#ff8850" : "#817154"}
              />
            </svg>
          </div>
          <div className="bar60">
            {[base, top].map((s, i) => (
              <select
                key={i}
                aria-label={t(i ? "辅香" : "主香")}
                value={s}
                onChange={(e) => (i ? blend : choose)(+e.target.value)}
              >
                {scents.map((v, j) => (
                  <option key={v} value={j}>
                    {t(v)}
                  </option>
                ))}
              </select>
            ))}
            <label>
              {ratio} ∶ {6 - ratio}{" "}
              <input
                type="range"
                min="1"
                max="5"
                value={ratio}
                onChange={(e) => mix(+e.target.value)}
              />
            </label>
          </div>
          <p>
            {t(
              notes[ratio >= 3 ? base : top] +
                " · " +
                notes[ratio >= 3 ? top : base],
            )}
          </p>
          <div className="bar60">
            <button onClick={() => light(!burn)}>
              {t(burn ? "熄香" : "点香")}
            </button>
            {collect(recipe)}
          </div>
          <div className="bar60">
            {stock
              .filter((s) => /^[0-5]-[0-5]-[1-5]$/.test(s))
              .map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    choose(+s[0]);
                    blend(+s[2]);
                    mix(+s[4]);
                  }}
                >
                  {t(
                    scents[+s[0]] +
                      " · " +
                      scents[+s[2]] +
                      " " +
                      s[4] +
                      "/" +
                      (6 - +s[4]),
                  )}
                </button>
              ))}
          </div>
        </>
      )}
      {tab === 2 && (
        <>
          <div className="bowl60">
            <svg viewBox="0 0 360 160" width="100%">
              <ellipse cx="180" cy="133" rx="104" ry="12" fill="#162b26" />
              <g
                fill={["#a7c6ba", "#eee7da", "#af6546", "#332a22"][cup]}
                stroke="#dbbb86"
              >
                <path
                  d={
                    cup === 2
                      ? "M122 88Q70 38 82 96L123 119H235L272 48L228 74Q180 36 122 88"
                      : "M106 64Q123 119 154 122V132H206V122Q237 119 254 64Z"
                  }
                />
                {cup === 2 && (
                  <ellipse
                    cx="122"
                    cy="91"
                    rx="24"
                    ry="22"
                    fill="none"
                    strokeWidth="8"
                  />
                )}
                <ellipse cx="180" cy="64" rx={cup === 2 ? 51 : 74} ry="21" />
                {step > 0 && step < 4 && (
                  <ellipse
                    cx="180"
                    cy="66"
                    rx={cup === 2 ? 43 : 65}
                    ry="16"
                    fill={
                      step === 1
                        ? "#536834"
                        : [
                            "#b2b55d",
                            "#dec584",
                            "#9aab57",
                            "#ab6025",
                            "#b84119",
                            "#6c331b",
                          ][leaf]
                    }
                  />
                )}
                {cup === 1 && <path d="M130 35Q180 -3 230 35Z" />}
              </g>
            </svg>
          </div>
          <div className="bar60">
            {[teas, cups].map((arr, i) => (
              <div key={i}>
                <select
                  aria-label={t(i ? "茶器" : "茶叶")}
                  value={i ? cup : leaf}
                  onChange={(e) => {
                    (i ? serve : select)(+e.target.value);
                    next(0);
                  }}
                >
                  {arr.map((v, j) => (
                    <option key={v} value={j}>
                      {t(v)}
                    </option>
                  ))}
                </select>
                {collect(i ? cups[cup] : teas[leaf])}
              </div>
            ))}
          </div>
          <p>
            {t(
              [
                "择好茶与器，再取一撮茶。",
                "茶已入盏，等一注清泉。",
                "水色渐深，且闻茶香。",
                [
                  "豆香清鲜",
                  "毫香清甜",
                  "花果香轻盈",
                  "岩韵醇厚",
                  "蜜香绵长",
                  "陈香温润",
                ][leaf],
                "杯底留香。",
              ][step],
            )}
          </p>
          <div className="bar60">
            <button onClick={() => next((step + 1) % 5)}>
              {t(["投茶", "注水", "闻香", "饮尽", "再泡一盏"][step])}
            </button>
            <a href={"/gatherings/new?tea=" + leaf + cup}>
              {t("邀笔友同饮")} ↗
            </a>
          </div>
          <div className="bar60">
            {stock
              .filter((s) => teas.includes(s) || cups.includes(s))
              .map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    if (teas.includes(s)) select(teas.indexOf(s));
                    else serve(cups.indexOf(s));
                    next(0);
                  }}
                >
                  {t(s)}
                </button>
              ))}
          </div>
        </>
      )}
      {tab === 3 && (
        <>
          <h2>{t(term)}</h2>
          <p>{t(caption)}</p>
          <div className="bar60">
            {seats.map((id, i) => (
              <a key={id} href={"/gatherings/" + id}>
                {t("今日应节席 " + (i + 1))}
              </a>
            ))}
            <a href="/seasons">{t("岁时历")}</a>
            <a href="/gatherings">{t("赴雅集")}</a>
          </div>
          {!seats.length && (
            <p>{t("二十四节气当日开席，可先翻阅往期集序。")}</p>
          )}
        </>
      )}
      <p role="status">{t(msg)}</p>
      <label>
        {t("环境音　")}
        <select
          value={sound.mode}
          onChange={(e) => sound.change(+e.target.value)}
        >
          {sound.mode < 0 && <option value={-1}>{t("不可用")}</option>}
          {[0, 2, 3].map((x, i) => (
            <option key={x} value={x}>
              {t(["静音", "流水", "听雨"][i])}
            </option>
          ))}
        </select>
      </label>
      <p>
        <small>{t("印章、香方和茶器收藏仅保存在本机，合计最多六十件。")}</small>
      </p>
    </div>
  );
}

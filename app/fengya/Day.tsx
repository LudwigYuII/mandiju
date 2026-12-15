"use client";
import { useState, useEffect } from "react";
import { useSound } from "../pastimes/hall/Garden";
import { useT } from "../pastimes/hall/words";
import { Ink } from "./Ink";
import { images } from "./atlas";
export function Day({
  day,
  term,
  quote,
}: {
  day: string;
  term: string;
  quote: string[];
}) {
  const t = useT(),
    sound = useSound(),
    d = Math.floor(Date.parse(day) / 86400000),
    i = d % images.length,
    a = images[i],
    [hour, set] = useState(12),
    [weather, change] = useState("");
  useEffect(() => {
    const update = () => set(new Date().getHours());
    update();
    const timer = setInterval(update, 60000);
    return () => clearInterval(timer);
  }, []);
  const night = hour < 6 || hour >= 18,
    sky =
      weather ||
      (/雪|冬|寒/.test(term) && d % 3 === 0 ? "雪" : d % 4 === 1 ? "雨" : "晴");
  return (
    <section className="fy spread">
      <div>
        <small>
          {t(
            term +
              " · " +
              (night
                ? "夜深宜读旧信"
                : hour < 11
                  ? "晨起宜展卷"
                  : "午后宜落笔"),
          )}
        </small>
        <h2>{t("今日一诗")}</h2>
        <p style={{ fontSize: "1.22rem" }}>{t(quote[3])}</p>
        <a
          href={
            /^[ts]\d+-\d+$/.test(quote[0])
              ? "/fengya?poem=" + quote[0]
              : "/fengya?q=" + encodeURIComponent(quote[2])
          }
        >
          {t(quote[1] + "《" + quote[2] + "》")} ↗
        </a>
        <p>{t(a[5])}</p>
        <div className="ribbon">
          <a href={"/fengya?i=" + i}>{t("今日意象 · " + a[0])}</a>
          <a href="/pastimes/hall#su">{t("故人游 · 东坡篇")}</a>
        </div>
      </div>
      <div>
        <Ink index={i} night={night} sky={sky === "晴" ? "" : sky} />
        <div className="ribbon">
          <label>
            {t("窗景 ")}
            <select value={weather} onChange={(e) => change(e.target.value)}>
              {["", "晴", "雨", "雪"].map((s) => (
                <option value={s} key={s}>
                  {t(s || "随节气")}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("听景 ")}
            <select
              value={sound.mode}
              onChange={(e) => sound.change(+e.target.value)}
            >
              {sound.mode < 0 && <option value={-1}>{t("不可用")}</option>}
              {[0, 2, 3].map((x, j) => (
                <option key={x} value={x}>
                  {t(["静音", "流水", "听雨"][j])}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </section>
  );
}

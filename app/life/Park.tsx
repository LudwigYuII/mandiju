"use client";
import { useState, useEffect, useRef } from "react";
import { useT } from "../pastimes/hall/words";
export default function Park({
  study,
  month,
}: {
  study: string;
  month: number;
}) {
  const t = useT(),
    [hour, time] = useState(11),
    [weather, set] = useState(0),
    [still, pause] = useState(true),
    [season, turn] = useState(Math.floor((month % 12) / 3)),
    [active, open] = useState(-1),
    scene = useRef<HTMLDivElement>(null);
  const sites: [string, number, number, string[][]][] = [
    [
      "书房",
      12,
      39,
      [
        ["写信", "/write"],
        ["信匣", "/mail"],
        ["私人文集", "/volumes"],
      ],
    ],
    [
      "藏书楼",
      39,
      25,
      [
        ["文渊阁", "/fengya?tab=read"],
        ["古籍", "/fengya?tab=books"],
        ["翰墨台", "/fengya?tab=write"],
      ],
    ],
    [
      "水榭",
      81,
      51,
      [
        ["赴雅集", "/gatherings"],
        ["设一席", "/gatherings/new"],
        ["唱和", "/literature"],
        ["品茗", "/life?tab=tea"],
      ],
    ],
    [
      "棋亭",
      20,
      73,
      [
        ["雅戏馆", "/pastimes/hall"],
        ["围棋", "/go"],
      ],
    ],
    [
      "码头",
      74,
      83,
      [
        ["云游天下", "/travel"],
        ["故人游", "/pastimes/hall#su"],
      ],
    ],
    [
      "庭院",
      80,
      24,
      [
        ["我的书斋", study],
        ["拜访", "/visits"],
        ["博古架", "/pastimes?tab=shelf"],
        ["制印题画", "/life"],
      ],
    ],
  ];
  useEffect(() => {
    const tick = () => time(new Date().getHours());
    tick();
    const timer = setInterval(tick, 60000);
    try {
      pause(
        matchMedia("(prefers-reduced-motion:reduce)").matches ||
          localStorage.parkStill === "1",
      );
    } catch {}
    return () => clearInterval(timer);
  }, []);
  const night = hour < 5 || hour >= 19,
    light = night ? "夜" : hour < 8 ? "晨" : hour >= 17 ? "暮" : "昼";
  return (
    <section className="park60">
      <div className="bar60">
        <strong>{t("园中 · " + light)}</strong>
        <select
          aria-label={t("四季")}
          value={season}
          onChange={(e) => turn(+e.target.value)}
        >
          {["冬", "春", "夏", "秋"].map((x, i) => (
            <option value={i} key={x}>
              {t(x)}
            </option>
          ))}
        </select>
        <select
          aria-label={t("天气")}
          value={weather}
          onChange={(e) => set(+e.target.value)}
        >
          {["晴", "雨", "雪"].map((x, i) => (
            <option value={i} key={x}>
              {t(x)}
            </option>
          ))}
        </select>
        <button
          aria-pressed={still}
          onClick={() => {
            pause(!still);
            try {
              localStorage.parkStill = still ? "0" : "1";
            } catch {}
          }}
        >
          {t(still ? "开启动态" : "静景")}
        </button>
      </div>
      <div
        ref={scene}
        data-still={still}
        className="view60"
        onPointerMove={(e) => {
          if (still || e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty(
            "--shift",
            ((e.clientX - r.left) / r.width - 0.5) * 14 + "px",
          );
        }}
      >
        <div
          className="art60"
          style={{
            filter: [
              "saturate(.53)",
              "saturate(1.1)",
              "hue-rotate(16deg)",
              "sepia(.32) saturate(1.35)",
            ][season],
          }}
        />
        <div
          className="sky60"
          style={{
            background: night
              ? "#0d234b99"
              : light === "晨"
                ? "#fff4d82b"
                : light === "暮"
                  ? "#b743212f"
                  : weather
                    ? "#44647633"
                    : "transparent",
          }}
        />
        {night &&
          [
            [20, 33],
            [37, 33],
            [77, 26],
            [79, 49],
            [70, 80],
          ].map(([x, y]) => (
            <i
              key={x}
              className="lamp60"
              style={{ left: x + "%", top: y + "%" }}
            />
          ))}
        {!still && (
          <>
            <i className="pond60" />
            <i className="mist60" />
            {Array.from({ length: weather ? 62 : 13 }, (_, i) => (
              <i
                key={i}
                className={"fall60 w" + weather}
                style={{
                  left: ((i * 37) % 101) + "%",
                  animationDelay: -i * 0.73 + "s",
                  animationDuration:
                    (weather === 1 ? 0.6 + (i % 5) * 0.06 : 7 + (i % 8)) + "s",
                  background: weather
                    ? "#fff"
                    : ["#fff", "#ffd3c3", "#e4eead", "#cb6328"][season],
                }}
              />
            ))}
          </>
        )}
        {sites.map(([s, x, y], i) => (
          <button
            key={s}
            style={{ left: x + "%", top: y + "%" }}
            aria-expanded={active === i}
            onClick={() => open(active === i ? -1 : i)}
          >
            {t(s)}
          </button>
        ))}
      </div>
      <div className="bar60" aria-live="polite">
        {active < 0 ? (
          <small>{t("点画中地名入园")}</small>
        ) : (
          <strong>{t(sites[active][0])}</strong>
        )}
        {(active < 0
          ? [
              ["制印题画", "/life"],
              ["焚香", "/life?tab=scent"],
              ["品茗", "/life?tab=tea"],
              ["岁时", "/life?tab=season"],
            ]
          : sites[active][3]
        ).map(([s, u]) => (
          <a href={u} key={s}>
            {t(s)}
          </a>
        ))}
      </div>
    </section>
  );
}

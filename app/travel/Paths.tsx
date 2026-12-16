"use client";
import { useState } from "react";
import { useT } from "../pastimes/hall/words";
type Place = [string, string, number, number, string, string];
const routes: { title: string; places: Place[] }[] = [
  {
    title: "东坡南行",
    places: [
      ["眉州", "眉山", 103.83, 30.05, "苏轼", "故乡与家书"],
      ["汴京", "开封", 114.31, 34.8, "苏辙", "兄弟同游"],
      ["杭州", "杭州", 120.16, 30.25, "饮湖上初晴后雨", "晴雨之间"],
      ["黄州", "黄冈黄州", 114.87, 30.45, "赤壁赋", "江上清风"],
      ["惠州", "惠州", 114.42, 23.11, "惠州", "岭南风物"],
      ["儋州", "海南儋州", 109.35, 19.74, "渡海", "渡海北归"],
    ],
  },
  {
    title: "江南书路",
    places: [
      ["建康", "南京", 118.8, 32.06, "乌衣巷", "旧燕归来"],
      ["京口", "镇江", 119.45, 32.2, "泊船瓜洲", "一水之间"],
      ["广陵", "扬州", 119.42, 32.39, "扬州", "故人西辞"],
      ["姑苏", "苏州", 120.62, 31.3, "枫桥夜泊", "夜半钟声"],
      ["临安", "杭州", 120.16, 30.25, "临安", "小楼春雨"],
      ["会稽山阴", "绍兴", 120.58, 30, "兰亭", "曲水流觞"],
    ],
  },
  {
    title: "关山西行",
    places: [
      ["长安", "西安", 108.94, 34.26, "长安", "春风得意"],
      ["凉州", "武威", 102.64, 37.93, "凉州", "夜光杯"],
      ["甘州", "张掖", 100.45, 38.93, "塞上", "边声"],
      ["沙州", "敦煌", 94.66, 40.14, "阳关", "故人珍重"],
    ],
  },
];
export default function Paths() {
  const t = useT(),
    [n, route] = useState(0),
    [k, stop] = useState(0),
    [old, change] = useState(true);
  const places = routes[n].places,
    point = places[k],
    xs = places.map((a) => a[2]),
    ys = places.map((a) => a[3]);
  const coords = places.map((a, i) => [
    44 + (312 * (a[2] - Math.min(...xs))) / (Math.max(...xs) - Math.min(...xs)),
    204 -
      (162 * (a[3] - Math.min(...ys))) / (Math.max(...ys) - Math.min(...ys)),
  ]);
  return (
    <details className="card p-4">
      <summary className="cursor-pointer text-lg">
        {t("古今地名 · 三条文学行路")}
      </summary>
      <div className="mx-auto max-w-xl space-y-3 py-4">
        <div className="flex flex-wrap gap-2">
          {routes.map((r, i) => (
            <button
              key={i}
              className={i === n ? "btn" : "btn-ghost"}
              onClick={() => {
                route(i);
                stop(0);
              }}
            >
              {t(r.title)}
            </button>
          ))}
        </div>
        <svg
          viewBox="0 0 400 252"
          width="100%"
          role="img"
          aria-label={t("行路示意图")}
        >
          <defs>
            <pattern
              id="graticule"
              width="32"
              height="32"
              patternUnits="userSpaceOnUse"
            >
              <path d="M32 0H0V32" fill="none" stroke="#698975" opacity=".25" />
            </pattern>
          </defs>
          <rect width="400" height="252" fill="url(#graticule)" />
          <polyline
            fill="none"
            stroke="#668578"
            strokeDasharray="4 4"
            strokeWidth="2"
            points={coords.map((a) => a.join(",")).join(" ")}
          />
          {coords.map(([x, y], i) => (
            <g
              key={i}
              transform={"translate(" + x + " " + y + ")"}
              onClick={() => stop(i)}
              style={{ cursor: "pointer" }}
            >
              <circle r="17" fill="transparent" />
              <circle
                r={i === k ? 9 : 5}
                fill={i === k ? "#b44731" : "#648776"}
              />
              <text
                y={i === 1 && n === 1 ? 25 : -15}
                fontSize="14"
                fill="currentColor"
                textAnchor="middle"
              >
                {t(places[i][old ? 0 : 1])}
              </text>
            </g>
          ))}
        </svg>
        <button className="btn-ghost" onClick={() => change(!old)}>
          {t(old ? "换看今名" : "换看旧称")}
        </button>
        <p className="text-sm">
          {t(
            "依今址连线，各站旧称年代不同。图中只示阅读顺序，不复原古代疆界或实际驿道。",
          )}
        </p>
        <div className="flex flex-wrap gap-2">
          {places.map((p, i) => (
            <button
              key={i}
              className={i === k ? "btn" : "btn-ghost"}
              onClick={() => stop(i)}
            >
              {i + 1} · {t(p[old ? 0 : 1])}
            </button>
          ))}
        </div>
        <h3 className="text-xl">
          {t(point[0] + " → " + point[1] + " · " + point[5])}
        </h3>
        <div className="flex flex-wrap gap-4">
          <a href={"/fengya?tab=read&q=" + encodeURIComponent(point[4])}>
            {t("查诗文 · " + point[4])}
          </a>
          <a href={"/travel?q=" + encodeURIComponent(point[1])}>
            {t("访游记")}
          </a>
          <a href="/write">{t("寄信")}</a>
          <a
            href={
              n === 0
                ? "/pastimes/hall#su"
                : n === 1
                  ? "/lanting"
                  : "/pastimes/hall#river"
            }
          >
            {t(["故人游", "曲水流觞", "千里江山"][n])}
          </a>
        </div>
      </div>
    </details>
  );
}

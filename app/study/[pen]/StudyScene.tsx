"use client";
import { useId, useState, useEffect } from "react";
import { useLanguage } from "@/components/LanguageProvider";

type Point = [number, number, number];
export default function StudyScene() {
  const id = useId().replace(/:/g, ""),
    [night, light] = useState(false),
    [yaw, turn] = useState(22),
    tc = useLanguage().locale === "zh-Hant";
  useEffect(() => {
    const h = new Date().getHours();
    light(h >= 18 || h < 6);
  }, []);
  const a = (yaw * Math.PI) / 180,
    c = Math.cos(a),
    s = Math.sin(a);
  function project([x, y, z]: Point) {
    return [
      (340 + x * c - z * s).toFixed(2),
      (227 - y * 0.94 + 0.34 * (x * s + z * c)).toFixed(2),
    ].join(",");
  }
  function block(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    col: string,
  ) {
    const vertices = Array.from({ length: 8 }, (_, i) =>
      project([x + (i & 1 ? w : 0), y + (i & 2 ? h : 0), z + (i & 4 ? d : 0)]),
    );
    return (
      <g fill={col} stroke="#29190755" strokeWidth=".6">
        {[
          [4, 5, 7, 6],
          [1, 3, 7, 5],
          [2, 3, 7, 6],
        ].map((face, i) => (
          <g key={i}>
            <polygon points={face.map((n) => vertices[n]).join(" ")} />
            <polygon
              points={face.map((n) => vertices[n]).join(" ")}
              fill={["#19070033", "#14060070", "#ffeca533"][i]}
            />
          </g>
        ))}
      </g>
    );
  }
  const wood = night ? "#73442c" : "#945334",
    edge = night ? "#492c23" : "#683621";
  return (
    <div>
      <svg
        width="100%"
        viewBox="0 0 680 340"
        role="img"
        aria-label={tc ? "窗前書案" : "窗前书案"}
      >
        <defs>
          <radialGradient id={id + "lamp"}>
            <stop stopColor="#ffc66e" stopOpacity=".8" />
            <stop offset="1" stopColor="#f7a338" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="680" height="340" fill={night ? "#251f21" : "#c5a477"} />
        <rect width="680" height="176" fill={night ? "#24364c" : "#ebe0bd"} />
        <circle cx="421" cy="45" r="24" fill={night ? "#fff7d6" : "#d66f50"} />
        <path
          d="M0 111L80 45 114 66 195 26 324 115 358 87 405 116 508 48 544 69 602 37 680 85V174H0Z"
          fill={night ? "#1c2b3b" : "#9daca3"}
        />
        <path
          d="M0 92Q120 171 216 124T398 135L521 98 560 119 680 54V178H0Z"
          fill={night ? "#17232d" : "#537a72"}
        />
        <g stroke={edge} strokeWidth="10">
          <path d="M0 8H680M0 174H680M60 0V174M153 0V174M529 0V174M620 0V174" />
        </g>
        {[0, 529].map((x) => (
          <g key={x} stroke={wood} strokeWidth="3">
            {Array.from({ length: 10 }, (_, i) => (
              <path
                key={i}
                d={"M" + (x + i * 16) + " 0v174 M" + x + " " + i * 18 + "h151"}
              />
            ))}
          </g>
        ))}
        <path
          fill={night ? "#0005" : "#62270540"}
          d="M65 218L287 172 655 245 531 330 123 294Z"
        />
        {[-166, 150].map((x) => (
          <g key={x}>
            {block(x, 0, -59, 16, 80, 16, edge)}
            {block(x, 14, -55, 10, 10, 119, wood)}
            {block(x, 0, 48, 16, 80, 16, wood)}
          </g>
        ))}
        {block(-168, 62, 47, 336, 16, 15, edge)}
        {block(-181, 78, -70, 362, 10, 142, wood)}
        {block(-155, 88, -50, 74, 4, 76, edge)}
        {[0, 1, 2].map((i) => (
          <g key={i}>
            {block(-150 + i * 4, 92 + i * 9, -46, 64, 7, 66, "#ded09e")}
            {block(
              -151 + i * 4,
              99 + i * 9,
              -47,
              66,
              2,
              68,
              i === 2 ? "#435756" : "#3d4655",
            )}
          </g>
        ))}
        {block(-125, 119, -38, 20, 0.7, 40, "#efe0be")}
        {block(-62, 88, -43, 124, 1, 96, "#f8efce")}
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            {block(42 - i * 13, 89, -29, 2, 0.4, 40 + (i % 3) * 9, "#513e34")}
          </g>
        ))}
        {block(-47, 89, 27, 11, 1, 11, "#a03527")}
        {block(92, 88, -48, 34, 6, 34, edge)}
        {block(105, 94, -35, 7, 28, 7, wood)}
        {block(88, 122, -52, 42, 4, 42, edge)}
        {block(92, 126, -48, 34, 43, 34, night ? "#ffcf72" : "#dcc69c")}
        {block(88, 169, -52, 42, 4, 42, edge)}
        {block(79, 88, 18, 58, 6, 32, "#293535")}
        {block(87, 94, 24, 42, 1, 20, "#111918")}
        {night && (
          <circle
            cx={340 + 108 * c + 31 * s}
            cy={88 + 0.34 * (108 * s - 31 * c)}
            r="120"
            fill={"url(#" + id + "lamp)"}
          />
        )}
      </svg>
      <div className="flex items-center gap-3 py-2">
        <button
          type="button"
          className="btn-ghost"
          onClick={() => light(!night)}
        >
          {night ? (tc ? "開窗見日" : "开窗见日") : tc ? "夜讀" : "夜读"}
        </button>
        <label className="flex flex-1 items-center gap-2">
          {tc ? "視角" : "视角"}
          <input
            className="min-w-0 flex-1"
            type="range"
            min="5"
            max="42"
            value={yaw}
            onChange={(e) => turn(Number(e.target.value))}
          />
        </label>
      </div>
    </div>
  );
}

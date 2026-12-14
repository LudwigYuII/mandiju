"use client";

import { useEffect, useState, type ReactNode } from "react";
import { UiText } from "./UiText";
import { useLanguage } from "./LanguageProvider";

const orientationKey = "mdj-reading-orientation";
const sizeKey = "mdj-reading-size";
const spacingKey = "mdj-reading-spacing";
const sizes = ["原大", "大字", "特大"] as const;
type Size = (typeof sizes)[number];

function remember(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* Session-only controls */ }
}

export default function ReadingOrientation({ children, className = "" }: { children: ReactNode; className?: string }) {
  const [vertical, setVertical] = useState(false);
  const [size, setSize] = useState<Size>("原大");
  const [loose, setLoose] = useState(false);
  const traditional = useLanguage().locale === "zh-Hant";

  useEffect(() => {
    try {
      setVertical(localStorage.getItem(orientationKey) === "vertical");
      const saved = localStorage.getItem(sizeKey);
      if (saved === "大字" || saved === "特大") setSize(saved);
      setLoose(localStorage.getItem(spacingKey) === "loose");
    } catch {}
  }, []);

  return <div className="my-3 min-w-0">
    <div className="reading-tools mb-4 flex flex-wrap items-center gap-2 text-sm print:hidden">
      <div role="group" aria-label={traditional ? "字級" : "字号"} className="inline-flex">
        {sizes.map(option => (
          <button key={option} type="button" aria-pressed={size === option}
            onClick={() => { setSize(option); remember(sizeKey, option); }}>
            {option}
          </button>
        ))}
      </div>
      <button type="button" aria-pressed={loose} onClick={() => {
        setLoose(!loose);
        remember(spacingKey, loose ? "normal" : "loose");
      }}>{traditional ? "寬行距" : "宽行距"}</button>
      <button type="button" aria-pressed={vertical} onClick={() => {
        setVertical(!vertical);
        remember(orientationKey, vertical ? "horizontal" : "vertical");
      }}><UiText text="直排阅读" /></button>
    </div>
    {/* Start horizontal scrolling at the right edge without reversing the text. */}
    <div className={vertical ? "reading-scroll" : undefined} dir={vertical ? "rtl" : undefined}
      tabIndex={vertical ? 0 : undefined}>
      <div dir={vertical ? "ltr" : undefined}
        className={className + (vertical ? " reading-columns" : "")}
        style={{
          fontSize: size === "大字" ? "1.3125rem" : size === "特大" ? "1.5625rem" : undefined,
          lineHeight: loose ? 2.55 : undefined,
        }}>{children}</div>
    </div>
  </div>;
}

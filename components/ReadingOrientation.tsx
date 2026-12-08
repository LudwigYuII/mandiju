"use client";

import { useEffect, useState, type ReactNode } from "react";
import { UiText } from "./UiText";

const key = "mdj-reading-orientation";
export default function ReadingOrientation({ children, className = "" }: { children: ReactNode; className?: string }) {
  const [vertical, setVertical] = useState(false);
  useEffect(() => {
    try { setVertical(localStorage.getItem(key) === "vertical"); } catch {}
  }, []);
  function toggle() {
    const next = !vertical;
    setVertical(next);
    try { localStorage.setItem(key, next ? "vertical" : "horizontal"); } catch {}
  }
  return <div className="my-3 min-w-0">
    <button type="button" onClick={toggle} aria-pressed={vertical} className="btn-ghost mb-3 text-sm print:hidden">
      <UiText text="直排阅读"/>
    </button>
    <div className={vertical ? "reading-scroll" : undefined} tabIndex={vertical ? 0 : undefined}>
      <div className={className + (vertical ? " reading-columns" : "")}>{children}</div>
    </div>
  </div>;
}

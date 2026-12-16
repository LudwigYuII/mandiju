"use client";
import { useEffect, useRef, useState } from "react";
import { classics } from "../fengya/atlas";
import { useT } from "../pastimes/hall/words";
import { start, step } from "./stream";
import { stream, type Seat } from "./session";
export default function Lanting() {
  const t = useT(),
    [s, set] = useState<Seat | null>(null),
    [code, type] = useState(""),
    [line, write] = useState(""),
    [msg, say] = useState(""),
    [busy, lock] = useState(false),
    pending = useRef(false);
  const game = s?.game ?? start(),
    [era, name, title, verse, , note] = classics[game.page],
    mine = s?.seat === game.cup;
  async function act(op: string) {
    if (pending.current) return;
    pending.current = true;
    lock(true);
    try {
      const result = s && !s.code ? step(game, 0, op, line) : null;
      const next =
        s && !s.code
          ? result
            ? { ...s, game: result }
            : null
          : await stream(op, s?.code || code.trim(), s?.rev ?? -1, line);
      if (next === "retry") say("席位有变化，请核对后重试。");
      else if (!next)
        say("请检查登录、席码及席位。动笔、传杯或翻页后停止入席。");
      else {
        set(next === "same" ? null : next);
        say("");
        if (op === "write" || op === "close") write("");
      }
    } catch {
      say("未确认，等局面同步后再试。");
    } finally {
      pending.current = false;
      lock(false);
    }
  }
  useEffect(() => {
    if (!s?.code || game.turn >= 60) return;
    let done = false,
      running = false,
      timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      if (done || running) return;
      clearTimeout(timer);
      if (document.hidden) return;
      running = true;
      try {
        const r = await stream("read", s.code, s.rev);
        if (!done && !pending.current) {
          say((old) => (old.startsWith("同步稍慢") ? "" : old));
          if (!r) {
            set(null);
            say("此席已不可用。");
            write("");
          } else if (typeof r !== "string")
            set((old) =>
              old && old.code === r.code && old.rev < r.rev ? r : old,
            );
        }
      } catch {
        if (!done) say("同步稍慢，正在重试。");
      } finally {
        running = false;
        if (!done) timer = setTimeout(poll, 2000);
      }
    };
    timer = setTimeout(poll, 1600);
    document.addEventListener("visibilitychange", poll);
    return () => {
      done = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [s, game.turn]);
  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <a href="/gatherings">← {t("雅集")}</a>
      <h1 className="text-3xl">{t("兰亭 · 曲水流觞")}</h1>
      {!s ? (
        <>
          <p className="leading-loose">
            {t(
              "一人试笔，或邀二至六人共读联诗。每回合可续一句、传杯，或翻到下一篇。六十回合收卷。",
            )}
          </p>
          <p>
            {t(
              "请私传席码。开局前持码者可加入，所有席位共享本卷。开席满一天后不可再读，席主可提前散席清除全卷。",
            )}
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              className="btn-ghost"
              disabled={busy}
              onClick={() => {
                set({ game: start(), seat: 0, rev: 0, code: "" });
                say("");
              }}
            >
              {t("独酌")}
            </button>
            <button
              className="btn"
              disabled={busy}
              onClick={() => act("start")}
            >
              {t("开席")}
            </button>
          </div>
          <label>
            {t("席码")}
            <input
              className="input w-full"
              maxLength={24}
              value={code}
              onChange={(e) => type(e.target.value)}
            />
          </label>
          <button
            className="btn-ghost"
            disabled={busy}
            onClick={() => act("join")}
          >
            {t("入席或重返")}
          </button>
        </>
      ) : (
        <>
          {s.code && (
            <p style={{ overflowWrap: "anywhere" }}>
              {t("私传席码 · ")}
              <code>{s.code}</code>
            </p>
          )}
          <div className="flex flex-wrap gap-3" aria-live="polite">
            {Array.from({ length: game.seats }, (_, i) => (
              <span
                className="rounded-full border px-3 py-2"
                key={i}
                style={
                  game.cup === i ? { background: "#34564b", color: "#fff" } : {}
                }
              >
                {t(
                  (i === game.cup ? "觞 · " : "") +
                    (i + 1) +
                    "席" +
                    (i === s.seat ? "（我）" : ""),
                )}
              </span>
            ))}
          </div>
          <article className="card space-y-4 p-6">
            <small>{t(era + " · " + name + "《" + title + "》")}</small>
            <p className="text-xl leading-loose">{t(verse)}</p>
            <small>{t(note)}</small>
          </article>
          <details open>
            <summary>{t("席间诗卷 · " + game.turn + " / 60")}</summary>
            {game.lines.map((x, i) => (
              <p
                style={{ overflowWrap: "anywhere" }}
                key={i}
                className="my-3 leading-loose"
              >
                <small>{t(x.author + 1 + "席 · " + classics[x.page][2])}</small>
                <br />
                {x.text}
              </p>
            ))}
          </details>
          {game.turn >= 60 ? (
            t("已收卷")
          ) : s.code && game.seats < 2 ? (
            t("等笔友入席")
          ) : (
            <>
              {" "}
              <label>
                {t(
                  game.turn === 0 && s.code
                    ? "人齐再落笔，首回合后封席。"
                    : "续句或写下眉批",
                )}
                <textarea
                  className="input w-full"
                  value={line}
                  maxLength={120}
                  onChange={(e) => write(e.target.value)}
                />
              </label>
              <div className="flex flex-wrap gap-3">
                {["write", "pass", "page"].map((op, i) => (
                  <button
                    key={op}
                    className="btn-ghost"
                    disabled={busy || !mine || (!i && !line.trim())}
                    onClick={() => act(op)}
                  >
                    {t(["落笔传杯", "过杯", "翻页传杯"][i])}
                  </button>
                ))}
              </div>
            </>
          )}
          <button
            disabled={busy}
            onClick={() => {
              set(null);
              write("");
              say("");
            }}
          >
            {t(s.code ? "暂离 · 请留存席码" : "结束独酌")}
          </button>
          {s.seat === 0 && s.code && (
            <button
              className="ml-4"
              disabled={busy}
              onClick={() => {
                if (confirm(t("散席将清除所有人的本卷，确认散席？")))
                  act("close");
              }}
            >
              {t("散席")}
            </button>
          )}
        </>
      )}
      <p role="status">{t(msg)}</p>
    </section>
  );
}

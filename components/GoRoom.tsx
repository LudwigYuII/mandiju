"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { goAction } from "@/app/go/actions";
import { UiText } from "./UiText";

export function GoInvite() {
  const [state, action, pending] = useActionState(goAction, {});
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="op" value="invite" />
      <label className="block">
        <UiText text="笔友雅号" />{" "}
        <input className="input" name="peer" required maxLength={40} />
      </label>
      <button className="btn" disabled={pending}>
        <UiText text="邀一局围棋" />
      </button>
      {state.error && (
        <p role="alert">
          <UiText text={state.error} />
        </p>
      )}
    </form>
  );
}

const labels: Record<string, string> = {
  accept: "接受邀请",
  cancel: "取消邀请",
  pass: "停一手",
  resign: "认输",
  resume: "继续对局",
  score: "确认数子",
};
export default function GoRoom({
  id,
  board,
  status,
  turn,
  revision,
  color,
  dead,
  acceptedBy,
}: {
  id: string;
  board: string;
  status: string;
  turn: number;
  revision: number;
  color: number;
  dead: number[];
  acceptedBy: number;
}) {
  const router = useRouter();
  const [state, action, pending] = useActionState(goAction, {});
  const live = ["invited", "playing", "scoring"].includes(status);
  useEffect(() => {
    if (!live || pending) return;
    let timer: ReturnType<typeof setTimeout>,
      controller: AbortController | undefined;
    let stopped = false,
      idle = 0,
      errors = 0;
    async function sync() {
      if (stopped || controller) return;
      clearTimeout(timer);
      if (document.hidden || !navigator.onLine) return;
      const current = new AbortController();
      controller = current;
      const timeout = setTimeout(() => current.abort(), 8000);
      let delay = 1000;
      try {
        const r = await fetch("/api/go-sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, revision }),
          signal: current.signal,
          cache: "no-store",
        });
        if (stopped) return;
        if (r.status === 204) {
          idle++;
          delay =
            (status === "playing" && color === turn) || idle > 32
              ? 3500
              : idle > 12
                ? 1600
                : 900;
        } else if (r.status === 200 || r.status === 404) {
          router.refresh();
          delay = 4000;
        } else throw Error();
        errors = 0;
      } catch {
        delay = Math.min(12000, 1000 * 2 ** Math.min(4, ++errors));
      } finally {
        clearTimeout(timeout);
        controller = undefined;
        if (!stopped) timer = setTimeout(sync, delay);
      }
    }
    function wake() {
      idle = 0;
      void sync();
    }
    timer = setTimeout(sync, 750);
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", wake);
    return () => {
      stopped = true;
      clearTimeout(timer);
      controller?.abort();
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("online", wake);
    };
  }, [router, live, pending, id, revision, turn, color, status]);
  const scoring = status === "scoring";
  const canMove = status === "playing" && color === turn;
  const operations =
    status === "invited"
      ? color === 2
        ? ["accept", "cancel"]
        : ["cancel"]
      : scoring
        ? [...(acceptedBy === color ? [] : ["score"]), "resume", "resign"]
        : status === "playing"
          ? [...(canMove ? ["pass"] : []), "resign"]
          : [];
  return (
    <form action={action} className="space-y-5">
      <input name="id" value={id} type="hidden" />
      <input name="revision" value={revision} type="hidden" />
      <p aria-live="polite">
        <UiText
          text={
            scoring
              ? acceptedBy
                ? "一方已确认，等待另一方"
                : "双方核对并标记死子"
              : status === "playing"
                ? turn === 1
                  ? "黑方落子"
                  : "白方落子"
                : status === "invited"
                  ? "等待应邀"
                  : ""
          }
        />
      </p>
      <div
        className="grid w-full max-w-md grid-cols-9 border border-stone-700 bg-[#ecd6aa]"
        aria-label="九路围棋棋盘"
      >
        {Array.from(board).map((stone, index) => {
          const named = stone === "1" ? "黑子" : stone === "2" ? "白子" : "空";
          return (
            <button
              key={index}
              type="submit"
              name="command"
              value={(scoring ? "mark:" : "move:") + index}
              aria-label={`${Math.floor(index / 9) + 1}行${(index % 9) + 1}列，${named}${dead.includes(index) ? "，标记为死子" : ""}`}
              disabled={
                pending || !(scoring ? stone !== "0" : canMove && stone === "0")
              }
              className="relative flex aspect-square items-center justify-center border border-stone-600/50 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-red-900"
            >
              {stone !== "0" && (
                <span
                  aria-hidden="true"
                  className={`h-3/4 w-3/4 rounded-full border border-stone-700 ${stone === "1" ? "bg-stone-900" : "bg-white"} ${dead.includes(index) ? "opacity-35" : ""}`}
                />
              )}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-3">
        {operations.map((op) => (
          <button
            key={op}
            className="btn-ghost"
            name="op"
            value={op}
            disabled={pending}
          >
            <UiText text={labels[op]} />
          </button>
        ))}
      </div>
      {state.error && (
        <p role="alert">
          <UiText text={state.error} />
        </p>
      )}
    </form>
  );
}

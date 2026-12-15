import { BoardArt } from "./BoardArt";
import { Evidence } from "./Evidence";
import { useState, useEffect, useRef } from "react";
import { Journey, Volumes } from "./Journey";
import { room, recentRooms, type Snapshot } from "./room";
import { fresh, view, advance, type Display } from "./engine";
import { side } from "./board";
import { Scroll } from "./Landscape";
import { Pot } from "./Pot";
import { useT } from "./words";
type Send = (i: number, p?: number, a?: number) => void;
function Board({
  v,
  send,
  active,
}: {
  v: Display;
  send: Send;
  active: boolean;
}) {
  const t = useT(),
    [sel, set] = useState(-1);
  return (
    <div className="xq">
      <BoardArt />
      {v.grid.split("").map((c, i) => {
        const n = v.buttons.indexOf(sel + "-" + i);
        return (
          <button
            key={i}
            disabled={!active}
            aria-label={c + " " + i}
            className={side(c) > 0 ? "red" : ""}
            data-on={i === sel}
            onClick={() => (n >= 0 ? send(n) : set(i))}
          >
            {c !== "." && <b>{c}</b>}
            {n >= 0 && <i />}
          </button>
        );
      })}
    </div>
  );
}
function Panel({
  solo = false,
  v,
  send,
  active = true,
}: {
  v: Display;
  send: Send;
  active?: boolean;
  solo?: boolean;
}) {
  const t = useT();
  return (
    <>
      {v.id === 5 && v.challenge && (
        <p>
          {t(
            solo
              ? "答对 " + (v.score[0] + v.score[1]) + " / 10"
              : "朱 " + v.score[0] + " · 墨 " + v.score[1],
          )}
        </p>
      )}
      {v.raceBoard && (
        <div
          className="track"
          style={{
            gridTemplateColumns:
              "repeat(" + (v.id === 1 ? 8 : 6) + ",minmax(0,1fr))",
          }}
        >
          {Array.from({ length: v.id === 1 ? 16 : 12 }, (_, i) => {
            const count = v.id === 1 ? 16 : 12,
              n = i < count / 2 ? i + 1 : count * 1.5 - i;
            return (
              <div key={n}>
                {n}
                <strong className="red">
                  {"●".repeat(v.raceBoard![0].filter((x) => x === n).length)}
                </strong>
                <strong>
                  {"●".repeat(
                    v.raceBoard![1].filter((x) => x === count + 1 - n).length,
                  )}
                </strong>
              </div>
            );
          })}
        </div>
      )}
      {v.scene >= 0 && <Scroll place={v.scene} />}
      {v.log && (
        <div className="receipt" role="status">
          {t(solo && v.id === 5 ? v.log.slice(1) : v.log)}
        </div>
      )}
      {v.review.length > 1 && (
        <details>
          <summary>{t("逐题回顾 · " + v.review.length)}</summary>
          {v.review.map((text, i) => (
            <div className="receipt" key={i}>
              {t("第 " + (i + 1) + " 题　" + text)}
            </div>
          ))}
        </details>
      )}
      {v.id === 7 && <p>{t("卷分 " + v.score[0] + " / 500")}</p>}
      {v.id === 3 && <p>{t("朱 " + v.score[0] + " · 墨 " + v.score[1])}</p>}
      {!v.over && <blockquote>{t(v.body)}</blockquote>}
      {v.detail && <p style={{ whiteSpace: "pre-line" }}>{t(v.detail)}</p>}
      {v.dossier && (
        <Evidence
          key={v.dossier.story}
          dossier={v.dossier}
          buttons={v.buttons}
          send={send}
          active={active}
          ended={!!v.over}
        />
      )}
      {v.id === 8 && (
        <>
          {!v.over &&
            v.buttons.map((x, i) =>
              x.startsWith("往") ? null : (
                <button
                  className="visit-port"
                  key={i}
                  disabled={!active}
                  onClick={() => send(i)}
                >
                  {t(x)}
                </button>
              ),
            )}
          <Journey v={v} active={active} send={send} />
        </>
      )}
      {v.over ? (
        <h2>
          {t(
            solo && v.id === 5
              ? "挑战完成 · 答对 " + (v.score[0] + v.score[1]) + " 句"
              : v.over,
          )}
        </h2>
      ) : v.id === 9 || v.id === 8 ? null : v.id === 0 ? (
        <Board key={v.grid} v={v} send={send} active={active} />
      ) : v.id === 3 ? (
        active ? (
          <Pot
            previous={v.previous}
            wind={v.wind}
            target={v.distance}
            send={(p, a) => send(0, p, a)}
          />
        ) : null
      ) : (
        <div className="choices">
          {v.buttons.map((x, i) =>
            v.id === 8 && x.startsWith("往") ? null : (
              <button key={i} disabled={!active} onClick={() => send(i)}>
                {t(x)}
              </button>
            ),
          )}
        </div>
      )}
    </>
  );
}
export function Solo({ id }: { id: number }) {
  const [g, set] = useState(() => fresh(id));
  const [selected, choose] = useState(-1);
  return (
    <>
      {id === 9 && !g.seen.length && (
        <Volumes
          selected={selected}
          choose={(n) => {
            choose(n);
            set(fresh(9, n));
          }}
        />
      )}
      <Panel solo v={view(g)} send={(i) => set(advance(g, i))} />
    </>
  );
}
export function Online({ id }: { id: number }) {
  const t = useT(),
    [s, set] = useState<Snapshot | null>(null),
    [input, type] = useState(""),
    [msg, say] = useState(""),
    [busy, lock] = useState(false),
    pending = useRef(false);
  const [selected, choose] = useState(-1),
    [recent, list] = useState<Awaited<ReturnType<typeof recentRooms>>>([]);
  useEffect(() => {
    let alive = true;
    recentRooms(id)
      .then((r) => {
        if (alive) list(r);
      })
      .catch(() => {
        if (alive) say("近期房间暂不可用，可手动输入房间码。");
      });
    return () => {
      alive = false;
    };
  }, [id]);
  async function run(
    op: "create" | "join" | "play" | "read",
    i = -1,
    p = 0,
    a = 0,
    resume?: string,
  ) {
    if (pending.current) return;
    pending.current = true;
    if (op !== "read") lock(true);
    try {
      const next = await room(
        op,
        resume ?? s?.code ?? input.trim().toLowerCase(),
        i,
        s?.rev ?? -1,
        p,
        a,
        selected,
      );
      if (!next) {
        say("请核对房间码、席位与有效期，或稍后重试。");
        return;
      }
      if (next.game.id !== id) {
        say("请切换至对应的游戏再加入。");
        return;
      }
      set(next);
      say("");
    } catch {
      say("连接中断，请稍后重试。");
    } finally {
      pending.current = false;
      lock(false);
    }
  }
  useEffect(() => {
    if (!s || s.game.over || (s.ready && s.seat === s.game.turn)) return;
    const timer = setInterval(() => {
      if (!document.hidden) void run("read");
    }, 4000);
    return () => clearInterval(timer);
  }, [s]);
  return (
    <>
      <p role="status">{t(msg)}</p>
      {!s ? (
        <>
          <p>
            {t(
              "同一游戏内，房主把房间码私下给一位朋友。先加入者落座。双方轮流操作，24 小时内凭码可回桌。",
            )}
          </p>
          {!!recent.length && (
            <div className="resume">
              <strong>{t("最近八席 · 点击回桌")}</strong>
              {recent.map((r) => (
                <button
                  disabled={busy}
                  key={r.code}
                  onClick={() => run("read", -1, 0, 0, r.code)}
                >
                  {t(
                    r.status +
                      " · 尾号 " +
                      r.code.slice(-5) +
                      " · 余 " +
                      Math.max(1, Math.ceil((r.expires - Date.now()) / 60000)) +
                      " 分钟",
                  )}
                </button>
              ))}
            </div>
          )}
          {(id === 5 || id === 6) && (
            <label>
              {t("开房玩法")}
              <select
                className="input"
                value={selected}
                onChange={(e) => choose(Number(e.target.value))}
              >
                <option value={-1}>
                  {t(id === 5 ? "对句挑战" : "残卷三关")}
                </option>
                <option value={1}>{t("经典模式")}</option>
              </select>
            </label>
          )}
          {id === 9 && <Volumes selected={selected} choose={choose} />}
          <button disabled={busy} onClick={() => run("create", id)}>
            {t("开双人席")}
          </button>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              run("join", id);
            }}
          >
            <input
              className="input"
              placeholder={t("房间码")}
              aria-label={t("房间码")}
              required
              value={input}
              onChange={(e) => type(e.target.value)}
            />
            <button disabled={busy}>{t("入席 / 回桌")}</button>
          </form>
        </>
      ) : (
        <>
          <button
            onClick={() =>
              navigator.clipboard?.writeText(s.code).then(
                () => say("已复制"),
                () => say("请手动复制"),
              )
            }
          >
            {t("复制")} · {s.code}
          </button>
          <p>
            {t(
              "你执" +
                (s.seat ? "墨" : "朱") +
                "　" +
                (!s.ready
                  ? "待客入席"
                  : s.game.over
                    ? "终局"
                    : s.game.turn === s.seat
                      ? "轮到你"
                      : "等对方落手"),
            )}
          </p>
          {(id === 5 || id === 6) && !s.game.challenge && (
            <p>
              {t(
                id === 5
                  ? "经典行令 · 轮流选含令字的句子，最后出句者胜。"
                  : "经典猜字 · 猜出整句，双方共有六次失误机会。",
              )}
            </p>
          )}
          {s.ready && (
            <Panel
              key={id === 9 ? s.code : s.rev}
              v={s.game}
              active={!busy && s.game.turn === s.seat}
              send={(k, p, a) => run("play", k, p, a)}
            />
          )}
        </>
      )}
    </>
  );
}

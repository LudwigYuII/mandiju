import Revisit from "./Revisit";
import { teamMove } from "./together";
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
function Rules({
  id,
  value,
  change,
  ai = true,
}: {
  id: number;
  value: number;
  change: (n: number) => void;
  ai?: boolean;
}) {
  const t = useT(),
    n = value < 0 ? 91 : value;
  return (
    <div className="choices">
      {id === 10 && (
        <label>
          {t("棋盘 ")}
          <select
            className="input"
            value={n - (n % 10)}
            onChange={(e) => change(+e.target.value + (n % 10))}
          >
            <option value={90}>{t("九路")}</option>
            <option value={190}>{t("十九路")}</option>
          </select>
        </label>
      )}
      {ai && (
        <label>
          {t("棋力 ")}
          <select
            className="input"
            value={n % 10}
            onChange={(e) => change(n - (n % 10) + +e.target.value)}
          >
            {["入门", "切磋", "慎弈"].map((x, i) => (
              <option value={i} key={x}>
                {t(x)}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}
function GoBoard({
  v,
  active,
  send,
}: {
  v: Display;
  active: boolean;
  send: Send;
}) {
  const t = useT(),
    size = Math.sqrt(v.grid.length);
  const byPoint = new Map(v.buttons.map((x, k) => [x, k]));
  const scroll = useRef<HTMLDivElement>(null);
  const [zoom, magnify] = useState(false);
  function locate() {
    const el = scroll.current,
      button = el?.querySelector<HTMLElement>("[data-last=true]");
    if (el && button)
      el.scrollLeft +=
        button.getBoundingClientRect().left -
        el.getBoundingClientRect().left +
        (button.offsetWidth - el.clientWidth) / 2;
  }
  return (
    <>
      {size === 19 && (
        <div className="choices">
          <button
            aria-pressed={zoom}
            onClick={() => {
              magnify(!zoom);
              requestAnimationFrame(locate);
            }}
          >
            {t(zoom ? "标准棋盘" : "放大棋盘")}
          </button>
          <button disabled={!(v.lastStone >= 0)} onClick={locate}>
            {t("定位上一手")}
          </button>
        </div>
      )}
      <div ref={scroll} style={{ overflowX: "auto" }}>
        <div
          className={
            size === 19 ? "stones wideGo" + (zoom ? " enlarged" : "") : "stones"
          }
        >
          {v.grid.split("").map((stone, i) => {
            const k = byPoint.get(String(i)) ?? -1;
            return (
              <button
                key={i}
                data-last={i === v.lastStone}
                disabled={!active || k < 0}
                aria-label={
                  (i === v.lastStone ? t("上一手 ") : "") +
                  String.fromCharCode(65 + (i % size)) +
                  (size - Math.floor(i / size)) +
                  t(["空", "黑", "白"][Number(stone)])
                }
                onClick={() => send(k)}
              >
                {stone !== "0" ? (
                  <i className={stone === "1" ? "blackStone" : "whiteStone"} />
                ) : (size === 19
                    ? [60, 66, 72, 174, 180, 186, 288, 294, 300]
                    : [20, 24, 40, 56, 60]
                  ).includes(i) ? (
                  <small />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
      {!v.over && (
        <button disabled={!active} onClick={() => send(v.buttons.length - 1)}>
          {t("停一手")}
        </button>
      )}
    </>
  );
}
function Panel({
  paired = false,
  solo = false,
  v,
  send,
  active = true,
}: {
  v: Display;
  send: Send;
  active?: boolean;
  paired?: boolean;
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
      {v.log && !v.practice?.length && (
        <div className="receipt" role="status">
          {v.id === 7 ? (
            <details key={v.round}>
              <summary>
                {t(
                  "第 " +
                    v.round +
                    " 题 · " +
                    (v.awards ?? [])
                      .map(
                        (n, i) =>
                          (paired ? (i ? "墨 " : "朱 ") : "") + "+" + n + "　",
                      )
                      .join("") +
                    "看解析",
                )}
              </summary>
              {t(v.log)}
            </details>
          ) : (
            t(solo && v.id === 5 ? v.log.slice(1) : v.log)
          )}
        </div>
      )}
      {!!v.readings?.length && !v.practice?.length && (
        <details>
          <summary>{t("读已揭晓的原篇 · " + v.readings.length)}</summary>
          <div className="choices">
            {v.readings.map((url, i) => (
              <a
                key={i}
                style={{ padding: ".65rem", textDecoration: "underline" }}
                target="_blank"
                rel="noreferrer"
                href={url}
              >
                {t("读第" + (i + 1) + (v.id === 6 ? "关" : "题") + "原篇")} ↗
              </a>
            ))}
          </div>
        </details>
      )}
      {v.review.length > 1 && !v.practice?.length && (
        <details>
          <summary>{t("逐题回顾 · " + v.review.length)}</summary>
          {v.review.map((text, i) => (
            <div className="receipt" key={i}>
              {t("第 " + (i + 1) + " 题　" + text)}
            </div>
          ))}
        </details>
      )}
      {v.id === 7 && (
        <p>
          {t(
            paired
              ? "朱 " + v.score[0] + " · 墨 " + v.score[1] + " / 500"
              : "卷分 " + v.score[0] + " / 500",
          )}
        </p>
      )}
      {v.id === 11 && (
        <>
          <ol className="su-route">
            {" "}
            {["眉山", "汴京", "杭州", "乌台", "黄州", "惠州", "儋州"].map(
              (x, i) => (
                <li key={x} aria-current={i === v.round ? "step" : undefined}>
                  {t(x)}
                </li>
              ),
            )}
          </ol>
          {v.over && <a href="/fengya?q=苏轼">{t("再读东坡 · 文渊阁")} →</a>}
        </>
      )}
      {v.id === 10 && <GoBoard v={v} active={active} send={send} />}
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
        <>
          <h2>
            {t(
              solo && v.id === 5
                ? "挑战完成 · 答对 " + (v.score[0] + v.score[1]) + " 句"
                : v.over,
            )}
          </h2>
          {!!v.practice?.length && <Revisit v={v} paired={paired} />}{" "}
        </>
      ) : v.id === 9 || v.id === 8 || v.id === 10 ? null : v.id === 0 ? (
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
  const t = useT(),
    [notice, note] = useState("");
  const slot = "mdj-solo-65-" + id;
  function save() {
    try {
      localStorage.setItem(slot, JSON.stringify(g));
      note("已存入本机，此玩法保留一份。");
    } catch {
      note("本机无法写入存档。");
    }
  }
  function resume() {
    try {
      const old = JSON.parse(localStorage.getItem(slot) || "null");
      if (old?.id !== id) throw Error();
      view(old);
      set(old);
      note("已续上本机存档。");
    } catch {
      note("没有可用存档。");
    }
  }
  return (
    <>
      {[8, 9, 10].includes(id) && (
        <>
          <div className="choices">
            <button onClick={save}>{t("存到本机")}</button>
            <button onClick={resume}>{t("读取存档")}</button>
          </div>
          <small role="status">
            {t(notice || "每款游戏一个本机存档，再存会覆盖。")}
          </small>
        </>
      )}
      {id === 10 && g.round === 0 && (
        <Rules
          id={id}
          value={selected}
          change={(n) => {
            choose(n);
            set(fresh(id, n));
          }}
        />
      )}
      {id === 9 && !g.seen.length && (
        <Volumes
          selected={selected}
          choose={(n) => {
            choose(n);
            set(fresh(9, n));
          }}
        />
      )}
      <Panel
        solo
        v={view(g)}
        send={(i) => set(id === 10 ? teamMove(g, i) : advance(g, i))}
      />
    </>
  );
}
function explain(id: number, classic: boolean) {
  if ([0, 1, 2, 4, 10].includes(id))
    return id === 10
      ? "两人共同执黑，对战白方电脑。谁都能落子。"
      : "两人同执朱方对电脑，谁都能走。若同时操作，先落的一步生效。";
  if (id === 3)
    return "同一壶距、同一风力，各投五次。两人都投完这一轮再公布结果。";
  if (id === 5 && !classic)
    return "同答十题，各自选下句。交齐才揭晓，每题一分。";
  if (id === 11) return "两人都能选信物和答题，共写一册东坡行记。";
  if (id === 7) return "同猜五位作者，交齐后各自评分，比较五题总分。";
  if (id === 5) return "两人随时选句，共同接完本卷。";
  return id === 6
    ? "都能猜字，共用六次失误机会。"
    : id === 8
      ? "同乘一舟，两人都能探访和行舟。"
      : "共同查案，两人都能查阅证物和推断。";
}
export function Online({ id }: { id: number }) {
  const t = useT(),
    [s, set] = useState<Snapshot | null>(null),
    [input, type] = useState(""),
    [msg, say] = useState(""),
    [busy, lock] = useState(false),
    pending = useRef(false);
  const [together, mode] = useState(false),
    reading = useRef<AbortController | null>(null),
    failures = useRef(0),
    quiet = useRef(0);
  const [syncText, labelSync] = useState("同步局面");
  const manual = useRef(false);
  useEffect(() => {
    if (syncText === "同步局面" || syncText === "同步中…") return;
    const timer = setTimeout(() => labelSync("同步局面"), 2200);
    return () => clearTimeout(timer);
  }, [syncText]);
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
    const poll = op === "read" && !resume;
    if (pending.current || (poll && reading.current)) return;
    const controller = poll ? new AbortController() : null;
    if (poll) reading.current = controller;
    else {
      reading.current?.abort();
      pending.current = true;
      lock(true);
    }
    const timeout = controller
      ? setTimeout(() => controller.abort("timeout"), 8000)
      : undefined;
    try {
      let next: Snapshot | null | "unchanged";
      if (controller && s) {
        const response = await fetch("/api/hall-sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: s.code, rev: s.rev }),
          cache: "no-store",
          signal: controller.signal,
        });
        if (response.status === 204) {
          if (manual.current) labelSync("已是最新");
          quiet.current++;
          failures.current = 0;
          say((old) => (old.startsWith("连接中断") ? "" : old));
          return;
        }
        if (!response.ok) throw Error();
        next = await response.json();
        if (controller.signal.aborted) return;
        if (manual.current) labelSync(next ? "局面已更新" : "同步失败");
      } else
        next = await room(
          op,
          resume ?? s?.code ?? input.trim().toLowerCase(),
          i,
          s?.rev ?? -1,
          p,
          a,
          selected,
          together,
        );
      if (next === "unchanged") return;
      failures.current = quiet.current = 0;
      if (!next) {
        if (poll) quiet.current = 50;
        say("请核对房间码、席位与有效期，或稍后重试。");
        return;
      }
      if (next.game.id !== id) {
        say("请切换至对应的游戏再加入。");
        return;
      }
      set((old) =>
        old && old.code === next.code && old.rev >= next.rev ? old : next,
      );
      if (!poll)
        say(
          next.conflict
            ? "同伴已更新局面，本次操作未执行。请按新局面重选。"
            : "",
        );
      else if (!pending.current)
        say((old) => (old.startsWith("连接中断") ? "" : old));
    } catch {
      if (controller?.signal.aborted && controller.signal.reason !== "timeout")
        return;
      failures.current++;
      say("连接中断，正在重新同步。");
      if (op === "play" && s) {
        try {
          const latest = await room("read", s.code);
          if (latest && latest !== "unchanged") {
            set((old) => (old && old.rev > latest.rev ? old : latest));
            say(
              latest.rev === s.rev
                ? "未收到落手，请重试。"
                : "已同步，请核对最新局面。",
            );
          } else say("请重新入席确认局面。");
        } catch {
          say("请重新入席确认局面。");
        }
      } else if (!poll) say("连接中断，请稍后重试。");
    } finally {
      clearTimeout(timeout);
      if (poll) {
        reading.current = null;
        if (manual.current)
          labelSync((old) =>
            old === "同步中…"
              ? controller?.signal.aborted
                ? "同步局面"
                : "同步失败"
              : old,
          );
        manual.current = false;
      } else {
        pending.current = false;
        lock(false);
      }
    }
  }
  useEffect(() => {
    if (!s || s.game.over) return;
    const ownTurn = s.active && (s.mode === "turn" || s.mode === "pair");
    let disposed = false,
      timer: ReturnType<typeof setTimeout>,
      running = false;
    const tick = async () => {
      if (disposed || running) return;
      clearTimeout(timer);
      if (document.hidden || !navigator.onLine) return;
      running = true;
      if (!document.getElementById("play-seat")?.hidden) await run("read");
      running = false;
      if (!disposed)
        timer = setTimeout(
          tick,
          failures.current
            ? Math.min(12000, 900 * 2 ** Math.min(failures.current, 4))
            : ownTurn
              ? 12000
              : quiet.current > 40
                ? 3500
                : quiet.current > 12
                  ? 1600
                  : 850,
        );
    };
    const wake = () => {
      quiet.current = 0;
      void tick();
    };
    timer = setTimeout(tick, ownTurn ? 12000 : 700);
    window.addEventListener("online", wake);
    window.addEventListener("pageshow", wake);
    document.addEventListener("visibilitychange", wake);
    return () => {
      disposed = true;
      clearTimeout(timer);
      reading.current?.abort();
      window.removeEventListener("online", wake);
      window.removeEventListener("pageshow", wake);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [s]);
  return (
    <>
      <p role="status">{t(msg)}</p>

      {!s ? (
        <>
          <p>
            {t(
              "开席后，把房间码私下给一位朋友。房间保留 24 小时。加入已有房间时，沿用房主的选择。",
            )}
          </p>
          <div className="tandem choices">
            <button aria-pressed={!together} onClick={() => mode(false)}>
              {t("轮流玩")}
            </button>
            <button aria-pressed={together} onClick={() => mode(true)}>
              {t("一起玩")}
            </button>
          </div>
          <p className="goal">
            {t(
              together
                ? explain(id, selected === 1)
                : "按游戏顺序轮流操作。轮到你时，按钮会亮起。",
            )}
          </p>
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
          {(id === 10 || (id === 0 && together)) && (
            <Rules id={id} ai={together} value={selected} change={choose} />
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
          {!s.game.over && (
            <button
              disabled={busy}
              onClick={() => {
                if (pending.current) return;
                quiet.current = 0;
                manual.current = true;
                labelSync("同步中…");
                void run("read");
              }}
            >
              {t(syncText)}
            </button>
          )}
          <p className="seat-state" role="status">
            {t(
              (s.mode === "turn" ? "轮流玩" : "一起玩") +
                " · " +
                (s.mode === "team"
                  ? id === 10
                    ? "共执黑方"
                    : "共执朱方"
                  : id === 10
                    ? s.seat
                      ? "白方"
                      : "黑方"
                    : s.seat
                      ? "墨方"
                      : "朱方") +
                " · " +
                (!s.ready
                  ? "待客入席"
                  : s.game.over
                    ? "终局"
                    : s.waiting
                      ? "已提交，等对方交齐"
                      : s.mode === "turn"
                        ? s.active
                          ? "轮到你"
                          : "等对方落手"
                        : s.mode === "pair"
                          ? "请独立提交"
                          : "两人均可操作"),
            )}
          </p>
          {s.mode !== "turn" && (
            <small>{t(explain(id, !s.game.challenge))}</small>
          )}
          {(id === 5 || id === 6) && s.mode === "turn" && !s.game.challenge && (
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
              key={
                id === 10
                  ? s.code
                  : id === 9 || id === 3
                    ? s.code + "-" + s.game.round
                    : s.rev
              }
              paired={s.mode === "pair"}
              v={s.game}
              active={!busy && s.active}
              send={(k, p, a) => run("play", k, p, a)}
            />
          )}
        </>
      )}
    </>
  );
}

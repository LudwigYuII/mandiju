import { useEffect, useState, useRef } from "react";
import { useT } from "./words";
const rooms = [
  ["弈秋楼", "松窗下，棋子落在榧木案上。", 16, 34, 0, 1],
  ["掷玉亭", "亭外荷香，亭内双骰与骨牌。", 29, 73, 2, 4],
  ["水云榭", "临池投壶，也可解缆远游。", 50, 29, 3, 8],
  ["流觞斋", "一字起令，半句寻诗。", 71, 73, 5, 6],
  ["藏卷阁", "辨认旧句，翻查案卷。", 85, 36, 7, 9],
] as const;
export function Garden({
  games,
  open,
}: {
  games: string[][];
  open: (n: number) => void;
}) {
  const t = useT(),
    [at, go] = useState(-1),
    spot = rooms[at];
  return (
    <div className="garden">
      <div className="grounds" style={{"--garden-art":"url(/assets/youyuan.webp)"} as React.CSSProperties}>
        {rooms.map(([name, , x, y], i) => (
          <button
            key={name}
            aria-pressed={i === at}
            style={{ left: x + "%", top: y + "%" }}
            onClick={() => go(i === at ? -1 : i)}
          >
            {t(name)}
          </button>
        ))}
      </div>
      <div className="threshold" aria-live="polite">
        {spot ? (
          <>
            <p>{t(spot[1])}</p>
            {[spot[4], spot[5], ...(at===0?[10]:at===2?[11]:[])].map((n) => (
              <button key={n} onClick={() => open(n)}>
                {t(games[n][0])} ↘
              </button>
            ))}
          </>
        ) : (
          <p>{t("点楼亭入席，或从下方直接选戏。")}</p>
        )}
      </div>
    </div>
  );
}
function synth() {
  const ctx = new AudioContext();
  const noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate),
    data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  function voice(
    freq: number,
    volume: number,
    seconds: number,
    texture = false,
  ) {
    const g = ctx.createGain(),
      now = ctx.currentTime;
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(volume, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.00001, now + seconds);
    g.connect(ctx.destination);
    if (texture) {
      const n = ctx.createBufferSource(),
        f = ctx.createBiquadFilter();
      n.buffer = noise;
      f.type = "bandpass";
      f.frequency.value = freq;
      n.connect(f).connect(g);
      n.start();
      n.stop(now + seconds);
    } else {
      const o = ctx.createOscillator();
      o.frequency.value = freq;
      o.connect(g);
      o.start();
      o.stop(now + seconds);
    }
  }
  let stream: AudioBufferSourceNode | undefined;
  return {
    ctx,
    ambience(mode: number) {
      stream?.stop();
      stream = undefined;
      if (mode < 2) return;
      stream = ctx.createBufferSource();
      stream.buffer = noise;
      stream.loop = true;
      const filter = ctx.createBiquadFilter(),
        gain = ctx.createGain();
      filter.type = mode === 2 ? "lowpass" : "bandpass";
      filter.frequency.value = mode === 2 ? 680 : 4100;
      gain.gain.value = mode === 2 ? 0.12 : 0.048;
      stream.connect(filter).connect(gain).connect(ctx.destination);
      stream.start();
    },
    play(piece: boolean) {
      if (piece) {
        voice(496, 0.09, 0.085);
        voice(926, 0.042, 0.052);
        voice(1800, 0.11, 0.06, true);
      } else voice(2400, 0.1, 0.23, true);
    },
  };
}
export function useSound() {
  const [mode, set] = useState(0),
    audio = useRef<ReturnType<typeof synth> | null>(null);
  useEffect(() => {
    const visibility = () => {
      const ctx = audio.current?.ctx;
      if (ctx)
        void (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {});
    };
    document.addEventListener("visibilitychange", visibility);
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      void audio.current?.ctx.close();
      audio.current = null;
    };
  }, []);
  function change(n: number) {
    if (n === 0) {
      void audio.current?.ctx.close();
      audio.current = null;
      set(0);
      return;
    }
    try {
      const a = (audio.current ??= synth());
      void a.ctx.resume().catch(() => set(-1));
      a.ambience(n);
      a.play(false);
      set(n);
    } catch {
      set(-1);
    }
  }
  return {
    mode,
    change,
    play: (piece: boolean) => {
      if (mode > 0) audio.current?.play(piece);
    },
  };
}


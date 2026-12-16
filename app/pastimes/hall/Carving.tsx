import { useEffect, useState } from "react";
import { useT } from "./words";
// Sample a solid of revolution at every pixel, then shade its surface normal.
function material(kind: number, light: number) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!,
    image = ctx.createImageData(128, 128);
  for (let i = 0; i < 128 ** 2; i++) {
    const x = ((i % 128) - 63.5) / 64,
      y = (Math.floor(i / 128) - 63.5) / 64,
      r = Math.hypot(x, y);
    if (r > 1) continue;
    const z = Math.sqrt(1 - r * r),
      slope =
        kind === 2
          ? r > 0.93
            ? 3
            : r > 0.76 && r < 0.85
              ? Math.sin((r - 0.76) * 70) * 0.55
              : 0
          : (0.58 * r) / Math.max(z, 0.001);
    const inv = 1 / Math.hypot(slope, 1),
      nx = (x * slope * inv) / r,
      ny = (y * slope * inv) / r;
    const diffuse = Math.max(0, nx * light * 0.55 - ny * 0.55 + 0.625 * inv);
    const shine = Math.pow(
      Math.max(0, nx * light * 0.305 - ny * 0.305 + 0.902 * inv),
      45,
    );
    const base = [
      [30, 34, 39],
      [240, 236, 222],
      [253, 209, 145],
    ][kind];
    const grain =
      kind === 2 ? Math.sin(y * 120 + Math.sin(x * 4 + y * 3) * 2) * 4 : 0;
    for (let k = 0; k < 3; k++)
      image.data[4 * i + k] =
        base[k] * (0.55 + 0.58 * diffuse) +
        shine * (kind === 2 ? 25 : 95) +
        grain;
    image.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  return "url(" + c.toDataURL() + ")";
}
export default function Carving() {
  const t = useT(),
    [light, turn] = useState(-1);
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".playhall");
    if (root && light)
      for (let i = 0; i < 3; i++)
        root.style.setProperty("--piece" + i, material(i, light));
    root?.classList.toggle("carved", !!light);
    return () => root?.classList.remove("carved");
  }, [light]);
  return (
    <label>
      {t("棋具光照 ")}
      <select value={light} onChange={(e) => turn(Number(e.target.value))}>
        <option value="-1">{t("左窗")}</option>
        <option value="1">{t("右窗")}</option>
        <option value="0">{t("素面")}</option>
      </select>
    </label>
  );
}

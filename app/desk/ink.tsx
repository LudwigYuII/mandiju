"use client";

import { useRef, useState, type FormEvent } from "react";
import { UiText } from "@/components/UiText";

export default function Ink() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState(false);
  async function render(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const file = data.get("photo");
    setReady(false);
    setWorking(true);
    setError(false);
    try {
      if (!(file instanceof File) || !/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 12_000_000) throw Error();
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
      const width = Math.max(1, Math.round(bitmap.width * scale));
      const height = Math.max(1, Math.round(bitmap.height * scale));
      const output = canvas.current!;
      output.width = width;
      output.height = height;
      const ctx = output.getContext("2d")!;
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(bitmap, 0, 0, width, height);
      bitmap.close();
      const image = ctx.getImageData(0, 0, width, height);
      const pixels = image.data;
      const gray = new Uint8Array(width * height);
      for (let i = 0; i < gray.length; i++)
        gray[i] = (pixels[i*4]*54 + pixels[i*4+1]*183 + pixels[i*4+2]*19) / 256;
      for (let i = 0; i < gray.length; i++) {
        const right = i % width < width-1 ? gray[i+1] : gray[i];
        const below = gray[i+width] ?? gray[i];
        const edge = Math.min(1,(Math.abs(gray[i]-right)+Math.abs(gray[i]-below))/88);
        const tone = data.get("mode")==="rub" ? (gray[i]>142 && edge<.45 ? .91 : .14+gray[i]/1800)
          : Math.max(.07, Math.pow(gray[i]/255,.65)-edge*.28);
        pixels[i*4] = tone*249; pixels[i*4+1] = tone*244; pixels[i*4+2] = tone*229;
      }
      ctx.putImageData(image,0,0);
      const caption = String(data.get("caption") || "").trim().slice(0,36);
      if (caption) {
        output.height = height+58;
        ctx.putImageData(image,0,0);
        ctx.fillStyle = "#f7f4ec"; ctx.fillRect(0,height,width,58);
        ctx.fillStyle = "#292722"; ctx.font = "20px serif";
        ctx.fillText(caption,12,height+35,Math.max(1,width-24));
      }
      setReady(true);
    } catch { setError(true); } finally { setWorking(false); }
  }
  function download() {
    canvas.current?.toBlob(blob=>{
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url; link.download = "mandiju-ink.png"; link.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
    });
  }
  return <div className="space-y-6">
    <p><UiText text="照片在浏览器内完成风格化处理。支持 JPEG、PNG、WebP，最大 12 MB。"/></p>
    <form onSubmit={render} className="card space-y-4 p-6">
      <label className="block"><UiText text="照片"/> <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" required/></label>
      <label className="block"><UiText text="风格"/> <select className="input" name="mode"><option value="ink"><UiText text="水墨风"/></option><option value="rub"><UiText text="拓片风"/></option></select></label>
      <label className="block"><UiText text="题句（选填）"/> <input className="input" name="caption" maxLength={36}/></label>
      <button className="btn" disabled={working}><UiText text={working?"正在处理…":"生成预览"}/></button>
    </form>
    {error&&<p role="alert"><UiText text="无法读取这张照片，请检查格式与大小。"/></p>}
    <canvas ref={canvas} hidden={!ready} className="max-w-full" aria-label="滤镜预览"/>
    {ready&&<button type="button" className="btn-ghost" onClick={download}><UiText text="保存图片"/></button>}
  </div>;
}

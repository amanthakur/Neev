"use client";

// Pick or drop a photo, move and zoom it inside the circle, and save a 256px square.
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Button, Dialog, DialogContent, DialogFooter, Range } from "@amanthakur/neev";

const P = 224; // preview size in px
const OUT = 256;

type Img = { el: HTMLImageElement; w: number; h: number; url: string };

export function PhotoEditor({ open, onOpenChange, onSave }: { open: boolean; onOpenChange: (open: boolean) => void; onSave: (dataUrl: string) => void }) {
  const [img, setImg] = useState<Img>();
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [error, setError] = useState<string>();
  const [over, setOver] = useState(false);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => () => {
    if (img) URL.revokeObjectURL(img.url);
  }, [img]);

  const scale = img ? (P / Math.min(img.w, img.h)) * zoom : 1;
  const limit = (v: { x: number; y: number }, s = scale) =>
    img ? { x: Math.max(-(img.w * s - P) / 2, Math.min((img.w * s - P) / 2, v.x)), y: Math.max(-(img.h * s - P) / 2, Math.min((img.h * s - P) / 2, v.y)) } : v;

  const load = (file?: File) => {
    setError(undefined);
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("That file isn't an image. Choose a JPG, PNG or WebP.");
    if (file.size > 10 * 1024 * 1024) return setError("That photo is over 10 MB. Choose a smaller one.");
    const url = URL.createObjectURL(file);
    const el = new Image();
    el.onload = () => {
      setImg({ el, w: el.naturalWidth, h: el.naturalHeight, url });
      setZoom(1);
      setPos({ x: 0, y: 0 });
    };
    el.onerror = () => {
      URL.revokeObjectURL(url);
      setError("This browser can't open that image. Try a JPG or PNG.");
    };
    el.src = url;
  };

  const save = () => {
    if (!img) return;
    const c = document.createElement("canvas");
    c.width = c.height = OUT;
    const k = OUT / P;
    const g = c.getContext("2d");
    if (!g) return;
    g.drawImage(img.el, ((P - img.w * scale) / 2 + pos.x) * k, ((P - img.h * scale) / 2 + pos.y) * k, img.w * scale * k, img.h * scale * k);
    onSave(c.toDataURL("image/jpeg", 0.86));
    close(false);
  };
  const close = (o: boolean) => {
    if (!o) {
      setImg(undefined);
      setError(undefined);
    }
    onOpenChange(o);
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (!img) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: pos.x, y: pos.y, px: e.clientX, py: e.clientY };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (d) setPos(limit({ x: d.x + e.clientX - d.px, y: d.y + e.clientY - d.py }));
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 20 : 5;
    const map: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const m = map[e.key];
    if (!m) return;
    e.preventDefault();
    setPos(limit({ x: pos.x + m[0], y: pos.y + m[1] }));
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent title="Change photo" description="Move and zoom the photo so your face sits in the circle." size="sm">
        <div className="ac-photo">
          {img ? (
            <div
              className="ac-photo__stage"
              role="group"
              tabIndex={0}
              aria-label="Photo position. Drag it, or use the arrow keys to move it."
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={() => (drag.current = null)}
              onPointerCancel={() => (drag.current = null)}
              onKeyDown={key}
            >
              <img
                src={img.url}
                alt=""
                draggable={false}
                style={{ width: img.w * scale, height: img.h * scale, left: (P - img.w * scale) / 2 + pos.x, top: (P - img.h * scale) / 2 + pos.y }}
              />
            </div>
          ) : (
            <div
              className="ac-photo__drop"
              data-over={over || undefined}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(true);
              }}
              onDragLeave={() => setOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setOver(false);
                load(e.dataTransfer.files[0]);
              }}
            >
              <span>Drop a photo here</span>
              <span>or</span>
              <Button size="sm" onClick={() => input.current?.click()}>
                Choose a photo
              </Button>
            </div>
          )}
          <input ref={input} type="file" accept="image/*" className="nv-sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => load(e.target.files?.[0])} />
          {error && (
            <p className="ac-error" role="alert">
              {error}
            </p>
          )}
          {img && (
            <>
              <Range
                label="Zoom"
                min={1}
                max={3}
                step={0.05}
                value={zoom}
                formatValue={(v) => `${Math.round(v * 100)}%`}
                onChange={(z) => {
                  setZoom(z);
                  setPos((p) => limit(p, (P / Math.min(img.w, img.h)) * z));
                }}
              />
              <Button size="sm" variant="ghost" onClick={() => input.current?.click()}>
                Choose another photo
              </Button>
            </>
          )}
        </div>
        <DialogFooter>
          <Button onClick={() => close(false)}>Cancel</Button>
          <Button variant="primary" disabled={!img} onClick={save}>
            Save photo
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

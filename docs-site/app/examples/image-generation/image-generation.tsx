"use client";

// Example image generation screen. The pictures are drawn patterns (see art.ts), not real AI output.
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Button,
  ChipGroup,
  CopyButton,
  Label,
  NumberField,
  ProgressCircle,
  SegmentedControl,
  Textarea,
  ThemeToggle,
  UsageLimit,
} from "@amanthakur/neev";
import { drawArt, toDataUrl } from "./art";
import "./image-generation.css";

type Shape = "square" | "portrait" | "wide";
const SIZE: Record<Shape, [number, number]> = { square: [480, 480], portrait: [384, 512], wide: [640, 360] };
type Batch = { id: number; prompt: string; style: string; shape: Shape; images: { seed: number; progress: number; url?: string }[] };

const STYLES = [
  { value: "indigo", label: "Indigo dabu" },
  { value: "madder", label: "Madder red" },
  { value: "sage", label: "Sage and rust" },
  { value: "night", label: "Night market" },
];

// Two finished batches to start with, so the page shows what it makes.
const example = (id: number, prompt: string, style: string, shape: Shape, n: number): Batch => ({
  id,
  prompt,
  style,
  shape,
  images: Array.from({ length: n }, (_, i) => ({ seed: id + i * 7919, progress: 1, url: toDataUrl(drawArt(id + i * 7919, style, ...SIZE[shape])) })),
});
const FIRST: Batch[] = [example(41, "Small flowers for a cotton bedsheet, evenly spaced", "indigo", "square", 3), example(77, "A bold border for the kantha quilt", "madder", "wide", 2)];

export function ImageGeneration() {
  const [prompt, setPrompt] = useState("A repeating flower block print for a bedsheet border");
  const [style, setStyle] = useState(["indigo"]);
  const [shape, setShape] = useState<Shape>("square");
  const [count, setCount] = useState<number | null>(2);
  const [batches, setBatches] = useState<Batch[]>(FIRST);
  const [used, setUsed] = useState(31);
  const [error, setError] = useState("");
  const timers = useRef<ReturnType<typeof setInterval>[]>([]);
  useEffect(() => () => timers.current.forEach(clearInterval), []);
  const busy = batches.some((b) => b.images.some((i) => !i.url));
  const n = count ?? 1;

  const generate = (e: FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return setError("Describe the picture you want.");
    if (used + n > 40) return setError(`That needs ${n} credits and you have ${40 - used} left.`);
    setError("");
    const id = Date.now();
    const s = style[0] ?? "indigo";
    const [w, h] = SIZE[shape];
    setUsed((u) => u + n);
    setBatches((all) => [{ id, prompt: prompt.trim(), style: s, shape, images: Array.from({ length: n }, (_, i) => ({ seed: id + i * 7919, progress: 0 })) }, ...all]);
    const t = setInterval(() => {
      setBatches((all) =>
        all.map((b) => {
          if (b.id !== id) return b;
          const images = b.images.map((img, i) => {
            if (img.url) return img;
            const progress = Math.min(1, img.progress + 0.12 + i * 0.03);
            return progress >= 1 ? { ...img, progress, url: toDataUrl(drawArt(img.seed, s, w, h)) } : { ...img, progress };
          });
          if (images.every((i) => i.url)) clearInterval(t);
          return { ...b, images };
        }),
      );
    }, 260);
    timers.current.push(t);
  };

  return (
    <div className="ig">
      <form className="ig__panel" onSubmit={generate} noValidate>
        <div className="ig__top">
          <h1>Make an image</h1>
          <ThemeToggle />
        </div>
        <div className="ig__field">
          <Label htmlFor="ig-prompt">Describe it</Label>
          <Textarea id="ig-prompt" rows={4} value={prompt} onChange={(e) => setPrompt(e.target.value)} aria-describedby={error ? "ig-error" : "ig-help"} aria-invalid={!!error || undefined} />
          {error ? (
            <p id="ig-error" className="ig__error" role="alert">
              {error}
            </p>
          ) : (
            <p id="ig-help" className="ig__help">
              Say what, where it will be used and the mood. Patterns work best.
            </p>
          )}
        </div>
        <div className="ig__field">
          <span className="nv-label" id="ig-style">
            Style
          </span>
          <ChipGroup label="Style" multiple={false} options={STYLES} value={style} onValueChange={(v) => setStyle(v.length ? v : style)} />
        </div>
        <div className="ig__field">
          <span className="nv-label">Shape</span>
          <SegmentedControl
            label="Shape"
            fullWidth
            value={shape}
            onValueChange={(v) => setShape(v as Shape)}
            options={[
              { value: "square", label: "Square" },
              { value: "portrait", label: "Tall" },
              { value: "wide", label: "Wide" },
            ]}
          />
        </div>
        <div className="ig__field">
          <Label htmlFor="ig-count">How many</Label>
          <NumberField id="ig-count" value={count} onValueChange={setCount} min={1} max={4} unit={n === 1 ? "image" : "images"} />
        </div>
        <Button type="submit" variant="primary" size="lg" loading={busy}>
          {busy ? "Making images" : `Make ${n} image${n === 1 ? "" : "s"}`}
        </Button>
        <UsageLimit label="Image credits" used={used} limit={40} resets="on 1 January" appearance="inline" action={<Button size="xs">Get more</Button>} />
      </form>

      <main className="ig__results" aria-label="Your images">
        {batches.map((b) => (
            <section key={b.id} className="ig__batch" aria-label={b.prompt}>
              <header>
                <p>{b.prompt}</p>
                <CopyButton value={b.prompt} label="Copy prompt" iconOnly size="sm" variant="ghost" />
              </header>
              <ul className="ig__grid" data-shape={b.shape}>
                {b.images.map((img, i) =>
                  img.url ? (
                    <li key={img.seed}>
                      <img src={img.url} alt={`${b.prompt}, version ${i + 1}, in ${STYLES.find((s) => s.value === b.style)?.label}`} />
                      <div className="ig__actions">
                        <Button size="sm" href={img.url} download={`neev-print-${i + 1}.svg`}>
                          Download
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => {
                            setPrompt(b.prompt);
                            setStyle([b.style]);
                            setShape(b.shape);
                          }}
                        >
                          Use settings
                        </Button>
                      </div>
                    </li>
                  ) : (
                    <li key={img.seed} className="ig__pending">
                      <ProgressCircle label={`Making version ${i + 1}`} value={img.progress} />
                    </li>
                  ),
                )}
              </ul>
            </section>
        ))}
        <p className="ig__note">These are drawn patterns for the example, not real AI images.</p>
      </main>
    </div>
  );
}

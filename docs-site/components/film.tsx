"use client";

import { Button } from "@amanthakur/neev";
import { useRef, useState } from "react";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** The doorway film. It has music, so it waits for a press, and nothing loads before that. */
export function Film() {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  return (
    <figure className="film">
      <video
        ref={video}
        poster={`${BASE}/brand/neev-doorway-film.webp`}
        src={`${BASE}/brand/neev-doorway-film.mp4`}
        width={1920}
        height={1080}
        preload="none"
        playsInline
        controls={started}
        tabIndex={started ? 0 : -1}
        aria-label="The Neev film. Neev opens its door onto another arch, and so on through all four characters. Then the letters of its name jump into place and become its face."
        onEnded={() => {
          setStarted(false);
          video.current?.load();
        }}
      >
        <track kind="captions" src={`${BASE}/brand/neev-doorway-film.vtt`} srcLang="en" label="English" />
      </video>
      {!started && (
        <Button
          variant="primary"
          size="lg"
          icon="play"
          className="film__play"
          onClick={() => {
            setStarted(true);
            void video.current?.play();
            video.current?.focus();
          }}
        >
          Play with sound, 18 seconds
        </Button>
      )}
    </figure>
  );
}

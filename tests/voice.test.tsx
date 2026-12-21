import { afterEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { micErrorMessage, useMicrophone, useRecorder, useSpeechToText, useTextToSpeech, formatClock } from "../src/index.ts";

const track = () => ({ stop: vi.fn(), enabled: true });
function fakeStream() {
  const t = track();
  return { getTracks: () => [t], getAudioTracks: () => [t], track: t } as unknown as MediaStream & { track: ReturnType<typeof track> };
}
function setMedia(impl: () => Promise<MediaStream>) {
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: vi.fn(impl), enumerateDevices: vi.fn(async () => []) } });
}
afterEach(() => {
  vi.unstubAllGlobals();
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: undefined });
});

describe("useMicrophone", () => {
  it("explains a blocked microphone in words people can act on", async () => {
    setMedia(() => Promise.reject(new DOMException("no", "NotAllowedError")));
    const { result } = renderHook(() => useMicrophone());
    await act(async () => {
      await result.current.start();
    });
    expect(result.current.status).toBe("blocked");
    expect(result.current.error).toMatch(/Allow it in your browser/);
  });

  it("turns on, mutes, and releases the mic when stopped", async () => {
    const s = fakeStream();
    setMedia(async () => s);
    const { result } = renderHook(() => useMicrophone());
    await act(async () => {
      await result.current.start();
    });
    expect(result.current.status).toBe("on");
    act(() => result.current.setMuted(true));
    expect(s.track.enabled).toBe(false);
    act(() => result.current.stop());
    expect(s.track.stop).toHaveBeenCalled();
    expect(result.current.status).toBe("idle");
  });

  it("says when a browser has no microphone support", async () => {
    const { result } = renderHook(() => useMicrophone());
    await act(async () => {
      await result.current.start();
    });
    expect(result.current.status).toBe("unavailable");
  });

  it("maps every common error", () => {
    expect(micErrorMessage(new DOMException("", "NotFoundError")).message).toMatch(/No microphone found/);
    expect(micErrorMessage(new DOMException("", "NotReadableError")).message).toMatch(/busy in another app/);
  });
});

describe("useRecorder", () => {
  it("records, pauses, resumes and stops into a playable file", async () => {
    setMedia(async () => fakeStream());
    class FakeRecorder {
      static isTypeSupported = () => true;
      state = "inactive";
      mimeType = "audio/webm";
      ondataavailable: ((e: { data: Blob }) => void) | null = null;
      onstop: (() => void) | null = null;
      start() {
        this.state = "recording";
      }
      pause() {
        this.state = "paused";
      }
      resume() {
        this.state = "recording";
      }
      stop() {
        this.state = "inactive";
        this.ondataavailable?.({ data: new Blob(["abc"], { type: "audio/webm" }) });
        this.onstop?.();
      }
    }
    vi.stubGlobal("MediaRecorder", FakeRecorder);
    URL.createObjectURL = vi.fn(() => "blob:rec");
    URL.revokeObjectURL = vi.fn();
    const onStop = vi.fn();
    const { result } = renderHook(() => useRecorder({ onStop }));
    await act(async () => {
      await result.current.start();
    });
    expect(result.current.state).toBe("recording");
    act(() => result.current.pause());
    expect(result.current.state).toBe("paused");
    act(() => result.current.resume());
    act(() => result.current.stop());
    expect(result.current.state).toBe("stopped");
    expect(result.current.recording?.url).toBe("blob:rec");
    expect(onStop).toHaveBeenCalledOnce();
    act(() => result.current.discard());
    expect(result.current.state).toBe("idle");
  });
});

describe("useSpeechToText", () => {
  it("passes finished phrases on, and says when speech starts", async () => {
    let inst: { onresult: (e: unknown) => void } | undefined;
    class FakeSR {
      lang = "";
      continuous = false;
      interimResults = false;
      onresult = null;
      onerror = null;
      onend = null;
      constructor() {
        // eslint-disable-next-line @typescript-eslint/no-this-alias
        inst = this as never;
      }
      start() {}
      stop() {}
      abort() {}
    }
    vi.stubGlobal("webkitSpeechRecognition", FakeSR);
    const onFinal = vi.fn();
    const onSpeechStart = vi.fn();
    const { result } = renderHook(() => useSpeechToText({ onFinal, onSpeechStart }));
    expect(result.current.supported).toBe(true);
    act(() => result.current.start());
    act(() => inst!.onresult({ resultIndex: 0, results: [{ isFinal: false, 0: { transcript: "what sold" } }] }));
    expect(onSpeechStart).toHaveBeenCalledOnce();
    expect(result.current.interim).toBe("what sold");
    act(() => inst!.onresult({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: "what sold best" } }] }));
    expect(onFinal).toHaveBeenCalledWith("what sold best");
  });

  it("says when the browser can't do it", () => {
    const { result } = renderHook(() => useSpeechToText());
    expect(result.current.supported).toBe(false);
    act(() => result.current.start());
    expect(result.current.error).toMatch(/type instead/);
  });
});

describe("useTextToSpeech and formatClock", () => {
  it("still finishes when the browser can't speak", () => {
    const onEnd = vi.fn();
    const { result } = renderHook(() => useTextToSpeech());
    act(() => result.current.speak("Hello", { onEnd }));
    expect(onEnd).toHaveBeenCalled();
    expect(formatClock(65)).toBe("1:05");
  });
});

import { type Say } from "./labels.tsx";
export type MicStatus = "idle" | "asking" | "on" | "blocked" | "unavailable" | "error";
export type MicrophoneOptions = {
    /** A device id from `devices`, to pick a microphone. */
    deviceId?: string;
};
export type Microphone = {
    status: MicStatus;
    /** What went wrong, in words people can act on. */
    error?: string;
    stream: MediaStream | null;
    /** For live levels and waveforms. Available while the mic is on. */
    analyser: AnalyserNode | null;
    /** Microphones on this device. Names appear after permission is given. */
    devices: MediaDeviceInfo[];
    /** Ask for the mic. Call this from a button press, never on page load. */
    start: () => Promise<MediaStream | null>;
    stop: () => void;
    muted: boolean;
    setMuted: (muted: boolean) => void;
};
/** Turns a getUserMedia error into a sentence that says what to do. */
export declare function micErrorMessage(e: unknown, tr?: Say): {
    status: MicStatus;
    message: string;
};
export declare function useMicrophone({ deviceId }?: MicrophoneOptions): Microphone;
/** The loudness of an analyser right now, from 0 to 1. Call it inside requestAnimationFrame. */
export declare function readLevel(analyser: AnalyserNode, buffer?: Uint8Array<ArrayBuffer>): number;
export type Recording = {
    blob: Blob;
    url: string;
    duration: number;
    mimeType: string;
};
export type RecorderState = "idle" | "recording" | "paused" | "stopped";
export type RecorderOptions = MicrophoneOptions & {
    /** Stops by itself after this many seconds. */
    maxSeconds?: number;
    onStop?: (recording: Recording) => void;
};
export type Recorder = {
    state: RecorderState;
    /** Seconds recorded so far, not counting pauses. */
    elapsed: number;
    recording: Recording | null;
    mic: Microphone;
    supported: boolean;
    start: () => Promise<void>;
    pause: () => void;
    resume: () => void;
    stop: () => void;
    /** Throw away the recording and go back to idle. */
    discard: () => void;
};
export declare function useRecorder({ maxSeconds, onStop, ...micOptions }?: RecorderOptions): Recorder;
/** Loudness peaks of a recording, from 0 to 1, for drawing its waveform. */
export declare function getPeaks(blob: Blob, count?: number): Promise<number[]>;
/** "1:05" from seconds, for recordings and players. */
export declare const formatClock: (s: number) => string;
export type SpeechToTextOptions = {
    /** A language code like "en-IN" or "hi-IN". */
    lang?: string;
    /** Keep listening after a pause. */
    continuous?: boolean;
    /** Called with each finished phrase. */
    onFinal?: (text: string) => void;
    /** Called as soon as speech starts, so a speaking agent can stop and listen. */
    onSpeechStart?: () => void;
};
export type SpeechToText = {
    supported: boolean;
    listening: boolean;
    /** What's being said right now, before it's final. */
    interim: string;
    error?: string;
    start: () => void;
    stop: () => void;
};
export declare function useSpeechToText({ lang, continuous, onFinal, onSpeechStart }?: SpeechToTextOptions): SpeechToText;
export type TextToSpeechOptions = {
    lang?: string;
    rate?: number;
    voice?: string;
};
export type TextToSpeech = {
    supported: boolean;
    speaking: boolean;
    voices: SpeechSynthesisVoice[];
    /** Speak, calling onWord with the character index of each word as it's said. */
    speak: (text: string, handlers?: {
        onWord?: (charIndex: number) => void;
        onEnd?: () => void;
    }) => void;
    /** Stop speaking now, as when people start talking over it. */
    cancel: () => void;
};
export declare function useTextToSpeech({ lang, rate, voice }?: TextToSpeechOptions): TextToSpeech;

import { type ReactNode } from "react";
import { type Recording } from "../lib/voice.ts";
import { type NeevCharacterKind } from "../components/brand.tsx";
export type VoiceState = "idle" | "listening" | "thinking" | "speaking" | "muted" | "off";
export type VoiceOrbProps = {
    state: VoiceState;
    /** The live microphone, so the orb leans toward your voice while listening. */
    analyser?: AnalyserNode | null;
    /** A level from 0 to 1 to follow instead, such as the agent's own voice while speaking. */
    level?: number;
    size?: "sm" | "md" | "lg" | "xl";
    /** Which of the four characters it is. */
    kind?: NeevCharacterKind;
    /** The agent's name, read out with its state: "Neev, listening". */
    name?: string;
    /** Show the state in words under the orb. Always on with reduced motion. */
    showLabel?: boolean;
    className?: string;
};
/** The agent's presence in a voice conversation: Neev, with arches that light up with the sound. While
 *  it speaks the door opens like a mouth, so the picture is also a level meter. The name is kept from the earlier, round version. */
export declare function VoiceOrb({ state, analyser, level, size, kind, name: nameProp, showLabel, className }: VoiceOrbProps): import("react").JSX.Element;
export type WaveformProps = {
    /** Live mode: draws the microphone's level as it happens. */
    analyser?: AnalyserNode | null;
    /** Playback mode: the recording's peaks, from 0 to 1 (see getPeaks). */
    peaks?: number[];
    /** How much has played, from 0 to 1. */
    progress?: number;
    /** Seconds, so the scrubber can say "0:12 of 0:40". */
    duration?: number;
    /** Makes it a scrubber: click, drag or use the arrow keys to move through the recording. */
    onSeek?: (fraction: number) => void;
    /** Number of bars. */
    bars?: number;
    label?: string;
    className?: string;
};
export declare function Waveform({ analyser, peaks, progress, duration, onSeek, bars, label: labelProp, className }: WaveformProps): import("react").JSX.Element;
export type AudioMessageProps = {
    /** The audio's address, such as a recording's url. */
    src: string;
    /** Seconds. Read from the audio if not given. */
    duration?: number;
    /** Loudness peaks. Worked out from the audio if not given. */
    peaks?: number[];
    /** What was said, shown when people ask for it. */
    transcript?: string;
    /** Who sent it; changes the colours. */
    from?: "you" | "agent";
    label?: string;
    className?: string;
};
/** A voice note: play and pause, scrub, change speed, and read what was said. */
export declare function AudioMessage({ src, duration: given, peaks: givenPeaks, transcript, from, label: labelProp, className }: AudioMessageProps): import("react").JSX.Element;
export type VoiceRecorderProps = {
    /** Called with the recording when someone keeps it. */
    onSave: (recording: Recording) => void;
    /** Stops by itself after this many seconds. */
    maxSeconds?: number;
    title?: ReactNode;
    saveLabel?: string;
    className?: string;
};
/** Record, pause, stop, listen back, then keep or discard. */
export declare function VoiceRecorder({ onSave, maxSeconds, title: titleProp, saveLabel: saveLabelProp, className }: VoiceRecorderProps): import("react").JSX.Element;
export type PushToTalkProps = {
    onStart: () => void;
    onEnd: () => void;
    /** Whether it's on now. Controlled by you. */
    active: boolean;
    disabled?: boolean;
    label?: string;
    className?: string;
};
/** Hold to talk, by pointer or by holding Space. A quick tap toggles it instead, for anyone who
 *  can't hold a button down. */
export declare function PushToTalk({ onStart, onEnd, active, disabled, label: labelProp, className }: PushToTalkProps): import("react").JSX.Element;

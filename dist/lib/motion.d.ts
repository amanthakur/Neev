/** Whether this person asked for less motion, right now. */
export declare const reducedMotion: () => boolean;
export type SpringOptions = {
    /** How strongly it pulls toward the target. Higher is snappier. */
    stiffness?: number;
    /** How quickly it calms down. Around 2 × √stiffness stops without bouncing. */
    damping?: number;
    mass?: number;
    /** Called every frame with the new value. Write styles here, not in React state. */
    onUpdate?: (value: number) => void;
    /** Called when it comes to rest. */
    onRest?: (value: number) => void;
};
export type SpringController = {
    /** Spring to a target, optionally starting with a speed in units per second (from a throw). */
    to: (target: number, velocity?: number) => void;
    /** Jump to a value with no motion, and stop. */
    set: (value: number) => void;
    /** Stop where it is, now. People can always interrupt motion. */
    stop: () => void;
    get: () => number;
    velocity: () => number;
    isMoving: () => boolean;
};
/** A physical spring that keeps its speed when you change its target mid-flight, so a throw or a
 *  grab feels continuous. Writes through onUpdate, so it never re-renders. */
export declare function useSpring(initial: number, options?: SpringOptions): SpringController;
export type FlipOptions = {
    duration?: number;
    easing?: string;
    scale?: boolean;
};
/** Move an element smoothly from where it was (`from`, measured before a change) to where it is
 *  now. Returns the animation, or null when there's nothing to do or motion is reduced. */
export declare function flip(el: Element, from: DOMRect, { duration, easing, scale }?: FlipOptions): Animation | null;
/** Children of the container with a data-flip-key glide to their new places whenever the list
 *  re-renders: after sorting, filtering, adding or removing. */
export declare function useFlipList<T extends HTMLElement>(options?: FlipOptions): import("react").RefObject<T | null>;
/** Something that opens, closes or changes size moves to its new height instead of jumping. Pass what
 *  changes it, like `open`. It starts from wherever it is, so people can change their mind midway. */
export declare function useHeightMotion<T extends HTMLElement>(change: unknown): import("react").RefObject<T | null>;
/** Measures the chosen child so one mark can slide to it. Sets --nv-slide-x and --nv-slide-w. */
export declare function useSlide<T extends HTMLElement>(change: unknown, chosen?: string): import("react").RefObject<T | null>;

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

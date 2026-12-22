/** True just after somebody pressed something. Use it to move only what a person caused. */
export declare const justPressed: (within?: number) => boolean;
/** Big things sink less than small ones: every press moves its edges by about the same few pixels. */
export declare const pressScale: (size: number) => number;
/** Turns the press motion on. ThemeProvider already does this; call it only if you don't use one. */
export declare function usePressMotion(): void;
/** The same as usePressMotion, as a component you can put in a server layout. */
export declare function PressMotion(): null;
/** True when this appeared because of a press, so it may make an entrance. False on page load, so
 *  a page never opens with everything moving. */
export declare function useEntrance(): boolean;

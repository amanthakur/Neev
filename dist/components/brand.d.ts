export declare const named: (label?: string) => {
    role: string;
    "aria-label": string;
    "aria-hidden"?: undefined;
} | {
    "aria-hidden": true;
    role?: undefined;
    "aria-label"?: undefined;
};
/** Inside the black tile: the arch in white. Below 44px the eyes are dots, because the letters
 *  would blur. */
export declare function NeevIconArt({ detailed }: {
    detailed: boolean;
}): import("react").JSX.Element;
export type NeevIconProps = {
    /** In pixels. Never smaller than 16. */
    size?: number;
    /** Names it for screen readers. Leave it out when “Neev” is written beside it. */
    label?: string;
    className?: string;
};
/** The app icon: the arch on its black tile. The same in light and dark. */
export declare function NeevIcon({ size, label, className }: NeevIconProps): import("react").JSX.Element;
/** The mark without its tile, for a moment with room around it, like a sign-in page. It takes the
 *  colour of the text around it, and the eyes turn with the theme. Use 40px or more. */
export declare function NeevMark({ size, label, className }: NeevIconProps): import("react").JSX.Element;
/** The name, drawn. It takes the colour of the text around it. */
export declare function NeevWordmark({ size, label, className }: {
    size?: number;
    label?: string;
    className?: string;
}): import("react").JSX.Element;
export declare const NEEV_CHARACTERS: readonly ["round", "pointed", "cusped", "stepped"];
export type NeevCharacterKind = (typeof NEEV_CHARACTERS)[number];
export type NeevMood = "calm" | "happy" | "focused" | "surprised" | "asleep";
/** A character on the brand grid, to place in a drawing of your own. NeevCharacter wraps it. */
export declare function NeevCharacterArt({ kind, mood }: {
    kind?: NeevCharacterKind;
    mood?: NeevMood;
}): import("react").JSX.Element;

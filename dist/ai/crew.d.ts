export declare const AGENT_SHAPES: readonly ["round", "pointed", "cusped", "stepped", "pebble", "petal", "bloom", "square", "spark", "cloud", "leaf", "gem", "moon"];
export declare const AGENT_EXPRESSIONS: readonly ["calm", "happy", "curious", "focused", "sleepy", "surprised"];
export declare const AGENT_COLORS: readonly ["own", "indigo", "rose", "sky", "jade", "amber", "slate"];
export type AgentShape = (typeof AGENT_SHAPES)[number];
export type AgentExpression = (typeof AGENT_EXPRESSIONS)[number];
export type AgentColor = (typeof AGENT_COLORS)[number];
declare const SIZES: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
};
export type AgentAvatarProps = {
    name: string;
    /** One of Neev's four characters, or a soft paper shape. */
    shape?: AgentShape;
    expression?: AgentExpression;
    /** "own" keeps the character's own colours. */
    color?: AgentColor;
    size?: keyof typeof SIZES;
    /** thinking looks up and sways; speaking moves the mouth. Both stay still with reduced motion. */
    state?: "idle" | "thinking" | "speaking";
    /** Hide from screen readers when the name is already next to it. */
    decorative?: boolean;
    className?: string;
};
/** A drawn face for an AI agent: one of Neev's four characters, or a soft paper shape, with eyes that blink hello.
 *  Give each agent its own shape and colour, so people tell them apart without reading. */
export declare function AgentAvatar({ name, shape, expression, color, size, state, decorative, className }: AgentAvatarProps): import("react").JSX.Element;
export type AgentAvatarGroupProps = {
    agents: Pick<AgentAvatarProps, "name" | "shape" | "expression" | "color" | "state">[];
    /** Shown before “+3”. */
    max?: number;
    size?: AgentAvatarProps["size"];
    className?: string;
};
/** Overlapping agent faces for a group chat or a team of agents. */
export declare function AgentAvatarGroup({ agents, max, size, className }: AgentAvatarGroupProps): import("react").JSX.Element;
export type AgentProfile = {
    name: string;
    /** A short role under the name: “Cloud engineer”. */
    label: string;
    description: string;
    shape: AgentShape;
    expression: AgentExpression;
    color: AgentColor;
    /** A language code, or "auto". */
    language: string;
    /** A voice name from the browser, "system" or "off". */
    voice: string;
    speed: number;
    notify: boolean;
};
export type AgentCreatorProps = {
    agent: AgentProfile;
    /** Called with the whole profile after every change. Save it yourself. */
    onChange: (agent: AgentProfile) => void;
    /** Shows a close button. */
    onClose?: () => void;
    title?: string;
    /** Language options as [code, name]. */
    languages?: [string, string][];
    /** The faces to choose from. Neev's four characters by default. */
    shapes?: readonly AgentShape[];
    /** Drop the header and edge, for a drawer or dialog that has its own title. */
    bare?: boolean;
    /** Play the sample with your own voice service instead of the browser's voices.
     *  Resolve when it finishes; stop playing when the signal aborts. */
    onPreview?: (request: {
        agent: AgentProfile;
        text: string;
        lang: string;
        signal: AbortSignal;
    }) => Promise<void> | void;
    className?: string;
};
export declare function AgentCreator({ agent, onChange, onClose, title: titleProp, languages, shapes, bare, onPreview, className }: AgentCreatorProps): import("react").JSX.Element;
export type ContextSegment = {
    label: string;
    tokens: number;
    color?: string; /** Listed but not loaded yet: left out of the bar and the total. */
    deferred?: boolean;
};
export type ContextGroup = {
    label: string;
    items: {
        label: string;
        tokens: number;
    }[];
};
export type PlanLimit = {
    label: string; /** From 0 to 1. */
    used: number;
    resets?: string;
};
export type AgentLimitsCardProps = {
    context: {
        max: number;
        segments: ContextSegment[];
        groups?: ContextGroup[];
    };
    /** The plan's name: “Team (5×)”. */
    plan?: string;
    planHref?: string;
    limits?: PlanLimit[];
    defaultExpanded?: boolean;
    onExpandedChange?: (open: boolean) => void;
    /** Tokens as text. Defaults to “820k”, “1M”. */
    format?: (tokens: number) => string;
    className?: string;
};
export declare const formatTokens: (n: number) => string;
/** How full an agent's memory for this chat is, what fills it, and how much of the plan is left.
 *  Opens to a breakdown; the bar keeps its colours so the two read together. */
export declare function AgentLimitsCard({ context, plan, planHref, limits, defaultExpanded, onExpandedChange, format, className }: AgentLimitsCardProps): import("react").JSX.Element;
export type AgentThinkingProps = {
    /** What it's doing, in a few words: “Searching the docs”. */
    label?: string;
    /** @deprecated There is one mark now, the moving arch. */
    variant?: "wave" | "orbit" | "sparkles" | "loop";
    /** @deprecated The label no longer shimmers. */
    shimmer?: boolean;
    /** Seconds since startedAt. */
    showTimer?: boolean;
    startedAt?: number;
    /** @deprecated The mark takes the accent. */
    tone?: "neutral" | "accent";
    className?: string;
};
/** The line that shows an agent is working, above the composer. The same as WorkIndicator, with a
 *  timer from the moment it appears. */
export declare function AgentThinking({ label: labelProp, showTimer, startedAt, className }: AgentThinkingProps): import("react").JSX.Element;
export {};

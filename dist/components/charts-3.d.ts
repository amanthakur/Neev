export type SankeyNode = {
    id: string;
    label: string;
    color?: string;
};
export type SankeyLink = {
    source: string;
    target: string;
    value: number;
};
export type SankeyChartProps = {
    /** Hide the title and description visually when a card header already shows them. */
    hideCaption?: boolean;
    nodes: SankeyNode[];
    /** Flows from one node to another. Nodes are placed in columns by how far they are from a start. */
    links: SankeyLink[];
    title: string;
    /** The takeaway in one sentence. */
    description?: string;
    format?: (value: number) => string;
    height?: number;
    className?: string;
};
/** How an amount splits and flows between stages: traffic to sign-ups, money in to money out.
 *  Every flow is also listed in a table for screen readers. */
export declare function SankeyChart({ hideCaption, nodes, links, title, description, format, height, className }: SankeyChartProps): import("react").JSX.Element;
export type RadialBarChartProps = {
    /** Hide the title and description visually when a card header already shows them. */
    hideCaption?: boolean;
    /** Up to five parts, laid along a half circle in order. */
    data: {
        label: string;
        value: number;
        color?: string;
    }[];
    title: string;
    description?: string;
    /** The full arc. Defaults to the sum of the values; set it to show “72 of 100 used”. */
    max?: number;
    /** The number under the arc. Defaults to the total. */
    centre?: string;
    /** The words under that number. */
    centreLabel?: string;
    format?: (value: number) => string;
    className?: string;
};
/** A half-circle meter split into parts: devices, plans, budget used. The legend gives every
 *  value, so nothing depends on colour or the arc. */
export declare function RadialBarChart({ hideCaption, data, title, description, max, centre, centreLabel, format, className }: RadialBarChartProps): import("react").JSX.Element;
export type StageBarsProps = {
    /** Hide the title and description visually when a card header already shows them. */
    hideCaption?: boolean;
    /** The stages in order, like Lead, Qualified, Proposal, Won. */
    stages: {
        label: string;
        value: number;
        color?: string;
    }[];
    title: string;
    description?: string;
    format?: (value: number) => string;
    /** What is counted, plural: “deals”. Used in the total. */
    unit?: string;
    className?: string;
};
/** One bar split by stage, with each stage's count and share below. For a pipeline, a queue or a
 *  status mix where the parts add up to a whole. */
export declare function StageBars({ hideCaption, stages, title, description, format, unit, className }: StageBarsProps): import("react").JSX.Element;

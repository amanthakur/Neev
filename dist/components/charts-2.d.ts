import { type _Common as Common, type _Datum as Datum } from "./chart.tsx";
export type AreaChartProps<T extends Datum> = Common<T> & {
    /** Stack the series on top of each other, so the top edge is the total. */
    stacked?: boolean;
};
/** Amounts over time as filled areas. Stacked, it shows how the parts make up the total. */
export declare function AreaChart<T extends Datum>(props: AreaChartProps<T>): import("react").JSX.Element;
export type ComboChartProps<T extends Datum> = Common<T> & {
    /** Keys of the series drawn as a line over the bars, like a target or an average. */
    lines: string[];
};
/** Bars for amounts with a line on top, like monthly orders against a target. */
export declare function ComboChart<T extends Datum>(props: ComboChartProps<T>): import("react").JSX.Element;
export type ScatterChartProps<T extends Datum> = Omit<Common<T>, "series"> & {
    /** The field on the vertical axis. */
    y: keyof T & string;
    xLabel: string;
    yLabel: string;
    /** A field that groups points by colour, like "channel". */
    group?: keyof T & string;
    /** Formats x values. */
    formatX?: (value: number) => string;
};
/** How two numbers relate, one dot per item: price against units sold, say. */
export declare function ScatterChart<T extends Datum>(props: ScatterChartProps<T>): import("react").JSX.Element;
export type RadarChartProps<T extends Datum> = Common<T> & {
    /** The highest value on every spoke. Defaults to the largest value. */
    max?: number;
};
/** Several measures around a circle, to compare a profile at a glance: how two products score on
 *  price, speed, support and so on. Best with 4 to 8 spokes. */
export declare function RadarChart<T extends Datum>(props: RadarChartProps<T>): import("react").JSX.Element;
export type BarListItem = {
    label: string;
    value: number;
    href?: string;
    icon?: string;
};
export type BarListProps = {
    items: BarListItem[];
    /** Names the list: “Top pages”. */
    title: string;
    /** The heading over the values column: “Visits”. */
    valueLabel?: string;
    format?: (value: number) => string;
    /** Show the share of the total after each value. */
    showShare?: boolean;
    className?: string;
};
/** A ranked list with a bar behind each row: top pages, top products, top cities. Easier to read
 *  than a bar chart when the names are long. */
export declare function BarList({ items, title, valueLabel: valueLabelProp, format, showShare, className }: BarListProps): import("react").JSX.Element;
export type FunnelStage = {
    label: string;
    value: number;
};
export type FunnelChartProps = {
    stages: FunnelStage[];
    title: string;
    /** The takeaway in one sentence. */
    description?: string;
    format?: (value: number) => string;
    /** Hide the title and description when a heading already shows them. */
    hideCaption?: boolean;
    className?: string;
};
/** How many people make it through each step, like visits, carts and orders, with the drop between
 *  steps spelled out. */
export declare function FunnelChart({ stages, title, description, hideCaption, format, className }: FunnelChartProps): import("react").JSX.Element;
export type HeatmapProps = {
    /** One entry per day: an ISO date and a count. Days not listed count as 0. */
    days: {
        date: string;
        value: number;
    }[];
    title: string;
    /** What is counted, plural: “orders”. */
    unit?: string;
    /** First day shown. Defaults to the earliest date given. */
    from?: string;
    /** Last day shown. Defaults to the latest date given. */
    to?: string;
    locale?: string;
    className?: string;
};
/** Activity per day across weeks, darker for busier days, like a contributions graph. Each cell
 *  says its date and count to screen readers, and the busiest day is named in the caption. */
export declare function Heatmap({ days, title, unit, from, to, locale, className }: HeatmapProps): import("react").JSX.Element;

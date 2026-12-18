import { type ReactNode } from "react";
export type Series = {
    key: string;
    label: string;
    /** Any CSS colour. Defaults to the chart tokens in order: var(--nv-chart-1), var(--nv-chart-2)… */
    color?: string;
    /** Draw a dashed line, for targets and forecasts. Line charts only. */
    dashed?: boolean;
};
type Datum = Record<string, unknown>;
type Common<T extends Datum> = {
    data: T[];
    /** The field that labels each point or bar, for example "month". */
    x: keyof T & string;
    series: Series[];
    /** Names the chart. */
    title: string;
    /** The takeaway in one sentence. Screen reader users hear it instead of seeing the picture. */
    description?: string;
    /** Hide the title and description visually when a card header already shows them. */
    hideCaption?: boolean;
    /** Formats values on the axis, in the tooltip and in the data table. */
    format?: (value: number) => string;
    /** Shorter format for axis labels. Defaults to `format`. */
    formatAxis?: (value: number) => string;
    height?: number;
    className?: string;
};
declare const colorOf: (s: Series, i: number) => string;
declare const num: (v: unknown) => number;
declare function useWidth(): readonly [import("react").RefObject<HTMLDivElement | null>, number];
/** The parts every chart shares: caption, legend, keyboard reading, tooltip and the data table. */
declare function ChartFrame<T extends Datum>({ data, x, series, title, description, hideCaption, format, height, className, active, setActive, children, }: Common<T> & {
    height: number;
    active: number | null;
    setActive: (i: number | null) => void;
    children: (width: number) => {
        svg: ReactNode;
        tipX: number;
        tipY: number;
    } | null;
}): import("react").JSX.Element;
declare const PAD: {
    top: number;
    right: number;
    bottom: number;
};
/** Round steps (1, 2, 2.5 or 5 times a power of ten), as few as fit the data. */
declare function yAxis(max: number, target: number, fmt: (v: number) => string): {
    top: number;
    values: number[];
    left: number;
};
export type LineChartProps<T extends Datum> = Common<T> & {
    /** Fill the area under the first series. */
    area?: boolean;
};
/** Values over time. Hover, tap or use the arrow keys to read each point. */
export declare function LineChart<T extends Datum>(props: LineChartProps<T>): import("react").JSX.Element;
export type BarChartProps<T extends Datum> = Common<T> & {
    /** vertical: bars rise from the bottom. horizontal: bars grow to the right, good for long names. */
    layout?: "vertical" | "horizontal";
};
/** Compare amounts across categories. Hover, tap or use the arrow keys to read each bar. */
export declare function BarChart<T extends Datum>(props: BarChartProps<T>): import("react").JSX.Element;
export { ChartFrame as _ChartFrame, yAxis as _yAxis, colorOf as _colorOf, num as _num, PAD as _PAD, useWidth as _useWidth };
export type { Common as _Common, Datum as _Datum };

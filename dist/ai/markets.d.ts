/** A ticker's letters in a tile. Neev draws no company logos; pass your licensed logo as `logo`. */
export declare function TickerMark({ symbol, logo, size }: {
    symbol: string;
    logo?: string;
    size?: "sm" | "md";
}): import("react").JSX.Element;
export type StockCompareCardProps = {
    /** Two to four shares. Values are prices over the same dates; the card compares % change. */
    series: {
        symbol: string;
        name: string;
        values: number[];
        color?: string;
    }[];
    /** The period: “this year”. */
    period: string;
    /** Labels under the start and end of the chart. */
    from?: string;
    to?: string;
    source?: string;
    className?: string;
};
/** Two or more shares on one chart, as % change from the same start, so different prices compare
 *  fairly. Each line also reads as text: “Apple +12.40% this year”. */
export declare function StockCompareCard({ series, period, from, to, source, className }: StockCompareCardProps): import("react").JSX.Element;
export type WatchItem = {
    symbol: string;
    name: string;
    price: number; /** % change today. */
    change: number;
    spark?: number[];
    logo?: string;
};
export type WatchlistProps = {
    items: WatchItem[];
    title?: string;
    currency?: string;
    locale?: string;
    /** Makes each row a button. */
    onSelect?: (symbol: string) => void;
    source?: string;
    className?: string;
};
/** The shares someone follows: price, today's change and the day's line. */
export declare function Watchlist({ items, title: titleProp, currency, locale, onSelect, source, className }: WatchlistProps): import("react").JSX.Element;
export type MarketSummaryProps = {
    /** The day: “Thursday, 17 December”. */
    title: string;
    indices: {
        name: string;
        value: number;
        change: number;
        spark?: number[];
    }[];
    /** Biggest moves among the shares you follow, or the market's. */
    movers?: {
        symbol: string;
        name: string;
        change: number;
    }[];
    /** One sentence on why the market moved, with its source in `source`. */
    note?: string;
    locale?: string;
    source?: string;
    className?: string;
};
/** How the market closed: the main indices, the biggest moves and one line on why. */
export declare function MarketSummary({ title, indices, movers, note, locale, source, className }: MarketSummaryProps): import("react").JSX.Element;

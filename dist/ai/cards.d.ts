import { type ReactNode } from "react";
import { type IconSource } from "../lib/icons.tsx";
export type UsageLimitProps = {
    /** What is counted: “Messages”, “Image credits”. */
    label: string;
    used: number;
    limit: number;
    /** When it fills up again, in words: “at 4:00 pm”, “on 1 January”. */
    resets?: string;
    /** Formats the numbers, like (n) => `${n} GB`. */
    format?: (n: number) => string;
    /** An action for when the limit is near, like an Upgrade button. */
    action?: ReactNode;
    /** card stands on its own; inline sits in a composer or a menu. */
    appearance?: "card" | "inline";
    className?: string;
};
/** How much of a plan's limit is used, with when it resets. Turns amber at 80% and red when
 *  it runs out, and always says what happens next in words, not only in colour. */
export declare function UsageLimit({ label, used, limit, resets, format, action, appearance, className }: UsageLimitProps): import("react").JSX.Element;
export type AgentConfig = {
    name: string;
    description: string;
    instructions: string;
    model: string;
    tools: string[];
    starters: string[];
};
export type AgentTool = {
    id: string;
    label: string;
    description?: string;
    icon?: IconSource;
};
export type AgentBuilderProps = {
    value: AgentConfig;
    onChange: (value: AgentConfig) => void;
    models: {
        id: string;
        label: string;
    }[];
    tools: AgentTool[];
    /** A slot for knowledge files, such as a FileUploader. */
    knowledge?: ReactNode;
    onSave?: () => void;
    saveLabel?: string;
    /** The level of each part's heading. h3 by default. */
    headingLevel?: 2 | 3 | 4;
    className?: string;
};
/** A form to set up an AI agent: who it is, what it should do, which model and tools it may use,
 *  and what it knows. Pair it with a chat preview so people can try it as they change it. */
export declare function AgentBuilder({ value, onChange, models, tools, knowledge, onSave, saveLabel: saveLabelProp, headingLevel, className }: AgentBuilderProps): import("react").JSX.Element;
export type WeatherKind = "sun" | "cloud-sun" | "cloud" | "cloud-rain" | "snow" | "wind";
export type WeatherCardProps = {
    location: string;
    /** When the reading was taken, in words: “Updated 4:10 pm”. */
    updated?: string;
    unit?: "C" | "F";
    now: {
        temp: number;
        kind: WeatherKind;
        label?: string;
        feelsLike?: number;
    };
    high: number;
    low: number;
    details?: {
        label: string;
        value: string;
        icon?: IconSource;
    }[];
    hourly?: {
        time: string;
        temp: number;
        kind: WeatherKind;
        rain?: number;
    }[];
    daily?: {
        day: string;
        high: number;
        low: number;
        kind: WeatherKind;
    }[];
    className?: string;
};
/** The weather for a place, as an assistant answers it in chat: now, the next hours and the week. */
export declare function WeatherCard({ location, updated, unit, now, high, low, details, hourly, daily, className }: WeatherCardProps): import("react").JSX.Element;
export type StockCardProps = {
    symbol: string;
    name: string;
    /** Prices for each range, oldest first, like { "1D": [...], "1M": [...] }. */
    series: Record<string, number[]>;
    defaultRange?: string;
    currency?: string;
    /** Key figures under the chart: Open, Day range, Volume, Market cap. */
    stats?: {
        label: string;
        value: string;
    }[];
    /** Where the numbers come from and how fresh they are. Always show it. */
    source?: string;
    locale?: string;
    className?: string;
};
/** A share price as an assistant answers it in chat: price, change, a chart by range and key
 *  figures. Show the data's source and delay with it. */
export declare function StockCard({ symbol, name, series, defaultRange, currency, stats, source, locale, className }: StockCardProps): import("react").JSX.Element;
export type Place = {
    id: string;
    name: string;
    category?: string;
    rating?: number;
    reviews?: number;
    distance?: string;
    address?: string;
    /** Open now: true or false. Leave out when unknown. */
    open?: boolean;
    lat: number;
    lng: number;
    href?: string;
};
export type PlacesCardProps = {
    places: Place[];
    /** What was searched: “Cafés near Bandra”. */
    title: string;
    /** Where the place data comes from. */
    source?: string;
    className?: string;
};
/** Places as an assistant answers them in chat: a numbered list beside a simple drawn map of where
 *  they are. The list is the accessible way in; the map repeats it for people who look. */
export declare function PlacesCard({ places, title, source, className }: PlacesCardProps): import("react").JSX.Element;

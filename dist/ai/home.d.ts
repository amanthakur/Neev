import { type ReactNode } from "react";
import { type IconSource } from "../lib/icons.tsx";
export type BoardCard = {
    id: string;
    /** Names the card for the keyboard and screen readers: “Tasks”. */
    label: string;
    /** Takes the whole row. */
    wide?: boolean;
    content: ReactNode;
};
export type CardBoardProps = {
    cards: BoardCard[];
    /** Called with the ids in their new order. */
    onReorder: (ids: string[]) => void;
    /** Names the board: “Your home page”. */
    label: string;
    className?: string;
};
/** Cards people put in the order they like. A card lifts and tilts when it is dragged by its handle,
 *  and the others make room. From the keyboard: Space picks a card up, the arrow keys move it, Space
 *  puts it down and Escape puts it back. */
export declare function CardBoard({ cards, onReorder, label, className }: CardBoardProps): import("react").JSX.Element;
export type RecentFile = {
    id: string;
    name: string; /** When it was last open: “2 hours ago”. */
    when: string;
    icon?: IconSource;
    href?: string;
    onSelect?: () => void;
};
export type RecentFilesProps = {
    files: RecentFile[];
    title?: string;
    headingLevel?: 2 | 3;
    className?: string;
};
/** The files somebody was in last, so they can carry on. */
export declare function RecentFiles({ files, title: titleProp, headingLevel, className }: RecentFilesProps): import("react").JSX.Element;
export type CallCardProps = {
    /** Who it was with, or what it was about. */
    name: string;
    /** When, and how long: “Today, 10:30, 24 min”. */
    when: string;
    people: {
        name: string;
        src?: string;
    }[];
    title?: string;
    headingLevel?: 2 | 3;
    /** Asks for the summary. */
    onSummarise?: () => void;
    summarising?: boolean;
    /** Shown once it is ready. */
    summary?: ReactNode;
    className?: string;
};
/** The last call, one press away from its summary. The card opens to show it. */
export declare function CallCard({ name, when, people, title: titleProp, headingLevel, onSummarise, summarising, summary, className }: CallCardProps): import("react").JSX.Element;
export type SuggestedTaskProps = {
    /** What it would do: “Write to the two customers”. */
    task: string;
    /** Why it is suggested now: “Because 2 parcels are late”. Always say it. */
    reason: string;
    onStart: () => void;
    className?: string;
};
/** Something the AI could start on, with the reason it came up. */
export declare function SuggestedTask({ task, reason, onStart, className }: SuggestedTaskProps): import("react").JSX.Element;
export type PanelTask = {
    id: string;
    title: string;
    /** Who is on it. */
    who?: string;
    /** In words: “Today”. */
    due?: string;
    /** Today or late: the date stands out. */
    urgent?: boolean;
    done?: boolean;
};
export type TaskPanelProps = {
    tasks: PanelTask[];
    onDoneChange: (id: string, done: boolean) => void;
    title?: string;
    headingLevel?: 2 | 3;
    /** Asks the AI to put them in order. */
    onArrange?: () => void;
    arranging?: boolean;
    /** How they were put in order, shown after. */
    arranged?: ReactNode;
    onUndoArrange?: () => void;
    /** Show this many, with a button for the rest. */
    limit?: number;
    className?: string;
};
/** A list of tasks to search and tick off, that the AI can put in order. It says how it chose, and
 *  one press puts the old order back. */
export declare function TaskPanel({ tasks, onDoneChange, title: titleProp, headingLevel, onArrange, arranging, arranged, onUndoArrange, limit, className }: TaskPanelProps): import("react").JSX.Element;

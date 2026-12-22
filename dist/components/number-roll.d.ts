/** Text that rolls to its next value: only the figures that changed move, up when it grew and down
 *  when it fell. Plain text until the first change. Screen readers get the whole value at once. */
export declare function NumberRoll({ value, className }: {
    value: string;
    className?: string;
}): import("react").JSX.Element;

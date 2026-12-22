/** "48s", "2m 05s". */
export function formatDuration(seconds) {
    if (seconds < 60)
        return `${seconds}s`;
    const m = Math.floor(seconds / 60);
    return `${m}m ${String(seconds % 60).padStart(2, "0")}s`;
}

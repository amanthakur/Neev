/** Compares two texts word by word. Neighbouring words of the same kind are joined, removals first. */
export function diffWords(before, after) {
    const a = before.match(/\S+\s*/g) ?? [];
    const b = after.match(/\S+\s*/g) ?? [];
    const word = (s) => s.trim();
    // Longest common run of words, filled from the end so the walk below goes forwards.
    const len = Array.from({ length: a.length + 1 }, () => new Uint32Array(b.length + 1));
    for (let i = a.length - 1; i >= 0; i--)
        for (let j = b.length - 1; j >= 0; j--)
            len[i][j] = word(a[i]) === word(b[j]) ? len[i + 1][j + 1] + 1 : Math.max(len[i + 1][j], len[i][j + 1]);
    const out = [];
    let removed = "";
    let added = "";
    const flush = () => {
        if (removed)
            out.push({ type: "remove", text: removed });
        if (added)
            out.push({ type: "add", text: added });
        removed = added = "";
    };
    let i = 0;
    let j = 0;
    while (i < a.length || j < b.length) {
        if (i < a.length && j < b.length && word(a[i]) === word(b[j])) {
            flush();
            const last = out[out.length - 1];
            if (last?.type === "same")
                last.text += b[j];
            else
                out.push({ type: "same", text: b[j] });
            i++;
            j++;
        }
        else if (j >= b.length || (i < a.length && len[i + 1][j] >= len[i][j + 1]))
            removed += a[i++];
        else
            added += b[j++];
    }
    flush();
    return out;
}

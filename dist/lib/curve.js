/** A smooth line through every point that never rises above or dips below the data (monotone cubic). */
export function curve(points) {
    const n = points.length;
    if (n === 0)
        return "";
    const f = (v) => v.toFixed(1);
    if (n < 3)
        return points.map(([x, y], i) => `${i ? "L" : "M"}${f(x)} ${f(y)}`).join(" ");
    const slope = [];
    for (let i = 0; i < n - 1; i++)
        slope.push((points[i + 1][1] - points[i][1]) / (points[i + 1][0] - points[i][0] || 1));
    const tan = points.map((_, i) => {
        if (i === 0)
            return slope[0];
        if (i === n - 1)
            return slope[n - 2];
        const [a, b] = [slope[i - 1], slope[i]];
        return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
    });
    let d = `M${f(points[0][0])} ${f(points[0][1])}`;
    for (let i = 0; i < n - 1; i++) {
        const [x0, y0] = points[i];
        const [x1, y1] = points[i + 1];
        const h = (x1 - x0) / 3;
        d += ` C${f(x0 + h)} ${f(y0 + tan[i] * h)} ${f(x1 - h)} ${f(y1 - tan[i + 1] * h)} ${f(x1)} ${f(y1)}`;
    }
    return d;
}

// Writes Neev's downloadable logo files from the drawn components, so the files and the code never
// drift apart. Run it after `pnpm build` when the brand changes: node scripts/brand-files.mjs
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { mkdirSync, writeFileSync } from "node:fs";
import { NEEV_CHARACTERS, NeevCharacterArt } from "../dist/components/brand.js";
import { NeevIcon, NeevMark, NeevWordmark } from "../dist/index.js";

const out = "docs-site/public/brand";
mkdirSync(out, { recursive: true });
const DOOR = "#b6a2fa";
const COLOURS = {
  round: ["#121214", DOOR],
  pointed: ["#ee802f", "#ffe8ce"],
  cusped: ["#e54167", "#ffdde3"],
  stepped: ["#00837e", "#c6f0ec"],
};
const clean = (svg, color, eyes = "#ffffff") =>
  svg
    .replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ')
    .replaceAll("currentColor", color)
    .replaceAll("var(--nv-fill-ink, #fff)", eyes)
    .replace(/ class="[^"]*"| focusable="false"| aria-hidden="true"/g, "");
const save = (name, svg) => writeFileSync(`${out}/${name}.svg`, `${svg}\n`);

save("neev-app-icon", clean(render(h(NeevIcon, { size: 1024, label: "Neev" })), "#121214"));
save("neev-favicon", clean(render(h(NeevIcon, { size: 32, label: "Neev" })), "#121214"));
for (const [name, color] of [["black", "#121214"], ["white", "#ffffff"]]) {
  const eyes = name === "black" ? "#ffffff" : "#121214";
  save(`neev-mark-${name}`, clean(render(h(NeevMark, { size: 528, label: "Neev" })), color, eyes));
  save(`neev-wordmark-${name}`, clean(render(h(NeevWordmark, { size: 200 })), color));
}
for (const kind of NEEV_CHARACTERS) {
  const [body, door] = COLOURS[kind];
  const art = render(h(NeevCharacterArt, { kind }))
    .replaceAll('class="nv-character__body"', `fill="${body}"`)
    .replaceAll('class="nv-character__door"', `fill="${door}"`)
    .replaceAll('class="nv-character__white"', 'fill="#fff"')
    .replaceAll('class="nv-character__pupil"', 'fill="#121214"')
    .replace(/ class="[^"]*"| data-[a-z]+="[^"]*"/g, "");
  save(`neev-character-${kind}`, `<svg xmlns="http://www.w3.org/2000/svg" width="632" height="632" viewBox="-79 -157 158 158" role="img" aria-label="Neev character">${art}</svg>`);
}

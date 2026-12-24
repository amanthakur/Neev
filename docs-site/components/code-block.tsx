import { codeToHtml } from "shiki";
import { CopyButton } from "./copy-button";

/** Highlighted at build time. Colours follow the theme through CSS variables (see app/docs.css). */
export async function CodeBlock({ code, lang = "tsx", title }: { code: string; lang?: string; title?: string }) {
  const html = await codeToHtml(code.trimEnd(), {
    lang,
    themes: { light: "github-light", dark: "github-dark-default" },
    defaultColor: false,
    // Darker orange, red and green in the light theme, so every token reaches 4.5:1 on the code background.
    colorReplacements: { "github-light": { "#e36209": "#a94800", "#d73a49": "#c02a3b", "#22863a": "#1b7330" } },
  });
  return (
    <div className="code">
      {title && <p className="code__title">{title}</p>}
      <CopyButton text={code.trimEnd()} />
      <div className="code__body" role="region" aria-label={title ? `${title} code` : "Code"} tabIndex={0} dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}

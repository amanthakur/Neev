import { codeToHtml } from "shiki";
import { CopyButton } from "./copy-button";

/** Highlighted at build time. Colours follow the theme through CSS variables (see app/docs.css). */
export async function CodeBlock({ code, lang = "tsx", title }: { code: string; lang?: string; title?: string }) {
  const html = await codeToHtml(code.trimEnd(), {
    lang,
    themes: { light: "github-light", dark: "github-dark-default" },
    defaultColor: false,
  });
  return (
    <div className="code">
      {title && <p className="code__title">{title}</p>}
      <CopyButton text={code.trimEnd()} />
      <div className="code__body" role="region" aria-label={title ?? "Code"} tabIndex={0} dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}

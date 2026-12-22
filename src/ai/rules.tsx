"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import type { IconName } from "../lib/icons.tsx";
import { BlockPrint, type BlockPrintMotif } from "../components/block-print.tsx";
import { Switch } from "../components/choice.tsx";
import { Button } from "../components/button.tsx";
import { Markdown } from "./markdown.tsx";
import { Confidence, PromptSuggestions } from "./parts.tsx";
import { SourceList } from "./sources.tsx";
import type { Source } from "./types.ts";

export type AiRuleTone = "source" | "confidence" | "approve" | "prompts";

const MOTIF: Record<AiRuleTone, BlockPrintMotif> = { source: "arch", confidence: "steps", approve: "cup", prompts: "petal" };

export type AiRulePanelProps = Omit<ComponentProps<"article">, "title"> & {
  tone: AiRuleTone;
  title: ReactNode;
  description: ReactNode;
  /** @deprecated Each rule has its own printed block now. */
  icon?: IconName;
  /** A small live example of the rule. */
  children?: ReactNode;
  headingLevel?: 2 | 3 | 4;
};

// `icon` is accepted and left out of the DOM, so older code keeps working.
/** One promise about how an AI feature behaves, with a live example of it. Use a set of them on an
 *  onboarding screen, a settings page or a "how our AI works" page. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function AiRulePanel({ tone, title, description, icon: _icon, children, headingLevel = 3, className, ...props }: AiRulePanelProps) {
  const H = `h${headingLevel}` as "h3";
  return (
    <article className={cx("nv-ai-panel", className)} data-tone={tone} {...props}>
      <BlockPrint className="nv-ai-panel__block" columns={1} rows={1} motif={MOTIF[tone]} tone="quiet" />
      <div className="nv-ai-panel__copy">
        <H>{title}</H>
        <p>{description}</p>
      </div>
      {children && <div className="nv-ai-panel__art">{children}</div>}
    </article>
  );
}

const CONTRACT: Source[] = [
  { id: "s1", title: "Northwind MSA", meta: "Clause 9.2, page 14", excerpt: "This agreement renews automatically on 12 March each year unless either party gives notice.", highlight: "renews automatically on 12 March" },
  { id: "s2", title: "Northwind MSA", meta: "Clause 9.4, page 14", excerpt: "Notice must be given at least 60 days before renewal." },
];

function SourceArt() {
  return (
    <div className="nv-ai-window">
      <div className="nv-ai-window__bar">
        <b>Contract assistant</b>
      </div>
      <Markdown sources={CONTRACT}>{"It renews on **12 March** [1]. Send notice by **11 January** [2]."}</Markdown>
      <SourceList sources={CONTRACT.slice(0, 1)} label="Source" />
    </div>
  );
}

function ConfidenceArt() {
  const [choice, setChoice] = useState<"use" | "check">("check");
  return (
    <div className="nv-ai-window">
      <Confidence level="medium" reason="Clause 14.1 can be read two ways. Worth a look before you act." />
      <div className="nv-segmented nv-ai-window__choice" role="group" aria-label="What to do with this answer">
        <button type="button" aria-pressed={choice === "use"} onClick={() => setChoice("use")}>
          Use the answer
        </button>
        <button type="button" aria-pressed={choice === "check"} onClick={() => setChoice("check")}>
          Check it myself
        </button>
      </div>
    </div>
  );
}

function ApproveArt() {
  return (
    <div className="nv-ai-window">
      <div className="nv-ai-window__bar">
        <b>Termination notice</b>
        <span className="nv-ai-window__meta">Draft</span>
      </div>
      <div className="nv-ai-window__rows">
        <Switch label="Ask me before sending" defaultChecked size="sm" />
        <Switch label="Keep a version to undo" defaultChecked size="sm" />
        <Switch label="Send without review" size="sm" />
      </div>
      <div className="nv-ai-window__foot">
        <span className="nv-ai-window__meta">Undo for 30 days</span>
        <span className="nv-ai-window__buttons">
          <Button size="sm" variant="ghost">
            Not now
          </Button>
          <Button size="sm" variant="primary">
            Review draft
          </Button>
        </span>
      </div>
    </div>
  );
}

function PromptsArt() {
  return (
    <div className="nv-ai-window">
      <PromptSuggestions
        onPick={() => {}}
        suggestions={[
          { prompt: "Summarise this contract", icon: "doc" },
          { prompt: "What else renews this quarter?", icon: "clock" },
          { prompt: "Compare with last year’s terms", icon: "copy" },
        ]}
        limits={["Can’t give legal advice"]}
      />
    </div>
  );
}

/** Neev's four rules for AI features, each with a live example: show the source, design for being
 *  wrong, keep people in charge, teach by example. */
export function AiRules({ className, headingLevel = 3, ...props }: ComponentProps<"div"> & { headingLevel?: 2 | 3 | 4 }) {
  return (
    <div className={cx("nv-ai-rules", className)} {...props}>
      <AiRulePanel tone="source" headingLevel={headingLevel} title="Show the source" description="Every answer points to where it came from, so people can check it in one click.">
        <SourceArt />
      </AiRulePanel>
      <AiRulePanel tone="confidence" headingLevel={headingLevel} title="Design for being wrong" description="The answer says how sure it is and why, and there is always a way to check by hand.">
        <ConfidenceArt />
      </AiRulePanel>
      <AiRulePanel tone="approve" headingLevel={headingLevel} title="Keep people in charge" description="AI suggests and people decide. Anything that matters waits for approval, and every change can be undone.">
        <ApproveArt />
      </AiRulePanel>
      <AiRulePanel tone="prompts" headingLevel={headingLevel} title="Teach by example" description="Suggested prompts and clear limits, so nobody has to guess what to type.">
        <PromptsArt />
      </AiRulePanel>
    </div>
  );
}

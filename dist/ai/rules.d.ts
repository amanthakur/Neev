import { type ComponentProps, type ReactNode } from "react";
import type { IconName } from "../lib/icons.tsx";
export type AiRuleTone = "source" | "confidence" | "approve" | "prompts";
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
/** One promise about how an AI feature behaves, with a live example of it. Use a set of them on an
 *  onboarding screen, a settings page or a "how our AI works" page. */
export declare function AiRulePanel({ tone, title, description, icon: _icon, children, headingLevel, className, ...props }: AiRulePanelProps): import("react").JSX.Element;
/** Neev's four rules for AI features, each with a live example: show the source, design for being
 *  wrong, keep people in charge, teach by example. */
export declare function AiRules({ className, headingLevel, ...props }: ComponentProps<"div"> & {
    headingLevel?: 2 | 3 | 4;
}): import("react").JSX.Element;

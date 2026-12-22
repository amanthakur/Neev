"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { cx } from "../lib/cx.js";
import { BlockPrint } from "../components/block-print.js";
import { Switch } from "../components/choice.js";
import { Button } from "../components/button.js";
import { Markdown } from "./markdown.js";
import { Confidence, PromptSuggestions } from "./parts.js";
import { SourceList } from "./sources.js";
const MOTIF = { source: "arch", confidence: "steps", approve: "cup", prompts: "petal" };
// `icon` is accepted and left out of the DOM, so older code keeps working.
/** One promise about how an AI feature behaves, with a live example of it. Use a set of them on an
 *  onboarding screen, a settings page or a "how our AI works" page. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function AiRulePanel({ tone, title, description, icon: _icon, children, headingLevel = 3, className, ...props }) {
    const H = `h${headingLevel}`;
    return (_jsxs("article", { className: cx("nv-ai-panel", className), "data-tone": tone, ...props, children: [_jsx(BlockPrint, { className: "nv-ai-panel__block", columns: 1, rows: 1, motif: MOTIF[tone], tone: "quiet" }), _jsxs("div", { className: "nv-ai-panel__copy", children: [_jsx(H, { children: title }), _jsx("p", { children: description })] }), children && _jsx("div", { className: "nv-ai-panel__art", children: children })] }));
}
const CONTRACT = [
    { id: "s1", title: "Northwind MSA", meta: "Clause 9.2, page 14", excerpt: "This agreement renews automatically on 12 March each year unless either party gives notice.", highlight: "renews automatically on 12 March" },
    { id: "s2", title: "Northwind MSA", meta: "Clause 9.4, page 14", excerpt: "Notice must be given at least 60 days before renewal." },
];
function SourceArt() {
    return (_jsxs("div", { className: "nv-ai-window", children: [_jsx("div", { className: "nv-ai-window__bar", children: _jsx("b", { children: "Contract assistant" }) }), _jsx(Markdown, { sources: CONTRACT, children: "It renews on **12 March** [1]. Send notice by **11 January** [2]." }), _jsx(SourceList, { sources: CONTRACT.slice(0, 1), label: "Source" })] }));
}
function ConfidenceArt() {
    const [choice, setChoice] = useState("check");
    return (_jsxs("div", { className: "nv-ai-window", children: [_jsx(Confidence, { level: "medium", reason: "Clause 14.1 can be read two ways. Worth a look before you act." }), _jsxs("div", { className: "nv-segmented nv-ai-window__choice", role: "group", "aria-label": "What to do with this answer", children: [_jsx("button", { type: "button", "aria-pressed": choice === "use", onClick: () => setChoice("use"), children: "Use the answer" }), _jsx("button", { type: "button", "aria-pressed": choice === "check", onClick: () => setChoice("check"), children: "Check it myself" })] })] }));
}
function ApproveArt() {
    return (_jsxs("div", { className: "nv-ai-window", children: [_jsxs("div", { className: "nv-ai-window__bar", children: [_jsx("b", { children: "Termination notice" }), _jsx("span", { className: "nv-ai-window__meta", children: "Draft" })] }), _jsxs("div", { className: "nv-ai-window__rows", children: [_jsx(Switch, { label: "Ask me before sending", defaultChecked: true, size: "sm" }), _jsx(Switch, { label: "Keep a version to undo", defaultChecked: true, size: "sm" }), _jsx(Switch, { label: "Send without review", size: "sm" })] }), _jsxs("div", { className: "nv-ai-window__foot", children: [_jsx("span", { className: "nv-ai-window__meta", children: "Undo for 30 days" }), _jsxs("span", { className: "nv-ai-window__buttons", children: [_jsx(Button, { size: "sm", variant: "ghost", children: "Not now" }), _jsx(Button, { size: "sm", variant: "primary", children: "Review draft" })] })] })] }));
}
function PromptsArt() {
    return (_jsx("div", { className: "nv-ai-window", children: _jsx(PromptSuggestions, { onPick: () => { }, suggestions: [
                { prompt: "Summarise this contract", icon: "doc" },
                { prompt: "What else renews this quarter?", icon: "clock" },
                { prompt: "Compare with last year’s terms", icon: "copy" },
            ], limits: ["Can’t give legal advice"] }) }));
}
/** Neev's four rules for AI features, each with a live example: show the source, design for being
 *  wrong, keep people in charge, teach by example. */
export function AiRules({ className, headingLevel = 3, ...props }) {
    return (_jsxs("div", { className: cx("nv-ai-rules", className), ...props, children: [_jsx(AiRulePanel, { tone: "source", headingLevel: headingLevel, title: "Show the source", description: "Every answer points to where it came from, so people can check it in one click.", children: _jsx(SourceArt, {}) }), _jsx(AiRulePanel, { tone: "confidence", headingLevel: headingLevel, title: "Design for being wrong", description: "The answer says how sure it is and why, and there is always a way to check by hand.", children: _jsx(ConfidenceArt, {}) }), _jsx(AiRulePanel, { tone: "approve", headingLevel: headingLevel, title: "Keep people in charge", description: "AI suggests and people decide. Anything that matters waits for approval, and every change can be undone.", children: _jsx(ApproveArt, {}) }), _jsx(AiRulePanel, { tone: "prompts", headingLevel: headingLevel, title: "Teach by example", description: "Suggested prompts and clear limits, so nobody has to guess what to type.", children: _jsx(PromptsArt, {}) })] }));
}

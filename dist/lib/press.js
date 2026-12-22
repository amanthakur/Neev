"use client";
// Makes presses feel like presses. CSS alone sinks a control while it is held; this adds the two
// things CSS can't do: a quick tap stays down long enough to see, and the icon inside acts out what
// it does. One set of listeners serves the whole page.
import { useEffect, useState } from "react";
import { useIsoLayoutEffect } from "./hooks.js";
import { reducedMotion } from "./motion.js";
const TARGET = 'button, a, summary, [role="button"], [role="menuitem"], [role="option"], [role="menuitemcheckbox"], [role="menuitemradio"], label, [role="treeitem"]';
/** A tap shorter than this still shows its press. */
const HOLD = 110;
/** How long the icon inside has to act. */
const ACT = 700;
/** Fields that can turn down what was typed. */
const REFUSED = '.nv-field[aria-invalid="true"], :is(.nv-code-input, .nv-token-input, .nv-number)[data-invalid]';
let users = 0;
let lastPress = -Infinity;
let cleanup;
/** True just after somebody pressed something. Use it to move only what a person caused. */
export const justPressed = (within = 600) => typeof performance !== "undefined" && performance.now() - lastPress < within;
/** Big things sink less than small ones: every press moves its edges by about the same few pixels. */
export const pressScale = (size) => Math.round(Math.min(0.992, Math.max(0.88, 1 - 6 / Math.max(size, 1))) * 1000) / 1000;
function listen() {
    let down = null;
    const acting = new Map();
    const find = (t) => {
        const el = t instanceof Element ? t.closest(TARGET) : null;
        return el && !el.matches(':disabled, [aria-disabled="true"]') ? el : null;
    };
    const up = (el, at) => {
        // Pressed again in the meantime? Then that press lets go of it.
        if (down?.el !== el || down.at === at)
            el.removeAttribute("data-pressed");
    };
    const release = (wait) => {
        if (!down)
            return;
        const { el, at } = down;
        down = null;
        const left = wait ? HOLD - (performance.now() - at) : 0;
        if (left > 0)
            setTimeout(up, left, el, at);
        else
            up(el, at);
    };
    const onDown = (e) => {
        lastPress = performance.now();
        release(false);
        if (e.button !== 0)
            return;
        const el = find(e.target);
        if (!el)
            return;
        el.style.setProperty("--nv-press", String(pressScale(el.offsetWidth)));
        el.setAttribute("data-pressed", "");
        down = { el, at: performance.now() };
    };
    const onUp = () => release(true);
    // The browser took over, for example to scroll: that was not a press.
    const onCancel = () => release(false);
    const onClick = (e) => {
        lastPress = performance.now();
        const el = find(e.target);
        if (!el || !el.querySelector(":scope > .nv-icon, :scope > span > .nv-icon"))
            return;
        const running = acting.get(el);
        if (running) {
            clearTimeout(running);
            el.removeAttribute("data-acted");
            void el.offsetWidth;
        }
        el.setAttribute("data-acted", "");
        acting.set(el, setTimeout(() => {
            el.removeAttribute("data-acted");
            acting.delete(el);
        }, ACT));
    };
    // A field turned down shakes once. Watching for the change means a page that opens with an error stays still.
    const refusals = new MutationObserver((changes) => {
        if (reducedMotion())
            return;
        for (const { target } of changes) {
            if (!(target instanceof HTMLElement) || !target.matches(REFUSED) || typeof target.animate !== "function")
                continue;
            target.animate([0, -5, 4, -3, 1, 0].map((x) => ({ translate: `${x}px 0` })), { duration: 380, easing: "ease-out" });
        }
    });
    refusals.observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ["aria-invalid", "data-invalid"] });
    const opts = { capture: true, passive: true };
    document.addEventListener("pointerdown", onDown, opts);
    document.addEventListener("pointerup", onUp, opts);
    document.addEventListener("pointercancel", onCancel, opts);
    document.addEventListener("dragstart", onCancel, opts);
    document.addEventListener("click", onClick, opts);
    return () => {
        refusals.disconnect();
        release(false);
        document.removeEventListener("pointerdown", onDown, opts);
        document.removeEventListener("pointerup", onUp, opts);
        document.removeEventListener("pointercancel", onCancel, opts);
        document.removeEventListener("dragstart", onCancel, opts);
        document.removeEventListener("click", onClick, opts);
        acting.forEach((t, el) => {
            clearTimeout(t);
            el.removeAttribute("data-acted");
        });
    };
}
/** Turns the press motion on. ThemeProvider already does this; call it only if you don't use one. */
export function usePressMotion() {
    useEffect(() => {
        if (users++ === 0)
            cleanup = listen();
        return () => {
            if (--users === 0) {
                cleanup?.();
                cleanup = undefined;
            }
        };
    }, []);
}
/** The same as usePressMotion, as a component you can put in a server layout. */
export function PressMotion() {
    usePressMotion();
    return null;
}
/** True when this appeared because of a press, so it may make an entrance. False on page load, so
 *  a page never opens with everything moving. */
export function useEntrance() {
    const [entering, setEntering] = useState(false);
    useIsoLayoutEffect(() => {
        // Only the browser knows about the press, so this waits for it. It runs before paint.
        if (justPressed())
            setEntering(true);
    }, []);
    return entering;
}

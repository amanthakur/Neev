import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

afterEach(() => cleanup());

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

// jsdom does not implement <dialog> or the popover API, so these stand in with the same visible effects.
const proto = HTMLDialogElement.prototype;
if (!proto.showModal) {
  proto.showModal = function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  proto.close = function (this: HTMLDialogElement) {
    if (!this.hasAttribute("open")) return;
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
}
const el = HTMLElement.prototype as HTMLElement & { showPopover?: () => void; hidePopover?: () => void };
if (!el.showPopover) {
  el.showPopover = function (this: HTMLElement) {
    this.setAttribute("data-popover-open", "");
  };
  el.hidePopover = function (this: HTMLElement) {
    this.removeAttribute("data-popover-open");
  };
  const matches = Element.prototype.matches;
  Element.prototype.matches = function (this: Element, sel: string) {
    if (sel === ":popover-open") return this.hasAttribute("data-popover-open");
    return matches.call(this, sel);
  } as typeof matches;
}

// jsdom's built-in styles hide every [popover] element; show the ones the stand-in above has opened.
const style = document.createElement("style");
style.textContent = "[popover][data-popover-open]{display:block}";
document.head.append(style);

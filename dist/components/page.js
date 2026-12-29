"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useRef, useState } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { arrowKey, isRtl } from "../lib/hooks.js";
import { Icon } from "../lib/icons.js";
/** The frame of one page's content: optional banner, the content at a width that suits it, and an
 *  optional side panel. Put it inside SidebarLayout's main area. */
export function Page({ children, banner, aside, width = "fluid", className }) {
    return (_jsxs("div", { className: cx("nv-page", className), "data-width": width, "data-aside": aside ? "" : undefined, children: [banner && _jsx("div", { className: "nv-page__banner", children: banner }), _jsxs("div", { className: "nv-page__body", children: [_jsx("div", { className: "nv-page__content", children: children }), aside] })] }));
}
/** The top of a page: where you are, what the page is, and what you can do here. */
export function PageHeader({ title, breadcrumbs, description, actions, bottomBar, headingLevel = 1, truncate, className }) {
    const H = headingLevel === 2 ? "h2" : "h1";
    return (_jsxs("header", { className: cx("nv-page-header", className), children: [breadcrumbs && _jsx("div", { className: "nv-page-header__crumbs", children: breadcrumbs }), _jsxs("div", { className: "nv-page-header__row", children: [_jsxs("div", { className: "nv-page-header__titles", children: [_jsx(H, { className: "nv-page-header__title", "data-truncate": truncate ? "" : undefined, title: truncate && typeof title === "string" ? title : undefined, children: title }), description && _jsx("p", { className: "nv-page-header__description", children: description })] }), actions && _jsx("div", { className: "nv-page-header__actions", children: actions })] }), bottomBar && _jsx("div", { className: "nv-page-header__bar", children: bottomBar })] }));
}
/** A side panel next to the page content, for details of the selected thing. Unlike a Drawer it
 *  doesn't cover the page, so people can compare and keep working. On small screens it fills the
 *  width under the content. */
export function Panel({ title, children, onClose, resizable, defaultWidth = 360, minWidth = 280, maxWidth = 640, onWidthChange, footer, className }) {
    const tr = useLabels();
    const [width, setWidth] = useState(defaultWidth);
    const titleId = useId();
    const drag = useRef(null);
    const set = (w) => {
        const next = Math.round(Math.min(maxWidth, Math.max(minWidth, w)));
        setWidth(next);
        onWidthChange?.(next);
    };
    return (_jsxs("aside", { className: cx("nv-panel", className), "aria-labelledby": titleId, style: { ["--nv-panel-w"]: `${width}px` }, children: [resizable && (_jsx("div", { className: "nv-panel__resize", role: "separator", "aria-orientation": "vertical", "aria-label": tr("Resize panel"), "aria-valuenow": width, "aria-valuemin": minWidth, "aria-valuemax": maxWidth, tabIndex: 0, onKeyDown: (e) => {
                    const step = e.shiftKey ? 64 : 16;
                    const next = { ArrowLeft: width + step, ArrowRight: width - step, Home: maxWidth, End: minWidth };
                    const key = arrowKey(e);
                    if (key in next) {
                        e.preventDefault();
                        set(next[key]);
                    }
                }, onPointerDown: (e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    drag.current = { x: e.clientX, w: width };
                }, onPointerMove: (e) => drag.current && set(drag.current.w + (drag.current.x - e.clientX) * (isRtl(e.currentTarget) ? -1 : 1)), onPointerUp: () => (drag.current = null) })), _jsxs("header", { className: "nv-panel__head", children: [_jsx("h2", { id: titleId, className: "nv-panel__title", children: title }), onClose && (_jsx("button", { type: "button", className: "nv-panel__close", "aria-label": tr("Close panel"), onClick: onClose, children: _jsx(Icon, { name: "close" }) }))] }), _jsx("div", { className: "nv-panel__body", children: children }), footer && _jsx("footer", { className: "nv-panel__foot", children: footer })] }));
}

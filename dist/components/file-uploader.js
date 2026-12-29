"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useRef, useState } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { Icon } from "../lib/icons.js";
import { FeaturedIcon } from "./featured-icon.js";
import { ProgressBar } from "./progress.js";
export function formatBytes(n) {
    if (n < 1024)
        return `${n} B`;
    if (n < 1024 * 1024)
        return `${Math.round(n / 1024)} KB`;
    return `${(n / 1024 / 1024).toFixed(n < 10 * 1024 * 1024 ? 1 : 0)} MB`;
}
function iconFor(name) {
    const ext = name.split(".").pop()?.toLowerCase() ?? "";
    if (["png", "jpg", "jpeg", "gif", "webp", "svg", "avif"].includes(ext))
        return "image";
    if (["csv", "xlsx", "xls"].includes(ext))
        return "table";
    if (["zip", "rar", "7z"].includes(ext))
        return "folder";
    return "doc";
}
function accepts(file, accept) {
    if (!accept)
        return true;
    const name = file.name.toLowerCase();
    return accept.split(",").some((rule) => {
        const r = rule.trim().toLowerCase();
        if (r.startsWith("."))
            return name.endsWith(r);
        if (r.endsWith("/*"))
            return file.type.startsWith(r.slice(0, -1));
        return file.type === r;
    });
}
/** A drop zone and a list of files with their progress. People drop files or press to choose them;
 *  files that are the wrong type or too big are refused with a reason before upload starts. */
export function FileUploader({ files, onAdd, onRemove, onRetry, accept, maxSize, multiple = true, hint, disabled, label: labelProp, className }) {
    const tr = useLabels();
    const label = labelProp === undefined ? tr("Upload files") : labelProp;
    const input = useRef(null);
    const [over, setOver] = useState(false);
    const [refused, setRefused] = useState([]);
    const hintId = useId();
    const take = (list) => {
        if (!list || disabled)
            return;
        const ok = [];
        const no = [];
        for (const f of Array.from(list).slice(0, multiple ? undefined : 1)) {
            if (!accepts(f, accept))
                no.push(tr("{name} isn’t a type you can upload here.", { name: f.name }));
            else if (maxSize && f.size > maxSize)
                no.push(tr("{name} is {size}; the limit is {limit}.", { name: f.name, size: formatBytes(f.size), limit: formatBytes(maxSize) }));
            else
                ok.push(f);
        }
        setRefused(no);
        if (ok.length)
            onAdd(ok);
    };
    return (_jsxs("div", { className: cx("nv-uploader", className), "data-disabled": disabled ? "" : undefined, children: [_jsxs("div", { className: "nv-uploader__zone", "data-over": over ? "" : undefined, onDragOver: (e) => {
                    e.preventDefault();
                    if (!disabled)
                        setOver(true);
                }, onDragLeave: () => setOver(false), onDrop: (e) => {
                    e.preventDefault();
                    setOver(false);
                    take(e.dataTransfer.files);
                }, children: [_jsx(FeaturedIcon, { icon: "upload", appearance: "tile", size: "md" }), _jsxs("p", { className: "nv-uploader__cta", children: [_jsxs("button", { type: "button", className: "nv-uploader__pick", onClick: () => input.current?.click(), disabled: disabled, "aria-describedby": hintId, children: [tr("Choose"), " ", multiple ? "files" : tr("a file")] }), " ", tr("or drag and drop")] }), hint && (_jsx("p", { id: hintId, className: "nv-uploader__hint", children: hint })), _jsx("input", { ref: input, type: "file", hidden: true, accept: accept, multiple: multiple, "aria-label": label, onChange: (e) => {
                            take(e.target.files);
                            e.target.value = "";
                        } })] }), refused.length > 0 && (_jsx("div", { role: "alert", children: _jsx("ul", { className: "nv-uploader__refused", children: refused.map((r) => (_jsxs("li", { children: [_jsx(Icon, { name: "alert-circle" }), r] }, r))) }) })), files.length > 0 && (_jsx("ul", { className: "nv-uploader__list", "aria-label": tr("Files"), children: files.map((f) => (_jsxs("li", { className: "nv-uploader__file", "data-status": f.status, children: [_jsxs("span", { className: "nv-uploader__type", "aria-hidden": "true", children: [_jsx(Icon, { name: iconFor(f.name) }), _jsx("span", { children: f.name.split(".").pop()?.slice(0, 4).toUpperCase() })] }), _jsxs("div", { className: "nv-uploader__info", children: [_jsx("p", { className: "nv-uploader__name", children: f.name }), _jsxs("p", { className: "nv-uploader__meta", children: [formatBytes(f.size), f.status === "done" && (_jsxs("span", { className: "nv-uploader__done", children: [_jsx(Icon, { name: "check-circle" }), tr("Uploaded")] })), f.status === "error" && _jsx("span", { className: "nv-uploader__error", children: f.error ?? tr("Upload failed.") })] }), f.status === "uploading" && _jsx(ProgressBar, { label: tr("Uploading {name}", { name: f.name }), value: f.progress })] }), _jsxs("div", { className: "nv-uploader__actions", children: [f.status === "error" && onRetry && (_jsx("button", { type: "button", className: "nv-uploader__btn", onClick: () => onRetry(f.id), children: tr("Try again") })), onRemove && (_jsx("button", { type: "button", className: "nv-uploader__icon", "aria-label": f.status === "uploading" ? tr("Cancel {name}", { name: f.name }) : tr("Remove {name}", { name: f.name }), onClick: () => onRemove(f.id), children: _jsx(Icon, { name: f.status === "uploading" ? "close" : "trash" }) }))] })] }, f.id))) }))] }));
}

import { type ReactNode } from "react";
export type UploadItem = {
    id: string;
    name: string;
    /** In bytes. */
    size: number;
    /** From 0 to 1 while uploading. */
    progress?: number;
    status: "uploading" | "done" | "error";
    /** Why it failed, in plain words. */
    error?: string;
};
export type FileUploaderProps = {
    /** The files and their state. You own this list and update it as uploads report progress. */
    files: UploadItem[];
    /** Called with the files people chose or dropped that passed the checks. Start uploads here. */
    onAdd: (files: File[]) => void;
    onRemove?: (id: string) => void;
    onRetry?: (id: string) => void;
    /** File types, like "image/*,.pdf". */
    accept?: string;
    /** Largest file in bytes. Bigger files are refused with a message. */
    maxSize?: number;
    multiple?: boolean;
    /** The line under the call to action, like "PNG, JPG or PDF, up to 10 MB". */
    hint?: ReactNode;
    disabled?: boolean;
    /** Names the drop zone, like "Product photos". */
    label?: string;
    className?: string;
};
export declare function formatBytes(n: number): string;
/** A drop zone and a list of files with their progress. People drop files or press to choose them;
 *  files that are the wrong type or too big are refused with a reason before upload starts. */
export declare function FileUploader({ files, onAdd, onRemove, onRetry, accept, maxSize, multiple, hint, disabled, label: labelProp, className }: FileUploaderProps): import("react").JSX.Element;

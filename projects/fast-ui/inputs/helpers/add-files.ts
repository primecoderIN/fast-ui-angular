import { matchesAccept } from "./file-size";

export type FileUploadRejectionReason = "type" | "size" | "count";

export interface FileUploadRejection {
  file: File;
  reason: FileUploadRejectionReason;
}

export interface FileLimits {
  accept?: string | undefined;
  multiple: boolean;
  maxSize?: number | undefined;
  maxFiles?: number | undefined;
}

export interface AddedFiles {
  files: File[];
  rejected: FileUploadRejection[];
}

/** True when two `File` objects represent the same file (name, size, lastModified). */
export const isSameFile = (a: File, b: File): boolean =>
  a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

/**
 * Computes the next accepted file list and rejection records respecting `accept`, `maxSize`, `maxFiles`, `multiple`,
 * and deduplication via `isSameFile`.
 */
export const addFiles = (current: readonly File[], incoming: readonly File[], limits: FileLimits): AddedFiles => {
  const { accept, multiple, maxSize, maxFiles } = limits;
  const files = multiple ? [...current] : [];
  const room = multiple ? (maxFiles ?? Number.POSITIVE_INFINITY) : Math.min(1, maxFiles ?? 1);
  const rejected: FileUploadRejection[] = [];
  for (const file of incoming) {
    if (!matchesAccept(file, accept)) rejected.push({ file, reason: "type" });
    else if (maxSize !== undefined && file.size > maxSize) rejected.push({ file, reason: "size" });
    else if (files.some((other) => isSameFile(other, file))) continue;
    else if (files.length >= room) rejected.push({ file, reason: "count" });
    else files.push(file);
  }
  // In single-file mode, keep the previously selected valid file if all incoming files were rejected.
  if (!multiple && files.length === 0 && rejected.length > 0 && current.length > 0) {
    return { files: [...current], rejected };
  }
  return { files, rejected };
};

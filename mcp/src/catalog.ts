export type ExportKind = "component" | "directive" | "service" | "signal" | "function" | "type" | "constant";

export interface ExportDoc {
  name: string;
  selector?: string;
  entry: "main" | "forms" | "charts" | "editor" | "editor-forms" | "signals";
  import: string;
  source: string;
  kind: ExportKind;
  description: string;
}

export interface TokenDoc {
  name: string;
  cssVariable: string;
  light?: string;
  dark?: string;
}

export interface Catalog {
  package: string;
  version: string;
  entries: { entry: string; importPath: string }[];
  exports: ExportDoc[];
  tokens: TokenDoc[];
}

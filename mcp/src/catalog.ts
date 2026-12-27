export type ExportKind =
  "component" | "directive" | "service" | "signal" | "harness" | "function" | "type" | "constant";

export interface MemberDoc {
  name: string;
  kind: "input" | "model" | "output";
  type: string;
  required: boolean;
  default?: string;
  description: string;
}

export interface ExampleDoc {
  title: string;
  source: string;
  template: string;
}

export interface ExportDoc {
  name: string;
  selector?: string;
  entry: "main" | "forms" | "charts" | "editor" | "editor-forms" | "signals" | "testing";
  import: string;
  source: string;
  kind: ExportKind;
  description: string;
  members?: MemberDoc[];
  signatures?: string[];
  declaration?: string;
  relatedTypes?: string[];
  examples?: ExampleDoc[];
}

export interface TokenDoc {
  name: string;
  cssVariable: string;
  group: string;
  utilities: string[];
  light?: string;
  dark?: string;
  rtl?: string;
  description?: string;
}

export interface GuideDoc {
  topic: string;
  title: string;
  content: string;
}

export interface Catalog {
  package: string;
  version: string;
  entries: { entry: string; importPath: string }[];
  exports: ExportDoc[];
  tokens: TokenDoc[];
  guides: GuideDoc[];
}

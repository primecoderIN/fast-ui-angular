import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const ROOT = path.join(import.meta.dirname, "..", "..");
const client = new Client({ name: "fast-ui-angular-test", version: "0.0.0" });

const call = async (name: string, args: Record<string, unknown> = {}) => {
  const result = await client.callTool({ name, arguments: args });
  const [first] = result.content as { type: string; text: string }[];
  return { text: first?.text ?? "", isError: result.isError === true };
};

describe("MCP server over stdio (@primecoderin/fast-ui-angular-mcp)", () => {
  beforeAll(async () => {
    await client.connect(
      new StdioClientTransport({
        command: "node",
        args: [path.join(ROOT, "mcp", "dist", "server.js")],
      }),
    );
  }, 20_000);

  afterAll(async () => {
    await client.close();
  });

  it("ships an LF-only executable shebang in mcp/dist/server.js", () => {
    const bin = readFileSync(path.join(ROOT, "mcp", "dist", "server.js"), "utf8");
    expect(bin.startsWith("#!/usr/bin/env node\n")).toBe(true);
    expect(bin).not.toContain("\r");
  });

  it("exposes all 9 read-only documentation tools, component/guide resources, and 4 prompts", async () => {
    expect(client.getServerVersion()?.name).toBe("fast-ui-angular");
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual([
      "get_example",
      "get_export",
      "get_guide",
      "get_overview",
      "list_exports",
      "list_guides",
      "list_tokens",
      "search_docs",
      "validate_usage",
    ]);
    for (const tool of tools) {
      expect(tool.annotations?.readOnlyHint, tool.name).toBe(true);
    }

    const { resources } = await client.listResources();
    expect(resources.length).toBeGreaterThanOrEqual(200);
    expect(resources.some((r) => r.uri === "fast-ui://index.json")).toBe(true);
    expect(resources.some((r) => r.uri === "fast-ui://guides/getting-started")).toBe(true);
    expect(resources.some((r) => r.uri === "fast-ui://components/fast-button")).toBe(true);

    const readRes = await client.readResource({ uri: "fast-ui://guides/getting-started" });
    const firstContent = readRes.contents[0] as { text?: string } | undefined;
    expect(firstContent?.text).toContain("# Getting started");

    const { prompts } = await client.listPrompts();
    expect(prompts.map((p) => p.name).sort()).toEqual(["audit_usage", "build_form", "theme_app", "use_component"]);
  });

  it("answers all 9 tools accurately including get_example and validate_usage", async () => {
    const overview = await call("get_overview");
    expect(overview.isError).toBe(false);
    expect(overview.text).toContain("@primecoderin/fast-ui-angular");
    expect(overview.text).toContain("186 components");
    expect(overview.text).toContain("161 design tokens");
    expect(overview.text).toContain("22 guides");

    const forms = await call("list_exports", { kind: "component", entry: "forms" });
    expect(forms.isError).toBe(false);
    expect(forms.text).toContain("26 exports:");

    const pickerForms = await call("list_exports", { kind: "component", entry: "pickers-forms" });
    expect(pickerForms.isError).toBe(false);
    expect(pickerForms.text).toContain("4 exports:");
    expect(pickerForms.text).toContain("FastFormDateInputFieldComponent");

    const mainDomain = await call("list_exports", { kind: "component", entry: "main" });
    expect(mainDomain.isError).toBe(false);
    expect(mainDomain.text).toContain("FastSideNavComponent");
    expect(mainDomain.text).toContain("`navigation`");

    const drawer = await call("get_export", { name: "FastDrawerComponent" });
    expect(drawer.isError).toBe(false);
    expect(drawer.text).toContain("@primecoderin/fast-ui-angular/overlays");
    expect(drawer.text).toContain("<fast-drawer>");
    expect(drawer.text).toContain("[(open)]");
    expect(drawer.text).toContain("## Content Projection Slots");
    expect(drawer.text).toContain('slot="actions"');

    const bySelector = await call("get_export", { name: "fast-button" });
    expect(bySelector.isError).toBe(false);
    expect(bySelector.text).toContain("@primecoderin/fast-ui-angular/core");
    expect(bySelector.text).toContain("FastButtonComponent");
    expect(bySelector.text).toContain("(clicked)");

    const sideNavEx = await call("get_example", { name: "FastSideNavComponent" });
    expect(sideNavEx.isError).toBe(false);
    expect(sideNavEx.text).toContain("@primecoderin/fast-ui-angular/navigation");
    expect(sideNavEx.text).toContain("[sections]=");

    const bubbleEx = await call("get_example", { name: "FastMessageBubbleComponent" });
    expect(bubbleEx.isError).toBe(false);
    expect(bubbleEx.text).toContain("@primecoderin/fast-ui-angular/ai");
    expect(bubbleEx.text).toContain("<fast-message-bubble");
    expect(bubbleEx.text).not.toContain("<fast-message-bubble />");

    const example = await call("get_example", { name: "fast-tabs" });
    expect(example.isError).toBe(false);
    expect(example.text).toContain("<fast-tabs");

    const validMarkup = await call("validate_usage", {
      code: `<fast-button loading variant="primary" (clicked)="save()">Save</fast-button>`,
    });
    expect(validMarkup.isError).toBe(false);
    expect(validMarkup.text).toContain("VALID:");

    const invalidMarkup = await call("validate_usage", {
      code: `<fast-button [isLoading]="true" [unknownProp]="1">Save</fast-button><fast-nonexistent />`,
    });
    expect(invalidMarkup.isError).toBe(false);
    expect(invalidMarkup.text).toContain("Use `[loading]` instead");
    expect(invalidMarkup.text).toContain("Unknown input `[unknownProp]`");
    expect(invalidMarkup.text).toContain("Unknown component selector `<fast-nonexistent>`");

    const tokens = await call("list_tokens", { query: "primary" });
    expect(tokens.isError).toBe(false);
    expect(tokens.text).toContain("--fast-primary");
    expect(tokens.text).toContain("bg-primary");

    const guides = await call("list_guides");
    expect(guides.isError).toBe(false);
    expect(guides.text).toContain("22 guides:");
    expect(guides.text).toContain("getting-started");
    expect(guides.text).toContain("signals");

    const ssrGuide = await call("get_guide", { topic: "zoneless" });
    expect(ssrGuide.isError).toBe(false);
    expect(ssrGuide.text).toContain("# SSR and zoneless");

    const search = await call("search_docs", { query: "hotkey" });
    expect(search.isError).toBe(false);
    expect(search.text).toContain("injectHotkeys");

    const invalid = await call("list_exports", { kind: "invalid_kind" });
    expect(invalid.isError).toBe(true);
  });

  it("writes idempotent MCP client configs via the `init` CLI subcommand and ships SKILL.md", () => {
    const skillPath = path.join(ROOT, "dist", "fast-ui", "SKILL.md");
    expect(existsSync(skillPath)).toBe(true);
    expect(readFileSync(skillPath, "utf8")).toContain("name: fast-ui-angular");

    const tmp = mkdtempSync(path.join(os.tmpdir(), "fast-ui-mcp-init-"));
    try {
      const serverBin = path.join(ROOT, "mcp", "dist", "server.js");
      const out1 = execFileSync(process.execPath, [serverBin, "init", "--client", "all", "--dir", tmp], {
        encoding: "utf8",
      });
      expect(out1).toContain("[created] vscode");
      expect(out1).toContain("[created] cursor");
      expect(out1).toContain("[created] claude");
      expect(out1).toContain("[created] codex");

      const vscodeJson = JSON.parse(readFileSync(path.join(tmp, ".vscode", "mcp.json"), "utf8")) as {
        servers: Record<string, { command: string; args: string[] }>;
      };
      expect(vscodeJson.servers["fast-ui-angular"]?.command).toBe("npx");
      expect(vscodeJson.servers["fast-ui-angular"]?.args).toContain("@primecoderin/fast-ui-angular-mcp");

      const cursorJson = JSON.parse(readFileSync(path.join(tmp, ".cursor", "mcp.json"), "utf8")) as {
        mcpServers: Record<string, { command: string }>;
      };
      expect(cursorJson.mcpServers["fast-ui-angular"]?.command).toBe("npx");

      const claudeJson = JSON.parse(readFileSync(path.join(tmp, ".mcp.json"), "utf8")) as {
        mcpServers: Record<string, { type: string }>;
      };
      expect(claudeJson.mcpServers["fast-ui-angular"]?.type).toBe("stdio");

      const codexToml = readFileSync(path.join(tmp, ".codex", "config.toml"), "utf8");
      expect(codexToml).toContain("[mcp_servers.fast-ui-angular]");

      // Re-running is idempotent
      const out2 = execFileSync(process.execPath, [serverBin, "init", "--client", "all", "--dir", tmp], {
        encoding: "utf8",
      });
      expect(out2).toContain("[unchanged] vscode");
      expect(out2).toContain("[unchanged] codex");
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
});

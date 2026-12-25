import { readFileSync } from "node:fs";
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

  it("exposes all 7 read-only documentation tools and guide resources", async () => {
    expect(client.getServerVersion()?.name).toBe("fast-ui-angular");
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual([
      "get_export",
      "get_guide",
      "get_overview",
      "list_exports",
      "list_guides",
      "list_tokens",
      "search_docs",
    ]);
    for (const tool of tools) {
      expect(tool.annotations?.readOnlyHint, tool.name).toBe(true);
    }

    const { resources } = await client.listResources();
    expect(resources.length).toBe(22);
    expect(resources.some((r) => r.uri === "fast-ui://guides/getting-started")).toBe(true);

    const readRes = await client.readResource({ uri: "fast-ui://guides/getting-started" });
    const firstContent = readRes.contents[0] as { text?: string } | undefined;
    expect(firstContent?.text).toContain("# Getting started");
  });

  it("answers all 7 tools accurately including inputs/models/outputs and guides", async () => {
    const overview = await call("get_overview");
    expect(overview.isError).toBe(false);
    expect(overview.text).toContain("@primecoderin/fast-ui-angular");
    expect(overview.text).toContain("166 components");
    expect(overview.text).toContain("161 design tokens");
    expect(overview.text).toContain("22 guides");

    const forms = await call("list_exports", { kind: "component", entry: "forms" });
    expect(forms.isError).toBe(false);
    expect(forms.text).toContain("28 exports:");

    const drawer = await call("get_export", { name: "FastDrawerComponent" });
    expect(drawer.isError).toBe(false);
    expect(drawer.text).toContain("<fast-drawer>");
    expect(drawer.text).toContain("[(open)]");

    const bySelector = await call("get_export", { name: "fast-button" });
    expect(bySelector.isError).toBe(false);
    expect(bySelector.text).toContain("FastButtonComponent");
    expect(bySelector.text).toContain("(clicked)");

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
});

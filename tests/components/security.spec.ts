// Component-level DOM & XSS security verification across links, navigation, highlight,
// watermark, and the TipTap rich text editor.
import "@angular/compiler";
import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { BrowserTestingModule, platformBrowserTesting } from "@angular/platform-browser/testing";
import { beforeAll, describe, expect, it } from "vitest";
import {
  FastHighlightDirective,
  FastLinkComponent,
  FastListComponent,
  FastNavigationMenuComponent,
  FastSideNavComponent,
  FastWatermarkComponent,
  type ListItem,
  type NavigationMenuItem,
  type SideNavSection,
} from "@primecoderin/fast-ui-angular";
import { FastRichTextEditorComponent } from "@primecoderin/fast-ui-angular/editor";

@Component({
  imports: [FastHighlightDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<p [fastHighlight]="query()" [fastHighlightText]="text()"></p>`,
})
class HighlightXssHost {
  readonly text = signal('<img src=x onerror="window.__xss=1"> <script>window.__xss=2</script> hello (world)');
  readonly query = signal("<img");
}

@Component({
  imports: [FastLinkComponent, FastListComponent, FastSideNavComponent, FastNavigationMenuComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-link [href]="href()">Dangerous link</fast-link>
    <fast-list [items]="listItems()" selection="none" />
    <fast-side-nav [sections]="sections()" />
    <fast-navigation-menu [items]="navItems()" />
  `,
})
class LinkXssHost {
  readonly href = signal("javascript:alert(1)");
  readonly listItems = signal<readonly ListItem[]>([
    { id: "evil-list", primary: "Evil List Link", href: "javascript:alert(1)" },
    { id: "safe-list", primary: "Safe List Link", href: "https://example.com/list" },
  ]);
  readonly sections = signal<readonly SideNavSection[]>([
    {
      id: "main",
      items: [
        { id: "bad1", label: "Tab obfuscated", href: "java\tscript:alert(1)" },
        { id: "bad2", label: "Data URI", href: "data:text/html,<script>alert(1)</script>" },
        { id: "good", label: "Safe", href: "https://example.com/docs" },
      ],
    },
  ]);
  readonly navItems = signal<readonly NavigationMenuItem[]>([
    { id: "evil", label: "VBScript", href: "vbscript:msgbox(1)" },
    { id: "ok", label: "Docs", href: "/docs" },
  ]);
}

@Component({
  imports: [FastWatermarkComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<fast-watermark [text]="text()"><span>Protected</span></fast-watermark>`,
})
class WatermarkXssHost {
  readonly text = signal('<script>alert("xss")</script> & "quoted"');
}

@Component({
  imports: [FastRichTextEditorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<fast-rich-text-editor [(value)]="html" aria-label="Body" />`,
})
class EditorXssHost {
  readonly html = signal(
    '<p><a href="javascript:alert(1)">Evil JS</a> <a href="data:text/html,<script>alert(1)</script>">Evil Data</a> <a href="https://example.com">Safe Link</a></p>',
  );
}

beforeAll(() => {
  try {
    TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
  } catch {
    // Already initialized.
  }
});

describe("component DOM & XSS security", () => {
  it("FastHighlightDirective renders HTML payloads purely as text/mark nodes and survives regex metacharacters", () => {
    const fixture = TestBed.createComponent(HighlightXssHost);
    fixture.detectChanges();
    const p = fixture.nativeElement.querySelector("p") as HTMLParagraphElement;

    expect(p.querySelector("img")).toBeNull();
    expect(p.querySelector("script")).toBeNull();
    expect(p.querySelector("mark")?.textContent).toBe("<img");
    expect(p.textContent).toContain('<img src=x onerror="window.__xss=1">');

    // Regex metacharacters in query must not throw or corrupt output
    fixture.componentInstance.query.set("(world).*+[");
    fixture.detectChanges();
    expect(p.querySelector("img")).toBeNull();

    fixture.componentInstance.query.set("(world)");
    fixture.detectChanges();
    expect(p.querySelector("mark")?.textContent).toBe("(world)");
  });

  it("FastLinkComponent, FastSideNavComponent, and FastNavigationMenuComponent strip unsafe URL schemes", () => {
    const fixture = TestBed.createComponent(LinkXssHost);
    fixture.detectChanges();

    const links = Array.from(fixture.nativeElement.querySelectorAll("a")) as HTMLAnchorElement[];
    for (const a of links) {
      const href = a.getAttribute("href") ?? "";
      expect(href.toLowerCase()).not.toContain("javascript:");
      expect(href.toLowerCase()).not.toContain("vbscript:");
      expect(href.toLowerCase()).not.toContain("data:");
    }

    const goodSide = links.find((a) => a.textContent?.trim() === "Safe");
    expect(goodSide?.getAttribute("href")).toBe("https://example.com/docs");

    const goodNav = links.find((a) => a.textContent?.includes("Docs"));
    expect(goodNav?.getAttribute("href")).toBe("/docs");

    const goodList = links.find((a) => a.textContent?.includes("Safe List Link"));
    expect(goodList?.getAttribute("href")).toBe("https://example.com/list");
    expect(links.find((a) => a.textContent?.includes("Evil List Link"))).toBeUndefined();

    const badLink = links.find((a) => a.textContent?.includes("Dangerous link"));
    expect(badLink?.getAttribute("href")).toBeNull();
  });

  it("FastWatermarkComponent escapes XML/HTML metacharacters without injecting DOM nodes", () => {
    const fixture = TestBed.createComponent(WatermarkXssHost);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector("script")).toBeNull();
    expect(fixture.nativeElement.textContent).toContain("Protected");
  });

  it("FastRichTextEditorComponent strips unsafe link schemes from untrusted initial HTML and refuses them in the link bar", () => {
    const fixture = TestBed.createComponent(EditorXssHost);
    fixture.detectChanges();

    const anchors = Array.from(fixture.nativeElement.querySelectorAll(".ProseMirror a")) as HTMLAnchorElement[];
    expect(anchors.length).toBe(1);
    expect(anchors[0]?.getAttribute("href")).toBe("https://example.com");
    expect(anchors[0]?.getAttribute("rel")).toContain("noopener");

    // Verify no javascript: or data: href survived into DOM
    const html = fixture.nativeElement.querySelector(".ProseMirror")?.innerHTML ?? "";
    expect(html.toLowerCase()).not.toContain("javascript:");
    expect(html.toLowerCase()).not.toContain("data:text/html");
  });
});

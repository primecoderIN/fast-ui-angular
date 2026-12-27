import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, within } from "storybook/test";
import { FastQrCodeComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastQrCodeComponent> = {
  title: "Patterns/QrCode",
  component: FastQrCodeComponent,
  decorators: [moduleMetadata({ imports: [FastQrCodeComponent] })],
  args: {
    value: "https://example.com/orders/1042",
    ariaLabel: "Link to order 1042",
    size: 160,
    margin: 4,
    ecc: "M",
    foreground: "#000000",
    background: "#ffffff",
  },
  argTypes: {
    ecc: { control: "select", options: ["L", "M", "Q", "H"] },
    level: { control: "select", options: [undefined, "low", "medium", "quartile", "high"] },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <fast-qr-code
        [value]="value"
        [size]="size"
        [margin]="margin"
        [ecc]="ecc"
        [level]="level"
        [foreground]="foreground"
        [background]="background"
        [aria-label]="ariaLabelText"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastQrCodeComponent>;

/** Crisp vector QR code rendered black-on-white in both light and dark themes for maximum scanner reliability. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const code = canvas.getByRole("img", { name: "Link to order 1042" });
    await expect(code.getAttribute("width")).toBe("160");
    await expect(code.querySelector("path")?.getAttribute("d")?.length).toBeGreaterThan(100);
    await expect(code.querySelector("path")?.getAttribute("fill")).toBe("#000000");
    await expect(code.querySelector("rect")?.getAttribute("fill")).toBe("#ffffff");
  },
};

/** Larger physical dimension (`size: 240`) for posters, check-in screens, and tablet displays. */
export const Large: Story = {
  args: { size: 240 },
};

/** Higher error-correction levels survive more surface damage at the cost of a denser module grid. */
export const ErrorCorrection: Story = {
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <div class="flex flex-wrap items-center gap-4">
        <fast-qr-code [value]="value" level="low" aria-label="Low" />
        <fast-qr-code [value]="value" level="high" aria-label="High" />
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const modules = (name: string) => Number(canvas.getByRole("img", { name }).getAttribute("viewBox")?.split(" ")[2]);
    await expect(modules("High")).toBeGreaterThan(modules("Low"));
  },
};

/** Custom brand foreground/background colors; always keep dark modules on a light background for scanners. */
export const Coloured: Story = {
  args: { foreground: "#0f3d3b", background: "#e9fbfa" },
};

/** Payloads exceeding QR capacity fail safely and render nothing so the app can fall back to a shortened URL. */
export const TooLong: Story = {
  args: { value: `https://example.com/?q=${"a".repeat(4000)}` },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("img")).not.toBeInTheDocument();
  },
};

/** Empty strings render nothing rather than emitting an invalid or unscannable code. */
export const Empty: Story = {
  args: { value: "" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("img")).not.toBeInTheDocument();
  },
};

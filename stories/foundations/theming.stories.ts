import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { createTheme, FastButtonComponent, FastTagComponent, type TokenValues } from "@primecoderin/fast-ui-angular";

const sampleTheme = createTheme({
  branding: { primary: "#0b5fff", onPrimary: "#ffffff" },
  tokens: { "font-family": "Georgia, serif" },
  light: { surface: "#f8fafc" },
  dark: { surface: "#0b1220" },
});

const rejectedTheme = createTheme({
  tokens: { fg: "teal; } body { display: none", surfce: "red" } as TokenValues,
});

const meta: Meta = {
  title: "Foundations/Theming",
  decorators: [moduleMetadata({ imports: [FastButtonComponent, FastTagComponent] })],
  render: () => ({
    template: `
      <div class="flex max-w-2xl flex-wrap items-center gap-3 rounded-lg border border-line bg-surface p-4 text-fg">
        <fast-button variant="primary">Primary</fast-button>
        <fast-button variant="outline">Outline</fast-button>
        <fast-tag tone="brand">12 projects</fast-tag>
        <span class="text-body-sm">Set in the theme's font and surface token.</span>
      </div>
    `,
  }),
  parameters: {
    docs: {
      description: {
        component:
          '`createTheme()` produces a validated runtime stylesheet with tenant branding, shared tokens, and light/dark overrides. Attach it via `provideFastUi({ theme })` or `<fast-design-system-provider [theme]="theme" [nonce]="nonce">`.',
      },
    },
  },
};

export default meta;
type Story = StoryObj;

export const Light: Story = {
  parameters: { designTheme: sampleTheme },
  globals: { theme: "light" },
};

export const Dark: Story = {
  parameters: { designTheme: sampleTheme },
  globals: { theme: "dark" },
};

export const ThemeBeatsBranding: Story = {
  parameters: {
    branding: { primary: "rebeccapurple", onPrimary: "white" },
    designTheme: createTheme({ tokens: { primary: "#0b5fff", "on-primary": "#ffffff" } }),
  },
};

export const Nonce: Story = {
  parameters: { designTheme: sampleTheme, branding: { primary: "rebeccapurple" }, nonce: "abc123" },
};

export const IgnoredEntries: Story = {
  parameters: { designTheme: rejectedTheme },
};

export const CompactDensity: Story = {
  globals: { density: "compact" },
};

export const SpaciousDensity: Story = {
  globals: { density: "spacious" },
};

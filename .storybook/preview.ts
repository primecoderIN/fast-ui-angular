import {
  applicationConfig,
  componentWrapperDecorator,
  moduleMetadata,
  type Preview,
} from "@analogjs/storybook-angular";
import { setCompodocJson } from "@storybook/addon-docs/angular";
import { configure } from "storybook/test";
import {
  FAST_ICONS,
  FastDesignSystemProviderComponent,
  provideFastUi,
  provideFastUiIcons,
  type TenantBranding,
  type TextDirection,
  type Theme,
  type ThemePreference,
  type ToastLabelsInput,
  type UiDensity,
} from "@primecoderin/fast-ui-angular";
import docJson from "./documentation.json";
import "./preview.css";

setCompodocJson(docJson);
configure({ asyncUtilTimeout: 3000 });

const preview: Preview = {
  globalTypes: {
    theme: {
      description: "Colour theme",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" },
          { value: "system", title: "System", icon: "browser" },
        ],
        dynamicTitle: true,
      },
    },
    direction: {
      description: "Text direction",
      toolbar: {
        title: "Direction",
        icon: "transfer",
        items: [
          { value: "ltr", title: "Left to right" },
          { value: "rtl", title: "Right to left" },
        ],
        dynamicTitle: true,
      },
    },
    density: {
      description: "UI density",
      toolbar: {
        title: "Density",
        icon: "component",
        items: [
          { value: "compact", title: "Compact" },
          { value: "comfortable", title: "Comfortable" },
          { value: "spacious", title: "Spacious" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: "light",
    direction: "ltr",
    density: "comfortable",
    backgrounds: { value: "canvas" },
  },
  decorators: [
    applicationConfig({
      providers: [
        provideFastUi({ themeMode: "light", direction: "ltr", density: "comfortable" }),
        provideFastUiIcons(FAST_ICONS),
      ],
    }),
    moduleMetadata({
      imports: [FastDesignSystemProviderComponent],
    }),
    componentWrapperDecorator(
      (story) =>
        `<fast-design-system-provider
          [themeMode]="sbTheme"
          [direction]="sbDirection"
          [density]="sbDensity"
          [branding]="sbBranding"
          [theme]="sbDesignTheme"
          [nonce]="sbNonce"
          [toastLabels]="sbToastLabels"
        >${story}</fast-design-system-provider>`,
      ({ globals, parameters }) => {
        const themeVal = globals["theme"];
        const sbTheme: ThemePreference = themeVal === "dark" || themeVal === "system" ? themeVal : "light";
        const sbDirection: TextDirection = globals["direction"] === "rtl" ? "rtl" : "ltr";
        const densityVal = globals["density"];
        const sbDensity: UiDensity = densityVal === "compact" || densityVal === "spacious" ? densityVal : "comfortable";
        return {
          sbTheme,
          sbDirection,
          sbDensity,
          sbBranding: (parameters["branding"] as TenantBranding | undefined) ?? null,
          sbDesignTheme: (parameters["designTheme"] as Theme | undefined) ?? null,
          sbNonce: typeof parameters["nonce"] === "string" ? parameters["nonce"] : undefined,
          sbToastLabels: parameters["toastLabels"] as ToastLabelsInput | undefined,
        };
      },
    ),
  ],
  parameters: {
    layout: "padded",
    options: {
      storySort: {
        order: [
          "Introduction",
          "Guides",
          [
            "Getting started",
            "SSR and zoneless",
            "Theme, branding and tokens",
            "Prop conventions",
            "Styling and customization",
            "Icons",
            "TypeScript",
            "Forms",
            "Dates, files and data",
            "Charts",
            "Advanced components",
            "Signals",
            "Layout and navigation",
            "Internationalization",
            "Accessibility",
            "Browser support",
            "Architecture",
            "Troubleshooting and FAQ",
            "AI coding assistants",
            "Releasing",
          ],
          "Foundations",
          "Components",
          "Patterns",
          "Signals",
          "Testing",
        ],
      },
    },
    backgrounds: {
      options: {
        canvas: { name: "Page area", value: "var(--fast-canvas)" },
        surface: { name: "Surface", value: "var(--fast-surface)" },
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    docs: {
      toc: true,
    },
    a11y: { test: "error" },
  },
  tags: ["autodocs"],
};

export default preview;

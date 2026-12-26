import { addons } from "storybook/manager-api";
import { create } from "storybook/theming/create";

addons.setConfig({
  theme: create({
    base: "light",
    brandTitle: "@primecoderin/fast-ui-angular",
    brandUrl: "https://primecoderin.github.io/fast-ui-angular/",
    brandTarget: "_self",
    colorPrimary: "#00c5c1",
    colorSecondary: "#007d79",
  }),
});

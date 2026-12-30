import { provideZonelessChangeDetection } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { FAST_ICONS, provideFastUi, provideFastUiIcons, provideFastUiRouter } from "@primecoderin/fast-ui-angular/core";
import { E2eHarnessRootComponent } from "./app.component";
import { E2eMockRouter } from "./mock-router";

bootstrapApplication(E2eHarnessRootComponent, {
  providers: [
    provideZonelessChangeDetection(),
    provideFastUi({ themeMode: "light", direction: "ltr", nonce: "e2e-csp-nonce" }),
    provideFastUiIcons(FAST_ICONS),
    provideFastUiRouter(E2eMockRouter),
  ],
}).catch((err: unknown) => {
  console.error(err);
});

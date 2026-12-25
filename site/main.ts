import { provideZonelessChangeDetection } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { provideFastUi } from "@primecoderin/fast-ui-angular";
import { SiteRootComponent } from "./app.component";

bootstrapApplication(SiteRootComponent, {
  providers: [provideZonelessChangeDetection(), provideFastUi({ themeMode: "light", direction: "ltr" })],
}).catch((err: unknown) => {
  console.error(err);
});

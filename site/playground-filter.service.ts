import { Injectable, signal } from "@angular/core";

@Injectable({ providedIn: "root" })
export class SitePlaygroundFilterService {
  readonly query = signal("");
}

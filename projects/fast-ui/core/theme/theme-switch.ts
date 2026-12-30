import type { ThemeMode, ThemePreference } from "../types/direction";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const DARK_SCHEME_QUERY = "(prefers-color-scheme: dark)";

const setThemeWithoutTransitions = (root: HTMLElement, theme: string | null, nonce: string | undefined): void => {
  const doc = root.ownerDocument;
  const override = doc.createElement("style");
  if (nonce) override.nonce = nonce;
  override.textContent = "*,*::before,*::after{transition:none!important}";
  doc.head.append(override);
  if (theme === null) root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", theme);
  if (typeof window !== "undefined") {
    window.getComputedStyle(root).getPropertyValue("color");
    requestAnimationFrame(() => {
      override.remove();
    });
  } else {
    override.remove();
  }
};

const ignoreSkippedTransition = (): void => undefined;

let requestedTheme: string | null = null;
let isFadePending = false;

export const applyThemeMode = (themeMode: ThemeMode, nonce?: string, doc?: Document): void => {
  const targetDoc = doc ?? (typeof document !== "undefined" ? document : undefined);
  if (!targetDoc) return;
  const root = targetDoc.documentElement;
  requestedTheme = themeMode;
  if (isFadePending || root.dataset["theme"] === themeMode) return;

  const canFade =
    typeof window !== "undefined" &&
    typeof targetDoc.startViewTransition === "function" &&
    !(typeof window.matchMedia === "function" && window.matchMedia(REDUCED_MOTION_QUERY).matches) &&
    root.dataset["theme"] !== undefined;

  if (!canFade) {
    setThemeWithoutTransitions(root, themeMode, nonce);
    return;
  }
  isFadePending = true;
  try {
    const transition = targetDoc.startViewTransition(() => {
      isFadePending = false;
      setThemeWithoutTransitions(root, requestedTheme, nonce);
    });
    transition.ready.catch(() => {
      isFadePending = false;
    });
  } catch {
    isFadePending = false;
    setThemeWithoutTransitions(root, requestedTheme, nonce);
  }
};

export const restoreThemeAttribute = (theme: string | null, nonce?: string, doc?: Document): void => {
  const targetDoc = doc ?? (typeof document !== "undefined" ? document : undefined);
  if (!targetDoc) return;
  requestedTheme = theme;
  const root = targetDoc.documentElement;
  if (isFadePending || root.getAttribute("data-theme") === theme) return;
  setThemeWithoutTransitions(root, theme, nonce);
};

const stopFollowing = (): void => undefined;

export const applyThemePreference = (preference: ThemePreference, nonce?: string, doc?: Document): (() => void) => {
  if (preference !== "system") {
    applyThemeMode(preference, nonce, doc);
    return stopFollowing;
  }

  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    applyThemeMode("light", nonce, doc);
    return stopFollowing;
  }

  const query = window.matchMedia(DARK_SCHEME_QUERY);
  const follow = (): void => {
    applyThemeMode(query.matches ? "dark" : "light", nonce, doc);
  };
  follow();
  query.addEventListener("change", follow);
  return () => {
    query.removeEventListener("change", follow);
  };
};

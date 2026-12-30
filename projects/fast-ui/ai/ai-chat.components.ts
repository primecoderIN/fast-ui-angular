import { isPlatformBrowser } from "@angular/common";
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  PLATFORM_ID,
  signal,
  viewChild,
} from "@angular/core";
import {
  ɵIconArrowDown as ArrowDown,
  ɵIconArrowUp as ArrowUp,
  ɵIconBot as Bot,
  ɵIconCheck as Check,
  ɵIconChevronDown as ChevronDown,
  ɵIconCircleAlert as CircleAlert,
  ɵIconCircleCheck as CircleCheck,
  ɵIconClock as Clock,
  ɵIconCopy as Copy,
  ɵIconLoaderCircle as LoaderCircle,
  ɵIconSparkles as Sparkles,
  ɵIconSquare as Square,
  ɵIconUser as User,
  ɵIconWrapText as WrapText,
  type FastIconName,
  type FastIconNode,
} from "@primecoderin/fast-ui-angular/core";
import {
  cn,
  FastAvatarComponent,
  FastIconComponent,
  FastIdService,
  FastUiThemeService,
} from "@primecoderin/fast-ui-angular/core";

export type MessageRole = "user" | "assistant" | "system";

/**
 * Role-aware chat message bubble (`user`, `assistant`, or `system`) for AI and standard messaging interfaces,
 * with image/initials/icon avatars (`avatarSrc`, `avatarText`), explicit alignment (`align`), author header,
 * timestamp, live streaming indicator, projected body, and optional `slot="actions"` footer.
 */
@Component({
  selector: "fast-message-bubble",
  imports: [FastAvatarComponent, FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents", "[attr.role]": "null" },
  template: `
    <article
      data-slot="root"
      [attr.data-role]="role()"
      [attr.data-align]="effectiveAlign()"
      [attr.aria-busy]="streaming() ? 'true' : null"
      [attr.class]="
        cn(
          'flex w-full gap-3',
          effectiveAlign() === 'end' ? 'flex-row-reverse' : 'flex-row',
          effectiveAlign() === 'center' && 'justify-center',
          globalSlots()?.root,
          slotClasses().root,
          className()
        )
      "
    >
      @if (effectiveAlign() !== "center" && showAvatar()) {
        @if (avatarSrc()) {
          <fast-avatar
            [src]="avatarSrc()"
            [name]="avatarName() ?? avatarText() ?? author() ?? ''"
            [alt]="avatarAlt() ?? author() ?? ''"
            size="small"
            [tone]="effectiveAlign() === 'end' ? 'solid' : 'soft'"
            [className]="cn('mt-0.5 size-8', globalSlots()?.avatar, slotClasses().avatar)"
          />
        } @else {
          <span
            data-slot="avatar"
            aria-hidden="true"
            [attr.class]="
              cn(
                'mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full border text-caption font-semibold',
                effectiveAlign() === 'end'
                  ? 'border-primary/30 bg-primary text-on-primary'
                  : 'border-line bg-subtle text-primary-text',
                globalSlots()?.avatar,
                slotClasses().avatar
              )
            "
          >
            @if (avatarText()) {
              {{ avatarText() }}
            } @else {
              <fast-icon [icon]="effectiveAlign() === 'end' ? userIcon : botIcon" className="size-4" />
            }
          </span>
        }
      }

      <div
        [attr.class]="
          cn(
            'flex min-w-0 max-w-[85%] flex-col gap-1',
            effectiveAlign() === 'end'
              ? 'items-end'
              : effectiveAlign() === 'center'
                ? 'items-center max-w-full'
                : 'items-start'
          )
        "
      >
        @if (author() || timestamp()) {
          <div
            data-slot="header"
            [attr.class]="
              cn(
                'flex items-center gap-2 px-1 text-micro text-fg-tertiary',
                globalSlots()?.header,
                slotClasses().header
              )
            "
          >
            @if (author()) {
              <span class="font-semibold text-fg-secondary">{{ author() }}</span>
            }
            @if (timestamp()) {
              <time class="tabular-nums">{{ timestamp() }}</time>
            }
          </div>
        }

        <div data-slot="bubble" [attr.class]="bubbleClass()">
          <div class="min-w-0 text-body-sm leading-[1.625] wrap-break-word">
            <ng-content />
          </div>
          @if (streaming()) {
            <span
              aria-hidden="true"
              class="ms-1 inline-block h-3.5 w-1.5 animate-pulse rounded-sm bg-current align-middle motion-reduce:animate-none"
            ></span>
          }
        </div>

        <div
          data-slot="actions"
          [attr.class]="cn('flex items-center gap-1 empty:hidden', globalSlots()?.actions, slotClasses().actions)"
        >
          <ng-content select="[slot=actions]" />
        </div>
      </div>
    </article>
  `,
})
export class FastMessageBubbleComponent {
  private readonly theme = inject(FastUiThemeService);
  protected readonly cn = cn;
  protected readonly userIcon = User;
  protected readonly botIcon = Bot;

  readonly role = input<MessageRole>("assistant");
  /** Bubble alignment: `"auto"` derives from `role` (`user` → end, `system` → center, `assistant` → start); set explicitly for non-AI chat. */
  readonly align = input<"auto" | "start" | "end" | "center">("auto");
  readonly author = input<string | undefined>(undefined);
  readonly timestamp = input<string | undefined>(undefined);
  /** Image URL for the sender avatar (renders `<fast-avatar>` with automatic initials/icon fallback on error). */
  readonly avatarSrc = input<string | undefined>(undefined);
  /** Accessible `alt` text for the `avatarSrc` image (defaults to `author`). */
  readonly avatarAlt = input<string | undefined>(undefined);
  /** Full name used for `<fast-avatar>` initials fallback when `avatarSrc` fails to load (defaults to `avatarText` or `author`). */
  readonly avatarName = input<string | undefined>(undefined);
  /** Short initials text rendered inside the avatar badge when `avatarSrc` is omitted. */
  readonly avatarText = input<string | undefined>(undefined);
  readonly showAvatar = input(true, { transform: booleanAttribute });
  readonly streaming = input(false, { transform: booleanAttribute });
  /** Optional slot-level Tailwind class overrides (`root`, `avatar`, `bubble`, `header`, `actions`). */
  readonly slotClasses = input<Partial<Record<"root" | "avatar" | "bubble" | "header" | "actions", string>>>({});
  readonly className = input<string>("");

  protected readonly effectiveAlign = computed<"start" | "end" | "center">(() => {
    const explicit = this.align();
    if (explicit !== "auto") return explicit;
    const r = this.role();
    if (r === "user") return "end";
    if (r === "system") return "center";
    return "start";
  });

  protected readonly globalSlots = computed(() => this.theme.defaults().slotClasses?.messageBubble);

  protected readonly bubbleClass = computed(() => {
    const a = this.effectiveAlign();
    const base =
      a === "end"
        ? "rounded-xl rounded-ee-sm bg-primary px-4 py-2.5 text-on-primary shadow-sm"
        : a === "center"
          ? "rounded-pill border border-line bg-subtle px-3 py-1 text-caption text-fg-secondary"
          : "rounded-xl rounded-es-sm border border-line bg-surface px-4 py-2.5 text-fg shadow-sm";
    return cn(base, this.globalSlots()?.bubble, this.slotClasses().bubble);
  });
}

/**
 * Conversation scroll viewport that tracks whether the reader is near the latest message and exposes
 * a localized floating jump-to-latest control plus imperative `scrollToBottom()`.
 */
@Component({
  selector: "fast-message-scroller",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div [attr.class]="cn('relative flex flex-col overflow-hidden rounded-lg border border-line bg-page', className())">
      <div
        #scrollEl
        role="log"
        tabindex="0"
        aria-live="polite"
        [attr.aria-label]="ariaLabel() ?? null"
        [style.height.px]="height()"
        (scroll)="onScroll()"
        class="flex flex-col gap-3 overflow-y-auto p-4 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
      >
        <ng-content />
      </div>

      @if (showJumpButton()) {
        <button
          type="button"
          [attr.aria-label]="jumpToLatestLabel()"
          (click)="scrollToBottom()"
          class="absolute inset-e-4 bottom-3 inline-flex cursor-pointer items-center gap-1.5 rounded-pill border border-line bg-surface px-3 py-1.5 text-caption font-semibold text-fg shadow-md transition-colors hover:border-primary hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
        >
          <fast-icon [icon]="arrowDownIcon" className="size-3.5" />
          <span>{{ jumpToLatestLabel() }}</span>
        </button>
      }
    </div>
  `,
})
export class FastMessageScrollerComponent {
  private readonly platformId = inject(PLATFORM_ID);
  protected readonly cn = cn;
  protected readonly arrowDownIcon = ArrowDown;

  private readonly scrollEl = viewChild<ElementRef<HTMLDivElement>>("scrollEl");
  protected readonly awayFromBottom = signal(false);
  private scrollingToBottomUntil = 0;

  readonly height = input<number>(420);
  readonly threshold = input<number>(64);
  readonly jumpToLatestLabel = input<string>("Jump to latest");
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  protected readonly showJumpButton = computed(() => this.awayFromBottom());

  /** Smoothly scrolls the conversation viewport to the newest message. */
  scrollToBottom(): void {
    const el = this.scrollEl()?.nativeElement;
    if (!el || !isPlatformBrowser(this.platformId)) return;
    const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    this.scrollingToBottomUntil = reduced ? 0 : Date.now() + 500;
    this.awayFromBottom.set(false);
    el.scrollTo({ top: el.scrollHeight, behavior: reduced ? "auto" : "smooth" });
  }

  protected onScroll(): void {
    const el = this.scrollEl()?.nativeElement;
    if (!el) return;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distance <= this.threshold()) {
      this.scrollingToBottomUntil = 0;
      this.awayFromBottom.set(false);
      return;
    }
    if (Date.now() < this.scrollingToBottomUntil) return;
    this.awayFromBottom.set(true);
  }
}

export interface CodeBlockLabels {
  copy: string;
  copied: string;
  toggleWrap: string;
}

export const ENGLISH_CODE_BLOCK_LABELS: CodeBlockLabels = {
  copy: "Copy code",
  copied: "Copied",
  toggleWrap: "Toggle word wrap",
};

/**
 * Multi-line source code viewer with language/filename header, optional line numbers, highlighted lines,
 * word-wrap toggle, and accessible clipboard copy button (always rendered `dir="ltr"`).
 */
@Component({
  selector: "fast-code-block",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div [attr.class]="cn('overflow-hidden rounded-lg border border-line bg-surface shadow-sm', className())">
      <div class="flex items-center justify-between gap-2 border-b border-line bg-subtle px-3 py-2">
        <div class="flex min-w-0 items-center gap-2 text-caption">
          @if (filename()) {
            <span class="truncate font-mono font-semibold text-fg">{{ filename() }}</span>
          }
          @if (language()) {
            <span class="rounded-sm bg-surface px-1.5 py-0.5 font-mono text-micro font-medium text-fg-secondary">
              {{ language() }}
            </span>
          }
        </div>
        <div class="flex shrink-0 items-center gap-1">
          <button
            type="button"
            [attr.aria-label]="labels().toggleWrap"
            [attr.aria-pressed]="wrapped()"
            (click)="wrapped.set(!wrapped())"
            class="inline-flex h-7 cursor-pointer items-center gap-1 rounded-sm border border-transparent px-2 text-micro font-medium text-fg-secondary transition-colors hover:border-line hover:bg-surface hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
          >
            <fast-icon [icon]="wrapIcon" className="size-3.5" />
          </button>
          @if (copyable()) {
            <button
              type="button"
              [attr.aria-label]="copied() ? labels().copied : labels().copy"
              (click)="copyCode()"
              class="inline-flex h-7 cursor-pointer items-center gap-1 rounded-sm border border-line bg-surface px-2 text-micro font-medium text-fg-body transition-colors hover:border-primary hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
            >
              <fast-icon [icon]="copied() ? checkIcon : copyIcon" className="size-3.5" />
              <span>{{ copied() ? labels().copied : labels().copy }}</span>
            </button>
          }
        </div>
      </div>

      <div
        dir="ltr"
        tabindex="0"
        class="overflow-x-auto bg-page/60 py-3 font-mono text-caption leading-[1.625] text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
      >
        @for (line of lines(); track $index; let n = $index) {
          <div
            [attr.data-highlighted]="isHighlighted(n + 1) ? '' : null"
            [attr.class]="cn('flex px-3', isHighlighted(n + 1) && 'bg-primary-pale border-s-2 border-primary ps-2.5')"
          >
            @if (showLineNumbers()) {
              <span aria-hidden="true" class="me-4 w-8 shrink-0 text-end text-fg-tertiary tabular-nums select-none">
                {{ n + 1 }}
              </span>
            }
            <code
              [attr.class]="cn('min-w-0 flex-1', wrapped() ? 'whitespace-pre-wrap wrap-break-word' : 'whitespace-pre')"
              >{{ line || " " }}</code
            >
          </div>
        }
      </div>
      <span class="sr-only" aria-live="polite">{{ copied() ? labels().copied : "" }}</span>
    </div>
  `,
})
export class FastCodeBlockComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly cn = cn;
  protected readonly copyIcon = Copy;
  protected readonly checkIcon = Check;
  protected readonly wrapIcon = WrapText;

  readonly code = input.required<string>();
  readonly language = input<string | undefined>(undefined);
  readonly filename = input<string | undefined>(undefined);
  readonly showLineNumbers = input(true, { transform: booleanAttribute });
  readonly highlightLines = input<readonly number[]>([]);
  readonly wrap = input(false, { transform: booleanAttribute });
  readonly copyable = input(true, { transform: booleanAttribute });
  readonly labels = input<CodeBlockLabels>(ENGLISH_CODE_BLOCK_LABELS);
  readonly className = input<string>("");

  protected readonly copied = signal(false);
  protected readonly wrapped = signal(false);
  private resetTimer: ReturnType<typeof setTimeout> | null = null;
  private destroyed = false;

  constructor() {
    effect(() => {
      this.wrapped.set(this.wrap());
    });
    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      if (this.resetTimer !== null) {
        clearTimeout(this.resetTimer);
        this.resetTimer = null;
      }
    });
  }

  protected readonly lines = computed(() => this.code().replace(/\r\n/g, "\n").split("\n"));
  private readonly highlightedSet = computed(() => new Set(this.highlightLines()));

  protected isHighlighted(lineNum: number): boolean {
    return this.highlightedSet().has(lineNum);
  }

  protected async copyCode(): Promise<void> {
    if (!isPlatformBrowser(this.platformId) || !navigator.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(this.code());
      if (this.destroyed) return;
      this.copied.set(true);
      if (this.resetTimer !== null) clearTimeout(this.resetTimer);
      this.resetTimer = setTimeout(() => {
        this.resetTimer = null;
        if (!this.destroyed) this.copied.set(false);
      }, 2000);
    } catch {
      // Ignore denied clipboard permissions.
    }
  }
}

export type TraceStepStatus = "pending" | "running" | "success" | "error";

export interface TraceStep {
  id: string;
  title: string;
  status: TraceStepStatus;
  duration?: string | undefined;
  detail?: string | undefined;
}

/**
 * Collapsible AI reasoning & tool-execution trace viewer showing sequential steps,
 * status icons (`pending`, `running`, `success`, `error`), duration pills, and expandable details.
 */
@Component({
  selector: "fast-trace",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <section
      [attr.aria-label]="title()"
      [attr.class]="cn('overflow-hidden rounded-lg border border-line bg-surface', className())"
    >
      <button
        type="button"
        [attr.aria-expanded]="expanded()"
        [attr.aria-controls]="expanded() ? listId : null"
        (click)="expanded.set(!expanded())"
        class="flex w-full cursor-pointer items-center justify-between gap-2 bg-subtle/60 px-3.5 py-2.5 text-start text-caption font-semibold text-fg transition-colors hover:bg-subtle focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
      >
        <span class="flex items-center gap-2">
          <span>{{ title() }}</span>
          <span class="rounded-pill bg-surface px-2 py-0.5 text-micro font-medium text-fg-secondary tabular-nums">
            {{ steps().length }}
          </span>
        </span>
        <fast-icon
          [icon]="chevronDown"
          [className]="cn('size-4 text-fg-tertiary transition-transform duration-150', expanded() && 'rotate-180')"
        />
      </button>

      @if (expanded()) {
        <ol [attr.id]="listId" class="m-0 list-none divide-y divide-line-subtle p-0">
          @for (step of steps(); track step.id) {
            <li class="flex flex-col gap-1 px-3.5 py-2.5 text-caption">
              <div class="flex items-center justify-between gap-2">
                <span class="flex min-w-0 items-center gap-2">
                  <fast-icon
                    [icon]="iconFor(step.status)"
                    [className]="
                      cn(
                        'size-4 shrink-0',
                        step.status === 'success' && 'text-success-solid',
                        step.status === 'error' && 'text-error-solid',
                        step.status === 'running' && 'animate-spin text-primary motion-reduce:animate-none',
                        step.status === 'pending' && 'text-fg-tertiary'
                      )
                    "
                  />
                  <span class="sr-only">{{ step.status }}: </span>
                  <span class="truncate font-medium text-fg">{{ step.title }}</span>
                </span>
                @if (step.duration) {
                  <span class="shrink-0 font-mono text-micro text-fg-tertiary tabular-nums">{{ step.duration }}</span>
                }
              </div>
              @if (step.detail) {
                <p class="m-0 ps-6 text-caption text-fg-secondary">{{ step.detail }}</p>
              }
            </li>
          }
        </ol>
      }
    </section>
  `,
})
export class FastTraceComponent {
  private readonly ids = inject(FastIdService);
  protected readonly cn = cn;
  protected readonly chevronDown = ChevronDown;
  protected readonly listId = this.ids.next("fast-trace");

  readonly title = input.required<string>();
  readonly steps = input<readonly TraceStep[]>([]);
  readonly expanded = model<boolean>(true);
  readonly className = input<string>("");

  protected iconFor(status: TraceStepStatus) {
    if (status === "success") return CircleCheck;
    if (status === "error") return CircleAlert;
    if (status === "running") return LoaderCircle;
    return Clock;
  }
}

export interface PromptInputLabels {
  inputLabel: string;
  send: string;
  stop: string;
}

export const ENGLISH_PROMPT_INPUT_LABELS: PromptInputLabels = {
  inputLabel: "Message prompt",
  send: "Send prompt",
  stop: "Stop generating",
};

/**
 * Composable AI prompt composer with auto-growing textarea, `Enter`-to-submit / `Shift+Enter` newline (IME-safe),
 * `streaming` Stop button state, and `slot="header"` / `slot="footer"` / `slot="actions"` projection slots
 * for attachment chips, model selectors, and tool toggles.
 */
@Component({
  selector: "fast-prompt-input",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      data-slot="root"
      [attr.data-disabled]="disabled() ? '' : null"
      [attr.data-streaming]="streaming() ? '' : null"
      [attr.class]="rootClass()"
    >
      <div
        data-slot="header"
        class="flex flex-wrap items-center gap-1.5 border-b border-line-subtle px-3 py-2 empty:hidden"
      >
        <ng-content select="[slot=header]" />
      </div>

      <textarea
        #textareaEl
        rows="1"
        data-slot="textarea"
        [attr.aria-label]="ariaLabel() ?? labels().inputLabel"
        [attr.placeholder]="placeholder()"
        [attr.maxlength]="maxLength() ?? null"
        [disabled]="disabled()"
        [readOnly]="readonly()"
        [value]="value()"
        (input)="onInput($event)"
        (keydown)="onKeydown($event)"
        [attr.class]="textareaClass()"
      ></textarea>

      <div data-slot="footer" [attr.class]="footerClass()">
        <div class="flex min-w-0 flex-wrap items-center gap-1.5">
          <ng-content select="[slot=footer]" />
        </div>

        <div class="ms-auto flex shrink-0 items-center gap-1.5">
          <ng-content select="[slot=actions]" />
          @if (streaming()) {
            <button
              type="button"
              data-slot="submit-button"
              [disabled]="disabled()"
              [attr.aria-label]="labels().stop"
              (click)="!disabled() && stopped.emit()"
              [attr.class]="submitClass()"
            >
              <fast-icon [icon]="stopIcon" className="size-3.5" />
            </button>
          } @else {
            <button
              type="button"
              data-slot="submit-button"
              [attr.aria-label]="labels().send"
              [disabled]="!canSubmit()"
              (click)="submit()"
              [attr.class]="submitClass()"
            >
              <fast-icon [icon]="sendIcon" className="size-4" />
            </button>
          }
        </div>
      </div>
    </div>
  `,
})
export class FastPromptInputComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly theme = inject(FastUiThemeService);
  protected readonly cn = cn;
  protected readonly sendIcon = ArrowUp;
  protected readonly stopIcon = Square;
  private readonly textareaEl = viewChild<ElementRef<HTMLTextAreaElement>>("textareaEl");

  /** Current prompt text (`[(value)]`). */
  readonly value = model<string>("");
  /** Placeholder text displayed when the prompt is empty. */
  readonly placeholder = input<string>("Ask anything...");
  /** Disables the textarea and submit button. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Makes the prompt input read-only. */
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Displays a Stop button that emits `(stopped)` instead of Send while an AI response streams. */
  readonly streaming = input(false, { transform: booleanAttribute });
  /** Submits when pressing `Enter` without `Shift` (guards IME composition). */
  readonly submitOnEnter = input(true, { transform: booleanAttribute });
  /** Automatically clears `value` after emitting `(submitted)`. */
  readonly autoClear = input(true, { transform: booleanAttribute });
  /** Maximum visible rows before the textarea scrolls vertically. */
  readonly maxRows = input<number>(6);
  /** Optional maximum character length. */
  readonly maxLength = input<number | undefined>(undefined);
  /** Accessible button and textarea labels. */
  readonly labels = input<PromptInputLabels>(ENGLISH_PROMPT_INPUT_LABELS);
  /** Accessible label overriding `labels().inputLabel`. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  /** Optional slot-level Tailwind class overrides (`root`, `textarea`, `footer`, `submitButton`). */
  readonly slotClasses = input<Partial<Record<"root" | "textarea" | "footer" | "submitButton", string>>>({});
  readonly className = input<string>("");

  /** Emits the trimmed non-empty prompt text when the user submits. */
  readonly submitted = output<string>();
  /** Emits when the user clicks Stop while `streaming` is active. */
  readonly stopped = output<void>();

  protected readonly canSubmit = computed(
    () => !this.disabled() && !this.readonly() && !this.streaming() && this.value().trim().length > 0,
  );

  protected readonly rootClass = computed(() =>
    cn(
      "flex w-full flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-card transition-[border-color,box-shadow] duration-150 focus-within:border-primary-active focus-within:ring-2 focus-within:ring-focus/20 data-disabled:bg-subtle data-disabled:opacity-75",
      this.theme.defaults().slotClasses?.promptInput?.root,
      this.slotClasses().root,
      this.className(),
    ),
  );

  protected readonly textareaClass = computed(() =>
    cn(
      "w-full resize-none border-0 bg-transparent px-3.5 pt-3 pb-2 text-body text-fg outline-none placeholder:text-fg-tertiary disabled:cursor-not-allowed disabled:text-fg-disabled",
      this.theme.defaults().slotClasses?.promptInput?.textarea,
      this.slotClasses().textarea,
    ),
  );

  protected readonly footerClass = computed(() =>
    cn(
      "flex items-center justify-between gap-2 px-2.5 pt-1 pb-2.5",
      this.theme.defaults().slotClasses?.promptInput?.footer,
      this.slotClasses().footer,
    ),
  );

  protected readonly submitClass = computed(() =>
    cn(
      "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-pill border-0 transition-colors focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-subtle disabled:text-fg-disabled",
      this.streaming()
        ? "bg-destructive text-on-destructive hover:bg-destructive-hover"
        : "bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-active",
      this.theme.defaults().slotClasses?.promptInput?.submitButton,
      this.slotClasses().submitButton,
    ),
  );

  constructor() {
    effect((onCleanup) => {
      // Re-run whenever value or maxRows changes to keep height synchronized.
      this.value();
      const maxPx = Math.max(1, this.maxRows()) * 24 + 20;
      if (!isPlatformBrowser(this.platformId)) return;
      const el = this.textareaEl()?.nativeElement;
      if (!el) return;
      const syncHeight = (): void => {
        el.style.height = "auto";
        if (el.scrollHeight > 0) {
          el.style.height = `${Math.min(el.scrollHeight, maxPx)}px`;
        } else {
          el.style.height = "";
        }
      };
      syncHeight();
      if (typeof ResizeObserver !== "undefined") {
        const ro = new ResizeObserver(() => syncHeight());
        ro.observe(el);
        onCleanup(() => ro.disconnect());
      }
    });
  }

  /** Programmatically focuses the prompt textarea. */
  focus(options?: FocusOptions): void {
    this.textareaEl()?.nativeElement.focus(options);
  }

  protected onInput(event: Event): void {
    this.value.set((event.target as HTMLTextAreaElement).value);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing && this.submitOnEnter()) {
      event.preventDefault();
      this.submit();
    }
  }

  protected submit(): void {
    if (!this.canSubmit()) return;
    const text = this.value().trim();
    if (!text) return;
    this.submitted.emit(text);
    if (this.autoClear()) this.value.set("");
  }
}

export interface PromptSuggestion {
  id: string;
  label: string;
  description?: string | undefined;
  /** Optional full prompt payload (falls back to `label` when omitted). */
  prompt?: string | undefined;
  icon?: FastIconNode | FastIconName | undefined;
  disabled?: boolean | undefined;
}

/**
 * Clickable starter prompt pills or cards for AI chat empty states and follow-up suggestions.
 */
@Component({
  selector: "fast-prompt-suggestions",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div role="list" data-slot="root" [attr.aria-label]="ariaLabel() ?? null" [attr.class]="rootClass()">
      @for (item of items(); track item.id) {
        <div role="listitem" [attr.class]="variant() === 'cards' ? 'block' : 'inline-flex'">
          <button
            type="button"
            data-slot="item"
            [disabled]="item.disabled ?? false"
            (click)="select(item)"
            [attr.class]="itemClass()"
          >
            <fast-icon
              [icon]="item.icon ?? sparkleIcon"
              [className]="cn('size-4 shrink-0 text-primary-text', variant() === 'cards' && 'mt-0.5')"
            />
            <span class="flex min-w-0 flex-col text-start">
              <span class="truncate text-caption font-medium text-fg">{{ item.label }}</span>
              @if (variant() === "cards" && item.description) {
                <span class="mt-0.5 text-micro text-fg-secondary">{{ item.description }}</span>
              }
            </span>
          </button>
        </div>
      }
    </div>
  `,
})
export class FastPromptSuggestionsComponent {
  protected readonly cn = cn;
  protected readonly sparkleIcon = Sparkles;

  /** Prompt suggestion items to render. */
  readonly items = input<readonly PromptSuggestion[]>([]);
  /** Layout variant: compact `"pills"` strip or two-column `"cards"` grid. */
  readonly variant = input<"pills" | "cards">("pills");
  /** Accessible label describing the suggestion list. */
  readonly ariaLabel = input<string | undefined>("Prompt suggestions", { alias: "aria-label" });
  /** Optional slot-level Tailwind class overrides (`root`, `item`). */
  readonly slotClasses = input<Partial<Record<"root" | "item", string>>>({});
  readonly className = input<string>("");

  /** Emits the chosen suggestion when clicked. */
  readonly selected = output<PromptSuggestion>();

  protected readonly rootClass = computed(() =>
    cn(
      this.variant() === "cards" ? "grid grid-cols-1 gap-2 sm:grid-cols-2" : "flex flex-wrap items-center gap-2",
      this.slotClasses().root,
      this.className(),
    ),
  );

  protected readonly itemClass = computed(() =>
    cn(
      "inline-flex cursor-pointer border border-line bg-surface text-fg transition-colors hover:border-primary hover:bg-primary-pale focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
      this.variant() === "cards"
        ? "w-full items-start gap-2.5 rounded-lg p-3 shadow-card"
        : "items-center gap-1.5 rounded-pill px-3 py-1.5",
      this.slotClasses().item,
    ),
  );

  protected select(item: PromptSuggestion): void {
    if (!item.disabled) this.selected.emit(item);
  }
}

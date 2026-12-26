import { ChangeDetectionStrategy, Component, input, linkedSignal, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";
import {
  FastFileUploadComponent,
  type FileUploadLabels,
  type FileUploadRejection,
  type FileUploadStatus,
} from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const NOTES = new File(["hello world"], "notes.txt", { type: "text/plain", lastModified: 1 });
const PHOTO = new File([new Uint8Array(2048)], "photo.png", { type: "image/png", lastModified: 2 });
const MORE_NOTES = new File(["more"], "notes2.txt", { type: "text/plain", lastModified: 5 });

const STATUSES: ReadonlyMap<File, FileUploadStatus> = new Map([
  [PHOTO, { progress: 40 }],
  [NOTES, { error: "Upload failed. Try again." }],
]);

const LABELS: FileUploadLabels = {
  dropzone: "Drag files here or",
  browse: "Browse files",
  remove: (name: string) => `Remove ${name}`,
};

/** Simulates selecting files through the hidden `<input type="file">`. */
const choose = async (canvasElement: HTMLElement, files: File[]): Promise<void> => {
  const inputEl = canvasElement.querySelector<HTMLInputElement>('input[type="file"]');
  if (!inputEl) throw new Error("No file input");
  await fireEvent.change(inputEl, { target: { files } });
};

/** Dispatches a real browser `DragEvent` with `DataTransfer` onto the dropzone. */
const drop = (area: HTMLElement, files: File[]): void => {
  const dataTransfer = new DataTransfer();
  for (const file of files) dataTransfer.items.add(file);
  area.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer }));
};

@Component({
  selector: "sb-file-upload-host",
  imports: [FastFileUploadComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-120 flex-col gap-3">
      <fast-file-upload
        [(files)]="files"
        [accept]="accept()"
        [multiple]="multiple()"
        [maxSizeBytes]="maxSizeBytes()"
        [maxFiles]="maxFiles()"
        [statuses]="statuses()"
        [description]="description()"
        [disabled]="disabled()"
        [invalid]="invalid()"
        [labels]="labels"
        locale="en"
        aria-label="Attachments"
        (rejected)="lastRejected.set($event)"
      />
      <code class="text-caption text-fg-secondary">value: {{ fileNamesJson() }}</code>
      @if (lastRejected().length > 0) {
        <code class="text-caption text-error-text">rejected: {{ rejectedSummary() }}</code>
      }
    </div>
  `,
})
class FileUploadStoryHostComponent {
  readonly initialFiles = input<File[]>([]);
  readonly accept = input<string | undefined>(undefined);
  readonly multiple = input<boolean>(false);
  readonly maxSizeBytes = input<number | undefined>(undefined);
  readonly maxFiles = input<number | undefined>(undefined);
  readonly statuses = input<ReadonlyMap<File, FileUploadStatus> | undefined>(undefined);
  readonly description = input<string | undefined>("Any file, up to 5 MB");
  readonly disabled = input<boolean>(false);
  readonly invalid = input<boolean>(false);

  protected readonly labels = LABELS;
  protected readonly files = linkedSignal<File[]>(() => [...this.initialFiles()]);
  protected readonly lastRejected = signal<FileUploadRejection[]>([]);

  protected fileNamesJson(): string {
    return JSON.stringify(this.files().map((f) => f.name));
  }

  protected rejectedSummary(): string {
    return this.lastRejected()
      .map((r) => `${r.file.name}:${r.reason}`)
      .join(",");
  }
}

const meta: Meta<FastFileUploadComponent> = {
  title: "Patterns/FileUpload",
  component: FastFileUploadComponent,
  decorators: [moduleMetadata({ imports: [FastFileUploadComponent, FileUploadStoryHostComponent] })],
  args: {
    files: [],
    multiple: false,
    accept: undefined,
    maxSizeBytes: undefined,
    maxFiles: undefined,
    description: "Any file, up to 5 MB",
    disabled: false,
    invalid: false,
  },
  argTypes: {
    statuses: { control: false },
    labels: { control: false },
  },
  render: (args) => ({
    props: args,
    template: `
      <sb-file-upload-host
        [initialFiles]="files"
        [accept]="accept"
        [multiple]="multiple"
        [maxSizeBytes]="maxSizeBytes"
        [maxFiles]="maxFiles"
        [statuses]="statuses"
        [description]="description"
        [disabled]="disabled"
        [invalid]="invalid"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastFileUploadComponent>;

/** Drag-and-drop and click-to-browse uploader with deduplication, validation limits, and accessible remove buttons. */
export const Playground: Story = {};

/** Lists attached files with formatted narrow file sizes and per-file remove buttons. */
export const WithFiles: Story = {
  args: { files: [NOTES, PHOTO], multiple: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("listitem")).toHaveLength(2);
    await expect(canvas.getByText("11B")).toBeVisible();
    await expect(canvas.getByText("2kB")).toBeVisible();
  },
};

/** Per-file `statuses` map renders progress bars (`role="progressbar"`) and error messages (`role="alert"`). */
export const WithStatuses: Story = {
  args: { files: [PHOTO, NOTES], multiple: true, statuses: STATUSES },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "40");
    await expect(canvas.getByRole("alert")).toHaveTextContent("Upload failed. Try again.");
  },
};

/** Marks the dropzone invalid with error border styling. */
export const Invalid: Story = {
  args: { invalid: true },
};

/** Disabled uploader blocks file browsing, dropping, and removing existing files. */
export const Disabled: Story = {
  args: { disabled: true, files: [NOTES] },
};

/** Tab focuses the Browse button; Enter or Space opens the native file chooser. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Choosing a file lists it immediately, and clicking its Remove button clears it back to empty. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await choose(canvasElement, [NOTES]);
    await expect(canvas.getByText("notes.txt")).toBeVisible();
    await expect(canvas.getByText('value: ["notes.txt"]')).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Remove notes.txt" }));
    await expect(canvas.getByText("value: []")).toBeVisible();
  },
};

/** Dropping multiple files onto the dropzone appends all accepted files when `multiple="true"`. */
export const DropInteractions: Story = {
  tags: ["!autodocs"],
  args: { multiple: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    drop(canvas.getByRole("group", { name: "Attachments" }), [NOTES, PHOTO]);
    await expect(await canvas.findByText('value: ["notes.txt","photo.png"]')).toBeVisible();
  },
};

/** When `multiple="false"`, dropping several files keeps only the first and rejects the rest with reason `"count"`. */
export const DropOneInteractions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    drop(canvas.getByRole("group", { name: "Attachments" }), [NOTES, PHOTO]);
    await expect(await canvas.findByText('value: ["notes.txt"]')).toBeVisible();
    await expect(canvas.getByText("rejected: photo.png:count")).toBeVisible();
  },
};

/** Removing a file restores focus to the next file's Remove button, then the previous, and finally Browse files. */
export const RemoveFocusInteractions: Story = {
  tags: ["!autodocs"],
  args: { files: [NOTES, PHOTO, MORE_NOTES], multiple: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Remove photo.png" }));
    await waitFor(() => expect(canvas.getByRole("button", { name: "Remove notes2.txt" })).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(canvas.getByRole("button", { name: "Remove notes.txt" })).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText("value: []")).toBeVisible();
    await waitFor(() => expect(canvas.getByRole("button", { name: "Browse files" })).toHaveFocus());
  },
};

/** With `multiple="false"`, choosing a new file replaces the previous selection cleanly. */
export const MultipleInteractions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await choose(canvasElement, [NOTES]);
    await choose(canvasElement, [PHOTO]);
    await expect(canvas.getByText('value: ["photo.png"]')).toBeVisible();
  },
};

/** With `multiple="true"`, successive selections append new files while deduplicating already-added files. */
export const AddingUpInteractions: Story = {
  tags: ["!autodocs"],
  args: { multiple: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await choose(canvasElement, [NOTES]);
    await choose(canvasElement, [PHOTO, NOTES]);
    await expect(canvas.getByText('value: ["notes.txt","photo.png"]')).toBeVisible();
  },
};

/** Files violating `accept`, `maxSizeBytes`, or `maxFiles` are excluded and emitted via `rejected` with their reason. */
export const RejectionInteractions: Story = {
  tags: ["!autodocs"],
  args: { accept: "image/*", maxSizeBytes: 1024, multiple: true, maxFiles: 1 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const tiny = new File(["x"], "dot.png", { type: "image/png", lastModified: 3 });
    const second = new File(["y"], "dash.png", { type: "image/png", lastModified: 4 });
    await choose(canvasElement, [NOTES, PHOTO, tiny, second]);
    await expect(canvas.getByText('value: ["dot.png"]')).toBeVisible();
    await expect(canvas.getByText("rejected: notes.txt:type,photo.png:size,dash.png:count")).toBeVisible();
  },
};

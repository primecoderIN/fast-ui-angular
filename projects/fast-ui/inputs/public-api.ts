// Plain signal-driven form inputs & enterprise auth/financial fields (`@primecoderin/fast-ui-angular/inputs`).
// Zero @angular/forms and zero date-fns dependencies.

export {
  DEFAULT_PASSWORD_RULES,
  ENGLISH_PASSWORD_LABELS,
  evaluatePasswordStrength,
  FastCurrencyFieldComponent,
  FastPasswordFieldComponent,
  type PasswordFieldLabels,
  type PasswordRule,
  type PasswordStrengthLevel,
  type PasswordStrengthResult,
} from "./enterprise-inputs.components";

export {
  FastEditableTextComponent,
  FastInputDirective,
  FastMaskedTextFieldComponent,
  FastSearchInputComponent,
  FastTextAreaFieldComponent,
  FastTextFieldComponent,
} from "./text-fields.components";

export {
  FastCardChoiceComponent,
  FastCheckboxFieldComponent,
  FastCheckboxGroupFieldComponent,
  FastPhoneFieldComponent,
  FastRadioGroupFieldComponent,
  FastSelectFieldComponent,
  FastSwitchFieldComponent,
  type CardChoiceOption,
  type CheckboxOption,
  type PhoneCountry,
  type PhoneFieldLabels,
  type RadioOption,
  type SelectOption,
} from "./choice-fields.components";

export {
  FastColorPickerComponent,
  FastNumberFieldComponent,
  FastOtpInputComponent,
  FastRatingComponent,
  FastSliderComponent,
  type ColorPickerLabels,
  type NumberFieldLabels,
} from "./numeric-special.components";

export {
  FastAutocompleteComponent,
  FastCascaderComponent,
  FastComboboxComponent,
  FastFileUploadComponent,
  FastMentionsInputComponent,
  FastMultiSelectComponent,
  FastTagsInputComponent,
  FastTreeSelectComponent,
  type CascaderLabels,
  type CascaderOption,
  type ComboboxOption,
  type FileUploadLabels,
  type FileUploadRejection,
  type FileUploadRejectionReason,
  type FileUploadStatus,
  type MentionSuggestion,
  type MultiSelectLabels,
  type TagsInputLabels,
  type TreeSelectOption,
} from "./advanced-inputs.components";

export { FastTransferListComponent, type TransferListItem, type TransferListLabels } from "./transfer-list.component";

export { hexToHsv, hsvToHex, parseHex, type Hsv } from "./helpers/color-value";
export {
  applyMask,
  maskPlaceholder,
  parseMask,
  type MaskedResult,
  type MaskSlotKind,
  type MaskToken,
} from "./helpers/mask-engine";
export { joinPhone, readInternationalPhone, splitPhone } from "./helpers/phone-value";
export { formatFileSize, matchesAccept } from "./helpers/file-size";

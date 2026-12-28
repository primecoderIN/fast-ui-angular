// Angular Reactive Forms & CVA entry (`@primecoderin/fast-ui-angular/forms`): 26 typed Form*Field components.
// Isolated from `/pickers`, `date-fns`, and `/data` — date/time picker forms live in `/pickers-forms`.
export { bindFormControl, buildDescribedBy, type BoundFormControl } from "./form-control-bridge";

export type { ChipGroupItem, FieldOrientation, FieldSize } from "@primecoderin/fast-ui-angular/core";
export type {
  CardChoiceOption,
  CascaderOption,
  CheckboxOption,
  ComboboxOption,
  MentionSuggestion,
  NumberFieldLabels,
  PasswordFieldLabels,
  PasswordRule,
  PhoneCountry,
  PhoneFieldLabels,
  RadioOption,
  SelectOption,
  TransferListItem,
  TransferListLabels,
  TreeSelectOption,
} from "@primecoderin/fast-ui-angular/inputs";

export {
  FastFormCardChoiceFieldComponent,
  FastFormCheckboxFieldComponent,
  FastFormCheckboxGroupFieldComponent,
  FastFormChipGroupFieldComponent,
  FastFormMaskedFieldComponent,
  FastFormNumberFieldComponent,
  FastFormPhoneFieldComponent,
  FastFormRadioGroupFieldComponent,
  FastFormRatingFieldComponent,
  FastFormSelectFieldComponent,
  FastFormSliderFieldComponent,
  FastFormSwitchFieldComponent,
  FastFormTextAreaFieldComponent,
  FastFormTextFieldComponent,
} from "./form-fields.components";

export { FastFormCurrencyFieldComponent, FastFormPasswordFieldComponent } from "./form-enterprise-fields.components";

export {
  FastFormAutocompleteFieldComponent,
  FastFormCascaderFieldComponent,
  FastFormColorFieldComponent,
  FastFormComboboxFieldComponent,
  FastFormFileUploadFieldComponent,
  FastFormMentionsFieldComponent,
  FastFormMultiSelectFieldComponent,
  FastFormTagsInputFieldComponent,
  FastFormTransferListFieldComponent,
  FastFormTreeSelectFieldComponent,
} from "./form-pickers-advanced.components";

// Focus-trapped dialogs, drawers, popovers, tooltips, menus, command palette, tours & overlay services
// (`@primecoderin/fast-ui-angular/overlays`).

export {
  FastCommandPaletteComponent,
  FastDialogComponent,
  FastDrawerComponent,
  FastTourComponent,
  type CommandGroup,
  type CommandItem,
  type CommandPaletteLabels,
  type DrawerPadding,
  type DrawerSide,
  type TourLabels,
  type TourStep,
} from "./modals.components";

export {
  FastHoverPopoverComponent,
  FastPopconfirmComponent,
  FastPopoverComponent,
  FastTooltipComponent,
  FastTooltipDirective,
  type PopconfirmTone,
  type PopoverPlacement,
} from "./popups.components";

export {
  FAST_MENU_CONTROLLER,
  FAST_MENU_RADIO_GROUP,
  FastContextMenuComponent,
  FastMenuCheckboxItemComponent,
  FastMenuComponent,
  FastMenuGroupComponent,
  FastMenuItemComponent,
  FastMenuLinkItemComponent,
  FastMenuRadioGroupComponent,
  FastMenuRadioItemComponent,
  FastMenuSeparatorComponent,
  FastMenuSubmenuComponent,
  type FastMenuController,
} from "./menus.components";

export { FastOverlayStackService } from "./overlay-stack.service";

export {
  FAST_DIALOG_DATA,
  FAST_DIALOG_REF,
  FastConfirmService,
  FastDialogRef,
  FastDialogService,
  FastDrawerService,
  type FastConfirmOptions,
  type FastDialogConfig,
  type FastDrawerConfig,
} from "./overlay-services";

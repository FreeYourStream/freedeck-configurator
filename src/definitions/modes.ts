export enum EAction {
  "hotkeys" = "hotkeys",
  "changePage" = "changePage",
  "noop" = "noop",
  "special_keys" = "special_keys",
  "text" = "text",
  "settings" = "settings",
}

export const ActionValue = {
  [EAction.hotkeys]: 0,
  [EAction.changePage]: 1,
  [EAction.noop]: 2,
  [EAction.special_keys]: 3,
  [EAction.settings]: 5,
  [EAction.text]: 6,
};

export enum FDSettings {
  // Persisted values predate the firmware command numbers.
  absolute_brightness = 0,
  decrease_brightness = 1,
  increase_brightness = 2,
}

export const FDSettingsLabels: Record<FDSettings, string> = {
  [FDSettings.absolute_brightness]: "Set Brightness",
  [FDSettings.decrease_brightness]: "Decrease Brightness",
  [FDSettings.increase_brightness]: "Increase Brightness",
};

export const FDSettingsCommands: Record<FDSettings, number> = {
  [FDSettings.absolute_brightness]: 3,
  [FDSettings.decrease_brightness]: 1,
  [FDSettings.increase_brightness]: 2,
};

export enum ETextPosition {
  right = "right",
  bottom = "bottom",
}
export enum EImageMode {
  normal = "normal",
  dither = "dither",
  hybrid = "hybrid", // a mix of edge detect and dither
}

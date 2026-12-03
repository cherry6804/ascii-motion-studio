import type {
  AppearanceSettings,
  EditorSettings,
  EffectId,
  MotionSettings,
} from "../types/settings";
import { DEFAULT_SETTINGS } from "../constants/animationDefaults";

export type SettingsAction =
  | { readonly type: "setEffect"; readonly effect: EffectId }
  | { readonly type: "updateAppearance"; readonly patch: Partial<AppearanceSettings> }
  | { readonly type: "updateMotion"; readonly patch: Partial<MotionSettings> }
  | { readonly type: "resetSettings" };

export function settingsReducer(state: EditorSettings, action: SettingsAction): EditorSettings {
  switch (action.type) {
    case "setEffect":
      return { ...state, effect: action.effect };
    case "updateAppearance":
      return { ...state, appearance: { ...state.appearance, ...action.patch } };
    case "updateMotion":
      return { ...state, motion: { ...state.motion, ...action.patch } };
    case "resetSettings":
      return DEFAULT_SETTINGS;
    default: {
      const unreachable: never = action;
      return unreachable;
    }
  }
}

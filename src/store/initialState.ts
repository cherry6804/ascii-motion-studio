import { DEFAULT_SETTINGS } from "../constants/animationDefaults";
import type { EditorSettings } from "../types/settings";

/** Fresh copy of the default settings, used as the reducer's initial state. */
export function createInitialSettings(): EditorSettings {
  return structuredClone(DEFAULT_SETTINGS);
}

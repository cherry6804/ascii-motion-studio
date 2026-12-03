import type {
  AppearanceSettings,
  EditorSettings,
  EffectId,
  MotionSettings,
} from "../../types/settings";
import { AppearanceControls } from "../controls/AppearanceControls";
import { EffectSelector } from "../controls/EffectSelector";
import { MotionControls } from "../controls/MotionControls";

interface RightSidebarProps {
  readonly settings: EditorSettings;
  readonly onEffectChange: (effect: EffectId) => void;
  readonly onAppearanceChange: (patch: Partial<AppearanceSettings>) => void;
  readonly onMotionChange: (patch: Partial<MotionSettings>) => void;
}

export function RightSidebar({
  settings,
  onEffectChange,
  onAppearanceChange,
  onMotionChange,
}: RightSidebarProps) {
  return (
    <div className="panel-stack">
      <details className="panel-section" open>
        <summary className="panel-section__summary">Effects</summary>
        <EffectSelector value={settings.effect} onChange={onEffectChange} />
      </details>
      <details className="panel-section" open>
        <summary className="panel-section__summary">Appearance</summary>
        <AppearanceControls appearance={settings.appearance} onChange={onAppearanceChange} />
      </details>
      <details className="panel-section" open>
        <summary className="panel-section__summary">Motion</summary>
        <MotionControls
          effect={settings.effect}
          motion={settings.motion}
          onChange={onMotionChange}
        />
      </details>
    </div>
  );
}

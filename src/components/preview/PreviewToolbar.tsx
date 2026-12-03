import { Maximize, Minimize } from "lucide-react";
import { useEffect, useState, type RefObject } from "react";

interface PreviewToolbarProps {
  readonly targetRef: RefObject<HTMLElement | null>;
}

export function PreviewToolbar({ targetRef }: PreviewToolbarProps) {
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement !== null);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  const toggle = async () => {
    const target = targetRef.current;
    if (!target) {
      return;
    }
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await target.requestFullscreen();
      }
    } catch {
      setFullscreen(document.fullscreenElement !== null);
    }
  };

  return (
    <div className="preview-toolbar">
      <button
        type="button"
        className="icon-button"
        onClick={() => void toggle()}
        aria-label={fullscreen ? "Exit full-screen preview" : "Enter full-screen preview"}
        title={fullscreen ? "Exit full screen" : "Full screen"}
      >
        {fullscreen ? (
          <Minimize aria-hidden="true" size={18} />
        ) : (
          <Maximize aria-hidden="true" size={18} />
        )}
      </button>
    </div>
  );
}

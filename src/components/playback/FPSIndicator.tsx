interface FPSIndicatorProps {
  readonly fps: number;
}

export function FPSIndicator({ fps }: FPSIndicatorProps) {
  return (
    <output className="fps-indicator" aria-label={`${Math.round(fps)} frames per second`}>
      {fps > 0 ? `${Math.round(fps)} FPS` : "— FPS"}
    </output>
  );
}

interface ExportProgressProps {
  readonly progress: number;
  readonly label: string;
}

export function ExportProgress({ progress, label }: ExportProgressProps) {
  const percent = Math.round(Math.min(1, Math.max(0, progress)) * 100);
  return (
    <div className="export-progress">
      <div className="export-progress__label">
        <span>{label}</span>
        <span>{percent}%</span>
      </div>
      <progress className="export-progress__bar" max={100} value={percent} aria-label={label} />
    </div>
  );
}

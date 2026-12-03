import { Download, FilePlus2 } from "lucide-react";

interface AppHeaderProps {
  readonly status: string;
  readonly exportDisabled: boolean;
  readonly onNewProject: () => void;
  readonly onExport: () => void;
}

export function AppHeader({ status, exportDisabled, onNewProject, onExport }: AppHeaderProps) {
  return (
    <div className="app-header">
      <div className="app-header__brand">
        <span className="app-header__logo" aria-hidden="true">
          @#*
        </span>
        <h1 className="app-header__title">ASCII Motion Studio</h1>
      </div>
      <p className="app-header__status" role="status">
        {status}
      </p>
      <div className="button-row">
        <button type="button" className="btn btn--ghost" onClick={onNewProject}>
          <FilePlus2 aria-hidden="true" size={16} />
          New project
        </button>
        <button
          type="button"
          className="btn btn--primary"
          onClick={onExport}
          disabled={exportDisabled}
        >
          <Download aria-hidden="true" size={16} />
          Export
        </button>
      </div>
    </div>
  );
}

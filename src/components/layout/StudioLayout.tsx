import type { ReactNode } from "react";

interface StudioLayoutProps {
  readonly header: ReactNode;
  readonly left: ReactNode;
  readonly center: ReactNode;
  readonly right: ReactNode;
  readonly bottom: ReactNode;
}

/** Three-column studio shell: source on the left, preview in the centre, controls on the right. */
export function StudioLayout({ header, left, center, right, bottom }: StudioLayoutProps) {
  return (
    <div className="studio">
      <header className="studio__header">{header}</header>
      <div className="studio__body">
        <aside className="studio__left" aria-label="Source">
          {left}
        </aside>
        <main className="studio__center">{center}</main>
        <aside className="studio__right" aria-label="Controls">
          {right}
        </aside>
      </div>
      <footer className="studio__bottom">{bottom}</footer>
    </div>
  );
}

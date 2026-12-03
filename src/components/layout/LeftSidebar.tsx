import type { ImageLoadErrorCode } from "../../engine/image/imageLoader";
import type { LoadedImage } from "../../types/image";
import { ImageUploader } from "../upload/ImageUploader";

interface LeftSidebarProps {
  readonly image: LoadedImage | null;
  readonly loading: boolean;
  readonly error: ImageLoadErrorCode | null;
  readonly onFile: (file: File) => void;
  readonly onRemove: () => void;
}

export function LeftSidebar(props: LeftSidebarProps) {
  return (
    <section className="panel">
      <h2 className="panel__title">Source</h2>
      <ImageUploader {...props} />
    </section>
  );
}

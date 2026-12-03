import { Upload } from "lucide-react";

interface UploadPlaceholderProps {
  readonly loading: boolean;
}

export function UploadPlaceholder({ loading }: UploadPlaceholderProps) {
  return (
    <div className="upload-placeholder">
      <Upload aria-hidden="true" size={28} />
      <p className="upload-placeholder__title">
        {loading ? "Reading photograph…" : "Drop a photograph here"}
      </p>
      <p className="upload-placeholder__hint">
        JPG, PNG or WebP · up to 15 MB · stays on this device
      </p>
    </div>
  );
}

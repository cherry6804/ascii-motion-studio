import { useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { ACCEPTED_IMAGE_EXTENSIONS } from "../../constants/appConstants";
import type { ImageLoadErrorCode } from "../../engine/image/imageLoader";
import type { LoadedImage } from "../../types/image";
import { ImagePreview } from "./ImagePreview";
import { UploadPlaceholder } from "./UploadPlaceholder";

interface ImageUploaderProps {
  readonly image: LoadedImage | null;
  readonly loading: boolean;
  readonly error: ImageLoadErrorCode | null;
  readonly onFile: (file: File) => void;
  readonly onRemove: () => void;
}

const ERROR_MESSAGES: Readonly<Record<ImageLoadErrorCode, string>> = {
  unsupportedType: "Unsupported format. Use JPG, PNG or WebP.",
  tooLarge: "That file is larger than 15 MB. Choose a smaller photo.",
  decodeFailed: "The image could not be read. Try a different file.",
};

export function ImageUploader({ image, loading, error, onFile, onRemove }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const openPicker = () => inputRef.current?.click();

  const handleFile = (file: File | undefined) => {
    if (file) {
      onFile(file);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openPicker();
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    handleFile(event.dataTransfer.files[0]);
  };

  return (
    <div className="uploader">
      {image ? (
        <ImagePreview image={image} onReplace={openPicker} onRemove={onRemove} />
      ) : (
        <div
          role="button"
          tabIndex={0}
          aria-label="Upload a photograph. Drop a file here or press Enter to browse."
          aria-busy={loading}
          className={`dropzone${dragging ? " dropzone--active" : ""}`}
          onClick={openPicker}
          onKeyDown={handleKeyDown}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <UploadPlaceholder loading={loading} />
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_IMAGE_EXTENSIONS}
        hidden
        onChange={(event) => {
          handleFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />

      {error && (
        <p role="alert" className="field-error">
          {ERROR_MESSAGES[error]}
        </p>
      )}
    </div>
  );
}

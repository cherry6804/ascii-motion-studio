import type { LoadedImage } from "../../types/image";

interface ImagePreviewProps {
  readonly image: LoadedImage;
  readonly onReplace: () => void;
  readonly onRemove: () => void;
}

export function ImagePreview({ image, onReplace, onRemove }: ImagePreviewProps) {
  return (
    <div className="image-preview">
      <img className="image-preview__thumb" src={image.url} alt={`Source photo: ${image.name}`} />
      <dl className="image-preview__meta">
        <dt>File</dt>
        <dd title={image.name}>{image.name}</dd>
        <dt>Dimensions</dt>
        <dd>
          {image.width} × {image.height} px
        </dd>
      </dl>
      <div className="button-row">
        <button type="button" className="btn btn--secondary" onClick={onReplace}>
          Replace image
        </button>
        <button type="button" className="btn btn--ghost" onClick={onRemove}>
          Remove image
        </button>
      </div>
    </div>
  );
}

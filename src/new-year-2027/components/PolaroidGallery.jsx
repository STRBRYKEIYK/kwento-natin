export function PolaroidGallery({ photos = [] }) {
  return (
    <div className={`ny27-polaroid-grid ny27-polaroid-grid--count-${Math.min(photos.length, 4)}`}>
      {photos.map(photo => (
        <figure key={photo.src} className="ny27-polaroid">
          <div className="ny27-polaroid__frame" style={{ aspectRatio: photo.aspect || '4 / 3' }}>
            <img
              src={photo.src}
              alt={photo.alt}
              loading="lazy"
              decoding="async"
            />
          </div>
          {photo.tag ? <figcaption>{photo.tag}</figcaption> : null}
        </figure>
      ))}
    </div>
  );
}

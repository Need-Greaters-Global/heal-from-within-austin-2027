import './ImageBreak.css'

export default function ImageBreak({ src, alt }) {
  return (
    <div className="image-break">
      <img src={src} alt={alt} className="image-break__img" loading="lazy" />
    </div>
  )
}

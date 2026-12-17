import { useState } from 'react'
import './NewsImage.css'

interface NewsImageProps {
  src: string
  isPriority: boolean
}

// NewsImage: la foto della notizia; se la testata non la serve più resta il riquadro. alt vuoto perché l'API non la descrive e il titolo è accanto
export default function NewsImage({ src, isPriority }: NewsImageProps) {
  const [hasError, setHasError] = useState(false)

  return (
    <div className="news-image">
      {src && !hasError && (
        <img
          src={src}
          alt=""
          width={1280}
          height={720}
          loading={isPriority ? 'eager' : 'lazy'}
          fetchPriority={isPriority ? 'high' : 'auto'}
          onError={() => setHasError(true)}
        />
      )}
    </div>
  )
}

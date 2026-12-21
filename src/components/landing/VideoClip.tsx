import { useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';

/** Videoclip Sami + Xio³ completo en 9:16 sin recorte. Vive en la
 * sección Cómo funciona; la portada es la diagonal antes/después. */
export default function VideoClip() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);

  function playFromStart() {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    void video.play();
  }

  return (
    <figure className="mx-auto mt-14 w-full max-w-[360px]">
      <div className="relative overflow-hidden rounded-card bg-cream shadow-premium">
        <video
          ref={videoRef}
          className="aspect-[9/16] w-full bg-cream object-contain"
          src="/media/ahi-intro.mp4"
          poster="/media/ahi-intro-poster.jpg"
          muted
          loop
          controls
          playsInline
          preload="metadata"
          aria-label="Videoclip mudo de 5 segundos: Sami no sabe qué regalarle a Xio, ella se decepciona con un regalo que no era de su agrado, Sami descubre su lista de deseos en ahí.com y ambos terminan felices con el regalo perfecto."
          onPlay={() => { setPlaying(true); setEnded(false); }}
          onPause={() => setPlaying(false)}
          onEnded={() => { setPlaying(false); setEnded(true); }}
        />
        {!playing && (
          <button
            type="button"
            onClick={playFromStart}
            className="absolute inset-x-0 top-0 flex aspect-[9/16] flex-col items-center justify-center gap-3 bg-navy/25 text-white transition-colors hover:bg-navy/35"
            aria-label={ended ? 'Ver de nuevo el videoclip de ahí.com' : 'Reproducir el videoclip de ahí.com'}
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-lavender text-white shadow-premium">
              {ended ? (
                <RotateCcw className="h-7 w-7" aria-hidden="true" />
              ) : (
                <Play className="ml-1 h-7 w-7" aria-hidden="true" />
              )}
            </span>
            <span className="text-sm font-extrabold">
              {ended ? 'Ver de nuevo' : 'Ver el videoclip'}
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-3 text-center text-xs font-semibold text-plum/60">
        Sami y Xio³: de la frustración de adivinar, a acertar con ahí.com.
      </figcaption>
    </figure>
  );
}

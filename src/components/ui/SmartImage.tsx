import { useEffect, useRef, useState } from 'react';

interface SmartImageProps {
  readonly src: string;
  readonly alt: string;
  readonly className?: string;
  readonly priority?: boolean;
  readonly objectPosition?: string;
}

/**
 * Zero-Delay, Zero-CLS Image component:
 * - Checks imgRef.current.complete on mount/src-change so preloaded & cached WebPs render instantaneously
 * - Priority images stay visible immediately (no opacity-0 trap on preloaded LCP frames)
 * - Graceful Swiss-clinical gradient fallback only if decoding genuinely errors
 */
/** "/images/x.webp" works at the root of a domain and under a folder such as /demo/aurelia/ */
const withBase = (path: string) =>
  path.startsWith('/') ? `${import.meta.env.BASE_URL}${path.slice(1)}` : path;

export function SmartImage({
  src: path,
  alt,
  className = '',
  priority = false,
  objectPosition = 'center center',
}: SmartImageProps) {
  const src = withBase(path);
  const imgRef = useRef<HTMLImageElement>(null);
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>(
    priority ? 'loaded' : 'loading',
  );

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setStatus('loaded');
    } else if (!priority) {
      setStatus('loading');
    } else {
      setStatus('loaded');
    }
  }, [src, priority]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#EDE8E0]">
      {status === 'loading' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#EFEAE2] via-[#F7F4EE] to-[#E6DFD4]"
        />
      )}

      {status === 'error' ? (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F4EFE7] via-[#ECE5D9] to-[#E1D8CA] p-6 text-center">
          <span className="font-mono-tabular text-[11px] uppercase tracking-[0.16em] text-[#6C706D]">
            Aurelia
          </span>
          <p className="mt-2 max-w-[24ch] font-editorial text-lg text-[#141514]">{alt}</p>
        </div>
      ) : (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          draggable={false}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : 'auto'}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          style={{ objectPosition }}
          className={`h-full w-full object-cover transition-opacity duration-200 ${
            status === 'loaded' ? 'opacity-100' : 'opacity-0'
          } ${className}`}
        />
      )}
    </div>
  );
}

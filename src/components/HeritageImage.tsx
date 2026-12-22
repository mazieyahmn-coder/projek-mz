import React, { useEffect, useState } from 'react';
import { RoyalOrnament } from './RoyalOrnament';

interface HeritageImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  caption?: string;
  fallbackTitle?: string;
  children?: React.ReactNode;
}

/**
 * Resilient heritage photography container with fallback ornament state
 * and optional overlay slot.
 */
export const HeritageImage: React.FC<HeritageImageProps> = ({
  src,
  alt,
  className = '',
  imgClassName = 'object-cover object-center',
  caption,
  fallbackTitle = 'Warisan Bahasa Diraja',
  children,
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  return (
    <figure className={`relative overflow-hidden bg-[#2B1D1A] ${className}`}>
      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className={`w-full h-full transition-transform duration-700 ease-out ${imgClassName}`}
        />
      ) : (
        <div
          className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center"
          style={{
            background:
              'radial-gradient(circle at 30% 30%, rgba(168, 123, 34, 0.25), transparent 60%), linear-gradient(135deg, #3A161D 0%, #1E1916 100%)',
          }}
        >
          <RoyalOrnament size={64} strokeColor="#C99C42" />
          <span className="font-display text-xl text-[#F5EFE2]">{fallbackTitle}</span>
        </div>
      )}

      {children}

      {caption && (
        <figcaption className="absolute bottom-3 left-4 right-4 text-[11px] sm:text-xs text-white/90 drop-shadow-sm pointer-events-none">
          {caption}
        </figcaption>
      )}
    </figure>
  );
};

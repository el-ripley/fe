"use client";

import Image from "next/image";
import { useState, memo } from "react";

interface MediaImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  fill?: boolean;
}

function MediaImageComponent({ src, alt, width, height, className, fill }: MediaImageProps) {
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div className={`bg-slate-700 flex items-center justify-center ${className}`} style={{ width: width || '100%', height: height || 150 }}>
        <div className="text-center p-4">
          <svg className="w-12 h-12 mx-auto text-slate-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p className="text-xs text-slate-400">Image unavailable</p>
        </div>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      fill={fill}
      className={className}
      unoptimized
      onError={() => setError(true)}
    />
  );
}

// Memoize MediaImage to prevent unnecessary re-renders
export const MediaImage = memo(MediaImageComponent, (prevProps, nextProps) => {
  return (
    prevProps.src === nextProps.src &&
    prevProps.alt === nextProps.alt &&
    prevProps.className === nextProps.className &&
    prevProps.width === nextProps.width &&
    prevProps.height === nextProps.height &&
    prevProps.fill === nextProps.fill
  );
});

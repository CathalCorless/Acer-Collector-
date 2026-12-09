"use client";

import { useEffect, useRef } from "react";

/** Renders an image Blob stored in IndexedDB. */
export function PhotoImg({ blob, alt, className = "" }: { blob?: Blob; alt: string; className?: string }) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (!blob || !ref.current) return;
    const url = URL.createObjectURL(blob);
    ref.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [blob]);

  if (!blob) {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br from-maple/15 to-moss/15 text-3xl ${className}`}>
        🍁
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} alt={alt} className={`bg-line object-cover ${className}`} />;
}

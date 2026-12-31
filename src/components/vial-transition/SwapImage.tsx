"use client";

import Image from "next/image";
import { useState } from "react";

/**
 * A picture that changes without a blank: the next one loads behind the one
 * on show, and takes its place once it can be drawn.
 */
export function SwapImage({
  src,
  alt,
  sizes,
  className,
  priority = false,
}: {
  src: string;
  alt: string;
  sizes: string;
  className: string;
  priority?: boolean;
}) {
  const [shown, setShown] = useState(src);
  return (
    <>
      <Image
        key={shown}
        src={shown}
        alt={alt}
        fill
        sizes={sizes}
        className={className}
        priority={priority}
      />
      {shown !== src ? (
        <Image
          key={src}
          src={src}
          alt=""
          fill
          sizes={sizes}
          className={className}
          style={{ opacity: 0 }}
          loading="eager"
          onLoad={() => setShown(src)}
        />
      ) : null}
    </>
  );
}

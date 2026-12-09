"use client";

import Image from "next/image";
import { useState } from "react";

export function AquanimityHeroPhoto({ photo, fallback, alt }: { photo?: string; fallback: string; alt: string }) {
  const [failedPhoto, setFailedPhoto] = useState<string>();
  const cyaPhoto = photo && photo !== failedPhoto ? photo : undefined;

  return (
    <Image
      src={cyaPhoto ?? fallback}
      alt={alt}
      fill
      priority
      sizes="100vw"
      unoptimized={Boolean(cyaPhoto)}
      onError={cyaPhoto ? () => setFailedPhoto(cyaPhoto) : undefined}
      className="-z-10 object-cover object-center"
    />
  );
}

"use client";

import { useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { charterAttribution } from "@/lib/charter-attribution";

export function CharterAttribution() {
  const pathname = usePathname();

  useEffect(() => {
    charterAttribution();
  }, [pathname]);

  return null;
}

export function CatalogueYachtAttribution({ id, name }: { id: string; name: string }) {
  useLayoutEffect(() => {
    charterAttribution({ id, name });
  }, [id, name]);

  return null;
}

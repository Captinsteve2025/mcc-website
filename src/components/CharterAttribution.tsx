"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { charterAttribution } from "@/lib/charter-attribution";

export function CharterAttribution() {
  const pathname = usePathname();

  useEffect(() => {
    charterAttribution();
  }, [pathname]);

  return null;
}

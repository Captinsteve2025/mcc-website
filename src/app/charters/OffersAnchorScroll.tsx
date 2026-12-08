"use client";

import { useEffect } from "react";

// Featured yacht cards above the offers can stream in after the browser
// first positions the fragment. Recheck once the document has finished loading.
export function OffersAnchorScroll({ headingId }: { headingId: string }) {
  useEffect(() => {
    if (window.location.hash !== `#${headingId}`) return;

    let frame = 0;
    const checkPosition = () => {
      frame = window.requestAnimationFrame(() => {
        if (window.location.hash !== `#${headingId}`) return;
        const heading = document.getElementById(headingId);
        const bounds = heading?.getBoundingClientRect();
        if (bounds && (bounds.top < 96 || bounds.bottom > window.innerHeight)) {
          heading?.scrollIntoView({ block: "start", behavior: "instant" });
        }
      });
    };

    if (document.readyState === "complete") checkPosition();
    else window.addEventListener("load", checkPosition, { once: true });

    return () => {
      window.removeEventListener("load", checkPosition);
      window.cancelAnimationFrame(frame);
    };
  }, [headingId]);

  return null;
}

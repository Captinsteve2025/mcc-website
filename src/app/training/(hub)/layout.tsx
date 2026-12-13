import { canonicalUrl } from "@/lib/seo";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  alternates: { canonical: canonicalUrl("/training") },
};

export default function TrainingHubLayout({ children }: { children: ReactNode }) {
  return children;
}

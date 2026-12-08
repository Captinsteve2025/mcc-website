import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  alternates: { canonical: "https://www.mycaribbeancharters.com/training" },
};

export default function TrainingHubLayout({ children }: { children: ReactNode }) {
  return children;
}

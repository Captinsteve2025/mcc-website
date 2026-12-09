"use client";

import { useParams } from "next/navigation";
import { ManagedYachtPreview } from "@/components/yacht/ManagedYachtPreview";

export default function LoadingYacht() {
  const { id } = useParams<{ id: string }>();
  return <ManagedYachtPreview id={id} pending />;
}

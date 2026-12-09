import { Suspense } from "react";
import { getYachtDetail } from "@/lib/cya";
import { collectGallery, str } from "@/lib/yacht-detail";
import { FleetCards, managedFleet, type FleetYacht } from "./FleetCards";

async function loadManagedYacht(entry: FleetYacht, deadline: Promise<null>): Promise<FleetYacht | null> {
  const detail = await Promise.race([getYachtDetail(entry.cyaId).catch(() => null), deadline]);
  if (!detail) return entry;

  const builder = str(detail.builder_name ?? detail.builder);
  if ((detail._id ?? detail.id) !== entry.cyaId || detail.viewyacht_show === false
    || str(detail.yachtName)?.toUpperCase() !== entry.name
    || builder?.toLowerCase() !== entry.builder.toLowerCase()) {
    return null;
  }

  return {
    ...entry,
    image: collectGallery(detail).find(({ src }) => src.startsWith("https://"))?.src ?? entry.image,
  };
}

async function LiveFleetCards() {
  // Keep navigation available when the provider is slow or its request queue is backed up.
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), 3_000);
  });

  try {
    const results = await Promise.all(managedFleet.map(entry => loadManagedYacht(entry, deadline)));
    return <FleetCards yachts={results.filter(yacht => yacht !== null)} />;
  } finally {
    clearTimeout(timer);
  }
}

export default function ManagedYachtsPage() {
  return (
    <Suspense fallback={<FleetCards yachts={managedFleet} />}>
      <LiveFleetCards />
    </Suspense>
  );
}

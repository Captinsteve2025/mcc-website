import { Suspense, type ReactElement } from "react";
import { getYachtDetail } from "@/lib/cya";
import { collectGallery, type GalleryImage } from "@/lib/yacht-detail";

export async function loadManagedYachtPhotos(yachtId: string | undefined, published: GalleryImage[]) {
  if (!yachtId) return published;
  const detail = await getYachtDetail(yachtId, AbortSignal.timeout(3_000)).catch(() => null);
  const live = detail ? collectGallery(detail).filter(({ src }) => src.startsWith("https://")) : [];
  return live.length ? live : published;
}

type PhotoContentProps = {
  photos: Promise<GalleryImage[]>;
  children: (photos: GalleryImage[]) => ReactElement | null;
};

async function LivePhotos({ photos, children }: PhotoContentProps) {
  return children(await photos);
}

export function ManagedYachtPhotoContent({ photos, published, children }: PhotoContentProps & { published: GalleryImage[] }) {
  return (
    <Suspense fallback={children(published)}>
      <LivePhotos photos={photos}>{children}</LivePhotos>
    </Suspense>
  );
}

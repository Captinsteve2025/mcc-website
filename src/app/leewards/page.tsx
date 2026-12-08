import { RegionalGuide, regionalGuides, regionalMetadata } from "../destinations/regional-guides";

const region = regionalGuides.leewards;
export const metadata = regionalMetadata(region);

export default function RegionPage() {
  return <RegionalGuide region={region} />;
}

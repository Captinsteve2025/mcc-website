import { FleetCards, managedFleet } from "./FleetCards";

export default function LoadingManagedYachts() {
  return <FleetCards yachts={managedFleet} />;
}

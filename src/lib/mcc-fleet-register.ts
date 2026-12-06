// Commercial classifications are maintained by MCC. CYA verifies the yacht
// identity and catalogue data independently. See docs/migration/mcc-managed-fleet.md.
type Management = "full-management" | "management-lite" | "clearing-house-only" | "pending-review";

type FleetEntry = {
  cyaId: string;
  name: string;
  builder: string;
} & (
  | { management: "full-management" | "management-lite"; homepage: boolean }
  | { management: Exclude<Management, "full-management" | "management-lite">; homepage: false }
);

export const mccFleetRegister: readonly FleetEntry[] = [
  { cyaId: "6a02975bce6b8709506dffee", name: "AQUANIMITY", builder: "Dufour", management: "full-management", homepage: true },
  { cyaId: "6ad1205f98bf0985e90c6763", name: "ATLAS", builder: "Aquila", management: "full-management", homepage: true },
  { cyaId: "6a873c1014a03f6e63589afd", name: "ATHENA", builder: "Lagoon", management: "full-management", homepage: true },
  { cyaId: "6af35196bf0715879cfe009e", name: "ESCAPADE", builder: "Lagoon", management: "full-management", homepage: true },
  { cyaId: "6a082e23ce6b8709506e0234", name: "AD ASTRA", builder: "Bali Catamarans", management: "full-management", homepage: false },
  { cyaId: "69f83c328ae166becdd09e57", name: "AQUATIC ODYSSEY", builder: "Bali Catamarans", management: "full-management", homepage: false },
  { cyaId: "6a885b2c7c04d5d8b0e5fe8c", name: "SAINT SOPHIE", builder: "Fountaine Pajot", management: "pending-review", homepage: false },
  { cyaId: "6a947ca05e5fe48061ee4ea5", name: "SEA MONKEYS", builder: "Fountaine Pajot", management: "full-management", homepage: false },
  { cyaId: "6adbaed870f70e55ebea68cc", name: "LYRA", builder: "Bali Catamarans", management: "full-management", homepage: false },
  { cyaId: "6adbb8a5d6082c218ce06a71", name: "MAIA", builder: "Bali Catamarans", management: "full-management", homepage: false },
  { cyaId: "6adbba11d6082c218ce06a77", name: "CYRUS", builder: "Bali Catamarans", management: "full-management", homepage: false },
  { cyaId: "6adbb8d57ba3c3e2b41959c5", name: "BIA", builder: "Bali Catamarans", management: "full-management", homepage: false },
  { cyaId: "6afc825285fdcc1d477acaa9", name: "FOXY LADY", builder: "Lagoon", management: "full-management", homepage: false },
  { cyaId: "6ab6870ed2f6223ab118f2ff", name: "SONGBIRD", builder: "Royal Cape", management: "clearing-house-only", homepage: false },
];

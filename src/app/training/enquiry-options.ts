export const trainingProgrammes = {
  general: { kind: "general-training", label: "Help choosing a programme", path: "/training" },
  "day-skipper": { kind: "practical-training", label: "Bareboat Charter Master (BVI)", path: "/training/day-skipper" },
  "day-skipper-st-martin": { kind: "practical-training", label: "Charter Master (St. Martin)", path: "/training/day-skipper-st-martin" },
  "offshore-passages": { kind: "offshore-training", label: "Offshore Passages", path: "/training/offshore-passages" },
  "owner-program": { kind: "owner-training", label: "Owner Transition Programme", path: "/training/owner-program" },
  "bareboat-charter-master": { kind: "nauticed", label: "NauticEd Bareboat Charter Master", path: "/training/nauticed/bareboat-charter-master" },
  "captain-rank": { kind: "nauticed", label: "NauticEd Captain Rank", path: "/training/nauticed/captain-rank" },
  "catamaran-sailing-confidence": { kind: "nauticed", label: "Catamaran Sailing Confidence", path: "/training/nauticed/catamaran-sailing-confidence" },
  "skipper-large-powerboat": { kind: "nauticed", label: "Skipper Large Powerboat", path: "/training/nauticed/skipper-large-powerboat" },
  "slc-license": { kind: "nauticed", label: "NauticEd SLC License", path: "/training/nauticed/slc-license" },
} as const;

export type TrainingProgramme = keyof typeof trainingProgrammes;

export type TrainingSelection = {
  passage?: string;
  date?: string;
  pkg?: "standard" | "vip" | "";
};

export const trainingDetails = {
  phone: "Phone",
  experience: "Experience",
  qualifications: "Qualifications",
  loggedMiles: "Logged miles",
  interest: "Course interest",
  boatSize: "Preferred boat size",
  charterArea: "Intended charter area",
  preferredDates: "Preferred training dates",
  passage: "Selected programme or passage",
  date: "Selected dates",
  pkg: "Selected package",
  message: "Message",
} as const;

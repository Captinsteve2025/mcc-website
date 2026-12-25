// Each local Next process has its own simulated CYA request window. Keep
// wide crawls, yacht details and catalogue clicks from timing one another out.
// All servers use the same production code, limits and fixture data.
export const browserOrigins = {
  default: "http://127.0.0.1:3170",
  crawl: "http://127.0.0.1:3177",
  fleet: "http://127.0.0.1:3178",
  guides: "http://127.0.0.1:3180",
  navigation: "http://127.0.0.1:3179",
} as const;

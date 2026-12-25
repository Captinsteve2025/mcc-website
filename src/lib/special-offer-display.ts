import { cleanText } from "@/lib/yacht-detail";

// Some CYA descriptions start with a paragraph marker missing its opening angle bracket.
export function specialOfferTerms(value: string) {
  return cleanText(value?.replace(/^p>(?=\s*<)/i, ""));
}

const dateLabel = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC", day: "numeric", month: "short", year: "numeric",
});

export function formatSpecialOfferDate(date: string) {
  return dateLabel.format(new Date(`${date}T00:00:00Z`));
}

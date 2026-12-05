import { campaignAttribution, enquiryPage, isCruisingArea } from "./charter-enquiry-fields";

let entry: { page: string; utm: ReturnType<typeof campaignAttribution>; area?: string } | undefined;

export function charterAttribution() {
  const page = enquiryPage(window.location.pathname) ?? "/";
  const params = new URLSearchParams(window.location.search);
  const current = campaignAttribution(params);
  const destination = params.get("destination");
  const pageArea = page.split("/")[1] === "destinations" ? page.split("/")[2] : null;
  const area = isCruisingArea(destination) ? destination : isCruisingArea(pageArea) ? pageArea : undefined;
  let referrerPage;
  if (!entry && document.referrer) {
    const referrer = new URL(document.referrer);
    if (referrer.origin === window.location.origin) referrerPage = enquiryPage(referrer.pathname);
  }
  const origin = enquiryPage(params.get("origin"));
  if (!entry || Object.keys(current).length) {
    entry = { page: origin ?? (Object.keys(current).length ? page : referrerPage ?? page), utm: current, area: area ?? entry?.area };
  } else if (area) {
    entry.area = area;
  }
  return {
    originating_page: entry.page,
    submission_page: page,
    utm_params: entry.utm,
    cruising_area: entry.area,
  };
}

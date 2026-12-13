import { campaignAttribution, cruisingAreaForDestinationPath, enquiryPage, isCruisingArea, proposalPath, type CruisingArea } from "./charter-enquiry-fields";

const sessionKey = "mcc-charter-context";
const lifetime = 30 * 60 * 1000;

type Journey = {
  page: string;
  utm: ReturnType<typeof campaignAttribution>;
  destination?: CruisingArea;
  yacht?: { id: string; name: string };
  startedAt: number;
};
let journey: Journey | undefined;

function restoreJourney(): Journey | undefined {
  try {
    const raw = window.sessionStorage.getItem(sessionKey);
    if (!raw) return;
    const record = JSON.parse(raw) as Journey;
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const referred = document.referrer && new URL(document.referrer).origin === window.location.origin;
    if (!referred && navigation?.type !== "back_forward" && navigation?.type !== "reload") return;
    const savedPage = enquiryPage(record.page);
    if (!savedPage || !Number.isFinite(record.startedAt) || Date.now() - record.startedAt >= lifetime) return;
    const yacht = record.yacht;
    return {
      page: savedPage, startedAt: record.startedAt, utm: campaignAttribution(record.utm),
      destination: isCruisingArea(record.destination) ? record.destination : undefined,
      yacht: validYachtId(yacht?.id) && typeof yacht?.name === "string" ? { id: yacht.id, name: yacht.name.slice(0, 100) } : undefined,
    };
  } catch {
    // The link and current document can still carry context when storage is blocked.
  }
}

function validYachtId(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 64;
}

export function charterAttribution(viewedYacht?: NonNullable<Journey["yacht"]>) {
  const page = enquiryPage(window.location.pathname) ?? "/";
  const params = new URLSearchParams(window.location.search);
  const campaign = campaignAttribution(params);
  const [, section, slug] = page.split("/");
  const destination = params.get("destination");
  const marketingDestination = params.get("marketing_destination");
  const area = isCruisingArea(destination) ? destination : cruisingAreaForDestinationPath(page);
  const origin = enquiryPage(params.get("origin"));
  const explicitMarketingArea = isCruisingArea(marketingDestination) ? marketingDestination : undefined;
  const current = journey && Date.now() - journey.startedAt < lifetime ? journey : restoreJourney();
  const hasCampaign = Object.keys(campaign).length > 0;
  const campaignChanged = hasCampaign && JSON.stringify(campaign) !== JSON.stringify(current?.utm);
  const landingChanged = origin ? origin !== current?.page : hasCampaign && page !== current?.page;
  if (!current || campaignChanged || landingChanged) {
    let referrerPage: string | null = null;
    if (document.referrer) {
      const referrer = new URL(document.referrer);
      if (referrer.origin === window.location.origin) referrerPage = enquiryPage(referrer.pathname);
    }
    journey = { page: origin ?? (hasCampaign ? page : referrerPage ?? page), utm: campaign,
      destination: explicitMarketingArea ?? area, startedAt: Date.now() };
  } else {
    journey = { ...current, destination: current.destination ?? explicitMarketingArea ?? area };
  }

  if (validYachtId(slug)) {
    const name = section === "charter-yachts" && viewedYacht?.id === slug
      ? viewedYacht.name
      : section === "managed-yachts" ? document.querySelector("h1")?.textContent : undefined;
    const yachtName = name?.trim().slice(0, 100);
    if (yachtName) journey.yacht = { id: slug, name: yachtName };
  }

  try {
    window.sessionStorage.setItem(sessionKey, JSON.stringify(journey));
  } catch {
    // Intake does not depend on browser storage.
  }

  return {
    originating_page: journey.page,
    submission_page: page,
    utm_params: journey.utm,
    marketing_destination: journey.destination,
    cruising_area: area ?? journey.destination,
    preferredYacht: journey.yacht,
  };
}

export function proposalHref(context: ReturnType<typeof charterAttribution>) {
  const params = new URLSearchParams({ ...context.utm_params, origin: context.originating_page });
  if (context.cruising_area) params.set("destination", context.cruising_area);
  if (context.marketing_destination) params.set("marketing_destination", context.marketing_destination);
  if (context.preferredYacht) params.set("yacht", context.preferredYacht.id);
  return `${proposalPath}?${params}`;
}

export function charterSubmissionContext() {
  const { originating_page, submission_page, utm_params, marketing_destination, cruising_area } = charterAttribution();
  return { originating_page, submission_page, utm_params, marketing_destination, cruising_area };
}

"use client";

import dynamic from "next/dynamic";
import { charterTypes } from "@/lib/charter-enquiry-fields";
import { FavouriteCount, FavouriteHeart, useFavourites } from "./FavouriteControls";
import * as Dialog from "@radix-ui/react-dialog";
import { track } from "@vercel/analytics";
import { ArrowRight, Ship } from "lucide-react";
import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState, type FormEvent, type MutableRefObject, type ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";
import { pushMccEvent, tripGroupType, type TrackingFields } from "@/lib/mcc-tracking";
import { YachtPhoto } from "@/components/yacht/YachtPhoto";
import { money } from "@/lib/yacht-pricing";
import { interpretLocally, nextQuestion, type Interpretation, type Question } from "@/lib/concierge/conversation";
import { destinations, displayDates, emptyTrip, preferences, validNumber, yachtHref, type Destination, type Match, type PriceSearch, type Trip } from "@/lib/concierge/trip";
import { action, chip, control, Panel, textLink } from "./Panel";
import type { RequestTarget } from "./RequestForm";
import { readSession, updateSession } from "./session";
import styles from "./concierge.module.css";

const Discovery = dynamic(() => import("./Discovery").then(module => module.Discovery), {
  loading: () => <p role="status">Loading yacht matches…</p>,
});
const AdvisorOptions = dynamic(() => import("./AdvisorOptions").then(module => module.AdvisorOptions), {
  loading: () => <p role="status">Loading preferences…</p>,
});
const RequestForm = dynamic(() => import("./RequestForm").then(module => module.RequestForm), {
  loading: () => <p role="status">Opening enquiry…</p>,
});
const Favourites = dynamic(() => import("./Favourites"), { loading: () => <p role="status">Opening Favourites…</p> });
const AdvisorEnquiry = dynamic(() => import("./AdvisorEnquiry"), { loading: () => <p role="status">Opening enquiry…</p> });
type View = "advisor" | "favourites" | "expert";

type Results = { additional?: Match[]; matches: Match[]; shortlist: string | null; partial: boolean; regionNote?: string; clarifyAge: boolean };
const prompts: Record<Question, string> = {
  destination: "Where would you like to sail?",
  guests: "How many guests are coming?",
  cabins: "How many guest cabins do you need?",
  youngest: "How old is the youngest child?",
  diving: "Do you need diving directly from the yacht?",
};

function groupPreferencesKey(trip: Trip) {
  return JSON.stringify([tripGroupType(trip), trip.cabins, [...trip.preferences].sort(), [...trip.requirements].sort()]);
}

function MatchPricing({ match }: { match: Match }) {
  const { amount, basis, rate, rateTerms, availability } = match;
  const [currency, duration, guestCount, terms] = basis?.split("|") ?? [];
  const guests = Number(guestCount);
  const weekly = amount !== null && Number.isFinite(amount) && amount > 0 && /^[A-Z]{3}$/.test(currency)
    && duration === "7" && validNumber(guests) && Boolean(terms);

  return (
    <>
      <p className="text-sm font-semibold">{weekly ? `${currency} ${money(amount, currency)} per week` : rate}</p>
      {weekly && (
        <div className="text-[#061625]/85">
          <p className="text-sm">About {money(amount / (guests * 7), currency)} per guest per night</p>
          <p className="text-xs">Based on {guests} {guests === 1 ? "guest" : "guests"} and 7 nights</p>
        </div>
      )}
      <p className="text-xs text-[#061625]/75">
        {weekly && `${terms} · `}Indicative rate · {availability}
      </p>
      {rateTerms?.apa != null && (
        <p className="text-xs text-[#061625]/85">Plus {rateTerms.apa}% advance provisioning allowance (APA)</p>
      )}
      {Boolean(rateTerms?.notes.length) && (
        <details className="text-xs text-[#061625]/85">
          <summary className={textLink + " cursor-pointer"}>Published rate terms</summary>
          {rateTerms?.notes.map(note => (
            <p key={note} className="mt-2 whitespace-pre-line break-words">{note}</p>
          ))}
        </details>
      )}
    </>
  );
}

const ActiveTrigger = createContext<MutableRefObject<HTMLButtonElement | null> | null>(null);

export function ConciergeTrigger({ className, children, view = "advisor" }: { className: string; children: ReactNode; view?: View }) {
  const activeTrigger = useContext(ActiveTrigger);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (view !== "favourites") return;
    function openFromCatalogue() {
      if (window.location.hash !== "#favourites") return;
      history.replaceState(history.state, "", window.location.pathname + window.location.search);
      button.current?.click();
    }
    openFromCatalogue();
    window.addEventListener("hashchange", openFromCatalogue);
    return () => window.removeEventListener("hashchange", openFromCatalogue);
  }, [view]);
  return (
    <Dialog.Trigger asChild onClick={event => {
      if (activeTrigger) activeTrigger.current = event.currentTarget;
    }}>
      <button ref={button} data-view={view} type="button" className={className}>{children}</button>
    </Dialog.Trigger>
  );
}

export function StartPlanningTrigger() {
  return (
    <div className="inline-flex flex-wrap items-center justify-center gap-2">
      <ConciergeTrigger className={action + " min-h-12 rounded-full px-6 text-base"}>
        Start Planning <ArrowRight className="ml-2 size-4" aria-hidden="true" />
      </ConciergeTrigger>
      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-[#061625]/80 px-2.5 py-1 text-xs font-medium text-white">
        <span className={styles.indicator} aria-hidden="true" />Need Help?
      </span>
    </div>
  );
}

export function CharterConcierge({ destination, children, crewed = false, advisor = false, preview = false, examples = false }: {
  destination?: Destination; children?: ReactNode; crewed?: boolean; advisor?: boolean; preview?: boolean; examples?: boolean;
}) {
  const [view, setView] = useState<View>("advisor");
  const saved = useFavourites();
  const entryPoint = advisor ? "advisor" : destination ? "destination" : crewed ? "crewed_charters" : "homepage";
  const entryKey = advisor ? "advisor" : destination ?? entryPoint;
  const [open, setOpen] = useState(false);
  const activeTrigger = useRef<HTMLButtonElement | null>(null);
  const [trip, setTrip] = useState<Trip>(emptyTrip);
  const [question, setQuestion] = useState<Question>();
  const [editor, setEditor] = useState<Question>();
  const [answer, setAnswer] = useState("");
  const [notice, setNotice] = useState("");
  const [interpreting, setInterpreting] = useState(false);
  const interpretation = useRef(0);
  const [results, setResults] = useState<Results | null>(null);
  const [resolvedKey, setResolvedKey] = useState("");
  const [searchError, setSearchError] = useState("");
  const [price, setPrice] = useState<PriceSearch>();
  const [priceName, setPriceName] = useState("");
  const [retry, setRetry] = useState(0);
  const [target, setTarget] = useState<RequestTarget>();
  const navigation = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (saved.length) setTarget(current => current?.kind === "shortlist" ? undefined : current);
  }, [saved.length]);
  const resultsRef = useRef<HTMLElement>(null);
  const requestRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(3);
  const [discussion, setDiscussion] = useState<Match[]>([]);
  const firstMatches = useRef(false);
  const launched = useRef(false);
  const searchingKey = view === "advisor" && trip.destination && trip.guests ? JSON.stringify({ trip, price, retry, advisor }) : "";
  const loading = !!searchingKey && searchingKey !== resolvedKey;
  const activeQuestion = editor ?? nextQuestion(trip, question ?? (results?.clarifyAge ? "youngest" : undefined));

  useEffect(() => {
    if (!open || !searchingKey || searchingKey === resolvedKey) return;
    const controller = new AbortController();
    setSearchError("");
    const timer = window.setTimeout(() => {
      track("concierge_search_started");
      fetch("/api/charter-concierge/search", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: searchingKey, signal: controller.signal,
      }).then(async response => {
        const data = await response.json();
        if (controller.signal.aborted) return;
        if (response.ok) {
          setShown(3);
          setResults(data);
          track("concierge_initial_results_viewed", { count: data.matches.length, partial: !!data.partial });
          track("concierge_search_finished", { outcome: data.matches.length ? "matches" : "no_matches" });
          if (data.matches.length && !firstMatches.current) {
            firstMatches.current = true;
            trackEvent("concierge_first_matches", { count: data.matches.length });
          }
        } else {
          track("concierge_search_finished", { outcome: "error" });
          setSearchError(data.error ?? "Couldn’t load yachts. Try again.");
        }
        setResolvedKey(searchingKey);
      }).catch(() => {
        if (!controller.signal.aborted) {
          track("concierge_search_finished", { outcome: "error" });
          setSearchError("Couldn’t load yachts. Try again.");
          setResolvedKey(searchingKey);
        }
      });
    }, 160);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [open, searchingKey, resolvedKey]);

  useEffect(() => {
    if (target) requestRef.current?.scrollIntoView({ block: "nearest" });
  }, [target]);

  useEffect(() => {
    if (!open || !searchingKey || loading || searchError || !results?.matches.length) return;
    const yachts = results.matches.map(match => match.id).sort().join(",");
    pushMccEvent("mcc_concierge_matches_viewed", {
      entryPoint, destination: trip.destination, guests: trip.guests, groupType: tripGroupType(trip),
    }, `${entryKey}:${trip.destination}:${trip.guests}:${yachts}`);
  }, [open, searchingKey, loading, searchError, results, trip, entryPoint, entryKey]);

  useEffect(() => {
    if (advisor) pushMccEvent("mcc_advisor_landing_viewed", { entryPoint: "advisor" }, "bvi");
  }, [advisor]);

  function switchView(next: View) {
    setDiscussion([]);
    if (next === "expert") {
      pushMccEvent("mcc_advisor_human_requested", { entryPoint }, crypto.randomUUID());
      if (!advisor) pushMccEvent("mcc_advisor_enquiry_started", { entryPoint }, crypto.randomUUID());
    }
    if (next === "favourites") pushMccEvent("mcc_advisor_favourites_viewed", { entryPoint }, crypto.randomUUID());
    if (next === "advisor") {
      pushMccEvent("mcc_concierge_opened", { entryPoint, destination }, entryKey);
      trackEvent("concierge_open", { source: entryPoint });
      track("concierge_opened", { source: advisor ? "advisor" : destination ? "destination" : "site" });
    }
    if (open && view !== next) navigation.current?.focus();
    setView(next);
  }

  function changeOpen(value: boolean) {
    if (value) {
      if (!launched.current) {
        const session = readSession();
        const initial = {
          ...session.trip,
          style: session.trip.style ?? (advisor ? "crewed" as const : undefined),
          destination: advisor && session.advisorDestination ? session.advisorDestination : destination ?? session.trip.destination,
        };
        setTrip(initial);
        updateSession({ trip: initial });
        launched.current = true;
      }
      const view = activeTrigger.current?.dataset.view;
      switchView(view === "expert" || view === "favourites" ? view : "advisor");
    }
    setOpen(value);
  }

  function changeTrip(next: Trip) {
    if (target?.kind === "shortlist") setTarget(undefined);
    const fields: TrackingFields = { entryPoint, destination: next.destination, guests: next.guests, groupType: tripGroupType(next) };
    if (next.destination && next.destination !== trip.destination) {
      pushMccEvent("mcc_concierge_destination_selected", fields, `${entryKey}:${next.destination}`);
    }
    if (next.guests && next.guests !== trip.guests) {
      pushMccEvent("mcc_concierge_guest_count_selected", fields, `${entryKey}:${next.destination}:${next.guests}`);
    }
    const groupPreferences = groupPreferencesKey(next);
    if (groupPreferences !== groupPreferencesKey(trip)) {
      pushMccEvent("mcc_concierge_group_preferences_selected", fields, `${entryKey}:${next.destination}:${next.guests}:${groupPreferences}`);
    }
    interpretation.current++;
    setInterpreting(false);
    setTrip(next);
    updateSession({ trip: next, ...(advisor && { advisorDestination: next.destination }) });
    setEditor(undefined);
    setQuestion(undefined);
    setNotice("");
    setPrice(undefined);
  }

  async function sendAnswer(event: FormEvent) {
    event.preventDefault();
    if (!answer.trim() || interpreting) return;
    const text = answer.trim();
    const token = ++interpretation.current;
    setInterpreting(true);
    setNotice("");
    let interpreted: Interpretation = interpretLocally(text, trip, activeQuestion);
    try {
      const response = await fetch("/api/charter-concierge/interpret", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trip, text, answering: activeQuestion }), signal: AbortSignal.timeout(5000),
      });
      if (response.ok) interpreted = await response.json();
    } catch {
      // The deterministic interpretation and choice buttons remain available.
    }
    if (token !== interpretation.current) return;
    setInterpreting(false);
    if (!interpreted.understood) {
      setNotice("Try a destination, guest count, dates or something you’d like aboard.");
      return;
    }
    setAnswer("");
    changeTrip(interpreted.trip);
    setQuestion(interpreted.next);
  }

  function setDestination(value: Destination) {
    changeTrip({ ...trip, destination: value });
  }

  function selectGuests(guests: number) {
    changeTrip(trip.children !== undefined && trip.children > guests
      ? { ...trip, guests, children: undefined, youngest: undefined }
      : { ...trip, guests });
  }

  function selectYacht(match: Match) {
    pushMccEvent("mcc_concierge_yacht_selected", {
      entryPoint, destination: trip.destination, guests: trip.guests, groupType: tripGroupType(trip),
      yachtId: match.id, managed: match.managed,
    }, `${entryKey}:${trip.destination}:${trip.guests}:${match.id}`);
  }

  function compare(match: Match) {
    if (match.amount === null || !match.basis) return;
    setPrice({ id: match.id, amount: match.amount, basis: match.basis, direction: "near" });
    setPriceName(match.name);
  }

  function closeRequest() {
    setTarget(undefined);
    resultsRef.current?.focus();
  }

  return (
    <Dialog.Root open={open} onOpenChange={changeOpen}>
      <ActiveTrigger.Provider value={activeTrigger}>
        {children ?? <StartPlanningTrigger />}
      </ActiveTrigger.Provider>

      <Panel
        title={view === "favourites" ? "Favourites" : view === "expert" ? "Talk to a Charter Expert" : "MCC AI Charter Concierge"}
        description={view === "favourites" ? "Compare, share or ask MCC to check your dates." : view === "expert" ? "Get personal help from our charter brokers." : "Tell us a little about your trip and explore yachts that fit."}
        onCloseAutoFocus={event => {
          if (activeTrigger.current?.isConnected) {
            event.preventDefault();
            activeTrigger.current.focus();
          }
        }}
      >
        <div ref={navigation} tabIndex={-1} className="flex shrink-0 flex-wrap items-center gap-2 border-b border-[#061625]/10 bg-white px-3 py-2 sm:px-6">
          {view !== "advisor" && <button type="button" className={chip} onClick={() => switchView("advisor")}>Back to Advisor</button>}
          {view !== "favourites" && <button type="button" className={chip + " inline-flex items-center gap-2"} onClick={() => switchView("favourites")}><FavouriteCount /></button>}
          {advisor && view !== "expert" && <button type="button" className={textLink + " min-h-10 text-sm"} onClick={() => switchView("expert")}>Talk to an expert</button>}
        </div>
        {preview && <p className="bg-[#EE9739]/20 px-4 py-1 text-xs">{examples ? "Preview · Sample listings only. Try the BVI with 8 guests. No live calendar, enquiries, holds or email. Use test details only." : "Preview only. Email and courtesy holds are disabled. Enquiries require an isolated test database."}</p>}
        {view !== "advisor" ? <div key={view} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
          {view === "favourites" ? <Favourites trip={trip.destination ? trip : { ...trip, destination: "any" }} entryPoint={entryPoint} onTrip={changeTrip} onBack={() => switchView("advisor")} />
            : <AdvisorEnquiry trip={trip} sample={examples} discussion={discussion} onExternalChat={advisor ? () => setOpen(false) : undefined} />}
        </div> : <>
        <div data-advisor-scroll className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
          <div className="space-y-4">
            {target && (
              <div ref={requestRef}>
                <RequestForm key={target.kind === "shortlist" ? target.token : target.kind + target.id} target={target} initialTrip={trip} entryPoint={entryPoint} onClose={closeRequest} onTrip={changeTrip} />
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2 text-sm">
              {trip.destination && <button type="button" className={chip} onClick={() => setEditor("destination")}>{destinations[trip.destination]} · Change</button>}
              {trip.guests && <button type="button" className={chip} onClick={() => setEditor("guests")}>{trip.guests} guests{trip.children ? ` · ${trip.children} children` : ""} · Change</button>}
              {trip.style && <button type="button" className={chip} onClick={() => changeTrip({ ...trip, style: undefined })}>{charterTypes[trip.style]} · Remove</button>}
              {trip.budget && <button type="button" className={chip} onClick={() => changeTrip({ ...trip, budget: undefined })}>{money(trip.budget, "USD")} budget · Remove</button>}
              {trip.cabins && <button type="button" className={chip} onClick={() => changeTrip({ ...trip, cabins: undefined })}>{trip.cabins}+ cabins · Remove</button>}
              {trip.youngest !== undefined && <button type="button" className={chip} onClick={() => setEditor("youngest")}>Youngest child {trip.youngest} · Change</button>}
              {trip.nights && <button type="button" className={chip} onClick={() => changeTrip({ ...trip, nights: undefined })}>{trip.nights} nights · Remove</button>}
              {(trip.timing || trip.start || trip.flexible) && <button type="button" className={chip} onClick={() => changeTrip({ ...trip, start: undefined, end: undefined, timing: undefined, flexible: false })}>
                {trip.start && trip.end ? displayDates(trip.start, trip.end) : trip.start ?? trip.timing ?? "Dates flexible"} · Remove
              </button>}
              {trip.requirements.map(requirement => <button key={requirement} type="button" className={chip} onClick={() => changeTrip({ ...trip, requirements: trip.requirements.filter(item => item !== requirement) })}>{requirement} required · Remove</button>)}
            </div>
            {!target && activeQuestion && (
              <section className="rounded-xl bg-white p-4 ring-1 ring-[#061625]/10">
                <h3 className="font-display text-xl italic" aria-live="polite">{prompts[activeQuestion]}</h3>
                {activeQuestion === "guests" && <p className="mt-1 text-sm text-[#061625]/75">Include adults and children.</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  {activeQuestion === "destination" && Object.entries(destinations).map(([key, name]) => (
                    <button key={key} type="button" className={chip} onClick={() => setDestination(key as Destination)}>
                      {key === "any" ? "Help me choose" : name}
                    </button>
                  ))}
                  {activeQuestion === "guests" && [2, 4, 6, 8, 10, 12].map(guests => <button key={guests} type="button" className={chip} onClick={() => selectGuests(guests)}>{guests} guests</button>)}
                  {activeQuestion === "cabins" && [2, 3, 4, 5, 6].map(cabins => <button key={cabins} type="button" className={chip} onClick={() => changeTrip({ ...trip, cabins })}>{cabins} cabins</button>)}
                  {activeQuestion === "diving" && <>
                    <button type="button" className={chip} onClick={() => changeTrip({ ...trip, requirements: [...trip.requirements, "Onboard diving"] })}>Onboard diving is essential</button>
                    <button type="button" className={chip} onClick={() => setQuestion(undefined)}>A local dive center is fine</button>
                  </>}
                  {trip.destination && trip.guests && <button type="button" className={chip} onClick={() => {
                    if (activeQuestion === "youngest") setResults(previous => previous ? { ...previous, clarifyAge: false } : previous);
                    setEditor(undefined); setQuestion(undefined);
                  }}>Skip for now</button>}
                </div>
              </section>
            )}
            {advisor && !target && <AdvisorOptions trip={trip} onTrip={changeTrip} />}
            {!!searchingKey && <section aria-label="Yacht matches" ref={resultsRef} tabIndex={-1} className="scroll-mt-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-2xl italic">{price ? `Other yachts around ${priceName}’s rate` : "Your personalised yacht recommendations"}</h3>
                {price && <button type="button" className={textLink + " text-sm"} onClick={() => setPrice(undefined)}>Back to first matches</button>}
              </div>
              {price && <div className="flex flex-wrap gap-2">
                {([["less", "A little less"], ["more", "A little more"]] as const).map(([direction, label]) =>
                  <button key={direction} type="button" aria-pressed={price.direction === direction} className={chip} onClick={() => setPrice({ ...price, direction })}>{label}</button>)}
              </div>}
              {loading && <p role="status" className="text-sm">Checking yacht matches…</p>}
              {searchError && <div className="flex flex-wrap items-center gap-2"><p role="alert" className="text-sm">{searchError}</p><button className={chip} onClick={() => setRetry(value => value + 1)}>Try again</button></div>}
              {trip.budget && <p className="text-xs">{advisor ? "A USD budget hides rates in other currencies. For a week, we exclude higher group or starting rates. Other durations need a quote. Extras may apply." : "We compare your budget with published USD totals for your group and duration. Other rates need a quote."}</p>}
              {!loading && !searchError && results?.regionNote && <p className="text-sm text-[#061625]/75">{results.regionNote}</p>}
              {!loading && !searchError && results?.matches.length === 0 &&
                <p role="status" className="rounded-lg bg-white p-3 text-sm">{price
                  ? "No other yacht in this price range matched your trip. Try another price direction."
                  : trip.budget || trip.style ? "No verified match. Try adjusting your budget, charter style or other preferences."
                    : trip.requirements.length ? "No verified match for these requirements. You can remove a requirement above or change your destination."
                    : trip.cabins ? "No match with that cabin count. Try fewer cabins or a different destination."
                      : trip.start || trip.timing ? "No match found for this trip. Try different dates or a different destination."
                        : "No yacht matched this destination and party size. Try another destination or adjust guest count."}</p>}
              {!loading && !searchError && results && results.matches.length > 0 && <Discovery key={resolvedKey}
                initial={shown} onLimit={setShown} discuss={choices => { switchView("expert"); setDiscussion(choices); }}
                items={[...results.matches, ...(results.additional ?? [])]} trip={trip} saved={saved} partial={results.partial}
                expert={() => switchView("expert")} favourites={() => switchView("favourites")}
                adjust={() => { setEditor("destination"); resultsRef.current?.parentElement?.parentElement?.scrollTo({ top: 0 }); }}
                expand={() => changeTrip({ ...trip, budget: undefined })}
                card={(match, position) => (
                  <article key={match.id} className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-[#061625]/15 bg-white">
                    <div className="relative aspect-[16/9] bg-[#061625]/10">
                      <FavouriteHeart id={match.id} name={match.name} overlay entryPoint={entryPoint} />
                      {match.image
                      ? <YachtPhoto src={match.image} alt={match.name} />
                      : <div className="grid h-full place-items-center text-sm text-[#061625]/75"><Ship aria-hidden="true" className="size-6" /><span>Photo unavailable</span></div>}</div>
                    <div className="flex flex-1 flex-col gap-2 p-3">
                      <h4 className="break-words font-display text-lg italic">{match.name}</h4>
                      {match.highlights?.length ? <span className="text-xs font-semibold text-[#061625]/85">{match.highlights.includes("Families welcome") && trip.preferences.includes("Family") ? "Families welcome" : match.highlights.includes("Watersports") && trip.preferences.includes("Watersports") ? "Watersports onboard" : match.highlights.slice(0, 2).join(" · ")}</span> : null}
                      {match.managed && <span className="self-start rounded-full bg-[#EE9739]/25 px-2 py-0.5 text-xs font-semibold">MCC Managed</span>}
                      <p className="text-xs text-[#061625]/80">
                        {[match.yachtType ?? "Type to confirm", match.capacity ? match.capacity + " guests" : "Capacity to confirm",
                          match.cabins ? match.cabins + " cabins" : "Cabins to confirm"].join(" · ")}
                      </p>
                      <MatchPricing match={match} />
                      <p className="mb-1 text-sm text-[#061625]/85">{match.fitReason ?? match.reason}</p>
                      <div className="mt-auto flex flex-col items-start gap-1.5 text-sm">
                        <Link className={textLink + " inline-flex min-h-9 items-center"} prefetch={false} href={yachtHref(match.id, trip)} onClick={() => {
                          selectYacht(match);
                          track("concierge_yacht_clicked", { position, managed: match.managed, yacht: match.id });
                        }}>Explore yacht<span className="sr-only"> {match.name}</span></Link>
                        {match.basis && <button type="button" className={textLink + " min-h-9 text-left disabled:opacity-50"} disabled={loading || !!searchError} onClick={() => compare(match)}>More around this price<span className="sr-only"> for {match.name}</span></button>}
                        <button type="button" className={action + " w-full"} disabled={loading || !!searchError} onClick={() => {
                          selectYacht(match);
                          pushMccEvent("mcc_advisor_enquiry_started", { entryPoint, yachtId: match.id }, crypto.randomUUID());
                          track("concierge_availability_clicked", { position, managed: match.managed, yacht: match.id });
                          setTarget({ kind: "availability", id: match.id, name: match.name, managed: match.managed });
                        }}>Check availability<span className="sr-only"> for {match.name}</span></button>
                      </div>
                    </div>
                  </article>
                )} />}
              {!loading && !searchError && results?.partial && <p className="text-xs text-[#061625]/75">
                {examples ? "Limited sample inventory." : "We couldn’t check every listing. Our charter team can help you explore additional options."}{" "}
                <button className={textLink} onClick={() => switchView("expert")}>Ask Andrea</button>
                {!results.matches.length && <button className={chip} onClick={() => setRetry(value => value + 1)}>Try again</button>}
              </p>}
              {saved.length ? <button type="button" className={chip} onClick={() => switchView("favourites")}>Compare or email Favourites</button>
                : results?.shortlist && <button type="button" className={chip} disabled={loading || !!searchError} onClick={() => {
                  pushMccEvent("mcc_advisor_email_started", { entryPoint }, crypto.randomUUID());
                  setTarget({ kind: "shortlist", token: results.shortlist!, matches: results.matches });
                }}>Email initial recommendations</button>}
            </section>}
            {trip.guests && trip.destination && <fieldset>
              <legend className="mb-2 text-sm font-medium">What would make this trip yours?</legend>
              <div className="flex flex-wrap gap-2">
                {preferences.map(preference => {
                  const selected = trip.preferences.includes(preference);
                  return <button key={preference} type="button" className={chip} aria-pressed={selected} onClick={() => {
                    changeTrip({ ...trip, preferences: selected ? trip.preferences.filter(value => value !== preference) : [...trip.preferences, preference] });
                    trackEvent("concierge_refinement", { preference, selected: !selected });
                  }}>{preference}</button>;
                })}
              </div>
            </fieldset>}
          </div>
        </div>
        <form onSubmit={sendAnswer} className="shrink-0 border-t border-[#061625]/15 bg-white p-4 sm:px-6">
          <label htmlFor="concierge-message" className="sr-only">Tell us about your trip</label>
          <div className="flex gap-2">
            <input id="concierge-message" value={answer} onChange={event => setAnswer(event.target.value)} maxLength={600}
              className={control + " min-w-0 flex-1"} placeholder="Type a trip detail or make a change…" />
            <button className={action} type="submit" disabled={!answer.trim() || interpreting}>{interpreting ? "Checking…" : "Send"}</button>
          </div>
          {notice && <p role="status" className="mt-2 text-sm">{notice}</p>}
        </form>
        </>}
      </Panel>
    </Dialog.Root>
  );
}


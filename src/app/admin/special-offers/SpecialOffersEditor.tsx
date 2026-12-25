"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cleanText } from "@/lib/yacht-detail";
import { specialOfferTerms } from "@/lib/special-offer-display";
import { OfferPreview } from "./OfferPreview";
import {
  offerDay, offerState, getSpecialOfferYachtId, specialOfferStatuses, type CyaListedSpecial, type CyaOfferSource, type SpecialOffer,
  type SpecialOfferFields,
} from "@/lib/special-offers";
import { deleteSpecialOffer, saveSpecialOffer } from "./actions";
import { CyaSpecialsBrowser } from "./CyaSpecialsBrowser";

const blankOffer: SpecialOfferFields = {
  yacht_id: "", yacht_name: "", cruising_area: "", image_url: null, cya_special_id: null,
  headline: "", badge: "Special Offer", terms: "", booking_deadline: null, travel_start: null,
  travel_end: null, on_homepage: false, on_crewed_page: true, on_yacht_page: true, status: "draft",
};

const statusLabel = { draft: "Draft", approved: "Approved", withdrawn: "Archived" };
const cardClass = "min-w-0 rounded-xl border border-[#061625]/15 bg-white p-4 sm:p-6";
const labelClass = "block text-sm font-medium [&>input]:mt-1 [&>textarea]:mt-1 [&>select]:mt-1";

export function SpecialOffersEditor({ initialOffers }: { initialOffers: SpecialOffer[] }) {
  const [offers, setOffers] = useState(initialOffers);
  const [filter, setFilter] = useState("Active");
  const [search, setSearch] = useState("");
  const [today, setToday] = useState(offerDay);
  useEffect(() => {
    const timer = window.setInterval(() => setToday(offerDay()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  const matches = offers.filter(offer =>
    [offer.yacht_name, offer.headline].some(value => value.toLowerCase().includes(search.trim().toLowerCase())));
  const filtered = (tab: string) => matches.filter(offer => {
    const state = offerState(offer, today);
    return tab === "All" || state === tab || (tab === "Archived" && state === "Expired");
  });
  const visibleOffers = filtered(filter);
  const [selected, setSelected] = useState<SpecialOffer | null>(null);
  const [form, setForm] = useState(blankOffer);
  const [editing, setEditing] = useState(false);
  const [listedSpecial, setListedSpecial] = useState<CyaListedSpecial>();
  const [source, setSource] = useState<CyaOfferSource>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<SpecialOfferFields | null>(null);
  const previewDialog = useRef<HTMLDialogElement>(null);
  const editorHeading = useRef<HTMLLegendElement>(null);
  const yachtId = getSpecialOfferYachtId(form.yacht_id);

  useEffect(() => {
    if (editing) editorHeading.current?.focus();
  }, [editing, selected?.id]);

  useEffect(() => {
    if (preview) previewDialog.current?.showModal();
  }, [preview]);

  function change<K extends keyof SpecialOfferFields>(key: K, value: SpecialOfferFields[K]) {
    setForm(current => ({ ...current, [key]: value }));
  }

  function chooseOffer(offer: SpecialOffer | null) {
    setSelected(offer);
    setForm(offer ?? blankOffer);
    setEditing(true);
    setListedSpecial(undefined);
    setSource(undefined);
    setError("");
    setMessage("");
  }

  function chooseCyaSpecial(special: CyaListedSpecial, saved?: SpecialOffer) {
    chooseOffer(saved ?? null);
    setListedSpecial(special);
    if (saved) {
      setMessage("Already imported. Compare the CYA source with your saved offer before updating.");
      return;
    }
    setForm({
      ...blankOffer,
      yacht_id: special.yachtId,
      yacht_name: special.yachtName.slice(0, 120),
      cruising_area: special.areas.join(", ").slice(0, 500),
      image_url: special.image,
      cya_special_id: special.id,
      headline: cleanText(special.title)?.slice(0, 120) ?? "",
      terms: specialOfferTerms(special.details)?.slice(0, 6000) ?? "",
    });
  }

  async function loadCya() {
    if (!yachtId) return;
    setBusy(true);
    setSource(undefined);
    setMessage("");
    setError("");
    try {
      const response = await fetch(`/api/admin/special-offers/cya?yacht=${yachtId}`, {
        cache: "no-store",
      });
      if (response.status === 403) {
        setError("Staff access expired. Log in again before using CYA lookup.");
        return;
      }
      if (!response.ok) throw new Error();
      const result: CyaOfferSource = await response.json();
      setSource(result);
      if (result.yacht) {
        const { name, area, image } = result.yacht;
        setForm(current => ({
          ...current, yacht_id: yachtId, yacht_name: name, cruising_area: area, image_url: image,
        }));
      } else {
        setMessage("CYA yacht details are unavailable. You can still enter details manually.");
      }
    } catch {
      setError("CYA lookup failed. You can still enter this offer manually.");
    } finally {
      setBusy(false);
    }
  }

  function copyCyaOffer(offer: CyaOfferSource["offers"][number]) {
    if (offer.id && offers.some(item => item.id !== selected?.id && item.yacht_id === yachtId && item.cya_special_id === offer.id)) {
      setError("Already imported. Open the matching saved offer to edit it.");
      return;
    }
    setError("");
    setForm(current => ({
      ...current, booking_deadline: null, travel_start: null, travel_end: null, cya_special_id: offer.id, headline: cleanText(offer.title)?.slice(0, 120) ?? "",
      terms: specialOfferTerms(offer.details)?.slice(0, 6000) ?? "", status: "draft",
    }));
    setMessage("Offer copied to the form as a draft. Review the terms and enter the booking and travel dates before approval.");
  }

  async function manage(offer: SpecialOffer, action: "archive" | "restore" | "delete") {
    const name = offer.yacht_name + " · " + offer.headline;
    if (action === "delete" && !window.confirm("Permanently delete " + name + " from MCC? This cannot be undone. The CYA source will be unchanged.")) return;
    if (action === "archive" && !window.confirm("Archive " + name + " and remove it from public pages?")) return;
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const revision = { id: offer.id, updated_at: offer.updated_at };
      if (action === "delete") {
        const result = await deleteSpecialOffer(revision);
        if (result.error) return setError(result.error);
        setOffers(current => current.filter(item => item.id !== offer.id));
        setMessage(offer.yacht_name + " offer deleted.");
      } else {
        const result = await saveSpecialOffer({ ...offer, status: action === "archive" ? "withdrawn" : "draft" }, revision);
        if (!result.offer) return setError(result.error || "Could not update this offer.");
        const saved = result.offer;
        setOffers(current => current.map(item => item.id === saved.id ? saved : item));
        setFilter(action === "archive" ? "Archived" : "Draft");
        setMessage(action === "archive" ? "Offer archived." : "Restored as a draft. Review dates before approving.");
      }
      if (selected?.id === offer.id) {
        setEditing(false);
        setSelected(null);
      }
    } catch {
      setError("Unable to confirm the change. Reload to check the saved offer.");
    } finally {
      setBusy(false);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!yachtId) {
      setError("Enter a valid MCC yacht link or CYA yacht ID.");
      return;
    }
    if (!form.yacht_name.trim() || !form.headline.trim() || !form.badge.trim()) {
      setError("Enter a yacht name, offer headline, and badge.");
      return;
    }
    if (form.status === "approved" && (!form.booking_deadline || !form.terms.trim())) {
      setError("Enter the approved terms and booking deadline before approving the offer.");
      return;
    }
    if (offerState(form, offerDay()) === "Expired") {
      setError("Check the booking and travel dates. An expired offer can be saved as a draft or archived.");
      return;
    }
    if (form.travel_start && form.travel_end && form.travel_end < form.travel_start) {
      setError("Travel end must be on or after travel start.");
      return;
    }

    setBusy(true);
    setMessage("");
    setError("");
    try {
      const revision = selected ? { id: selected.id, updated_at: selected.updated_at } : null;
      const result = await saveSpecialOffer(form, revision);
      if (result.error) {
        setError(result.error);
        return;
      }
      const saved = result.offer;
      if (!saved) return;
      setOffers(current => [saved, ...current.filter(offer => offer.id !== saved.id)]);
      setSelected(saved);
      setForm(saved);
      setFilter(offerState(saved, offerDay()));
      setSearch("");
      setMessage("Offer saved.");
    } catch {
      setError("The offer could not be saved. Try again shortly.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <dialog ref={previewDialog} aria-labelledby="preview-title" onClose={() => setPreview(null)}
        className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-xl bg-[#F8F7F4] px-4 pb-4 text-[#061625] backdrop:bg-[#061625]/60">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-2 bg-[#F8F7F4] py-3">
          <h2 id="preview-title" className="font-semibold">Private offer preview</h2>
          <Button type="button" variant="outline" onClick={() => previewDialog.current?.close()}>Close</Button>
        </div>
        {preview && <OfferPreview offer={preview} />}
      </dialog>
      {error && <p role="alert" className="mb-4 rounded-lg border border-[#EA6F33] p-3 text-sm">{error}</p>}
      {message && <p role="status" className="mb-4 rounded-lg bg-white p-3 text-sm">{message}</p>}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-5">
          <section aria-labelledby="cya-specials" className={cardClass} hidden={editing}>
            <CyaSpecialsBrowser savedOffers={offers} onChoose={chooseCyaSpecial} onManual={() => chooseOffer(null)} />
          </section>
          {editing && (
            <>
              <Button type="button" variant="outline" disabled={busy} onClick={() => {
                setEditing(false);
                setError("");
                setMessage("");
              }}>Back to CYA specials</Button>
              <form onSubmit={save} className={cardClass}>
                <fieldset disabled={busy} className="min-w-0 space-y-4">
                  <legend ref={editorHeading} tabIndex={-1} className="mb-4 text-lg font-semibold">
                    {listedSpecial ? "Offer display settings" : selected ? "Edit offer" : "New offer"}
                  </legend>
                  {listedSpecial ? (
                    <details open={Boolean(selected)} className="rounded-lg bg-[#F8F7F4] p-3 text-sm">
                      <summary className="cursor-pointer break-words font-medium">CYA source for {listedSpecial.yachtName}</summary>
                      <p className="mt-2 break-words font-medium">{listedSpecial.title}</p>
                      <p>CYA dates · {listedSpecial.start}{listedSpecial.end && ` to ${listedSpecial.end}`}</p>
                      <p className="mt-2 whitespace-pre-wrap break-words">{listedSpecial.details}</p>
                      {selected && <Button type="button" className="mt-3" variant="outline"
                        onClick={() => copyCyaOffer(listedSpecial)}>Copy latest terms to draft</Button>}
                    </details>
                  ) : <div className="grid min-w-0 items-end gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
                    <label className={labelClass}>MCC yacht link or CYA yacht ID
                      <Input required value={form.yacht_id} onChange={event => {
                        const value = event.target.value;
                        const sameYacht = yachtId && getSpecialOfferYachtId(value) === yachtId;
                        setSource(undefined);
                        setForm(current => ({
                          ...current, yacht_id: value,
                          ...(sameYacht ? {} : { yacht_name: "", cruising_area: "", cya_special_id: null, image_url: null }),
                        }));
                      }} />
                    </label>
                    <Button type="button" variant="outline" disabled={!yachtId} onClick={() => void loadCya()}>Load from CYA</Button>
                  </div>}
                  {source && (
                    <section aria-label="CYA offers" className="space-y-2 rounded-lg bg-[#F8F7F4] p-3 text-sm">
                      {!source.feedAvailable && <p>The CYA specials feed is unavailable.</p>}
                      {source.feedAvailable && source.offers.length === 0 && <p>No CYA specials were returned for this yacht.</p>}
                      {source.offers.map((offer, index) => (
                        <details key={`${offer.id ?? "offer"}-${index}`}>
                          <summary className="cursor-pointer break-words font-medium">{offer.title || "Untitled CYA offer"}</summary>
                          {(offer.start || offer.end) && <p>Dates supplied by CYA · {offer.start || "—"} to {offer.end || "—"}</p>}
                          <p className="my-2 whitespace-pre-wrap break-words">{offer.details}</p>
                          <Button type="button" variant="outline" onClick={() => copyCyaOffer(offer)}>Copy to draft</Button>
                        </details>
                      ))}
                    </section>
                  )}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className={labelClass}>Yacht name<Input required maxLength={120} value={form.yacht_name} onChange={event => change("yacht_name", event.target.value)} /></label>
                    <label className={labelClass}>Cruising area<Input maxLength={500} value={form.cruising_area} onChange={event => change("cruising_area", event.target.value)} /></label>
                    <label className={labelClass}>Offer headline<Input required maxLength={120} value={form.headline} onChange={event => change("headline", event.target.value)} /></label>
                    <label className={labelClass}>Badge text<Input required maxLength={48} value={form.badge} onChange={event => change("badge", event.target.value)} /></label>
                  </div>
                  <label className={labelClass}>Guest-facing terms
                    <Textarea rows={5} maxLength={6000} value={form.terms} onChange={event => change("terms", event.target.value)} />
                  </label>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {([
                      ["booking_deadline", "Book by"], ["travel_start", "Travel from"], ["travel_end", "Travel through"],
                    ] as const).map(([key, label]) => (
                      <label className={labelClass} key={key}>{label}
                        <Input type="date" value={form[key] ?? ""} onChange={event => change(key, event.target.value || null)} />
                      </label>
                    ))}
                  </div>
                  <fieldset className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
                    <legend className="mb-2 font-medium">Display on</legend>
                    {([
                      ["on_homepage", "Homepage"], ["on_crewed_page", "Crewed Charters"], ["on_yacht_page", "Yacht page"],
                    ] as const).map(([key, label]) => (
                      <label key={key} className="inline-flex items-center gap-2">
                        <input type="checkbox" checked={form[key]} onChange={event => change(key, event.target.checked)} />{label}
                      </label>
                    ))}
                  </fieldset>
                  <p className="text-sm text-[#061625]/75">Homepage selections come first. Approved Crewed Charters offers can fill open slots, one per yacht, up to three.</p>
                  <div className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                    <div>
                      <label className={labelClass} htmlFor="special-offer-status">Status</label>
                      <select id="special-offer-status" value={form.status} onChange={event => change("status", event.target.value as SpecialOfferFields["status"])}
                        className="mt-1 h-10 w-full rounded-md border border-[#061625]/30 bg-white px-3">
                        {specialOfferStatuses.map(status => <option key={status} value={status}>{statusLabel[status]}</option>)}
                      </select>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button type="button" variant="outline" onClick={() => setPreview(form)}>Preview</Button>
                      <Button type="submit">{busy ? "Working…" : "Save offer"}</Button>
                    </div>
                  </div>
                </fieldset>
              </form>

              {form.headline.trim() && (
                <section className={cardClass} aria-labelledby="offer-preview">
                  <h2 className="mb-3 text-lg font-semibold" id="offer-preview">Private offer preview</h2>
                  <OfferPreview offer={form} />
                </section>
              )}
            </>
          )}
        </div>
        <section aria-labelledby="saved-offers" className={cardClass}>
          <h2 id="saved-offers" className="mb-4 text-lg font-semibold">Saved offers</h2>
          <Input type="search" placeholder="Search saved offers" aria-label="Search saved offers"
            value={search} onChange={e => setSearch(e.target.value)} />
          <div role="group" aria-label="Filter saved offers" className="my-3 flex flex-wrap gap-2">
            {["Active", "Expired", "Draft", "Archived", "All"].map(tab => (
              <button key={tab} type="button" aria-pressed={filter === tab} onClick={() => setFilter(tab)}
                className="rounded-full border border-[#061625]/25 px-3 py-2 text-sm font-medium aria-pressed:bg-[#061625] aria-pressed:text-white">
                {tab} ({filtered(tab).length})
              </button>
            ))}
          </div>
          <p className="mb-2 text-sm text-[#061625]/75">Expired offers move into Archived automatically after their last valid day in BVI time.</p>
          {!visibleOffers.length && <p role="status" className="py-3 text-sm">No matching offers.</p>}
          <ul className="divide-y divide-[#061625]/10">
            {visibleOffers.map(offer => (
              <li key={offer.id}>
                <button
                  type="button" disabled={busy} aria-pressed={editing && selected?.id === offer.id}
                  className="w-full break-words px-1 py-3 text-left text-sm hover:underline disabled:opacity-50"
                  onClick={() => chooseOffer(offer)}
                >
                  <span className="block font-semibold">{offer.headline}</span>
                  <span>{offer.yacht_name} · {offerState(offer, today)}</span>
                  {offer.booking_deadline && <span className="block">Book by {offer.booking_deadline}</span>}
                  {offer.on_homepage && <span className="font-semibold">Homepage priority</span>}
                </button>
                <div className="mb-3 flex flex-wrap gap-2">
                  <Button type="button" variant="outline" disabled={busy} onClick={() => setPreview(offer)}>Preview</Button>
                  <Button type="button" variant="outline" disabled={busy} onClick={() => chooseOffer(offer)}>Edit</Button>
                  {["Archived", "Expired"].includes(offerState(offer, today))
                    ? <Button type="button" variant="outline" disabled={busy} onClick={() => manage(offer, "restore")}>Restore draft</Button>
                    : <Button type="button" variant="outline" disabled={busy} onClick={() => manage(offer, "archive")}>Archive</Button>}
                  <Button type="button" variant="outline" disabled={busy} onClick={() => manage(offer, "delete")}>Delete</Button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

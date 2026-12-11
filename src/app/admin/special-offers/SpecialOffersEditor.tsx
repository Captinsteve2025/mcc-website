"use client";

import { createClient, type Session } from "@supabase/supabase-js";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { YachtPhoto } from "@/components/yacht/YachtPhoto";
import {
  getSpecialOfferYachtId, specialOfferStatuses, type CyaOfferSource, type SpecialOffer,
  type SpecialOfferFields,
} from "@/lib/special-offers";

const blankOffer: SpecialOfferFields = {
  yacht_id: "", yacht_name: "", cruising_area: "", image_url: null, cya_special_id: null,
  headline: "", badge: "Special Offer", terms: "", booking_deadline: null, travel_start: null,
  travel_end: null, on_homepage: false, on_crewed_page: true, on_yacht_page: true, status: "draft",
};

const statusLabel = { draft: "Draft", approved: "Approved for rollout", withdrawn: "Withdrawn" };
const cardClass = "min-w-0 rounded-xl border border-[#061625]/15 bg-white p-4 sm:p-6";
const labelClass = "block text-sm font-medium [&>input]:mt-1 [&>textarea]:mt-1 [&>select]:mt-1";

export function SpecialOffersEditor({ url, anonKey }: { url: string; anonKey: string }) {
  const [database] = useState(() => createClient(url, anonKey, {
    auth: { persistSession: false, detectSessionInUrl: false },
  }));
  const [session, setSession] = useState<Session | null>();
  const [staff, setStaff] = useState<boolean>();
  const [offers, setOffers] = useState<SpecialOffer[]>([]);
  const [selected, setSelected] = useState<SpecialOffer | null>(null);
  const [form, setForm] = useState(blankOffer);
  const [source, setSource] = useState<CyaOfferSource>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const userId = session?.user.id;
  const yachtId = getSpecialOfferYachtId(form.yacht_id);

  useEffect(() => {
    const { data } = database.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, [database]);

  useEffect(() => {
    setStaff(undefined);
    setOffers([]);
    setForm(blankOffer);
    setSelected(null);
    setSource(undefined);
    setMessage("");
    setError("");
    if (!userId) return;
    let current = true;
    async function load() {
      const access = await database.from("mcc_special_offer_staff").select("user_id").maybeSingle();
      if (!current) return;
      if (!access.data) {
        setStaff(false);
        setError(access.error ? "Staff access could not be checked. Try signing in again." : "This account does not have Special Offers access.");
        return;
      }

      const list = await database.from("mcc_special_offers").select("*").order("updated_at", { ascending: false });
      if (!current) return;
      if (list.error) {
        setStaff(false);
        setError("Saved offers could not be loaded. Try signing in again.");
        return;
      }
      setOffers(list.data as SpecialOffer[]);
      setStaff(true);
    }
    void load();
    return () => { current = false; };
  }, [database, userId]);

  function change<K extends keyof SpecialOfferFields>(key: K, value: SpecialOfferFields[K]) {
    setForm(current => ({ ...current, [key]: value }));
  }

  function chooseOffer(offer: SpecialOffer | null) {
    setSelected(offer);
    setForm(offer ?? blankOffer);
    setSource(undefined);
    setError("");
    setMessage("");
  }

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const result = await database.auth.signInWithPassword({
        email: String(values.get("email") ?? "").trim(),
        password: String(values.get("password") ?? ""),
      });
      if (result.error) setError("Sign-in failed. Check your staff email and password.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    const result = await database.auth.signOut({ scope: "local" });
    if (result.error) setError("Could not sign out. Try again.");
  }

  async function loadCya() {
    if (!yachtId || !session) return;
    setBusy(true);
    setSource(undefined);
    setMessage("");
    setError("");
    try {
      const response = await fetch(`/api/admin/special-offers/cya?yacht=${yachtId}`, {
        headers: { Authorization: `Bearer ${session.access_token}` },
        cache: "no-store",
      });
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
    setForm(current => ({
      ...current, cya_special_id: offer.id, headline: offer.title.slice(0, 120),
      terms: offer.details.slice(0, 6000), status: "draft",
    }));
    setMessage("Offer copied to the form as a draft. Review the terms and enter the booking and travel dates before approval.");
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
    if (form.travel_start && form.travel_end && form.travel_end < form.travel_start) {
      setError("Travel end must be on or after travel start.");
      return;
    }

    const payload = {
      ...form,
      yacht_id: yachtId,
      yacht_name: form.yacht_name.trim(),
      cruising_area: form.cruising_area.trim(),
      headline: form.headline.trim(),
      badge: form.badge.trim(),
      terms: form.terms.trim(),
    };
    // An edited form can include the selected row's identifying fields.
    const record = Object.fromEntries(Object.keys(blankOffer).map(key => [key, payload[key as keyof SpecialOfferFields]]));
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const table = database.from("mcc_special_offers");
      const write = selected
        ? table.update(record).eq("id", selected.id).eq("updated_at", selected.updated_at)
        : table.insert(record);
      const result = await write.select("*").maybeSingle();
      if (result.error) {
        setError("The offer could not be saved. Check the fields and try again.");
        return;
      }
      if (!result.data) {
        setError("This offer changed or your access expired. Reload before trying again.");
        return;
      }
      const saved = result.data as SpecialOffer;
      setOffers(current => [saved, ...current.filter(offer => offer.id !== saved.id)]);
      setSelected(saved);
      setForm(saved);
      setMessage("Offer saved.");
    } finally {
      setBusy(false);
    }
  }

  if (session === undefined || (session && staff === undefined)) return <p role="status">Checking staff access…</p>;

  if (!session) {
    return (
      <form onSubmit={signIn} className={`${cardClass} max-w-sm space-y-4`}>
        <h2 className="text-lg font-semibold">Staff sign-in</h2>
        <label className={labelClass}>Email<Input required name="email" type="email" autoComplete="username" /></label>
        <label className={labelClass}>Password<Input required name="password" type="password" autoComplete="current-password" /></label>
        {error && <p role="alert" className="text-sm">{error}</p>}
        <Button disabled={busy} type="submit">{busy ? "Signing in…" : "Sign in"}</Button>
      </form>
    );
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 break-all text-sm">{session.user.email}</p>
        <Button type="button" variant="outline" disabled={busy} onClick={() => void signOut()}>Sign out</Button>
      </div>
      {error && <p role="alert" className="mb-4 rounded-lg border border-[#EA6F33] p-3 text-sm">{error}</p>}
      {message && <p role="status" className="mb-4 rounded-lg bg-white p-3 text-sm">{message}</p>}
      {staff && (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <section aria-labelledby="saved-offers" className={cardClass}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 id="saved-offers" className="text-lg font-semibold">Saved offers</h2>
              <Button type="button" variant="outline" disabled={busy} onClick={() => chooseOffer(null)}>New offer</Button>
            </div>
            {offers.length === 0 && <p className="text-sm">No offers yet.</p>}
            <ul className="divide-y divide-[#061625]/10">
              {offers.map(offer => (
                <li key={offer.id}>
                  <button
                    type="button" disabled={busy} aria-pressed={selected?.id === offer.id}
                    className="w-full break-words px-1 py-3 text-left text-sm hover:underline disabled:opacity-50"
                    onClick={() => chooseOffer(offer)}
                  >
                    <span className="block font-semibold">{offer.headline}</span>
                    <span>{offer.yacht_name} · {statusLabel[offer.status]}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <form onSubmit={save} className={cardClass}>
            <fieldset disabled={busy} className="min-w-0 space-y-4">
              <legend className="mb-4 text-lg font-semibold">{selected ? "Edit offer" : "New offer"}</legend>
              <div className="grid min-w-0 items-end gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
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
              </div>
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
                <legend className="mb-2 font-medium">Placement after rollout</legend>
                {([
                  ["on_homepage", "Homepage"], ["on_crewed_page", "Crewed Charters"], ["on_yacht_page", "Yacht page"],
                ] as const).map(([key, label]) => (
                  <label key={key} className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={form[key]} onChange={event => change(key, event.target.checked)} />{label}
                  </label>
                ))}
              </fieldset>
              <div className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                <div>
                  <label className={labelClass} htmlFor="special-offer-status">Status</label>
                  <select id="special-offer-status" value={form.status} onChange={event => change("status", event.target.value as SpecialOfferFields["status"])}
                    className="mt-1 h-10 w-full rounded-md border border-[#061625]/30 bg-white px-3">
                    {specialOfferStatuses.map(status => <option key={status} value={status}>{statusLabel[status]}</option>)}
                  </select>
                </div>
                <Button type="submit">{busy ? "Working…" : "Save offer"}</Button>
              </div>
            </fieldset>
          </form>

          {form.headline.trim() && (
            <section className={`${cardClass} lg:col-start-2`} aria-labelledby="offer-preview">
              <h2 className="mb-3 text-lg font-semibold" id="offer-preview">Private offer preview</h2>
              {form.image_url && <div className="mb-3 aspect-[4/3] max-w-80 overflow-hidden rounded-lg">
                <YachtPhoto key={form.image_url} src={form.image_url} alt={form.yacht_name} />
              </div>}
              <p className="inline-block break-words rounded-full bg-[#EE9739] px-3 py-1 text-sm font-semibold">{form.badge}</p>
              <h3 className="mt-2 break-words font-display text-2xl">{form.headline}</h3>
              <p className="break-words text-sm">{[form.yacht_name, form.cruising_area].filter(Boolean).join(" · ")}</p>
              {form.booking_deadline && <p className="mt-2 text-sm">Book by {form.booking_deadline}</p>}
              {(form.travel_start || form.travel_end) && <p className="text-sm">
                Travel dates · {[form.travel_start, form.travel_end].filter(Boolean).join(" to ")}
              </p>}
              <p className="my-2 whitespace-pre-wrap break-words">{form.terms}</p>
              {yachtId && <a href={`/charter-yachts/${yachtId}`} target="_blank" rel="noreferrer" className="text-sm underline">View yacht page</a>}
            </section>
          )}
        </div>
      )}
    </>
  );
}

import { expect, test } from "@playwright/test";
import { mock } from "node:test";
import nextCache from "next/cache";
import { canRequestSimilarYachts, cyaFetch, getYachtBookings, withSimilarYachtPriority, withYachtPagePriority } from "../../src/lib/cya";
import { recentYachtDetails, RecommendationDeferred, sharedCyaRead } from "../../src/lib/cya-shared-read";
import { hiddenYachtIds, rememberVisibility } from "../../src/lib/cya-visibility";

test("concurrent calendar readers can cancel independently and failed calendars are never cached", async () => {
  // Exercise the same path as nested Next caches, without a running request context.
  const cache = mock.method(nextCache, "unstable_cache", (load: () => Promise<unknown>) => load);
  try {
    const cancelled = new AbortController();
    const { promise, resolve } = Promise.withResolvers<string[]>();
    let calls = 0;
    const read = (signal?: AbortSignal) => sharedCyaRead("calendar", "a".repeat(24), signal, async shared => {
      calls++;
      const data = await promise;
      shared.throwIfAborted();
      return data;
    });
    const first = read(cancelled.signal);
    const second = read();
    cancelled.abort();
    await expect(first).rejects.toMatchObject({ name: "AbortError" });
    resolve(["Booked"]);
    expect(await second).toEqual(["Booked"]);
    expect(await read()).toEqual(["Booked"]);
    expect(calls).toBe(1);

    const key = "b".repeat(24);
    await expect(sharedCyaRead("calendar", key, undefined, async () => { throw new Error("offline"); }))
      .rejects.toThrow("offline");
    expect(await sharedCyaRead("calendar", key, undefined, async () => ["Hold"])).toEqual(["Hold"]);
  } finally {
    cache.mock.restore();
  }
});

test("a new cache bucket does not evict a fresh crew check or extend its five-minute lifetime", async () => {
  const cache = mock.method(nextCache, "unstable_cache", (load: () => Promise<unknown>) => load);
  let now = 299_999;
  const clock = mock.method(Date, "now", () => now);
  let calls = 0;
  const read = () => sharedCyaRead("detail", "730000000000000000000000", undefined, async () => ++calls);
  try {
    expect(await read()).toBe(1);
    now += 2;
    expect(await read()).toBe(1);
    now += 299_998;
    expect(await read()).toBe(2);
  } finally {
    clock.mock.restore();
    cache.mock.restore();
  }
});

test("a socket retry spends a slot, calendar capacity survives a catalogue burst and the overall cap stays at 40", async () => {
  const env = { CYA_API_BASE: process.env.CYA_API_BASE, CYA_API_KEY: process.env.CYA_API_KEY };
  process.env.CYA_API_BASE = "https://cya-fixture.invalid";
  process.env.CYA_API_KEY = "fixture";
  let calls = 0;
  let bookings = 0;
  const upstream = mock.method(globalThis, "fetch", async (input: string) => {
    calls++;
    if (input.includes("/bookings?") && ++bookings === 1) {
      throw new TypeError("fetch failed", { cause: { code: "UND_ERR_SOCKET" } });
    }
    return Response.json({ bookings: [] });
  });
  try {
    const catalogue = () => cyaFetch("/yachts_search", { revalidate: 0 });
    const calendar = () => getYachtBookings("c".repeat(24), { fresh: true });
    const detail = () => withYachtPagePriority(() => cyaFetch("/yachts_get/" + "d".repeat(24), { revalidate: 0 }));
    const full = { code: "queue_capacity" };
    await Promise.all(Array.from({ length: 32 }, catalogue));
    await expect(catalogue()).rejects.toMatchObject(full);
    expect(await calendar()).toEqual([]);
    expect(bookings).toBe(2);
    await Promise.all(Array.from({ length: 4 }, calendar));
    await expect(calendar()).rejects.toMatchObject(full);
    await Promise.all([detail(), detail()]);
    await expect(detail()).rejects.toMatchObject(full);
    expect(calls).toBe(40);
  } finally {
    upstream.mock.restore();
    for (const [name, value] of Object.entries(env)) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  }
});

test("new withdrawals and verified republications survive other updates in the same visibility shard", async () => {
  const first = "a".repeat(24);
  const second = "b".repeat(23) + "a";
  await Promise.all([rememberVisibility(first, false), rememberVisibility(second, false)]);
  expect((await hiddenYachtIds()).has(first)).toBe(true);
  await rememberVisibility(first, true);
  const hidden = await hiddenYachtIds();
  expect(hidden.has(first)).toBe(false);
  expect(hidden.has(second)).toBe(true);
  await rememberVisibility(second, true);
});

test("a primary reader can take over when a shared recommendation yields", async () => {
  const cache = mock.method(nextCache, "unstable_cache", (load: () => Promise<unknown>) => load);
  const id = "970000000000000000000001";
  const gate = Promise.withResolvers<never>();
  const now = Date.now();
  const clock = mock.method(Date, "now", () => now);
  try {
    const optional = sharedCyaRead("detail", id, undefined, () => gate.promise, true);
    const detail = { id, yachtName: "Test yacht", viewyacht_show: true };
    let reads = 0;
    const primary = () => sharedCyaRead("detail", id, undefined, async () => {
      reads++;
      return detail;
    });
    const guests = Promise.all([primary(), primary()]);
    gate.reject(new RecommendationDeferred());
    await expect(optional).rejects.toBeInstanceOf(RecommendationDeferred);
    expect(await guests).toEqual([detail, detail]);
    expect(reads).toBe(1);
    expect(recentYachtDetails().get(id)).toEqual(detail);
    clock.mock.mockImplementation(() => now + 300_001);
    expect(recentYachtDetails().has(id)).toBe(false);
  } finally {
    clock.mock.restore();
    cache.mock.restore();
  }
});

test("optional CYA calls share six slots per minute and yield early during a rush of primary reads", async () => {
  const env = { CYA_API_BASE: process.env.CYA_API_BASE, CYA_API_KEY: process.env.CYA_API_KEY };
  process.env.CYA_API_BASE = "https://cya-fixture.invalid";
  process.env.CYA_API_KEY = "fixture";
  let now = Date.now() + 61_000;
  const clock = mock.method(Date, "now", () => now);
  const upstream = mock.method(globalThis, "fetch", async () => Response.json({}));
  const read = () => cyaFetch("/yachts_get/" + "d".repeat(24), { revalidate: 0 });
  try {
    const optional = () => withSimilarYachtPriority(read);
    const outcomes = await Promise.allSettled(Array.from({ length: 20 }, optional));
    expect(outcomes.filter(result => result.status === "fulfilled")).toHaveLength(6);
    expect(upstream.mock.callCount()).toBe(6);
    now += 59_999;
    expect(canRequestSimilarYachts()).toBe(false);
    now++;
    expect(canRequestSimilarYachts()).toBe(true);
    await Promise.all(Array.from({ length: 6 }, () => withYachtPagePriority(read)));
    await expect(optional()).rejects.toBeInstanceOf(RecommendationDeferred);
    expect(upstream.mock.callCount()).toBe(12);
    now += 5_000;
    await optional();
    expect(upstream.mock.callCount()).toBe(13);
    now += 61_000;
    expect(canRequestSimilarYachts()).toBe(true);
  } finally {
    upstream.mock.restore();
    clock.mock.restore();
    for (const [key, value] of Object.entries(env)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

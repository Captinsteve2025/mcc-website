import { randomUUID } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import { cache } from "react";
import { elapsedMs, measureCyaRequests, type OfferFetchTimings } from "@/lib/homepage-offer-timings";

const stages = ["detail", "crew", "availability", "recommendations"] as const;
type Stage = (typeof stages)[number];
type Scenario = Stage | "baseline";

export function yachtTracingEnabled() {
  if (process.env.VERCEL === "1") {
    return process.env.VERCEL_ENV === "preview"
      && process.env.VERCEL_GIT_COMMIT_REF === "codex/yacht-timeout-tracing";
  }
  return process.env.YACHT_TRACE_LOCAL === "1";
}

export function yachtTraceScenario(value: string | string[] | undefined): Scenario {
  return stages.find(stage => stage === value) ?? "baseline";
}

export const getYachtTrace = cache((yachtId: string, scenario: Scenario) => yachtTracingEnabled() ? {
  traceId: randomUUID(),
  startedAt: performance.now(),
  yachtId,
  scenario,
} : null);

type YachtTrace = ReturnType<typeof getYachtTrace>;

export function markYachtRender(trace: YachtTrace, outcome: "detail" | "fallback") {
  if (trace) writeTrace(trace, { stage: "render-ready", outcome });
}

function writeTrace(trace: NonNullable<YachtTrace>, fields: Record<string, unknown>) {
  const { traceId, yachtId, scenario, startedAt } = trace;
  console.info(`[yacht-detail-timing] ${JSON.stringify({ traceId, yachtId, scenario, requestMs: elapsedMs(startedAt), ...fields })}`);
}

export async function timeYachtStage<T>(trace: YachtTrace, stage: Stage, work: () => Promise<T>, signal?: AbortSignal) {
  if (!trace) return work();

  const startedAt = performance.now();
  let cya: OfferFetchTimings | undefined;
  let injectedMs = 0;
  let errorName: string | undefined;
  try {
    if (trace.scenario === stage) {
      const injectionStartedAt = performance.now();
      try {
        await sleep(8_000, undefined, { signal });
      } finally {
        injectedMs = elapsedMs(injectionStartedAt);
      }
    }
    return await measureCyaRequests(work, value => { cya = value; });
  } catch (error) {
    errorName = signal?.aborted ? signal.reason?.name : (error instanceof Error ? error.name : "UnknownError");
    throw error;
  } finally {
    writeTrace(trace, { stage, durationMs: elapsedMs(startedAt), injectedMs, errorName, cya });
  }
}

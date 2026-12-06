// The credential is scoped to the approved public badge values in Vercel Edge Config.
export async function getPublicOfferDiscounts(): Promise<Record<string, unknown>> {
  const connection = process.env.MCC_PUBLIC_DISCOUNTS_EDGE_CONFIG;
  if (!connection) return {};

  try {
    const url = new URL(connection);
    const token = url.searchParams.get("token");
    if (url.origin !== "https://edge-config.vercel.com" || !/^\/ecfg_[a-z0-9]+$/i.test(url.pathname) || !token) {
      return {};
    }

    const response = await fetch(`${url.origin}${url.pathname}/item/publicYachtDiscounts?version=1`, {
      headers: { Authorization: `Bearer ${token}` },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) return {};
    const discounts: unknown = await response.json();
    return discounts && typeof discounts === "object" && !Array.isArray(discounts)
      ? discounts as Record<string, unknown>
      : {};
  } catch {
    return {};
  }
}

export function publicDiscountBadge(approval: unknown, today: string): string | undefined {
  if (!approval || typeof approval !== "object") return undefined;
  const { label, through } = approval as Record<string, unknown>;
  if (typeof through !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(through) || through < today) return undefined;
  const date = new Date(through);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== through) return undefined;
  if (typeof label !== "string" || !/^(?:[1-9]\d?(?:\.\d{1,2})?%|(?:US\$|\$|€|£)(?:[1-9]\d{0,2}(?:,\d{3})+|[1-9]\d{0,8})(?:\.\d{2})?) off$/.test(label)) {
    return undefined;
  }
  return label;
}

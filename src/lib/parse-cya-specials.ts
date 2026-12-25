function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function specialId(value: unknown) {
  if (typeof value === "number" && Number.isSafeInteger(value)) return String(value);
  const id = text(value);
  return id && id.length <= 200 ? id : null;
}

export function parseCyaSpecials(values: unknown[]) {
  const counts = { received: values.length, malformed: 0, invalidYacht: 0, missingText: 0 };
  const rows = values.flatMap(value => {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      counts.malformed++;
      return [];
    }
    const raw = value as Record<string, unknown>;
    const key = raw.yachtId ?? raw.yacht_id;
    const yachtId = text(key && typeof key === "object" ? (key as Record<string, unknown>).$oid : key).toLowerCase();
    if (!/^[a-f0-9]{24}$/.test(yachtId)) {
      counts.invalidYacht++;
      return [];
    }
    const title = text(raw.specialTitle ?? raw.special_title);
    const details = text(raw.specialDetails ?? raw.special_details);
    if (!title && !details) {
      counts.missingText++;
      return [];
    }
    const end = raw.end_date;
    return [{
      yachtId, id: specialId(raw.specialId ?? raw.special_id), title, details,
      start: text(raw.start_date), end: end == null || typeof end === "string" ? text(end) : null,
    }];
  });
  return { rows, counts };
}

export async function readSpecialsList(read: () => Promise<unknown>) {
  for (const attempt of [1, 2]) {
    const values = await read();
    if (!Array.isArray(values)) throw new Error("Invalid CYA specials list");
    const parsed = parseCyaSpecials(values);
    console.info("[admin-cya-specials]", { attempt, ...parsed.counts, parsed: parsed.rows.length });
    if (values.length || attempt === 2) return parsed;
  }
  throw new Error("CYA specials unavailable");
}

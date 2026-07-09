import { getStore } from "@netlify/blobs";

// Station counts per site — keep in sync with SITE_META in guide-shared.js
const SITE_STATIONS = {
  ramnagar: 7,
  sita: 4,
  ajgar: 3,
  mahishmati: 5,
};

const JSON_HEADERS = { "Content-Type": "application/json", "Cache-Control": "no-store" };

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

// Netlify Blobs has no built-in atomic increment — "last write wins" on plain set().
// We use optimistic locking (etag + onlyIfMatch) with a few retries so concurrent
// plays don't silently clobber each other's increment.
async function incrementCount(store, key) {
  for (let attempt = 0; attempt < 5; attempt++) {
    // getWithMetadata() returns null outright (not {data: null, ...}) when the key
    // doesn't exist yet — every station starts out this way, so this must be handled.
    const result = await store.getWithMetadata(key, { type: "json" });
    const current = result && typeof result.data === "number" ? result.data : 0;
    const etag = result ? result.etag : null;
    const next = current + 1;

    const writeOpts = etag ? { onlyIfMatch: etag } : { onlyIfNew: true };
    const { modified } = await store.setJSON(key, next, writeOpts);
    if (modified) return next;
    // another request wrote in between — retry with the fresh value
  }
  // heavy contention fallback: return latest known count without incrementing further
  const fallback = await store.get(key, { type: "json" });
  return typeof fallback === "number" ? fallback : 0;
}

export default async (req) => {
  const store = getStore("listen-counts");
  const url = new URL(req.url);

  if (req.method === "GET") {
    const site = url.searchParams.get("site");
    if (!site || !SITE_STATIONS[site]) {
      return jsonResponse({ error: "unknown site" }, 400);
    }

    const stationParam = url.searchParams.get("station");
    if (stationParam) {
      const station = parseInt(stationParam, 10);
      if (!(station >= 1 && station <= SITE_STATIONS[site])) {
        return jsonResponse({ error: "unknown station" }, 400);
      }
      const count = (await store.get(`${site}:${station}`, { type: "json" })) || 0;
      return jsonResponse({ count });
    }

    // no station given — return counts for every station of this site in one call
    const total = SITE_STATIONS[site];
    const counts = {};
    await Promise.all(
      Array.from({ length: total }, (_, i) => i + 1).map(async (n) => {
        counts[n] = (await store.get(`${site}:${n}`, { type: "json" })) || 0;
      })
    );
    return jsonResponse(counts);
  }

  if (req.method === "POST") {
    let body;
    try {
      body = await req.json();
    } catch (e) {
      return jsonResponse({ error: "invalid JSON body" }, 400);
    }
    const site = body.site;
    const station = parseInt(body.station, 10);
    if (!site || !SITE_STATIONS[site] || !(station >= 1 && station <= SITE_STATIONS[site])) {
      return jsonResponse({ error: "invalid site/station" }, 400);
    }
    const count = await incrementCount(store, `${site}:${station}`);
    return jsonResponse({ count });
  }

  return jsonResponse({ error: "method not allowed" }, 405);
};

export const config = {
  path: "/api/listens",
};

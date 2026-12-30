// Counts downloads of /download/umbrae.apk in KV.
//
// The file itself is served by the Pages asset layer; this function only wraps
// it. Counting is best effort and must never stand between a visitor and the
// file: any failure is swallowed, and the response is returned untouched.

const TOTAL_KEY = 'dl:umbrae:total';
const DAY_KEY_PREFIX = 'dl:umbrae:';
const DAY_TTL_SECONDS = 400 * 24 * 60 * 60;

function todayKey(now = new Date()) {
  return DAY_KEY_PREFIX + now.toISOString().slice(0, 10);
}

function asCount(raw) {
  const n = Number.parseInt(raw ?? '0', 10);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

async function bumpCounters(env) {
  const dayKey = todayKey();
  const [totalRaw, dayRaw] = await Promise.all([
    env.DL_KV.get(TOTAL_KEY),
    env.DL_KV.get(dayKey),
  ]);
  await Promise.all([
    env.DL_KV.put(TOTAL_KEY, String(asCount(totalRaw) + 1)),
    env.DL_KV.put(dayKey, String(asCount(dayRaw) + 1), { expirationTtl: DAY_TTL_SECONDS }),
  ]);
}

export async function onRequest(context) {
  const { request, env } = context;

  // Serve exactly what the static asset layer would have served.
  const response = await env.ASSETS.fetch(request);

  // One count per real download: skip HEAD, skip range requests (a resumable
  // download would otherwise be counted more than once), skip anything failed.
  const isCountable =
    request.method === 'GET' &&
    !request.headers.get('range') &&
    response.status === 200 &&
    env.DL_KV;

  if (isCountable) {
    context.waitUntil(bumpCounters(env).catch(() => {}));
  }

  return response;
}

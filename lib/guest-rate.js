const globalStore = globalThis.__nexoraGuestRate || new Map();
globalThis.__nexoraGuestRate = globalStore;

export function getRequestIp(request) {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local"
  );
}

export function guestRate(request, kind = "chat") {
  const ip = getRequestIp(request);
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const max = kind === "image" ? 2 : 12;
  const key = `${kind}:${ip}`;
  const old = globalStore.get(key);

  if (!old || now - old.startedAt > windowMs) {
    globalStore.set(key, { count: 1, startedAt: now });
    return { allowed: true, remaining: max - 1 };
  }

  old.count += 1;
  globalStore.set(key, old);

  return {
    allowed: old.count <= max,
    remaining: Math.max(0, max - old.count)
  };
}

export function delay(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason ?? new DOMException("Операцію скасовано", "AbortError"));
      return;
    }
    let settled = false;
    const cleanup = () => signal?.removeEventListener("abort", onAbort);
    const finish = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve();
    };
    const onAbort = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      cleanup();
      reject(signal?.reason ?? new DOMException("Операцію скасовано", "AbortError"));
    };
    const timer = setTimeout(finish, Math.max(0, ms));
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

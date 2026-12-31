import { HttpError, NetworkError, isTimeoutError } from "./errors.js";
export interface RetryOptions { attempts?: number; baseDelayMs?: number; random?: () => number; signal?: AbortSignal; }
export function isRetryable(error: unknown): boolean { return error instanceof NetworkError || (error instanceof HttpError && (error.status === 429 || error.status >= 500)) || isTimeoutError(error); }
export function backoffDelay(attempt: number, baseDelayMs = 500, random = Math.random): number { return baseDelayMs * 2 ** Math.max(0, attempt - 1) + random() * baseDelayMs; }
function wait(ms: number, signal?: AbortSignal): Promise<void> {
 if (signal?.aborted) return Promise.reject(signal.reason ?? new DOMException("Операцію скасовано", "AbortError"));
 return new Promise((resolve, reject) => { const timer = setTimeout(() => { signal?.removeEventListener("abort", onAbort); resolve(); }, ms); const onAbort = () => { clearTimeout(timer); reject(signal?.reason ?? new DOMException("Операцію скасовано", "AbortError")); }; signal?.addEventListener("abort", onAbort, { once: true }); });
}
export async function retry<T>(operation: (attempt: number) => Promise<T>, options: RetryOptions = {}): Promise<T> {
 const attempts = Math.min(3, Math.max(1, options.attempts ?? 3)); const base = options.baseDelayMs ?? 500; const random = options.random ?? Math.random;
 for (let attempt = 1; attempt <= attempts; attempt += 1) {
  if (options.signal?.aborted) throw options.signal.reason ?? new DOMException("Операцію скасовано", "AbortError");
  try { return await operation(attempt); } catch (error: unknown) { if (attempt >= attempts || !isRetryable(error)) throw error; await wait(backoffDelay(attempt, base, random), options.signal); }
 }
 throw new Error("Недосяжний стан повтору");
}

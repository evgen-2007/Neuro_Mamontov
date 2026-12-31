export interface LatestRequest {
  run<T>(operation: (signal: AbortSignal) => Promise<T>): Promise<T>;
  cancel(): void;
}

export function createLatestRequest(): LatestRequest {
  let controller: AbortController | null = null;
  return {
    run<T>(operation: (signal: AbortSignal) => Promise<T>): Promise<T> {
      controller?.abort();
      controller = new AbortController();
      return operation(controller.signal);
    },
    cancel(): void {
      controller?.abort();
      controller = null;
    }
  };
}

export async function withTimeout<T>(
  operation: (signal: AbortSignal) => Promise<T>,
  timeoutMs: number,
  parentSignal?: AbortSignal
): Promise<T> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const onParentAbort = (): void => {
    controller.abort(parentSignal?.reason ?? new DOMException("Операцію скасовано", "AbortError"));
  };

  if (parentSignal?.aborted) onParentAbort();
  else parentSignal?.addEventListener("abort", onParentAbort, { once: true });

  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      const error = new DOMException("Час очікування запиту вичерпано", "TimeoutError");
      controller.abort(error);
      reject(error);
    }, timeoutMs);
  });

  try {
    return await Promise.race([operation(controller.signal), timeout]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
    parentSignal?.removeEventListener("abort", onParentAbort);
  }
}

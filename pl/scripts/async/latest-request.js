export function createLatestRequest() {
  let controller = null;
  return {
    run(operation) {
      controller?.abort();
      controller = new AbortController();
      return operation(controller.signal);
    },
    cancel() {
      controller?.abort();
      controller = null;
    }
  };
}
export async function withTimeout(operation, timeoutMs, parentSignal) {
  const controller = new AbortController();
  let timer;
  const onParentAbort = () => controller.abort(
    parentSignal?.reason ?? new DOMException("Operacja odwołana", "AbortError")
  );
  if (parentSignal?.aborted) onParentAbort();
  else parentSignal?.addEventListener("abort", onParentAbort, { once: true });
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const error = new DOMException("Przekroczenie czasu", "TimeoutError");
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

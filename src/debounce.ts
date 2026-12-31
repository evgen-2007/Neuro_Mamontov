export function debounce(callback: () => void, waitMs: number): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return (): void => {
    if (timer !== undefined) clearTimeout(timer);
    timer = setTimeout(callback, waitMs);
  };
}

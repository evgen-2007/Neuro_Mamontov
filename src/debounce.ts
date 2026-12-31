export function debounce<T extends (...args: never[]) => void>(callback: T, waitMs: number): T {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return ((...args: never[]) => {
    if (timer !== undefined) clearTimeout(timer);
    timer = setTimeout(() => callback(...args), waitMs);
  }) as T;
}

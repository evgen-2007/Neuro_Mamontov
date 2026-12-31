export function debounce(callback, waitMs) {
  let timer;
  return (...args) => {
    if (timer !== undefined) clearTimeout(timer);
    timer = setTimeout(() => callback(...args), waitMs);
  };
}

export function debounce(callback, waitMs) {
  let timer;
  return () => { if (timer !== undefined) clearTimeout(timer); timer = setTimeout(callback, waitMs); };
}

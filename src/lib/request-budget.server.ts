// Per-process protection. Deployments with multiple instances also need an edge rate limit.
export function createRequestBudget(
  maxRequests: number,
  windowMs: number,
  maxConcurrent: number,
  now = Date.now,
) {
  let start = now();
  let count = 0;
  let active = 0;
  return function acquire(): (() => void) | null {
    const time = now();
    if (time - start >= windowMs) {
      start = time;
      count = 0;
    }
    if (count >= maxRequests || active >= maxConcurrent) return null;
    count++;
    active++;
    let released = false;
    return () => {
      if (!released) {
        released = true;
        active--;
      }
    };
  };
}

export const acquireModelRequest = createRequestBudget(30, 60_000, 3);

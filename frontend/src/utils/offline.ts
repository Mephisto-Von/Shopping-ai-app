type OfflineAction = {
  id: string;
  type: string;
  payload: unknown;
  timestamp: number;
};

export function checkOnlineStatus(): boolean {
  return navigator.onLine;
}

export function cacheApiResponse(url: string, data: unknown): void {
  try {
    const cache = {
      data,
      timestamp: Date.now(),
    };
    localStorage.setItem(`api_cache_${url}`, JSON.stringify(cache));
  } catch {
    // storage full
  }
}

export function getCachedResponse<T>(url: string): T | null {
  try {
    const raw = localStorage.getItem(`api_cache_${url}`);
    if (!raw) return null;
    const cache = JSON.parse(raw);
    const age = Date.now() - cache.timestamp;
    if (age > 1000 * 60 * 30) {
      localStorage.removeItem(`api_cache_${url}`);
      return null;
    }
    return cache.data as T;
  } catch {
    return null;
  }
}

export function queueOfflineAction(action: Omit<OfflineAction, "id" | "timestamp">): void {
  const queue: OfflineAction[] = JSON.parse(localStorage.getItem("offline_queue") || "[]");
  queue.push({
    ...action,
    id: `${Date.now()}_${Math.random().toString(36).slice(2)}`,
    timestamp: Date.now(),
  });
  localStorage.setItem("offline_queue", JSON.stringify(queue));
}

export function getOfflineQueue(): OfflineAction[] {
  try {
    return JSON.parse(localStorage.getItem("offline_queue") || "[]");
  } catch {
    return [];
  }
}

export function clearOfflineQueue(): void {
  localStorage.removeItem("offline_queue");
}

export function processOfflineQueue(): Promise<void> {
  const queue = getOfflineQueue();
  if (queue.length === 0) return Promise.resolve();
  return Promise.all(
    queue.map(async (action) => {
      try {
        await fetch(`/api/${action.type}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(action.payload),
        });
      } catch {
        // keep in queue
      }
    })
  ).then(() => {
    clearOfflineQueue();
  });
}

window.addEventListener("online", () => {
  processOfflineQueue();
});

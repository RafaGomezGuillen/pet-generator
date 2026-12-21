import { useEffect, useState } from "react";

type LoadGallery = (count: number, signal: AbortSignal) => Promise<string[]>;

export function useGallery(load: LoadGallery) {
  const [count, setCount] = useState(2);
  const [request, setRequest] = useState({ count: 2 });
  const [failed, setFailed] = useState(false);
  const [items, setItems] = useState<{ key: string; url: string }[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    load(request.count, signal)
      .then((urls) => {
        if (signal.aborted) return;
        setFailed(urls.length === 0);
        // A random API can return the same image more than once.
        const occurrences = new Map<string, number>();
        setItems(
          urls.map((url) => {
            const occurrence = (occurrences.get(url) ?? 0) + 1;
            occurrences.set(url, occurrence);
            return { key: `${url}#${occurrence}`, url };
          })
        );
      })
      .catch(() => {
        if (!signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [load, request]);

  function changeCount(event: CustomEvent<{ value?: string | null }>) {
    const value = Number.parseInt(event.detail.value ?? "", 10);
    if (value >= 1 && value <= 10) setCount(value);
  }

  return {
    count,
    items,
    failed,
    changeCount,
    generate: () => setRequest({ count }),
  };
}

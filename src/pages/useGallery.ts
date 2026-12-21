import { useMemo, useState } from "react";
import {
  classify,
  PartialResults,
  useRead,
  type Service,
} from "../api/recovery";

type LoadGallery = (count: number, signal: AbortSignal) => Promise<string[]>;

export function batch(
  fetchOne: (signal: AbortSignal) => Promise<string>,
): LoadGallery {
  return async (count, signal) => {
    const results = await Promise.allSettled(
      Array.from({ length: count }, () => fetchOne(signal)),
    );
    const urls = results.flatMap((result) =>
      result.status === "fulfilled" ? [result.value] : [],
    );
    const errors = results.flatMap((result) =>
      result.status === "rejected" ? [result.reason] : [],
    );
    if (errors.length) {
      const reason = errors.sort(
        (a, b) => (classify(b).until ?? 0) - (classify(a).until ?? 0),
      )[0];
      throw new PartialResults(urls, reason);
    }
    return urls;
  };
}

export function useGallery(load: LoadGallery, service: Service = "Cataas") {
  const [count, setCount] = useState(2);
  const [input, setInput] = useState("2");
  const [request, setRequest] = useState({ count: 2 });
  const [partial, setPartial] = useState<string[]>([]);
  const read = useMemo(() => {
    let received: string[] = [];
    return async (signal: AbortSignal) => {
      try {
        const next = await load(request.count - received.length, signal);
        return [...received, ...next];
      } catch (error) {
        if (
          !signal.aborted &&
          error instanceof PartialResults &&
          error.urls.length
        ) {
          received = [...received, ...error.urls];
          setPartial(received);
        }
        throw error;
      }
    };
  }, [load, request]);
  const state = useRead(service, read);
  const urls = partial.length && state.failure ? partial : (state.data ?? []);

  // Slots persist between draws so failed files can retain the previous preview.
  const items = urls.map((url, position) => ({ key: "slot-" + position, url }));
  function changeCount(event: CustomEvent<{ value?: string | null }>) {
    const value = event.detail.value ?? "";
    setInput(value);
    if (/^(?:[1-9]|10)$/.test(value)) setCount(Number(value));
  }
  return {
    count,
    items,
    failed: !!state.failure,
    changeCount,
    state,
    input,
    partial: !!partial.length && !!state.failure,
    generate: () => {
      setPartial([]);
      setRequest({ count });
      setInput(String(count));
    },
  };
}

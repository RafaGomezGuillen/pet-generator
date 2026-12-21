import axios from "axios";
import { use, useEffect, useRef, useState } from "react";
import { useIonViewWillEnter, useIonViewWillLeave } from "@ionic/react";
import { OnlineContext } from "./status";

export type Service = "Cataas" | "Dog API" | "Random.dog";
export type Failure = { message: string; transient: boolean; until?: number };
const limitedUntil = new Map<Service, number>();

export function retryAfter(value: unknown, now = Date.now()) {
  if (typeof value !== "string" || !value.trim()) return;
  const target = /^\d+$/.test(value)
    ? now + Number(value) * 1000
    : Date.parse(value);
  if (Number.isFinite(target) && target > now) return target;
}

export function classify(error: unknown): Failure {
  if (!axios.isAxiosError(error))
    return {
      message: "The response was incomplete or unreadable.",
      transient: true,
    };
  const status = error.response?.status;
  const until = retryAfter(error.response?.headers["retry-after"]);
  if (status === 401 || status === 403)
    return { message: "Access was denied for this request.", transient: false };
  if (status === 429)
    return {
      message: "Too many requests. Please wait a moment.",
      transient: true,
      until,
    };
  if (
    status === 408 ||
    ["ECONNABORTED", "ETIMEDOUT"].includes(error.code ?? "")
  )
    return { message: "The request timed out.", transient: true, until };
  if (status === 503)
    return {
      message: "The service is temporarily unavailable.",
      transient: true,
      until,
    };
  if (status && status >= 500)
    return {
      message: "The server couldn’t complete the request.",
      transient: true,
      until,
    };
  if (status)
    return {
      message:
        status === 404
          ? "This resource wasn’t found."
          : "Please check your selection and try again.",
      transient: false,
    };
  return { message: "Couldn’t connect to the service.", transient: true };
}

export class PartialResults extends Error {
  constructor(
    readonly urls: string[],
    readonly reason: unknown,
  ) {
    super("Incomplete gallery");
  }
}

// Each instance owns a single cancellable read. Only an explicit server cooldown
// spans operations, so a failed breed list never marks every dog photo offline.
export function useRead<T>(
  service: Service,
  read: (signal: AbortSignal) => Promise<T>,
  version = 0,
) {
  const online = use(OnlineContext);
  const [visible, setVisible] = useState(true);
  useIonViewWillLeave(() => setVisible(false), []);
  useIonViewWillEnter(() => setVisible(true), []);
  const [data, setData] = useState<T>();
  const [failure, setFailure] = useState<Failure>();
  const [pending, setPending] = useState(true);
  const [retrying, setRetrying] = useState(false);
  const [revision, setRevision] = useState(0);
  const lastRef = useRef<{
    read: typeof read;
    revision: number;
    version: number;
  } | null>(null);

  useEffect(() => {
    if (
      !online ||
      !visible ||
      (lastRef.current?.read === read &&
        lastRef.current.revision === revision &&
        lastRef.current.version === version)
    )
      return;
    const controller = new AbortController();
    const { signal } = controller;
    let timer: number | undefined;
    let attempts = 0;
    async function run() {
      const until = limitedUntil.get(service) ?? 0;
      if (until > Date.now()) {
        setFailure((current) =>
          current?.until === until
            ? current
            : {
                message: "Waiting for the service to accept requests.",
                transient: true,
                until,
              },
        );
        setPending(false);
        setRetrying(true);
        timer = window.setTimeout(
          run,
          Math.min(until - Date.now(), 2147483647),
        );
        return;
      }
      setPending(true);
      try {
        const next = await read(signal);
        if (signal.aborted) return;
        lastRef.current = { read, revision, version };
        setData(next);
        setFailure(undefined);
        setRetrying(false);
      } catch (error) {
        if (signal.aborted) return;
        const issue = classify(
          error instanceof PartialResults ? error.reason : error,
        );
        if (issue.until)
          limitedUntil.set(
            service,
            Math.max(issue.until, limitedUntil.get(service) ?? 0),
          );
        setFailure(issue);
        const again = issue.transient && attempts < 3;
        setRetrying(again);
        if (again) {
          const delay = 1500 * 2 ** attempts++ * (1 + Math.random() * 0.4);
          timer = window.setTimeout(run, delay);
        } else if (issue.until) {
          timer = window.setTimeout(
            () => setFailure({ ...issue, until: undefined }),
            Math.min(issue.until - Date.now(), 2147483647),
          );
        }
      } finally {
        if (!signal.aborted) setPending(false);
      }
    }
    void run();
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [online, visible, read, revision, service, version]);
  return {
    data,
    failure,
    service,
    pending: pending && online,
    retrying,
    online,
    retry: () => setRevision((value) => value + 1),
    disabled: !online || pending || Boolean(failure?.until),
  };
}

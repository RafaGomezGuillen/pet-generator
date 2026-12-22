import { Network } from "@capacitor/network";
import { useEffect, useState, createContext, use, type ReactNode } from "react";
import { IonIcon } from "@ionic/react";
import type { useRead } from "./recovery";
import { alertCircleOutline, cloudOfflineOutline } from "ionicons/icons";

export const OnlineContext = createContext(true);
export function NetworkProvider({ children }: { children: ReactNode }) {
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    let active = true;
    const update = ({ connected }: { connected: boolean }) => {
      if (active) setOnline(connected);
    };
    const listener = Network.addListener?.("networkStatusChange", update);

    Network.getStatus()
      .then(update)
      .catch(() => update({ connected: navigator.onLine }));

    return () => {
      active = false;
      void listener?.then((handle) => handle.remove());
    };
  }, []);
  return <OnlineContext value={online}>{children}</OnlineContext>;
}
export function OfflineBanner() {
  const online = use(OnlineContext);

  return online ? null : (
    <div role="status" className="notice">
      <IonIcon icon={cloudOfflineOutline} aria-hidden="true" />
      <div>
        <strong>No internet connection</strong>
        <p>Previous results may be outdated. Reconnect to load new media.</p>
      </div>
      <a href="/pet-generator">Restart</a>
    </div>
  );
}

export function Problem({
  state,
  subject,
  stale = state.data !== undefined,
}: {
  state: ReturnType<typeof useRead>;
  subject: string;
  stale?: boolean;
}) {
  if (!state.online || !state.failure) return null;

  return (
    <div className="notice" role="status">
      <IonIcon aria-hidden="true" icon={alertCircleOutline} />
      <div>
        <strong>
          {state.service} · {subject}
        </strong>
        <p>
          {state.failure.message}{" "}
          {stale && "Previous results may be outdated. "}{" "}
          {state.retrying && "Retrying automatically."}
        </p>
      </div>
      <button type="button" disabled={state.disabled} onClick={state.retry}>
        Retry
      </button>
    </div>
  );
}

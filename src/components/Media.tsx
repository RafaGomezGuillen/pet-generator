import { mediaFile } from "../api/file";
import {
  useCallback,
  useEffect,
  useState,
  useRef,
  type CSSProperties,
} from "react";
import { IonIcon, useIonViewWillLeave } from "@ionic/react";

import { openOutline, eyeOffOutline, playCircleOutline } from "ionicons/icons";
import { Icon } from "./catalog";
import { Problem } from "../api/status";
import { useRead, type Service } from "../api/recovery";

export function Skeleton({ label = "Loading photo…" }: { label?: string }) {
  return (
    <div className="skeleton" role="status">
      <Icon name="image" />
      {label}
    </div>
  );
}

export function Media({
  url,
  service,
  label,
  video = false,
  version = 0,
}: {
  url: string;
  service: Service;
  label: string;
  video?: boolean;
  version?: number;
}) {
  const load = useCallback(
    async (signal: AbortSignal) => {
      const { blob, ratio } = await mediaFile(url, video, signal);
      return { blob, ratio, label, src: URL.createObjectURL(blob) };
    },
    [url, video, label],
  );
  const state = useRead(service, load, version);
  const { data } = state;
  const src = data?.src;
  const [broken, setBroken] = useState<string>();
  const playerRef = useRef<HTMLVideoElement>(null);
  useIonViewWillLeave(() => playerRef.current?.pause(), []);
  const [reduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [animate, setAnimate] = useState(!reduced);
  const gif = data?.blob.type === "image/gif";
  useEffect(
    () => () => {
      if (src) URL.revokeObjectURL(src);
    },
    [src],
  );

  return (
    <div
      className="media"
      style={
        data ? ({ "--media-ratio": data.ratio } as CSSProperties) : undefined
      }
    >
      <Problem state={state} subject={label} />
      {state.pending && src && (
        <span className="refreshing" role="status">
          Updating {label}…
        </span>
      )}
      {broken && broken === src && (
        <div className="notice compact" role="status">
          <span>This file can’t be played.</span>
          <button disabled={state.disabled} onClick={state.retry}>
            Retry
          </button>
        </div>
      )}
      {!src && !state.failure && state.online && (
        <Skeleton label={"Loading " + label + "…"} />
      )}
      {src && data && (
        <>
          <div className="frame" aria-busy={state.pending}>
            {video ? (
              <video
                ref={playerRef}
                src={src}
                aria-label={label}
                playsInline
                controls
                autoPlay={!reduced}
                onError={() => setBroken(src)}
              />
            ) : gif && !animate ? (
              <button className="reveal" onClick={() => setAnimate(true)}>
                <IonIcon aria-hidden="true" icon={playCircleOutline} />
                Show {label}
              </button>
            ) : (
              <img src={src} alt={data.label} onError={() => setBroken(src)} />
            )}
          </div>
          {/* A new request to a random endpoint can return a different file. */}
          <div className="media-actions">
            <a
              href={src}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={"Source for " + data.label + " (opens in a new tab)"}
            >
              <IonIcon icon={openOutline} aria-hidden="true" />
              Source
            </a>
            {gif && animate && (
              <button
                aria-label={"Hide GIF · " + data.label}
                onClick={() => setAnimate(false)}
              >
                <IonIcon icon={eyeOffOutline} aria-hidden="true" />
                Hide GIF
              </button>
            )}
            <a
              href={src}
              download={data.label + "." + data.blob.type.split("/")[1]}
              aria-label={"Download " + data.label}
            >
              <Icon name="download" />
              Download
            </a>
          </div>
        </>
      )}
    </div>
  );
}

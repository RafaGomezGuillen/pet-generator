import { mediaFile } from "../api/file";
import { useCallback, useEffect, useState, useRef } from "react";
import { useIonViewWillLeave } from "@ionic/react";

import { Icon } from "./catalog";
import { Problem } from "../api/status";
import { useRead, type Service } from "../api/recovery";

export function Skeleton() {
  return <div className="skeleton" aria-hidden="true" />;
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
      const blob = await mediaFile(url, video, signal);
      return { blob, label, url, src: URL.createObjectURL(blob) };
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
    <div className="media">
      <Problem state={state} subject={label} />
      {state.pending && (
        <span className={src ? "refreshing" : "sr-only"} role="status">
          {src ? "Updating" : "Loading"} {label}…
        </span>
      )}
      {broken && broken === src && (
        <div className="notice" role="status">
          This file can’t be played.
          <button disabled={state.disabled} onClick={state.retry}>
            Retry
          </button>
        </div>
      )}
      {!src && !state.failure && state.online && <Skeleton />}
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
                Show {label}
              </button>
            ) : (
              <img src={src} alt={data.label} onError={() => setBroken(src)} />
            )}
          </div>
          <div className="media-actions">
            <a
              href={data.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={"Open original " + data.label}
            >
              Open original
            </a>
            {gif && animate && (
              <button onClick={() => setAnimate(false)}>Hide GIF</button>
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

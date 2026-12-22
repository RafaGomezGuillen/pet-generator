import { IonButton, IonInput, IonSpinner } from "@ionic/react";
import { use, useId, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Shell } from "./Shell";
import { home, Icon, type Pet } from "./catalog";
import { OnlineContext, Problem } from "../api/status";
import type { Service } from "../api/recovery";
import { useGallery } from "../pages/useGallery";
import { Media, Skeleton } from "./Media";
import "./Generator.css";

export function Generator({
  pet,
  layout = "editor",
  title,
  children,
}: {
  pet: Pet;
  title: string;
  layout?: "gallery" | "editor" | "video";
  children: ReactNode;
}) {
  return (
    <Shell
      layout={layout}
      back={
        <Link className="back" to={home} aria-label="All generators">
          <Icon name="arrow" />
        </Link>
      }
      title={
        <>
          <span className={"pet-thumb " + pet}>
            <img
              alt=""
              onError={({ currentTarget }) => {
                currentTarget.hidden = true;
              }}
              src={import.meta.env.BASE_URL + "pets/" + pet + ".webp"}
            />
          </span>
          {title}
        </>
      }
    >
      {children}
    </Shell>
  );
}

export function Generate({
  children,
  pending,
  disabled,
}: {
  children: ReactNode;
  pending?: boolean;
  disabled?: boolean;
}) {
  const online = use(OnlineContext);

  return (
    <IonButton
      className="action"
      type="submit"
      disabled={!online || disabled || pending}
    >
      {pending ? (
        <IonSpinner name="crescent" aria-label="Loading" />
      ) : (
        <Icon name="shuffle" />
      )}
      {children}
    </IonButton>
  );
}

export function Caption({
  text,
  onChange,
}: {
  text: string;
  onChange: (text: string) => void;
}) {
  const privacyId = useId();

  return (
    <div className="caption">
      <IonInput
        className="field"
        label="Image text"
        labelPlacement="stacked"
        placeholder="Enter a caption"
        value={text}
        onIonInput={(e) => onChange(e.detail.value ?? "")}
        enterkeyhint="go"
        aria-describedby={privacyId}
      />
      <small id={privacyId}>
        Your caption is sent to Cataas in the image URL.
      </small>
    </div>
  );
}

export function Gallery({
  pet,
  load,
  gif = false,
}: {
  pet: Pet;
  load: Parameters<typeof useGallery>[0];
  gif?: boolean;
}) {
  const service: Service =
    pet === "cat" ? "Cataas" : gif ? "Random.dog" : "Dog API";
  const { input, changeCount, count, state, items, generate, partial } =
    useGallery(load, service);
  const errorId = useId();
  const valid = input === String(count);
  const unit = gif ? "GIF" : "image";
  const label = pet === "cat" ? "Cat" : "Dog";

  function step(delta: number) {
    changeCount(
      new CustomEvent("ionInput", { detail: { value: String(count + delta) } }),
    );
  }

  return (
    <Generator layout="gallery" pet={pet} title={label + " " + unit + "s"}>
      <form
        className="controls gallery-controls"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid && !state.disabled) generate();
        }}
      >
        <div className="quantity">
          <div className="stepper">
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={count <= 1}
              onClick={() => step(-1)}
            >
              −
            </button>
            <IonInput
              type="number"
              inputmode="numeric"
              min={1}
              max={10}
              value={input}
              aria-label={"Number of " + unit + "s (1 to 10)"}
              aria-invalid={!valid}
              aria-describedby={valid ? undefined : errorId}
              onIonInput={changeCount}
            />
            <button
              type="button"
              aria-label="Increase quantity"
              disabled={count >= 10}
              onClick={() => step(1)}
            >
              +
            </button>
          </div>
          {!valid && (
            <small role="alert" id={errorId}>
              Enter a whole number from 1 to 10.
            </small>
          )}
        </div>
        <Generate pending={state.pending} disabled={!valid || state.disabled}>
          Generate {unit}
          {count !== 1 ? "s" : ""}
        </Generate>
      </form>
      <Problem
        state={state}
        subject={
          partial ? "Some results are missing" : label + " " + unit + "s"
        }
        stale={!partial && !!items.length}
      />
      <h2 className="sr-only">Results</h2>
      <span className="sr-only" role="status">
        {state.pending ? (items.length ? "Updating…" : "Loading…") : ""}
      </span>
      <div className={"results " + pet + "-generator-img-container"}>
        {!items.length && state.pending && (
          <Skeleton
            label={"Loading " + label.toLowerCase() + " " + unit + "s…"}
          />
        )}
        {items.map(({ url, key }, i) => (
          <Media
            key={key}
            url={url}
            service={service}
            label={label + " " + unit + " " + (i + 1)}
          />
        ))}
      </div>
      {state.data?.length === 0 && !state.pending && !state.failure && (
        <p className="empty" role="status">
          No {unit}s available. Try generating again later.
        </p>
      )}
    </Generator>
  );
}

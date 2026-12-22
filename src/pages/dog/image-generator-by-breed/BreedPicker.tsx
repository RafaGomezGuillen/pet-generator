import { useState, useId } from "react";
import { IonIcon } from "@ionic/react";
import {
  searchOutline,
  chevronDownOutline,
  checkmarkOutline,
} from "ionicons/icons";
import { Sheet } from "../../../components/Sheet";

export function BreedPicker({
  breeds,
  breed,
  pending,
  onChange,
}: {
  breeds: string[];
  breed: string;
  pending: boolean;
  onChange: (breed: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(breed);
  const [query, setQuery] = useState("");
  const groupId = useId();
  const list = breeds.filter((item) =>
    item.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <button
        className="breed-open"
        type="button"
        aria-haspopup="dialog"
        disabled={!breeds.length}
        onClick={() => {
          setDraft(breed);
          setQuery("");
          setOpen(true);
        }}
      >
        <span>Dog breed</span>
        <strong>{!breeds.length && pending ? "Loading breeds…" : breed}</strong>
        <IonIcon aria-hidden="true" icon={chevronDownOutline} />
      </button>
      <Sheet
        title="Choose a breed"
        open={open}
        close={() => setOpen(false)}
        confirm={() => {
          onChange(draft);
          setOpen(false);
        }}
        action="Apply breed"
        disabled={!list.includes(draft)}
      >
        <label className="breed-search">
          <IonIcon icon={searchOutline} aria-hidden="true" />
          <input
            type="search"
            aria-label="Search breeds"
            placeholder="Search breeds"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div
          className="breed-list"
          role="radiogroup"
          aria-label="Dog breeds"
          key={query}
        >
          {list.map((item) => (
            <label
              key={item}
              className={
                draft === item ? "breed-option selected" : "breed-option"
              }
            >
              <input
                type="radio"
                name={groupId}
                value={item}
                checked={draft === item}
                onChange={() => setDraft(item)}
              />
              {item}
              {draft === item && (
                <IonIcon aria-hidden="true" icon={checkmarkOutline} />
              )}
            </label>
          ))}
          {!list.length && (
            <p role="status">No matching breeds. Try another spelling.</p>
          )}
        </div>
      </Sheet>
    </>
  );
}

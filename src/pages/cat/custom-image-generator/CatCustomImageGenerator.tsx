import { useState } from "react";
import {
  IonButton,
  IonModal,
  IonPicker,
  IonPickerColumn,
  IonPickerColumnOption,
} from "@ionic/react";
import { Caption, Generate, Generator } from "../../../components/Generator";
import { Media } from "../../../components/Media";
import { Icon } from "../../../components/catalog";
import { captionPath } from "../../../api/cat/cat";

const columns = [
  {
    name: "size",
    options: [
      { text: "Original", value: "type=square&" },
      { text: "Medium", value: "type=medium&" },
      { text: "Small", value: "type=small&" },
      { text: "Tiny", value: "type=xsmall&" },
    ],
  },
  {
    name: "filter",
    options: [
      { text: "No filter", value: "" },
      { text: "Mono", value: "filter=mono&" },
      { text: "Negative", value: "filter=negate&" },
      { text: "Custom", value: "filter=custom&" },
    ],
  },
  {
    name: "type",
    options: [
      { text: "Image", value: "?" },
      { text: "GIF", value: "/gif?" },
    ],
  },
  {
    name: "fit",
    options: [
      { text: "No fit", value: "" },
      { text: "Cover", value: "fit=cover&" },
      { text: "Fill", value: "fit=fill&" },
      { text: "Inside", value: "fit=inside&" },
      { text: "Outside", value: "fit=outside&" },
    ],
  },
  {
    name: "position",
    options: [
      { text: "Center", value: "position=center" },
      { text: "Top", value: "position=top" },
      { text: "Right top", value: "position=right top" },
      { text: "Right", value: "position=right" },
      { text: "Right bottom", value: "position=right bottom" },
      { text: "Bottom", value: "position=bottom" },
      { text: "Left bottom", value: "position=left bottom" },
      { text: "Left", value: "position=left" },
      { text: "Left top", value: "position=left top" },
    ],
  },
] as const;

const initial = { size: "", filter: "", type: "", fit: "", position: "" };
const defaults = {
  ...initial,
  size: "type=square&",
  type: "?",
  position: "position=center",
};

function describe(name: keyof typeof initial, value: string) {
  const column = columns.find((c) => c.name === name);
  return (
    column?.options.find((option) => option.value === value)?.text ?? "Default"
  );
}
export default function CatCustomImageGenerator() {
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [draft, setDraft] = useState(defaults);
  const [selected, setSelected] = useState(initial);
  const [generated, setGenerated] = useState({
    ...initial,
    text: "",
    version: 0,
  });
  function imageUrl({
    type,
    text,
    size,
    filter,
    fit,
    position,
  }: typeof generated) {
    const path = type.replace("?", "") + captionPath(text);
    const query = size + filter + fit + position;
    return "https://cataas.com/cat" + path + (query || text ? "?" + query : "");
  }

  const url = imageUrl(generated);
  return (
    <Generator
      pet="cat"
      title="Custom cat image"
      hint="Set the size, filter and framing of a photo or GIF."
    >
      <form
        className="controls custom"
        onSubmit={(e) => {
          e.preventDefault();
          setGenerated({
            ...selected,
            text: inputText,
            version: generated.version + 1,
          });
        }}
      >
        <Caption text={inputText} onChange={setInputText} />
        <IonButton
          id="open-picker"
          fill="outline"
          onClick={() => {
            setDraft(selected.type ? selected : defaults);
            setPickerOpen(true);
          }}
        >
          <Icon name="settings" />
          Custom properties
        </IonButton>
        <Generate>
          Generate {selected.type === "/gif?" ? "GIF" : "image"}
        </Generate>
        {selected.type && (
          <small className="summary">
            {columns
              .map(({ name }) => describe(name, selected[name]))
              .join(" · ")}
          </small>
        )}
      </form>
      <div className="single cat-generator-img-container">
        <Media
          service="Cataas"
          label="Custom cat"
          url={url}
          version={generated.version}
        />
        <IonButton fill="clear" onClick={() => setIsOpen(true)}>
          Selected inputs
        </IonButton>
      </div>
      <IonModal
        className="sheet cat-picker"
        aria-label="Custom properties"
        isOpen={pickerOpen}
        onDidDismiss={() => setPickerOpen(false)}
      >
        <div className="sheet-body">
          <div className="sheet-heading">
            <h2>Custom properties</h2>
          </div>
          <div className="column-titles">
            {columns.map(({ name }) => (
              <span key={name}>{name}</span>
            ))}
          </div>
          <IonPicker>
            {columns.map(({ name, options }) => (
              <IonPickerColumn
                key={name}
                aria-label={name}
                value={draft[name]}
                onIonChange={({ detail }) => {
                  const value = detail.value;
                  if (typeof value === "string")
                    setDraft((current) => ({ ...current, [name]: value }));
                }}
              >
                {options.map(({ text, value }) => (
                  <IonPickerColumnOption key={text} value={value}>
                    {text}
                  </IonPickerColumnOption>
                ))}
              </IonPickerColumn>
            ))}
          </IonPicker>
          <div className="sheet-actions">
            <IonButton fill="clear" onClick={() => setPickerOpen(false)}>
              Cancel
            </IonButton>
            <IonButton
              className="action"
              onClick={() => {
                setSelected(draft);
                setPickerOpen(false);
              }}
            >
              Confirm
            </IonButton>
          </div>
        </div>
      </IonModal>
      <IonModal
        className="sheet"
        aria-label="Selected inputs"
        isOpen={isOpen}
        onDidDismiss={() => setIsOpen(false)}
      >
        <div className="sheet-body">
          <div className="sheet-heading">
            <h2>Selected inputs</h2>
            <IonButton fill="clear" onClick={() => setIsOpen(false)}>
              Close
            </IonButton>
          </div>
          <dl>
            <div>
              <dt>Text</dt>
              <dd>{generated.text || "None"}</dd>
            </div>
            {columns.map(({ name }) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{describe(name, generated[name])}</dd>
              </div>
            ))}
          </dl>
        </div>
      </IonModal>
    </Generator>
  );
}

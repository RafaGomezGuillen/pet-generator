import React, { useState } from "react";
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonMenuButton,
  InputChangeEventDetail,
  IonInput,
  IonButton,
  IonPicker,
  IonPickerColumn,
  IonPickerColumnOption,
  IonItem,
  IonModal,
  IonLabel,
} from "@ionic/react";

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
      { text: "Gif", value: "/gif?" },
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

const CatCustomImageGenerator: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [inputText, setInputText] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [draft, setDraft] = useState(defaults);
  const [selected, setSelected] = useState(initial);
  const [generated, setGenerated] = useState({ ...initial, text: "" });

  const handleInputChange = (event: CustomEvent<InputChangeEventDetail>) => {
    setInputText(event.detail.value ?? "");
  };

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
  const handleSubmit = () => {
    const next = { ...selected, text: inputText };
    if (imageUrl(next) !== url) setIsLoading(true);
    setGenerated(next);
  };

  return (
    <>
      <IonPage>
        <IonHeader>
          <IonToolbar>
            <IonButtons slot="start">
              <IonMenuButton />
            </IonButtons>
            <IonTitle>Custom Image Generator</IonTitle>
          </IonToolbar>
        </IonHeader>

        <IonContent fullscreen className="cat-custom-generator">
          <div className="cat-generator-input">
            <IonInput
              label="Image text:"
              type="text"
              labelPlacement="floating"
              fill="outline"
              placeholder="Enter the text you want"
              value={inputText}
              onIonInput={handleInputChange}
            ></IonInput>
            <br />

            <IonButton
              id="open-picker"
              color="primary"
              onClick={() => {
                setDraft(selected.type ? selected : defaults);
                setPickerOpen(true);
              }}
            >
              Custom properties
            </IonButton>
            <IonModal
              className="cat-picker"
              isOpen={pickerOpen}
              onDidDismiss={() => setPickerOpen(false)}
            >
              <IonToolbar>
                <IonButtons slot="start">
                  <IonButton onClick={() => setPickerOpen(false)}>
                    Cancel
                  </IonButton>
                </IonButtons>
                <IonButtons slot="end">
                  <IonButton
                    onClick={() => {
                      setSelected(draft);
                      setPickerOpen(false);
                    }}
                  >
                    Confirm
                  </IonButton>
                </IonButtons>
              </IonToolbar>
              <IonPicker>
                {columns.map(({ name, options }) => (
                  <IonPickerColumn
                    key={name}
                    aria-label={name}
                    value={draft[name]}
                    onIonChange={({ detail }) => {
                      const value = detail.value;
                      if (typeof value === "string") {
                        setDraft((current) => ({ ...current, [name]: value }));
                      }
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
            </IonModal>

            <br />
            <br />
            <IonButton onClick={handleSubmit}>Generate Image</IonButton>
          </div>
          <div className="cat-generator-img-container">
            {isLoading && <p>Loading image...</p>}

            <img
              src={url}
              alt="Image does not exists."
              onLoad={() => setIsLoading(false)}
              onError={() => setIsLoading(false)}
            />
            <a href={url}>Download it!</a>

            <IonButton
              expand="block"
              onClick={() => setIsOpen(true)}
              className="cat-custom-generator-selected-input-btn"
              color="warning"
            >
              Selected inputs
            </IonButton>
            <IonModal isOpen={isOpen} onDidDismiss={() => setIsOpen(false)}>
              <IonHeader>
                <IonToolbar>
                  <IonTitle>Selected inputs</IonTitle>
                  <IonButtons slot="end">
                    <IonButton onClick={() => setIsOpen(false)}>
                      Close
                    </IonButton>
                  </IonButtons>
                </IonToolbar>
              </IonHeader>
              <IonContent>
                <IonItem>
                  <IonLabel>
                    <h2>Text</h2>
                    <p>{generated.text ? `/says/${generated.text}?` : ""}</p>
                  </IonLabel>
                </IonItem>
                <IonItem>
                  <IonLabel>
                    <h2>Size</h2>
                    <p>{generated.size}</p>
                  </IonLabel>
                </IonItem>
                <IonItem>
                  <IonLabel>
                    <h2>Filter</h2>
                    <p>{generated.filter}</p>
                  </IonLabel>
                </IonItem>
                <IonItem>
                  <IonLabel>
                    <h2>Type</h2>
                    <p>{selected.type !== "" ? generated.type : "Image"}</p>
                  </IonLabel>
                </IonItem>
                <IonItem>
                  <IonLabel>
                    <h2>Fit</h2>
                    <p>{selected.fit !== "" ? generated.fit : "No fit"}</p>
                  </IonLabel>
                </IonItem>
                <IonItem>
                  <IonLabel>
                    <h2>Position</h2>
                    <p>{generated.position}</p>
                  </IonLabel>
                </IonItem>
              </IonContent>
            </IonModal>
          </div>
        </IonContent>
      </IonPage>
    </>
  );
};

export default CatCustomImageGenerator;

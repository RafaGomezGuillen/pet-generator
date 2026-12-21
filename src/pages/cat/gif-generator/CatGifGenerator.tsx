import React from "react";
import { useGallery } from "../../useGallery";
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonMenuButton,
  IonInput,
  IonButton,
} from "@ionic/react";
import { Cat, catMediaUrl } from "../../../api/cat/cat";

async function loadGallery(count: number, signal: AbortSignal) {
  const responses = await Promise.all(
    Array.from({ length: count }, () => Cat.getRandomGif(signal))
  );
  return responses.map(({ data }) => catMediaUrl(data.id, true));
}

const CatGifGenerator: React.FC = () => {
  const { count, items, failed, changeCount, generate } =
    useGallery(loadGallery);

  return (
    <>
      <IonPage>
        <IonHeader>
          <IonToolbar>
            <IonButtons slot="start">
              <IonMenuButton />
            </IonButtons>
            <IonTitle>Gif Generator</IonTitle>
          </IonToolbar>
        </IonHeader>

        <IonContent fullscreen className="cat-gif-generator">
          <div className="cat-generator-input">
            <IonInput
              label="Number of gifs:"
              type="number"
              labelPlacement="floating"
              fill="outline"
              placeholder="Number between 1 and 10"
              min={1}
              max={10}
              value={String(count)}
              onIonInput={changeCount}
            ></IonInput>
            <br />
            <IonButton onClick={generate}>Generate Gif</IonButton>
          </div>

          {failed && (
            <p role="alert">Could not load images. Please try again.</p>
          )}
          {items.length > 0 && (
            <div className="cat-generator-img-container">
              {items.map(({ key, url }) => (
                <div key={key} className="cat-generator-img">
                  <img src={url} alt="Random cat" />
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    Download it!
                  </a>
                </div>
              ))}
            </div>
          )}
        </IonContent>
      </IonPage>
    </>
  );
};

export default CatGifGenerator;

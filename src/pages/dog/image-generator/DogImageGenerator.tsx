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
import { Dog } from "../../../api/dog/dog";
import "../DogStyles.css";

async function loadGallery(count: number, signal: AbortSignal) {
  const responses = await Promise.all(
    Array.from({ length: count }, () => Dog.getRandomDog(signal))
  );
  return responses.map(({ data }) => data.message);
}

const DogImageGenerator: React.FC = () => {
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
            <IonTitle>Image Generator</IonTitle>
          </IonToolbar>
        </IonHeader>

        <IonContent fullscreen className="dog-image-generator">
          <div className="dog-generator-input">
            <IonInput
              label="Number of images:"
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
            <IonButton onClick={generate}>Generate Image</IonButton>
          </div>

          {failed && (
            <p role="alert">Could not load images. Please try again.</p>
          )}
          {items.length > 0 && (
            <div className="dog-generator-img-container">
              {items.map(({ key, url }) => (
                <React.Fragment key={key}>
                  <img src={url} alt="Random dog" />
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    Download it!
                  </a>
                </React.Fragment>
              ))}
            </div>
          )}
        </IonContent>
      </IonPage>
    </>
  );
};

export default DogImageGenerator;

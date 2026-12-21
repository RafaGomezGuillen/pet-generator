import React, { useEffect, useState } from "react";
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonMenuButton,
  IonItem,
  IonSelect,
  IonSelectOption,
  IonButton,
} from "@ionic/react";
import { Dog } from "../../../api/dog/dog";

const DogImageGeneratorByBreed: React.FC = () => {
  const [dogBreeds, setDogBreeds] = useState<string[]>([]);
  const [request, setRequest] = useState({ breed: "affenpinscher" });
  const [dogImageUrl, setDogImageUrl] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    Dog.getAllBreeds(controller.signal).then((breeds) => {
      if (!controller.signal.aborted) setDogBreeds(breeds);
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    Dog.getRandomDogByBreed(request.breed, controller.signal)
      .then(({ message }) => {
        if (!controller.signal.aborted) setDogImageUrl(message);
      })
      .catch(() => {
        if (!controller.signal.aborted) setDogImageUrl(null);
      });
    return () => controller.abort();
  }, [request]);

  return (
    <>
      <IonPage>
        <IonHeader>
          <IonToolbar>
            <IonButtons slot="start">
              <IonMenuButton />
            </IonButtons>
            <IonTitle>Image Generator By Breed</IonTitle>
          </IonToolbar>
        </IonHeader>

        <IonContent fullscreen className="dog-breed-generator">
          <div className="dog-generator-input">
            <IonItem>
              <IonSelect
                label="Breeds"
                labelPlacement="fixed"
                placeholder="Choose your breed"
                value={request.breed}
                onIonChange={(event) =>
                  setRequest({ breed: event.detail.value })
                }
              >
                {dogBreeds.map((result) => (
                  <IonSelectOption key={result} value={result}>
                    {result}
                  </IonSelectOption>
                ))}
              </IonSelect>
            </IonItem>
            <br />
            <IonButton onClick={() => setRequest({ ...request })}>
              Generate Image by breed
            </IonButton>
          </div>

          <div className="dog-generator-img-container">
            {dogImageUrl && (
              <>
                <img src={dogImageUrl} alt="Random Dog" />
                <a href={dogImageUrl} target="_blank" rel="noopener noreferrer">
                  Download it!
                </a>
              </>
            )}
          </div>
        </IonContent>
      </IonPage>
    </>
  );
};

export default DogImageGeneratorByBreed;

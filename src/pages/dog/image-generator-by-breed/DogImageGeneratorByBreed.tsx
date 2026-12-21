import { useState, useCallback } from "react";
import { IonSelect, IonSelectOption } from "@ionic/react";
import { Dog } from "../../../api/dog/dog";
import { useRead } from "../../../api/recovery";
import { Problem } from "../../../api/status";
import { Generate, Generator } from "../../../components/Generator";
import { Media, Skeleton } from "../../../components/Media";

export default function DogImageGeneratorByBreed() {
  const [breed, setBreed] = useState("affenpinscher");
  const catalog = useRead("Dog API", Dog.getAllBreeds);
  const read = useCallback(
    async (signal: AbortSignal) => ({
      url: (await Dog.getRandomDogByBreed(breed, signal)).message,
      breed,
    }),
    [breed],
  );
  const photo = useRead("Dog API", read);
  return (
    <Generator
      pet="dog"
      title="Dog image by breed"
      hint="Choose a breed to see a photo, then generate another from the same breed."
    >
      <form
        className="controls"
        onSubmit={(e) => {
          e.preventDefault();
          if (!photo.disabled) photo.retry();
        }}
      >
        <IonSelect
          className="field"
          label="Dog breed"
          labelPlacement="stacked"
          value={breed}
          disabled={!catalog.data?.length}
          placeholder={catalog.pending ? "Loading breeds…" : "Choose a breed"}
          onIonChange={(e) => setBreed(e.detail.value)}
        >
          {catalog.data?.map((item) => (
            <IonSelectOption key={item} value={item}>
              {item}
            </IonSelectOption>
          ))}
        </IonSelect>
        <Generate pending={photo.pending} disabled={photo.disabled}>
          Generate image
        </Generate>
      </form>
      <Problem state={catalog} subject="Breed list" />
      {catalog.data?.length === 0 && (
        <div className="notice" role="status">
          No breeds available.
          <button onClick={catalog.retry} disabled={catalog.disabled}>
            Reload
          </button>
        </div>
      )}
      <Problem state={photo} subject="Breed photo" />
      <div className="single dog-generator-img-container">
        {photo.pending && !photo.data && <Skeleton />}
        {photo.data && (
          <Media
            service="Dog API"
            url={photo.data.url}
            label={photo.data.breed + " dog"}
          />
        )}
      </div>
    </Generator>
  );
}

import { useState, useCallback } from "react";
import { BreedPicker } from "./BreedPicker";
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
    <Generator pet="dog" title="Dogs by breed">
      <form
        className="controls"
        onSubmit={(e) => {
          e.preventDefault();
          if (!photo.disabled) photo.retry();
        }}
      >
        <BreedPicker
          breeds={catalog.data ?? []}
          breed={breed}
          pending={catalog.pending}
          onChange={setBreed}
        />
        <Generate pending={photo.pending} disabled={photo.disabled}>
          Generate image
        </Generate>
        <Problem state={catalog} subject="Breed list" />
        {catalog.data?.length === 0 && (
          <div className="notice compact" role="status">
            <span>No breeds available.</span>
            <button
              type="button"
              onClick={catalog.retry}
              disabled={catalog.disabled}
            >
              Reload
            </button>
          </div>
        )}
        <Problem state={photo} subject="Breed photo" />
      </form>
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

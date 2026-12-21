import { Gallery } from "../../../components/Generator";
import { batch } from "../../useGallery";
import { Dog } from "../../../api/dog/dog";
const load = batch(
  async (signal) => (await Dog.getRandomDog(signal)).data.message,
);
export default function DogImageGenerator() {
  return <Gallery pet="dog" load={load} />;
}

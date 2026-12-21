import { Gallery } from "../../../components/Generator";
import { batch } from "../../useGallery";
import { Cat, catMediaUrl } from "../../../api/cat/cat";
const load = batch(async (signal) =>
  catMediaUrl((await Cat.getRandomCat(signal)).data.id),
);
export default function CatImageGenerator() {
  return <Gallery pet="cat" load={load} />;
}

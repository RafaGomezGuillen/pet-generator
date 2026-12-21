import { Gallery } from "../../../components/Generator";
import { batch } from "../../useGallery";
import { Cat, catMediaUrl } from "../../../api/cat/cat";
const load = batch(async (signal) =>
  catMediaUrl((await Cat.getRandomGif(signal)).data.id, true),
);
export default function CatGifGenerator() {
  return <Gallery pet="cat" load={load} gif />;
}

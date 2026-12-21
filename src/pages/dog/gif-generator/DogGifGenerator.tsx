import { Gallery } from "../../../components/Generator";
import { randomMedia } from "../../../api/dog/dog";
const load = (count: number, signal: AbortSignal) =>
  randomMedia("gif", count, signal);
export default function DogGifGenerator() {
  return <Gallery pet="dog" load={load} gif />;
}

import { useCallback, useState } from "react";
import { randomMedia } from "../../../api/dog/dog";
import { useRead } from "../../../api/recovery";
import { Problem } from "../../../api/status";
import { Generate, Generator } from "../../../components/Generator";
import { Media } from "../../../components/Media";

const initial = "https://random.dog/01289c3d-5668-45b9-8c32-42eb9135e04c.mp4";
export default function DogVideoGenerator() {
  const [random, setRandom] = useState(false);
  const load = useCallback(
    (signal: AbortSignal) =>
      random ? randomMedia("mp4", 1, signal) : Promise.resolve([initial]),
    [random],
  );
  const state = useRead("Random.dog", load);
  return (
    <Generator
      pet="dog"
      title="Dog video generator"
      hint="Watch a random dog clip or generate another video."
    >
      <form
        className="video-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (random) state.retry();
          else setRandom(true);
        }}
      >
        <Generate pending={state.pending} disabled={state.disabled}>
          Generate video
        </Generate>
      </form>
      <Problem state={state} subject="Dog videos" />
      {state.data?.length === 0 && (
        <p role="status">No videos are available right now.</p>
      )}
      <div className="single dog-generator-img-container">
        {state.data?.[0] && (
          <Media
            service="Random.dog"
            label="Dog video"
            video
            url={state.data[0]}
          />
        )}
      </div>
    </Generator>
  );
}

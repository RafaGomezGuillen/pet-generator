import { useState } from "react";
import { captionPath } from "../../../api/cat/cat";
import { Caption, Generate, Generator } from "../../../components/Generator";
import { Media } from "../../../components/Media";

export default function CatImageTextGenerator() {
  const [text, setText] = useState("");
  const [result, setResult] = useState({ text: "", version: 0 });
  return (
    <Generator
      pet="cat"
      title="Cat image with text"
      hint="Add your own caption to a random cat photo."
    >
      <form
        className="controls"
        onSubmit={(e) => {
          e.preventDefault();
          setResult({ text, version: result.version + 1 });
        }}
      >
        <Caption text={text} onChange={setText} />
        <Generate>Generate image</Generate>
      </form>
      <div className="single cat-generator-img-container">
        <Media
          url={"https://cataas.com/cat" + captionPath(result.text)}
          service="Cataas"
          label="Captioned cat"
          version={result.version}
        />
      </div>
    </Generator>
  );
}

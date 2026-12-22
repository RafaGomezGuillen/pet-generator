const paths = {
  home: "M3 10 12 3l9 7v9a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2Z",
  image:
    "M6 3.5h12A2.5 2.5 0 0 1 20.5 6v12a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 18V6A2.5 2.5 0 0 1 6 3.5ZM4 17l4-4 3 3 5-6 4.5 5M10 8.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0Z",
  gif: "M5 5h14q3 0 3 3v8q0 3-3 3H5q-3 0-3-3V8q0-3 3-3ZM9 10c-1-2-3.5-1-3.5 2s2.7 4 3.7 2v-1.6H8M12.5 9.3v5.4M16 14.7V9.3h2.7M16 12h2",
  text: "M3 8V5h12v3M9 5v14m-3 0h6M14 12v-2h7v2m-3.5-2v9m-1.5 0h3",
  settings:
    "M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z",
  breed:
    "M5 12V6l3-2 4 1 4-1 3 2v6m-14-1c-4 5-4-1-2-5l3-2m13 7c4 5 4-1 2-5l-3-2M5 12v3c0 8 14 8 14 0v-3M9 11v1m6-1v1m-4 3h2l-1 1Z",
  video:
    "M5 5.5h9q2 0 2 2v9q0 2-2 2H5q-2.5 0-2.5-2V8q0-2.5 2.5-2.5ZM16 10l5.5-3v10L16 14",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  shuffle:
    "M3 6h2c7 0 7 12 14 12h2m-3-3 3 3-3 3M3 18h2q3 0 5-3m4-6q2-3 5-3h2m-3-3 3 3-3 3",
  download: "M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4",
};

export type SymbolName = keyof typeof paths;

export function Icon({ name }: { name: SymbolName }) {
  return (
    <svg
      className="glyph"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}

export const home = "/pet-generator";
export type Pet = "cat" | "dog";
export const pets = ["cat", "dog"] as const;
export const names = { cat: "Cats", dog: "Dogs" };
export type Tool = {
  label: string;
  slug: string;
  icon: SymbolName;
  hint: string;
};

const photo = {
  label: "Image generator",
  slug: "image-generator",
  icon: "image",
  hint: "Get up to 10 random photos at a time.",
} as const;

const gif = {
  label: "GIF generator",
  slug: "gif-generator",
  icon: "gif",
  hint: "Get up to 10 animated GIFs.",
} as const;

export const tools: Record<Pet, Tool[]> = {
  cat: [
    photo,
    gif,
    {
      label: "Image with text",
      slug: "image-text-generator",
      icon: "text",
      hint: "Add your own caption to a cat photo.",
    },
    {
      label: "Custom image",
      slug: "custom-image-generator",
      icon: "settings",
      hint: "Choose a size, filter and more.",
    },
  ],
  dog: [
    photo,
    {
      label: "Image by breed",
      slug: "image-generator-by-breed",
      icon: "breed",
      hint: "Pick a breed to see a random photo.",
    },
    gif,
    {
      label: "Video generator",
      slug: "video-generator",
      icon: "video",
      hint: "Watch a random dog clip.",
    },
  ],
};

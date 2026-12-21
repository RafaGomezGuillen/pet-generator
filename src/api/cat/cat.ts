import { instance } from "./base.api";

export interface CatData {
  id: string;
  url: string;
}

export function catMediaUrl(id: string, gif = false) {
  if (typeof id !== "string" || !id) throw new Error("Missing Cataas image ID");
  return `https://cataas.com/cat${gif ? "/gif" : ""}?${encodeURIComponent(id)}`;
}

export const Cat = {
  getRandomCat(signal?: AbortSignal) {
    return instance.get<CatData>(`cat?timestamp=${Date.now()}&json=true`, {
      signal,
    });
  },
  getRandomGif(signal?: AbortSignal) {
    return instance.get<CatData>(`cat/gif?timestamp=${Date.now()}&json=true`, {
      signal,
    });
  },
};

export function captionPath(text: string) {
  if (!text) return "";
  return "/says/" + encodeURIComponent(text);
}

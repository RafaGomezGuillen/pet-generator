import { instance, instance2 } from "./base.api";

export interface DogData {
  message: string;
  status: string;
}

function safeImage(data: DogData) {
  if (
    typeof data?.message !== "string" ||
    (data.status && data.status !== "success")
  )
    throw new Error("Invalid Dog API response");
  const url = new URL(data.message);
  if (url.origin !== "https://images.dog.ceo" || url.username || url.password) {
    throw new Error("Unexpected Dog API image URL");
  }
  return data;
}

export const Dog = {
  async getRandomDog(signal?: AbortSignal) {
    const response = await instance.get<DogData>(
      `breeds/image/random?timestamp=${Date.now()}`,
      { signal },
    );
    safeImage(response.data);
    return response;
  },

  getAllDogs(signal?: AbortSignal) {
    return instance2.get<string[]>("doggos", { signal });
  },

  async getAllBreeds(signal?: AbortSignal) {
    const { data } = await instance.get<{
      message: Record<string, string[]>;
    }>("breeds/list/all", { signal });
    if (
      !data?.message ||
      typeof data.message !== "object" ||
      Array.isArray(data.message) ||
      Object.entries(data.message).some(
        ([breed, sub]) => !breed.trim() || !Array.isArray(sub),
      )
    )
      throw new Error("Invalid breed catalog");
    return Object.keys(data.message);
  },

  async getRandomDogByBreed(
    breed: string,
    signal?: AbortSignal,
  ): Promise<DogData> {
    const { data } = await instance.get<DogData>(
      `breed/${encodeURIComponent(breed)}/images/random?timestamp=${Date.now()}`,
      { signal },
    );
    return safeImage(data);
  },
};

export async function randomMedia(
  extension: "gif" | "mp4",
  count: number,
  signal?: AbortSignal,
) {
  const { data } = await Dog.getAllDogs(signal);
  if (
    !Array.isArray(data) ||
    data.some((name) => typeof name !== "string" || !name.trim())
  )
    throw new Error("Invalid file catalog");
  const files = data.filter(
    (name) =>
      typeof name === "string" && name.toLowerCase().endsWith("." + extension),
  );
  // Draw without replacement, shuffling only the requested portion.
  const urls: string[] = [];
  while (urls.length < count && files.length) {
    const index = Math.floor(Math.random() * files.length);
    urls.push("https://random.dog/" + encodeURIComponent(files[index]));
    files[index] = files[files.length - 1];
    files.pop();
  }
  return urls;
}

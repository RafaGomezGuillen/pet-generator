import { vi } from "vitest";
import { Cat, captionPath } from "./cat/cat";
import { instance as cats } from "./cat/base.api";
import { instance as dogs, instance2 as randomDog } from "./dog/base.api";
import { Dog, randomMedia } from "./dog/dog";

afterEach(() => vi.restoreAllMocks());

test("preserves the JSON endpoints and encodes a caption as one segment", async () => {
  const get = vi.spyOn(cats, "get").mockResolvedValue({ data: { id: "cat" } });
  await Cat.getRandomCat();
  await Cat.getRandomGif();
  expect(get.mock.calls[0][0]).toMatch(/^cat\?timestamp=\d+&json=true$/);
  expect(get.mock.calls[1][0]).toMatch(/^cat\/gif\?timestamp=\d+&json=true$/);
  expect(captionPath("")).toBe("");
  expect(captionPath("ñ ?/#&")).toBe("/says/%C3%B1%20%3F%2F%23%26");
});

test("lists top-level breeds and fetches the selected dog", async () => {
  const data = {
    status: "success",
    message: "https://images.dog.ceo/breeds/beagle/a.jpg",
  };
  const get = vi
    .spyOn(dogs, "get")
    .mockResolvedValueOnce({
      data: { message: { beagle: [], hound: ["afghan"] } },
    })
    .mockResolvedValueOnce({ data });
  expect(await Dog.getAllBreeds()).toEqual(["beagle", "hound"]);
  expect(await Dog.getRandomDogByBreed("beagle")).toEqual(data);
  expect(get.mock.calls[1][0]).toMatch(
    /^breed\/beagle\/images\/random\?timestamp=\d+$/,
  );
});

test.each(["javascript:alert(1)", "https://images.dog.ceo.example.org/a.jpg"])(
  "rejects an unsafe download link %s",
  async (message) => {
    vi.spyOn(dogs, "get").mockResolvedValue({ data: { message } });
    await expect(Dog.getRandomDog()).rejects.toThrow();
    await expect(Dog.getRandomDogByBreed("beagle")).rejects.toThrow();
  },
);

test("filters GIFs without replacement and avoids missing video URLs", async () => {
  vi.spyOn(randomDog, "get").mockResolvedValue({
    data: ["a.GIF", "b.gif", "c.jpg"],
  });
  expect((await randomMedia("gif", 10)).sort()).toEqual([
    "https://random.dog/a.GIF",
    "https://random.dog/b.gif",
  ]);
  expect(await randomMedia("mp4", 1)).toEqual([]);
});

test("shares a file in flight and aborts only after the last viewer leaves", async () => {
  const { mediaFile } = await import("./file");
  const axios = (await import("axios")).default;
  const get = vi.spyOn(axios, "get").mockImplementation(
    (_url, config) =>
      new Promise((_, reject) => {
        config?.signal?.addEventListener?.("abort", () =>
          reject(new Error("Cancelled")),
        );
      }),
  );
  const first = new AbortController();
  const second = new AbortController();
  const url = "https://images.dog.ceo/breeds/beagle/test.jpg";
  const pending = Promise.allSettled([
    mediaFile(url, false, first.signal),
    mediaFile(url, false, second.signal),
  ]);
  expect(get).toHaveBeenCalledOnce();
  first.abort();
  expect(get.mock.calls[0][1]?.signal?.aborted).toBe(false);
  second.abort();
  expect(get.mock.calls[0][1]?.signal?.aborted).toBe(true);
  expect((await pending).every((result) => result.status === "rejected")).toBe(
    true,
  );
});

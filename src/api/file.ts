import axios from "axios";

async function fetchFile(url: string, video: boolean, signal: AbortSignal) {
  const { data } = await axios.get<Blob>(url, {
    responseType: "blob",
    headers: { Accept: video ? "video/*" : "image/*" },
    timeout: video ? 45000 : 25000,
    signal,
  });
  if (!data.size || !data.type.startsWith(video ? "video/" : "image/"))
    throw new Error("Invalid media");
  const src = URL.createObjectURL(data);
  try {
    if (video) {
      const probe = document.createElement("video");
      probe.preload = "metadata";
      await new Promise<void>((resolve, reject) => {
        probe.onloadedmetadata = () => resolve();
        probe.onerror = () => reject(new Error("Invalid video"));
        probe.src = src;
      });
    } else {
      const probe = new Image();
      probe.src = src;
      await probe.decode();
    }
  } finally {
    URL.revokeObjectURL(src);
  }
  return data;
}

type Transfer = {
  controller: AbortController;
  file: Promise<Blob>;
  users: number;
};
const transfers = new Map<string, Transfer>();

// Share only concurrent reads of the same file. Each draw still makes its
// own random metadata request, and only the last user can abort the transfer.
export async function mediaFile(
  url: string,
  video: boolean,
  signal: AbortSignal,
) {
  let entry = transfers.get(url);
  if (!entry) {
    const controller = new AbortController();
    entry = {
      controller,
      file: fetchFile(url, video, controller.signal),
      users: 0,
    };
    transfers.set(url, entry);
  }
  const transfer = entry;
  transfer.users++;
  const release = () => {
    if (--transfer.users === 0) {
      transfers.delete(url);
      transfer.controller.abort();
    }
  };
  signal.addEventListener("abort", release, { once: true });
  try {
    const blob = await transfer.file;
    if (signal.aborted) throw new Error("Cancelled");
    return blob;
  } finally {
    signal.removeEventListener("abort", release);
    if (!signal.aborted) release();
  }
}

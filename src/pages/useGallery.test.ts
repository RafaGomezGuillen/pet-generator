import { act, renderHook, waitFor } from "@testing-library/react";
import { vi } from "vitest";
import { useGallery } from "./useGallery";

test("only submits valid quantities and ignores late responses", async () => {
  let resolveFirst!: (urls: string[]) => void;
  const first = new Promise<string[]>((resolve) => {
    resolveFirst = resolve;
  });
  const load = vi
    .fn<(count: number, signal: AbortSignal) => Promise<string[]>>()
    .mockReturnValueOnce(first)
    .mockResolvedValue(["new", "new"]);
  const { result, unmount } = renderHook(() => useGallery(load));

  expect(load.mock.calls[0][0]).toBe(2);
  const change = (value: string) => {
    act(() =>
      result.current.changeCount(
        new CustomEvent("ionInput", { detail: { value } })
      )
    );
  };
  change("10");
  change("11");
  change("0");
  expect(result.current.count).toBe(10);
  expect(load).toHaveBeenCalledTimes(1);

  act(() => result.current.generate());
  await waitFor(() => expect(result.current.items).toHaveLength(2));
  expect(load).toHaveBeenCalledTimes(2);
  expect(load.mock.calls[0][1].aborted).toBe(true);
  expect(load.mock.calls[1][0]).toBe(10);
  await act(async () => resolveFirst(["old"]));
  expect(result.current.items.map((item) => item.url)).toEqual(["new", "new"]);
  expect(new Set(result.current.items.map((item) => item.key)).size).toBe(2);

  act(() => result.current.generate());
  await waitFor(() => expect(load).toHaveBeenCalledTimes(3));
  unmount();
  expect(load.mock.calls[2][1].aborted).toBe(true);
});

test("keeps the previous gallery on failure and clears the error after retry", async () => {
  const load = vi
    .fn()
    .mockResolvedValueOnce(["initial"])
    .mockRejectedValueOnce(new Error("network"))
    .mockResolvedValueOnce(["retry"]);
  const { result } = renderHook(() => useGallery(load));
  await waitFor(() => expect(result.current.items[0]?.url).toBe("initial"));
  act(() => result.current.generate());
  await waitFor(() => expect(result.current.failed).toBe(true));
  expect(result.current.items[0].url).toBe("initial");
  act(() => result.current.generate());
  await waitFor(() => expect(result.current.failed).toBe(false));
  expect(result.current.items[0].url).toBe("retry");
});

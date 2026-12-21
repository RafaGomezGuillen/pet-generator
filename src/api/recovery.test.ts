import { act, renderHook } from "@testing-library/react";
import { vi } from "vitest";
import { classify, retryAfter, useRead } from "./recovery";
import { batch, useGallery } from "../pages/useGallery";

function response(status: number, after?: string) {
  return {
    isAxiosError: true,
    response: { status, headers: { "retry-after": after } },
  };
}
beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
});

test("supports both Retry-After formats and ignores invalid or elapsed values", () => {
  expect(retryAfter("7", 100)).toBe(7100);
  expect(retryAfter(new Date(5000).toUTCString(), 100)).toBe(5000);
  expect(retryAfter("invalid")).toBeUndefined();
  expect(retryAfter("0", 100)).toBeUndefined();
});

test.each([401, 403, 404, 422])(
  "does not report a service outage for %i",
  (status) => {
    expect(classify(response(status)).transient).toBe(false);
  },
);

test("distinguishes timeout, network, invalid content, unavailable server and rate limiting", () => {
  const errors = [
    { isAxiosError: true, code: "ETIMEDOUT" },
    { isAxiosError: true },
    new Error(),
    response(503),
    response(500),
    response(429),
  ];
  expect(new Set(errors.map((error) => classify(error).message)).size).toBe(
    errors.length,
  );
});

test("honors the service cooldown without delaying another provider", async () => {
  const load = vi
    .fn()
    .mockRejectedValueOnce(response(429, "10"))
    .mockResolvedValue("ok");
  const { result } = renderHook(() => useRead("Random.dog", load));
  await act(() => vi.advanceTimersByTimeAsync(3000));
  expect(result.current.failure).toBeDefined();
  expect(result.current.disabled).toBe(true);
  const other = vi.fn().mockResolvedValue("ok");
  renderHook(() => useRead("Dog API", other));
  await act(() => vi.advanceTimersByTimeAsync(6999));
  expect(other).toHaveBeenCalledOnce();
  expect(load).toHaveBeenCalledOnce();
  await act(() => vi.advanceTimersByTimeAsync(1));
  expect(load).toHaveBeenCalledTimes(2);
  expect(result.current.data).toBe("ok");
  expect(result.current.failure).toBeUndefined();
});

test("stops automatic retries and keeps the last good data until manual recovery", async () => {
  const load = vi
    .fn()
    .mockResolvedValueOnce("old")
    .mockRejectedValue(response(503));
  const { result } = renderHook(() => useRead("Dog API", load));
  await act(() => vi.advanceTimersByTimeAsync(0));
  act(() => result.current.retry());
  await act(() => vi.advanceTimersByTimeAsync(60000));
  expect(load).toHaveBeenCalledTimes(5);
  expect(result.current.retrying).toBe(false);
  expect(result.current.data).toBe("old");
  load.mockResolvedValue("new");
  act(() => result.current.retry());
  await act(() => vi.advanceTimersByTimeAsync(0));
  expect(result.current.data).toBe("new");
  expect(result.current.failure).toBeUndefined();
});

test("keeps a partial gallery and retries only missing entries", async () => {
  const load = vi
    .fn()
    .mockResolvedValueOnce("first")
    .mockRejectedValueOnce(response(503))
    .mockResolvedValueOnce("second");
  const gallery = batch(load);
  const { result } = renderHook(() => useGallery(gallery));
  await act(() => vi.advanceTimersByTimeAsync(0));
  expect(result.current.partial).toBe(true);
  expect(result.current.items[0].url).toBe("first");
  await act(() => vi.advanceTimersByTimeAsync(3000));
  expect(load).toHaveBeenCalledTimes(3);
  expect(result.current.items.map((item) => item.url)).toEqual([
    "first",
    "second",
  ]);
  expect(result.current.partial).toBe(false);
});

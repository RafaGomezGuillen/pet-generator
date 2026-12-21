import { render } from "@testing-library/react";
import { Network } from "@capacitor/network";
import { vi } from "vitest";
import { Cat } from "./api/cat/cat";
import App from "./App";

vi.mock("@capacitor/network", () => ({
  Network: { getStatus: vi.fn() },
}));

beforeEach(() => {
  window.history.replaceState({}, "", "/");
  vi.mocked(Network.getStatus).mockResolvedValue({
    connected: true,
    connectionType: "wifi",
  });
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response()));
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test("renders without crashing", async () => {
  const { baseElement, findByText } = render(<App />);
  expect(baseElement).toBeDefined();
  expect(await findByText("Dogs", { selector: "h2" })).toBeInTheDocument();
  expect(location.pathname).toBe("/pet-generator");
});

test("keeps dogs accessible when Cataas returns an error", async () => {
  window.history.replaceState({}, "", "/pet-generator/cat/image-generator");
  vi.spyOn(Cat, "getRandomCat").mockRejectedValue({
    isAxiosError: true,
    response: { status: 503, headers: {} },
  });
  const { findByText } = render(<App />);
  expect(await findByText(/temporarily unavailable/)).toBeInTheDocument();
  expect(await findByText("Dogs")).toBeInTheDocument();
  expect(await findByText("Cats")).toBeInTheDocument();
});

test("shows the restart link when Capacitor reports no connection", async () => {
  vi.mocked(Network.getStatus).mockResolvedValue({
    connected: false,
    connectionType: "none",
  });
  const { findByText } = render(<App />);
  expect(await findByText("No internet connection")).toBeInTheDocument();
  expect(await findByText("Restart")).toHaveAttribute("href", "/pet-generator");
});

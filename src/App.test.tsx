import { render, waitFor } from "@testing-library/react";
import { Network } from "@capacitor/network";
import { vi } from "vitest";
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
  expect(await findByText("DOG GENERATOR")).toBeInTheDocument();
  expect(location.pathname).toBe("/pet-generator");
});

test("keeps dogs accessible when Cataas returns an error", async () => {
  vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 503 }));
  const { findByText, queryByText } = render(<App />);
  expect(await findByText("DOG GENERATOR")).toBeInTheDocument();
  await waitFor(() => expect(queryByText("Cats")).not.toBeInTheDocument());
  expect(queryByText("CAT GENERATOR")).not.toBeInTheDocument();
});

test("shows the restart link when Capacitor reports no connection", async () => {
  vi.mocked(Network.getStatus).mockResolvedValue({
    connected: false,
    connectionType: "none",
  });
  const { findByText } = render(<App />);
  expect(await findByText("No internet connection!")).toBeInTheDocument();
  expect(await findByText("Restart")).toHaveAttribute("href", "/pet-generator");
});

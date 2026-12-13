// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import SubBanner from "../src/renderer/src/components/Chat/SubBanner";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const sub = (id, metadata, receivedAt = Date.now()) => ({ id, type: "subscription", receivedAt, metadata });

it("shows subs and gifts for 15 seconds and lets them be closed", () => {
  vi.useFakeTimers();
  render(
    <SubBanner
      messages={[
        sub("a", { username: "direct" }),
        sub("b", { username: "gifter", type: "gift", gifted_usernames: Array(2000).fill("x") }),
        sub("c", { username: "gifter", type: "gift_received", usernames: ["x"] }),
        { id: "old", type: "subscription", metadata: { username: "history" } },
      ]}
    />,
  );
  expect(screen.getAllByRole("status")).toHaveLength(2);
  expect(screen.getByText("gifter gifted 2000 subs")).toBeTruthy();
  fireEvent.click(screen.getAllByLabelText("Dismiss")[0]);
  expect(screen.queryByText("gifter gifted 2000 subs")).toBeNull();
  act(() => vi.advanceTimersByTime(14000));
  expect(screen.getByText("direct just subscribed")).toBeTruthy();
  act(() => vi.advanceTimersByTime(1100));
  expect(screen.queryByRole("status")).toBeNull();
});

import { expect, it, vi } from "vitest";
import { runChatCommand } from "../src/renderer/src/utils/chatCommands";

it("runs commands and reports refusals", async () => {
  const actions = {
    setRole: vi.fn(async () => 200),
    getClearChatroom: vi.fn(async () => ({})),
    getBanUser: vi.fn(async () => {
      throw new Error("Request failed with status code 403");
    }),
  };
  expect((await runChatCommand("/unvip @Sam", "chan", actions)).message).toBe("Sam is no longer a VIP.");
  expect(actions.setRole).toHaveBeenCalledWith("chan", "vip", "Sam", false);
  expect((await runChatCommand("/clear", "chan", actions)).message).toBe("Chat cleared.");
  expect((await runChatCommand("/ban Sam", "chan", actions)).message).toContain("permission");
  expect((await runChatCommand("/mod", "chan", actions)).message).toContain("Usage");
  expect(await runChatCommand("/user Sam", "chan", actions)).toEqual({ openUser: "Sam" });
});

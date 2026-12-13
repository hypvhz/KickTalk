import { expect, it, vi } from "vitest";
import { getLinkPreview, previewable } from "../src/main/services/linkPreview";

it("only contacts well-known https sites", async () => {
  const fetchImpl = vi.fn();
  for (const url of ["https://evil.example/x.com", "https://x.com.evil.example/a", "http://x.com/a", "https://127.0.0.1/"]) {
    expect(await getLinkPreview(url, fetchImpl)).toBeNull();
  }
  expect(fetchImpl).not.toHaveBeenCalled();
  expect(previewable("https://www.kick.com/a")).toBeTruthy();
});

it("reads page preview tags", async () => {
  const html = '<meta property="og:title" content="Tom &amp; Jerry"><meta property="og:image" content="https://i.imgur.com/a.png">';
  const data = await getLinkPreview("https://imgur.com/a", async () => ({ ok: true, text: async () => html }));
  expect(data).toMatchObject({ title: "Tom & Jerry", image: "https://i.imgur.com/a.png" });
});

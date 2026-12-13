import { useEffect, useState } from "react";

export const SUB_BANNER_MS = 15000; // about how long kick.com keeps it up
const MAX_SHOWN = 3;
const dismissed = new Set(); // remembered across tab switches

const describe = ({ metadata = {}, sender }) => {
  const user = metadata.username || sender?.username || "Someone";
  const count = (metadata.gifted_usernames || metadata.usernames)?.length;
  if (count) return { label: "GIFTED", text: `${user} gifted ${count} ${count === 1 ? "sub" : "subs"}` };
  if (metadata.months > 1) return { label: "RESUB", text: `${user} subscribed for ${metadata.months} months` };
  return { label: "NEW SUB", text: `${user} just subscribed` };
};

const SubBanner = ({ messages }) => {
  const [, setTick] = useState(0);
  const now = Date.now();
  // Only live events carry receivedAt, so chat history never raises a banner.
  const live = (messages || []).filter(
    (m) => m.type === "subscription" && m.receivedAt && now - m.receivedAt < SUB_BANNER_MS && !dismissed.has(m.id),
  );
  // Kick repeats one sub or gift in several events; show each once.
  const name = (m) => (m.metadata?.username || m.sender?.username || "").toLowerCase();
  const shown = live
    .filter((m, i) => {
      const data = m.metadata || {};
      if (data.celebration_type?.startsWith("subscription_gifted")) return false;
      if (data.type === "gift") return true;
      if (data.type === "gift_received") return !live.some((o) => o.metadata?.type === "gift" && name(o) === name(m));
      return live.findIndex((o) => !o.metadata?.type && name(o) === name(m)) === i;
    })
    .reverse()
    .slice(0, MAX_SHOWN);
  const nextExpiry = shown.length ? Math.min(...shown.map((m) => m.receivedAt)) + SUB_BANNER_MS : null;

  useEffect(() => {
    if (!nextExpiry) return;
    const timer = setTimeout(() => setTick((t) => t + 1), Math.max(0, nextExpiry - Date.now()) + 20);
    return () => clearTimeout(timer);
  }, [nextExpiry]);

  if (!shown.length) return null;

  return (
    <div style={{ position: "absolute", top: 4, left: 8, right: 8, zIndex: 5, display: "flex", flexDirection: "column", gap: 4 }}>
      <style>{"@keyframes subBannerTime { from { transform: scaleX(1); } to { transform: scaleX(0); } }"}</style>
      {shown.map((message) => {
        const { label, text } = describe(message);
        return (
          <div
            key={message.id}
            role="status"
            style={{
              position: "relative",
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "8px 10px",
              borderRadius: 4,
              background: "var(--bg-primary)",
              border: "1px solid var(--border-primary)",
              borderLeft: "3px solid #53fc18",
            }}>
            <strong style={{ color: "#53fc18", fontSize: 12, whiteSpace: "nowrap" }}>✦ {label}</strong>
            <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{text}</span>
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => {
                dismissed.add(message.id);
                setTick((t) => t + 1);
              }}
              style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", fontSize: 16 }}>
              ×
            </button>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                height: 2,
                background: "#53fc18",
                transformOrigin: "left",
                animation: `subBannerTime ${SUB_BANNER_MS}ms linear forwards`,
                animationDelay: `${message.receivedAt - now}ms`,
              }}
            />
          </div>
        );
      })}
    </div>
  );
};

export default SubBanner;

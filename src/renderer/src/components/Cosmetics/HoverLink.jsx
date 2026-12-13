import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const cache = new Map();
const WIDTH = 280;

const HoverLink = ({ url }) => {
  const [card, setCard] = useState(null);
  const timer = useRef(null);
  const hovering = useRef(false);

  const hide = () => {
    hovering.current = false;
    clearTimeout(timer.current);
    setCard(null);
  };
  useEffect(() => hide, [url]);

  const show = (e) => {
    const { clientX: x, clientY: y } = e;
    hovering.current = true;
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      if (!cache.has(url)) cache.set(url, window.app?.linkPreview?.get(url).catch(() => null));
      const data = await cache.get(url);
      if (!data) return cache.delete(url);
      if (hovering.current) setCard({ data, x, y });
    }, 300);
  };

  // Open above the cursor when there is more room there; never intercept the mouse.
  const above = card && card.y > window.innerHeight / 2;

  return (
    <>
      <a style={{ color: "#c3d6c9" }} href={url} target="_blank" rel="noreferrer" onMouseEnter={show} onMouseLeave={hide} onClick={hide}>
        {url}
      </a>
      {card &&
        createPortal(
          <div
            role="tooltip"
            style={{
              position: "fixed",
              left: Math.max(8, Math.min(card.x, window.innerWidth - WIDTH - 8)),
              ...(above ? { bottom: window.innerHeight - card.y + 12 } : { top: card.y + 16 }),
              width: WIDTH,
              zIndex: 9999,
              pointerEvents: "none",
              overflow: "hidden",
              borderRadius: 6,
              background: "var(--bg-primary)",
              border: "1px solid var(--border-primary)",
              color: "var(--text-primary)",
              fontSize: 13,
            }}>
            {card.data.image && (
              <div style={{ position: "relative" }}>
                <img src={card.data.image} alt="" referrerPolicy="no-referrer" style={{ display: "block", width: "100%", maxHeight: 160, objectFit: "cover" }} />
                {card.data.video && (
                  <span style={{ position: "absolute", left: 8, bottom: 8, padding: "2px 6px", borderRadius: 4, background: "#000c", color: "#fff" }}>▶ Video</span>
                )}
              </div>
            )}
            <div style={{ padding: 10, display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={{ opacity: 0.6 }}>{card.data.site}</span>
              <strong>{card.data.title}</strong>
              {card.data.description && (
                <span style={{ display: "-webkit-box", WebkitLineClamp: 4, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{card.data.description}</span>
              )}
              {card.data.date && <span style={{ opacity: 0.6 }}>{new Date(card.data.date).toLocaleDateString(undefined, { dateStyle: "long" })}</span>}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};

export default HoverLink;

import { memo, useCallback, useState } from "react";
import { kickBadgeMap } from "@utils/constants";
import BadgeTooltip from "./BadgeTooltip";

const Badge = memo(({ badge, subscriberBadges }) => {
  const [showBadgeInfo, setShowBadgeInfo] = useState(false);
  const [mousePos, setMousePos] = useState({ x: null, y: null });

  const badgeInfo = badge.type === "subscriber" ? kickBadgeMap[badge.type](badge, subscriberBadges) : kickBadgeMap[badge.type];

  if (!badgeInfo) return null;

  const handleMouseEnter = useCallback((e) => {
    setMousePos({ x: e.clientX, y: e.clientY });
    setShowBadgeInfo(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setShowBadgeInfo(false);
  }, []);

  const handleMouseMove = useCallback(
    (e) => {
      if (showBadgeInfo) {
        setMousePos({ x: e.clientX, y: e.clientY });
      }
    },
    [showBadgeInfo],
  );

  return (
    <div
      className="chatroomBadge"
      key={badge.type}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}>
      <BadgeTooltip showBadgeInfo={showBadgeInfo} mousePos={mousePos} badgeInfo={badgeInfo} />
      <img key={badge.type} className="chatroomBadgeIcon" src={badgeInfo.src} alt={badge.type} />
    </div>
  );
});

// Badges from identity.badges_v2 (level, event and other global badges) ship their own image URL,
// so new ones show up without adding them to kickBadgeMap.
const ImageBadge = memo(({ badge }) => {
  const [mousePos, setMousePos] = useState(null);
  const level = badge.metadata?.level;
  const name = badge.name.replace(/[_-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const title = level != null ? `${name} ${level}` : name;
  const track = (e) => setMousePos({ x: e.clientX, y: e.clientY });

  return (
    <div className="chatroomBadge" onMouseEnter={track} onMouseMove={track} onMouseLeave={() => setMousePos(null)}>
      <BadgeTooltip
        showBadgeInfo={!!mousePos}
        mousePos={mousePos || { x: null, y: null }}
        badgeInfo={{ src: badge.image_url, title, info: title, platform: "Kick" }}
      />
      <img className="chatroomBadgeIcon" src={badge.image_url} alt={title} />
    </div>
  );
});

const KickBadges = memo(({ badges, badgesV2, subscriberBadges = null }) => {
  // Skip badges the user has hidden, and ones the first list already draws.
  const images = (badgesV2 || [])
    .filter((b) => b?.name && b.image_url && b.selected !== false && !badges?.some((v1) => v1.type === b.name && kickBadgeMap[v1.type]))
    .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));

  if (!badges?.length && !images.length) return null;

  return (
    <>
      {images.map((badge) => (
        <ImageBadge key={`v2-${badge.name}`} badge={badge} />
      ))}
      {badges?.map((badge) => (
        <Badge key={badge.type} badge={badge} subscriberBadges={subscriberBadges} />
      ))}
    </>
  );
});

const KickTalkBadge = memo(({ badge }) => {
  const [showBadgeInfo, setShowBadgeInfo] = useState(false);
  const [mousePos, setMousePos] = useState({ x: null, y: null });

  const handleMouseEnter = useCallback((e) => {
    setMousePos({ x: e.clientX, y: e.clientY });
    setShowBadgeInfo(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setShowBadgeInfo(false);
  }, []);

  const handleMouseMove = useCallback(
    (e) => {
      if (showBadgeInfo) {
        setMousePos({ x: e.clientX, y: e.clientY });
      }
    },
    [showBadgeInfo],
  );

  const badgeUrl = `https://cdn.kicktalk.app/${badge.type}.webp`;

  return (
    <div
      className="chatroomBadge"
      key={badge.type}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}>
      <BadgeTooltip
        showBadgeInfo={showBadgeInfo}
        mousePos={mousePos}
        badgeInfo={{ ...badge, src: badgeUrl, owner: { username: "d9" }, platform: "KickTalk" }}
      />
      <img className="chatroomBadgeIcon" src={badgeUrl} alt={badge.title} />
    </div>
  );
});

const KickTalkBadges = memo(
  ({ badges }) => {
    return badges.map((badge) => <KickTalkBadge key={badge.type} badge={badge} />);
  },
  (prevProps, nextProps) => {
    return prevProps.badges === nextProps.badges;
  },
);

const StvBadges = memo(({ badge }) => {
  const [showBadgeInfo, setShowBadgeInfo] = useState(false);
  const [mousePos, setMousePos] = useState({ x: null, y: null });

  const handleMouseEnter = useCallback((e) => {
    setMousePos({ x: e.clientX, y: e.clientY });
    setShowBadgeInfo(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setShowBadgeInfo(false);
  }, []);

  const handleMouseMove = useCallback(
    (e) => {
      if (showBadgeInfo) {
        setMousePos({ x: e.clientX, y: e.clientY });
      }
    },
    [showBadgeInfo],
  );

  const badgeUrl = badge.url;

  return (
    <div
      className="chatroomBadge"
      key={badge.type}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}>
      <BadgeTooltip showBadgeInfo={showBadgeInfo} mousePos={mousePos} badgeInfo={{ ...badge, src: badgeUrl, platform: "7TV" }} />
      <img className="chatroomBadgeIcon" src={badgeUrl} alt={badge.title} />
    </div>
  );
});

export { KickBadges, KickTalkBadges, StvBadges };

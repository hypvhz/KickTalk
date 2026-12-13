import { useCallback, useEffect, useRef, useState } from "react";
import { userKickTalkBadges } from "@utils/kickTalkBadges";
import ChatInput from "./Input";
import useChatStore from "../../providers/ChatProvider";
import { useShallow } from "zustand/shallow";
import MessagesHandler from "../Messages/MessagesHandler";
import { useAllStvEmotes } from "./hooks/useAllStvEmotes";
import { ComposerIdentityContext } from "./composerIdentity";

import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import StreamerInfo from "./StreamerInfo";
import SubBanner from "./SubBanner";
dayjs.extend(relativeTime);

// Tabs kept rendered, so switching back shows the list as it was instead of rebuilding it.
const KEPT_ROOMS = 4;

const RoomMessages = ({ chatroomId, kickUsername, kickId, settings }) => {
  const chatroom = useChatStore((state) => state.chatrooms.find((room) => room.id === chatroomId));
  const messages = useChatStore(useShallow((state) => state.messages[chatroomId] || []));
  const donators = useChatStore(useShallow((state) => state.donators));
  const allStvEmotes = useAllStvEmotes(chatroomId);

  return (
    <MessagesHandler
      messages={messages}
      chatroomId={chatroomId}
      slug={chatroom?.slug}
      allStvEmotes={allStvEmotes}
      subscriberBadges={chatroom?.streamerData?.subscriber_badges || []}
      kickTalkBadges={userKickTalkBadges}
      userChatroomInfo={chatroom?.userChatroomInfo}
      username={kickUsername}
      userId={kickId}
      settings={settings}
      donators={donators}
    />
  );
};

const Chat = ({ chatroomId, composerId, kickUsername, kickId, settings, updateSettings, showCloseButton, onClose }) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const chatroom = useChatStore((state) => state.chatrooms.filter((chatroom) => chatroom.id === chatroomId)[0]);
  const messages = useChatStore(useShallow((state) => state.messages[chatroomId] || []));

  const markChatroomMessagesAsRead = useChatStore((state) => state.markChatroomMessagesAsRead);
  const donators = useChatStore(useShallow((state) => state.donators));

  const roomIds = useChatStore(useShallow((state) => state.chatrooms.map((room) => room.id)));
  const recentRooms = useRef([]);
  recentRooms.current = [chatroomId, ...recentRooms.current.filter((id) => id !== chatroomId && roomIds.includes(id))].slice(
    0,
    KEPT_ROOMS,
  );
  // Stable order: moving a list in the DOM would lose its scroll position.
  const openedRooms = [...recentRooms.current].sort((a, b) => String(a).localeCompare(String(b)));

  // Mark all messages as read when this chatroom becomes active
  useEffect(() => {
    if (chatroomId) {
      markChatroomMessagesAsRead(chatroomId);
    }
  }, [chatroomId, markChatroomMessagesAsRead]);

  const subscriberBadges = chatroom?.streamerData?.subscriber_badges || [];
  const allStvEmotes = useAllStvEmotes(chatroomId);

  // Ctrl + F to open search dialog
  const handleSearch = useCallback(() => {
    setIsSearchOpen(true);

    if (messages?.length > 0) {
      window.app.searchDialog.open({
        messages: messages || [],
        chatroomId,
        sevenTVEmotes: allStvEmotes,
        settings,
        subscriberBadges,
        userChatroomInfo: chatroom?.userChatroomInfo,
        chatroomSlug: chatroom?.slug,
        chatroomName: chatroom?.streamerData?.user?.username,
      });
    }
  }, [messages, isSearchOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "f") {
        handleSearch();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleSearch]);

  return (
    <div className="chatContainer">
      <StreamerInfo
        streamerData={chatroom?.streamerData}
        streamStatus={chatroom?.streamStatus}
        userChatroomInfo={chatroom?.userChatroomInfo}
        isStreamerLive={chatroom?.isStreamerLive}
        chatroomId={chatroomId}
        settings={settings}
        handleSearch={handleSearch}
        updateSettings={updateSettings}
        showCloseButton={showCloseButton}
        onClose={onClose}
      />

      <div className="chatBody" style={{ position: "relative", minHeight: 0 }}>
        <ComposerIdentityContext.Provider value={composerId}>
          {openedRooms.map((id) => (
            <div
              key={id}
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                visibility: id === chatroomId ? "visible" : "hidden",
                opacity: id === chatroomId ? 1 : 0,
                pointerEvents: id === chatroomId ? "auto" : "none",
              }}>
              <RoomMessages chatroomId={id} kickUsername={kickUsername} kickId={kickId} settings={settings} />
            </div>
          ))}
        </ComposerIdentityContext.Provider>
        <SubBanner key={chatroomId} messages={messages} />
      </div>
      <div className="chatBoxContainer">
        <ChatInput chatroomId={chatroomId} composerId={composerId} settings={settings} />
      </div>
    </div>
  );
};

export default Chat;

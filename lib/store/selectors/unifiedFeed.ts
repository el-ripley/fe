import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "../store";

export type UnifiedItem = {
  id: string;
  type: "conversation" | "comment";
  timestamp: number;
  display: {
    title: string;
    subtitle: string;
    avatar: string | null;
    avatars?: {
      list: string[]; // First 1-2 avatars
      totalCount: number; // Total participants
      remainingCount: number; // Remaining count
    };
    unread: boolean;
    unreadCount: number; // Number of unread messages/comments
    preview: string | null;
    icon: "envelope" | "comment";
  };
};

export const unifiedFeedSelector = createSelector(
  [
    (state: RootState) => state.conversations.conversations,
    (state: RootState) => state.comments.rootComments,
    (state: RootState) => state.dashboardUI.searchQuery,
    (state: RootState) => state.dashboardUI.feedFilter,
  ],
  (conversations, rootComments, searchQuery, feedFilter): UnifiedItem[] => {
    const toPreview = (
      text: string | null | undefined,
      media: {
        photo_url?: string | null;
        video_url?: string | null;
        audio_url?: string | null;
      },
    ): string | null => {
      if (text && text.trim().length > 0) return text;
      if (media?.photo_url) return "[Photo]";
      if (media?.video_url) return "[Video]";
      if (media?.audio_url) return "[Audio]";
      return null;
    };

    const convItems: UnifiedItem[] = conversations.map((c) => {
      const userName = c.conversation.user_info?.name || "Unknown";
      const pageName = c.conversation.page_name || "";
      const avatar =
        c.conversation.user_info?.profile_pic || c.conversation.page_avatar || null;

      return {
        id: c.conversation.id,
        type: "conversation" as const,
        timestamp:
          c.latest_message?.facebook_timestamp ||
          c.latest_message?.updated_at ||
          c.latest_message?.created_at ||
          c.conversation.conversation_updated_at,
        display: {
          title: userName,
          subtitle: pageName,
          avatar,
          // No secondary avatars for conversation items
          avatars: undefined,
          unread: !c.conversation.mark_as_read,
          unreadCount: c.conversation.unread_count ?? 0,
          preview: c.latest_message
            ? toPreview(c.latest_message.text, {
                photo_url: c.latest_message.photo_url,
                video_url: c.latest_message.video_url,
                audio_url: c.latest_message.audio_url,
              })
            : null,
          icon: "envelope",
        },
      };
    });
    const commentItems: UnifiedItem[] = rootComments.map((r) => {
      const mainAvatar =
        r.root_comment.author_kind === "page"
          ? r.root_comment.page_avatar
          : r.root_comment.fpsu_profile_pic || r.root_comment.page_avatar || null;

      // Collect secondary avatars from participants + latest commenter (if user)
      const participantAvatars = r.participants
        .map((p) => p.avatar || null)
        .filter(Boolean) as string[];

      const latestAvatar =
        r.latest_comment && !r.latest_comment.is_from_page
          ? r.latest_comment.fpsu_profile_pic
          : null;

      const secondaryPool = [
        ...participantAvatars,
        ...(latestAvatar ? [latestAvatar] : []),
      ].filter((a) => a && a !== mainAvatar) as string[];

      const uniqueSecondary: string[] = [];
      secondaryPool.forEach((a) => {
        if (!uniqueSecondary.includes(a)) uniqueSecondary.push(a);
      });

      const participantNames = [
        r.root_comment.fpsu_name || r.root_comment.page_name || "Anonymous",
        ...(r.participants.map((p) => p.name || "Anonymous") ?? []),
      ].filter(Boolean) as string[];

      const maxNames = 3;
      const title =
        participantNames.length <= maxNames
          ? participantNames.join(", ")
          : `${participantNames.slice(0, maxNames).join(", ")} +${
              participantNames.length - maxNames
            }`;

      return {
        id: r.root_comment_id,
        type: "comment" as const,
        timestamp:
          (r.latest_comment?.facebook_created_time ??
            r.root_comment.facebook_created_time ??
            0) * 1000,
        display: {
          title: title || "Unknown",
          subtitle: r.page.name || "",
          unread: !r.mark_as_read,
          unreadCount: r.unread_count ?? 0,
          avatar: mainAvatar,
          avatars: {
            list: uniqueSecondary.slice(0, 1),
            totalCount: participantNames.length,
            remainingCount: Math.max(
              0,
              participantNames.length -
                1 - // main
                uniqueSecondary.slice(0, 1).length,
            ),
          },
          preview: toPreview(r.latest_comment?.message, {
            photo_url: r.latest_comment?.photo_url || null,
            video_url: r.latest_comment?.video_url || null,
          }),
          icon: "comment",
        },
      };
    });

    // Filter by feedFilter first
    let merged: UnifiedItem[] = [];
    if (feedFilter === 'all') {
      merged = [...convItems, ...commentItems];
    } else if (feedFilter === 'comments') {
      merged = commentItems;
    } else if (feedFilter === 'inbox') {
      merged = convItems;
    }
    
    // Sort by timestamp desc (newest first)
    merged.sort((a, b) => b.timestamp - a.timestamp);
    
    // Filter by searchQuery if provided
    const filtered = searchQuery && searchQuery.trim()
      ? merged.filter((item) => {
          const searchLower = searchQuery.toLowerCase().trim();
          const matchesTitle = item.display.title.toLowerCase().includes(searchLower);
          const matchesSubtitle = item.display.subtitle.toLowerCase().includes(searchLower);
          const matchesPreview = item.display.preview?.toLowerCase().includes(searchLower) || false;
          return matchesTitle || matchesSubtitle || matchesPreview;
        })
      : merged;
    
    return filtered;
  },
);

export const unifiedPaginationHints = createSelector(
  [
    (state: RootState) => state.conversations,
    (state: RootState) => state.comments,
  ],
  (conversationsState, commentsState) => {
    // Use cursor-based pagination hints
    const hasMoreConversations = conversationsState.hasMoreConversations;
    const hasMoreComments = commentsState.hasMoreRootComments;

    return { hasMoreConversations, hasMoreComments };
  },
);

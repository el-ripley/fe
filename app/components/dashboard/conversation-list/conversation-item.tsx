"use client";

import Image from "next/image";
import { useSelector } from "react-redux";
import { UnifiedItem } from "../../../../lib/store/selectors/unifiedFeed";
import { formatTime } from "@lib/utils/formatTime";
import type { RootState } from "../../../../lib/store/store";

interface ConversationItemComponentProps {
  item: UnifiedItem;
  isSelected: boolean;
  onSelect: () => void;
}

export function ConversationItem({
  item,
  isSelected,
  onSelect,
}: ConversationItemComponentProps) {
  const { display, timestamp } = item;
  
  // Get full data from store
  const conversations = useSelector((state: RootState) => state.conversations.conversations);
  const rootComments = useSelector((state: RootState) => state.comments.rootComments);

  const handleDragStart = (e: React.DragEvent) => {
    // Store fb_ref tag data in drag event
    e.dataTransfer.effectAllowed = "move";
    const refType = item.type === "conversation" ? "inbox" : "comment_thread";
    
    if (item.type === "conversation") {
      // For inbox: get fan_page_id and psid
      const conversation = conversations.find(c => c.conversation.id === item.id);
      if (conversation) {
        const refData = {
          type: refType,
          id: item.id,
          displayName: item.display.title,
          displayAvatar: item.display.avatar,
          // Additional data for multiple tags
          fan_page_id: conversation.conversation.fan_page_id,
          psid: conversation.conversation.facebook_page_scope_user_id,
        };
        e.dataTransfer.setData("application/json", JSON.stringify({ type: "fb_ref", data: refData }));
      } else {
        // Fallback if not found in store
        const refData = {
          type: refType,
          id: item.id,
          displayName: item.display.title,
          displayAvatar: item.display.avatar,
        };
        e.dataTransfer.setData("application/json", JSON.stringify({ type: "fb_ref", data: refData }));
      }
    } else {
      // For comment_thread: get fan_page_id and post_id
      const commentThread = rootComments.find(c => c.root_comment_id === item.id);
      if (commentThread) {
        const refData = {
          type: refType,
          id: commentThread.conversation_id, // Use conversation_id (UUID) instead of root_comment_id
          displayName: item.display.title,
          displayAvatar: item.display.avatar,
          // Additional data for multiple tags
          fan_page_id: commentThread.fan_page_id,
          post_id: commentThread.post_id,
        };
        e.dataTransfer.setData("application/json", JSON.stringify({ type: "fb_ref", data: refData }));
      } else {
        // Fallback if not found in store
        const refData = {
          type: refType,
          id: item.id,
          displayName: item.display.title,
          displayAvatar: item.display.avatar,
        };
        e.dataTransfer.setData("application/json", JSON.stringify({ type: "fb_ref", data: refData }));
      }
    }
    // Add visual feedback
    (e.currentTarget as HTMLElement).style.opacity = "0.5";
  };

  const handleDragEnd = (e: React.DragEvent) => {
    // Reset visual feedback
    (e.currentTarget as HTMLElement).style.opacity = "1";
  };

  return (
    <div
      onClick={onSelect}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      className={`p-3 md:p-4 border-b border-gray-200 dark:border-slate-800 cursor-move transition-all hover:bg-gray-100 dark:hover:bg-slate-800/50 ${
        isSelected
          ? "bg-blue-50 dark:bg-slate-800 border-l-4 border-l-blue-500"
          : display.unread
          ? "bg-blue-50/50 dark:bg-slate-700/40"
          : ""
      }`}
    >
      <div className="flex items-center justify-between">
        {/* Left Side: Avatar + Name */}
        <div className="flex items-center space-x-3 flex-1 min-w-0">
          <div className="relative">
            {item.type === "conversation" ? (
              // Messages: normal display with larger avatar
              <>
                {display.avatar ? (
                  <Image
                    src={display.avatar}
                    alt={display.title}
                    width={48}
                    height={48}
                    className="rounded-full"
                  />
                ) : (
                  <div className="w-12 h-12 bg-gray-300 dark:bg-slate-600 rounded-full flex items-center justify-center">
                    <span className="text-gray-600 dark:text-slate-300 text-lg font-medium">
                      {display.title.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
              </>
            ) : (
              (() => {
                const hasSecondAvatar =
                  display.avatars?.list && display.avatars.list.length > 0;

                return (
                  <div className="relative flex items-center">
                    {/* Main avatar (always visible) */}
                    {display.avatar ? (
                      <div className={`relative z-0 rounded-full overflow-hidden border-2 border-gray-200 dark:border-slate-800 ${
                        hasSecondAvatar ? 'w-9 h-9' : 'w-12 h-12'
                      }`}>
                        <Image
                          src={display.avatar}
                          alt="Main commenter"
                          width={hasSecondAvatar ? 36 : 48}
                          height={hasSecondAvatar ? 36 : 48}
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className={`relative z-0 bg-gray-300 dark:bg-slate-600 rounded-full flex items-center justify-center border-2 border-gray-200 dark:border-slate-800 ${
                        hasSecondAvatar ? 'w-9 h-9' : 'w-12 h-12'
                      }`}>
                        <span className={`text-gray-600 dark:text-slate-300 font-medium ${
                          hasSecondAvatar ? 'text-sm' : 'text-lg'
                        }`}>
                          {display.title.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}

                    {/* Second avatar (if any) - in front, offset below */}
                    {hasSecondAvatar && (
                      <div className="relative z-10 -ml-6 mt-4 w-9 h-9 rounded-full overflow-hidden border-2 border-gray-200 dark:border-slate-800">
                        <Image
                          src={display.avatars!.list[0]}
                          alt="Secondary commenter"
                          width={36}
                          height={36}
                          className="object-cover"
                        />
                        {display.avatars?.remainingCount &&
                          display.avatars.remainingCount > 0 && (
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                              <span className="text-white text-xs font-semibold">
                                +{display.avatars.remainingCount}
                              </span>
                            </div>
                          )}
                      </div>
                    )}
                  </div>
                );
              })()
            )}

            {display.unread && display.unreadCount > 0 && (
              <div className={`absolute -bottom-1 -right-1 ${
                display.unreadCount > 9 ? 'min-w-5 px-1' : 'w-5'
              } h-5 bg-orange-500 rounded-full flex items-center justify-center z-30`}>
                <span className="text-xs font-bold text-white">
                  {display.unreadCount > 99 ? '99+' : display.unreadCount}
                </span>
              </div>
            )}
            {display.unread && display.unreadCount === 0 && (
              <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-orange-500 rounded-full z-30" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <h3
              className={`font-medium truncate text-sm ${
                display.unread ? "text-gray-900 dark:text-slate-100" : "text-gray-700 dark:text-slate-300"
              }`}
            >
              {display.title}
            </h3>
            <p
              className={`text-xs truncate mt-0.5 ${
                display.unread ? "text-gray-600 dark:text-slate-300" : "text-gray-600 dark:text-slate-400"
              }`}
            >
              {display.preview || "No message"}
            </p>
            {display.subtitle && (
              <p className="text-xs text-gray-600 dark:text-slate-500 truncate mt-0.5">
                {display.subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Right Side: Time + Icon */}
        <div className="flex flex-col items-end space-y-2 ml-2">
          <div className="flex items-center space-x-2">
            <span className="text-xs text-gray-600 dark:text-slate-500 whitespace-nowrap">
              {formatTime(new Date(timestamp))}
            </span>
          </div>

          <div className="flex items-center space-x-2">
            {/* Icon raw without background */}
            {display.icon === "envelope" ? (
              <svg
                className={`w-6 h-6 ${
                  display.unread ? "text-orange-500" : "text-gray-600 dark:text-slate-400"
                }`}
                fill="currentColor"
                viewBox="0 0 22 22"
              >
                <path d="M1.83331 7.93675L10.7116 12.5542C10.8007 12.6006 10.8996 12.6247 11 12.6247C11.1004 12.6247 11.1993 12.6006 11.2883 12.5542L20.1666 7.93758V15.9584C20.1667 16.6502 19.902 17.3158 19.4269 17.8186C18.9518 18.3214 18.3023 18.6234 17.6116 18.6626L17.4583 18.6667H4.54165C3.84986 18.6668 3.18429 18.4021 2.68145 17.927C2.17862 17.4519 1.87665 16.8024 1.83748 16.1117L1.83331 15.9584V7.93675ZM4.54165 3.66675H17.4583C18.1501 3.6667 18.8157 3.93138 19.3185 4.40647C19.8213 4.88157 20.1233 5.53108 20.1625 6.22175L20.1666 6.37508V6.52841L11.5075 11.0312C11.1894 11.1966 10.8106 11.1966 10.4925 11.0312L1.83331 6.52841V6.37508C1.83327 5.6833 2.09794 5.01772 2.57304 4.51489C3.04814 4.01205 3.69764 3.71008 4.38831 3.67091L4.54165 3.66675Z" />
              </svg>
            ) : (
              <svg
                className={`w-6 h-6 ${
                  display.unread ? "text-orange-500" : "text-gray-600 dark:text-slate-400"
                }`}
                fill="currentColor"
                viewBox="0 0 22 22"
              >
                <path d="M20.1668 11.7895C20.1668 13.8887 19.0851 15.7495 17.4168 16.9229L16.1885 19.627C15.9043 20.2412 15.0793 20.3604 14.6485 19.8379L13.2918 18.2062C11.5868 18.2062 10.0193 17.6287 8.82764 16.6662L9.37764 16.0154C13.6126 15.6945 16.9585 12.3395 16.9585 8.2512C16.9585 7.55453 16.8576 6.86703 16.6743 6.20703C18.7551 7.30703 20.1668 9.39703 20.1668 11.7895Z" />
                <path d="M14.9418 5.56677C13.8693 3.36677 11.4768 1.83594 8.7085 1.83594C4.9135 1.83594 1.8335 4.7051 1.8335 8.2526C1.8335 10.3518 2.91516 12.2126 4.5835 13.3859L5.81183 16.0901C6.096 16.7043 6.921 16.8143 7.35183 16.3009L7.856 15.6959L8.7085 14.6693C12.5035 14.6693 15.5835 11.8001 15.5835 8.2526C15.5835 7.2901 15.3543 6.3826 14.9418 5.56677Z" />
              </svg>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

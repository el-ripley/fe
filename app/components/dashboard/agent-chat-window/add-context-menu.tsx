"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { useSelector } from "react-redux";
import { AtSign, X, Loader2 } from "lucide-react";
import Image from "next/image";
import { RootState } from "../../../../lib/store/store";
import { 
  useGetConversationsQuery,
  useLazyGetConversationsQuery 
} from "../../../../lib/store/api";
import { 
  useGetRootCommentsQuery,
  useLazyGetRootCommentsQuery 
} from "../../../../lib/store/api";
import { 
  useGetMyFacebookPagesQuery,
  useLazyListPostsQuery,
  useLazyGetPageScopeUsersByPagesQuery 
} from "../../../../lib/store/api";
import type { ConversationItemStore, ConversationStore } from "@/types/store/conversations.store";
import type { RootCommentItemStore, RootComment, LatestComment } from "@/types/store/comments.store";
import type { FacebookPageInfo } from "@/types/api/facebook-inbox-sync.api";
import type { PostListItem } from "@/types/api/facebook-posts.api";
import type { PageScopeUserItem } from "@/types/api/facebook-inbox-sync.api";
import type { Conversation as ConversationAPI } from "@/types/api/messages.api";

export interface FBRefTag {
  type: 'inbox' | 'comment_thread' | 'post' | 'user' | 'fan_page';
  id: string;
  displayName?: string;
  displayAvatar?: string | null;
}

interface AddContextMenuProps {
  onSelectRef: (ref: FBRefTag) => void;
  selectedRefs: FBRefTag[];
}

// Union type for conversation items from store or API
type ConversationItemUnion = ConversationItemStore | {
  conversation: ConversationAPI;
  latest_message: { text: string | null } | null;
};

type MenuView = 'main' | 'inbox' | 'comment_thread' | 'page' | 'posts' | 'users' | 'page_posts' | 'page_users';

// Type guard to check if comment is RootComment
function isRootComment(comment: RootComment | LatestComment): comment is RootComment {
  return 'page_name' in comment;
}

// Helper to get conversation ID from either ConversationStore or Conversation API
function getConversationId(conversation: ConversationStore | ConversationAPI): string {
  return 'id' in conversation ? conversation.id : conversation.conversation_id;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function AddContextMenu({ onSelectRef, selectedRefs }: AddContextMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [menuPosition, setMenuPosition] = useState<{ left: number; bottom: number } | null>(null);
  const [currentView, setCurrentView] = useState<MenuView>('main');
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Get conversations from Redux state
  const conversations = useSelector((state: RootState) => state.conversations.conversations);
  const rootComments = useSelector((state: RootState) => state.comments.rootComments);

  // API queries
  const { data: conversationsData, isLoading: isLoadingConversations } = useGetConversationsQuery(
    { limit: 20 },
    { skip: currentView !== 'inbox' || conversations.length > 0 }
  );
  const [triggerGetConversations] = useLazyGetConversationsQuery();

  const { data: rootCommentsData, isLoading: isLoadingRootComments } = useGetRootCommentsQuery(
    { limit: 20 },
    { skip: currentView !== 'comment_thread' || rootComments.length > 0 }
  );
  const [triggerGetRootComments] = useLazyGetRootCommentsQuery();

  const { data: pagesData, isLoading: isLoadingPages } = useGetMyFacebookPagesQuery(
    undefined,
    { skip: currentView !== 'page' && currentView !== 'posts' && currentView !== 'users' }
  );

  const [triggerListPosts, { data: postsData, isLoading: isLoadingPosts }] = useLazyListPostsQuery();
  const [triggerGetUsers, { data: usersData, isLoading: isLoadingUsers }] = useLazyGetPageScopeUsersByPagesQuery();

  const MENU_WIDTH = 320; // w-80

  // Compute menu position when opening (so menu is not clipped by overflow-hidden parent)
  const computeMenuPosition = useCallback(() => {
    if (!buttonRef.current) return null;
    const rect = buttonRef.current.getBoundingClientRect();
    // Prefer left-aligned with button; if menu would overflow right, shift left so it stays in viewport
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - MENU_WIDTH - 8));
    return {
      left,
      bottom: window.innerHeight - rect.top + 8,
    };
  }, []);

  useEffect(() => {
    if (!isOpen || !buttonRef.current) {
      setMenuPosition(null);
      return;
    }
    setMenuPosition(computeMenuPosition());
  }, [isOpen, computeMenuPosition]);

  // Update position on scroll/resize when menu is open
  useEffect(() => {
    if (!isOpen || !buttonRef.current) return;
    const updatePosition = () => {
      const pos = computeMenuPosition();
      if (pos) setMenuPosition(pos);
    };
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [isOpen, computeMenuPosition]);

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setCurrentView('main');
        setSelectedPageId(null);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  // Fetch conversations if not in state
  useEffect(() => {
    if (currentView === 'inbox' && conversations.length === 0 && !isLoadingConversations) {
      triggerGetConversations({ limit: 20 });
    }
  }, [currentView, conversations.length, isLoadingConversations, triggerGetConversations]);

  // Fetch root comments if not in state
  useEffect(() => {
    if (currentView === 'comment_thread' && rootComments.length === 0 && !isLoadingRootComments) {
      triggerGetRootComments({ limit: 20 });
    }
  }, [currentView, rootComments.length, isLoadingRootComments, triggerGetRootComments]);

  // Fetch posts when page is selected
  useEffect(() => {
    if (currentView === 'page_posts' && selectedPageId) {
      triggerListPosts({ pageId: selectedPageId, limit: 50 });
    }
  }, [currentView, selectedPageId, triggerListPosts]);

  // Fetch users when page is selected
  useEffect(() => {
    if (currentView === 'page_users' && selectedPageId) {
      triggerGetUsers({ pageIds: [selectedPageId] });
    }
  }, [currentView, selectedPageId, triggerGetUsers]);

  const handleButtonClick = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setCurrentView('main');
      setSelectedPageId(null);
    }
  };

  const handleSelectInbox = (conversationItem: ConversationItemUnion) => {
    const conversation = conversationItem.conversation;
    const user = conversation.user_info;
    const conversationId = getConversationId(conversation);
    const ref: FBRefTag = {
      type: 'inbox',
      id: conversationId,
      displayName: user?.name || conversation.participants?.[0]?.name || 'Unknown',
      displayAvatar: user?.profile_pic || conversation.participants?.[0]?.profile_pic || null,
    };
    onSelectRef(ref);
    setIsOpen(false);
    setCurrentView('main');
  };

  const handleSelectCommentThread = (commentThread: RootCommentItemStore) => {
    const latestCommenter = commentThread.latest_comment || commentThread.root_comment;
    const ref: FBRefTag = {
      type: 'comment_thread',
      id: commentThread.conversation_id, // Use conversation_id (UUID) instead of root_comment_id
      displayName: latestCommenter.fpsu_name || (isRootComment(latestCommenter) ? latestCommenter.page_name : null) || 'Unknown',
      displayAvatar: latestCommenter.fpsu_profile_pic || (isRootComment(latestCommenter) ? latestCommenter.page_avatar : null) || null,
    };
    onSelectRef(ref);
    setIsOpen(false);
    setCurrentView('main');
  };

  const handleSelectPost = (post: PostListItem) => {
    const ref: FBRefTag = {
      type: 'post',
      id: post.id,
      displayName: post.message ? post.message.substring(0, 50) + (post.message.length > 50 ? '...' : '') : 'Post',
      displayAvatar: null, // Will use page avatar
    };
    onSelectRef(ref);
    setIsOpen(false);
    setCurrentView('main');
    setSelectedPageId(null);
  };

  const handleSelectUser = (user: PageScopeUserItem) => {
    const userInfo = user.user_info as { name?: string; profile_pic?: string } | null;
    const ref: FBRefTag = {
      type: 'user',
      id: user.id,
      displayName: userInfo?.name || 'Unknown User',
      displayAvatar: userInfo?.profile_pic || null,
    };
    onSelectRef(ref);
    setIsOpen(false);
    setCurrentView('main');
    setSelectedPageId(null);
  };

  const handleSelectPage = (page: FacebookPageInfo) => {
    // For page selection, directly insert the fan_page tag
    const ref: FBRefTag = {
      type: 'fan_page',
      id: page.page_id,
      displayName: page.name || 'Unknown Page',
      displayAvatar: page.avatar || null,
    };
    onSelectRef(ref);
    setIsOpen(false);
    setCurrentView('main');
    setSelectedPageId(null);
  };

  const handleSelectPageForPostsOrUsers = (page: FacebookPageInfo) => {
    setSelectedPageId(page.page_id);
    // Navigate to page_posts or page_users based on current view
    if (currentView === 'posts') {
      setCurrentView('page_posts');
    } else if (currentView === 'users') {
      setCurrentView('page_users');
    }
  };

  // Get available conversations (from state or API)
  const availableConversations = conversations.length > 0 
    ? conversations 
    : (conversationsData?.items || []).map(item => ({
        conversation: item.conversation,
        latest_message: item.latest_message,
      }));

  // Get available comment threads (from state or API)
  const availableCommentThreads = rootComments.length > 0
    ? rootComments
    : (rootCommentsData?.items || []);

  const pages = pagesData?.pages || [];
  const posts = postsData?.posts || [];
  const users = usersData?.users || [];
  const selectedPage = pages.find(p => p.page_id === selectedPageId);

  return (
    <>
      {/* @ Button */}
      <button
        ref={buttonRef}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        onClick={handleButtonClick}
        className="h-8 w-8 md:h-9 md:w-9 bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-slate-300 rounded-lg hover:bg-slate-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed relative flex items-center justify-center"
        title="Add Context"
      >
        <AtSign className="w-3.5 h-3.5 md:w-4 md:h-4" />
        {/* Tooltip when hovering */}
        {isHovering && (
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-200 text-xs rounded whitespace-nowrap pointer-events-none z-50">
            Add Context
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800"></div>
          </div>
        )}
      </button>

      {/* Menu: render in portal with fixed position so it's not clipped by overflow-hidden ancestors */}
      {isOpen && menuPosition && typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            className="fixed w-80 bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-xl z-[9999] max-h-96 overflow-hidden flex flex-col"
            style={{ left: menuPosition.left, bottom: menuPosition.bottom }}
          >
          {/* Header */}
          <div className="p-3 border-b border-gray-200 dark:border-slate-700 flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-700 dark:text-slate-200">
              {currentView === 'main' && 'Add Context'}
              {currentView === 'inbox' && 'Select Conversation'}
              {currentView === 'comment_thread' && 'Select Comment Thread'}
              {currentView === 'page' && 'Select Page'}
              {currentView === 'posts' && 'Select Page for Posts'}
              {currentView === 'users' && 'Select Page for Users'}
              {currentView === 'page_posts' && `Posts - ${selectedPage?.name || ''}`}
              {currentView === 'page_users' && `Users - ${selectedPage?.name || ''}`}
            </h3>
            {currentView !== 'main' && (
              <button
                onClick={() => {
                  if (currentView.startsWith('page_')) {
                    // Go back to posts or users selection
                    if (currentView === 'page_posts') {
                      setCurrentView('posts');
                    } else {
                      setCurrentView('users');
                    }
                    setSelectedPageId(null);
                  } else {
                    setCurrentView('main');
                    setSelectedPageId(null);
                  }
                }}
                className="p-1 text-gray-500 dark:text-slate-400 hover:text-slate-200 rounded transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            {currentView === 'main' && (
              <div className="p-2 space-y-1">
                <button
                  onClick={() => setCurrentView('inbox')}
                  className="w-full text-left px-3 py-2 rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors text-sm text-gray-700 dark:text-slate-200"
                >
                  Inbox
                </button>
                <button
                  onClick={() => setCurrentView('comment_thread')}
                  className="w-full text-left px-3 py-2 rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors text-sm text-gray-700 dark:text-slate-200"
                >
                  Comment Thread
                </button>
                <button
                  onClick={() => setCurrentView('page')}
                  className="w-full text-left px-3 py-2 rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors text-sm text-gray-700 dark:text-slate-200"
                >
                  Page
                </button>
                <button
                  onClick={() => setCurrentView('posts')}
                  className="w-full text-left px-3 py-2 rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors text-sm text-gray-700 dark:text-slate-200"
                >
                  Posts
                </button>
                <button
                  onClick={() => setCurrentView('users')}
                  className="w-full text-left px-3 py-2 rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors text-sm text-gray-700 dark:text-slate-200"
                >
                  Users
                </button>
              </div>
            )}

            {currentView === 'inbox' && (
              <div className="p-2 space-y-1">
                {isLoadingConversations && conversations.length === 0 ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                  </div>
                ) : availableConversations.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 dark:text-slate-400 text-sm">No conversations found</div>
                ) : (
                  availableConversations.map((conv) => {
                    const user = conv.conversation.user_info;
                    const avatar = user?.profile_pic || conv.conversation.participants?.[0]?.profile_pic || null;
                    const name = user?.name || conv.conversation.participants?.[0]?.name || 'Unknown';
                    const latestMessage = conv.latest_message?.text || '';
                    const conversationId = getConversationId(conv.conversation);
                    
                    return (
                      <button
                        key={conversationId}
                        onClick={() => handleSelectInbox(conv)}
                        className="w-full text-left px-3 py-2 rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-2"
                      >
                        {avatar && (
                          <Image
                            src={avatar}
                            alt={name}
                            width={32}
                            height={32}
                            className="rounded-full flex-shrink-0"
                          />
                        )}
                        {!avatar && (
                          <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-slate-600 flex-shrink-0 flex items-center justify-center text-xs text-gray-500 dark:text-slate-300">
                            {name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="text-sm text-gray-700 dark:text-slate-200 truncate">{name}</div>
                          {latestMessage && (
                            <div className="text-xs text-gray-500 dark:text-slate-400 truncate">{latestMessage}</div>
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            )}

            {currentView === 'comment_thread' && (
              <div className="p-2 space-y-1">
                {isLoadingRootComments && rootComments.length === 0 ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                  </div>
                ) : availableCommentThreads.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 dark:text-slate-400 text-sm">No comment threads found</div>
                ) : (
                  availableCommentThreads.map((thread) => {
                    const latestCommenter = thread.latest_comment || thread.root_comment;
                    const avatar = latestCommenter.fpsu_profile_pic || (isRootComment(latestCommenter) ? latestCommenter.page_avatar : null) || null;
                    const name = latestCommenter.fpsu_name || (isRootComment(latestCommenter) ? latestCommenter.page_name : null) || 'Unknown';
                    const message = latestCommenter.message || '';
                    
                    return (
                      <button
                        key={thread.root_comment_id}
                        onClick={() => handleSelectCommentThread(thread)}
                        className="w-full text-left px-3 py-2 rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-2"
                      >
                        {avatar && (
                          <Image
                            src={avatar}
                            alt={name}
                            width={32}
                            height={32}
                            className="rounded-full flex-shrink-0"
                          />
                        )}
                        {!avatar && (
                          <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-slate-600 flex-shrink-0 flex items-center justify-center text-xs text-gray-500 dark:text-slate-300">
                            {name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="text-sm text-gray-700 dark:text-slate-200 truncate">{name}</div>
                          {message && (
                            <div className="text-xs text-gray-500 dark:text-slate-400 truncate">{message}</div>
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            )}

            {currentView === 'page' && (
              <div className="p-2 space-y-1">
                {isLoadingPages ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                  </div>
                ) : pages.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 dark:text-slate-400 text-sm">No pages found</div>
                ) : (
                  pages.map((page) => (
                    <button
                      key={page.page_id}
                      onClick={() => handleSelectPage(page)}
                      className="w-full text-left px-3 py-2 rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-2"
                    >
                      {page.avatar && (
                        <Image
                          src={page.avatar}
                          alt={page.name || 'Page'}
                          width={32}
                          height={32}
                          className="rounded-full flex-shrink-0"
                        />
                      )}
                      {!page.avatar && (
                        <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-slate-600 flex-shrink-0 flex items-center justify-center text-xs text-slate-300">
                          {(page.name || 'P').charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-gray-700 dark:text-slate-200 truncate">{page.name || 'Unknown Page'}</div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}

            {(currentView === 'posts' || currentView === 'users') && (
              <div className="p-2 space-y-1">
                {isLoadingPages ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                  </div>
                ) : pages.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 dark:text-slate-400 text-sm">No pages found</div>
                ) : (
                  pages.map((page) => (
                    <button
                      key={page.page_id}
                      onClick={() => handleSelectPageForPostsOrUsers(page)}
                      className="w-full text-left px-3 py-2 rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-2"
                    >
                      {page.avatar && (
                        <Image
                          src={page.avatar}
                          alt={page.name || 'Page'}
                          width={32}
                          height={32}
                          className="rounded-full flex-shrink-0"
                        />
                      )}
                      {!page.avatar && (
                        <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-slate-600 flex-shrink-0 flex items-center justify-center text-xs text-slate-300">
                          {(page.name || 'P').charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-gray-700 dark:text-slate-200 truncate">{page.name || 'Unknown Page'}</div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}

            {currentView === 'page_posts' && (
              <div className="p-2 space-y-1">
                {isLoadingPosts ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                  </div>
                ) : posts.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 dark:text-slate-400 text-sm">No posts found</div>
                ) : (
                  posts.map((post) => {
                    const pageAvatar = selectedPage?.avatar || null;
                    const postText = post.message || '';
                    const postImage = post.full_picture || post.photo_link || null;
                    
                    return (
                      <button
                        key={post.id}
                        onClick={() => handleSelectPost(post)}
                        className="w-full text-left px-3 py-2 rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-2"
                      >
                        {postImage ? (
                          <Image
                            src={postImage}
                            alt="Post image"
                            width={32}
                            height={32}
                            className="rounded flex-shrink-0 object-cover"
                          />
                        ) : pageAvatar ? (
                          <Image
                            src={pageAvatar}
                            alt={selectedPage?.name || 'Page'}
                            width={32}
                            height={32}
                            className="rounded-full flex-shrink-0"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-slate-600 flex-shrink-0 flex items-center justify-center text-xs text-gray-500 dark:text-slate-300">
                            {(selectedPage?.name || 'P').charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="text-sm text-gray-700 dark:text-slate-200 truncate">
                            {postText || 'Post'}
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            )}

            {currentView === 'page_users' && (
              <div className="p-2 space-y-1">
                {isLoadingUsers ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                  </div>
                ) : users.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 dark:text-slate-400 text-sm">No users found</div>
                ) : (
                  users.map((user) => {
                    const userInfo = user.user_info as { name?: string; profile_pic?: string } | null;
                    const avatar = userInfo?.profile_pic || null;
                    const name = userInfo?.name || 'Unknown User';
                    
                    return (
                      <button
                        key={user.id}
                        onClick={() => handleSelectUser(user)}
                        className="w-full text-left px-3 py-2 rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-2"
                      >
                        {avatar && (
                          <Image
                            src={avatar}
                            alt={name}
                            width={32}
                            height={32}
                            className="rounded-full flex-shrink-0"
                          />
                        )}
                        {!avatar && (
                          <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-slate-600 flex-shrink-0 flex items-center justify-center text-xs text-gray-500 dark:text-slate-300">
                            {name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="text-sm text-gray-700 dark:text-slate-200 truncate">{name}</div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}


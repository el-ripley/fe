"use client";

import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../lib/store/store";
import { useDashboard } from "./useDashboard";
import { useIsMobile } from "../../lib/hooks/useIsMobile";
import { DashboardHeader } from "../components/dashboard/header/dashboard-header";
import { ConversationList } from "../components/dashboard/conversation-list/conversation-list";
import { ConversationView } from "../components/dashboard/conversation-view/conversation-view";
import { AgentChatWindow } from "../components/dashboard/agent-chat-window/agent-chat-window";
import { FloatingAgentButton } from "../components/dashboard/floating-agent-button";
import {
  SendDirectMessageModal,
} from "../components/dashboard/modals";
import ProtectedRoute from "../components/ProtectedRoute";
import { useDashboardSocketListeners } from "../../lib/socketio/hooks";
import { useAutoSync } from "../../lib/hooks/useAutoSync";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";

export function DashboardContent() {
  const { user, isLoading } = useSelector((state: RootState) => state.auth);

  // Register all global socket listeners for dashboard
  useDashboardSocketListeners();

  // Auto-sync pages that have no data
  useAutoSync();

  const dispatch = useDispatch();
  const isMobile = useIsMobile();
  const isAgentWindowOpenOnMobile = useSelector(
    (state: RootState) => state.dashboardUI.isAgentWindowOpenOnMobile,
  );

  const {
    // State
    selectedItemInfo,

    // Modal state
    isSendMessageModalOpen,
    sendMessageModalData,

    // Actions
    selectItem,
    handleMarkAsUnread,
    clearSelection,

    // Modal handlers
    openSendMessageModal,
    closeSendMessageModal,
  } = useDashboard();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-950">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 dark:border-blue-400 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-slate-100">Loading...</h2>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-950">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-slate-100">
            Could not find user data
          </h2>
          <button
            onClick={() => (window.location.href = "/")}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Back to home
          </button>
        </div>
      </div>
    );
  }

  // Mobile + conversation detail: hide header to maximize messages area
  const showHeader = !isMobile || !selectedItemInfo.isSelected;

  return (
    <div className="h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-slate-100 overflow-hidden flex flex-col">
      {showHeader && <DashboardHeader />}

      <div className="relative flex-1 min-h-0">
        {/* Mobile: full-screen list OR full-screen conversation (no 3-column layout) */}
        {isMobile ? (
          <>
            {/* Background: always full screen, not pushed when agent opens */}
            <div className="h-full w-full">
              {!selectedItemInfo.isSelected ? (
                <ConversationList
                  selectedItemInfo={selectedItemInfo}
                  onSelectItem={selectItem}
                />
              ) : (
                <ConversationView
                  selectedItemInfo={selectedItemInfo}
                  onOpenFileModal={() => {}}
                  onOpenSendMessageModal={openSendMessageModal}
                  onMarkAsUnread={handleMarkAsUnread}
                  onBack={clearSelection}
                />
              )}
            </div>
            {/* Agent modal: overlay 90% from right, does not push content */}
            {isAgentWindowOpenOnMobile && (
              <div className="fixed inset-y-0 right-0 w-[90%] z-50 bg-white dark:bg-slate-950 flex flex-col shadow-[-4px_0_24px_rgba(0,0,0,0.4)]">
                <AgentChatWindow />
              </div>
            )}
            <FloatingAgentButton />
          </>
        ) : (
          /* Desktop: 3-panel layout as before */
          <PanelGroup direction="horizontal" className="h-full">
            <Panel defaultSize={25} minSize={15} maxSize={40} className="flex">
              <ConversationList
                selectedItemInfo={selectedItemInfo}
                onSelectItem={selectItem}
              />
            </Panel>
            <PanelResizeHandle className="w-1 bg-gray-200 dark:bg-slate-800 hover:bg-blue-500 dark:hover:bg-blue-600 transition-colors cursor-col-resize active:bg-blue-500" />
            <Panel defaultSize={50} minSize={30} className="flex">
              <ConversationView
                selectedItemInfo={selectedItemInfo}
                onOpenFileModal={() => {}}
                onOpenSendMessageModal={openSendMessageModal}
                onMarkAsUnread={handleMarkAsUnread}
                onBack={clearSelection}
              />
            </Panel>
            <PanelResizeHandle className="w-1 bg-gray-200 dark:bg-slate-800 hover:bg-blue-500 dark:hover:bg-blue-600 transition-colors cursor-col-resize active:bg-blue-500" />
            <Panel defaultSize={25} minSize={15} maxSize={40} className="flex">
              <AgentChatWindow />
            </Panel>
          </PanelGroup>
        )}
      </div>

      {/* Send Direct Message Modal */}
      {sendMessageModalData && (
        <SendDirectMessageModal
          isOpen={isSendMessageModalOpen}
          onClose={closeSendMessageModal}
          commenterInfo={{
            name: sendMessageModalData.commenterName,
            avatar: sendMessageModalData.commenterAvatar,
            commentText: sendMessageModalData.commentText,
            commentId: sendMessageModalData.commentId,
          }}
        />
      )}
    </div>
  );
}

// Default export for direct access to /dashboard URL - wrapped with ProtectedRoute
export default function Dashboard() {
  return (
    <ProtectedRoute requireAuth={true}>
      <DashboardContent />
    </ProtectedRoute>
  );
}


"use client";

import { useCallback, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { customToast } from "@/lib/utils/toast";
import type { CommentStore } from "@/types/store/comments.store";
import type { SelectedContent } from "@/lib/store/selectors/content";
import { useComments } from "@/lib/hooks/useComments";
import {
  selectSelectedItemInfo,
  selectSelectedContent,
  selectSelectedCommentForReply,
} from "@/lib/store/selectors/content";
import { useMemo } from "react";
import {
  setSelectedCommentForReply,
  clearSelectedCommentForReply,
} from "@/lib/store/slice";
import { handleErrorWithCustomToast } from "@/lib/utils/errorHandler";

interface UseCommentActionsProps {
  onOpenSendMessageModal?: (data: {
    commentId: string;
    commenterName: string;
    commenterAvatar: string | null;
    commentText: string;
  }) => void;
}

export function useCommentActions({
  onOpenSendMessageModal,
}: UseCommentActionsProps = {}) {
  const dispatch = useDispatch();
  const comments = useComments();

  const selectedItemInfo = useSelector(selectSelectedItemInfo);
  const selectedContent = useSelector(selectSelectedContent);
  const selectedCommentIdForReply = useSelector(selectSelectedCommentForReply);

  // Delete confirmation modal state
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    comment: CommentStore | null;
    isLoading: boolean;
  }>({
    isOpen: false,
    comment: null,
    isLoading: false,
  });


  const interactWithComment = useCallback(
    async (commentId: string, action: "hide" | "unhide" | "delete") => {
      // Pass rootCommentId for optimistic updates
      await comments.interactWithComment(
        commentId,
        action,
        selectedItemInfo.id || undefined,
      );
    },
    [comments, selectedItemInfo.id],
  );

  const handleOpenSendMessageModal = (comment: CommentStore) => {
    if (!onOpenSendMessageModal || selectedContent?.type !== "comment") return;

    const commentId = comment.id;
    const commenterName =
      comment.author_kind === "page"
        ? selectedContent.item.root_comment.page_name || "Page"
        : comment.fpsu_name || "Unknown User";
    const commenterAvatar =
      comment.author_kind === "page"
        ? selectedContent.item.root_comment.page_avatar
        : comment.fpsu_profile_pic || null;
    const commentText = comment.message || "";

    onOpenSendMessageModal({
      commentId,
      commenterName,
      commenterAvatar,
      commentText,
    });
  };

  const handleToggleHide = async (comment: CommentStore) => {
    const commentId = comment.id;
    const currentlyHidden = comment.is_hidden;

    try {
      if (currentlyHidden) await interactWithComment(commentId, "unhide");
      else await interactWithComment(commentId, "hide");
    } catch (error) {
      handleErrorWithCustomToast(error, "interactWithComment");
    }
  };

  const handleRemove = (comment: CommentStore) => {
    setDeleteModal({
      isOpen: true,
      comment,
      isLoading: false,
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteModal.comment) return;

    const commentId = deleteModal.comment.id;

    setDeleteModal((prev) => ({ ...prev, isLoading: true }));

    try {
      await interactWithComment(commentId, "delete");
    } catch (error) {
      handleErrorWithCustomToast(error, "deleteComment");
    } finally {
      setDeleteModal({ isOpen: false, comment: null, isLoading: false });
    }
  };

  const handleCloseDeleteModal = () => {
    setDeleteModal({ isOpen: false, comment: null, isLoading: false });
  };

  const selectCommentForReply = useCallback(
    (commentId: string) => {
      if (selectedItemInfo.id && selectedItemInfo.type === "comment") {
        dispatch(
          setSelectedCommentForReply({
            rootCommentId: selectedItemInfo.id,
            commentId,
          }),
        );
      }
    },
    [dispatch, selectedItemInfo.id, selectedItemInfo.type],
  );

  const clearCommentForReply = useCallback(() => {
    if (selectedItemInfo.id && selectedItemInfo.type === "comment") {
      dispatch(
        clearSelectedCommentForReply({
          rootCommentId: selectedItemInfo.id,
        }),
      );
    }
  }, [dispatch, selectedItemInfo.id, selectedItemInfo.type]);

  const isCommentValidForReply = useCallback(
    (commentId: string, selectedContent: SelectedContent): boolean => {
      if (!selectedContent || selectedContent.type !== "comment") return false;

      const thread = selectedContent.data;
      const commentIndex = thread.comment_ids_to_index[commentId];
      if (commentIndex === undefined) return false;

      const comment = thread.comments[commentIndex];
      if (!comment) return false;

      // Check if comment is deleted
      if (comment.deleted_at !== null) return false;

      // Check if root comment is deleted
      const rootComment = selectedContent.item.root_comment;
      if (rootComment.deleted_at !== null) return false;

      // If comment has a parent, check if parent is valid
      if (comment.parent_comment_id) {
        const parentIndex =
          thread.comment_ids_to_index[comment.parent_comment_id];
        if (parentIndex === undefined) return false;

        const parentComment = thread.comments[parentIndex];
        if (!parentComment || parentComment.deleted_at !== null) return false;
      }

      return true;
    },
    [],
  );

  const handleSelectComment = (comment: CommentStore) => {
    if (!selectedContent) return;

    // Check if comment is valid for reply
    const isValid = isCommentValidForReply(comment.id, selectedContent);
    if (!isValid) return;

    if (selectedCommentIdForReply === comment.id) {
      clearCommentForReply();
    } else {
      selectCommentForReply(comment.id);
    }
  };

  const _findValidCommentForReply = useCallback(
    (selectedContent: SelectedContent): string | null => {
      if (!selectedContent || selectedContent.type !== "comment") return null;

      const thread = selectedContent.data;
      const rootComment = selectedContent.item.root_comment;

      // Check if root comment is deleted
      if (rootComment.deleted_at !== null) return null;

      // Try to find the latest valid comment (iterate from end to start)
      for (let i = thread.comments.length - 1; i >= 0; i--) {
        const comment = thread.comments[i];
        if (isCommentValidForReply(comment.id, selectedContent)) {
          return comment.id;
        }
      }

      // If no comment is valid, return null
      return null;
    },
    [isCommentValidForReply],
  );

  const handleReplyToComment = useCallback(
    async (currentDraft: {
      text: string;
      image_urls: string[];
      video_urls: string[];
    }) => {
      if (
        !selectedItemInfo.id ||
        !selectedItemInfo.type ||
        !currentDraft ||
        !selectedContent
      ) {
        customToast.error("No valid comment found to reply to.");
        return;
      }
      const { text, image_urls, video_urls } = currentDraft;

      let commentId: string | null = null;

      if (selectedCommentIdForReply) {
        if (isCommentValidForReply(selectedCommentIdForReply, selectedContent))
          commentId = selectedCommentIdForReply;
      }

      if (!commentId) commentId = _findValidCommentForReply(selectedContent);

      // If still no valid comment found, show error and return
      if (!commentId) {
        customToast.error(
          "No valid comment found to reply to. All comments may have been deleted.",
        );
        return;
      }

      const attachmentUrl =
        image_urls.length > 0
          ? image_urls[0]
          : video_urls.length > 0
          ? video_urls[0]
          : undefined;

      await comments.replyToComment(
        commentId,
        text,
        attachmentUrl,
        selectedItemInfo.id,
      );

      dispatch(
        clearSelectedCommentForReply({ rootCommentId: selectedItemInfo.id }),
      );
    },
    [
      selectedItemInfo,
      selectedContent,
      selectedCommentIdForReply,
      isCommentValidForReply,
      _findValidCommentForReply,
      comments,
      dispatch,
    ],
  );

  // Compute selected comment info for the reply input indicator
  const selectedCommentInfo = useMemo(() => {
    if (
      !selectedCommentIdForReply ||
      !selectedContent ||
      selectedContent.type !== "comment"
    )
      return null;

    const thread = selectedContent.data;
    const commentIndex = thread.comment_ids_to_index[selectedCommentIdForReply];
    if (commentIndex === undefined) return null;

    const comment = thread.comments[commentIndex];
    if (!comment) return null;

    // Get author name
    const authorName =
      comment.author_kind === "page"
        ? selectedContent.item.root_comment.page_name || "Page"
        : comment.fpsu_name || "User";

    return {
      id: comment.id,
      message: comment.message || "",
      authorName,
    };
  }, [selectedCommentIdForReply, selectedContent]);

  return {
    handleOpenSendMessageModal,
    handleToggleHide,
    handleRemove,
    handleSelectComment,
    // New comment-related functions
    selectCommentForReply,
    clearCommentForReply,
    isCommentValidForReply,
    handleReplyToComment,
    // Comment selection state
    selectedCommentIdForReply,
    selectedCommentInfo,
    // Delete modal
    deleteModal,
    handleConfirmDelete,
    handleCloseDeleteModal,
  };
}

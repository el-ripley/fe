import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useSocket } from "./useSocket";
import { customToast } from "@/lib/utils/toast";
import { addNotification } from "@/lib/store/slice/notificationsSlice";
import type { NotificationNewPayload } from "../types";
import type { NotificationItem } from "@/types/api/notifications.api";

export const useNotificationEvents = (): void => {
  const { socket } = useSocket();
  const dispatch = useDispatch();

  useEffect(() => {
    if (!socket) {
      return;
    }

    const handleNotificationNew = (payload: NotificationNewPayload) => {
      const notification: NotificationItem = {
        id: payload.id,
        owner_user_id: payload.owner_user_id,
        type: payload.type,
        title: payload.title,
        body: payload.body,
        reference_type: payload.reference_type,
        reference_id: payload.reference_id,
        metadata: payload.metadata as NotificationItem["metadata"],
        is_read: payload.is_read,
        read_at: payload.read_at,
        created_at: payload.created_at,
      };
      dispatch(addNotification(notification));
      customToast.info(payload.title);
    };

    socket.on("notification.new", handleNotificationNew);

    return () => {
      socket.off("notification.new", handleNotificationNew);
    };
  }, [socket, dispatch]);
};

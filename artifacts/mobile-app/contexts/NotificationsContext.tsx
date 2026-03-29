import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from "react";
import { api } from "@/lib/api";
import { useAuth } from "./AuthContext";

export interface AppNotification {
  id: string;
  type: "match" | "like" | "gift" | "message" | "visitor" | "system";
  title: string;
  body: string;
  isRead: boolean;
  fromUserId?: string;
  fromUserPhoto?: string;
  data?: Record<string, any>;
  createdAt: string;
}

interface NotificationsContextType {
  notifications: AppNotification[];
  unreadCount: number;
  isLoading: boolean;
  refresh: () => Promise<void>;
  markRead: (id: string) => void;
  markAllRead: () => Promise<void>;
  addLocalNotification: (n: Omit<AppNotification, "id" | "createdAt" | "isRead">) => void;
}

const NotificationsContext = createContext<NotificationsContextType>({
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  refresh: async () => {},
  markRead: () => {},
  markAllRead: async () => {},
  addLocalNotification: () => {},
});

const DEMO_NOTIFS: AppNotification[] = [
  {
    id: "n1", type: "match", title: "تطابق جديد! 🎉",
    body: "أنت وسارة متطابقان الآن، ابدأ المحادثة!",
    isRead: false, fromUserId: "user_1", fromUserPhoto: "https://picsum.photos/60?random=11",
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: "n2", type: "like", title: "إعجاب جديد ❤️",
    body: "ريم أعجبت بملفك الشخصي",
    isRead: false, fromUserId: "user_3", fromUserPhoto: "https://picsum.photos/60?random=33",
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: "n3", type: "gift", title: "هدية جديدة 🎁",
    body: "نور أرسلت لك باقة ورد 🌹",
    isRead: true, fromUserId: "user_2", fromUserPhoto: "https://picsum.photos/60?random=22",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: "n4", type: "message", title: "رسالة جديدة 💬",
    body: "سارة: مرحباً! كيف حالك؟ 😊",
    isRead: true, fromUserId: "user_1", fromUserPhoto: "https://picsum.photos/60?random=11",
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
  {
    id: "n5", type: "visitor", title: "زيارة جديدة 👀",
    body: "هنادي زارت ملفك الشخصي",
    isRead: true, fromUserId: "user_5", fromUserPhoto: "https://picsum.photos/60?random=55",
    createdAt: new Date(Date.now() - 259200000).toISOString(),
  },
];

export const NotificationsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, token } = useAuth();
  const [notifications, setNotifications] = useState<AppNotification[]>(DEMO_NOTIFS);
  const [isLoading, setIsLoading] = useState(false);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsLoading(true);
    try {
      const data = await api.get("/notifications");
      if (data?.notifications?.length) {
        setNotifications(data.notifications);
      }
    } catch {
      // keep local data if API fails
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      refresh();
      // Poll every 30s for new notifications
      pollingRef.current = setInterval(() => {
        refresh();
        // Simulate incoming notification occasionally
        if (Math.random() < 0.15) {
          const types = ["like", "visitor", "match"] as const;
          const names = ["سارة", "نور", "ريم", "لمى", "هنادي"];
          const photos = [11, 22, 33, 44, 55];
          const idx = Math.floor(Math.random() * names.length);
          const t = types[Math.floor(Math.random() * types.length)];
          const titleMap = { like: `إعجاب جديد ❤️`, visitor: `زيارة جديدة 👀`, match: `تطابق! 🎉` };
          const bodyMap = {
            like: `${names[idx]} أعجبت بك`,
            visitor: `${names[idx]} زارت ملفك`,
            match: `أنت و${names[idx]} متطابقان`,
          };
          setNotifications(prev => [{
            id: "live_" + Date.now(), type: t,
            title: titleMap[t], body: bodyMap[t],
            isRead: false,
            fromUserPhoto: `https://picsum.photos/60?random=${photos[idx]}`,
            createdAt: new Date().toISOString(),
          }, ...prev]);
        }
      }, 30_000);
    }
    return () => { if (pollingRef.current) clearInterval(pollingRef.current); };
  }, [isAuthenticated, refresh]);

  const markRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    api.post(`/notifications/read/${id}`).catch(() => {});
  }, []);

  const markAllRead = useCallback(async () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    try { await api.post("/notifications/read-all"); } catch {}
  }, []);

  const addLocalNotification = useCallback((n: Omit<AppNotification, "id" | "createdAt" | "isRead">) => {
    const notif: AppNotification = {
      ...n, id: "local_" + Date.now(), isRead: false, createdAt: new Date().toISOString(),
    };
    setNotifications(prev => [notif, ...prev]);
  }, []);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <NotificationsContext.Provider value={{ notifications, unreadCount, isLoading, refresh, markRead, markAllRead, addLocalNotification }}>
      {children}
    </NotificationsContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationsContext);

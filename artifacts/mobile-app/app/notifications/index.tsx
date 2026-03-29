import React, { useState } from "react";
import {
  FlatList,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import Colors from "@/constants/colors";

const MOCK_NOTIFS = [
  { id: "1", type: "match", title: "تطابق جديد! 🎉", body: "أنت وسارة متطابقان الآن", isRead: false, createdAt: new Date(Date.now() - 3600000), photo: "https://picsum.photos/40?random=11" },
  { id: "2", type: "like", title: "إعجاب جديد ❤️", body: "نور أعجبت بك", isRead: false, createdAt: new Date(Date.now() - 7200000), photo: "https://picsum.photos/40?random=22" },
  { id: "3", type: "gift", title: "هدية جديدة 🎁", body: "ريم أرسلت لك هدية", isRead: true, createdAt: new Date(Date.now() - 86400000), photo: "https://picsum.photos/40?random=33" },
  { id: "4", type: "message", title: "رسالة جديدة 💬", body: "سارة: مرحباً كيف حالك؟", isRead: true, createdAt: new Date(Date.now() - 172800000), photo: "https://picsum.photos/40?random=11" },
  { id: "5", type: "visitor", title: "زيارة جديدة 👀", body: "لمى زارت ملفك الشخصي", isRead: true, createdAt: new Date(Date.now() - 259200000), photo: "https://picsum.photos/40?random=44" },
];

const ICON_FOR_TYPE: Record<string, string> = {
  match: "❤️", like: "💕", gift: "🎁", message: "💬", visitor: "👀",
};

function timeAgo(date: Date): string {
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "الآن";
  if (mins < 60) return `${mins} دقيقة`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} ساعة`;
  return `${Math.floor(hours / 24)} يوم`;
}

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const [notifs, setNotifs] = useState(MOCK_NOTIFS);
  const topInset = Platform.OS === "web" ? 67 : insets.top;

  const markAllRead = () => setNotifs(prev => prev.map(n => ({ ...n, isRead: true })));

  return (
    <View style={[styles.container, { paddingTop: topInset }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={markAllRead}>
          <Text style={styles.markAllText}>قراءة الكل</Text>
        </TouchableOpacity>
        <Text style={styles.title}>الإشعارات 🔔</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Feather name="arrow-right" size={24} color={Colors.dark.text} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={notifs}
        keyExtractor={n => n.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.notifItem, !item.isRead && styles.notifItemUnread]}
            onPress={() => setNotifs(prev => prev.map(n => n.id === item.id ? { ...n, isRead: true } : n))}
            activeOpacity={0.7}
          >
            <View style={styles.notifLeft}>
              <Text style={styles.timeText}>{timeAgo(item.createdAt)}</Text>
              {!item.isRead && <View style={styles.unreadDot} />}
            </View>
            <View style={styles.notifContent}>
              <Text style={styles.notifTitle}>{item.title}</Text>
              <Text style={styles.notifBody}>{item.body}</Text>
            </View>
            <View style={styles.avatarWrap}>
              {item.photo && <Image source={{ uri: item.photo }} style={styles.avatar} />}
              <View style={styles.typeBadge}>
                <Text style={{ fontSize: 12 }}>{ICON_FOR_TYPE[item.type]}</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
        contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 20 }}
        ListEmptyComponent={() => (
          <View style={styles.empty}>
            <Feather name="bell-off" size={48} color={Colors.dark.border} />
            <Text style={styles.emptyText}>لا إشعارات بعد</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  header: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  title: { color: Colors.dark.text, fontSize: 20, fontWeight: "800" },
  markAllText: { color: Colors.primary, fontSize: 14 },
  notifItem: {
    flexDirection: "row-reverse",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
    gap: 12,
    alignItems: "center",
  },
  notifItemUnread: { backgroundColor: Colors.primary + "08" },
  avatarWrap: { position: "relative" },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: Colors.dark.surfaceAlt },
  typeBadge: {
    position: "absolute",
    bottom: -2,
    right: -4,
    backgroundColor: Colors.dark.surface,
    borderRadius: 12,
    width: 22,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colors.dark.background,
  },
  notifContent: { flex: 1 },
  notifTitle: { color: Colors.dark.text, fontSize: 14, fontWeight: "700", textAlign: "right", marginBottom: 3 },
  notifBody: { color: Colors.dark.textSecondary, fontSize: 13, textAlign: "right" },
  notifLeft: { alignItems: "center", gap: 4 },
  timeText: { color: Colors.dark.textMuted, fontSize: 11 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primary },
  empty: { flex: 1, alignItems: "center", padding: 60, gap: 12 },
  emptyText: { color: Colors.dark.textSecondary, fontSize: 16 },
});

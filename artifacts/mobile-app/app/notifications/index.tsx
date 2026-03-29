import React from "react";
import {
  FlatList, Image, Platform, StyleSheet, Text,
  TouchableOpacity, View, ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import Colors from "@/constants/colors";
import { useNotifications, AppNotification } from "@/contexts/NotificationsContext";

const ICON_FOR_TYPE: Record<string, { emoji: string; color: string }> = {
  match: { emoji: "❤️", color: Colors.primary },
  like: { emoji: "💕", color: "#FF6B9D" },
  gift: { emoji: "🎁", color: Colors.accent },
  message: { emoji: "💬", color: "#4ADE80" },
  visitor: { emoji: "👀", color: "#A78BFA" },
  system: { emoji: "📢", color: Colors.dark.textSecondary },
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "الآن";
  if (mins < 60) return `${mins} دقيقة`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} ساعة`;
  const days = Math.floor(hours / 24);
  return `${days} يوم`;
}

function NotifItem({ item, onPress }: { item: AppNotification; onPress: () => void }) {
  const icon = ICON_FOR_TYPE[item.type] || ICON_FOR_TYPE.system;
  return (
    <TouchableOpacity
      style={[styles.notifItem, !item.isRead && styles.notifItemUnread]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      {!item.isRead && (
        <LinearGradient
          colors={[Colors.primary + "15", "transparent"]}
          start={{ x: 1, y: 0 }} end={{ x: 0, y: 0 }}
          style={StyleSheet.absoluteFillObject}
        />
      )}

      {/* Avatar */}
      <View style={styles.avatarWrap}>
        {item.fromUserPhoto ? (
          <Image source={{ uri: item.fromUserPhoto }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarPlaceholder]}>
            <Feather name="bell" size={20} color={Colors.dark.textSecondary} />
          </View>
        )}
        <View style={[styles.typeBadge, { backgroundColor: Colors.dark.surface }]}>
          <Text style={{ fontSize: 11 }}>{icon.emoji}</Text>
        </View>
      </View>

      {/* Content */}
      <View style={styles.notifContent}>
        <Text style={styles.notifTitle}>{item.title}</Text>
        <Text style={styles.notifBody} numberOfLines={2}>{item.body}</Text>
        <View style={styles.notifMeta}>
          {!item.isRead && <View style={styles.unreadDot} />}
          <Text style={styles.timeText}>{timeAgo(item.createdAt)}</Text>
        </View>
      </View>

      {/* Arrow */}
      <Feather name="chevron-left" size={16} color={Colors.dark.textMuted} />
    </TouchableOpacity>
  );
}

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const { notifications, unreadCount, isLoading, refresh, markRead, markAllRead } = useNotifications();
  const topInset = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { paddingTop: topInset }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => markAllRead()}
          style={[styles.headerAction, unreadCount === 0 && { opacity: 0.4 }]}
          disabled={unreadCount === 0}
        >
          <Text style={styles.markAllText}>قراءة الكل</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.title}>الإشعارات</Text>
          {unreadCount > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{unreadCount}</Text>
            </View>
          )}
        </View>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerAction}>
          <Feather name="arrow-right" size={22} color={Colors.dark.text} />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={n => n.id}
          onRefresh={refresh}
          refreshing={isLoading}
          renderItem={({ item }) => (
            <NotifItem
              item={item}
              onPress={() => markRead(item.id)}
            />
          )}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 20 }}
          ListEmptyComponent={() => (
            <View style={styles.empty}>
              <View style={styles.emptyIconWrap}>
                <Feather name="bell-off" size={40} color={Colors.dark.textSecondary} />
              </View>
              <Text style={styles.emptyTitle}>لا إشعارات بعد</Text>
              <Text style={styles.emptyText}>ستظهر هنا إشعاراتك من المطابقات والرسائل والهدايا</Text>
            </View>
          )}
          ListHeaderComponent={
            notifications.length > 0 ? (
              <View style={styles.listHeader}>
                <Text style={styles.listHeaderText}>
                  {unreadCount > 0 ? `${unreadCount} غير مقروءة` : "كل الإشعارات مقروءة ✓"}
                </Text>
              </View>
            ) : null
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  header: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.dark.border },
  headerCenter: { flexDirection: "row-reverse", alignItems: "center", gap: 8 },
  headerAction: { minWidth: 64 },
  title: { color: Colors.dark.text, fontSize: 20, fontWeight: "800" },
  markAllText: { color: Colors.primary, fontSize: 14, textAlign: "right" },
  countBadge: { backgroundColor: Colors.primary, borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2 },
  countText: { color: "#fff", fontSize: 11, fontWeight: "700" },

  loadingWrap: { flex: 1, alignItems: "center", justifyContent: "center" },

  listHeader: { paddingHorizontal: 16, paddingVertical: 10 },
  listHeaderText: { color: Colors.dark.textSecondary, fontSize: 13, textAlign: "right" },

  notifItem: { flexDirection: "row-reverse", padding: 16, alignItems: "center", gap: 12, overflow: "hidden" },
  notifItemUnread: {},
  separator: { height: 1, backgroundColor: Colors.dark.border, marginHorizontal: 16 },

  avatarWrap: { position: "relative", flexShrink: 0 },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: Colors.dark.surfaceAlt },
  avatarPlaceholder: { alignItems: "center", justifyContent: "center" },
  typeBadge: { position: "absolute", bottom: -2, right: -4, borderRadius: 12, width: 22, height: 22, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: Colors.dark.background },

  notifContent: { flex: 1 },
  notifTitle: { color: Colors.dark.text, fontSize: 14, fontWeight: "700", textAlign: "right", marginBottom: 3 },
  notifBody: { color: Colors.dark.textSecondary, fontSize: 13, textAlign: "right", lineHeight: 18 },
  notifMeta: { flexDirection: "row-reverse", alignItems: "center", gap: 6, marginTop: 5 },
  timeText: { color: Colors.dark.textMuted, fontSize: 11 },
  unreadDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: Colors.primary },

  empty: { alignItems: "center", padding: 60, gap: 14 },
  emptyIconWrap: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.dark.surface, alignItems: "center", justifyContent: "center" },
  emptyTitle: { color: Colors.dark.text, fontSize: 20, fontWeight: "700" },
  emptyText: { color: Colors.dark.textSecondary, fontSize: 14, textAlign: "center", lineHeight: 22, paddingHorizontal: 20 },
});

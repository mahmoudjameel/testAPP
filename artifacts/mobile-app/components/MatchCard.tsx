import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import Colors from "@/constants/colors";

interface MatchCardProps {
  match: {
    id: string;
    user: {
      displayName: string;
      photos: string[];
      isOnline: boolean;
      vipLevel: string;
    };
    lastMessage?: {
      type: string;
      content?: string;
      createdAt?: string;
    };
    unreadCount: number;
    matchedAt?: string;
  };
  onPress: () => void;
}

export const MatchCard: React.FC<MatchCardProps> = ({ match, onPress }) => {
  const photo = match.user.photos?.[0] || "https://picsum.photos/100?random=" + match.id;
  const lastMsg = match.lastMessage?.type === "text"
    ? match.lastMessage.content
    : match.lastMessage?.type === "gift" ? "🎁 هدية"
    : match.lastMessage?.type === "image" ? "📷 صورة"
    : "أبدأ المحادثة...";

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.avatarWrap}>
        <Image source={{ uri: photo }} style={styles.avatar} />
        {match.user.isOnline && <View style={styles.onlineDot} />}
        {match.user.vipLevel !== "none" && (
          <View style={styles.vipBadge}>
            <Text style={styles.vipText}>VIP</Text>
          </View>
        )}
      </View>
      <View style={styles.content}>
        <View style={styles.row}>
          <Text style={styles.name}>{match.user.displayName}</Text>
          {match.lastMessage?.createdAt && (
            <Text style={styles.time}>
              {new Date(match.lastMessage.createdAt).toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" })}
            </Text>
          )}
        </View>
        <View style={styles.row}>
          <Text style={[styles.lastMsg, match.unreadCount > 0 && styles.unread]} numberOfLines={1}>
            {lastMsg}
          </Text>
          {match.unreadCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{match.unreadCount}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  avatarWrap: { position: "relative" },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.dark.surfaceAlt },
  onlineDot: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.dark.online,
    borderWidth: 2,
    borderColor: Colors.dark.background,
  },
  vipBadge: {
    position: "absolute",
    top: -2,
    left: -2,
    backgroundColor: Colors.accent,
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  vipText: { fontSize: 8, fontWeight: "700", color: "#000" },
  content: { flex: 1 },
  row: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center", marginBottom: 2 },
  name: { color: Colors.dark.text, fontSize: 16, fontWeight: "600", textAlign: "right" },
  time: { color: Colors.dark.textMuted, fontSize: 12 },
  lastMsg: { color: Colors.dark.textSecondary, fontSize: 14, flex: 1, textAlign: "right" },
  unread: { color: Colors.dark.text, fontWeight: "600" },
  badge: {
    backgroundColor: Colors.primary,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  badgeText: { color: "#fff", fontSize: 11, fontWeight: "700" },
});

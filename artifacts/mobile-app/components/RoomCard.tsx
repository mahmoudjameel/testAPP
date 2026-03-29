import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import Colors from "@/constants/colors";

interface RoomCardProps {
  room: {
    id: string;
    name: string;
    description?: string;
    coverImage?: string;
    owner?: { displayName: string; photos: string[] };
    listenerCount: number;
    totalGiftsReceived: number;
    category?: string;
    seats: any[];
    isLive: boolean;
  };
  onPress: () => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  music: "#FF4E8D",
  talk: "#8B5CF6",
  comedy: "#F9CA24",
  general: "#4ADE80",
  gaming: "#60A5FA",
};

export const RoomCard: React.FC<RoomCardProps> = ({ room, onPress }) => {
  const cover = room.coverImage || room.owner?.photos?.[0] || "https://picsum.photos/300/200?random=" + room.id;
  const categoryColor = CATEGORY_COLORS[room.category || "general"] || Colors.primary;
  const activeSpeakers = room.seats?.filter((s: any) => s.user).length || 0;

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.8}>
      <Image source={{ uri: cover }} style={styles.cover} resizeMode="cover" />
      <View style={styles.overlay} />
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={[styles.categoryBadge, { backgroundColor: categoryColor + "33", borderColor: categoryColor }]}>
            <Text style={[styles.category, { color: categoryColor }]}>{room.category || "عام"}</Text>
          </View>
          <View style={styles.listeners}>
            <Feather name="headphones" size={12} color={Colors.dark.textSecondary} />
            <Text style={styles.listenersText}>{room.listenerCount}</Text>
          </View>
        </View>
        <Text style={styles.name} numberOfLines={1}>{room.name}</Text>
        {room.description && (
          <Text style={styles.description} numberOfLines={1}>{room.description}</Text>
        )}
        <View style={styles.footer}>
          <View style={styles.speakers}>
            {room.seats?.filter((s: any) => s.user).slice(0, 3).map((seat: any, i: number) => (
              <Image
                key={i}
                source={{ uri: seat.user.photos?.[0] || "https://picsum.photos/40?random=" + i }}
                style={[styles.speakerAvatar, { marginRight: -8 * i }]}
              />
            ))}
            {activeSpeakers > 3 && <Text style={styles.moreText}>+{activeSpeakers - 3}</Text>}
          </View>
          {room.totalGiftsReceived > 0 && (
            <View style={styles.gifts}>
              <Text style={styles.giftIcon}>🎁</Text>
              <Text style={styles.giftCount}>{room.totalGiftsReceived.toLocaleString()}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: Colors.dark.card,
    marginBottom: 12,
    height: 180,
  },
  cover: { position: "absolute", width: "100%", height: "100%" },
  overlay: {
    position: "absolute",
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(13,11,20,0.6)",
  },
  content: { flex: 1, padding: 14, justifyContent: "space-between" },
  header: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center" },
  categoryBadge: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1 },
  category: { fontSize: 11, fontWeight: "600" },
  listeners: { flexDirection: "row", alignItems: "center", gap: 4 },
  listenersText: { color: Colors.dark.textSecondary, fontSize: 12 },
  name: { color: "#fff", fontSize: 18, fontWeight: "700", textAlign: "right" },
  description: { color: Colors.dark.textSecondary, fontSize: 13, textAlign: "right" },
  footer: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center" },
  speakers: { flexDirection: "row-reverse", alignItems: "center" },
  speakerAvatar: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: Colors.dark.background },
  moreText: { color: Colors.dark.textSecondary, fontSize: 11, marginRight: 8 },
  gifts: { flexDirection: "row", alignItems: "center", gap: 4 },
  giftIcon: { fontSize: 14 },
  giftCount: { color: Colors.accent, fontSize: 12, fontWeight: "600" },
});

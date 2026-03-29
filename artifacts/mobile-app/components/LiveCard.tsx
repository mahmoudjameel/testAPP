import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import Colors from "@/constants/colors";

interface LiveCardProps {
  stream: {
    id: string;
    title: string;
    streamer?: { displayName: string; photos: string[]; vipLevel: string };
    thumbnailUrl?: string;
    viewerCount: number;
    giftsReceived: number;
    isLive: boolean;
  };
  onPress: () => void;
}

export const LiveCard: React.FC<LiveCardProps> = ({ stream, onPress }) => {
  const thumb = stream.thumbnailUrl || stream.streamer?.photos?.[0] || "https://picsum.photos/300/200?random=" + stream.id;

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.8}>
      <Image source={{ uri: thumb }} style={styles.thumbnail} resizeMode="cover" />
      <View style={styles.overlay} />
      <View style={styles.liveBadge}>
        <View style={styles.liveDot} />
        <Text style={styles.liveText}>مباشر</Text>
      </View>
      <View style={styles.viewers}>
        <Feather name="eye" size={12} color="#fff" />
        <Text style={styles.viewerText}>{stream.viewerCount}</Text>
      </View>
      <View style={styles.info}>
        <View style={styles.streamerRow}>
          <Image
            source={{ uri: stream.streamer?.photos?.[0] || "https://picsum.photos/40?random=" + stream.id }}
            style={styles.streamerAvatar}
          />
          <Text style={styles.streamerName}>{stream.streamer?.displayName || "مجهول"}</Text>
          {stream.streamer?.vipLevel !== "none" && <Text style={styles.vip}>VIP</Text>}
        </View>
        <Text style={styles.title} numberOfLines={1}>{stream.title}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: Colors.dark.card,
    width: 190,
    height: 300,
    marginLeft: 12,
  },
  thumbnail: { position: "absolute", width: "100%", height: "100%" },
  overlay: { position: "absolute", width: "100%", height: "100%", backgroundColor: "rgba(0,0,0,0.35)" },
  liveBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "#FF0000",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#fff" },
  liveText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  viewers: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  viewerText: { color: "#fff", fontSize: 11 },
  info: { position: "absolute", bottom: 0, left: 0, right: 0, padding: 10 },
  streamerRow: { flexDirection: "row-reverse", alignItems: "center", gap: 6, marginBottom: 4 },
  streamerAvatar: { width: 24, height: 24, borderRadius: 12 },
  streamerName: { color: "#fff", fontSize: 12, fontWeight: "600" },
  vip: {
    backgroundColor: Colors.accent,
    color: "#000",
    fontSize: 9,
    fontWeight: "700",
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 8,
  },
  title: { color: "#fff", fontSize: 13, fontWeight: "600", textAlign: "right" },
});

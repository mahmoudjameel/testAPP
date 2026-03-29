import React from "react";
import {
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { LiveCard } from "@/components/LiveCard";
import Colors from "@/constants/colors";

const MOCK_STREAMS = [
  {
    id: "s1", title: "ليلة الخميس المميزة 🌙",
    streamer: { displayName: "فاطمة", photos: ["https://picsum.photos/300/500?random=101"], vipLevel: "platinum" },
    thumbnailUrl: "https://picsum.photos/300/500?random=101",
    viewerCount: 1420, giftsReceived: 25600, isLive: true,
  },
  {
    id: "s2", title: "ليلة الفن والإبداع 🎨",
    streamer: { displayName: "عبدالله", photos: ["https://picsum.photos/300/500?random=102"], vipLevel: "gold" },
    thumbnailUrl: "https://picsum.photos/300/500?random=102",
    viewerCount: 890, giftsReceived: 12000, isLive: true,
  },
  {
    id: "s3", title: "معاك طول الليل ✨",
    streamer: { displayName: "منى", photos: ["https://picsum.photos/300/500?random=103"], vipLevel: "gold" },
    thumbnailUrl: "https://picsum.photos/300/500?random=103",
    viewerCount: 2100, giftsReceived: 45000, isLive: true,
  },
  {
    id: "s4", title: "موسيقى واسترخاء 🎵",
    streamer: { displayName: "راشد", photos: ["https://picsum.photos/300/500?random=104"], vipLevel: "none" },
    thumbnailUrl: "https://picsum.photos/300/500?random=104",
    viewerCount: 345, giftsReceived: 5600, isLive: true,
  },
];

const TOP_STREAMERS = [
  { id: "t1", name: "فاطمة", photo: "https://picsum.photos/60?random=101", rank: 1 },
  { id: "t2", name: "منى", photo: "https://picsum.photos/60?random=103", rank: 2 },
  { id: "t3", name: "عبدالله", photo: "https://picsum.photos/60?random=102", rank: 3 },
];

export default function LiveScreen() {
  const insets = useSafeAreaInsets();
  const topInset = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { paddingTop: topInset }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.goLiveBtn}
          onPress={() => router.push("/livestream/start" as any)}
        >
          <Feather name="video" size={16} color="#fff" />
          <Text style={styles.goLiveBtnText}>ابدأ بثاً</Text>
        </TouchableOpacity>
        <Text style={styles.title}>البث المباشر 📡</Text>
      </View>

      <FlatList
        data={MOCK_STREAMS}
        keyExtractor={s => s.id}
        numColumns={2}
        ListHeaderComponent={() => (
          <View>
            {/* Featured/Top streamer */}
            <View style={styles.featured}>
              <TouchableOpacity
                style={styles.featuredCard}
                onPress={() => router.push(`/livestream/${MOCK_STREAMS[0].id}` as any)}
                activeOpacity={0.85}
              >
                <LiveCard stream={MOCK_STREAMS[0]} onPress={() => router.push(`/livestream/${MOCK_STREAMS[0].id}` as any)} />
              </TouchableOpacity>
            </View>

            {/* Top streamers today */}
            <View style={styles.topSection}>
              <Text style={styles.sectionTitle}>أفضل البث اليوم 🏆</Text>
              <View style={styles.topStreamers}>
                {TOP_STREAMERS.map((s, i) => (
                  <View key={s.id} style={styles.topItem}>
                    <Text style={styles.rankText}>{i === 0 ? "🥇" : i === 1 ? "🥈" : "🥉"}</Text>
                    <Text style={styles.topName}>{s.name}</Text>
                  </View>
                ))}
              </View>
            </View>

            <Text style={styles.sectionTitle}>بث مباشر 🔴</Text>
          </View>
        )}
        renderItem={({ item, index }) => (
          index === 0 ? null : (
            <View style={styles.gridItem}>
              <LiveCard stream={item} onPress={() => router.push(`/livestream/${item.id}` as any)} />
            </View>
          )
        )}
        contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 80 }}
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
  goLiveBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FF0000",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  goLiveBtnText: { color: "#fff", fontWeight: "700" },
  featured: { paddingHorizontal: 16, paddingVertical: 12, height: 320 },
  featuredCard: { flex: 1 },
  topSection: { paddingHorizontal: 16, marginBottom: 16 },
  sectionTitle: { color: Colors.dark.text, fontSize: 16, fontWeight: "700", textAlign: "right", paddingHorizontal: 16, marginBottom: 12 },
  topStreamers: { flexDirection: "row-reverse", gap: 12 },
  topItem: { alignItems: "center", gap: 4 },
  rankText: { fontSize: 24 },
  topName: { color: Colors.dark.textSecondary, fontSize: 12 },
  gridItem: { flex: 0.5, paddingHorizontal: 4, paddingBottom: 8, height: 280 },
});

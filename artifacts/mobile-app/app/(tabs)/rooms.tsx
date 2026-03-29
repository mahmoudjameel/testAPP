import React, { useState } from "react";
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
import { RoomCard } from "@/components/RoomCard";
import Colors from "@/constants/colors";

const CATEGORIES = ["الكل", "موسيقى", "نقاش", "ترفيه", "رياضة", "ديني"];

const MOCK_ROOMS = [
  {
    id: "r1", name: "غرفة الروح الموسيقية 🎵", description: "موسيقى عربية أصيلة",
    category: "music", isPrivate: false, listenerCount: 128, totalGiftsReceived: 5400, isLive: true,
    owner: { displayName: "أحمد", photos: ["https://picsum.photos/60?random=77"] },
    seats: [
      { seatNumber: 1, user: { displayName: "أحمد", photos: ["https://picsum.photos/40?random=77"] }, isMuted: false, isLocked: false },
      { seatNumber: 2, user: { displayName: "سارة", photos: ["https://picsum.photos/40?random=11"] }, isMuted: false, isLocked: false },
      { seatNumber: 3, user: null, isMuted: false, isLocked: false },
    ],
  },
  {
    id: "r2", name: "نقاشات المساء ☕", description: "تبادل الأفكار والآراء",
    category: "talk", isPrivate: false, listenerCount: 45, totalGiftsReceived: 1200, isLive: true,
    owner: { displayName: "نور", photos: ["https://picsum.photos/60?random=22"] },
    seats: [
      { seatNumber: 1, user: { displayName: "نور", photos: ["https://picsum.photos/40?random=22"] }, isMuted: false, isLocked: false },
      { seatNumber: 2, user: null, isMuted: false, isLocked: false },
    ],
  },
  {
    id: "r3", name: "كرة القدم تشغل الدنيا ⚽", description: "تحليل مباريات اليوم",
    category: "general", isPrivate: false, listenerCount: 256, totalGiftsReceived: 8900, isLive: true,
    owner: { displayName: "محمد", photos: ["https://picsum.photos/60?random=88"] },
    seats: [
      { seatNumber: 1, user: { displayName: "محمد", photos: ["https://picsum.photos/40?random=88"] }, isMuted: false, isLocked: false },
      { seatNumber: 2, user: { displayName: "عمر", photos: ["https://picsum.photos/40?random=99"] }, isMuted: true, isLocked: false },
    ],
  },
];

export default function RoomsScreen() {
  const insets = useSafeAreaInsets();
  const [activeCategory, setActiveCategory] = useState("الكل");
  const topInset = Platform.OS === "web" ? 67 : insets.top;

  const rooms = MOCK_ROOMS;

  return (
    <View style={[styles.container, { paddingTop: topInset }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.createBtn}
          onPress={() => router.push("/room/create" as any)}
        >
          <Feather name="plus" size={18} color="#fff" />
          <Text style={styles.createBtnText}>أنشئ غرفة</Text>
        </TouchableOpacity>
        <Text style={styles.title}>الغرف الصوتية 🎙️</Text>
      </View>

      {/* Category tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categories}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
      >
        {CATEGORIES.map(cat => (
          <TouchableOpacity
            key={cat}
            style={[styles.catBtn, activeCategory === cat && styles.catBtnActive]}
            onPress={() => setActiveCategory(cat)}
          >
            <Text style={[styles.catText, activeCategory === cat && styles.catTextActive]}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={rooms}
        keyExtractor={r => r.id}
        contentContainerStyle={[styles.list, { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 80 }]}
        renderItem={({ item }) => (
          <RoomCard room={item} onPress={() => router.push(`/room/${item.id}` as any)} />
        )}
        ListEmptyComponent={() => (
          <View style={styles.emptyState}>
            <Feather name="mic-off" size={64} color={Colors.dark.border} />
            <Text style={styles.emptyTitle}>لا غرف متاحة</Text>
            <Text style={styles.emptyText}>أنشئ غرفة وادعُ أصدقاءك</Text>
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
  createBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.primary,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  createBtnText: { color: "#fff", fontWeight: "700" },
  categories: { marginVertical: 12 },
  catBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.dark.surface,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  catBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  catText: { color: Colors.dark.textSecondary, fontSize: 14, fontWeight: "600" },
  catTextActive: { color: "#fff" },
  list: { paddingHorizontal: 16 },
  emptyState: { flex: 1, alignItems: "center", padding: 60, gap: 12 },
  emptyTitle: { color: Colors.dark.text, fontSize: 20, fontWeight: "700" },
  emptyText: { color: Colors.dark.textSecondary, fontSize: 15, textAlign: "center" },
});

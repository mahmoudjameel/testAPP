import React, { useState, useCallback, useEffect } from "react";
import {
  FlatList, Platform, ScrollView, StyleSheet, Text,
  TouchableOpacity, View, ActivityIndicator, RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { RoomCard } from "@/components/RoomCard";
import Colors from "@/constants/colors";
import { api } from "@/lib/api";

const CATEGORIES = [
  { label: "الكل", value: "all", icon: "🎙️" },
  { label: "موسيقى", value: "music", icon: "🎵" },
  { label: "نقاش", value: "talk", icon: "☕" },
  { label: "ترفيه", value: "entertainment", icon: "🎉" },
  { label: "رياضة", value: "sports", icon: "⚽" },
  { label: "ديني", value: "religious", icon: "📖" },
];

const CATEGORY_MAP: Record<string, string> = {
  "الكل": "all", "موسيقى": "music", "نقاش": "talk",
  "ترفيه": "entertainment", "رياضة": "sports", "ديني": "religious",
};

const MOCK_ROOMS = [
  {
    id: "room_1", name: "غرفة الروح الموسيقية 🎵", description: "موسيقى عربية أصيلة ومنوعات",
    category: "music", isPrivate: false, listenerCount: 128, totalGiftsReceived: 5400, isLive: true,
    theme: "galaxy", maxSeats: 8,
    owner: { displayName: "أحمد محمد", photos: ["https://picsum.photos/60?random=77"] },
    seats: [
      { seatNumber: 1, user: { displayName: "أحمد", photos: ["https://picsum.photos/40?random=77"] }, isMuted: false, isLocked: false },
      { seatNumber: 2, user: { displayName: "سارة", photos: ["https://picsum.photos/40?random=11"] }, isMuted: false, isLocked: false },
      { seatNumber: 3, user: null, isMuted: false, isLocked: false },
    ],
  },
  {
    id: "room_2", name: "نقاشات المساء ☕", description: "تبادل الأفكار والآراء بأجواء هادئة",
    category: "talk", isPrivate: false, listenerCount: 45, totalGiftsReceived: 1200, isLive: true,
    theme: "ocean", maxSeats: 6,
    owner: { displayName: "نور علي", photos: ["https://picsum.photos/60?random=22"] },
    seats: [
      { seatNumber: 1, user: { displayName: "نور", photos: ["https://picsum.photos/40?random=22"] }, isMuted: false, isLocked: false },
      { seatNumber: 2, user: null, isMuted: false, isLocked: false },
    ],
  },
  {
    id: "room_3", name: "كرة القدم تشغل الدنيا ⚽", description: "تحليل مباريات وأخبار الملاعب",
    category: "sports", isPrivate: false, listenerCount: 256, totalGiftsReceived: 8900, isLive: true,
    theme: "sunset", maxSeats: 12,
    owner: { displayName: "محمد خالد", photos: ["https://picsum.photos/60?random=88"] },
    seats: [
      { seatNumber: 1, user: { displayName: "محمد", photos: ["https://picsum.photos/40?random=88"] }, isMuted: false, isLocked: false },
      { seatNumber: 2, user: { displayName: "عمر", photos: ["https://picsum.photos/40?random=99"] }, isMuted: true, isLocked: false },
    ],
  },
  {
    id: "room_4", name: "حفلة الديسكو 🪩", description: "موسيقى إلكترونية وأغاني حماسية",
    category: "entertainment", isPrivate: false, listenerCount: 89, totalGiftsReceived: 3200, isLive: true,
    theme: "neon", maxSeats: 8,
    owner: { displayName: "ريم الشهري", photos: ["https://picsum.photos/60?random=33"] },
    seats: [
      { seatNumber: 1, user: { displayName: "ريم", photos: ["https://picsum.photos/40?random=33"] }, isMuted: false, isLocked: false },
    ],
  },
  {
    id: "room_5", name: "درس القرآن الكريم 📖", description: "تلاوة وتفسير وذكر",
    category: "religious", isPrivate: false, listenerCount: 312, totalGiftsReceived: 0, isLive: true,
    theme: "desert", maxSeats: 6,
    owner: { displayName: "الشيخ عبدالله", photos: ["https://picsum.photos/60?random=55"] },
    seats: [
      { seatNumber: 1, user: { displayName: "عبدالله", photos: ["https://picsum.photos/40?random=55"] }, isMuted: false, isLocked: false },
    ],
  },
];

export default function RoomsScreen() {
  const insets = useSafeAreaInsets();
  const [activeCategory, setActiveCategory] = useState("الكل");
  const [rooms, setRooms] = useState(MOCK_ROOMS);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const topInset = Platform.OS === "web" ? 67 : insets.top;

  const fetchRooms = useCallback(async (refreshing = false) => {
    if (refreshing) setIsRefreshing(true);
    else setIsLoading(rooms.length === 0);
    try {
      const category = activeCategory !== "الكل" ? CATEGORY_MAP[activeCategory] : undefined;
      const url = category ? `/rooms?category=${encodeURIComponent(category)}` : "/rooms";
      const data = await api.get(url);
      if (data?.rooms?.length) {
        setRooms(data.rooms);
      }
    } catch {
      // keep local data
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [activeCategory]);

  useEffect(() => {
    fetchRooms();
  }, [activeCategory]);

  const filteredRooms = activeCategory === "الكل"
    ? rooms
    : rooms.filter(r => r.category === CATEGORY_MAP[activeCategory]);

  const totalListeners = filteredRooms.reduce((sum, r) => sum + (r.listenerCount || 0), 0);

  return (
    <View style={[styles.container, { paddingTop: topInset }]}>

      {/* Header */}
      <LinearGradient
        colors={["rgba(255,78,141,0.08)", "transparent"]}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.createBtn}
            onPress={() => router.push("/room/create" as any)}
          >
            <LinearGradient
              colors={[Colors.primary, Colors.secondary]}
              style={styles.createBtnGradient}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            >
              <Feather name="plus" size={16} color="#fff" />
              <Text style={styles.createBtnText}>أنشئ غرفة</Text>
            </LinearGradient>
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.title}>الغرف الصوتية 🎙️</Text>
            <Text style={styles.subtitle}>{filteredRooms.length} غرفة • {totalListeners.toLocaleString()} مستمع</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Category tabs */}
      <ScrollView
        horizontal showsHorizontalScrollIndicator={false}
        style={styles.categories}
        contentContainerStyle={styles.categoriesContent}
      >
        {CATEGORIES.map(cat => (
          <TouchableOpacity
            key={cat.value}
            style={[styles.catBtn, activeCategory === cat.label && styles.catBtnActive]}
            onPress={() => setActiveCategory(cat.label)}
          >
            <Text style={styles.catIcon}>{cat.icon}</Text>
            <Text style={[styles.catText, activeCategory === cat.label && styles.catTextActive]}>{cat.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Rooms list */}
      {isLoading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>جاري التحميل...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredRooms}
          keyExtractor={r => r.id}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => fetchRooms(true)}
              tintColor={Colors.primary}
              colors={[Colors.primary]}
            />
          }
          contentContainerStyle={[styles.list, { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 80 }]}
          renderItem={({ item }) => (
            <RoomCard room={item} onPress={() => router.push(`/room/${item.id}` as any)} />
          )}
          ListEmptyComponent={() => (
            <View style={styles.emptyState}>
              <Feather name="mic-off" size={64} color={Colors.dark.border} />
              <Text style={styles.emptyTitle}>لا غرف متاحة</Text>
              <Text style={styles.emptyText}>أنشئ غرفة وادعُ أصدقاءك</Text>
              <TouchableOpacity style={styles.createEmptyBtn} onPress={() => router.push("/room/create" as any)}>
                <Text style={styles.createEmptyText}>إنشاء غرفة الآن</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  headerGradient: { paddingBottom: 4 },
  header: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14 },
  headerInfo: { alignItems: "flex-end" },
  title: { color: Colors.dark.text, fontSize: 20, fontWeight: "800" },
  subtitle: { color: Colors.dark.textSecondary, fontSize: 12, marginTop: 2 },
  createBtn: { borderRadius: 20, overflow: "hidden" },
  createBtnGradient: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 9 },
  createBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },

  categories: { marginBottom: 8 },
  categoriesContent: { paddingHorizontal: 12, gap: 8, paddingVertical: 4 },
  catBtn: { flexDirection: "row-reverse", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.dark.surface, borderWidth: 1, borderColor: Colors.dark.border },
  catBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  catIcon: { fontSize: 14 },
  catText: { color: Colors.dark.textSecondary, fontSize: 13, fontWeight: "600" },
  catTextActive: { color: "#fff" },

  list: { paddingHorizontal: 14 },
  loadingWrap: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  loadingText: { color: Colors.dark.textSecondary, fontSize: 15 },

  emptyState: { alignItems: "center", padding: 60, gap: 12 },
  emptyTitle: { color: Colors.dark.text, fontSize: 20, fontWeight: "700" },
  emptyText: { color: Colors.dark.textSecondary, fontSize: 15, textAlign: "center" },
  createEmptyBtn: { marginTop: 8, backgroundColor: Colors.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 20 },
  createEmptyText: { color: "#fff", fontWeight: "700" },
});

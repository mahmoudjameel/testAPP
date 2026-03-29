import React, { useState, useRef } from "react";
import {
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { UserCard } from "@/components/UserCard";
import Colors from "@/constants/colors";
import { useAuth } from "@/contexts/AuthContext";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

const MOCK_USERS = [
  {
    id: "1", displayName: "سارة", gender: "female", age: 24, country: "السعودية",
    bio: "أحب السفر والمغامرات 🌍 باحثة عن تجارب جديدة",
    photos: ["https://picsum.photos/400/600?random=11"],
    interests: ["سفر", "موسيقى", "طبخ"],
    isOnline: true, vipLevel: "gold", isVerified: true,
  },
  {
    id: "2", displayName: "نور", gender: "female", age: 22, country: "الإمارات",
    bio: "طالبة هندسة 👩‍💻 أحب القراءة والفن",
    photos: ["https://picsum.photos/400/600?random=22"],
    interests: ["تقنية", "فن", "قراءة"],
    isOnline: false, vipLevel: "none", isVerified: false,
  },
  {
    id: "3", displayName: "ريم", gender: "female", age: 26, country: "الكويت",
    bio: "مصممة جرافيك 🎨 أفكر بالألوان",
    photos: ["https://picsum.photos/400/600?random=33"],
    interests: ["تصميم", "رسم", "أنيمي"],
    isOnline: true, vipLevel: "platinum", isVerified: true,
  },
  {
    id: "4", displayName: "لمى", gender: "female", age: 25, country: "مصر",
    bio: "دكتورة أسنان 😁 مهتمة بالصحة والجمال",
    photos: ["https://picsum.photos/400/600?random=44"],
    interests: ["رياضة", "صحة", "موسيقى"],
    isOnline: true, vipLevel: "none", isVerified: false,
  },
  {
    id: "5", displayName: "هنادي", gender: "female", age: 23, country: "البحرين",
    bio: "محبة للطبيعة 🌿 أحب المشي في الطبيعة",
    photos: ["https://picsum.photos/400/600?random=55"],
    interests: ["طبيعة", "تصوير", "يوغا"],
    isOnline: false, vipLevel: "gold", isVerified: true,
  },
];

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [users, setUsers] = useState(MOCK_USERS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [filter, setFilter] = useState<"all" | "female" | "male">("all");
  const [showMatch, setShowMatch] = useState<string | null>(null);

  const visibleUsers = users.filter(u =>
    filter === "all" || u.gender === filter
  );

  const handleLike = () => {
    if (Math.random() > 0.5) {
      setShowMatch(visibleUsers[0]?.id || null);
      setTimeout(() => setShowMatch(null), 2500);
    }
    setUsers(prev => prev.slice(1));
  };

  const handlePass = () => setUsers(prev => prev.slice(1));
  const handleSuperLike = () => {
    setUsers(prev => prev.slice(1));
  };

  const topInset = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { paddingTop: topInset }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push("/filters" as any)}>
          <Feather name="sliders" size={24} color={Colors.dark.text} />
        </TouchableOpacity>
        <View style={styles.logoWrap}>
          <Text style={styles.logoText}>💫 نجيك</Text>
        </View>
        <TouchableOpacity onPress={() => router.push("/notifications" as any)}>
          <Feather name="bell" size={24} color={Colors.dark.text} />
        </TouchableOpacity>
      </View>

      {/* Filter tabs */}
      <View style={styles.filters}>
        {(["all", "female", "male"] as const).map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterTab, filter === f && styles.filterTabActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f === "all" ? "الكل" : f === "female" ? "بنات" : "شباب"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Cards */}
      <View style={styles.cardStack}>
        {visibleUsers.length === 0 ? (
          <View style={styles.emptyState}>
            <Feather name="heart" size={64} color={Colors.dark.border} />
            <Text style={styles.emptyTitle}>لا مزيد من المستخدمين</Text>
            <Text style={styles.emptyText}>تعال مرة أخرى لاحقاً</Text>
            <TouchableOpacity
              style={styles.refreshBtn}
              onPress={() => setUsers(MOCK_USERS)}
            >
              <Text style={styles.refreshBtnText}>تحديث</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {visibleUsers.slice(0, 3).map((u, i) => (
              <UserCard
                key={u.id}
                user={u}
                isFirst={i === 0}
                onLike={handleLike}
                onPass={handlePass}
                onSuperLike={handleSuperLike}
                onPress={() => router.push(`/user/${u.id}` as any)}
              />
            )).reverse()}
          </>
        )}
      </View>

      {/* Match popup */}
      {showMatch && (
        <View style={styles.matchPopup}>
          <Text style={styles.matchEmoji}>🎉</Text>
          <Text style={styles.matchTitle}>تطابق!</Text>
          <Text style={styles.matchText}>أنتما الآن متطابقان، ابدأ المحادثة</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  header: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  logoWrap: { alignItems: "center" },
  logoText: { color: Colors.primary, fontSize: 22, fontWeight: "800" },
  filters: {
    flexDirection: "row-reverse",
    paddingHorizontal: 20,
    gap: 8,
    marginBottom: 12,
  },
  filterTab: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.dark.surface,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  filterTabActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterText: { color: Colors.dark.textSecondary, fontSize: 14, fontWeight: "600" },
  filterTextActive: { color: "#fff" },
  cardStack: {
    flex: 1,
    marginHorizontal: 16,
    marginBottom: Platform.OS === "web" ? 34 : 8,
    position: "relative",
  },
  emptyState: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  emptyTitle: { color: Colors.dark.text, fontSize: 20, fontWeight: "700" },
  emptyText: { color: Colors.dark.textSecondary, fontSize: 15 },
  refreshBtn: {
    marginTop: 8,
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
  },
  refreshBtnText: { color: "#fff", fontWeight: "700" },
  matchPopup: {
    position: "absolute",
    top: "35%",
    left: 40,
    right: 40,
    backgroundColor: Colors.dark.surface,
    borderRadius: 24,
    padding: 28,
    alignItems: "center",
    borderWidth: 2,
    borderColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 12,
  },
  matchEmoji: { fontSize: 48, marginBottom: 8 },
  matchTitle: { color: Colors.primary, fontSize: 32, fontWeight: "800", marginBottom: 8 },
  matchText: { color: Colors.dark.textSecondary, fontSize: 16, textAlign: "center" },
});

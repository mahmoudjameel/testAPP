import React, { useState } from "react";
import {
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { GiftPicker } from "@/components/GiftPicker";
import Colors from "@/constants/colors";
import { useAuth } from "@/contexts/AuthContext";

const MOCK_USER = {
  id: "1",
  displayName: "سارة",
  age: 24,
  country: "السعودية",
  bio: "أحب السفر والمغامرات 🌍 باحثة عن تجارب جديدة وأشخاص مميزين",
  photos: [
    "https://picsum.photos/400/600?random=11",
    "https://picsum.photos/400/600?random=12",
    "https://picsum.photos/400/600?random=13",
  ],
  interests: ["سفر", "موسيقى", "طبخ", "قراءة", "رياضة"],
  isOnline: true,
  vipLevel: "gold",
  isVerified: true,
  level: 15,
  followersCount: 230,
  followingCount: 85,
};

export default function UserProfileScreen() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [currentPhoto, setCurrentPhoto] = useState(0);
  const [showGifts, setShowGifts] = useState(false);
  const [liked, setLiked] = useState(false);
  const topInset = Platform.OS === "web" ? 67 : insets.top;

  const profile = MOCK_USER;

  const handleLike = () => {
    setLiked(!liked);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (!liked) Alert.alert("❤️ إعجاب", `أعجبت بـ ${profile.displayName}!`);
  };

  return (
    <View style={[styles.container, { paddingTop: topInset }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerBtn} onPress={() => Alert.alert("تبليغ", "تم التبليغ")}>
            <Feather name="flag" size={20} color={Colors.dark.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerBtn}>
            <Feather name="more-vertical" size={20} color={Colors.dark.textSecondary} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-right" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Photo gallery */}
        <View style={styles.photoWrap}>
          <Image source={{ uri: profile.photos[currentPhoto] }} style={styles.photo} resizeMode="cover" />
          <LinearGradient colors={["transparent", "rgba(0,0,0,0.8)"]} style={styles.photoGradient} />

          {/* Photo indicators */}
          <View style={styles.photoIndicators}>
            {profile.photos.map((_, i) => (
              <TouchableOpacity key={i} onPress={() => setCurrentPhoto(i)}>
                <View style={[styles.photoDot, i === currentPhoto && styles.photoDotActive]} />
              </TouchableOpacity>
            ))}
          </View>

          {/* Name over photo */}
          <View style={styles.photoInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>{profile.displayName}, {profile.age}</Text>
              {profile.isVerified && <Feather name="check-circle" size={20} color={Colors.primary} />}
            </View>
            <View style={styles.metaRow}>
              {profile.isOnline && <View style={styles.onlineDot} />}
              <Text style={styles.meta}>{profile.country}</Text>
              <View style={styles.vipBadge}>
                <Text style={styles.vipText}>👑 VIP</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{profile.followersCount}</Text>
            <Text style={styles.statLabel}>متابع</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>⭐ {profile.level}</Text>
            <Text style={styles.statLabel}>المستوى</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>{profile.followingCount}</Text>
            <Text style={styles.statLabel}>يتابع</Text>
          </View>
        </View>

        {/* Action buttons */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.giftBtn}
            onPress={() => setShowGifts(true)}
          >
            <Text style={{ fontSize: 20 }}>🎁</Text>
            <Text style={styles.giftBtnText}>هدية</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.chatBtn}
            onPress={() => router.push(`/chat/${profile.id}` as any)}
          >
            <Feather name="message-circle" size={20} color="#fff" />
            <Text style={styles.chatBtnText}>مراسلة</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.likeBtn, liked && styles.likeBtnActive]}
            onPress={handleLike}
          >
            <Feather name="heart" size={20} color={liked ? "#fff" : Colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Bio */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>عني</Text>
          <Text style={styles.bio}>{profile.bio}</Text>
        </View>

        {/* Interests */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>الاهتمامات</Text>
          <View style={styles.interests}>
            {profile.interests.map((interest, i) => (
              <View key={i} style={styles.interestTag}>
                <Text style={styles.interestText}>{interest}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={{ height: Platform.OS === "web" ? 34 : insets.bottom + 20 }} />
      </ScrollView>

      <GiftPicker
        visible={showGifts}
        onClose={() => setShowGifts(false)}
        onSend={(gift, qty) => {
          Alert.alert("تم الإرسال! 🎁", `أرسلت ${gift.name} × ${qty} لـ ${profile.displayName}`);
        }}
        userCoins={user?.coins || 100}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    zIndex: 10,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerActions: { flexDirection: "row", gap: 8 },
  headerBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  photoWrap: { height: 500, position: "relative" },
  photo: { width: "100%", height: "100%" },
  photoGradient: { position: "absolute", bottom: 0, left: 0, right: 0, height: 200 },
  photoIndicators: {
    position: "absolute",
    bottom: 80,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  photoDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.4)" },
  photoDotActive: { backgroundColor: "#fff", width: 20 },
  photoInfo: { position: "absolute", bottom: 16, left: 16, right: 16 },
  nameRow: { flexDirection: "row-reverse", alignItems: "center", gap: 8, marginBottom: 6 },
  name: { color: "#fff", fontSize: 26, fontWeight: "800" },
  metaRow: { flexDirection: "row-reverse", alignItems: "center", gap: 10 },
  onlineDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.dark.online },
  meta: { color: "rgba(255,255,255,0.8)", fontSize: 14 },
  vipBadge: {
    backgroundColor: Colors.accent + "33",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: Colors.accent,
  },
  vipText: { color: Colors.accent, fontSize: 12, fontWeight: "700" },
  stats: {
    flexDirection: "row-reverse",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  stat: { flex: 1, alignItems: "center", gap: 4 },
  statValue: { color: Colors.dark.text, fontSize: 18, fontWeight: "700" },
  statLabel: { color: Colors.dark.textMuted, fontSize: 12 },
  statDivider: { width: 1, backgroundColor: Colors.dark.border },
  actions: {
    flexDirection: "row-reverse",
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  chatBtn: {
    flex: 1,
    backgroundColor: Colors.primary,
    borderRadius: 24,
    paddingVertical: 12,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  chatBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  giftBtn: {
    backgroundColor: Colors.dark.surface,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.accent + "55",
  },
  giftBtnText: { color: Colors.accent, fontWeight: "700" },
  likeBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.dark.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: Colors.primary + "66",
  },
  likeBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  section: { padding: 20, borderBottomWidth: 1, borderBottomColor: Colors.dark.border },
  sectionTitle: { color: Colors.dark.text, fontSize: 18, fontWeight: "700", textAlign: "right", marginBottom: 10 },
  bio: { color: Colors.dark.textSecondary, fontSize: 15, textAlign: "right", lineHeight: 24 },
  interests: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 8 },
  interestTag: {
    backgroundColor: Colors.primary + "22",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  interestText: { color: Colors.primary, fontSize: 13, fontWeight: "600" },
});

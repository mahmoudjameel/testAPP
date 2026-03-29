import React from "react";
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
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const topInset = Platform.OS === "web" ? 67 : insets.top;

  if (!user) return null;

  const photo = user.photos?.[0] || "https://picsum.photos/200?random=" + user.id;

  const handleLogout = () => {
    Alert.alert("تسجيل الخروج", "هل أنت متأكد؟", [
      { text: "إلغاء", style: "cancel" },
      {
        text: "خروج",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/auth");
        },
      },
    ]);
  };

  const MENU_ITEMS = [
    { icon: "edit-3", label: "تعديل الملف الشخصي", onPress: () => router.push("/profile/edit" as any) },
    { icon: "dollar-sign", label: "المحفظة والعملات", onPress: () => router.push("/wallet" as any) },
    { icon: "crown" as any, label: "اشتراك VIP", onPress: () => router.push("/vip" as any) },
    { icon: "gift", label: "متجر الهدايا", onPress: () => router.push("/gifts" as any) },
    { icon: "users", label: "الوكالات", onPress: () => router.push("/agencies" as any) },
    { icon: "bell", label: "الإشعارات", onPress: () => router.push("/notifications" as any) },
    { icon: "shield", label: "الأمان والخصوصية", onPress: () => {} },
    { icon: "help-circle", label: "الدعم والمساعدة", onPress: () => {} },
  ];

  return (
    <View style={[styles.container, { paddingTop: topInset }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile header */}
        <LinearGradient
          colors={[Colors.dark.gradientStart, Colors.dark.background]}
          style={styles.profileHeader}
        >
          <View style={styles.avatarWrap}>
            <Image source={{ uri: photo }} style={styles.avatar} />
            {user.vipLevel !== "none" && (
              <View style={styles.vipRing} />
            )}
            <TouchableOpacity style={styles.editAvatar}>
              <Feather name="camera" size={16} color="#fff" />
            </TouchableOpacity>
          </View>

          <Text style={styles.name}>{user.displayName}</Text>
          {user.vipLevel !== "none" && (
            <View style={styles.vipBadge}>
              <Text style={styles.vipText}>👑 {user.vipLevel.toUpperCase()}</Text>
            </View>
          )}

          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>🪙 {user.coins.toLocaleString()}</Text>
              <Text style={styles.statLabel}>كوينز</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statValue}>💎 {user.pearls.toLocaleString()}</Text>
              <Text style={styles.statLabel}>لآلئ</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statValue}>⭐ {user.level}</Text>
              <Text style={styles.statLabel}>المستوى</Text>
            </View>
          </View>

          {/* VIP upgrade prompt */}
          {user.vipLevel === "none" && (
            <TouchableOpacity
              style={styles.upgradeBtn}
              onPress={() => router.push("/vip" as any)}
            >
              <Text style={styles.upgradeBtnText}>👑 ترقَّ إلى VIP</Text>
            </TouchableOpacity>
          )}
        </LinearGradient>

        {/* Bio */}
        {user.bio && (
          <View style={styles.bioSection}>
            <Text style={styles.bio}>{user.bio}</Text>
          </View>
        )}

        {/* Interests */}
        {user.interests.length > 0 && (
          <View style={styles.interestsSection}>
            <Text style={styles.sectionTitle}>الاهتمامات</Text>
            <View style={styles.interests}>
              {user.interests.map((i, idx) => (
                <View key={idx} style={styles.interestTag}>
                  <Text style={styles.interestText}>{i}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Menu */}
        <View style={styles.menu}>
          {MENU_ITEMS.map((item, i) => (
            <TouchableOpacity
              key={i}
              style={styles.menuItem}
              onPress={() => {
                if (Platform.OS !== "web") Haptics.selectionAsync();
                item.onPress();
              }}
              activeOpacity={0.7}
            >
              <Feather name="chevron-left" size={18} color={Colors.dark.textMuted} />
              <Text style={styles.menuLabel}>{item.label}</Text>
              <View style={styles.menuIcon}>
                <Feather name={item.icon as any} size={20} color={Colors.primary} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Feather name="log-out" size={18} color={Colors.dark.error} />
          <Text style={styles.logoutText}>تسجيل الخروج</Text>
        </TouchableOpacity>

        <View style={{ height: Platform.OS === "web" ? 34 : insets.bottom + 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  profileHeader: { alignItems: "center", paddingVertical: 24, paddingHorizontal: 20 },
  avatarWrap: { position: "relative", marginBottom: 14 },
  avatar: { width: 100, height: 100, borderRadius: 50 },
  vipRing: {
    position: "absolute",
    top: -4, left: -4, right: -4, bottom: -4,
    borderRadius: 58,
    borderWidth: 3,
    borderColor: Colors.accent,
  },
  editAvatar: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: Colors.primary,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colors.dark.background,
  },
  name: { color: Colors.dark.text, fontSize: 24, fontWeight: "800", marginBottom: 6 },
  vipBadge: {
    backgroundColor: Colors.accent + "22",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: Colors.accent,
    marginBottom: 16,
  },
  vipText: { color: Colors.accent, fontWeight: "700", fontSize: 13 },
  statsRow: {
    flexDirection: "row-reverse",
    gap: 20,
    backgroundColor: Colors.dark.surface,
    borderRadius: 20,
    paddingHorizontal: 24,
    paddingVertical: 14,
    marginTop: 8,
  },
  stat: { alignItems: "center", gap: 4 },
  statValue: { color: Colors.dark.text, fontSize: 16, fontWeight: "700" },
  statLabel: { color: Colors.dark.textMuted, fontSize: 12 },
  statDivider: { width: 1, backgroundColor: Colors.dark.border },
  upgradeBtn: {
    marginTop: 14,
    backgroundColor: Colors.accent,
    borderRadius: 20,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  upgradeBtnText: { color: "#000", fontWeight: "800", fontSize: 14 },
  bioSection: { paddingHorizontal: 20, paddingVertical: 12 },
  bio: { color: Colors.dark.textSecondary, fontSize: 15, textAlign: "right", lineHeight: 22 },
  interestsSection: { paddingHorizontal: 20, marginBottom: 12 },
  sectionTitle: { color: Colors.dark.text, fontSize: 16, fontWeight: "700", textAlign: "right", marginBottom: 10 },
  interests: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 8 },
  interestTag: {
    backgroundColor: Colors.primary + "22",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  interestText: { color: Colors.primary, fontSize: 13 },
  menu: { marginHorizontal: 16, backgroundColor: Colors.dark.surface, borderRadius: 20, overflow: "hidden", marginBottom: 12 },
  menuItem: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
    gap: 14,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary + "22",
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabel: { flex: 1, color: Colors.dark.text, fontSize: 15, textAlign: "right" },
  logoutBtn: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 8,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: Colors.dark.surface,
    borderWidth: 1,
    borderColor: Colors.dark.error + "44",
  },
  logoutText: { color: Colors.dark.error, fontSize: 16, fontWeight: "600" },
});

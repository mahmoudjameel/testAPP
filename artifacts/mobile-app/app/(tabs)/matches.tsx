import React from "react";
import {
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { MatchCard } from "@/components/MatchCard";
import Colors from "@/constants/colors";

const MOCK_MATCHES = [
  {
    id: "m1",
    user: { displayName: "سارة", photos: ["https://picsum.photos/60?random=11"], isOnline: true, vipLevel: "gold" },
    lastMessage: { type: "text", content: "مرحبا، كيف حالك؟", createdAt: new Date().toISOString() },
    unreadCount: 2,
    matchedAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: "m2",
    user: { displayName: "نور", photos: ["https://picsum.photos/60?random=22"], isOnline: false, vipLevel: "none" },
    lastMessage: { type: "gift", content: null, createdAt: new Date(Date.now() - 7200000).toISOString() },
    unreadCount: 0,
    matchedAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: "m3",
    user: { displayName: "ريم", photos: ["https://picsum.photos/60?random=33"], isOnline: true, vipLevel: "platinum" },
    lastMessage: { type: "text", content: "أنت شخص مميز!", createdAt: new Date(Date.now() - 3600000 * 5).toISOString() },
    unreadCount: 1,
    matchedAt: new Date(Date.now() - 172800000).toISOString(),
  },
];

const NEW_MATCHES = [
  { id: "nm1", user: { displayName: "لمى", photos: ["https://picsum.photos/60?random=44"], isOnline: true, vipLevel: "none" }, matchedAt: new Date().toISOString() },
  { id: "nm2", user: { displayName: "هنادي", photos: ["https://picsum.photos/60?random=55"], isOnline: false, vipLevel: "gold" }, matchedAt: new Date(Date.now() - 3600000).toISOString() },
];

export default function MatchesScreen() {
  const insets = useSafeAreaInsets();
  const topInset = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { paddingTop: topInset }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>التطابقات والرسائل</Text>
        <TouchableOpacity>
          <Feather name="edit-3" size={22} color={Colors.dark.textSecondary} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={MOCK_MATCHES}
        keyExtractor={m => m.id}
        ListHeaderComponent={() => (
          <>
            {/* New matches horizontal scroll */}
            {NEW_MATCHES.length > 0 && (
              <View style={styles.newMatchesWrap}>
                <Text style={styles.sectionTitle}>جديد ❤️</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.newMatches}>
                  {NEW_MATCHES.map(nm => (
                    <TouchableOpacity
                      key={nm.id}
                      style={styles.newMatchItem}
                      onPress={() => router.push(`/user/${nm.id}` as any)}
                    >
                      <View style={styles.newMatchAvatar}>
                        <Image
                          source={{ uri: nm.user.photos[0] }}
                          style={styles.newMatchImg}
                        />
                        <View style={[styles.newMatchBorder, { borderColor: Colors.primary }]} />
                      </View>
                      <Text style={styles.newMatchName} numberOfLines={1}>{nm.user.displayName}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
            <Text style={styles.sectionTitle}>الرسائل 💬</Text>
          </>
        )}
        renderItem={({ item }) => (
          <MatchCard
            match={item}
            onPress={() => router.push(`/chat/${item.id}` as any)}
          />
        )}
        ListEmptyComponent={() => (
          <View style={styles.emptyState}>
            <Feather name="message-circle" size={64} color={Colors.dark.border} />
            <Text style={styles.emptyTitle}>لا رسائل بعد</Text>
            <Text style={styles.emptyText}>اكتشف أشخاصاً جدداً وابدأ التعارف</Text>
          </View>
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
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  title: { color: Colors.dark.text, fontSize: 22, fontWeight: "800" },
  newMatchesWrap: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  sectionTitle: { color: Colors.dark.text, fontSize: 16, fontWeight: "700", marginBottom: 12, textAlign: "right", paddingHorizontal: 16 },
  newMatches: { paddingBottom: 12 },
  newMatchItem: { alignItems: "center", marginLeft: 16, width: 72 },
  newMatchAvatar: { position: "relative" },
  newMatchImg: { width: 64, height: 64, borderRadius: 32 },
  newMatchBorder: { position: "absolute", top: -3, left: -3, right: -3, bottom: -3, borderRadius: 35, borderWidth: 2.5 },
  newMatchName: { color: Colors.dark.text, fontSize: 12, marginTop: 6, textAlign: "center" },
  emptyState: { flex: 1, alignItems: "center", justifyContent: "center", padding: 40, gap: 12, marginTop: 60 },
  emptyTitle: { color: Colors.dark.text, fontSize: 20, fontWeight: "700" },
  emptyText: { color: Colors.dark.textSecondary, fontSize: 15, textAlign: "center" },
});

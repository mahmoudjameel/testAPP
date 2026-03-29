import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Animated, Dimensions, FlatList, Image, Modal, Platform,
  ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import { useAuth } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";
import { api } from "@/lib/api";
import { InterstitialAd } from "@/components/InterstitialAd";

const { width: W, height: H } = Dimensions.get("window");

const THEME_GRADIENTS: Record<string, [string, string]> = {
  galaxy:  ["#0a0022", "#1a0044"],
  ocean:   ["#001a33", "#003366"],
  sunset:  ["#1a0011", "#33001a"],
  nature:  ["#001a0d", "#003318"],
  default: ["#0D0B14", "#1A0033"],
};

const GIFTS = [
  { id: "g1", name: "وردة", emoji: "🌹", price: 10, anim: "❤️" },
  { id: "g2", name: "قلب", emoji: "💝", price: 50, anim: "💫" },
  { id: "g3", name: "تاج", emoji: "👑", price: 200, anim: "✨" },
  { id: "g4", name: "صاروخ", emoji: "🚀", price: 500, anim: "🌟" },
  { id: "g5", name: "ألماس", emoji: "💎", price: 1000, anim: "💥" },
  { id: "g6", name: "ريشة", emoji: "🪄", price: 100, anim: "🎆" },
];

const MOCK_MESSAGES = [
  { id: "1", user: "سارة", text: "غرفة رائعة! 🎵", time: Date.now() - 5000 },
  { id: "2", user: "خالد", text: "تحياتي للجميع ❤️", time: Date.now() - 4000 },
  { id: "3", user: "نور", text: "أصوات جميلة جداً", time: Date.now() - 3000 },
];

function SeatBubble({ seat, index, total, onPress }: { seat: any; index: number; total: number; onPress: () => void }) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (seat?.user && !seat.isMuted) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.08, duration: 600, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [seat?.user, seat?.isMuted]);

  const isEmpty = !seat?.user;
  const isLocked = seat?.isLocked;

  return (
    <TouchableOpacity onPress={onPress} style={styles.seatWrap} activeOpacity={0.75}>
      <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
        {isEmpty ? (
          <View style={[styles.seatEmpty, isLocked && styles.seatLocked]}>
            {isLocked ? (
              <Feather name="lock" size={18} color={Colors.dark.textMuted} />
            ) : (
              <Feather name="plus" size={18} color={Colors.primary + "88"} />
            )}
          </View>
        ) : (
          <View style={styles.seatFilled}>
            <Image
              source={{ uri: seat.user.photos?.[0] || `https://picsum.photos/60?random=${index}` }}
              style={styles.seatAvatar}
            />
            {seat.isMuted && (
              <View style={styles.mutedBadge}>
                <Feather name="mic-off" size={9} color="#fff" />
              </View>
            )}
            {!seat.isMuted && (
              <View style={[styles.mutedBadge, { backgroundColor: Colors.dark.online }]}>
                <Feather name="mic" size={9} color="#fff" />
              </View>
            )}
          </View>
        )}
      </Animated.View>
      <Text style={styles.seatName} numberOfLines={1}>
        {isEmpty ? (isLocked ? "مغلق" : `مقعد ${index + 1}`) : seat.user.displayName}
      </Text>
    </TouchableOpacity>
  );
}

function GiftFly({ emoji, anim }: { emoji: string; anim: Animated.Value }) {
  return (
    <Animated.Text
      style={[styles.giftFly, {
        opacity: anim,
        transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [-100, 0] }) }],
      }]}
    >
      {emoji}
    </Animated.Text>
  );
}

export default function RoomScreen() {
  const insets = useSafeAreaInsets();
  const { roomId } = useLocalSearchParams<{ roomId: string }>();
  const { user } = useAuth();

  const [room, setRoom] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [messages, setMessages] = useState(MOCK_MESSAGES);
  const [newMsg, setNewMsg] = useState("");
  const [showGifts, setShowGifts] = useState(false);
  const [flyGifts, setFlyGifts] = useState<{ id: string; emoji: string; anim: Animated.Value }[]>([]);
  const [listenerCount, setListenerCount] = useState(0);
  const [showEntryAd, setShowEntryAd] = useState(true);
  const msgListRef = useRef<FlatList>(null);

  const MOCK_ROOM: any = {
    id: roomId, name: "غرفة الروح الموسيقية 🎵",
    description: "موسيقى عربية أصيلة ومنوعات", category: "music",
    isLive: true, isPrivate: false, listenerCount: 128, totalGiftsReceived: 5400,
    theme: "galaxy", maxSeats: 8,
    ownerId: "user_1", ownerName: "أحمد محمد",
    ownerPhoto: "https://picsum.photos/80?random=77",
    owner: { id: "user_1", displayName: "أحمد محمد", photos: ["https://picsum.photos/80?random=77"], vipLevel: "gold" },
    seats: [
      { seatNumber: 0, user: { displayName: "أحمد محمد", photos: ["https://picsum.photos/60?random=77"] }, isMuted: false, isLocked: false },
      { seatNumber: 1, user: { displayName: "سارة خالد", photos: ["https://picsum.photos/60?random=11"] }, isMuted: false, isLocked: false },
      { seatNumber: 2, user: null, isMuted: false, isLocked: false },
      { seatNumber: 3, user: { displayName: "عمر علي", photos: ["https://picsum.photos/60?random=33"] }, isMuted: true, isLocked: false },
      { seatNumber: 4, user: null, isMuted: false, isLocked: false },
      { seatNumber: 5, user: null, isMuted: false, isLocked: true },
      { seatNumber: 6, user: null, isMuted: false, isLocked: true },
      { seatNumber: 7, user: null, isMuted: false, isLocked: false },
    ],
  };

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const data = await api.get(`/rooms/${roomId}`);
        setRoom(data.room || data);
        setListenerCount(data.room?.listenerCount || data.listenerCount || 128);
      } catch {
        setRoom(MOCK_ROOM);
        setListenerCount(MOCK_ROOM.listenerCount);
      } finally {
        setIsLoading(false);
      }
    };
    fetchRoom();
  }, [roomId]);

  // Simulate live listener count fluctuation
  useEffect(() => {
    const interval = setInterval(() => {
      setListenerCount(prev => prev + Math.floor(Math.random() * 5) - 2);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Simulate incoming chat messages
  useEffect(() => {
    const names = ["ليلى", "فيصل", "منى", "بدر", "رنا", "ياسر"];
    const texts = [
      "روعة! ❤️", "ما شاء الله 🌹", "اجمل غرفة 👑", "يسلمو 💫",
      "مبدع والله", "واو 🎵", "تحياتي 🙏", "رائع جداً ✨",
    ];
    const interval = setInterval(() => {
      if (Math.random() > 0.5) {
        setMessages(prev => [...prev.slice(-30), {
          id: Date.now().toString(),
          user: names[Math.floor(Math.random() * names.length)],
          text: texts[Math.floor(Math.random() * texts.length)],
          time: Date.now(),
        }]);
        setTimeout(() => msgListRef.current?.scrollToEnd({ animated: true }), 100);
      }
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const sendGift = useCallback((gift: typeof GIFTS[0]) => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    const flyId = Date.now().toString();
    const flyAnim = new Animated.Value(0);
    setFlyGifts(prev => [...prev, { id: flyId, emoji: gift.emoji, anim: flyAnim }]);
    Animated.sequence([
      Animated.timing(flyAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.delay(1200),
      Animated.timing(flyAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
    ]).start(() => setFlyGifts(prev => prev.filter(g => g.id !== flyId)));

    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      user: user?.displayName || "أنت",
      text: `أرسل ${gift.name} ${gift.emoji}`,
      time: Date.now(),
    }]);
    setShowGifts(false);
  }, [user]);

  const sendMessage = useCallback(() => {
    if (!newMsg.trim()) return;
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      user: user?.displayName || "أنت",
      text: newMsg.trim(),
      time: Date.now(),
    }]);
    setNewMsg("");
    setTimeout(() => msgListRef.current?.scrollToEnd({ animated: true }), 100);
  }, [newMsg, user]);

  const handleLeave = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("مغادرة الغرفة", "هل تريد مغادرة الغرفة؟", [
      { text: "إلغاء", style: "cancel" },
      { text: "مغادرة", style: "destructive", onPress: () => router.back() },
    ]);
  };

  const roomData = room || MOCK_ROOM;
  const gradient = THEME_GRADIENTS[roomData.theme] || THEME_GRADIENTS.default;
  const seats = roomData.seats || [];

  return (
    <View style={styles.container}>
      <LinearGradient colors={[gradient[0], gradient[1], "#0D0B14"]} style={StyleSheet.absoluteFill} />

      {/* Top bar */}
      <View style={[styles.topBar, { paddingTop: Platform.OS === "web" ? 56 : insets.top + 10 }]}>
        <TouchableOpacity onPress={handleLeave} style={styles.leaveBtn}>
          <LinearGradient colors={["#FF4E8D", "#CC1E64"]} style={styles.leaveBtnGrad}>
            <Text style={styles.leaveBtnText}>مغادرة</Text>
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.roomInfo}>
          <Text style={styles.roomName} numberOfLines={1}>{roomData.name}</Text>
          <View style={styles.roomMeta}>
            <View style={styles.liveChip}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>مباشر</Text>
            </View>
            <Feather name="headphones" size={12} color={Colors.dark.textSecondary} />
            <Text style={styles.listeners}>{listenerCount}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.shareBtn}>
          <Feather name="share-2" size={20} color={Colors.dark.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Owner / Host section */}
      <View style={styles.hostSection}>
        <View style={styles.hostAvatarWrap}>
          <Image
            source={{ uri: roomData.ownerPhoto || roomData.owner?.photos?.[0] || "https://picsum.photos/80?random=77" }}
            style={styles.hostAvatar}
          />
          <LinearGradient colors={[Colors.primary, Colors.secondary]} style={styles.hostRing} />
          <View style={styles.hostMicBadge}>
            <Feather name="mic" size={10} color="#fff" />
          </View>
        </View>
        <Text style={styles.hostName}>{roomData.ownerName || roomData.owner?.displayName}</Text>
        <Text style={styles.hostLabel}>مضيف الغرفة 👑</Text>
      </View>

      {/* Seats grid */}
      <View style={styles.seatsGrid}>
        {seats.slice(0, 8).map((seat: any, i: number) => (
          <SeatBubble
            key={i} seat={seat} index={i} total={seats.length}
            onPress={() => {
              if (!seat?.user) {
                if (Platform.OS !== "web") Haptics.selectionAsync();
              }
            }}
          />
        ))}
      </View>

      {/* Flying gifts overlay */}
      <View style={styles.flyOverlay} pointerEvents="none">
        {flyGifts.map(g => <GiftFly key={g.id} emoji={g.emoji} anim={g.anim} />)}
      </View>

      {/* Chat area */}
      <View style={styles.chatArea}>
        <FlatList
          ref={msgListRef}
          data={messages}
          keyExtractor={m => m.id}
          style={styles.msgList}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={styles.msgRow}>
              <Text style={styles.msgUser}>{item.user}: </Text>
              <Text style={styles.msgText}>{item.text}</Text>
            </View>
          )}
        />
      </View>

      {/* Bottom toolbar */}
      <View style={[styles.toolbar, { paddingBottom: Platform.OS === "web" ? 24 : insets.bottom + 8 }]}>
        {/* Message input */}
        <View style={styles.inputRow}>
          <TouchableOpacity onPress={() => setShowGifts(true)} style={styles.giftTrigger}>
            <Text style={styles.giftTriggerText}>🎁</Text>
          </TouchableOpacity>
          <TextInput
            style={styles.msgInput}
            placeholder="اكتب رسالتك..."
            placeholderTextColor={Colors.dark.textMuted}
            value={newMsg}
            onChangeText={setNewMsg}
            onSubmitEditing={sendMessage}
            textAlign="right"
            returnKeyType="send"
          />
          <TouchableOpacity onPress={sendMessage} style={styles.sendBtn}>
            <LinearGradient colors={[Colors.primary, Colors.secondary]} style={styles.sendBtnGrad}>
              <Feather name="send" size={16} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Action buttons */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.actionBtn, !isMuted && styles.actionBtnActive]}
            onPress={() => { setIsMuted(p => !p); if (Platform.OS !== "web") Haptics.selectionAsync(); }}
          >
            <Feather name={isMuted ? "mic-off" : "mic"} size={20} color={isMuted ? Colors.dark.textMuted : Colors.primary} />
            <Text style={[styles.actionBtnText, !isMuted && { color: Colors.primary }]}>
              {isMuted ? "كتم" : "ميكروفون"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn}>
            <Feather name="hand" size={20} color={Colors.dark.textSecondary} />
            <Text style={styles.actionBtnText}>رفع يد</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn}>
            <Feather name="users" size={20} color={Colors.dark.textSecondary} />
            <Text style={styles.actionBtnText}>الأعضاء</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn} onPress={() => setShowGifts(true)}>
            <Text style={{ fontSize: 20 }}>🎁</Text>
            <Text style={styles.actionBtnText}>هدية</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Gift picker modal */}
      <Modal visible={showGifts} transparent animationType="slide" onRequestClose={() => setShowGifts(false)}>
        <TouchableOpacity style={styles.modalOverlay} onPress={() => setShowGifts(false)} activeOpacity={1}>
          <View style={styles.giftSheet}>
            <View style={styles.giftSheetHandle} />
            <Text style={styles.giftSheetTitle}>اختر هدية</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.giftsList}>
              {GIFTS.map(gift => (
                <TouchableOpacity key={gift.id} style={styles.giftItem} onPress={() => sendGift(gift)}>
                  <Text style={styles.giftEmoji}>{gift.emoji}</Text>
                  <Text style={styles.giftName}>{gift.name}</Text>
                  <Text style={styles.giftPrice}>💰 {gift.price}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View style={styles.walletRow}>
              <Text style={styles.walletText}>رصيدك: 💰 {user?.coins || 100}</Text>
              <TouchableOpacity style={styles.topUpBtn} onPress={() => router.push("/wallet" as any)}>
                <Text style={styles.topUpText}>شحن رصيد</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Entry interstitial ad */}
      <InterstitialAd
        visible={showEntryAd}
        type="fullscreen"
        showSkipAfter={5}
        onClose={() => setShowEntryAd(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0D0B14" },

  topBar: {
    flexDirection: "row-reverse", alignItems: "center",
    paddingHorizontal: 16, paddingBottom: 8, gap: 10,
  },
  leaveBtn: { borderRadius: 16, overflow: "hidden" },
  leaveBtnGrad: { paddingHorizontal: 14, paddingVertical: 7 },
  leaveBtnText: { color: "#fff", fontWeight: "700", fontSize: 13 },
  roomInfo: { flex: 1, alignItems: "center" },
  roomName: { color: "#fff", fontSize: 16, fontWeight: "700", textAlign: "center" },
  roomMeta: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 2 },
  liveChip: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#FF000033", borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#FF0000" },
  liveText: { color: "#FF4444", fontSize: 11, fontWeight: "700" },
  listeners: { color: Colors.dark.textSecondary, fontSize: 12 },
  shareBtn: { padding: 8 },

  hostSection: { alignItems: "center", paddingVertical: 16 },
  hostAvatarWrap: { position: "relative", marginBottom: 8 },
  hostAvatar: { width: 84, height: 84, borderRadius: 42 },
  hostRing: {
    position: "absolute", top: -3, left: -3, right: -3, bottom: -3,
    borderRadius: 45, opacity: 0.6, zIndex: -1,
  },
  hostMicBadge: {
    position: "absolute", bottom: 2, right: 2,
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: Colors.dark.online,
    alignItems: "center", justifyContent: "center",
    borderWidth: 2, borderColor: "#0D0B14",
  },
  hostName: { color: "#fff", fontSize: 16, fontWeight: "700" },
  hostLabel: { color: Colors.accent, fontSize: 12, marginTop: 2 },

  seatsGrid: {
    flexDirection: "row-reverse", flexWrap: "wrap",
    justifyContent: "center", paddingHorizontal: 24, gap: 12, marginBottom: 8,
  },
  seatWrap: { alignItems: "center", width: (W - 100) / 4, marginBottom: 4 },
  seatEmpty: {
    width: 54, height: 54, borderRadius: 27,
    borderWidth: 1.5, borderColor: Colors.primary + "44",
    borderStyle: "dashed", alignItems: "center", justifyContent: "center",
    backgroundColor: Colors.dark.surface + "88",
  },
  seatLocked: { borderColor: Colors.dark.border, borderStyle: "solid" },
  seatFilled: { position: "relative" },
  seatAvatar: { width: 54, height: 54, borderRadius: 27, borderWidth: 2, borderColor: Colors.primary },
  mutedBadge: {
    position: "absolute", bottom: 0, right: 0,
    width: 18, height: 18, borderRadius: 9,
    backgroundColor: Colors.dark.error,
    alignItems: "center", justifyContent: "center",
    borderWidth: 1.5, borderColor: "#0D0B14",
  },
  seatName: { color: Colors.dark.textSecondary, fontSize: 10, marginTop: 4, textAlign: "center" },

  flyOverlay: { position: "absolute", top: H * 0.3, right: 20, alignItems: "center" },
  giftFly: { fontSize: 40, position: "absolute" },

  chatArea: { flex: 1, paddingHorizontal: 12 },
  msgList: { flex: 1 },
  msgRow: { flexDirection: "row-reverse", marginBottom: 3 },
  msgUser: { color: Colors.primary, fontSize: 12, fontWeight: "600" },
  msgText: { color: Colors.dark.text, fontSize: 12 },

  toolbar: { backgroundColor: Colors.dark.surface + "EE", paddingTop: 8, paddingHorizontal: 12 },
  inputRow: { flexDirection: "row-reverse", alignItems: "center", gap: 8, marginBottom: 10 },
  giftTrigger: { padding: 6 },
  giftTriggerText: { fontSize: 22 },
  msgInput: {
    flex: 1, height: 38, backgroundColor: Colors.dark.surfaceAlt,
    borderRadius: 19, paddingHorizontal: 14, color: Colors.dark.text, fontSize: 14,
    borderWidth: 1, borderColor: Colors.dark.border,
  },
  sendBtn: { borderRadius: 19, overflow: "hidden" },
  sendBtnGrad: { width: 38, height: 38, alignItems: "center", justifyContent: "center" },

  actionRow: { flexDirection: "row-reverse", justifyContent: "space-around", paddingBottom: 4 },
  actionBtn: { alignItems: "center", gap: 3, padding: 8 },
  actionBtnActive: {},
  actionBtnText: { color: Colors.dark.textMuted, fontSize: 10 },

  modalOverlay: { flex: 1, justifyContent: "flex-end" },
  giftSheet: {
    backgroundColor: Colors.dark.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingTop: 12, paddingBottom: 32, paddingHorizontal: 16,
  },
  giftSheetHandle: { width: 36, height: 4, borderRadius: 2, backgroundColor: Colors.dark.border, alignSelf: "center", marginBottom: 12 },
  giftSheetTitle: { color: Colors.dark.text, fontSize: 16, fontWeight: "700", textAlign: "center", marginBottom: 16 },
  giftsList: { gap: 12, paddingHorizontal: 4, paddingBottom: 8 },
  giftItem: {
    width: 80, alignItems: "center", backgroundColor: Colors.dark.surfaceAlt,
    borderRadius: 14, paddingVertical: 12, gap: 4,
  },
  giftEmoji: { fontSize: 30 },
  giftName: { color: Colors.dark.text, fontSize: 12, fontWeight: "600" },
  giftPrice: { color: Colors.accent, fontSize: 11 },
  walletRow: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: Colors.dark.border },
  walletText: { color: Colors.dark.textSecondary, fontSize: 13 },
  topUpBtn: { backgroundColor: Colors.primary, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 7 },
  topUpText: { color: "#fff", fontSize: 12, fontWeight: "700" },
});

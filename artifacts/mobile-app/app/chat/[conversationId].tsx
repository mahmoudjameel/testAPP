import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Animated, FlatList, Image, KeyboardAvoidingView, Modal,
  Platform, ScrollView, StyleSheet, Text, TextInput,
  TouchableOpacity, View, Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { GiftPicker } from "@/components/GiftPicker";
import { InterstitialAd, BannerAd } from "@/components/InterstitialAd";
import Colors from "@/constants/colors";
import { useAuth } from "@/contexts/AuthContext";
import {
  useChatLevel, ChatLevel, CHAT_LEVELS,
  getLevelByMessages, getNextLevel,
} from "@/contexts/ChatLevelContext";

// ── Types ────────────────────────────────────────────────────────────────────

interface Message {
  id: string;
  senderId: string;
  type: "text" | "gift" | "level_up" | "system";
  content?: string;
  giftEmoji?: string;
  createdAt: Date;
}

// ── Mock partner data ────────────────────────────────────────────────────────

const MOCK_PARTNER = {
  id: "partner_1",
  displayName: "سارة",
  photo: "https://picsum.photos/60?random=11",
  isOnline: true,
  vipLevel: "gold",
};

const PARTNER_REPLIES = [
  "هذا رائع! 😊", "اوه حقاً؟ 🌟", "أوافقك الرأي تماماً ❤️",
  "ما شاء الله! ✨", "كيف حالك اليوم؟ 😄", "أنت شخص مميز 💫",
  "أنا كمان! 😂", "هل تحب السفر؟ 🌍", "ممتع جداً الحديث معك 🤩",
];

// ── Level Progress Banner ─────────────────────────────────────────────────────

function LevelProgressBanner({ level, next, total, onUpgrade }: {
  level: ChatLevel; next: ChatLevel | null; total: number; onUpgrade: () => void;
}) {
  const progress = next ? Math.min((total - level.minMessages) / (next.minMessages - level.minMessages), 1) : 1;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progressAnim, { toValue: progress, duration: 600, useNativeDriver: false }).start();
  }, [progress]);

  return (
    <View style={bs.wrap}>
      <LinearGradient colors={level.gradient} style={bs.badge} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
        <Text style={bs.badgeEmoji}>{level.emoji}</Text>
        <Text style={bs.badgeName}>{level.name}</Text>
      </LinearGradient>

      <View style={bs.middle}>
        <View style={bs.progressTrack}>
          <Animated.View style={[bs.progressFill, {
            width: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] }),
            backgroundColor: level.color,
          }]} />
        </View>
        <Text style={bs.progressText}>
          {next ? `${total} / ${next.minMessages} رسالة` : "أعلى مستوى! 🎉"}
        </Text>
      </View>

      {next && (
        <TouchableOpacity onPress={onUpgrade} style={bs.upgradeBtn}>
          <Text style={bs.upgradeEmoji}>{next.emoji}</Text>
          <Text style={bs.upgradeTxt}>{next.upgradeCost}🪙</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const bs = StyleSheet.create({
  wrap: { flexDirection: "row-reverse", alignItems: "center", paddingHorizontal: 12, paddingVertical: 8, backgroundColor: Colors.dark.surface, gap: 8, borderBottomWidth: 1, borderBottomColor: Colors.dark.border },
  badge: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 16, paddingHorizontal: 10, paddingVertical: 5 },
  badgeEmoji: { fontSize: 14 },
  badgeName: { color: "#fff", fontSize: 12, fontWeight: "700" },
  middle: { flex: 1, gap: 3 },
  progressTrack: { height: 5, backgroundColor: Colors.dark.border, borderRadius: 3 },
  progressFill: { height: "100%", borderRadius: 3 },
  progressText: { color: Colors.dark.textMuted, fontSize: 10, textAlign: "center" },
  upgradeBtn: { alignItems: "center", gap: 1, backgroundColor: Colors.dark.surfaceAlt, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 5, borderWidth: 1, borderColor: Colors.dark.border },
  upgradeEmoji: { fontSize: 14 },
  upgradeTxt: { color: Colors.accent, fontSize: 9, fontWeight: "700" },
});

// ── Level Up Modal ────────────────────────────────────────────────────────────

function LevelUpModal({ level, visible, onClose }: { level: ChatLevel | null; visible: boolean; onClose: () => void }) {
  const scaleAnim = useRef(new Animated.Value(0.5)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 6 }),
        Animated.timing(opacityAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]).start();
    } else {
      scaleAnim.setValue(0.5);
      opacityAnim.setValue(0);
    }
  }, [visible]);

  if (!level) return null;

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={lv.overlay}>
        <Animated.View style={[lv.card, { transform: [{ scale: scaleAnim }], opacity: opacityAnim }]}>
          <LinearGradient colors={level.gradient} style={lv.gradBg} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />
          <Text style={lv.congrats}>تهانينا! 🎉</Text>
          <Text style={lv.levelEmoji}>{level.emoji}</Text>
          <Text style={lv.levelName}>{level.name}</Text>
          <Text style={lv.levelDesc}>{level.description}</Text>
          <View style={lv.perkBox}>
            <Feather name="star" size={14} color={Colors.accent} />
            <Text style={lv.perkText}>{level.perk}</Text>
          </View>
          <TouchableOpacity style={lv.closeBtn} onPress={onClose}>
            <Text style={lv.closeBtnText}>رائع! 🚀</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
}

const lv = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.8)", justifyContent: "center", alignItems: "center" },
  card: { width: 280, borderRadius: 28, overflow: "hidden", alignItems: "center", padding: 28 },
  gradBg: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  congrats: { color: "rgba(255,255,255,0.9)", fontSize: 16, fontWeight: "600", marginBottom: 8 },
  levelEmoji: { fontSize: 64, marginBottom: 4 },
  levelName: { color: "#fff", fontSize: 28, fontWeight: "900", textShadowColor: "rgba(0,0,0,0.3)", textShadowRadius: 8 },
  levelDesc: { color: "rgba(255,255,255,0.8)", fontSize: 14, textAlign: "center", marginTop: 4, marginBottom: 12 },
  perkBox: { flexDirection: "row-reverse", alignItems: "center", gap: 6, backgroundColor: "rgba(0,0,0,0.2)", borderRadius: 12, padding: 10, marginBottom: 16 },
  perkText: { color: Colors.accent, fontSize: 12, fontWeight: "600", textAlign: "right", flex: 1 },
  closeBtn: { backgroundColor: "rgba(255,255,255,0.25)", borderRadius: 20, paddingHorizontal: 28, paddingVertical: 12 },
  closeBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});

// ── Limit Reached Modal ───────────────────────────────────────────────────────

function LimitReachedModal({ level, onClose, onWatchAd, onBuyMessages, coins }: {
  level: ChatLevel; onClose: () => void; onWatchAd: () => void; onBuyMessages: () => void; coins: number;
}) {
  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={lr.overlay}>
        <View style={lr.sheet}>
          <View style={lr.handle} />
          <Text style={lr.title}>انتهت رسائلك اليومية 💬</Text>
          <Text style={lr.subtitle}>
            وصلت لحد {level.dailyLimit} رسالة مجانية اليوم
          </Text>

          <View style={lr.options}>
            {/* Watch ad */}
            <TouchableOpacity style={lr.option} onPress={onWatchAd}>
              <LinearGradient colors={["#8B5CF6", "#6D28D9"]} style={lr.optionGrad}>
                <Text style={lr.optionEmoji}>📺</Text>
                <View>
                  <Text style={lr.optionTitle}>شاهد إعلاناً</Text>
                  <Text style={lr.optionSub}>احصل على +5 رسائل مجانية</Text>
                </View>
                <Feather name="chevron-left" size={20} color="rgba(255,255,255,0.7)" />
              </LinearGradient>
            </TouchableOpacity>

            {/* Buy with coins */}
            <TouchableOpacity style={lr.option} onPress={onBuyMessages}>
              <LinearGradient colors={[Colors.primary, Colors.secondary]} style={lr.optionGrad}>
                <Text style={lr.optionEmoji}>🪙</Text>
                <View>
                  <Text style={lr.optionTitle}>شراء بالكوينز</Text>
                  <Text style={lr.optionSub}>10 رسائل مقابل 5 كوينز</Text>
                </View>
                <Text style={lr.coinsLabel}>{coins} 🪙</Text>
              </LinearGradient>
            </TouchableOpacity>

            {/* Upgrade level */}
            <TouchableOpacity style={lr.option} onPress={() => { onClose(); router.push("/wallet" as any); }}>
              <LinearGradient colors={[Colors.accent + "CC", "#E6A817CC"]} style={lr.optionGrad}>
                <Text style={lr.optionEmoji}>⬆️</Text>
                <View>
                  <Text style={[lr.optionTitle, { color: "#000" }]}>ترقية المستوى</Text>
                  <Text style={[lr.optionSub, { color: "rgba(0,0,0,0.7)" }]}>احصل على حد يومي أعلى</Text>
                </View>
                <Feather name="chevron-left" size={20} color="rgba(0,0,0,0.5)" />
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={onClose} style={lr.laterBtn}>
            <Text style={lr.laterText}>لاحقاً</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const lr = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "flex-end" },
  sheet: { backgroundColor: Colors.dark.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingBottom: 36 },
  handle: { width: 36, height: 4, borderRadius: 2, backgroundColor: Colors.dark.border, alignSelf: "center", marginBottom: 16 },
  title: { color: Colors.dark.text, fontSize: 20, fontWeight: "800", textAlign: "center", marginBottom: 6 },
  subtitle: { color: Colors.dark.textSecondary, fontSize: 14, textAlign: "center", marginBottom: 20 },
  options: { gap: 10, marginBottom: 16 },
  option: { borderRadius: 16, overflow: "hidden" },
  optionGrad: { flexDirection: "row-reverse", alignItems: "center", gap: 12, padding: 14 },
  optionEmoji: { fontSize: 26 },
  optionTitle: { color: "#fff", fontSize: 15, fontWeight: "700", textAlign: "right" },
  optionSub: { color: "rgba(255,255,255,0.8)", fontSize: 12, textAlign: "right" },
  coinsLabel: { color: Colors.accent, fontWeight: "700", fontSize: 13 },
  laterBtn: { alignItems: "center", paddingVertical: 10 },
  laterText: { color: Colors.dark.textMuted, fontSize: 14 },
});

// ── Main Chat Screen ──────────────────────────────────────────────────────────

export default function ChatScreen() {
  const { conversationId } = useLocalSearchParams<{ conversationId: string }>();
  const insets = useSafeAreaInsets();
  const { user, updateUser } = useAuth();
  const { getConvState, incrementMessages, forceUpgrade } = useChatLevel();

  const convId = conversationId || "conv_demo";

  const [messages, setMessages] = useState<Message[]>([
    { id: "1", senderId: "other", type: "text", content: "مرحباً! كيف حالك؟ 😊", createdAt: new Date(Date.now() - 3600000) },
    { id: "2", senderId: user?.id || "me", type: "text", content: "بخير والحمد لله، وأنت؟", createdAt: new Date(Date.now() - 3000000) },
    { id: "3", senderId: "other", type: "text", content: "ممتاز! سعيد بالتعرف عليك 😄", createdAt: new Date(Date.now() - 2000000) },
  ]);
  const [inputText, setInputText] = useState("");
  const [showGifts, setShowGifts] = useState(false);
  const [showAd, setShowAd] = useState(false);
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [newLevel, setNewLevel] = useState<ChatLevel | null>(null);
  const [extraMessages, setExtraMessages] = useState(0); // bonus msgs from ads/coins
  const [adType, setAdType] = useState<"rewarded" | "fullscreen">("rewarded");
  const listRef = useRef<FlatList>(null);

  const convState = getConvState(convId);
  const currentLevel = getLevelByMessages(convState.totalMessages);
  const nextLevel = getNextLevel(currentLevel);
  const effectiveDailyLimit = currentLevel.dailyLimit + extraMessages;
  const remaining = effectiveDailyLimit - convState.todaySent;
  const isLimitReached = remaining <= 0;

  const sendMessage = useCallback(() => {
    if (!inputText.trim()) return;
    if (isLimitReached) {
      if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setShowLimitModal(true);
      return;
    }

    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const prevLevel = getLevelByMessages(convState.totalMessages);
    const newState = incrementMessages(convId);
    const nowLevel = getLevelByMessages(newState.totalMessages);

    const msg: Message = {
      id: Date.now().toString(),
      senderId: user?.id || "me",
      type: "text",
      content: inputText.trim(),
      createdAt: new Date(),
    };
    setMessages(prev => [msg, ...prev]);
    setInputText("");

    // Level up check
    if (nowLevel.level > prevLevel.level) {
      setTimeout(() => {
        if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setNewLevel(nowLevel);
        setShowLevelUp(true);
        const sysMsg: Message = {
          id: (Date.now() + 1).toString(), senderId: "system", type: "level_up",
          content: `🎉 وصلتما لمستوى "${nowLevel.name}" ${nowLevel.emoji}`,
          createdAt: new Date(),
        };
        setMessages(prev => [sysMsg, ...prev]);
      }, 300);
    }

    // Simulate partner reply
    if (Math.random() > 0.3) {
      setTimeout(() => {
        const reply: Message = {
          id: (Date.now() + 2).toString(), senderId: "other", type: "text",
          content: PARTNER_REPLIES[Math.floor(Math.random() * PARTNER_REPLIES.length)],
          createdAt: new Date(),
        };
        setMessages(prev => [reply, ...prev]);
      }, 1000 + Math.random() * 2000);
    }
  }, [inputText, isLimitReached, convState, incrementMessages, convId, user?.id]);

  const sendGift = useCallback((gift: { emoji: string; name: string }, quantity: number) => {
    const msg: Message = {
      id: Date.now().toString(), senderId: user?.id || "me", type: "gift",
      giftEmoji: `${gift.emoji} × ${quantity}`, content: `أرسلت ${gift.name}`,
      createdAt: new Date(),
    };
    setMessages(prev => [msg, ...prev]);
  }, [user?.id]);

  const handleUpgrade = useCallback(() => {
    if (!nextLevel) return;
    const cost = nextLevel.upgradeCost;
    if ((user?.coins || 0) < cost) {
      Alert.alert("رصيد غير كافٍ", `تحتاج ${cost} كوينز للترقية. رصيدك الحالي ${user?.coins || 0} كوينز`, [
        { text: "شحن رصيد", onPress: () => router.push("/wallet" as any) },
        { text: "إلغاء", style: "cancel" },
      ]);
      return;
    }
    Alert.alert(`ترقية إلى "${nextLevel.name}" ${nextLevel.emoji}`, `سيتم خصم ${cost} كوينز من رصيدك`, [
      { text: "إلغاء", style: "cancel" },
      {
        text: "ترقية الآن",
        onPress: () => {
          forceUpgrade(convId, cost);
          updateUser({ coins: (user?.coins || 0) - cost });
          if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          setNewLevel(nextLevel);
          setShowLevelUp(true);
        },
      },
    ]);
  }, [nextLevel, user, forceUpgrade, convId, updateUser]);

  const handleWatchAd = useCallback(() => {
    setShowLimitModal(false);
    setAdType("rewarded");
    setShowAd(true);
  }, []);

  const handleBuyMessages = useCallback(() => {
    const coins = user?.coins || 0;
    if (coins < 5) {
      setShowLimitModal(false);
      router.push("/wallet" as any);
      return;
    }
    Alert.alert("شراء رسائل", "10 رسائل مقابل 5 كوينز", [
      { text: "إلغاء", style: "cancel" },
      {
        text: "شراء",
        onPress: () => {
          updateUser({ coins: coins - 5 });
          setExtraMessages(p => p + 10);
          setShowLimitModal(false);
          if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        },
      },
    ]);
  }, [user?.coins, updateUser]);

  const handleAdClose = useCallback((reward?: { amount: number; type: string }) => {
    setShowAd(false);
    if (reward) {
      if (reward.type === "coins") updateUser({ coins: (user?.coins || 0) + reward.amount });
      if (reward.type === "messages") setExtraMessages(p => p + reward.amount);
      if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, [user?.coins, updateUser]);

  const isMe = (senderId: string) => senderId === user?.id;

  return (
    <View style={[styles.container, { paddingTop: Platform.OS === "web" ? 67 : insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerActions}>
          <TouchableOpacity>
            <Feather name="more-vertical" size={22} color={Colors.dark.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity>
            <Feather name="phone" size={20} color={Colors.dark.textSecondary} />
          </TouchableOpacity>
        </View>
        <View style={styles.headerInfo}>
          <View>
            <Text style={styles.partnerName}>{MOCK_PARTNER.displayName}</Text>
            <Text style={styles.partnerStatus}>
              {MOCK_PARTNER.isOnline ? "🟢 متصل الآن" : "غير متصل"}
            </Text>
          </View>
          <Image source={{ uri: MOCK_PARTNER.photo }} style={styles.partnerAvatar} />
        </View>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-right" size={24} color={Colors.dark.text} />
        </TouchableOpacity>
      </View>

      {/* Level progress banner */}
      <LevelProgressBanner
        level={currentLevel}
        next={nextLevel}
        total={convState.totalMessages}
        onUpgrade={handleUpgrade}
      />

      {/* Messages remaining indicator */}
      {!isLimitReached && remaining <= 5 && (
        <View style={styles.lowAlert}>
          <Feather name="alert-circle" size={13} color={Colors.accent} />
          <Text style={styles.lowAlertText}>
            تبقى لك {remaining} {remaining === 1 ? "رسالة" : "رسائل"} مجانية اليوم
          </Text>
          <TouchableOpacity onPress={handleWatchAd}>
            <Text style={styles.lowAlertCta}>شاهد إعلاناً</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Messages */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <FlatList
          ref={listRef}
          data={messages}
          inverted
          keyExtractor={m => m.id}
          contentContainerStyle={styles.messages}
          renderItem={({ item }) => {
            if (item.type === "level_up" || item.type === "system") {
              return (
                <View style={styles.systemMsgWrap}>
                  <LinearGradient
                    colors={["rgba(255,78,141,0.15)", "rgba(139,92,246,0.15)"]}
                    style={styles.systemMsg}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  >
                    <Text style={styles.systemMsgText}>{item.content}</Text>
                  </LinearGradient>
                </View>
              );
            }
            const mine = isMe(item.senderId);
            return (
              <View style={[styles.messageWrap, mine && styles.messageWrapMine]}>
                {item.type === "gift" ? (
                  <View style={[styles.giftBubble, mine && styles.giftBubbleMine]}>
                    <Text style={styles.giftEmoji}>{item.giftEmoji}</Text>
                    <Text style={styles.giftText}>{item.content}</Text>
                  </View>
                ) : (
                  <View style={[styles.bubble, mine && styles.bubbleMine]}>
                    <Text style={[styles.bubbleText, mine && styles.bubbleTextMine]}>{item.content}</Text>
                    <Text style={[styles.time, mine && styles.timeMine]}>
                      {item.createdAt.toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" })}
                    </Text>
                  </View>
                )}
              </View>
            );
          }}
          ListFooterComponent={
            <BannerAd onReward={r => {
              if (r.type === "messages") setExtraMessages(p => p + r.amount);
              if (r.type === "coins") updateUser({ coins: (user?.coins || 0) + r.amount });
            }} />
          }
        />

        {/* Input bar */}
        <View style={[styles.inputBar, { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 8 }]}>
          {/* Coins indicator */}
          <TouchableOpacity onPress={() => router.push("/wallet" as any)} style={styles.coinsChip}>
            <Text style={styles.coinsText}>🪙 {user?.coins || 0}</Text>
          </TouchableOpacity>

          {isLimitReached ? (
            <TouchableOpacity style={styles.limitInput} onPress={() => setShowLimitModal(true)}>
              <Text style={styles.limitInputText}>انتهت رسائلك اليومية — اضغط لإضافة المزيد</Text>
            </TouchableOpacity>
          ) : (
            <TextInput
              style={styles.input}
              placeholder={`اكتب رسالتك... (${remaining} متبقية)`}
              placeholderTextColor={Colors.dark.textMuted}
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={500}
              textAlign="right"
              onSubmitEditing={sendMessage}
            />
          )}

          <TouchableOpacity style={styles.inputAction} onPress={() => setShowGifts(true)}>
            <Text style={{ fontSize: 22 }}>🎁</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.inputAction} onPress={sendMessage} disabled={isLimitReached}>
            <LinearGradient
              colors={isLimitReached ? ["#333", "#333"] : [Colors.primary, Colors.secondary]}
              style={styles.sendGrad}
            >
              <Feather name="send" size={18} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Modals */}
      <GiftPicker
        visible={showGifts}
        onClose={() => setShowGifts(false)}
        onSend={(gift, quantity) => sendGift({ emoji: (gift as any).emoji, name: gift.name }, quantity)}
        userCoins={user?.coins || 100}
      />
      <InterstitialAd
        visible={showAd}
        type={adType}
        onClose={handleAdClose}
        showSkipAfter={adType === "rewarded" ? 30 : 5}
      />
      <LevelUpModal level={newLevel} visible={showLevelUp} onClose={() => setShowLevelUp(false)} />
      {showLimitModal && (
        <LimitReachedModal
          level={currentLevel}
          coins={user?.coins || 0}
          onClose={() => setShowLimitModal(false)}
          onWatchAd={handleWatchAd}
          onBuyMessages={handleBuyMessages}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  header: {
    flexDirection: "row-reverse", alignItems: "center",
    paddingHorizontal: 12, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: Colors.dark.border, gap: 8,
  },
  backBtn: { padding: 4 },
  headerInfo: { flex: 1, flexDirection: "row-reverse", alignItems: "center", gap: 10 },
  partnerAvatar: { width: 44, height: 44, borderRadius: 22 },
  partnerName: { color: Colors.dark.text, fontSize: 16, fontWeight: "700", textAlign: "right" },
  partnerStatus: { color: Colors.dark.textSecondary, fontSize: 12, textAlign: "right" },
  headerActions: { flexDirection: "row", gap: 8 },

  lowAlert: { flexDirection: "row-reverse", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 6, backgroundColor: Colors.accent + "18" },
  lowAlertText: { flex: 1, color: Colors.accent, fontSize: 11, textAlign: "right" },
  lowAlertCta: { color: Colors.primary, fontSize: 11, fontWeight: "700" },

  messages: { paddingHorizontal: 12, paddingVertical: 8 },
  messageWrap: { alignItems: "flex-end", marginBottom: 8 },
  messageWrapMine: { alignItems: "flex-start" },
  systemMsgWrap: { alignItems: "center", marginVertical: 8 },
  systemMsg: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
  systemMsgText: { color: Colors.primary, fontSize: 13, fontWeight: "600", textAlign: "center" },
  bubble: { backgroundColor: Colors.dark.surface, borderRadius: 18, borderBottomRightRadius: 4, paddingHorizontal: 14, paddingVertical: 10, maxWidth: "75%" },
  bubbleMine: { backgroundColor: Colors.primary, borderBottomRightRadius: 18, borderBottomLeftRadius: 4 },
  bubbleText: { color: Colors.dark.text, fontSize: 15, textAlign: "right" },
  bubbleTextMine: { color: "#fff", textAlign: "left" },
  time: { color: Colors.dark.textMuted, fontSize: 10, marginTop: 4, textAlign: "right" },
  timeMine: { color: "rgba(255,255,255,0.7)", textAlign: "left" },
  giftBubble: { alignItems: "center", backgroundColor: Colors.dark.surfaceAlt, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: Colors.accent + "44" },
  giftBubbleMine: { borderColor: Colors.primary + "44" },
  giftEmoji: { fontSize: 36, marginBottom: 4 },
  giftText: { color: Colors.accent, fontSize: 12, fontWeight: "600" },

  inputBar: { flexDirection: "row-reverse", alignItems: "flex-end", paddingHorizontal: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: Colors.dark.border, backgroundColor: Colors.dark.background, gap: 6 },
  coinsChip: { backgroundColor: Colors.dark.surface, borderRadius: 14, paddingHorizontal: 8, paddingVertical: 6, borderWidth: 1, borderColor: Colors.dark.border },
  coinsText: { color: Colors.accent, fontSize: 11, fontWeight: "700" },
  input: { flex: 1, backgroundColor: Colors.dark.surface, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 10, color: Colors.dark.text, fontSize: 15, maxHeight: 100, borderWidth: 1, borderColor: Colors.dark.border },
  limitInput: { flex: 1, backgroundColor: Colors.dark.surface, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 14, borderWidth: 1, borderColor: Colors.primary + "44" },
  limitInputText: { color: Colors.primary, fontSize: 13, textAlign: "center" },
  inputAction: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  sendGrad: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
});

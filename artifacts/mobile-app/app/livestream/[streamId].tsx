import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Animated, Dimensions, FlatList, Image, Platform,
  StyleSheet, Text, TextInput, TouchableOpacity, View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import { useAuth } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";

const { width: W, height: H } = Dimensions.get("window");

const FLOATING_GIFTS = ["❤️", "🌹", "👑", "💎", "🎁", "💫", "✨", "🚀"];

const MOCK_STREAM = {
  id: "stream_1",
  title: "جلسة موسيقية مباشرة 🎶",
  streamer: {
    id: "user_1", displayName: "سارة المطربة",
    photos: ["https://picsum.photos/120?random=55"], vipLevel: "gold",
    followers: 12400,
  },
  viewerCount: 1843,
  giftsReceived: 24500,
  isLive: true,
  thumbnailUrl: "https://picsum.photos/400/700?random=88",
  topic: "موسيقى عربية",
  startedAt: Date.now() - 38 * 60 * 1000,
};

const MOCK_COMMENTS = [
  { id: "1", user: "محمد خالد", text: "الله عليكي 😍", color: Colors.primary, time: Date.now() - 5000 },
  { id: "2", user: "نور", text: "ما شاء الله صوت رائع! 🎵", color: "#8B5CF6", time: Date.now() - 4000 },
  { id: "3", user: "VIP ⭐ ليلى", text: "أرسلت تاج 👑", color: Colors.accent, time: Date.now() - 3000 },
  { id: "4", user: "فيصل", text: "متابع من السعودية 🇸🇦", color: "#4ADE80", time: Date.now() - 2000 },
];

function FloatingHeart({ x, anim, emoji }: { x: number; anim: Animated.Value; emoji: string }) {
  return (
    <Animated.Text
      style={{
        position: "absolute", bottom: 80, left: x,
        fontSize: 24, opacity: anim,
        transform: [{
          translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [0, -200] }),
        }, {
          rotate: anim.interpolate({ inputRange: [0, 0.5, 1], outputRange: ["0deg", "15deg", "-10deg"] }),
        }],
      }}
    >
      {emoji}
    </Animated.Text>
  );
}

export default function LivestreamScreen() {
  const insets = useSafeAreaInsets();
  const { streamId } = useLocalSearchParams<{ streamId: string }>();
  const { user } = useAuth();

  const [stream] = useState(MOCK_STREAM);
  const [viewerCount, setViewerCount] = useState(MOCK_STREAM.viewerCount);
  const [comments, setComments] = useState(MOCK_COMMENTS);
  const [newComment, setNewComment] = useState("");
  const [isFollowing, setIsFollowing] = useState(false);
  const [hearts, setHearts] = useState<{ id: string; x: number; anim: Animated.Value; emoji: string }[]>([]);
  const [likeCount, setLikeCount] = useState(8420);
  const [elapsed, setElapsed] = useState(38 * 60);

  const commentListRef = useRef<FlatList>(null);

  // Timer
  useEffect(() => {
    const t = setInterval(() => setElapsed(p => p + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const formatElapsed = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  // Fluctuate viewer count
  useEffect(() => {
    const t = setInterval(() => setViewerCount(p => Math.max(1, p + Math.floor(Math.random() * 10) - 3)), 4000);
    return () => clearInterval(t);
  }, []);

  // Auto comments
  useEffect(() => {
    const names = ["أحمد", "فريدة", "خالد", "منى 💎", "ياسر", "VIP ⭐ بدر"];
    const texts = [
      "واو! 😍", "ما شاء الله 🎵", "أرسلت هدية 🎁", "من الإمارات 🇦🇪",
      "صوت رهيب ❤️", "أرسلت ورودًا 🌹", "💫💫💫", "محبة من مصر 🇪🇬",
    ];
    const colors = [Colors.primary, "#8B5CF6", Colors.accent, "#4ADE80", "#60A5FA"];
    const t = setInterval(() => {
      if (Math.random() > 0.3) {
        setComments(prev => [...prev.slice(-40), {
          id: Date.now().toString(),
          user: names[Math.floor(Math.random() * names.length)],
          text: texts[Math.floor(Math.random() * texts.length)],
          color: colors[Math.floor(Math.random() * colors.length)],
          time: Date.now(),
        }]);
        setTimeout(() => commentListRef.current?.scrollToEnd({ animated: true }), 100);
      }
    }, 2000);
    return () => clearInterval(t);
  }, []);

  const sendHeart = useCallback(() => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setLikeCount(p => p + 1);
    const heartId = Date.now().toString();
    const heartAnim = new Animated.Value(0);
    const x = 20 + Math.random() * (W * 0.3);
    const emoji = FLOATING_GIFTS[Math.floor(Math.random() * FLOATING_GIFTS.length)];
    setHearts(prev => [...prev, { id: heartId, x, anim: heartAnim, emoji }]);
    Animated.timing(heartAnim, { toValue: 1, duration: 1800, useNativeDriver: true }).start(() => {
      setHearts(prev => prev.filter(h => h.id !== heartId));
    });
  }, []);

  const sendComment = useCallback(() => {
    if (!newComment.trim()) return;
    setComments(prev => [...prev, {
      id: Date.now().toString(),
      user: user?.displayName || "أنت",
      text: newComment.trim(),
      color: Colors.primary,
      time: Date.now(),
    }]);
    setNewComment("");
    setTimeout(() => commentListRef.current?.scrollToEnd({ animated: true }), 100);
  }, [newComment, user]);

  return (
    <View style={styles.container}>
      {/* Background thumbnail */}
      <Image source={{ uri: stream.thumbnailUrl }} style={styles.bg} resizeMode="cover" />
      <LinearGradient
        colors={["rgba(0,0,0,0.3)", "rgba(0,0,0,0.1)", "rgba(13,11,20,0.9)"]}
        style={StyleSheet.absoluteFill}
        locations={[0, 0.4, 1]}
      />

      {/* Top bar */}
      <View style={[styles.topBar, { paddingTop: Platform.OS === "web" ? 56 : insets.top + 8 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="chevron-right" size={24} color="#fff" />
        </TouchableOpacity>

        <View style={styles.liveInfo}>
          <View style={styles.liveBadge}>
            <View style={styles.livePulse} />
            <Text style={styles.liveTxt}>مباشر</Text>
          </View>
          <View style={styles.timerChip}>
            <Feather name="clock" size={10} color={Colors.dark.textSecondary} />
            <Text style={styles.timerText}>{formatElapsed(elapsed)}</Text>
          </View>
        </View>

        <View style={styles.viewersChip}>
          <Feather name="eye" size={13} color="#fff" />
          <Text style={styles.viewersText}>{viewerCount.toLocaleString("ar-SA")}</Text>
        </View>

        <TouchableOpacity style={styles.shareBtn}>
          <Feather name="share-2" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Streamer info card */}
      <View style={[styles.streamerCard, { top: Platform.OS === "web" ? 100 : insets.top + 60 }]}>
        <Image source={{ uri: stream.streamer.photos[0] }} style={styles.streamerAvatar} />
        <View style={styles.streamerMeta}>
          <View style={styles.streamerNameRow}>
            <Text style={styles.streamerName}>{stream.streamer.displayName}</Text>
            {stream.streamer.vipLevel !== "none" && (
              <View style={styles.vipBadge}><Text style={styles.vipText}>VIP</Text></View>
            )}
          </View>
          <Text style={styles.followerCount}>{stream.streamer.followers.toLocaleString("ar-SA")} متابع</Text>
        </View>
        <TouchableOpacity
          style={[styles.followBtn, isFollowing && styles.followBtnActive]}
          onPress={() => { setIsFollowing(p => !p); if (Platform.OS !== "web") Haptics.selectionAsync(); }}
        >
          <Text style={[styles.followBtnText, isFollowing && { color: Colors.dark.text }]}>
            {isFollowing ? "متابَع ✓" : "متابعة"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Floating hearts */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {hearts.map(h => <FloatingHeart key={h.id} x={h.x} anim={h.anim} emoji={h.emoji} />)}
      </View>

      {/* Right action buttons */}
      <View style={[styles.rightActions, { top: H * 0.45 }]}>
        {/* Like */}
        <TouchableOpacity style={styles.sideBtn} onPress={sendHeart}>
          <Text style={styles.sideBtnEmoji}>❤️</Text>
          <Text style={styles.sideBtnCount}>{likeCount.toLocaleString("ar-SA")}</Text>
        </TouchableOpacity>
        {/* Gift */}
        <TouchableOpacity style={styles.sideBtn}>
          <Text style={styles.sideBtnEmoji}>🎁</Text>
          <Text style={styles.sideBtnCount}>{(stream.giftsReceived / 1000).toFixed(1)}K</Text>
        </TouchableOpacity>
        {/* Share */}
        <TouchableOpacity style={styles.sideBtn}>
          <Feather name="share" size={24} color="#fff" />
          <Text style={styles.sideBtnCount}>شارك</Text>
        </TouchableOpacity>
      </View>

      {/* Comments list */}
      <View style={styles.commentsArea}>
        <FlatList
          ref={commentListRef}
          data={comments}
          keyExtractor={c => c.id}
          style={styles.commentList}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={styles.commentRow}>
              <Text style={[styles.commentUser, { color: item.color }]}>{item.user}: </Text>
              <Text style={styles.commentText}>{item.text}</Text>
            </View>
          )}
        />
      </View>

      {/* Bottom input */}
      <View style={[styles.bottomBar, { paddingBottom: Platform.OS === "web" ? 24 : insets.bottom + 8 }]}>
        <View style={styles.commentInputRow}>
          <TouchableOpacity onPress={sendHeart} style={styles.heartBtn}>
            <Text style={styles.heartBtnEmoji}>❤️</Text>
          </TouchableOpacity>
          <TextInput
            style={styles.commentInput}
            placeholder="علّق على البث..."
            placeholderTextColor={Colors.dark.textMuted}
            value={newComment}
            onChangeText={setNewComment}
            onSubmitEditing={sendComment}
            textAlign="right"
            returnKeyType="send"
          />
          <TouchableOpacity onPress={sendComment} style={styles.sendCmtBtn}>
            <LinearGradient colors={[Colors.primary, Colors.secondary]} style={styles.sendCmtGrad}>
              <Feather name="send" size={15} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
        {/* Stream title strip */}
        <Text style={styles.streamTitle} numberOfLines={1}>{stream.title}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  bg: { position: "absolute", width: W, height: H },

  topBar: {
    position: "absolute", top: 0, left: 0, right: 0, zIndex: 10,
    flexDirection: "row-reverse", alignItems: "center",
    paddingHorizontal: 14, gap: 8, paddingBottom: 8,
  },
  backBtn: { padding: 6, backgroundColor: "rgba(0,0,0,0.4)", borderRadius: 20 },
  liveInfo: { flex: 1, flexDirection: "row-reverse", alignItems: "center", gap: 8 },
  liveBadge: {
    flexDirection: "row", alignItems: "center", gap: 5,
    backgroundColor: "#FF0000CC", borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4,
  },
  livePulse: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#fff" },
  liveTxt: { color: "#fff", fontSize: 12, fontWeight: "800" },
  timerChip: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "rgba(0,0,0,0.5)", borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  timerText: { color: Colors.dark.textSecondary, fontSize: 11 },
  viewersChip: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "rgba(0,0,0,0.5)", borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5 },
  viewersText: { color: "#fff", fontSize: 12, fontWeight: "600" },
  shareBtn: { padding: 8, backgroundColor: "rgba(0,0,0,0.4)", borderRadius: 20 },

  streamerCard: {
    position: "absolute", right: 14, zIndex: 10,
    flexDirection: "row-reverse", alignItems: "center", gap: 10,
    backgroundColor: "rgba(0,0,0,0.55)", borderRadius: 24, paddingHorizontal: 10, paddingVertical: 7,
  },
  streamerAvatar: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: Colors.primary },
  streamerMeta: { alignItems: "flex-end" },
  streamerNameRow: { flexDirection: "row-reverse", alignItems: "center", gap: 5 },
  streamerName: { color: "#fff", fontSize: 13, fontWeight: "700" },
  vipBadge: { backgroundColor: Colors.accent, borderRadius: 6, paddingHorizontal: 5, paddingVertical: 1 },
  vipText: { color: "#000", fontSize: 9, fontWeight: "800" },
  followerCount: { color: Colors.dark.textSecondary, fontSize: 10, marginTop: 1 },
  followBtn: { backgroundColor: Colors.primary, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6 },
  followBtnActive: { backgroundColor: "rgba(255,255,255,0.15)", borderWidth: 1, borderColor: "rgba(255,255,255,0.3)" },
  followBtnText: { color: "#fff", fontSize: 12, fontWeight: "700" },

  rightActions: {
    position: "absolute", left: 12, zIndex: 10,
    alignItems: "center", gap: 20,
  },
  sideBtn: { alignItems: "center", gap: 3 },
  sideBtnEmoji: { fontSize: 28 },
  sideBtnCount: { color: "#fff", fontSize: 11, fontWeight: "600", textShadowColor: "#000", textShadowRadius: 4 },

  commentsArea: { position: "absolute", bottom: 100, right: 0, left: 60, height: H * 0.28 },
  commentList: { flex: 1, paddingHorizontal: 12 },
  commentRow: { flexDirection: "row-reverse", marginBottom: 6, alignItems: "flex-start" },
  commentUser: { fontSize: 12, fontWeight: "700" },
  commentText: { color: "#fff", fontSize: 12, flex: 1, textAlign: "right" },

  bottomBar: {
    position: "absolute", bottom: 0, left: 0, right: 0, zIndex: 10,
    backgroundColor: "rgba(13,11,20,0.85)", paddingHorizontal: 12, paddingTop: 10,
  },
  commentInputRow: { flexDirection: "row-reverse", alignItems: "center", gap: 8, marginBottom: 6 },
  heartBtn: { padding: 4 },
  heartBtnEmoji: { fontSize: 24 },
  commentInput: {
    flex: 1, height: 38, backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 19, paddingHorizontal: 14, color: "#fff", fontSize: 14,
    borderWidth: 1, borderColor: "rgba(255,255,255,0.15)",
  },
  sendCmtBtn: { borderRadius: 19, overflow: "hidden" },
  sendCmtGrad: { width: 38, height: 38, alignItems: "center", justifyContent: "center" },
  streamTitle: { color: Colors.dark.textSecondary, fontSize: 12, textAlign: "right", paddingBottom: 4 },
});

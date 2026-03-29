import React, { useState, useRef } from "react";
import {
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { GiftPicker } from "@/components/GiftPicker";
import Colors from "@/constants/colors";
import { useAuth } from "@/contexts/AuthContext";

const MOCK_PARTNER = {
  displayName: "سارة",
  photo: "https://picsum.photos/60?random=11",
  isOnline: true,
  vipLevel: "gold",
};

interface Message {
  id: string;
  senderId: string;
  type: "text" | "gift";
  content?: string;
  giftEmoji?: string;
  createdAt: Date;
}

export default function ChatScreen() {
  const { conversationId } = useLocalSearchParams<{ conversationId: string }>();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", senderId: "other", type: "text", content: "مرحباً! كيف حالك؟ 😊", createdAt: new Date(Date.now() - 3600000) },
    { id: "2", senderId: user?.id || "me", type: "text", content: "بخير والحمد لله، وأنت؟", createdAt: new Date(Date.now() - 3000000) },
    { id: "3", senderId: "other", type: "text", content: "ممتاز! سعيد بالتعرف عليك 😄", createdAt: new Date(Date.now() - 2000000) },
  ]);
  const [inputText, setInputText] = useState("");
  const [showGifts, setShowGifts] = useState(false);
  const listRef = useRef<FlatList>(null);

  const sendMessage = () => {
    if (!inputText.trim()) return;
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const msg: Message = {
      id: Date.now().toString(),
      senderId: user?.id || "me",
      type: "text",
      content: inputText.trim(),
      createdAt: new Date(),
    };
    setMessages(prev => [msg, ...prev]);
    setInputText("");
  };

  const sendGift = (gift: { emoji: string; name: string }, quantity: number) => {
    const msg: Message = {
      id: Date.now().toString(),
      senderId: user?.id || "me",
      type: "gift",
      giftEmoji: `${gift.emoji} × ${quantity}`,
      content: `أرسلت ${gift.name}`,
      createdAt: new Date(),
    };
    setMessages(prev => [msg, ...prev]);
  };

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
            <Feather name="video" size={22} color={Colors.dark.textSecondary} />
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

      {/* Messages */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={listRef}
          data={messages}
          inverted
          keyExtractor={m => m.id}
          contentContainerStyle={styles.messages}
          renderItem={({ item }) => {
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
                    <Text style={[styles.bubbleText, mine && styles.bubbleTextMine]}>
                      {item.content}
                    </Text>
                    <Text style={[styles.time, mine && styles.timeMine]}>
                      {item.createdAt.toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" })}
                    </Text>
                  </View>
                )}
              </View>
            );
          }}
        />

        {/* Input bar */}
        <View style={[styles.inputBar, { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 8 }]}>
          <TouchableOpacity style={styles.inputAction} onPress={sendMessage}>
            <Feather name="send" size={22} color={Colors.primary} />
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            placeholder="اكتب رسالتك..."
            placeholderTextColor={Colors.dark.textMuted}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
            textAlign="right"
            onSubmitEditing={sendMessage}
          />
          <TouchableOpacity style={styles.inputAction} onPress={() => setShowGifts(true)}>
            <Text style={{ fontSize: 22 }}>🎁</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.inputAction}>
            <Feather name="image" size={22} color={Colors.dark.textSecondary} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      <GiftPicker
        visible={showGifts}
        onClose={() => setShowGifts(false)}
        onSend={(gift, quantity) => sendGift({ emoji: (gift as any).emoji, name: gift.name }, quantity)}
        userCoins={user?.coins || 100}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
    gap: 8,
  },
  backBtn: { padding: 4 },
  headerInfo: { flex: 1, flexDirection: "row-reverse", alignItems: "center", gap: 10 },
  partnerAvatar: { width: 44, height: 44, borderRadius: 22 },
  partnerName: { color: Colors.dark.text, fontSize: 16, fontWeight: "700", textAlign: "right" },
  partnerStatus: { color: Colors.dark.textSecondary, fontSize: 12, textAlign: "right" },
  headerActions: { flexDirection: "row", gap: 8 },
  messages: { paddingHorizontal: 12, paddingVertical: 8 },
  messageWrap: { alignItems: "flex-end", marginBottom: 8 },
  messageWrapMine: { alignItems: "flex-start" },
  bubble: {
    backgroundColor: Colors.dark.surface,
    borderRadius: 18,
    borderBottomRightRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
    maxWidth: "75%",
  },
  bubbleMine: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 18,
    borderBottomLeftRadius: 4,
  },
  bubbleText: { color: Colors.dark.text, fontSize: 15, textAlign: "right" },
  bubbleTextMine: { color: "#fff", textAlign: "left" },
  time: { color: Colors.dark.textMuted, fontSize: 10, marginTop: 4, textAlign: "right" },
  timeMine: { color: "rgba(255,255,255,0.7)", textAlign: "left" },
  giftBubble: {
    alignItems: "center",
    backgroundColor: Colors.dark.surfaceAlt,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.accent + "44",
  },
  giftBubbleMine: { borderColor: Colors.primary + "44" },
  giftEmoji: { fontSize: 36, marginBottom: 4 },
  giftText: { color: Colors.accent, fontSize: 12, fontWeight: "600" },
  inputBar: {
    flexDirection: "row-reverse",
    alignItems: "flex-end",
    paddingHorizontal: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.dark.border,
    backgroundColor: Colors.dark.background,
    gap: 4,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.dark.surface,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
    color: Colors.dark.text,
    fontSize: 15,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  inputAction: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
});

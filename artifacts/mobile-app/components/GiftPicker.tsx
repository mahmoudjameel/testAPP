import React, { useState, useEffect } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { api } from "@/lib/api";

const { width: W } = Dimensions.get("window");

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Gift {
  id: string;
  name: string;
  emoji: string;
  price: number;
  category: "basic" | "special" | "luxury" | "premium";
  isActive?: boolean;
  sortOrder?: number;
}

type Category = "basic" | "special" | "luxury" | "premium";

const CATEGORY_LABELS: Record<Category, string> = {
  basic: "أساسية",
  special: "خاصة",
  luxury: "فاخرة",
  premium: "مميزة",
};

const CATEGORY_COLORS: Record<Category, string> = {
  basic: "#60A5FA",
  special: "#A78BFA",
  luxury: "#F9CA24",
  premium: "#FF4E8D",
};

// Fallback gifts if API fails
const FALLBACK_GIFTS: Gift[] = [
  { id: "gift_1", name: "قلب", emoji: "❤️", price: 10, category: "basic" },
  { id: "gift_2", name: "وردة", emoji: "🌹", price: 25, category: "basic" },
  { id: "gift_3", name: "هدية", emoji: "🎁", price: 50, category: "basic" },
  { id: "gift_4", name: "نار", emoji: "🔥", price: 30, category: "basic" },
  { id: "gift_5", name: "موسيقى", emoji: "🎵", price: 20, category: "basic" },
  { id: "gift_6", name: "كعكة", emoji: "🎂", price: 75, category: "basic" },
  { id: "gift_7", name: "تاج", emoji: "👑", price: 200, category: "special" },
  { id: "gift_8", name: "ماس", emoji: "💎", price: 500, category: "special" },
  { id: "gift_9", name: "فراشة", emoji: "🦋", price: 100, category: "special" },
  { id: "gift_10", name: "صاروخ", emoji: "🚀", price: 800, category: "special" },
  { id: "gift_11", name: "يخت", emoji: "⛵", price: 2000, category: "luxury" },
  { id: "gift_12", name: "سيارة", emoji: "🚗", price: 1000, category: "luxury" },
  { id: "gift_13", name: "طائرة", emoji: "✈️", price: 3000, category: "luxury" },
  { id: "gift_14", name: "قصر", emoji: "🏰", price: 5000, category: "luxury" },
  { id: "gift_15", name: "نجمة", emoji: "🌟", price: 150, category: "special" },
];

// ── Hook: fetch gifts ─────────────────────────────────────────────────────────

function useGifts() {
  const [gifts, setGifts] = useState<Gift[]>(FALLBACK_GIFTS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    api.get("/gifts")
      .then((res: any) => {
        if (mounted && res?.gifts && Array.isArray(res.gifts) && res.gifts.length > 0) {
          setGifts(res.gifts.filter((g: Gift) => g.isActive !== false));
        }
      })
      .catch(() => {}) // keep fallback
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  return { gifts, loading };
}

// ── GiftPicker Component ──────────────────────────────────────────────────────

interface GiftPickerProps {
  visible: boolean;
  onClose: () => void;
  onSend: (gift: Gift, quantity: number) => void;
  userCoins: number;
  onBuyCoins?: () => void;
}

export const GiftPicker: React.FC<GiftPickerProps> = ({
  visible, onClose, onSend, userCoins, onBuyCoins,
}) => {
  const { gifts, loading } = useGifts();
  const [selected, setSelected] = useState<Gift | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeCategory, setActiveCategory] = useState<Category>("basic");

  // Derive available categories from loaded gifts
  const availableCategories = (["basic", "special", "luxury", "premium"] as Category[])
    .filter(cat => gifts.some(g => g.category === cat));

  const filtered = gifts
    .filter(g => g.category === activeCategory)
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || a.price - b.price);

  const totalCost = selected ? selected.price * quantity : 0;
  const canAfford = userCoins >= totalCost;

  const handleSend = () => {
    if (!selected || !canAfford) return;
    onSend(selected, quantity);
    setSelected(null);
    setQuantity(1);
    onClose();
  };

  // Reset on close
  const handleClose = () => {
    setSelected(null);
    setQuantity(1);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={handleClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.handle} />

          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={handleClose}>
              <Feather name="x" size={22} color={Colors.dark.textSecondary} />
            </TouchableOpacity>
            <Text style={styles.title}>أرسل هدية 🎁</Text>
            <TouchableOpacity
              style={styles.coinsChip}
              onPress={onBuyCoins}
              activeOpacity={onBuyCoins ? 0.7 : 1}
            >
              <Text style={styles.coinsText}>🪙 {userCoins.toLocaleString()}</Text>
              {onBuyCoins && <Feather name="plus-circle" size={13} color={Colors.accent} style={{ marginLeft: 4 }} />}
            </TouchableOpacity>
          </View>

          {/* Category tabs */}
          <View style={styles.categories}>
            {availableCategories.map(cat => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.catBtn,
                  activeCategory === cat && [styles.catBtnActive, { backgroundColor: CATEGORY_COLORS[cat] + "22", borderColor: CATEGORY_COLORS[cat] }],
                ]}
                onPress={() => { setActiveCategory(cat); setSelected(null); }}
              >
                <Text style={[
                  styles.catText,
                  activeCategory === cat && { color: CATEGORY_COLORS[cat], fontWeight: "700" },
                ]}>
                  {CATEGORY_LABELS[cat]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Gifts grid */}
          {loading ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator color={Colors.primary} size="large" />
              <Text style={styles.loadingText}>جاري تحميل الهدايا...</Text>
            </View>
          ) : (
            <FlatList
              data={filtered}
              numColumns={4}
              keyExtractor={g => g.id}
              contentContainerStyle={styles.giftGrid}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                const isSelected = selected?.id === item.id;
                const canAffordItem = userCoins >= item.price * quantity;
                return (
                  <TouchableOpacity
                    style={[
                      styles.giftItem,
                      isSelected && [styles.giftItemSelected, { borderColor: CATEGORY_COLORS[item.category] }],
                      !canAffordItem && styles.giftItemDisabled,
                    ]}
                    onPress={() => { setSelected(isSelected ? null : item); }}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.giftEmoji}>{item.emoji}</Text>
                    <Text style={[styles.giftName, !canAffordItem && { color: Colors.dark.textMuted }]}>
                      {item.name}
                    </Text>
                    <View style={[styles.giftPrice, isSelected && { backgroundColor: CATEGORY_COLORS[item.category] + "22" }]}>
                      <Text style={[styles.giftPriceText, { color: CATEGORY_COLORS[item.category] }]}>
                        🪙 {item.price}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              }}
            />
          )}

          {/* Send bar */}
          {selected && (
            <View style={styles.sendBar}>
              {/* Selected info */}
              <View style={styles.selectedInfo}>
                <Text style={styles.selectedEmoji}>{selected.emoji}</Text>
                <View>
                  <Text style={styles.selectedName}>{selected.name}</Text>
                  <Text style={styles.selectedCat}>{CATEGORY_LABELS[selected.category]}</Text>
                </View>
              </View>

              {/* Quantity control */}
              <View style={styles.quantityRow}>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => setQuantity(Math.max(1, quantity - 1))}>
                  <Feather name="minus" size={14} color={Colors.dark.text} />
                </TouchableOpacity>
                <Text style={styles.qtyText}>{quantity}</Text>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => setQuantity(quantity + 1)}>
                  <Feather name="plus" size={14} color={Colors.dark.text} />
                </TouchableOpacity>
              </View>

              {/* Send button */}
              {canAfford ? (
                <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
                  <LinearGradient
                    colors={[Colors.primary, Colors.secondary]}
                    style={styles.sendBtnGrad}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  >
                    <Text style={styles.sendBtnText}>إرسال · 🪙 {totalCost}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity style={styles.topUpBtn} onPress={onBuyCoins || onClose}>
                  <Text style={styles.topUpText}>شحن رصيد 🪙</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.65)", justifyContent: "flex-end" },
  sheet: { backgroundColor: Colors.dark.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingBottom: 34, maxHeight: "82%" },
  handle: { width: 40, height: 4, backgroundColor: Colors.dark.border, borderRadius: 2, alignSelf: "center", marginTop: 10, marginBottom: 6 },

  header: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12 },
  title: { color: Colors.dark.text, fontSize: 18, fontWeight: "700" },
  coinsChip: { flexDirection: "row", alignItems: "center", backgroundColor: Colors.dark.surfaceAlt, borderRadius: 16, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, borderColor: Colors.accent + "44" },
  coinsText: { color: Colors.accent, fontSize: 13, fontWeight: "700" },

  categories: { flexDirection: "row-reverse", paddingHorizontal: 14, gap: 6, marginBottom: 10 },
  catBtn: { flex: 1, paddingVertical: 7, borderRadius: 16, backgroundColor: Colors.dark.surfaceAlt, alignItems: "center", borderWidth: 1, borderColor: "transparent" },
  catBtnActive: {},
  catText: { color: Colors.dark.textSecondary, fontSize: 12, fontWeight: "500" },

  loadingWrap: { height: 180, alignItems: "center", justifyContent: "center", gap: 12 },
  loadingText: { color: Colors.dark.textMuted, fontSize: 13 },

  giftGrid: { paddingHorizontal: 10, paddingBottom: 8 },
  giftItem: { flex: 0.25, alignItems: "center", padding: 10, borderRadius: 16, margin: 4, backgroundColor: Colors.dark.surfaceAlt, borderWidth: 1.5, borderColor: "transparent" },
  giftItemSelected: { backgroundColor: Colors.primary + "15" },
  giftItemDisabled: { opacity: 0.4 },
  giftEmoji: { fontSize: 30, marginBottom: 4 },
  giftName: { color: Colors.dark.text, fontSize: 11, fontWeight: "600", textAlign: "center", marginBottom: 4 },
  giftPrice: { backgroundColor: Colors.dark.background, borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2 },
  giftPriceText: { fontSize: 11, fontWeight: "700" },

  sendBar: { flexDirection: "row-reverse", alignItems: "center", gap: 8, paddingHorizontal: 12, paddingTop: 12, paddingBottom: 4, borderTopWidth: 1, borderTopColor: Colors.dark.border },
  selectedInfo: { flexDirection: "row-reverse", alignItems: "center", gap: 6 },
  selectedEmoji: { fontSize: 24 },
  selectedName: { color: Colors.dark.text, fontSize: 12, fontWeight: "700", textAlign: "right" },
  selectedCat: { color: Colors.dark.textMuted, fontSize: 10, textAlign: "right" },
  quantityRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  qtyBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.dark.surfaceAlt, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: Colors.dark.border },
  qtyText: { color: Colors.dark.text, fontSize: 15, fontWeight: "700", minWidth: 20, textAlign: "center" },
  sendBtn: { flex: 1, borderRadius: 18, overflow: "hidden" },
  sendBtnGrad: { paddingVertical: 11, alignItems: "center" },
  sendBtnText: { color: "#fff", fontSize: 14, fontWeight: "700" },
  topUpBtn: { flex: 1, backgroundColor: Colors.accent + "22", borderRadius: 18, paddingVertical: 11, alignItems: "center", borderWidth: 1, borderColor: Colors.accent + "44" },
  topUpText: { color: Colors.accent, fontSize: 13, fontWeight: "700" },
});

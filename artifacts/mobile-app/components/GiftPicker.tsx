import React, { useState } from "react";
import {
  Dimensions,
  FlatList,
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import Colors from "@/constants/colors";

const MOCK_GIFTS = [
  { id: "1", name: "قلب", emoji: "❤️", price: 10, category: "basic" },
  { id: "2", name: "وردة", emoji: "🌹", price: 25, category: "basic" },
  { id: "3", name: "هدية", emoji: "🎁", price: 50, category: "basic" },
  { id: "4", name: "تاج", emoji: "👑", price: 100, category: "special" },
  { id: "5", name: "ماس", emoji: "💎", price: 200, category: "special" },
  { id: "6", name: "نار", emoji: "🔥", price: 30, category: "basic" },
  { id: "7", name: "كعكة", emoji: "🎂", price: 75, category: "basic" },
  { id: "8", name: "سيارة", emoji: "🚗", price: 500, category: "special" },
  { id: "9", name: "طائرة", emoji: "✈️", price: 1000, category: "luxury" },
  { id: "10", name: "قصر", emoji: "🏰", price: 5000, category: "luxury" },
  { id: "11", name: "يخت", emoji: "⛵", price: 2000, category: "luxury" },
  { id: "12", name: "موسيقى", emoji: "🎵", price: 20, category: "basic" },
];

interface GiftPickerProps {
  visible: boolean;
  onClose: () => void;
  onSend: (gift: (typeof MOCK_GIFTS)[0], quantity: number) => void;
  userCoins: number;
}

export const GiftPicker: React.FC<GiftPickerProps> = ({ visible, onClose, onSend, userCoins }) => {
  const [selected, setSelected] = useState<(typeof MOCK_GIFTS)[0] | null>(null);
  const [quantity, setQuantity] = useState(1);
  const categories = ["basic", "special", "luxury"];
  const [activeCategory, setActiveCategory] = useState("basic");

  const filtered = MOCK_GIFTS.filter(g => g.category === activeCategory);

  const handleSend = () => {
    if (selected) {
      onSend(selected, quantity);
      setSelected(null);
      setQuantity(1);
      onClose();
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose}>
              <Feather name="x" size={22} color={Colors.dark.textSecondary} />
            </TouchableOpacity>
            <Text style={styles.title}>أرسل هدية 🎁</Text>
            <View style={styles.coins}>
              <Text style={styles.coinsText}>🪙 {userCoins}</Text>
            </View>
          </View>

          <View style={styles.categories}>
            {categories.map(cat => (
              <TouchableOpacity
                key={cat}
                style={[styles.catBtn, activeCategory === cat && styles.catBtnActive]}
                onPress={() => setActiveCategory(cat)}
              >
                <Text style={[styles.catText, activeCategory === cat && styles.catTextActive]}>
                  {cat === "basic" ? "أساسية" : cat === "special" ? "خاصة" : "فاخرة"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <FlatList
            data={filtered}
            numColumns={4}
            keyExtractor={i => i.id}
            contentContainerStyle={styles.giftGrid}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.giftItem, selected?.id === item.id && styles.giftItemSelected]}
                onPress={() => setSelected(item)}
                activeOpacity={0.7}
              >
                <Text style={styles.giftEmoji}>{item.emoji}</Text>
                <Text style={styles.giftName}>{item.name}</Text>
                <View style={styles.giftPrice}>
                  <Text style={styles.giftPriceText}>🪙 {item.price}</Text>
                </View>
              </TouchableOpacity>
            )}
          />

          {selected && (
            <View style={styles.sendBar}>
              <View style={styles.quantityRow}>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <Feather name="minus" size={16} color={Colors.dark.text} />
                </TouchableOpacity>
                <Text style={styles.qtyText}>{quantity}</Text>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => setQuantity(quantity + 1)}
                >
                  <Feather name="plus" size={16} color={Colors.dark.text} />
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                style={[
                  styles.sendBtn,
                  userCoins < selected.price * quantity && styles.sendBtnDisabled,
                ]}
                onPress={handleSend}
                disabled={userCoins < selected.price * quantity}
              >
                <Text style={styles.sendBtnText}>
                  إرسال · 🪙 {selected.price * quantity}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: Colors.dark.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 34,
    maxHeight: "80%",
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.dark.border,
    borderRadius: 2,
    alignSelf: "center",
    marginTop: 10,
    marginBottom: 6,
  },
  header: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  title: { color: Colors.dark.text, fontSize: 18, fontWeight: "700" },
  coins: { backgroundColor: Colors.dark.surfaceAlt, borderRadius: 16, paddingHorizontal: 10, paddingVertical: 4 },
  coinsText: { color: Colors.accent, fontSize: 14, fontWeight: "600" },
  categories: { flexDirection: "row-reverse", paddingHorizontal: 16, gap: 8, marginBottom: 12 },
  catBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.dark.surfaceAlt,
    alignItems: "center",
  },
  catBtnActive: { backgroundColor: Colors.primary },
  catText: { color: Colors.dark.textSecondary, fontSize: 13, fontWeight: "600" },
  catTextActive: { color: "#fff" },
  giftGrid: { paddingHorizontal: 12 },
  giftItem: {
    flex: 0.25,
    alignItems: "center",
    padding: 10,
    borderRadius: 14,
    margin: 4,
    backgroundColor: Colors.dark.surfaceAlt,
  },
  giftItemSelected: { backgroundColor: Colors.primary + "33", borderWidth: 1.5, borderColor: Colors.primary },
  giftEmoji: { fontSize: 32, marginBottom: 4 },
  giftName: { color: Colors.dark.textSecondary, fontSize: 11, marginBottom: 4 },
  giftPrice: { backgroundColor: Colors.dark.background, borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2 },
  giftPriceText: { color: Colors.accent, fontSize: 11, fontWeight: "600" },
  sendBar: {
    padding: 16,
    flexDirection: "row-reverse",
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.dark.border,
    alignItems: "center",
  },
  quantityRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  qtyBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.dark.surfaceAlt,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyText: { color: Colors.dark.text, fontSize: 16, fontWeight: "700", minWidth: 24, textAlign: "center" },
  sendBtn: {
    flex: 1,
    backgroundColor: Colors.primary,
    borderRadius: 20,
    paddingVertical: 12,
    alignItems: "center",
  },
  sendBtnDisabled: { backgroundColor: Colors.dark.border },
  sendBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});

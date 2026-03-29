import React from "react";
import {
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
import { useAuth } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";

const COIN_PACKAGES = [
  { id: "1", name: "مبتدئ", coins: 500, bonus: 0, price: 4.99, currency: "USD", isPopular: false },
  { id: "2", name: "أساسي", coins: 1200, bonus: 100, price: 9.99, currency: "USD", isPopular: true },
  { id: "3", name: "متقدم", coins: 2500, bonus: 300, price: 19.99, currency: "USD", isPopular: false },
  { id: "4", name: "احترافي", coins: 5000, bonus: 800, price: 39.99, currency: "USD", isPopular: false },
  { id: "5", name: "VIP", coins: 12000, bonus: 2500, price: 89.99, currency: "USD", isPopular: false },
  { id: "6", name: "ماسي", coins: 25000, bonus: 7500, price: 179.99, currency: "USD", isPopular: false },
];

const MOCK_TRANSACTIONS = [
  { id: "t1", type: "gift", amount: -50, description: "أرسلت هدية قلب", date: new Date(Date.now() - 3600000) },
  { id: "t2", type: "purchase", amount: 1300, description: "شراء حزمة أساسي", date: new Date(Date.now() - 86400000) },
  { id: "t3", type: "gift_received", amount: 0, pearls: 35, description: "هدية من سارة", date: new Date(Date.now() - 172800000) },
];

export default function WalletScreen() {
  const insets = useSafeAreaInsets();
  const { user, updateUser } = useAuth();
  const topInset = Platform.OS === "web" ? 67 : insets.top;

  const handlePurchase = (pkg: typeof COIN_PACKAGES[0]) => {
    Alert.alert(
      "شراء الكوينز",
      `هل تريد شراء ${pkg.coins + pkg.bonus} كوينز مقابل $${pkg.price}؟`,
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "شراء",
          onPress: () => {
            if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            updateUser({ coins: (user?.coins || 0) + pkg.coins + pkg.bonus });
            Alert.alert("تم الشراء ✅", `تم إضافة ${pkg.coins + pkg.bonus} كوينز لرصيدك!`);
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { paddingTop: topInset }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Feather name="arrow-right" size={24} color={Colors.dark.text} />
        </TouchableOpacity>
        <Text style={styles.title}>المحفظة</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Balance card */}
        <View style={styles.balanceCard}>
          <View style={styles.balanceItem}>
            <Text style={styles.balanceValue}>🪙 {(user?.coins || 0).toLocaleString()}</Text>
            <Text style={styles.balanceLabel}>كوينز</Text>
          </View>
          <View style={styles.balanceDivider} />
          <View style={styles.balanceItem}>
            <Text style={styles.balanceValue}>💎 {(user?.pearls || 0).toLocaleString()}</Text>
            <Text style={styles.balanceLabel}>لآلئ</Text>
          </View>
          <View style={styles.balanceDivider} />
          <View style={styles.balanceItem}>
            <Text style={styles.balanceValue}>💵 {(user?.diamonds || 0).toLocaleString()}</Text>
            <Text style={styles.balanceLabel}>ماس</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>شراء كوينز 🪙</Text>
        <View style={styles.packages}>
          {COIN_PACKAGES.map(pkg => (
            <TouchableOpacity
              key={pkg.id}
              style={[styles.packageCard, pkg.isPopular && styles.packageCardPopular]}
              onPress={() => handlePurchase(pkg)}
              activeOpacity={0.75}
            >
              {pkg.isPopular && (
                <View style={styles.popularBadge}>
                  <Text style={styles.popularText}>الأكثر شعبية 🔥</Text>
                </View>
              )}
              <Text style={styles.packageCoins}>
                🪙 {pkg.coins.toLocaleString()}
                {pkg.bonus > 0 && <Text style={styles.packageBonus}> +{pkg.bonus}</Text>}
              </Text>
              <Text style={styles.packageName}>{pkg.name}</Text>
              <Text style={styles.packagePrice}>${pkg.price}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>المعاملات الأخيرة</Text>
        <View style={styles.transactions}>
          {MOCK_TRANSACTIONS.map(tx => (
            <View key={tx.id} style={styles.txRow}>
              <View style={styles.txRight}>
                <Text style={styles.txDate}>
                  {tx.date.toLocaleDateString("ar-SA")}
                </Text>
                <Text style={styles.txDesc}>{tx.description}</Text>
              </View>
              <Text style={[
                styles.txAmount,
                tx.amount > 0 && styles.txAmountPositive,
                tx.amount < 0 && styles.txAmountNegative,
              ]}>
                {tx.amount > 0 ? `+${tx.amount}` : tx.amount === 0 ? `+${tx.pearls} 💎` : `${tx.amount}`} 🪙
              </Text>
            </View>
          ))}
        </View>

        <View style={{ height: Platform.OS === "web" ? 34 : insets.bottom + 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  header: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  title: { color: Colors.dark.text, fontSize: 20, fontWeight: "800" },
  balanceCard: {
    flexDirection: "row-reverse",
    margin: 16,
    padding: 20,
    backgroundColor: Colors.dark.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  balanceItem: { flex: 1, alignItems: "center" },
  balanceValue: { color: Colors.dark.text, fontSize: 16, fontWeight: "700" },
  balanceLabel: { color: Colors.dark.textMuted, fontSize: 12, marginTop: 4 },
  balanceDivider: { width: 1, backgroundColor: Colors.dark.border },
  sectionTitle: { color: Colors.dark.text, fontSize: 18, fontWeight: "700", paddingHorizontal: 16, marginBottom: 12, textAlign: "right" },
  packages: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    paddingHorizontal: 12,
    gap: 8,
    marginBottom: 24,
  },
  packageCard: {
    width: "30%",
    backgroundColor: Colors.dark.surface,
    borderRadius: 16,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.dark.border,
    gap: 4,
  },
  packageCardPopular: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accent + "11",
  },
  popularBadge: {
    backgroundColor: Colors.accent,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginBottom: 4,
  },
  popularText: { color: "#000", fontSize: 9, fontWeight: "700" },
  packageCoins: { color: Colors.dark.text, fontSize: 14, fontWeight: "800", textAlign: "center" },
  packageBonus: { color: Colors.accent, fontWeight: "800" },
  packageName: { color: Colors.dark.textSecondary, fontSize: 11 },
  packagePrice: { color: Colors.primary, fontSize: 14, fontWeight: "700" },
  transactions: { marginHorizontal: 16 },
  txRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  txRight: { flex: 1 },
  txDate: { color: Colors.dark.textMuted, fontSize: 12 },
  txDesc: { color: Colors.dark.text, fontSize: 14, textAlign: "right" },
  txAmount: { color: Colors.dark.textSecondary, fontWeight: "700" },
  txAmountPositive: { color: Colors.dark.success },
  txAmountNegative: { color: Colors.dark.error },
});

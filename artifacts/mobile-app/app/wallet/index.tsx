import React, { useState } from "react";
import {
  Alert, Modal, Platform, ScrollView, StyleSheet,
  Text, TextInput, TouchableOpacity, View, Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useAuth } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";

// ── Constants ────────────────────────────────────────────────────────────────

type Currency = "SAR" | "AED" | "EGP" | "USD" | "KWD";

const EXCHANGE: Record<Currency, { symbol: string; name: string; rate: number }> = {
  SAR: { symbol: "ر.س", name: "ريال سعودي", rate: 1 },
  AED: { symbol: "د.إ", name: "درهم إماراتي", rate: 1.02 },
  EGP: { symbol: "ج.م", name: "جنيه مصري", rate: 0.072 },
  USD: { symbol: "$", name: "دولار أمريكي", rate: 3.75 },
  KWD: { symbol: "د.ك", name: "دينار كويتي", rate: 12.15 },
};

const COIN_PACKAGES = [
  { id: "p1", name: "مبتدئ", coins: 500, bonus: 0, priceSAR: 9.99, color: ["#475569", "#94A3B8"] as [string,string], icon: "🪙", tag: "" },
  { id: "p2", name: "أساسي", coins: 1200, bonus: 100, priceSAR: 19.99, color: ["#3B82F6", "#60A5FA"] as [string,string], icon: "🌟", tag: "الأكثر شعبية" },
  { id: "p3", name: "متقدم", coins: 2500, bonus: 300, priceSAR: 37.99, color: ["#8B5CF6", "#A78BFA"] as [string,string], icon: "💎", tag: "" },
  { id: "p4", name: "احترافي", coins: 5000, bonus: 800, priceSAR: 74.99, color: ["#EC4899", "#F472B6"] as [string,string], icon: "👑", tag: "قيمة عالية" },
  { id: "p5", name: "VIP", coins: 12000, bonus: 2500, priceSAR: 169.99, color: ["#F59E0B", "#FBBF24"] as [string,string], icon: "💍", tag: "VIP" },
  { id: "p6", name: "ماسي", coins: 30000, bonus: 8000, priceSAR: 374.99, color: ["#10B981", "#34D399"] as [string,string], icon: "🏆", tag: "أفضل قيمة" },
];

const PAYMENT_METHODS = [
  { id: "applepay", name: "Apple Pay", icon: "🍎", color: "#000", note: "سريع وآمن" },
  { id: "googlepay", name: "Google Pay", icon: "G", color: "#4285F4", note: "سريع وآمن" },
  { id: "mada", name: "مدى", icon: "💳", color: "#00695C", note: "بطاقة سعودية" },
  { id: "visa", name: "Visa / Mastercard", icon: "💳", color: "#1A1F71", note: "دولية" },
  { id: "stc", name: "STC Pay", icon: "📱", color: "#7B1FA2", note: "دفع بالهاتف" },
  { id: "zain", name: "Zain Cash", icon: "📱", color: "#E91E63", note: "دفع بالهاتف" },
  { id: "mobily", name: "Mobily Money", icon: "📱", color: "#FF5722", note: "دفع بالهاتف" },
  { id: "paypal", name: "PayPal", icon: "🅿", color: "#003087", note: "دولية" },
  { id: "bank", name: "تحويل بنكي", icon: "🏦", color: "#37474F", note: "خلال 24 ساعة" },
];

const MOCK_TRANSACTIONS = [
  { id: "t1", type: "gift_sent", amount: -50, desc: "أرسلت هدية قلب 💕 إلى سارة", date: new Date(Date.now() - 3600000) },
  { id: "t2", type: "purchase", amount: +1300, desc: "شراء حزمة أساسي 🌟", date: new Date(Date.now() - 86400000) },
  { id: "t3", type: "gift_recv", amount: 0, pearls: 35, desc: "هدية من سارة 🌹", date: new Date(Date.now() - 172800000) },
  { id: "t4", type: "level_up", amount: -150, desc: "ترقية مستوى الدردشة إلى انجذاب ✨", date: new Date(Date.now() - 259200000) },
  { id: "t5", type: "ad_reward", amount: +10, desc: "مكافأة مشاهدة إعلان 📺", date: new Date(Date.now() - 345600000) },
  { id: "t6", type: "room_gift", amount: -200, desc: "هدية تاج في غرفة الموسيقى 👑", date: new Date(Date.now() - 432000000) },
];

// ── Payment Method Modal ──────────────────────────────────────────────────────

function PaymentModal({ visible, pkg, currency, onClose, onConfirm }: {
  visible: boolean;
  pkg: typeof COIN_PACKAGES[0] | null;
  currency: Currency;
  onClose: () => void;
  onConfirm: (method: string) => void;
}) {
  const [selectedMethod, setSelectedMethod] = useState("applepay");
  const [cardNum, setCardNum] = useState("");
  const [showCard, setShowCard] = useState(false);
  if (!pkg) return null;

  const cur = EXCHANGE[currency];
  const price = (pkg.priceSAR / EXCHANGE.SAR.rate * cur.rate).toFixed(2);
  const totalCoins = pkg.coins + pkg.bonus;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={pm.overlay}>
        <View style={pm.sheet}>
          <View style={pm.handle} />

          {/* Summary */}
          <LinearGradient colors={pkg.color} style={pm.summary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            <Text style={pm.summaryIcon}>{pkg.icon}</Text>
            <View>
              <Text style={pm.summaryCoins}>🪙 {totalCoins.toLocaleString()} كوينز</Text>
              <Text style={pm.summaryPrice}>{cur.symbol} {price} — {pkg.name}</Text>
            </View>
          </LinearGradient>

          <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 380 }}>
            <Text style={pm.sectionTitle}>طريقة الدفع</Text>
            {PAYMENT_METHODS.map(m => (
              <TouchableOpacity
                key={m.id}
                style={[pm.methodRow, selectedMethod === m.id && pm.methodRowActive]}
                onPress={() => { setSelectedMethod(m.id); setShowCard(m.id === "visa" || m.id === "mada"); }}
              >
                <View style={[pm.methodIcon, { backgroundColor: m.color }]}>
                  <Text style={pm.methodIconText}>{m.icon}</Text>
                </View>
                <View style={pm.methodInfo}>
                  <Text style={pm.methodName}>{m.name}</Text>
                  <Text style={pm.methodNote}>{m.note}</Text>
                </View>
                <View style={[pm.radio, selectedMethod === m.id && pm.radioSelected]}>
                  {selectedMethod === m.id && <View style={pm.radioDot} />}
                </View>
              </TouchableOpacity>
            ))}

            {/* Card input */}
            {showCard && (
              <View style={pm.cardForm}>
                <TextInput
                  style={pm.cardInput}
                  placeholder="رقم البطاقة"
                  placeholderTextColor={Colors.dark.textMuted}
                  keyboardType="numeric"
                  maxLength={19}
                  value={cardNum}
                  onChangeText={t => setCardNum(t.replace(/\D/g, "").replace(/(.{4})/g, "$1 ").trim())}
                  textAlign="right"
                />
                <View style={pm.cardRow2}>
                  <TextInput style={[pm.cardInput, { flex: 1 }]} placeholder="MM/YY" placeholderTextColor={Colors.dark.textMuted} keyboardType="numeric" maxLength={5} textAlign="center" />
                  <TextInput style={[pm.cardInput, { flex: 1 }]} placeholder="CVV" placeholderTextColor={Colors.dark.textMuted} keyboardType="numeric" maxLength={3} secureTextEntry textAlign="center" />
                </View>
              </View>
            )}
          </ScrollView>

          <TouchableOpacity style={pm.confirmBtn} onPress={() => onConfirm(selectedMethod)}>
            <LinearGradient colors={[Colors.primary, Colors.secondary]} style={pm.confirmGrad}>
              <Text style={pm.confirmText}>ادفع {cur.symbol} {price} 🔒</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity onPress={onClose} style={pm.cancelBtn}>
            <Text style={pm.cancelText}>إلغاء</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const pm = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "flex-end" },
  sheet: { backgroundColor: Colors.dark.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingBottom: 34, maxHeight: "90%" },
  handle: { width: 36, height: 4, borderRadius: 2, backgroundColor: Colors.dark.border, alignSelf: "center", marginTop: 10, marginBottom: 12 },
  summary: { flexDirection: "row-reverse", alignItems: "center", gap: 12, margin: 16, borderRadius: 16, padding: 14 },
  summaryIcon: { fontSize: 32 },
  summaryCoins: { color: "#fff", fontSize: 16, fontWeight: "800" },
  summaryPrice: { color: "rgba(255,255,255,0.8)", fontSize: 13, marginTop: 2 },
  sectionTitle: { color: Colors.dark.textSecondary, fontSize: 13, fontWeight: "600", paddingHorizontal: 16, marginBottom: 6, textAlign: "right" },
  methodRow: { flexDirection: "row-reverse", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.dark.border },
  methodRowActive: { backgroundColor: Colors.primary + "10" },
  methodIcon: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  methodIconText: { fontSize: 18, color: "#fff" },
  methodInfo: { flex: 1 },
  methodName: { color: Colors.dark.text, fontSize: 14, fontWeight: "600", textAlign: "right" },
  methodNote: { color: Colors.dark.textMuted, fontSize: 11, textAlign: "right" },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: Colors.dark.border, alignItems: "center", justifyContent: "center" },
  radioSelected: { borderColor: Colors.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary },
  cardForm: { paddingHorizontal: 16, gap: 8, marginTop: 4, marginBottom: 8 },
  cardInput: { backgroundColor: Colors.dark.surfaceAlt, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, color: Colors.dark.text, fontSize: 15, borderWidth: 1, borderColor: Colors.dark.border },
  cardRow2: { flexDirection: "row", gap: 8 },
  confirmBtn: { margin: 16, borderRadius: 16, overflow: "hidden" },
  confirmGrad: { paddingVertical: 15, alignItems: "center" },
  confirmText: { color: "#fff", fontSize: 16, fontWeight: "800" },
  cancelBtn: { alignItems: "center", paddingVertical: 8 },
  cancelText: { color: Colors.dark.textMuted, fontSize: 14 },
});

// ── Main Screen ───────────────────────────────────────────────────────────────

const TABS = ["الكوينز", "العملات", "المعاملات", "الإعلانات"];

export default function WalletScreen() {
  const insets = useSafeAreaInsets();
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState(0);
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>("SAR");
  const [selectedPkg, setSelectedPkg] = useState<typeof COIN_PACKAGES[0] | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const topInset = Platform.OS === "web" ? 67 : insets.top;

  const handlePurchase = (pkg: typeof COIN_PACKAGES[0]) => {
    setSelectedPkg(pkg);
    setShowPayment(true);
  };

  const confirmPurchase = (method: string) => {
    if (!selectedPkg) return;
    const totalCoins = selectedPkg.coins + selectedPkg.bonus;
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowPayment(false);
    updateUser({ coins: (user?.coins || 0) + totalCoins });
    Alert.alert("تم الشراء بنجاح ✅", `تم إضافة 🪙 ${totalCoins.toLocaleString()} كوينز لرصيدك!\nطريقة الدفع: ${PAYMENT_METHODS.find(m => m.id === method)?.name}`);
  };

  const cur = EXCHANGE[selectedCurrency];

  return (
    <View style={[styles.container, { paddingTop: topInset }]}>
      {/* Header */}
      <LinearGradient colors={["#1A0033", "#0D0B14"]} style={styles.headerGrad}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Feather name="arrow-right" size={24} color={Colors.dark.text} />
          </TouchableOpacity>
          <Text style={styles.title}>المحفظة 💰</Text>
          <TouchableOpacity onPress={() => router.push("/vip" as any)}>
            <Text style={styles.vipBtn}>VIP 👑</Text>
          </TouchableOpacity>
        </View>

        {/* Balance cards */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.balanceRow}>
          {[
            { label: "كوينز", val: user?.coins || 0, icon: "🪙", color: Colors.accent },
            { label: "لآلئ", val: user?.pearls || 0, icon: "💎", color: "#60A5FA" },
            { label: "ماس", val: user?.diamonds || 0, icon: "💍", color: "#F472B6" },
          ].map(b => (
            <View key={b.label} style={styles.balanceCard}>
              <Text style={styles.balanceIcon}>{b.icon}</Text>
              <Text style={[styles.balanceVal, { color: b.color }]}>{b.val.toLocaleString()}</Text>
              <Text style={styles.balanceLabel}>{b.label}</Text>
            </View>
          ))}
        </ScrollView>
      </LinearGradient>

      {/* Tabs */}
      <View style={styles.tabs}>
        {TABS.map((t, i) => (
          <TouchableOpacity key={t} style={[styles.tab, activeTab === i && styles.tabActive]} onPress={() => setActiveTab(i)}>
            <Text style={[styles.tabText, activeTab === i && styles.tabTextActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ── TAB 0: Coins ── */}
        {activeTab === 0 && (
          <>
            <Text style={styles.sectionTitle}>اختر حزمة الكوينز</Text>
            <View style={styles.packages}>
              {COIN_PACKAGES.map(pkg => {
                const price = (pkg.priceSAR / EXCHANGE.SAR.rate * cur.rate).toFixed(2);
                const total = pkg.coins + pkg.bonus;
                return (
                  <TouchableOpacity key={pkg.id} onPress={() => handlePurchase(pkg)} activeOpacity={0.8} style={styles.pkgWrap}>
                    {pkg.tag ? <View style={styles.pkgTag}><Text style={styles.pkgTagText}>{pkg.tag}</Text></View> : null}
                    <LinearGradient colors={pkg.color} style={styles.pkgCard} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                      <Text style={styles.pkgIcon}>{pkg.icon}</Text>
                      <Text style={styles.pkgCoins}>🪙 {pkg.coins.toLocaleString()}</Text>
                      {pkg.bonus > 0 && <Text style={styles.pkgBonus}>+{pkg.bonus} مجاناً</Text>}
                      <Text style={styles.pkgTotal}>{total.toLocaleString()} مجموع</Text>
                      <View style={styles.pkgPriceRow}>
                        <Text style={styles.pkgPrice}>{cur.symbol} {price}</Text>
                      </View>
                    </LinearGradient>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Why coins */}
            <View style={styles.infoBox}>
              <Text style={styles.infoTitle}>لماذا الكوينز؟ 🪙</Text>
              {["أرسل هدايا في الغرف الصوتية 🎁", "ترقية مستوى الدردشة 💬", "إضافة رسائل إضافية يومياً ✉️", "شراء عضوية VIP 👑", "دعم البث المباشر 📹"].map((t, i) => (
                <View key={i} style={styles.infoRow}>
                  <View style={styles.infoDot} />
                  <Text style={styles.infoText}>{t}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        {/* ── TAB 1: Currencies ── */}
        {activeTab === 1 && (
          <>
            <Text style={styles.sectionTitle}>اختر عملتك</Text>
            {(Object.entries(EXCHANGE) as [Currency, typeof EXCHANGE[Currency]][]).map(([code, info]) => (
              <TouchableOpacity
                key={code}
                style={[styles.currencyRow, selectedCurrency === code && styles.currencyRowActive]}
                onPress={() => setSelectedCurrency(code)}
              >
                <View style={styles.currencyInfo}>
                  <Text style={styles.currencyCode}>{code}</Text>
                  <Text style={styles.currencyName}>{info.name}</Text>
                </View>
                <Text style={styles.currencySymbol}>{info.symbol}</Text>
                <View style={[styles.radio, selectedCurrency === code && styles.radioSelected]}>
                  {selectedCurrency === code && <View style={styles.radioDot} />}
                </View>
              </TouchableOpacity>
            ))}

            <View style={styles.rateNote}>
              <Feather name="info" size={13} color={Colors.dark.textMuted} />
              <Text style={styles.rateNoteText}>الأسعار تُحسب بناءً على سعر الصرف المباشر وقد تتغير</Text>
            </View>
          </>
        )}

        {/* ── TAB 2: Transactions ── */}
        {activeTab === 2 && (
          <>
            <Text style={styles.sectionTitle}>المعاملات الأخيرة</Text>
            {MOCK_TRANSACTIONS.map(tx => {
              const iconMap: Record<string, string> = {
                gift_sent: "🎁", purchase: "🪙", gift_recv: "💎",
                level_up: "⬆️", ad_reward: "📺", room_gift: "🎤",
              };
              return (
                <View key={tx.id} style={styles.txRow}>
                  <View style={styles.txIcon}><Text style={{ fontSize: 20 }}>{iconMap[tx.type] || "💰"}</Text></View>
                  <View style={styles.txInfo}>
                    <Text style={styles.txDesc}>{tx.desc}</Text>
                    <Text style={styles.txDate}>{tx.date.toLocaleDateString("ar-SA")} • {tx.date.toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" })}</Text>
                  </View>
                  <Text style={[styles.txAmount, tx.amount > 0 ? styles.txPos : tx.amount < 0 ? styles.txNeg : styles.txNeutral]}>
                    {tx.amount > 0 ? `+${tx.amount}🪙` : tx.amount < 0 ? `${tx.amount}🪙` : `+${tx.pearls}💎`}
                  </Text>
                </View>
              );
            })}
          </>
        )}

        {/* ── TAB 3: Ads / Earn ── */}
        {activeTab === 3 && (
          <>
            <Text style={styles.sectionTitle}>اكسب كوينز مجاناً 💰</Text>
            <View style={styles.earnList}>
              {[
                { title: "شاهد إعلاناً", sub: "احصل على 10 كوينز لكل إعلان", reward: "+10 🪙", icon: "📺", color: ["#8B5CF6", "#6D28D9"] as [string,string] },
                { title: "شاهد فيديو قصير", sub: "30 ثانية = 5 كوينز", reward: "+5 🪙", icon: "▶️", color: ["#3B82F6", "#1D4ED8"] as [string,string] },
                { title: "دعوة صديق", sub: "أدعُ صديقاً واحصل على 100 كوينز", reward: "+100 🪙", icon: "👥", color: ["#10B981", "#059669"] as [string,string] },
                { title: "إتمام ملفك الشخصي", sub: "اكمل 100% من ملفك", reward: "+50 🪙", icon: "✅", color: ["#F59E0B", "#D97706"] as [string,string] },
                { title: "أول رسالة يومياً", sub: "أرسل أول رسالة كل يوم", reward: "+2 🪙", icon: "💬", color: ["#EC4899", "#BE185D"] as [string,string] },
              ].map((item, i) => (
                <TouchableOpacity key={i} style={styles.earnCard} activeOpacity={0.8}
                  onPress={() => {
                    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    Alert.alert("قريباً! 🚀", "هذه الميزة ستكون متاحة في التحديث القادم");
                  }}>
                  <LinearGradient colors={item.color} style={styles.earnGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                    <Text style={styles.earnIcon}>{item.icon}</Text>
                    <View style={styles.earnInfo}>
                      <Text style={styles.earnTitle}>{item.title}</Text>
                      <Text style={styles.earnSub}>{item.sub}</Text>
                    </View>
                    <View style={styles.earnReward}>
                      <Text style={styles.earnRewardText}>{item.reward}</Text>
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              ))}
            </View>

            {/* Ad policy */}
            <View style={styles.adPolicyBox}>
              <Text style={styles.adPolicyTitle}>💼 كيف تعمل الإعلانات؟</Text>
              <Text style={styles.adPolicyText}>
                تعمل إعلانات نجيك كنظام يشبه جوجل أدسنس لكن بشروط مرنة ومتطلبات أقل.{"\n\n"}
                ✅ إعلانات ملائمة للمحتوى العربي{"\n"}
                ✅ تحكم كامل في نوع وتوقيت الإعلانات{"\n"}
                ✅ أرباح مباشرة لصاحب التطبيق{"\n"}
                ✅ تجربة مستخدم سلسة وغير مزعجة{"\n\n"}
                📍 تظهر الإعلانات في:{"\n"}
                • عند فتح التطبيق (مرة واحدة يومياً){"\n"}
                • عند الدخول للغرف الصوتية{"\n"}
                • عند انتهاء الرسائل اليومية{"\n"}
                • كشريط صغير في الدردشة
              </Text>
            </View>
          </>
        )}

        <View style={{ height: Platform.OS === "web" ? 34 : insets.bottom + 24 }} />
      </ScrollView>

      <PaymentModal
        visible={showPayment}
        pkg={selectedPkg}
        currency={selectedCurrency}
        onClose={() => setShowPayment(false)}
        onConfirm={confirmPurchase}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  headerGrad: { paddingBottom: 12 },
  header: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14 },
  title: { color: Colors.dark.text, fontSize: 20, fontWeight: "800" },
  vipBtn: { color: Colors.accent, fontSize: 13, fontWeight: "700" },

  balanceRow: { paddingHorizontal: 12, gap: 10, paddingBottom: 4 },
  balanceCard: { backgroundColor: "rgba(255,255,255,0.07)", borderRadius: 18, padding: 14, alignItems: "center", gap: 4, minWidth: 90 },
  balanceIcon: { fontSize: 24 },
  balanceVal: { fontSize: 18, fontWeight: "800" },
  balanceLabel: { color: Colors.dark.textMuted, fontSize: 11 },

  tabs: { flexDirection: "row-reverse", borderBottomWidth: 1, borderBottomColor: Colors.dark.border },
  tab: { flex: 1, paddingVertical: 12, alignItems: "center" },
  tabActive: { borderBottomWidth: 2, borderBottomColor: Colors.primary },
  tabText: { color: Colors.dark.textMuted, fontSize: 12, fontWeight: "600" },
  tabTextActive: { color: Colors.primary },

  sectionTitle: { color: Colors.dark.text, fontSize: 17, fontWeight: "700", paddingHorizontal: 16, marginVertical: 12, textAlign: "right" },

  // Packages
  packages: { flexDirection: "row-reverse", flexWrap: "wrap", paddingHorizontal: 10, gap: 8, marginBottom: 8 },
  pkgWrap: { width: "30%", position: "relative" },
  pkgTag: { position: "absolute", top: -6, right: 8, backgroundColor: Colors.accent, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2, zIndex: 10 },
  pkgTagText: { color: "#000", fontSize: 8, fontWeight: "800" },
  pkgCard: { borderRadius: 16, padding: 12, alignItems: "center", gap: 4, minHeight: 130 },
  pkgIcon: { fontSize: 26 },
  pkgCoins: { color: "#fff", fontSize: 13, fontWeight: "800", textAlign: "center" },
  pkgBonus: { color: "rgba(255,255,255,0.85)", fontSize: 10, textAlign: "center" },
  pkgTotal: { color: "rgba(255,255,255,0.7)", fontSize: 9, textAlign: "center" },
  pkgPriceRow: { backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4, marginTop: 4 },
  pkgPrice: { color: "#fff", fontSize: 13, fontWeight: "800" },

  // Info box
  infoBox: { margin: 16, padding: 16, backgroundColor: Colors.dark.surface, borderRadius: 16, gap: 8, borderWidth: 1, borderColor: Colors.dark.border },
  infoTitle: { color: Colors.dark.text, fontSize: 15, fontWeight: "700", textAlign: "right", marginBottom: 4 },
  infoRow: { flexDirection: "row-reverse", alignItems: "center", gap: 8 },
  infoDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.primary },
  infoText: { color: Colors.dark.textSecondary, fontSize: 13, flex: 1, textAlign: "right" },

  // Currency
  currencyRow: { flexDirection: "row-reverse", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.dark.border },
  currencyRowActive: { backgroundColor: Colors.primary + "10" },
  currencyInfo: { flex: 1 },
  currencyCode: { color: Colors.dark.text, fontSize: 15, fontWeight: "700", textAlign: "right" },
  currencyName: { color: Colors.dark.textSecondary, fontSize: 12, textAlign: "right" },
  currencySymbol: { color: Colors.accent, fontSize: 18, fontWeight: "800" },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: Colors.dark.border, alignItems: "center", justifyContent: "center" },
  radioSelected: { borderColor: Colors.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary },
  rateNote: { flexDirection: "row-reverse", alignItems: "center", gap: 6, paddingHorizontal: 16, paddingVertical: 12 },
  rateNoteText: { color: Colors.dark.textMuted, fontSize: 12, textAlign: "right", flex: 1 },

  // Transactions
  txRow: { flexDirection: "row-reverse", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, gap: 12, borderBottomWidth: 1, borderBottomColor: Colors.dark.border },
  txIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: Colors.dark.surface, alignItems: "center", justifyContent: "center" },
  txInfo: { flex: 1 },
  txDesc: { color: Colors.dark.text, fontSize: 13, textAlign: "right" },
  txDate: { color: Colors.dark.textMuted, fontSize: 11, textAlign: "right", marginTop: 2 },
  txAmount: { fontSize: 13, fontWeight: "700" },
  txPos: { color: Colors.dark.success },
  txNeg: { color: Colors.dark.error },
  txNeutral: { color: "#60A5FA" },

  // Earn
  earnList: { paddingHorizontal: 12, gap: 10, marginBottom: 12 },
  earnCard: { borderRadius: 16, overflow: "hidden" },
  earnGrad: { flexDirection: "row-reverse", alignItems: "center", gap: 12, padding: 14 },
  earnIcon: { fontSize: 26 },
  earnInfo: { flex: 1 },
  earnTitle: { color: "#fff", fontSize: 14, fontWeight: "700", textAlign: "right" },
  earnSub: { color: "rgba(255,255,255,0.8)", fontSize: 11, textAlign: "right" },
  earnReward: { backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5 },
  earnRewardText: { color: "#fff", fontSize: 13, fontWeight: "800" },

  // Ad policy
  adPolicyBox: { margin: 16, padding: 16, backgroundColor: Colors.dark.surface, borderRadius: 16, borderWidth: 1, borderColor: Colors.dark.border },
  adPolicyTitle: { color: Colors.dark.text, fontSize: 15, fontWeight: "700", textAlign: "right", marginBottom: 10 },
  adPolicyText: { color: Colors.dark.textSecondary, fontSize: 13, lineHeight: 22, textAlign: "right" },
});
